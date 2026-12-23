// Business rules for the chat between a buyer and a seller.
// The browser sends messages with REST. The live connection only tells the other browser that there is one.
import { Op, QueryTypes } from 'sequelize'
import { db, sequelize } from '../models/index.js'
import { sendLive } from '../live/index.js'
import { ApiError } from '../utils/ApiError.js'
import { createRateLimit } from '../utils/rateLimit.js'


const MESSAGES_PER_MINUTE = 20
const mayWrite = createRateLimit({ max: MESSAGES_PER_MINUTE, seconds: 60 })


const PERSON = ['id', 'name', 'avatarPath', 'status']
const pictureUrl = (path) => (path ? `/uploads/${path}` : null)


const includes = () => [
  {
    model: db.Item,
    as: 'item',
    attributes: ['id', 'title', 'price', 'status', 'sellerId'],
    include: [
      { model: db.User, as: 'seller', attributes: PERSON },
      { model: db.ItemImage, as: 'images', attributes: ['filePath'], where: { sortOrder: 0 }, required: false },
    ],
  },
  { model: db.User, as: 'buyer', attributes: PERSON },
]


const messageJson = ({ id, conversationId, senderId, content, readAt, createdAt }) => ({
  id,
  conversationId,
  senderId,
  content,
  readAt,
  createdAt,
})


// Loads a conversation. Only the two people in it may see it, not even an admin.
async function findConversation(user, id) {
  const conversation = await db.Conversation.findByPk(id, { include: includes() })
  if (!conversation) throw ApiError.notFound('This conversation does not exist.', 40411)


  const { buyer, item } = conversation
  if (![buyer.id, item.seller.id].includes(user.id)) throw ApiError.forbidden('This conversation belongs to other users.')
  return { conversation, other: buyer.id === user.id ? item.seller : buyer }
}


// The live connection asks this before it passes on "is typing"
export async function findOtherPerson(userId, conversationId) {
  const { other } = await findConversation({ id: userId }, conversationId)
  return other.id
}


export async function getConversation(user, id) {
  const { conversation, other } = await findConversation(user, id)
  const { item } = conversation
  return {
    id: conversation.id,
    item: { id: item.id, title: item.title, price: item.price, status: item.status, coverUrl: item.images[0]?.url ?? null },
    other: { id: other.id, name: other.name, avatarUrl: pictureUrl(other.avatarPath) },
    canWrite: other.status === 'ACTIVE',
  }
}


// ---------------------------------------------------------------- starting


async function buyerAndItem(user, { itemId, orderId }) {
  if (orderId) {
    const order = await db.Order.findByPk(orderId, { include: { model: db.Item, as: 'item' } })
    if (!order) throw ApiError.notFound('This order does not exist.', 40408)
    if (![order.buyerId, order.item.sellerId].includes(user.id)) throw ApiError.forbidden('This order belongs to other users.')
    return { itemId: order.itemId, buyerId: order.buyerId }
  }


  const item = await db.Item.findByPk(itemId)
  const existing = await db.Conversation.findOne({ where: { itemId, buyerId: user.id } })
  // An old conversation opens again even when the item is sold or gone
  if (!existing && (!item || !['ON_SALE', 'RESERVED'].includes(item.status))) {
    throw ApiError.notFound('This item does not exist or is no longer available.', 40401)
  }
  if (item.sellerId === user.id) throw ApiError.forbidden('This is your own item.', 40311)
  return { itemId, buyerId: user.id }
}


// There is only one conversation per item and buyer. Two clicks at the same moment also give the same one,
// because the table does not allow a second row (UNIQUE), and findOrCreate then reads the first.
export async function startConversation(user, data) {
  const where = await buyerAndItem(user, data)
  const [conversation, isNew] = await db.Conversation.findOrCreate({ where })
  return { id: conversation.id, isNew }
}


// ---------------------------------------------------------------- lists


// All conversations of a user with the last message and the number of unread messages.
// One query for everything: a query for each conversation would be slow with many of them.
// Conversations without a message do not appear, so nobody gets an empty chat from a stranger.
export async function listConversations(user) {
  const rows = await sequelize.query(
    `SELECT c.id, i.id AS itemId, i.title, img.file_path AS coverPath,
            o.id AS otherId, o.name AS otherName, o.avatar_path AS otherPath,
            m.content, m.sender_id AS senderId, m.created_at AS sentAt,
            (SELECT COUNT(*) FROM messages u
              WHERE u.conversation_id = c.id AND u.sender_id <> :userId AND u.read_at IS NULL) AS unread
       FROM conversations c
       JOIN items i ON i.id = c.item_id
       JOIN users o ON o.id = IF(c.buyer_id = :userId, i.seller_id, c.buyer_id)
       JOIN messages m ON m.id = (SELECT MAX(id) FROM messages WHERE conversation_id = c.id)
       LEFT JOIN item_images img ON img.item_id = i.id AND img.sort_order = 0
      WHERE c.buyer_id = :userId OR i.seller_id = :userId
      ORDER BY m.id DESC
      LIMIT 200`,
    { replacements: { userId: user.id }, type: QueryTypes.SELECT },
  )


  const items = rows.map((row) => ({
    id: row.id,
    item: { id: row.itemId, title: row.title, coverUrl: pictureUrl(row.coverPath) },
    other: { id: row.otherId, name: row.otherName, avatarUrl: pictureUrl(row.otherPath) },
    lastMessage: { content: row.content, isOwn: row.senderId === user.id, createdAt: row.sentAt },
    unreadCount: Number(row.unread),
  }))
  return { items, unreadCount: items.reduce((sum, { unreadCount }) => sum + unreadCount, 0) }
}


// The newest messages, in the order of time. hasMore says if there are more in this direction.
export async function listMessages(user, id, { before, after, limit }) {
  await findConversation(user, id)


  const where = { conversationId: id }
  if (before) where.id = { [Op.lt]: before }
  if (after) where.id = { [Op.gt]: after }


  // One more than we need, only to see if there are more
  const rows = await db.Message.findAll({ where, order: [['id', after ? 'ASC' : 'DESC']], limit: limit + 1 })
  const hasMore = rows.length > limit
  const messages = rows.slice(0, limit)
  if (!after) messages.reverse()
  return { items: messages.map(messageJson), hasMore }
}


// ---------------------------------------------------------------- writing and reading


export async function sendMessage(user, id, { content }) {
  const { other } = await findConversation(user, id)
  if (other.status !== 'ACTIVE') throw ApiError.conflict(`${other.name} cannot receive messages at the moment.`, 40980)
  if (!mayWrite(user.id)) throw ApiError.tooMany('You write very fast. Please wait a minute.', 42902)


  const message = messageJson(await db.Message.create({ conversationId: id, senderId: user.id, content }))


  // The other person sees it at once. The sender may have a second tab open, so it gets the message too.
  sendLive(other.id, 'message', { ...message, senderName: user.name })
  sendLive(user.id, 'message', { ...message, senderName: user.name })
  return message
}


export async function markAsRead(user, id) {
  const { other } = await findConversation(user, id)
  const [count] = await db.Message.update(
    { readAt: new Date() },
    { where: { conversationId: id, senderId: other.id, readAt: null } },
  )
  if (count > 0) {
    sendLive(other.id, 'message.read', { conversationId: id }) // shows "Read" below the messages
    sendLive(user.id, 'message.seen', { conversationId: id }) // updates the counter in other tabs
  }
}
