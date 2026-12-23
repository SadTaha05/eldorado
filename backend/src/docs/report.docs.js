import { describe } from './helpers.js'

const name = 'Reports'
export const tag = { name, description: 'Users report items or other users, admins decide' }

const example = { reasonType: 'FAKE', description: 'The picture shows another product than the text.' }

export const paths = {
  '/reports': {
    post: describe({
      tag: name,
      summary: 'Report one item (itemId) or one user (userId)',
      login: true,
      body: { itemId: 5, ...example },
      codes: [201, 400, 401, 403, 404, 409],
    }),
  },
  '/reports/mine': {
    get: describe({ tag: name, summary: 'Own reports with their status', login: true, codes: [200, 401, 403] }),
  },
  '/reports/{id}': {
    put: describe({
      tag: name,
      summary: 'Change an own report while it is OPEN',
      login: true,
      params: ['id'],
      body: example,
      codes: [200, 400, 401, 403, 404, 409],
    }),
    delete: describe({
      tag: name,
      summary: 'Withdraw an own report while it is OPEN',
      login: true,
      params: ['id'],
      codes: [204, 401, 403, 404, 409],
    }),
  },
  '/admin/reports': {
    get: describe({
      tag: name,
      summary: 'Admin: list reports by status',
      login: true,
      query: { status: 'string', page: 'integer', pageSize: 'integer' },
      codes: [200, 400, 401, 403],
    }),
  },
  '/admin/reports/{id}': {
    put: describe({
      tag: name,
      summary: 'Admin: set a report to IN_REVIEW, RESOLVED or DISMISSED',
      login: true,
      params: ['id'],
      body: { status: 'RESOLVED', note: 'The item was removed. Thank you.' },
      codes: [200, 400, 401, 403, 404, 409],
    }),
  },
}
