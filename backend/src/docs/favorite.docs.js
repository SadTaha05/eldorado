import { describe } from './helpers.js'

const name = 'Favourites'
export const tag = { name, description: 'Save items and find them again' }

export const paths = {
  '/users/me/favorites': {
    get: describe({
      tag: name,
      summary: 'Saved items with their current price and status',
      login: true,
      codes: [200, 401, 403],
    }),
  },
  '/items/{id}/favorite': {
    put: describe({
      tag: name,
      summary: 'Save an item. Doing it twice changes nothing.',
      login: true,
      params: ['id'],
      codes: [200, 400, 401, 403, 404],
    }),
    delete: describe({
      tag: name,
      summary: 'Remove an item from the favourites',
      login: true,
      params: ['id'],
      codes: [204, 401, 403],
    }),
  },
}
