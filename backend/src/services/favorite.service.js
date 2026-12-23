// Business rules for favourites.
import { db } from '../models/index.js'
import { ApiError } from '../utils/ApiError.js'
import { cardIncludes, toCard } from './item.service.js'

const VISIBLE = ['ON_SALE', 'RESERVED', 'SOLD']

export async function listFavorites(user) {
  const favorites = await db.Favorite.findAll({
    where: { userId: user.id },
    include: { model: db.Item, as: 'item', where: { status: VISIBLE }, include: cardIncludes() },
    order: [['createdAt', 'DESC'], ['itemId', 'DESC']],
  })
  return favorites.map((favorite) => toCard(favorite.item))
}

export async function addFavorite(user, itemId) {
  const item = await db.Item.findOne({ where: { id: itemId, status: VISIBLE } })
  if (!item) throw ApiError.notFound('This item does not exist or is no longer available.', 40401)
  if (item.sellerId === user.id) throw ApiError.badRequest('This is your own item.', null, 40011)
  // Saving the same item twice keeps one row
  await db.Favorite.bulkCreate([{ userId: user.id, itemId }], { ignoreDuplicates: true })
}

export async function removeFavorite(user, itemId) {
  await db.Favorite.destroy({ where: { userId: user.id, itemId } })
}
