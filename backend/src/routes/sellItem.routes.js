import { Router } from 'express'
import * as controller from '../controllers/sellItem.controller.js'
import { validate } from '../middleware/validate.js'
import { uploadPictures } from '../middleware/upload.js'
import { requireAuth, requireApproved } from '../middleware/auth.js'
import { idParam } from '../utils/textRules.js'
import { searchItemsSchema } from '../validators/item.validator.js'
import {
  MAX_PICTURES,
  pictureOrderSchema,
  pictureParams,
  sellItemSchema,
  shelfSchema,
} from '../validators/sellItem.validator.js'

const router = Router()
const sellerOnly = [requireAuth, requireApproved]
const withId = validate(idParam, 'params')
const pictures = uploadPictures('images', { maxFiles: MAX_PICTURES, maxMegabytes: 5 })

router.get('/users/me/items', sellerOnly, controller.listOwnItems)
router.get('/users/:id/items', withId, validate(searchItemsSchema, 'query'), controller.listItemsOfUser)

// The order matters: first the login, then the upload. A stranger cannot send us large files.
router.post('/items', sellerOnly, pictures, validate(sellItemSchema), controller.createItem)
router.put('/items/:id', sellerOnly, withId, validate(sellItemSchema), controller.updateItem)
router.put('/items/:id/status', sellerOnly, withId, validate(shelfSchema), controller.changeShelf)
router.delete('/items/:id', sellerOnly, withId, controller.deleteItem)

router.post('/items/:id/images', sellerOnly, withId, pictures, controller.addPictures)
router.put('/items/:id/images/order', sellerOnly, withId, validate(pictureOrderSchema), controller.sortPictures)
router.delete('/items/:id/images/:imageId', sellerOnly, validate(pictureParams, 'params'), controller.removePicture)

export default router
