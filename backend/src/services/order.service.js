}// Business rules for orders: request, edit, and all steps until the trade is finished. 

// Which step is allowed when is written in utils/orderSteps.js 

import { Op, QueryTypes } from 'sequelize' 

import { db, sequelize } from '../models/index.js' 

import { ApiError } from '../utils/ApiError.js' 

import { listen } from '../utils/events.js' 

import { findStep, OPEN_STATUSES, possibleSteps } from '../utils/orderSteps.js' 

import { notify } from './notify.service.js' 

 

const HOURS_TO_CONFIRM = 72 

 

const fieldError = (field, message) => ApiError.badRequest(message, { fields: { [field]: message } }) 

const yuan = (price) => (price === 0 ? 'free' : `¥${price}`) 

 

// ---------------------------------------------------------------- reading 

 

const PERSON = ['id', 'name', 'avatarPath', 'status'] 

 

const includes = () => [ 

  { 

    model: db.Item, 

    as: 'item', 

    attributes: ['id', 'title', 'price', 'isNegotiable', 'status', 'sellerId', 'version'], 

    include: [ 

      { model: db.User, as: 'seller', attributes: PERSON }, 

      { model: db.ItemImage, as: 'images', attributes: ['filePath'], where: { sortOrder: 0 }, required: false }, 

    ], 

  }, 

  { model: db.User, as: 'buyer', attributes: PERSON }, 

  { model: db.MeetupPoint, as: 'meetupPoint', attributes: ['id', 'name', 'description'] }, 

] 

 

const personJson = ({ id, name, avatarPath }) => ({ id, name, avatarUrl: avatarPath ? `/uploads/${avatarPath}` : null }) 

 

function toCard(order) { 

  const { item } = order 

  return { 

    id: order.id, 

    status: order.status, 

    offerPrice: order.offerPrice, 

    meetAt: order.meetAt, 

    createdAt: order.createdAt, 

    item: { id: item.id, title: item.title, price: item.price, status: item.status, coverUrl: item.images[0]?.url ?? null }, 

    meetupPoint: order.meetupPoint, 

    buyer: personJson(order.buyer), 

    seller: personJson(item.seller), 

  } 

} 

 

// Which role does this user have in this order? Nobody else may see it. 

function roleOf(user, order) { 

  if (user.role === 'admin') return 'admin' 

  if (order.buyerId === user.id) return 'buyer' 

  if (order.item.sellerId === user.id) return 'seller' 

  throw ApiError.forbidden('This order belongs to other users.') 

} 

 

async function findOrder(id, options = {}) { 

  const order = await db.Order.findByPk(id, { include: includes(), ...options }) 

  if (!order) throw ApiError.notFound('This order does not exist.', 40408) 

  return order 

} 

 

export async function getOrder(user, id) { 

  const order = await findOrder(id) 

  const role = roleOf(user, order) 

  const logs = await db.OrderStatusLog.findAll({ 

    where: { orderId: id }, 

    include: { model: db.User, as: 'user', attributes: ['id', 'name', 'role'] }, 

    order: [['id', 'ASC']], 

  }) 

 

  return { 

    ...toCard(order), 

    note: order.note, 

    role, 

    item: { ...toCard(order).item, isNegotiable: order.item.isNegotiable }, 

    steps: possibleSteps(role, order.status), 

    canEdit: role === 'buyer' && order.status === 'PENDING', 

    timeline: logs.map((log) => ({ 

      id: log.id, 

      status: log.status, 

      note: log.note, 

      createdAt: log.createdAt, 

      changedBy: log.user ? log.user.name : null, // null: the system did it 

    })), 

  } 

} 

 

async function listOrders(where, { page, pageSize }) { 

  const { rows, count } = await db.Order.findAndCountAll({ 

    where, 

    include: includes(), 

    order: [['id', 'DESC']], 

    limit: pageSize, 

    offset: (page - 1) * pageSize, 

    distinct: true, 

    subQuery: false, 

  }) 

  return { items: rows.map(toCard), total: count, page, pageSize } 

} 

 

