// Business rules for admins: approve, reject, block and edit users.
import { Op } from 'sequelize'
import { db, sequelize } from '../models/index.js'
import { endLive } from '../live/index.js'
import { ApiError } from '../utils/ApiError.js'
import { likePattern } from '../utils/likePattern.js'
import { notify } from './notify.service.js'
import { cancelOrdersOfUser, countOpenOrders } from './order.service.js'

// Which status can follow which one, and how the decision is recorded.
const STATUS_CHANGES = {
  'PENDING>ACTIVE': 'APPROVE_USER',
  'PENDING>REJECTED': 'REJECT_USER',
  'REJECTED>ACTIVE': 'APPROVE_USER',
  'ACTIVE>BLOCKED': 'BLOCK_USER',
  'BLOCKED>ACTIVE': 'UNBLOCK_USER',
}

const DEFAULT_REASONS = {
  APPROVE_USER: 'Student ID and home country checked',
  UNBLOCK_USER: 'Block removed',
  EDIT_USER: 'Account data corrected',
}

export async function listUsers({ keyword, status, page, pageSize }) {
  const where = {}
  if (status) where.status = status
  if (keyword) {
    const pattern = likePattern(keyword)
    where[Op.or] = [{ name: { [Op.like]: pattern } }, { email: { [Op.like]: pattern } }]
  }

  const { rows, count } = await db.User.findAndCountAll({
    where,
    order: [['createdAt', 'DESC'], ['id', 'DESC']],
    limit: pageSize,
    offset: (page - 1) * pageSize,
  })
  const pendingCount = await db.User.count({ where: { status: 'PENDING' } })

  return { items: rows.map((user) => user.toPrivateJson()), total: count, page, pageSize, pendingCount }
}

// The message that the user finds after the next login
const ACCOUNT_MESSAGES = {
  APPROVE_USER: () => 'Welcome to El Dorado! Your account is approved. You can buy and sell now.',
  REJECT_USER: (reason) => `Your account was not approved: ${reason}`,
}

async function findUser(id, options = {}) {
  const user = await db.User.findByPk(id, options)
  if (!user) throw ApiError.notFound('This user does not exist.', 40402)
  return user
}

export async function getUser(id) {
  const user = await findUser(id)
  const history = await db.AdminAction.findAll({
    where: { targetUserId: id },
    include: { model: db.User, as: 'admin', attributes: ['id', 'name'] },
    order: [['id', 'DESC']],
  })
  return {
    ...user.toPrivateJson(),
    history: history.map((row) => ({
      id: row.id,
      action: row.action,
      reason: row.reason,
      adminName: row.admin.name,
      createdAt: row.createdAt,
    })),
  }
}

// Admins never trade: they decide disputes and reports, so they must not be part of them.
async function checkNewRole(user, role, transaction) {
  if (role === 'user') {
    if (user.studentId) return
    throw ApiError.conflict('This account has no student ID, so it can only be an admin account.', 40917)
  }
  if (user.status !== 'ACTIVE') {
    throw ApiError.conflict('Only an approved account can become an admin.', 40915)
  }
  const itemsForSale = await db.Item.count({ where: { sellerId: user.id, status: ['ON_SALE', 'RESERVED'] }, transaction })
  if (itemsForSale > 0 || (await countOpenOrders(user.id, transaction)) > 0) {
    throw ApiError.conflict('This user still has items on sale or open orders. Admin accounts cannot trade.', 40916)
  }
}

export async function updateUser(admin, id, { name, role, status, reason }) {
  if (admin.id === id && (role === 'user' || status)) {
    throw ApiError.conflict('You cannot block or demote your own account.', 40911)
  }

  // The change and its record belong together: both are saved, or none of them.
  return sequelize.transaction(async (transaction) => {
    const user = await findUser(id, { transaction, lock: transaction.LOCK.UPDATE })
    if (user.status === 'CLOSED') throw ApiError.conflict('This account is closed. Nobody can change it.', 40918)
    const actions = []

    if (status && status !== user.status) {
      const action = STATUS_CHANGES[`${user.status}>${status}`]
      if (!action) {
        throw ApiError.conflict(`An account with the status ${user.status} cannot become ${status}.`, 40912)
      }
      user.status = status
      if (status === 'BLOCKED') {
        user.tokenVersion += 1
        transaction.afterCommit(() => endLive(user.id))
      }
      actions.push(action)
    }
    const isNewRole = role && role !== user.role
    if (isNewRole) {
      await checkNewRole(user, role, transaction)
      user.role = role
      user.tokenVersion += 1 // the next login uses the new role
      transaction.afterCommit(() => endLive(user.id))
    }
    if (isNewRole || (name && name !== user.name)) {
      user.name = name ?? user.name
      actions.push('EDIT_USER')
    }

    await user.save({ transaction })
    if (user.status === 'BLOCKED' && actions.includes('BLOCK_USER')) {
      await cancelOrdersOfUser(user.id, { changedBy: admin.id, transaction })
    }
    for (const action of actions) {
      await db.AdminAction.create(
        { adminId: admin.id, action, targetUserId: user.id, reason: reason ?? DEFAULT_REASONS[action] },
        { transaction },
      )
      const message = ACCOUNT_MESSAGES[action]
      if (message) {
        await notify({ userId: user.id, type: 'ACCOUNT', content: message(reason), linkPath: '/account' }, transaction)
      }
    }
    return user.toPrivateJson()
  })
}
