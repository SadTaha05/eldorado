import { Router } from 'express'
import * as controller from '../controllers/review.controller.js'
import { validate } from '../middleware/validate.js'
import { optionalAuth, requireApproved, requireAuth, requireRole } from '../middleware/auth.js'
import { idParam } from '../utils/textRules.js'
import { listReviewsSchema, moderateReviewSchema, reviewSchema } from '../validators/review.validator.js'

const router = Router()
const tradersOnly = [requireAuth, requireApproved]
const adminOnly = [requireAuth, requireRole('admin')]
const withId = validate(idParam, 'params')

router.get('/orders/:id/reviews', requireAuth, withId, controller.getOrderReviews)
router.post('/orders/:id/reviews', tradersOnly, withId, validate(reviewSchema), controller.createReview)
router.get('/users/:id/reviews', optionalAuth, withId, validate(listReviewsSchema, 'query'), controller.listUserReviews)
router.put('/reviews/:id', tradersOnly, withId, validate(reviewSchema), controller.editReview)
router.delete('/reviews/:id', tradersOnly, withId, controller.deleteReview)
router.put('/admin/reviews/:id', adminOnly, withId, validate(moderateReviewSchema), controller.moderateReview)

export default router
