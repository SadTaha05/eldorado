import * as orderService from '../services/order.service.js' 

import { ok, created } from '../utils/respond.js' 

 

export async function createOrder(req, res) { 

  const id = await orderService.createOrder(req.user, req.valid.body) 

  created(res, await orderService.getOrder(req.user, id)) 

} 

 

export async function listOwnOrders(req, res) { 

  ok(res, await orderService.listOwnOrders(req.user, req.valid.query)) 

} 

 

export async function getOrder(req, res) { 

  ok(res, await orderService.getOrder(req.user, req.valid.params.id)) 

} 

 

export async function editOrder(req, res) { 

  const { id } = req.valid.params 

  await orderService.editOrder(req.user, id, req.valid.body) 

  ok(res, await orderService.getOrder(req.user, id)) 

} 

 

// Creates one controller for each step, for example step('accept') 

export function step(name) { 

  return async (req, res) => { 

    const { id } = req.valid.params 

    await orderService.doStep(req.user, id, name, req.valid.body.note) 

    ok(res, await orderService.getOrder(req.user, id)) 

  } 

} 

 

export async function listAllOrders(req, res) { 

  ok(res, await orderService.listAllOrders(req.valid.query)) 

} 

 

export async function resolveDispute(req, res) { 

  const { id } = req.valid.params 

  await orderService.resolveDispute(req.user, id, req.valid.body) 

  ok(res, await orderService.getOrder(req.user, id)) 

}