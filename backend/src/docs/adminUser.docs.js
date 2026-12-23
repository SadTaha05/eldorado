import { describe } from './helpers.js'

const name = 'Admin: users'
export const tag = { name, description: 'Approve, reject, block and edit users' }

export const paths = {
  '/admin/users': {
    get: describe({
      tag: name,
      summary: 'List and search users',
      login: true,
      query: { keyword: 'string', status: 'string', page: 'integer', pageSize: 'integer' },
      codes: [200, 400, 401, 403],
    }),
  },
  '/admin/users/{id}': {
    get: describe({
      tag: name,
      summary: 'One user with the history of admin decisions',
      login: true,
      params: ['id'],
      codes: [200, 401, 403, 404],
    }),
    put: describe({
      tag: name,
      summary: 'Approve, reject, block or unblock a user, or change the display name (name) and the role (role: user or admin)',
      login: true,
      params: ['id'],
      body: { status: 'REJECTED', reason: 'The student ID does not exist' },
      codes: [200, 400, 401, 403, 404, 409],
    }),
  },
}
