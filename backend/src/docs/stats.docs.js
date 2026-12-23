import { describe } from './helpers.js'

const name = 'Admin: dashboard'
export const tag = { name, description: 'Numbers for the charts of the admin' }

export const paths = {
  '/admin/stats/overview': {
    get: describe({
      tag: name,
      summary: 'Users, items, orders and reports of today',
      login: true,
      codes: [200, 401, 403],
    }),
  },
  '/admin/stats/trends': {
    get: describe({
      tag: name,
      summary: 'New items and completed trades per day (7 to 90 days), items per category',
      login: true,
      query: { days: 'integer' },
      codes: [200, 400, 401, 403],
    }),
  },
}
