import { describe } from './helpers.js'

const name = 'Reviews'
export const tag = { name, description: 'Buyer and seller review each other after a trade' }

const EXAMPLE = { rating: 5, comment: 'Friendly and on time.' }

export const paths = {
  '/orders/{id}/reviews': {
    get: describe({
      tag: name,
      summary: 'The reviews of one trade, and if I can write one',
      login: true,
      params: ['id'],
      codes: [200, 401, 403, 404],
    }),
    post: describe({
      tag: name,
      summary: 'Write a review, at most 14 days after the trade',
      login: true,
      params: ['id'],
      body: EXAMPLE,
      codes: [201, 400, 401, 403, 404, 409],
    }),
  },
  '/users/{id}/reviews': {
    get: describe({
      tag: name,
      summary: 'All reviews about a user, with the average',
      params: ['id'],
      query: { page: 'integer', pageSize: 'integer' },
      codes: [200, 400, 404],
    }),
  },
  '/reviews/{id}': {
    put: describe({
      tag: name,
      summary: 'Change the own review in the first 7 days',
      login: true,
      params: ['id'],
      body: EXAMPLE,
      codes: [200, 400, 401, 403, 404, 409],
    }),
    delete: describe({
      tag: name,
      summary: 'Delete the own review',
      login: true,
      params: ['id'],
      codes: [204, 401, 403, 404, 409],
    }),
  },
  '/admin/reviews/{id}': {
    put: describe({
      tag: name,
      summary: 'Admin: hide a review or show it again',
      login: true,
      params: ['id'],
      body: { isHidden: true, reason: 'The comment is an insult' },
      codes: [200, 400, 401, 403, 404, 409],
    }),
  },
}
