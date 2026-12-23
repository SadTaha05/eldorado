import * as statsService from '../services/stats.service.js'
import { ok } from '../utils/respond.js'

export async function getOverview(req, res) {
  ok(res, await statsService.getOverview())
}

export async function getTrends(req, res) {
  ok(res, await statsService.getTrends(req.valid.query))
}
