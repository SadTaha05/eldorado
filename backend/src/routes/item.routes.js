import { Router } from 'express'
import * as controller from '../controllers/item.controller.js'
import { validate } from '../middleware/validate.js'
import { optionalAuth } from '../middleware/auth.js'
import { idParam } from '../utils/textRules.js'
import { searchItemsSchema } from '../validators/item.validator.js'

const router = Router()

router.get('/items', validate(searchItemsSchema, 'query'), controller.searchItems)
router.get('/items/:id', optionalAuth, validate(idParam, 'params'), controller.getItem)

export default router
