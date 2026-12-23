// Translates between HTTP and the services for categories and meet-up points.
import * as categoryService from '../services/category.service.js'
import * as meetupPointService from '../services/meetupPoint.service.js'
import { ok, created, noContent } from '../utils/respond.js'

const isAdmin = (req) => req.user?.role === 'admin'

export async function listCategories(req, res) {
  ok(res, await categoryService.listCategories({ includeInactive: isAdmin(req) }))
}

export async function createCategory(req, res) {
  created(res, await categoryService.createCategory(req.valid.body))
}

export async function updateCategory(req, res) {
  ok(res, await categoryService.updateCategory(req.valid.params.id, req.valid.body))
}

export async function deleteCategory(req, res) {
  await categoryService.deleteCategory(req.valid.params.id)
  noContent(res)
}

export async function listMeetupPoints(req, res) {
  ok(res, await meetupPointService.listMeetupPoints({ includeInactive: isAdmin(req) }))
}

export async function createMeetupPoint(req, res) {
  created(res, await meetupPointService.createMeetupPoint(req.valid.body))
}

export async function updateMeetupPoint(req, res) {
  ok(res, await meetupPointService.updateMeetupPoint(req.valid.params.id, req.valid.body))
}

export async function deleteMeetupPoint(req, res) {
  await meetupPointService.deleteMeetupPoint(req.valid.params.id)
  noContent(res)
}
