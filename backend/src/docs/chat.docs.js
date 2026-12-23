import { describe } from './helpers.js'


const name = 'Chat'
export const tag = { name, description: 'Messages between buyer and seller. New messages also arrive over Socket.IO.' }


export const paths = {
  '/conversations': {
    get: describe({
      tag: name,
      summary: 'My conversations with the last message and the number of unread messages',
      login: true,
      codes: [200, 401, 403],
    }),
    post: describe({
      tag: name,
      summary: 'Start a conversation about an item (itemId) or a trade (orderId), or open the existing one',
      login: true,
      body: { itemId: 2 },
      codes: [200, 201, 400, 401, 403, 404],
    }),
  },
  '/conversations/{id}': {
    get: describe({
      tag: name,
      summary: 'The item and the other person of a conversation',
      login: true,
      params: ['id'],
      codes: [200, 401, 403, 404],
    }),
  },
  '/conversations/{id}/messages': {
    get: describe({
      tag: name,
      summary: 'Messages in the order of time. "before" gives older ones, "after" gives missed ones',
      login: true,
      params: ['id'],
      query: { before: 'integer', after: 'integer', limit: 'integer' },
      codes: [200, 400, 401, 403, 404],
    }),
    post: describe({
      tag: name,
      summary: 'Send a message',
      login: true,
      params: ['id'],
      body: { content: 'Hello! Is the bike still available?' },
      codes: [201, 400, 401, 403, 404, 409, 429],
    }),
  },
  '/conversations/{id}/read': {
    put: describe({
      tag: name,
      summary: 'Mark all messages of the other person as read',
      login: true,
      params: ['id'],
      codes: [204, 401, 403, 404],
    }),
  },
}
