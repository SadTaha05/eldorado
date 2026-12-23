import { describe } from './helpers.js'

const name = 'Items'
export const tag = { name, description: 'Search, filter and view items' }

export const paths = {
  '/items': {
    get: describe({
      tag: name,
      summary: 'Search items. All filters can be combined.',
      query: {
        keyword: 'string',
        categoryId: 'integer',
        meetupPointId: 'integer',
        sellerId: 'integer',
        condition: 'string',
        minPrice: 'number',
        maxPrice: 'number',
        leavingSoon: 'boolean',
        sort: 'string',
        page: 'integer',
        pageSize: 'integer',
      },
      codes: [200, 400],
    }),
  },
  '/items/{id}': {
    get: describe({
      tag: name,
      summary: 'One item with pictures, seller and similar items',
      params: ['id'],
      codes: [200, 400, 404],
    }),
  },
}
