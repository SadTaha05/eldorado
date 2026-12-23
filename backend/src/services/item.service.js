// Business rules for finding and showing items.
import { Op, QueryTypes } from 'sequelize'
import { db, sequelize } from '../models/index.js'
import { ApiError } from '../utils/ApiError.js'
import { likePattern } from '../utils/likePattern.js'

const SORT_ORDERS = {
  newest: [['createdAt', 'DESC']],
  price_asc: [['price', 'ASC']],
  price_desc: [['price', 'DESC']],
  popular: [['viewCount', 'DESC']],
}

const LEAVING_SOON_DAYS = 14
const VISIBLE_TO_EVERYONE = ['ON_SALE', 'RESERVED', 'SOLD']

// Date as text, for example 2026-12-31. The campus is in China (UTC+8).
function campusDate(daysFromToday = 0) {
  const time = Date.now() + 8 * 3600 * 1000 + daysFromToday * 24 * 3600 * 1000
  return new Date(time).toISOString().slice(0, 10)
}

// Builds the WHERE part. Only filters that the visitor uses are added.
export function buildSearchFilter(query) {
  const conditions = [
    { status: 'ON_SALE' },
    { availableUntil: { [Op.or]: [null, { [Op.gte]: campusDate() }] } },
  ]

  if (query.keyword) {
    conditions.push({
      [Op.or]: [
        { title: { [Op.like]: likePattern(query.keyword) } },
        { description: { [Op.like]: likePattern(query.keyword) } },
      ],
    })
  }
  if (query.categoryId) conditions.push({ categoryId: query.categoryId })
  if (query.meetupPointId) conditions.push({ meetupPointId: query.meetupPointId })
  if (query.sellerId) conditions.push({ sellerId: query.sellerId })
  if (query.condition) conditions.push({ itemCondition: query.condition })
  if (query.minPrice !== undefined) conditions.push({ price: { [Op.gte]: query.minPrice } })
  if (query.maxPrice !== undefined) conditions.push({ price: { [Op.lte]: query.maxPrice } })
  if (query.leavingSoon) conditions.push({ availableUntil: { [Op.lte]: campusDate(LEAVING_SOON_DAYS) } })

  return { [Op.and]: conditions }
}

// The data that every item card needs, loaded together with the items
const cardIncludes = () => [
  { model: db.User, as: 'seller', attributes: ['id', 'name'], where: { status: 'ACTIVE' } },
  { model: db.Category, as: 'category', attributes: ['id', 'name'] },
  { model: db.MeetupPoint, as: 'meetupPoint', attributes: ['id', 'name'] },
  { model: db.ItemImage, as: 'images', attributes: ['filePath'], where: { sortOrder: 0 }, required: false },
]

function toCard(item) {
  return {
    id: item.id,
    title: item.title,
    price: item.price,
    isNegotiable: item.isNegotiable,
    condition: item.itemCondition,
    status: item.status,
    availableUntil: item.availableUntil,
    createdAt: item.createdAt,
    coverUrl: item.images[0]?.url ?? null,
    category: item.category,
    meetupPoint: item.meetupPoint,
    seller: item.seller,
  }
}

export async function searchItems(query) {
  const { rows, count } = await db.Item.findAndCountAll({
    where: buildSearchFilter(query),
    include: cardIncludes(),
    order: [...SORT_ORDERS[query.sort], ['id', 'DESC']],
    limit: query.pageSize,
    offset: (query.page - 1) * query.pageSize,
    distinct: true, // count items, not item-picture pairs
    subQuery: false,
  })
  return { items: rows.map(toCard), total: count, page: query.page, pageSize: query.pageSize }
}

// Rating and number of trades are calculated here and never stored twice (3NF).
export async function getSellerSummary(sellerId) {
  const [row] = await sequelize.query(
    `SELECT
       (SELECT COUNT(*) FROM orders o JOIN items i ON i.id = o.item_id
         WHERE o.status = 'COMPLETED' AND (i.seller_id = :sellerId OR o.buyer_id = :sellerId)) AS completedTrades,
       ROUND(AVG(r.rating), 1) AS averageRating,
       COUNT(r.id) AS reviewCount
     FROM reviews r
     JOIN orders o ON o.id = r.order_id
     JOIN items i ON i.id = o.item_id
     WHERE r.is_hidden = FALSE
       AND r.reviewer_id <> :sellerId
       AND (i.seller_id = :sellerId OR o.buyer_id = :sellerId)`,
    { replacements: { sellerId }, type: QueryTypes.SELECT },
  )
  return {
    completedTrades: Number(row.completedTrades),
    reviewCount: Number(row.reviewCount),
    averageRating: row.averageRating === null ? null : Number(row.averageRating),
  }
}

async function findSimilarItems(item) {
  const rows = await db.Item.findAll({
    where: {
      [Op.and]: [buildSearchFilter({ categoryId: item.categoryId }), { id: { [Op.ne]: item.id } }],
    },
    include: cardIncludes(),
    order: SORT_ORDERS.newest,
    limit: 4,
    subQuery: false,
  })
  return rows.map(toCard)
}

export async function getItem(id, viewer) {
  const item = await db.Item.findByPk(id, {
    include: [
      { model: db.User, as: 'seller', attributes: ['id', 'name', 'bio', 'avatarPath', 'status', 'createdAt'] },
      { model: db.Category, as: 'category', attributes: ['id', 'name'] },
      { model: db.MeetupPoint, as: 'meetupPoint', attributes: ['id', 'name', 'description'] },
      { model: db.ItemImage, as: 'images', attributes: ['id', 'filePath', 'sortOrder', 'url'] },
    ],
    order: [[{ model: db.ItemImage, as: 'images' }, 'sortOrder', 'ASC']],
  })

  const isOwner = viewer?.id === item?.sellerId
  const isAdmin = viewer?.role === 'admin'
  const isPublic = item && VISIBLE_TO_EVERYONE.includes(item.status) && item.seller.status === 'ACTIVE'
  const isHiddenFromOwner = item && ['DELETED', 'REMOVED'].includes(item.status)

  if (!item || !(isPublic || isAdmin || (isOwner && !isHiddenFromOwner))) {
    throw ApiError.notFound('This item does not exist or is no longer available.', 40401)
  }

  // A direct update: it must not touch the version that protects real changes.
  if (!isOwner && !isAdmin) {
    await sequelize.query('UPDATE items SET view_count = view_count + 1, updated_at = updated_at WHERE id = :id', {
      replacements: { id },
    })
  }

  const [sellerSummary, similarItems] = await Promise.all([getSellerSummary(item.sellerId), findSimilarItems(item)])

  return {
    ...toCard(item),
    description: item.description,
    usageInfo: item.usageInfo,
    viewCount: item.viewCount + (isOwner || isAdmin ? 0 : 1),
    images: item.images.map(({ id: imageId, url }) => ({ id: imageId, url })),
    isOwner,
    seller: {
      id: item.seller.id,
      name: item.seller.name,
      bio: item.seller.bio,
      avatarUrl: item.seller.avatarPath ? `/uploads/${item.seller.avatarPath}` : null,
      memberSince: item.seller.createdAt,
      ...sellerSummary,
    },
    similarItems,
  }
}
