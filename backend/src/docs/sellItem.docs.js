import { describe } from './helpers.js'

const name = 'Selling'
export const tag = { name, description: 'Publish, edit, hide and delete own items and their pictures' }

const example = {
  title: 'Desk lamp',
  description: 'A metal lamp with a long arm. The bulb is included.',
  usageInfo: 'One year on my desk',
  categoryId: 4,
  meetupPointId: 1,
  condition: 'GOOD',
  price: 40,
  isNegotiable: true,
  availableUntil: '2027-01-20',
}

export const paths = {
  '/items': {
    post: describe({
      tag: name,
      summary: 'Publish an item with 1 to 6 pictures (JPEG or PNG, at most 5 MB each)',
      login: true,
      body: example,
      files: 'images',
      codes: [201, 400, 401, 403, 413, 415],
    }),
  },
  '/items/{id}': {
    put: describe({
      tag: name,
      summary: 'Edit an own item. Not possible when it is reserved or sold.',
      login: true,
      params: ['id'],
      body: example,
      codes: [200, 400, 401, 403, 404, 409],
    }),
    delete: describe({
      tag: name,
      summary: 'Delete an own item. Open requests are cancelled.',
      login: true,
      params: ['id'],
      codes: [204, 401, 403, 404, 409],
    }),
  },
  '/items/{id}/status': {
    put: describe({
      tag: name,
      summary: 'Take an own item off the shelf (OFF_SHELF) or put it back (ON_SALE)',
      login: true,
      params: ['id'],
      body: { status: 'OFF_SHELF' },
      codes: [200, 400, 401, 403, 404, 409],
    }),
  },
  '/items/{id}/images': {
    post: describe({
      tag: name,
      summary: 'Add pictures to an own item',
      login: true,
      params: ['id'],
      files: 'images',
      codes: [201, 400, 401, 403, 404, 409, 413, 415],
    }),
  },
  '/items/{id}/images/order': {
    put: describe({
      tag: name,
      summary: 'Sort the pictures. The first one is the cover.',
      login: true,
      params: ['id'],
      body: { imageIds: [12, 10, 11] },
      codes: [200, 400, 401, 403, 404, 409],
    }),
  },
  '/items/{id}/images/{imageId}': {
    delete: describe({
      tag: name,
      summary: 'Remove one picture. The last picture cannot be removed.',
      login: true,
      params: ['id', 'imageId'],
      codes: [204, 401, 403, 404, 409],
    }),
  },
  '/users/me/items': {
    get: describe({
      tag: name,
      summary: 'Own items with views, saves and open requests',
      login: true,
      codes: [200, 401, 403],
    }),
  },
  '/users/{id}/items': {
    get: describe({
      tag: name,
      summary: 'Items that one user sells. Same filters as the search.',
      params: ['id'],
      query: { page: 'integer', pageSize: 'integer', sort: 'string' },
      codes: [200, 400],
    }),
  },
}
