import { Router } from 'express' 

import * as controller from '../controllers/order.controller.js' 

import { validate } from '../middleware/validate.js' 

import { requireAuth, requireApproved, requireRole } from '../middleware/auth.js' 

import { idParam } from '../utils/textRules.js' 

import { 

  createOrderSchema, 

  editOrderSchema, 

  listAllOrdersSchema, 

  listOrdersSchema, 

  resolveSchema, 

  stepSchema, 

} from '../validators/order.validator.js' 

 

const router = Router() 

const tradersOnly = [requireAuth, requireApproved] 

const adminOnly = [requireAuth, requireRole('admin')] 

const withId = validate(idParam, 'params') 

 

router.post('/orders', tradersOnly, validate(createOrderSchema), controller.createOrder) 

router.get('/orders', tradersOnly, validate(listOrdersSchema, 'query'), controller.listOwnOrders) 

router.get('/orders/:id', requireAuth, withId, controller.getOrder) 

router.put('/orders/:id', tradersOnly, withId, validate(editOrderSchema), controller.editOrder) 

 

// /orders/7/accept, /orders/7/reject and so on 

for (const name of ['accept', 'reject', 'cancel', 'handover', 'confirm', 'dispute']) { 

  router.post(`/orders/:id/${name}`, tradersOnly, withId, validate(stepSchema), controller.step(name)) 

} 

 

router.get('/admin/orders', adminOnly, validate(listAllOrdersSchema, 'query'), controller.listAllOrders) 

router.post('/admin/orders/:id/resolve', adminOnly, withId, validate(resolveSchema), controller.resolveDispute) 

 

export default router 