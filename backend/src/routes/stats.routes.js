import { Router } from 'express'
import * as controller from '../controllers/stats.controller.js'
import { validate } from '../middleware/validate.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { trendsSchema } from '../validators/stats.validator.js'

const router = Router()
const adminOnly = [requireAuth, requireRole('admin')]

router.get('/admin/stats/overview', adminOnly, controller.getOverview)
router.get('/admin/stats/trends', adminOnly, validate(trendsSchema, 'query'), controller.getTrends)

export default router
