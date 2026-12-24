import { describe } from './helpers.js'

const name = 'Price guide'
export const tag = { name, description: 'What students really paid in the last 90 days' }

export const paths = {
  '/categories/{id}/price-guide': {
    get: describe({
      tag: name,
      summary: 'Lowest, average and highest price of one category (from 5 trades on)',
      params: ['id'],
      codes: [200, 400, 404],
    }),
  },
}
