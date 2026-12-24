import { getPriceGuide } from '../services/priceGuide.service.js'
import { ok } from '../utils/respond.js'

export async function showPriceGuide(req, res) {
  ok(res, await getPriceGuide(req.valid.params.id))
}
