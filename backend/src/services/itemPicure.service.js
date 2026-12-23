// Business rules for the pictures of an existing item: add, sort, remove.
// The picture with the position 0 is the cover. The positions never have a gap.
import { db, sequelize } from '../models/index.js'
import { ApiError } from '../utils/ApiError.js'
import { MAX_PICTURES } from '../validators/sellItem.validator.js'
import { savePictures, deletePictures } from './image.service.js'
import { findOwnItem, PICTURE_OPTIONS } from './sellItem.service.js'

const loadPictures = (itemId, transaction) =>
  db.ItemImage.findAll({ where: { itemId }, order: [['sortOrder', 'ASC']], transaction })

const toJson = (pictures) => pictures.map(({ id, url }) => ({ id, url }))

async function saveOrder(pictures, transaction) {
  for (const [sortOrder, picture] of pictures.entries()) {
    await picture.update({ sortOrder }, { transaction })
  }
}

export async function addPictures(user, itemId, files) {
  if (files.length === 0) throw ApiError.badRequest('Please choose at least one picture.')

  let newPaths = []
  try {
    return await sequelize.transaction(async (transaction) => {
      await findOwnItem(user, itemId, transaction)
      const pictures = await loadPictures(itemId, transaction)
      if (pictures.length + files.length > MAX_PICTURES) {
        throw ApiError.badRequest(`An item can have at most ${MAX_PICTURES} pictures. This one has ${pictures.length}.`)
      }
      newPaths = await savePictures(files, PICTURE_OPTIONS)
      const rows = newPaths.map((filePath, index) => ({ itemId, filePath, sortOrder: pictures.length + index }))
      await db.ItemImage.bulkCreate(rows, { transaction })
      return toJson(await loadPictures(itemId, transaction))
    })
  } catch (error) {
    await deletePictures(newPaths)
    throw error
  }
}

export async function sortPictures(user, itemId, imageIds) {
  return sequelize.transaction(async (transaction) => {
    await findOwnItem(user, itemId, transaction)
    const pictures = await loadPictures(itemId, transaction)

    // The list must contain every picture of this item exactly once.
    const sorted = imageIds.map((id) => pictures.find((picture) => picture.id === id))
    const isComplete = sorted.every(Boolean) && new Set(imageIds).size === pictures.length
    if (!isComplete) throw ApiError.badRequest('Please send the ID of every picture of this item once.')

    await saveOrder(sorted, transaction)
    return toJson(sorted)
  })
}

export async function removePicture(user, itemId, imageId) {
  const filePath = await sequelize.transaction(async (transaction) => {
    await findOwnItem(user, itemId, transaction)
    const pictures = await loadPictures(itemId, transaction)
    const removed = pictures.find((picture) => picture.id === imageId)
    if (!removed) throw ApiError.notFound('This picture does not exist.', 40407)
    if (pictures.length === 1) {
      throw ApiError.conflict('An item needs at least one picture. Add another one first.', 40953)
    }
    await removed.destroy({ transaction })
    await saveOrder(pictures.filter((picture) => picture !== removed), transaction)
    return removed.filePath
  })
  await deletePictures([filePath]) // only after the database has saved the change
}
