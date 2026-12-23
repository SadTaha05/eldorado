import { Router } from 'express'
import * as controller from '../controllers/catalog.controller.js'
import { validate } from '../middleware/validate.js'
import { requireAuth, optionalAuth, requireRole } from '../middleware/auth.js'
import { idParam } from '../utils/textRules.js'
import { categorySchema, meetupPointSchema } from '../validators/catalog.validator.js'

const router = Router()
const adminOnly = [requireAuth, requireRole('admin')]
const checkId = validate(idParam, 'params')

router.get('/categories', optionalAuth, controller.listCategories)
router.post('/admin/categories', adminOnly, validate(categorySchema), controller.createCategory)
router.put('/admin/categories/:id', adminOnly, checkId, validate(categorySchema), controller.updateCategory)
router.delete('/admin/categories/:id', adminOnly, checkId, controller.deleteCategory)

router.get('/meetup-points', optionalAuth, controller.listMeetupPoints)
router.post('/admin/meetup-points', adminOnly, validate(meetupPointSchema), controller.createMeetupPoint)
router.put('/admin/meetup-points/:id', adminOnly, checkId, validate(meetupPointSchema), controller.updateMeetupPoint)
router.delete('/admin/meetup-points/:id', adminOnly, checkId, controller.deleteMeetupPoint)

export default router
