// Business rules for admins: watch all items, correct them, remove them, and read the records.
import { Op, QueryTypes } from 'sequelize'
import { db, sequelize } from '../models/index.js'
import { ApiError } from '../utils/ApiError.js'
import { announce } from '../utils/events.js'
import { likePattern } from '../utils/likePattern.js'
import { notify } from './notify.service.js'

const FINISHED = ['SOLD', 'REMOVED', 'DELETED']

// How many open reports does each of these items have?
async function countOpenReports(itemIds) {
  if (itemIds.length === 0) return new Map()
  const rows = await sequelize.query(
    `SELECT item_id AS itemId, COUNT(*) AS total FROM reports
      WHERE item_id IN (:itemIds) AND status IN ('OPEN', 'IN_REVIEW') GROUP BY item_id`,
    { replacements: { itemIds }, type: QueryTypes.SELECT },
  )
  return new Map(rows.map((row) => [row.itemId, Number(row.total)]))
}

export async function listAllItems({ keyword, status, page, pageSize }) {
  const where = {}
  if (status) where.status = status
  if (keyword) where.title = { [Op.like]: likePattern(keyword) }

  const { rows, count } = await db.Item.findAndCountAll({
    where,
    include: [
      { model: db.User, as: 'seller', attributes: ['id', 'name', 'status'] },
      { model: db.Category, as: 'category', attributes: ['id', 'name'] },
      { model: db.ItemImage, as: 'images', attributes: ['filePath'], where: { sortOrder: 0 }, required: false },
    ],
    order: [['createdAt', 'DESC'], ['id', 'DESC']],
    limit: pageSize,
    offset: (page - 1) * pageSize,
    distinct: true,
    subQuery: false,
  })
  const openReports = await countOpenReports(rows.map((item) => item.id))

  const items = rows.map((item) => ({
    id: item.id,
    title: item.title,
    description: item.description,
    usageInfo: item.usageInfo,
    price: item.price,
    status: item.status,
    createdAt: item.createdAt,
    coverUrl: item.images[0]?.url ?? null,
    category: item.category,
    seller: item.seller,
    openReports: openReports.get(item.id) ?? 0,
  }))
  return { items, total: count, page, pageSize }
}

async function checkCategory(categoryId, transaction) {
  const category = await db.Category.findByPk(categoryId, { transaction })
  if (!category) {
    const message = 'This category does not exist.'
    throw ApiError.badRequest(message, { fields: { categoryId: message } })
  }
}

// The change, the record, the orders of the item and the message to the seller
// are saved together. If one part fails, nothing is saved.
export async function moderateItem(admin, id, { reason, status, ...changes }) {
  return sequelize.transaction(async (transaction) => {
    const item = await db.Item.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE })
    if (!item) throw ApiError.notFound('This item does not exist.', 40401)
    if (FINISHED.includes(item.status)) {
      throw ApiError.conflict(`An item with the status ${item.status} cannot change any more.`, 40940)
    }
    if (changes.categoryId) await checkCategory(changes.categoryId, transaction)

    const oldTitle = item.title
    await item.update({ ...changes, ...(status && { status }) }, { transaction })
    if (status) await announce('item.gone', { itemId: id, reason, changedBy: admin.id, transaction })

    await db.AdminAction.create(
      { adminId: admin.id, action: status ? 'REMOVE_ITEM' : 'EDIT_ITEM', targetItemId: id, reason },
      { transaction },
    )
    await notify(
      {
        userId: item.sellerId,
        type: 'ITEM',
        content: `An admin ${status ? 'removed' : 'corrected'} your item "${oldTitle}": ${reason}`,
        linkPath: status ? null : `/items/${id}`,
      },
      transaction,
    )
    return { id: item.id, title: item.title, status: item.status }
  })
}

export async function listActions({ action, page, pageSize }) {
  const { rows, count } = await db.AdminAction.findAndCountAll({
    where: action ? { action } : {},
    include: [
      { model: db.User, as: 'admin', attributes: ['id', 'name'] },
      { model: db.User, as: 'targetUser', attributes: ['id', 'name'] },
      { model: db.Item, as: 'targetItem', attributes: ['id', 'title'] },
    ],
    order: [['id', 'DESC']],
    limit: pageSize,
    offset: (page - 1) * pageSize,
  })
  const items = rows.map((row) => ({
    id: row.id,
    action: row.action,
    reason: row.reason,
    createdAt: row.createdAt,
    admin: row.admin,
    target: row.targetItem
      ? { type: 'ITEM', id: row.targetItem.id, name: row.targetItem.title }
      : { type: 'USER', id: row.targetUser.id, name: row.targetUser.name },
  }))
  return { items, total: count, page, pageSize }
}
