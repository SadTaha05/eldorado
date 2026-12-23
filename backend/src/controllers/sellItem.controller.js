import * as sellItemService from '../services/sellItem.service.js'
import * as itemPictureService from '../services/itemPicture.service.js'
import { getItem, searchItems } from '../services/item.service.js'
import { ok, created, noContent } from '../utils/respond.js'

export async function createItem(req, res) {
  const id = await sellItemService.createItem(req.user, req.valid.body, req.files ?? [])
  created(res, await getItem(id, req.user))
}

export async function updateItem(req, res) {
  const { id } = req.valid.params
  await sellItemService.updateItem(req.user, id, req.valid.body)
  ok(res, await getItem(id, req.user))
}

export async function changeShelf(req, res) {
  const { id } = req.valid.params
  const { status } = req.valid.body
  await sellItemService.changeShelf(req.user, id, status)
  ok(res, { id, status })
}

export async function deleteItem(req, res) {
  await sellItemService.deleteItem(req.user, req.valid.params.id)
  noContent(res)
}

export async function listOwnItems(req, res) {
  ok(res, await sellItemService.listOwnItems(req.user))
}

export async function listItemsOfUser(req, res) {
  ok(res, await searchItems({ ...req.valid.query, sellerId: req.valid.params.id }))
}

export async function addPictures(req, res) {
  created(res, await itemPictureService.addPictures(req.user, req.valid.params.id, req.files ?? []))
}

export async function sortPictures(req, res) {
  ok(res, await itemPictureService.sortPictures(req.user, req.valid.params.id, req.valid.body.imageIds))
}

export async function removePicture(req, res) {
  const { id, imageId } = req.valid.params
  await itemPictureService.removePicture(req.user, id, imageId)
  noContent(res)
}