export async function listOwnOrders(user, { side, status, ...paging }) { 

  const where = side === 'buying' ? { buyerId: user.id } : { '$item.seller_id$': user.id } 

  if (status) where.status = status 

  return listOrders(where, paging) 

} 

 

export async function listAllOrders({ status, ...paging }) { 

  const result = await listOrders(status ? { status } : {}, paging) 

  return { ...result, disputeCount: await db.Order.count({ where: { status: 'DISPUTED' } }) } 

} 

 

// ---------------------------------------------------------------- creating and editing 

 

function checkPrice(item, offerPrice) { 

  if (offerPrice > item.price) throw fieldError('offerPrice', `The seller asks for ${yuan(item.price)}. Your offer cannot be higher.`) 

  if (!item.isNegotiable && offerPrice !== item.price) { 

    throw fieldError('offerPrice', `This item has a fixed price of ${yuan(item.price)}.`) 

  } 

} 

 

async function checkMeetupPoint(meetupPointId, transaction) { 

  const point = await db.MeetupPoint.findOne({ where: { id: meetupPointId, isActive: true }, transaction }) 

  if (!point) throw fieldError('meetupPointId', 'Please choose a meet-up point from the list.') 

} 

 

const writeLog = (orderId, status, changedBy, note, transaction) => 

  db.OrderStatusLog.create({ orderId, status, changedBy, note }, { transaction }) 

 

export async function createOrder(buyer, { itemId, ...data }) { 

  return sequelize.transaction(async (transaction) => { 

    // The lock makes other requests for the same item wait. So two quick clicks 

    // cannot create two orders, and nobody can order an item that was reserved a moment ago. 

    const item = await db.Item.findByPk(itemId, { transaction, lock: transaction.LOCK.UPDATE }) 

    if (!item || ['DELETED', 'REMOVED', 'OFF_SHELF'].includes(item.status)) { 

      throw ApiError.notFound('This item does not exist or is no longer available.', 40401) 

    } 

    if (item.sellerId === buyer.id) throw ApiError.forbidden('You cannot buy your own item.', 40310) 

    if (item.status !== 'ON_SALE') throw ApiError.conflict('Another student was faster. This item is not on sale any more.', 40960) 

 

    const seller = await db.User.findByPk(item.sellerId, { transaction }) 

    if (seller.status !== 'ACTIVE') throw ApiError.conflict('This seller cannot trade at the moment.', 40961) 

 

    const existing = await db.Order.findOne({ where: { itemId, buyerId: buyer.id, status: OPEN_STATUSES }, transaction }) 

    if (existing) { 

      throw ApiError.conflict('You already have an open order for this item.', 40962, { orderId: existing.id }) 

    } 

    checkPrice(item, data.offerPrice) 

    await checkMeetupPoint(data.meetupPointId, transaction) 

 

    const order = await db.Order.create({ ...data, note: data.note ?? null, itemId, buyerId: buyer.id }, { transaction }) 

    await writeLog(order.id, 'PENDING', buyer.id, null, transaction) 

    await notify( 

      { 

        userId: item.sellerId, 

        type: 'ORDER', 

        content: `${buyer.name} wants to buy "${item.title}" for ${yuan(order.offerPrice)}.`, 

        linkPath: `/orders/${order.id}`, 

      }, 

      transaction, 

    ) 

    return order.id 

  }) 

} 

 

export async function editOrder(user, id, data) { 

  await sequelize.transaction(async (transaction) => { 

    const order = await findOrder(id, { transaction }) 

    if (roleOf(user, order) !== 'buyer') throw ApiError.forbidden('Only the buyer can change this order.') 

    if (order.status !== 'PENDING') { 

      throw ApiError.conflict('The seller has already answered, so this order cannot change any more.', 40963) 

    } 

    checkPrice(order.item, data.offerPrice) 

    await checkMeetupPoint(data.meetupPointId, transaction) 

 

    await order.update({ ...data, note: data.note ?? null }, { transaction }) 

    await notify( 

      { 

        userId: order.item.sellerId, 

        type: 'ORDER', 

        content: `${user.name} changed the request for "${order.item.title}". The offer is ${yuan(order.offerPrice)}.`, 

        linkPath: `/orders/${id}`, 

      }, 

      transaction, 

    ) 

  }) 

} 

 

