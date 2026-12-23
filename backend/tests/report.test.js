// API tests for reports: written by users, decided by admins.
import { describe, it, expect, beforeAll } from 'vitest'
import { api, loginAs, lastNotification } from './helpers.js'

const AMINA = 2
const DANIEL = 3
const LAMP = 1 // an item of Amina
const BIKE = 2 // an item of Bilal
const TEXT = { reasonType: 'FAKE', description: 'The picture shows another product.' }

let amina, daniel, admin

const send = (method, url, token, body) => api()[method](`/api${url}`).set('Authorization', token).send(body)

beforeAll(async () => {
  amina = await loginAs('amina')
  daniel = await loginAs('daniel')
  admin = await loginAs('admin')
})

describe('writing a report', () => {
  it('creates, changes, lists and withdraws an own report', async () => {
    const created = await send('post', '/reports', daniel, { itemId: LAMP, ...TEXT })
    expect(created.status).toBe(201)
    expect(created.body.data).toMatchObject({ status: 'OPEN', target: { type: 'ITEM', id: LAMP } })
    const { id } = created.body.data

    const changed = await send('put', `/reports/${id}`, daniel, { ...TEXT, reasonType: 'SCAM' })
    expect(changed.body.data.reasonType).toBe('SCAM')

    const list = await send('get', '/reports/mine', daniel)
    expect(list.body.data.map((report) => report.id)).toEqual([id])

    expect((await send('delete', `/reports/${id}`, daniel)).status).toBe(204)
    expect((await send('get', '/reports/mine', daniel)).body.data).toEqual([])
  })

  it('refuses the own item, the own account and a second open report', async () => {
    expect((await send('post', '/reports', amina, { itemId: LAMP, ...TEXT })).status).toBe(400)
    expect((await send('post', '/reports', amina, { userId: AMINA, ...TEXT })).status).toBe(400)

    // Five clicks at the same moment create one report
    const clicks = await Promise.all([1, 2, 3, 4, 5].map(() => send('post', '/reports', daniel, { userId: AMINA, ...TEXT })))
    expect(clicks.map((click) => click.status).sort()).toEqual([201, 409, 409, 409, 409])
  })

  it('checks the form and the target', async () => {
    const short = await send('post', '/reports', daniel, { itemId: LAMP, reasonType: 'BORING', description: 'Bad' })
    expect(short.status).toBe(400)
    expect(Object.keys(short.body.data.fields).sort()).toEqual(['description', 'reasonType'])
    expect((await send('post', '/reports', daniel, { itemId: LAMP, userId: AMINA, ...TEXT })).status).toBe(400)
    expect((await send('post', '/reports', daniel, TEXT)).status).toBe(400)
    expect((await send('post', '/reports', daniel, { itemId: 9999, ...TEXT })).status).toBe(404)
    expect((await send('post', '/reports', daniel, { userId: 9999, ...TEXT })).status).toBe(404)
  })

  it('is only for approved users', async () => {
    expect((await api().post('/api/reports').send({ itemId: LAMP, ...TEXT })).status).toBe(401)
    expect((await send('post', '/reports', await loginAs('pending'), { itemId: LAMP, ...TEXT })).status).toBe(403)
    expect((await send('get', '/admin/reports', daniel)).status).toBe(403)
  })
})

describe('deciding a report', () => {
  let id

  beforeAll(async () => {
    id = (await send('post', '/reports', amina, { itemId: BIKE, ...TEXT })).body.data.id
  })

  it('cannot be changed by another user', async () => {
    expect((await send('put', `/reports/${id}`, daniel, TEXT)).status).toBe(403)
    expect((await send('delete', `/reports/${id}`, daniel)).status).toBe(403)
  })

  it('shows the oldest open report first', async () => {
    const list = await send('get', '/admin/reports?status=OPEN', admin)
    expect(list.body.data.openCount).toBe(2)
    expect(list.body.data.items.map((report) => report.reporter.name)).toEqual(['Daniel', 'Amina'])
  })

  it('locks the report for the author as soon as an admin works on it', async () => {
    expect((await send('put', `/admin/reports/${id}`, admin, { status: 'IN_REVIEW' })).status).toBe(200)
    expect((await send('put', `/reports/${id}`, amina, TEXT)).status).toBe(409)
    expect((await send('delete', `/reports/${id}`, amina)).status).toBe(409)
  })

  it('needs a note to close, tells the reporter, and closes only once', async () => {
    expect((await send('put', `/admin/reports/${id}`, admin, { status: 'RESOLVED' })).status).toBe(400)
    const closed = await send('put', `/admin/reports/${id}`, admin, { status: 'RESOLVED', note: 'The item is removed.' })
    expect(closed.body.data).toMatchObject({ status: 'RESOLVED', adminNote: 'The item is removed.' })
    expect(await lastNotification(AMINA)).toMatchObject({
      type: 'REPORT',
      content: 'We acted on your report: The item is removed.',
      linkPath: '/reports',
    })
    expect((await send('put', `/admin/reports/${id}`, admin, { status: 'DISMISSED', note: 'Again' })).status).toBe(409)

    // Now the same item can be reported again
    expect((await send('post', '/reports', amina, { itemId: BIKE, ...TEXT })).status).toBe(201)
  })

  it('does not allow admins to write reports, because they decide them', async () => {
    expect((await send('post', '/reports', admin, { userId: DANIEL, ...TEXT })).status).toBe(403)
  })
})
