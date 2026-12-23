import { describe } from './helpers.js'

const name = 'Categories and meet-up points'
export const tag = { name, description: 'Public lists, and full management for admins' }

const category = { name: 'Musical instruments', sortOrder: 9, isActive: true }
const point = { name: 'Post office', description: 'Next to the parcel shelves', isActive: true }
const params = ['id']

export const paths = {
  '/categories': {
    get: describe({ tag: name, summary: 'Active categories with the number of items' }),
  },
  '/admin/categories': {
    post: describe({ tag: name, summary: 'Create a category', login: true, body: category, codes: [201, 400, 401, 403, 409] }),
  },
  '/admin/categories/{id}': {
    put: describe({
      tag: name,
      summary: 'Edit or hide a category',
      login: true,
      params,
      body: category,
      codes: [200, 400, 401, 403, 404, 409],
    }),
    delete: describe({
      tag: name,
      summary: 'Delete a category without items',
      login: true,
      params,
      codes: [204, 401, 403, 404, 409],
    }),
  },
  '/meetup-points': {
    get: describe({ tag: name, summary: 'Active meet-up points' }),
  },
  '/admin/meetup-points': {
    post: describe({ tag: name, summary: 'Create a meet-up point', login: true, body: point, codes: [201, 400, 401, 403, 409] }),
  },
  '/admin/meetup-points/{id}': {
    put: describe({
      tag: name,
      summary: 'Edit or hide a meet-up point',
      login: true,
      params,
      body: point,
      codes: [200, 400, 401, 403, 404, 409],
    }),
    delete: describe({
      tag: name,
      summary: 'Delete an unused meet-up point',
      login: true,
      params,
      codes: [204, 401, 403, 404, 409],
    }),
  },
}
