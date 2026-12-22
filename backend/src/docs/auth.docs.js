import { describe } from './helpers.js'

const name = 'Accounts'
export const tag = { name, description: 'Register, log in, log out, own account' }

export const paths = {
  '/auth/register': {
    post: describe({
      tag: name,
      summary: 'Create an account with the status PENDING',
      body: {
        email: 'sara@example.com',
        password: 'Student123',
        name: 'Sara',
        studentId: '209900000099',
        homeCountry: 'EG',
        isInternationalStudent: true,
      },
      codes: [201, 400, 409],
    }),
  },
  '/auth/login': {
    post: describe({
      tag: name,
      summary: 'Log in and receive a JWT',
      body: { email: 'amina@eldorado.test', password: 'Student123' },
      codes: [200, 400, 401, 403, 429],
    }),
  },
  '/auth/logout': {
    post: describe({ tag: name, summary: 'Log out on all devices', login: true, codes: [204, 401] }),
  },
  '/users/me': {
    get: describe({ tag: name, summary: 'Own account', login: true, codes: [200, 401] }),
  },
  '/users/me/password': {
    put: describe({
      tag: name,
      summary: 'Change the password',
      login: true,
      body: { currentPassword: 'Student123', newPassword: 'NewPass456' },
      codes: [200, 400, 401],
    }),
  },
  '/users/me/approval': {
    put: describe({
      tag: name,
      summary: 'Correct the data and ask again after a rejection',
      login: true,
      body: { studentId: '209900000098', homeCountry: 'EG' },
      codes: [200, 400, 401, 409],
    }),
  },
}
