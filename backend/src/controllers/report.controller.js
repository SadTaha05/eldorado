import * as reportService from '../services/report.service.js'
import { ok, created, noContent } from '../utils/respond.js'

export async function createReport(req, res) {
  created(res, await reportService.createReport(req.user, req.valid.body))
}

export async function listOwnReports(req, res) {
  ok(res, await reportService.listOwnReports(req.user))
}

export async function updateOwnReport(req, res) {
  ok(res, await reportService.updateOwnReport(req.user, req.valid.params.id, req.valid.body))
}

export async function withdrawReport(req, res) {
  await reportService.withdrawReport(req.user, req.valid.params.id)
  noContent(res)
}

export async function listReports(req, res) {
  ok(res, await reportService.listReports(req.valid.query))
}

export async function handleReport(req, res) {
  ok(res, await reportService.handleReport(req.user, req.valid.params.id, req.valid.body))
}
