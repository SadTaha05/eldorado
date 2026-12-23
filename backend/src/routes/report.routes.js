import { Router } from 'express'
import * as controller from '../controllers/report.controller.js'
import { validate } from '../middleware/validate.js'
import { requireAuth, requireApproved, requireRole } from '../middleware/auth.js'
import { idParam } from '../utils/textRules.js'
import {
  createReportSchema,
  updateReportSchema,
  listReportsSchema,
  handleReportSchema,
} from '../validators/report.validator.js'

const router = Router()
const approvedOnly = [requireAuth, requireApproved]
const adminOnly = [requireAuth, requireRole('admin')]
const withId = validate(idParam, 'params')

router.post('/reports', approvedOnly, validate(createReportSchema), controller.createReport)
router.get('/reports/mine', approvedOnly, controller.listOwnReports)
router.put('/reports/:id', approvedOnly, withId, validate(updateReportSchema), controller.updateOwnReport)
router.delete('/reports/:id', approvedOnly, withId, controller.withdrawReport)

router.get('/admin/reports', adminOnly, validate(listReportsSchema, 'query'), controller.listReports)
router.put('/admin/reports/:id', adminOnly, withId, validate(handleReportSchema), controller.handleReport)

export default router
