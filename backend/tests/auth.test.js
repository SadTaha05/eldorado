// API tests for registration, login, logout and the account data.
import { describe, it, expect } from 'vitest'
import { api, loginAs, ACCOUNTS } from './helpers.js'
import { db } from '../src/models/index.js'

const validForm = {
  email: 'nora@eldorado.test',
  password: 'Student123',
  name: 'Nora',
  studentId: '209900000050',
  homeCountry: 'MA',
  isInternationalStudent: true,
}

const register = (changes) => api().post('/api/auth/register').send({ ...validForm, ...changes })

describe('register', () => {
  it('creates a PENDING account and stores only a bcrypt hash', async () => {
    const response = await register({})
    expect(response.status).toBe(201)
    expect(response.body.data.user).toMatchObject({ email: validForm.email, role: 'user', status: 'PENDING' })
    expect(JSON.stringify(response.body)).not.toContain('$2')

    const saved = await db.User.findOne({ where: { email: validForm.email } })
    expect(saved.password).toMatch(/^\$2[aby]\$10\$/)
  })

  it('refuses an email that already has an account', async () => {
    const response = await register({ email: ACCOUNTS.amina.email, studentId: '209900000051' })
    expect(response.status).toBe(409)
    expect(response.body.data.fields).toHaveProperty('email')
  })

  it('refuses a student ID that already has an account', async () => {
    const response = await register({ email: 'other@eldorado.test', studentId: '209900000001' })
    expect(response.status).toBe(409)
    expect(response.body.data.fields).toHaveProperty('studentId')
  })

  it.each([
    ['email', { email: 'not-an-email' }],
    ['password', { password: 'short1' }],
    ['password', { password: 'OnlyLetters' }],
    ['name', { name: '小明' }],
    ['studentId', { studentId: '12345' }],
    ['homeCountry', { homeCountry: 'XX' }],
    ['isInternationalStudent', { isInternationalStudent: false }],
  ])('names the wrong field: %s', async (field, change) => {
    const response = await register({ email: 'x@eldorado.test', studentId: '209900000052', ...change })
    expect(response.status).toBe(400)
    expect(response.body.code).toBe(40001)
    expect(response.body.data.fields).toHaveProperty(field)
  })

  it('ignores a role that a visitor tries to send', async () => {
    const response = await register({ email: 'sneaky@eldorado.test', studentId: '209900000053', role: 'admin' })
    expect(response.status).toBe(201)
    expect(response.body.data.user.role).toBe('user')
  })
})

describe('login', () => {
  it('returns a token for the correct password', async () => {
    const response = await api().post('/api/auth/login').send(ACCOUNTS.amina)
    expect(response.status).toBe(200)
    expect(response.body.data.token.split('.')).toHaveLength(3)
  })

  it('gives the same answer for a wrong email and a wrong password', async () => {
    const wrongEmail = await api().post('/api/auth/login').send({ email: 'nobody@eldorado.test', password: 'Student123' })
    const wrongPassword = await api().post('/api/auth/login').send({ ...ACCOUNTS.daniel, password: 'Wrong12345' })
    expect(wrongEmail.status).toBe(401)
    expect(wrongPassword.status).toBe(401)
    expect(wrongEmail.body).toEqual(wrongPassword.body)
  })

  it('locks the email after 5 wrong passwords', async () => {
    const email = 'locked@eldorado.test'
    for (let i = 0; i < 5; i++) {
      const response = await api().post('/api/auth/login').send({ email, password: 'Wrong12345' })
      expect(response.status).toBe(401)
    }
    const sixth = await api().post('/api/auth/login').send({ email, password: 'Wrong12345' })
    expect(sixth.status).toBe(429)
  })
})

describe('protected routes', () => {
  it('returns 401 without a token and with a changed token', async () => {
    const token = await loginAs('amina')
    expect((await api().get('/api/users/me')).status).toBe(401)
    expect((await api().get('/api/users/me').set('Authorization', `${token}x`)).status).toBe(401)
  })

  it('stops an old token after logout', async () => {
    const token = await loginAs('daniel')
    expect((await api().get('/api/users/me').set('Authorization', token)).status).toBe(200)
    expect((await api().post('/api/auth/logout').set('Authorization', token)).status).toBe(204)
    expect((await api().get('/api/users/me').set('Authorization', token)).status).toBe(401)
  })

  it('changes the password only with the correct current one', async () => {
    const { body } = await register({ email: 'change@eldorado.test', studentId: '209900000054' })
    const token = `Bearer ${body.data.token}`
    const change = (currentPassword) =>
      api().put('/api/users/me/password').set('Authorization', token).send({ currentPassword, newPassword: 'NewPass456' })

    expect((await change('Wrong12345')).status).toBe(400)
    expect((await change('Student123')).status).toBe(200)
    expect((await api().get('/api/users/me').set('Authorization', token)).status).toBe(401)
    const login = await api().post('/api/auth/login').send({ email: 'change@eldorado.test', password: 'NewPass456' })
    expect(login.status).toBe(200)
  })
})

describe('error format', () => {
  it('uses code, message and data for an unknown address', async () => {
    const response = await api().get('/api/nothing-here')
    expect(response.status).toBe(404)
    expect(response.body).toEqual({ code: 40400, message: expect.any(String), data: null })
  })

  it('answers broken JSON with 400', async () => {
    const response = await api().post('/api/auth/login').set('Content-Type', 'application/json').send('{"email":')
    expect(response.status).toBe(400)
    expect(response.body.code).toBe(40002)
  })
})
