// Business rules for sellers: publish, edit, hide and delete the own items.
import { Op, QueryTypes } from 'sequelize'
import { db, sequelize } from '../models/index.js'
import { ApiError } from '../utils/ApiError.js'
import { campusDate } from '../utils/campusDate.js'
import { announce } from '../utils/events.js'
import { cardIncludes, toCard } from './item.service.js'
import { savePictures, deletePictures } from './image.service.js'
import { notifyMany } from './notify.service.js'

export const PICTURE_OPTIONS = { folder: 'items', width: 1280, height: 1280 }

const fieldError = (field, message) => ApiError.badRequest(message, { fields: { [field]: message } })

// The columns of the table have slightly other names than the fields of the form.
const toRow = ({ condition, ...data }) => ({ ...data, itemCondition: condition })

// Finds an item and checks that this user may change it now.
// The lock makes a second change of the same item wait until this one is finished.
export async function findOwnItem(user, id, transaction) {
  const item = await db.Item.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE })
  if (!item || ['DELETED', 'REMOVED'].includes(item.status)) {
    throw ApiError.notFound('This item does not exist or is no longer available.', 40401)
  }
  if (item.sellerId !== user.id) throw ApiError.forbidden('This item belongs to another user.')
  if (item.status === 'RESERVED') {
    throw ApiError.conflict('This item is reserved for a buyer. Finish or cancel the order first.', 40950)
  }
  if (item.status === 'SOLD') throw ApiError.conflict('This item is already sold.', 40951)
  return item
}

// Hidden categories and places cannot be chosen for a new item.
async function checkChoices({ categoryId, meetupPointId }, transaction) {
  const category = await db.Category.findOne({ where: { id: categoryId, isActive: true }, transaction })
  if (!category) throw fieldError('categoryId', 'Please choose a category from the list.')
  const point = await db.MeetupPoint.findOne({ where: { id: meetupPointId, isActive: true }, transaction })
  if (!point) throw fieldError('meetupPointId', 'Please choose a meet-up point from the list.')
}

// The item and all its pictures are saved together, or nothing is saved.
export async function createItem(user, data, files) {
  if (files.length === 0) throw fieldError('images', 'Please add at least one picture.')
  await checkChoices(data)

  const filePaths = await savePictures(files, PICTURE_OPTIONS)
  try {
    return await sequelize.transaction(async (transaction) => {
      const item = await db.Item.create({ ...toRow(data), sellerId: user.id }, { transaction })
      const images = filePaths.map((filePath, sortOrder) => ({ itemId: item.id, filePath, sortOrder }))
      await db.ItemImage.bulkCreate(images, { transaction })
      return item.id
    })
  } catch (error) {
    await deletePictures(filePaths)
    throw error
  }
}

// Everybody who saved this item gets a message when it becomes cheaper.
async function tellAboutLowerPrice(item, oldPrice, transaction) {
  const favorites = await db.Favorite.findAll({ where: { itemId: item.id }, transaction })
  if (favorites.length === 0) return
  await notifyMany(
    favorites.map((favorite) => favorite.userId),
    {
      type: 'PRICE',
      content: `"${item.title}" is cheaper now: ¥${item.price} instead of ¥${oldPrice}.`,
      linkPath: `/items/${item.id}`,
    },
    transaction,
  )
}

export async function updateItem(user, id, data) {
  await sequelize.transaction(async (transaction) => {
    const item = await findOwnItem(user, id, transaction)
    const isNewChoice = data.categoryId !== item.categoryId || data.meetupPointId !== item.meetupPointId
    if (isNewChoice) await checkChoices(data, transaction)

    const oldPrice = item.price
    await item.update(toRow(data), { transaction })
    if (item.price < oldPrice && item.status === 'ON_SALE') await tellAboutLowerPrice(item, oldPrice, transaction)
  })
}

export async function changeShelf(user, id, status) {
  await sequelize.transaction(async (transaction) => {
    const item = await findOwnItem(user, id, transaction)
    const isOver = item.availableUntil && item.availableUntil < campusDate()
    if (status === 'ON_SALE' && isOver) {
      throw ApiError.conflict('The last day of this item is over. Edit the item and choose a new date first.', 40952)
    }
    await item.update({ status }, { transaction })
  })
}

// The row stays in the database, because reports and old orders can point to it.
export async function deleteItem(user, id) {
  await sequelize.transaction(async (transaction) => {
    const item = await findOwnItem(user, id, transaction)
    await item.update({ status: 'DELETED' }, { transaction })
    await announce('item.gone', {
      itemId: id,
      reason: 'The seller deleted the item.',
      changedBy: user.id,
      transaction,
    })
  })
}

// How often was each item saved, and how many buyers wait for an answer?
async function countInterest(sellerId) {
  const rows = await sequelize.query(
    `SELECT i.id,
       (SELECT COUNT(*) FROM favorites f WHERE f.item_id = i.id) AS savedCount,
       (SELECT COUNT(*) FROM orders o WHERE o.item_id = i.id AND o.status = 'PENDING') AS requestCount
     FROM items i WHERE i.seller_id = :sellerId`,
    { replacements: { sellerId }, type: QueryTypes.SELECT },
  )
  return new Map(rows.map((row) => [row.id, row]))
}

export async function listOwnItems(user) {
  const [items, interest] = await Promise.all([
    db.Item.findAll({
      where: { sellerId: user.id, status: { [Op.ne]: 'DELETED' } },
      include: cardIncludes(),
      order: [['id', 'DESC']],
    }),
    countInterest(user.id),
  ])
  return items.map((item) => ({
    ...toCard(item),
    viewCount: item.viewCount,
    savedCount: Number(interest.get(item.id)?.savedCount ?? 0),
    requestCount: Number(interest.get(item.id)?.requestCount ?? 0),
  }))
}
