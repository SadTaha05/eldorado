// API tests for the approval of new accounts and for blocking users.
import { describe, it, expect, beforeAll } from 'vitest'
import { api, loginAs } from './helpers.js'

let admin
const MEI = 8
const LUCAS = 9
const OMAR = 7

const update = (id, body, token = admin) => api().put(`/api/admin/users/${id}`).set('Authorization', token).send(body)

beforeAll(async () => {
  admin = await loginAs('admin')
})

describe('access', () => {
  it('returns 401 for visitors and 403 for normal users', async () => {
    const user = await loginAs('amina')
    expect((await api().get('/api/admin/users')).status).toBe(401)
    expect((await api().get('/api/admin/users').set('Authorization', user)).status).toBe(403)
    expect((await update(MEI, { status: 'ACTIVE' }, user)).status).toBe(403)
  })
})

describe('list', () => {
  it('filters by status and finds a user by name', async () => {
    const pending = await api().get('/api/admin/users?status=PENDING').set('Authorization', admin)
    expect(pending.status).toBe(200)
    expect(pending.body.data.items.every((user) => user.status === 'PENDING')).toBe(true)

    const search = await api().get('/api/admin/users?keyword=sofi').set('Authorization', admin)
    expect(search.body.data.items.map((user) => user.name)).toEqual(['Sofia'])
  })
})

describe('approval', () => {
  it('approves a pending account and records the decision', async () => {
    const response = await update(MEI, { status: 'ACTIVE' })
    expect(response.status).toBe(200)
    expect(response.body.data.status).toBe('ACTIVE')

    const details = await api().get(`/api/admin/users/${MEI}`).set('Authorization', admin)
    expect(details.body.data.history[0]).toMatchObject({ action: 'APPROVE_USER', adminName: 'El Dorado Admin' })
  })

  it('needs a reason to reject, and the user can correct the data', async () => {
    expect((await update(LUCAS, { status: 'REJECTED' })).status).toBe(400)
    expect((await update(LUCAS, { status: 'REJECTED', reason: 'The student ID does not exist' })).status).toBe(200)

    const login = await api().post('/api/auth/login').send({ email: 'lucas@eldorado.test', password: 'Student123' })
    const token = `Bearer ${login.body.data.token}`
    const me = await api().get('/api/users/me').set('Authorization', token)
    expect(me.body.data.rejectionReason).toBe('The student ID does not exist')

    const again = await api()
      .put('/api/users/me/approval')
      .set('Authorization', token)
      .send({ studentId: '209900000060', homeCountry: 'BR' })
    expect(again.status).toBe(200)
    expect(again.body.data.status).toBe('PENDING')
  })

  it('refuses a change that makes no sense', async () => {
    expect((await update(OMAR, { status: 'REJECTED', reason: 'Not possible here' })).status).toBe(409)
  })
})

describe('blocking', () => {
  it('makes the token of a blocked user invalid at once', async () => {
    const login = await api().post('/api/auth/login').send({ email: 'omar@eldorado.test', password: 'Student123' })
    const token = `Bearer ${login.body.data.token}`

    expect((await update(OMAR, { status: 'BLOCKED', reason: 'Sold fake products' })).status).toBe(200)
    expect((await api().get('/api/users/me').set('Authorization', token)).status).toBe(401)

    const again = await api().post('/api/auth/login').send({ email: 'omar@eldorado.test', password: 'Student123' })
    expect(again.status).toBe(403)
    expect((await update(OMAR, { status: 'ACTIVE' })).status).toBe(200)
  })

  it('does not let admins block or demote themselves', async () => {
    expect((await update(1, { status: 'BLOCKED', reason: 'Just a test' })).status).toBe(409)
    expect((await update(1, { role: 'user' })).status).toBe(409)
  })
})
