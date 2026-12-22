import * as itemService from '../services/item.service.js'
import { ok } from '../utils/respond.js'

export async function searchItems(req, res) {
  ok(res, await itemService.searchItems(req.valid.query))
}

export async function getItem(req, res) {
  ok(res, await itemService.getItem(req.valid.params.id, req.user))
}
