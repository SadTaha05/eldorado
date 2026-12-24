import { Router } from 'express'
import { showPriceGuide } from '../controllers/priceGuide.controller.js'
import { validate } from '../middleware/validate.js'
import { idParam } from '../utils/textRules.js'

const router = Router()

router.get('/categories/:id/price-guide', validate(idParam, 'params'), showPriceGuide)

export default router
