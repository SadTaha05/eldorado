import { Router } from 'express'
import * as controller from '../controllers/favorite.controller.js'
import { validate } from '../middleware/validate.js'
import { requireAuth, requireApproved } from '../middleware/auth.js'
import { idParam } from '../utils/textRules.js'

const router = Router()
const approvedOnly = [requireAuth, requireApproved]

router.get('/users/me/favorites', approvedOnly, controller.listFavorites)
router.put('/items/:id/favorite', approvedOnly, validate(idParam, 'params'), controller.addFavorite)
router.delete('/items/:id/favorite', approvedOnly, validate(idParam, 'params'), controller.removeFavorite)

export default router
