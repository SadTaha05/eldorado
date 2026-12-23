import { describe } from './helpers.js'

const name = 'Profiles'
export const tag = { name, description: 'Public profile, own name, picture, closing the account' }

export const paths = {
  '/users/{id}': {
    get: describe({
      tag: name,
      summary: 'Public profile with rating and number of trades. Without email, student ID and country.',
      params: ['id'],
      codes: [200, 400, 404],
    }),
  },
  '/users/me': {
    put: describe({
      tag: name,
      summary: 'Change the own display name and the text about oneself',
      login: true,
      body: { name: 'Amina', bio: 'Master student in meteorology' },
      codes: [200, 400, 401],
    }),
  },
  '/users/me/avatar': {
    put: describe({
      tag: name,
      summary: 'Upload the own picture: one JPEG or PNG of at most 2 MB',
      login: true,
      files: 'avatar',
      codes: [200, 400, 401, 413, 415],
    }),
    delete: describe({ tag: name, summary: 'Remove the own picture', login: true, codes: [204, 401] }),
  },
  '/users/me/close': {
    post: describe({
      tag: name,
      summary: 'Close the own account. Personal data is replaced with neutral text.',
      login: true,
      body: { password: 'Student123' },
      codes: [204, 400, 401, 409],
    }),
  },
}
