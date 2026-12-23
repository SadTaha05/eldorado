import { Router } from 'express'
import * as controller from '../controllers/profile.controller.js'
import { validate } from '../middleware/validate.js'
import { uploadPictures } from '../middleware/upload.js'
import { requireAuth, optionalAuth } from '../middleware/auth.js'
import { idParam } from '../utils/textRules.js'
import { updateProfileSchema, closeAccountSchema } from '../validators/profile.validator.js'

const router = Router()
const avatarUpload = uploadPictures('avatar', { maxFiles: 1, maxMegabytes: 2 })

router.put('/users/me', requireAuth, validate(updateProfileSchema), controller.updateProfile)
router.put('/users/me/avatar', requireAuth, avatarUpload, controller.changeAvatar)
router.delete('/users/me/avatar', requireAuth, controller.removeAvatar)
router.post('/users/me/close', requireAuth, validate(closeAccountSchema), controller.closeAccount)
router.get('/users/:id', optionalAuth, validate(idParam, 'params'), controller.getPublicProfile)

export default router
