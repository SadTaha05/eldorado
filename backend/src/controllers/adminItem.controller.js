import * as adminItemService from '../services/adminItem.service.js'
import { ok } from '../utils/respond.js'

export async function listAllItems(req, res) {
  ok(res, await adminItemService.listAllItems(req.valid.query))
}

export async function moderateItem(req, res) {
  ok(res, await adminItemService.moderateItem(req.user, req.valid.params.id, req.valid.body))
}

export async function listActions(req, res) {
  ok(res, await adminItemService.listActions(req.valid.query))
}
