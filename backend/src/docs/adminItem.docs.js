import { describe } from './helpers.js'

const name = 'Admin: items and records'
export const tag = { name, description: 'Correct or remove items, read the history of admin decisions' }

export const paths = {
  '/admin/items': {
    get: describe({
      tag: name,
      summary: 'List all items, also hidden, sold and deleted ones',
      login: true,
      query: { keyword: 'string', status: 'string', page: 'integer', pageSize: 'integer' },
      codes: [200, 400, 401, 403],
    }),
  },
  '/admin/items/{id}': {
    put: describe({
      tag: name,
      summary: 'Correct the text of an item, or remove it. The seller reads the reason.',
      login: true,
      params: ['id'],
      body: { status: 'REMOVED', reason: 'Medicine is not allowed on El Dorado' },
      codes: [200, 400, 401, 403, 404, 409],
    }),
  },
  '/admin/actions': {
    get: describe({
      tag: name,
      summary: 'Records of all admin decisions. Nobody can change them.',
      login: true,
      query: { action: 'string', page: 'integer', pageSize: 'integer' },
      codes: [200, 400, 401, 403],
    }),
  },
}
