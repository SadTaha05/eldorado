import * as profileService from '../services/profile.service.js'
import { ok, noContent } from '../utils/respond.js'

export async function getPublicProfile(req, res) {
  ok(res, await profileService.getPublicProfile(req.valid.params.id, req.user))
}

export async function updateProfile(req, res) {
  ok(res, await profileService.updateProfile(req.user, req.valid.body))
}

export async function changeAvatar(req, res) {
  ok(res, await profileService.changeAvatar(req.user, req.files?.[0]))
}

export async function removeAvatar(req, res) {
  await profileService.removeAvatar(req.user)
  noContent(res)
}

export async function closeAccount(req, res) {
  await profileService.closeAccount(req.user, req.valid.body)
  noContent(res)
}