// ---------------------------------------------------------------- the steps 

 

// What the other side reads. Each text starts with the name of the person who acted. 

const MESSAGES = { 

  accept: (title) => `accepted your request for "${title}". The item is reserved for you.`, 

  reject: (title) => `did not accept your request for "${title}".`, 

  cancel: (title) => `cancelled the order for "${title}".`, 

  handover: (title) => `handed over "${title}". Please check it and confirm within ${HOURS_TO_CONFIRM} hours.`, 

  confirm: (title) => `confirmed that "${title}" arrived. The trade is complete.`, 

  dispute: (title) => `reported a problem with "${title}". An admin will decide.`, 

  complete: (title) => `decided about "${title}": the trade is complete.`, 

  refund: (title) => `decided about "${title}": the trade is cancelled. Please give the item and the money back.`, 

} 

 

const OTHER_WAS_CHOSEN = 'The seller chose another buyer.' 

 

// All other buyers who still wait for this item get a "no". 

async function rejectOthers(order, sellerId, transaction) { 

  const others = await db.Order.findAll({ 

    where: { itemId: order.itemId, status: 'PENDING', id: { [Op.ne]: order.id } }, 

    transaction, 

  }) 

  for (const other of others) { 

    await other.update({ status: 'REJECTED' }, { transaction }) 

    await writeLog(other.id, 'REJECTED', sellerId, OTHER_WAS_CHOSEN, transaction) 

    await notify( 

      { 

        userId: other.buyerId, 

        type: 'ORDER', 

        content: `"${order.item.title}" went to another buyer.`, 

        linkPath: `/orders/${other.id}`, 

      }, 

      transaction, 

    ) 

  } 

} 

 

function checkAccept(order) { 

  if (order.item.status !== 'ON_SALE') { 

    throw ApiError.conflict('This item is not on sale. Put it back on sale before you accept a request.', 40964) 

  } 

  if (order.buyer.status !== 'ACTIVE') throw ApiError.conflict('This buyer cannot trade at the moment.', 40961) 

  if (order.meetAt.getTime() < Date.now()) { 

    throw ApiError.conflict('The meeting time is over. The buyer must choose a new time first.', 40965) 

  } 

} 

 

// One step of the process. Order, item, timeline and messages change together in one transaction. 

// 

// Optimistic locking: order and item have a version number. We read them without a lock. If somebody 

// else changes one of them before we save, the version is different, Sequelize throws an 

// OptimisticLockError, everything is undone, and the user gets 409. 

export async function doStep(user, id, name, note = null) { 

  await sequelize.transaction(async (transaction) => { 

    const order = await findOrder(id, { transaction }) 

    const role = roleOf(user, order) 

    const step = findStep(name, role, order.status) 

    if (!step) throw ApiError.conflict(`This is not possible now. The order has the status ${order.status}.`, 40966) 

    if (step.needsNote && !note) throw fieldError('note', 'Please write a reason with at least 5 characters.') 

    if (name === 'accept') checkAccept(order) 

 

    if (step.item) await order.item.update({ status: step.item }, { transaction }) 

    await order.update({ status: step.to }, { transaction }) 

    await writeLog(id, step.to, user.id, note, transaction) 

    if (name === 'accept') await rejectOthers(order, user.id, transaction) 

 

    // Everybody in this trade gets a message, except the person who acted 

    const receivers = [order.buyerId, order.item.sellerId].filter((userId) => userId !== user.id) 

    for (const userId of receivers) { 

      const text = `${role === 'admin' ? 'An admin' : user.name} ${MESSAGES[name](order.item.title)}` 

      await notify( 

        { userId, type: 'ORDER', content: note ? `${text} Reason: ${note}` : text, linkPath: `/orders/${id}` }, 

        transaction, 

      ) 

    } 

  }) 

} 

 

