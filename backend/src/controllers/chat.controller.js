import * as chatService from '../services/chat.service.js'
import { ok, created, noContent } from '../utils/respond.js'


export async function startConversation(req, res) {
  const { id, isNew } = await chatService.startConversation(req.user, req.valid.body)
  const conversation = await chatService.getConversation(req.user, id)
  if (isNew) created(res, conversation)
  else ok(res, conversation)
}


export async function listConversations(req, res) {
  ok(res, await chatService.listConversations(req.user))
}


export async function getConversation(req, res) {
  ok(res, await chatService.getConversation(req.user, req.valid.params.id))
}


export async function listMessages(req, res) {
  ok(res, await chatService.listMessages(req.user, req.valid.params.id, req.valid.query))
}


export async function sendMessage(req, res) {
  created(res, await chatService.sendMessage(req.user, req.valid.params.id, req.valid.body))
}


export async function markAsRead(req, res) {
  await chatService.markAsRead(req.user, req.valid.params.id)
  noContent(res)
}
