import { Router } from 'express'
import * as controller from '../controllers/auth.controller.js'
import { validate } from '../middleware/validate.js'
import { requireAuth } from '../middleware/auth.js'
import { registerSchema, loginSchema, changePasswordSchema, resubmitSchema } from '../validators/auth.validator.js'

const router = Router()

router.post('/auth/register', validate(registerSchema), controller.register)
router.post('/auth/login', validate(loginSchema), controller.login)
router.post('/auth/logout', requireAuth, controller.logout)

router.get('/users/me', requireAuth, controller.getMe)
router.put('/users/me/password', requireAuth, validate(changePasswordSchema), controller.changePassword)
router.put('/users/me/approval', requireAuth, validate(resubmitSchema), controller.resubmit)

export default router