export const resolveDispute = (admin, id, { result, note }) => 

  doStep(admin, id, result === 'COMPLETED' ? 'complete' : 'refund', note) 

 

// ---------------------------------------------------------------- changes by the system 

 

// Cancels orders that cannot go on, because the item or one of the two people is gone. 

// findReceiver gives the ID of the person who must hear about it. 

async function cancelOrders(orders, { changedBy, reason, findReceiver, transaction }) { 

  for (const order of orders) { 

    if (order.status === 'ACCEPTED' && order.item.status === 'RESERVED') { 

      await order.item.update({ status: 'ON_SALE' }, { transaction }) 

    } 

    await order.update({ status: 'CANCELLED' }, { transaction }) 

    await writeLog(order.id, 'CANCELLED', changedBy, reason, transaction) 

    await notify( 

      { 

        userId: findReceiver(order), 

        type: 'ORDER', 

        content: `The order for "${order.item.title}" was cancelled. Reason: ${reason}`, 

        linkPath: `/orders/${order.id}`, 

      }, 

      transaction, 

    ) 

  } 

} 

 

// Called when an admin blocks a user (BR-08). A trade after the hand-over stays open for an admin. 

export async function cancelOrdersOfUser(userId, { changedBy, transaction }) { 

  const orders = await db.Order.findAll({ 

    where: { status: ['PENDING', 'ACCEPTED'], [Op.or]: [{ buyerId: userId }, { '$item.seller_id$': userId }] }, 

    include: includes(), 

    transaction, 

  }) 

  await cancelOrders(orders, { 

    changedBy, 

    reason: 'The other account is blocked.', 

    findReceiver: (order) => (order.buyerId === userId ? order.item.sellerId : order.buyerId), 

    transaction, 

  }) 

} 

 

// The item module and the admin module announce that an item was deleted or removed (BR-09). 

listen('item.gone', async ({ itemId, reason, changedBy, transaction }) => { 

  const orders = await db.Order.findAll({ where: { itemId, status: OPEN_STATUSES }, include: includes(), transaction }) 

  if (orders.some((order) => ['HANDED_OVER', 'DISPUTED'].includes(order.status))) { 

    throw ApiError.conflict('This item is part of an open trade. The trade must end first.', 40967) 

  } 

  await cancelOrders(orders, { changedBy, reason, findReceiver: (order) => order.buyerId, transaction }) 

}) 

 

// If the buyer says nothing for 72 hours after the hand-over, the trade is complete. 

// MySQL calculates the limit itself in UTC, so the time zone of the server does not matter. 

export async function completeOldOrders() { 

  const rows = await sequelize.query( 

    `SELECT o.id FROM orders o 

      WHERE o.status = 'HANDED_OVER' 

        AND (SELECT MAX(l.created_at) FROM order_status_logs l WHERE l.order_id = o.id AND l.status = 'HANDED_OVER') 

            <= UTC_TIMESTAMP() - INTERVAL :hours HOUR`, 

    { replacements: { hours: HOURS_TO_CONFIRM }, type: QueryTypes.SELECT }, 

  ) 

 

  for (const { id } of rows) { 

    await sequelize.transaction(async (transaction) => { 

      const order = await findOrder(id, { transaction }) 

      if (order.status !== 'HANDED_OVER') return // the buyer acted a moment ago 

      await order.item.update({ status: 'SOLD' }, { transaction }) 

      await order.update({ status: 'COMPLETED' }, { transaction }) 

      await writeLog(id, 'COMPLETED', null, `No answer for ${HOURS_TO_CONFIRM} hours`, transaction) 

      for (const userId of [order.buyerId, order.item.sellerId]) { 

        await notify( 

          { 

            userId, 

            type: 'ORDER', 

            content: `The trade of "${order.item.title}" is complete, because ${HOURS_TO_CONFIRM} hours are over.`, 

            linkPath: `/orders/${id}`, 

          }, 

          transaction, 

        ) 

      } 

    }) 

  } 

  return rows.length 

}