import * as favoriteService from '../services/favorite.service.js'
import { ok, noContent } from '../utils/respond.js'

export async function listFavorites(req, res) {
  ok(res, await favoriteService.listFavorites(req.user))
}

export async function addFavorite(req, res) {
  await favoriteService.addFavorite(req.user, req.valid.params.id)
  ok(res, { itemId: req.valid.params.id, isSaved: true })
}

export async function removeFavorite(req, res) {
  await favoriteService.removeFavorite(req.user, req.valid.params.id)
  noContent(res)
}
