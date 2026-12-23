// Business rules for profiles: the public page, the own data, the picture, closing the account.
import bcrypt from 'bcryptjs'
import { randomUUID } from 'node:crypto'
import { QueryTypes } from 'sequelize'
import { db, sequelize } from '../models/index.js'
import { endLive } from '../live/index.js'
import { ApiError } from '../utils/ApiError.js'
import { buildSearchFilter, getSellerSummary } from './item.service.js'
import { savePicture, deletePictures } from './image.service.js'

const AVATAR_SIZE = 320

// Everybody can open this page, so it never contains email, student ID or home country.
export async function getPublicProfile(id, viewer) {
  const user = await db.User.findByPk(id)
  const isVisible = user?.role === 'user' && user.status === 'ACTIVE'
  const isSpecialViewer = viewer && (viewer.id === id || viewer.role === 'admin')

  if (!user || !(isVisible || isSpecialViewer)) {
    throw ApiError.notFound('This profile does not exist or is no longer available.', 40402)
  }

  const [summary, itemsOnSale] = await Promise.all([
    getSellerSummary(id),
    isVisible ? db.Item.count({ where: buildSearchFilter({ sellerId: id }) }) : 0,
  ])
  return {
    id: user.id,
    name: user.name,
    bio: user.bio,
    avatarUrl: user.avatarPath ? `/uploads/${user.avatarPath}` : null,
    memberSince: user.createdAt,
    isOwn: viewer?.id === id,
    isVisible,
    itemsOnSale,
    ...summary,
  }
}

export async function updateProfile(user, { name, bio }) {
  await user.update({ name, bio: bio ?? null })
  return user.toPrivateJson()
}

export async function changeAvatar(user, file) {
  if (!file) {
    const message = 'Please choose a picture.'
    throw ApiError.badRequest(message, { fields: { avatar: message } })
  }
  const oldPath = user.avatarPath
  const newPath = await savePicture(file, { folder: 'avatars', width: AVATAR_SIZE, height: AVATAR_SIZE, fit: 'cover' })
  await user.update({ avatarPath: newPath })
  await deletePictures([oldPath]) // last step: the old picture goes only when the new one is safe
  return user.toPrivateJson()
}

export async function removeAvatar(user) {
  const oldPath = user.avatarPath
  await user.update({ avatarPath: null })
  await deletePictures([oldPath])
}

async function countOpenOrders(userId, transaction) {
  const [{ total }] = await sequelize.query(
    `SELECT COUNT(*) AS total
       FROM orders o JOIN items i ON i.id = o.item_id
      WHERE (o.buyer_id = :userId OR i.seller_id = :userId)
        AND o.status IN ('PENDING', 'ACCEPTED', 'HANDED_OVER', 'DISPUTED')`,
    { replacements: { userId }, type: QueryTypes.SELECT, transaction },
  )
  return Number(total)
}

// The row stays, because old trades and reviews still point to it.
// But nothing in it tells any more who the person was.
export async function closeAccount(user, { password }) {
  if (user.role === 'admin') throw ApiError.conflict('An admin account cannot be closed.', 40913)

  if (!(await bcrypt.compare(password, user.password))) {
    const message = 'The password is not correct.'
    throw ApiError.badRequest(message, { fields: { password: message } })
  }

  const avatarPath = user.avatarPath
  await sequelize.transaction(async (transaction) => {
    await user.reload({ transaction, lock: transaction.LOCK.UPDATE })

    const openOrders = await countOpenOrders(user.id, transaction)
    if (openOrders > 0) {
      throw ApiError.conflict('You still have open orders. Finish or cancel them first.', 40914)
    }

    await db.Item.update(
      { status: 'DELETED' },
      { where: { sellerId: user.id, status: ['ON_SALE', 'OFF_SHELF'] }, transaction },
    )
    await db.Notification.destroy({ where: { userId: user.id }, transaction })
    await sequelize.query('DELETE FROM favorites WHERE user_id = :userId', {
      replacements: { userId: user.id },
      transaction,
    })
    await user.update(
      {
        status: 'CLOSED',
        name: 'Former student',
        email: `closed-${user.id}@eldorado.invalid`,
        studentId: `closed-${user.id}`,
        homeCountry: 'XX',
        password: await bcrypt.hash(randomUUID(), 10),
        bio: null,
        avatarPath: null,
        tokenVersion: user.tokenVersion + 1,
      },
      { transaction },
    )
  })
  endLive(user.id)
  await deletePictures([avatarPath])
}
