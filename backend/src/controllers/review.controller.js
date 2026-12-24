import * as reviewService from '../services/review.service.js'
import { ok, created, noContent } from '../utils/respond.js'

export async function getOrderReviews(req, res) {
  ok(res, await reviewService.getOrderReviews(req.user, req.valid.params.id))
}

export async function createReview(req, res) {
  const id = await reviewService.createReview(req.user, req.valid.params.id, req.valid.body)
  created(res, await reviewService.getReview(req.user, id))
}

export async function listUserReviews(req, res) {
  ok(res, await reviewService.listUserReviews(req.user, req.valid.params.id, req.valid.query))
}

export async function editReview(req, res) {
  ok(res, await reviewService.editReview(req.user, req.valid.params.id, req.valid.body))
}

export async function deleteReview(req, res) {
  await reviewService.deleteReview(req.user, req.valid.params.id)
  noContent(res)
}

export async function moderateReview(req, res) {
  ok(res, await reviewService.moderateReview(req.user, req.valid.params.id, req.valid.body))
}
