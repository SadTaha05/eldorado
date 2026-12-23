// Business rules for reviews: who may write, change, delete and hide them.
import { Op } from 'sequelize'
import { db, sequelize } from '../models/index.js'
import { ApiError } from '../utils/ApiError.js'
import { DAYS_TO_EDIT, DAYS_TO_REVIEW, isEditOpen, isReviewOpen, reviewUntil, summarize } from '../utils/reviewRules.js'
import { notify } from './notify.service.js'
import { getPublicProfile } from './profile.service.js'

const starsText = (rating) => (rating === 1 ? '1 star' : `${rating} stars`)

const withReviewer = { model: db.User, as: 'reviewer', attributes: ['id', 'name', 'avatarPath'] }
const withItem = { model: db.Item, as: 'item', attributes: ['id', 'title', 'sellerId'] }

// ---------------------------------------------------------------- reading

function toJson(review, viewer) {
  const isOwn = review.reviewerId === viewer?.id
  const { id, name, avatarPath } = review.reviewer
  return {
    id: review.id,
    rating: review.rating,
    comment: review.comment,
    isHidden: review.isHidden,
    createdAt: review.createdAt,
    reviewer: { id, name, avatarUrl: avatarPath ? `/uploads/${avatarPath}` : null },
    isOwn,
    canEdit: isOwn && !review.isHidden && isEditOpen(review.createdAt),
    canDelete: isOwn && !review.isHidden,
  }
}

// Loads an order and checks that this person belongs to it
async function findTrade(user, orderId) {
  const order = await db.Order.findByPk(orderId, { include: withItem })
  if (!order) throw ApiError.notFound('This order does not exist.', 40408)

  const isBuyer = order.buyerId === user.id
  const isSeller = order.item.sellerId === user.id
  if (!isBuyer && !isSeller && user.role !== 'admin') throw ApiError.forbidden('This order belongs to other users.')

  const finished = await db.OrderStatusLog.findOne({
    where: { orderId, status: 'COMPLETED' },
    order: [['id', 'DESC']],
  })
  return {
    order,
    tookPart: isBuyer || isSeller,
    otherId: isBuyer ? order.item.sellerId : order.buyerId,
    completedAt: order.status === 'COMPLETED' && finished ? finished.createdAt : null,
  }
}

// The reviews of one trade: at most two
export async function getOrderReviews(user, orderId) {
  const { tookPart, completedAt } = await findTrade(user, orderId)
  const reviews = await db.Review.findAll({ where: { orderId }, include: withReviewer, order: [['id', 'ASC']] })

  const hasOwn = reviews.some((review) => review.reviewerId === user.id)
  // A hidden review is visible only for its author and for admins
  const visible = reviews.filter((review) => !review.isHidden || review.reviewerId === user.id || user.role === 'admin')
  return {
    canReview: tookPart && !hasOwn && isReviewOpen(completedAt),
    reviewUntil: completedAt && reviewUntil(completedAt),
    reviews: visible.map((review) => toJson(review, user)),
  }
}

// The reviews that other people wrote about this user
export async function listUserReviews(viewer, userId, { page, pageSize }) {
  await getPublicProfile(userId, viewer) // answers 404 when this visitor may not see the profile

  const about = {
    reviewerId: { [Op.ne]: userId },
    [Op.or]: [{ '$order.buyer_id$': userId }, { '$order.item.seller_id$': userId }],
  }
  const trade = { model: db.Order, as: 'order', attributes: ['id', 'buyerId'], include: withItem }

  const [{ rows, count }, counted] = await Promise.all([
    db.Review.findAndCountAll({
      where: viewer?.role === 'admin' ? about : { ...about, isHidden: false },
      include: [withReviewer, trade],
      order: [
        ['createdAt', 'DESC'],
        ['id', 'DESC'],
      ],
      limit: pageSize,
      offset: (page - 1) * pageSize,
      subQuery: false,
    }),
    db.Review.findAll({ where: { ...about, isHidden: false }, include: trade, attributes: ['rating'] }),
  ])

  return {
    items: rows.map((review) => ({
      ...toJson(review, viewer),
      itemTitle: review.order.item.title,
      role: review.order.buyerId === userId ? 'buyer' : 'seller', // the role of the reviewed user
    })),
    total: count,
    page,
    pageSize,
    summary: summarize(counted.map(({ rating }) => rating)), // hidden reviews do not count
  }
}

// ---------------------------------------------------------------- writing

export async function createReview(user, orderId, { rating, comment }) {
  const { order, tookPart, otherId, completedAt } = await findTrade(user, orderId)
  if (!tookPart) throw ApiError.forbidden('Only the buyer and the seller can review this trade.')
  if (!completedAt) throw ApiError.conflict('You can write a review after the trade is complete.', 40970)

  const existing = await db.Review.findOne({ where: { orderId, reviewerId: user.id } })
  if (existing) throw ApiError.conflict('You already reviewed this trade.', 40971)
  if (!isReviewOpen(completedAt)) {
    throw ApiError.conflict(`The ${DAYS_TO_REVIEW} days for a review are over.`, 40972)
  }

  return sequelize.transaction(async (transaction) => {
    const review = await db.Review.create(
      { orderId, reviewerId: user.id, rating, comment: comment ?? null },
      { transaction },
    )
    await notify(
      {
        userId: otherId,
        type: 'REVIEW',
        content: `${user.name} gave you ${starsText(rating)} for the trade of "${order.item.title}".`,
        linkPath: `/orders/${orderId}`,
      },
      transaction,
    )
    return review.id
  })
}

async function findReview(id) {
  const review = await db.Review.findByPk(id, { include: withReviewer })
  if (!review) throw ApiError.notFound('This review does not exist.', 40410)
  return review
}

async function findOwn(user, id) {
  const review = await findReview(id)
  if (review.reviewerId !== user.id) throw ApiError.forbidden('Only the author can change this review.')
  // Otherwise the author could delete a hidden review and publish the same text again
  if (review.isHidden) throw ApiError.conflict('An admin has hidden this review, so it cannot change any more.', 40973)
  return review
}

export async function getReview(user, id) {
  return toJson(await findReview(id), user)
}

export async function editReview(user, id, { rating, comment }) {
  const review = await findOwn(user, id)
  if (!isEditOpen(review.createdAt)) {
    throw ApiError.conflict(`A review can only change in the first ${DAYS_TO_EDIT} days.`, 40974)
  }
  await review.update({ rating, comment: comment ?? null })
  return toJson(review, user)
}

// The author can delete a visible review at any time
export async function deleteReview(user, id) {
  const review = await findOwn(user, id)
  await review.destroy()
}

// An admin hides a review that breaks the rules, or shows it again
export async function moderateReview(admin, id, { isHidden, reason }) {
  const review = await findReview(id)
  if (review.isHidden === isHidden) {
    throw ApiError.conflict(isHidden ? 'This review is already hidden.' : 'This review is already visible.', 40975)
  }

  await sequelize.transaction(async (transaction) => {
    await review.update({ isHidden }, { transaction })
    await db.AdminAction.create(
      { adminId: admin.id, action: isHidden ? 'HIDE_REVIEW' : 'SHOW_REVIEW', targetUserId: review.reviewerId, reason },
      { transaction },
    )
    await notify(
      {
        userId: review.reviewerId,
        type: 'REVIEW',
        content: `An admin ${isHidden ? 'hid your review' : 'made your review visible again'}. Reason: ${reason}`,
        linkPath: `/orders/${review.orderId}`,
      },
      transaction,
    )
  })
  return toJson(review, admin)
}
