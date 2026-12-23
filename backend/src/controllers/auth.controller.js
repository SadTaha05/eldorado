// Translates between HTTP and the auth service. No business rules in here.
import * as authService from '../services/auth.service.js'
import { ok, created, noContent } from '../utils/respond.js'

export async function register(req, res) {
  created(res, await authService.register(req.valid.body))
}

export async function login(req, res) {
  ok(res, await authService.login(req.valid.body))
}

export async function logout(req, res) {
  await authService.logout(req.user)
  noContent(res)
}

export async function getMe(req, res) {
  ok(res, await authService.getAccount(req.user))
}

export async function changePassword(req, res) {
  ok(res, await authService.changePassword(req.user, req.valid.body))
}

export async function resubmit(req, res) {
  ok(res, await authService.resubmit(req.user, req.valid.body))
}
