import * as adminUserService from '../services/adminUser.service.js'
import { ok } from '../utils/respond.js'

export async function listUsers(req, res) {
  ok(res, await adminUserService.listUsers(req.valid.query))
}

export async function getUser(req, res) {
  ok(res, await adminUserService.getUser(req.valid.params.id))
}

export async function updateUser(req, res) {
  ok(res, await adminUserService.updateUser(req.user, req.valid.params.id, req.valid.body))
}
