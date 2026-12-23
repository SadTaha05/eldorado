// API tests for the item moderation, the admin records, and the notice board between modules.
import { describe, it, expect, beforeAll } from 'vitest'
import { api, loginAs, lastNotification } from './helpers.js'
import { db } from '../src/models/index.js'
import { ApiError } from '../src/utils/ApiError.js'
import { listen } from '../src/utils/events.js'

const AMINA = 2
let admin

const get = (url) => api().get(`/api${url}`).set('Authorization', admin)
const change = (id, body) => api().put(`/api/admin/items/${id}`).set('Authorization', admin).send(body)

beforeAll(async () => {
  admin = await loginAs('admin')
})

describe('list of all items', () => {
  it('shows every status and finds items by title', async () => {
    const all = await get('/admin/items')
    expect(all.body.data).toMatchObject({ total: 27, page: 1, pageSize: 10 })
    const sold = await get('/admin/items?status=SOLD')
    expect(sold.body.data.items.map((item) => item.title)).toEqual(['Frying pan', 'Bike lock', 'English dictionary'])
    expect((await get('/admin/items?keyword=lamp')).body.data.items).toHaveLength(1)
  })

  it('is closed for normal users', async () => {
    const amina = await loginAs('amina')
    expect((await api().get('/api/admin/items').set('Authorization', amina)).status).toBe(403)
    expect((await api().put('/api/admin/items/1').set('Authorization', amina).send({ status: 'REMOVED', reason: 'Because' })).status).toBe(403)
    expect((await api().get('/api/admin/actions')).status).toBe(401)
  })
})

describe('moderation', () => {
  it('corrects the text and tells the seller', async () => {
    const response = await change(1, { title: 'Desk lamp, black', reason: 'The title was not clear' })
    expect(response.body.data).toMatchObject({ title: 'Desk lamp, black', status: 'ON_SALE' })
    expect(await lastNotification(AMINA)).toMatchObject({ type: 'ITEM', linkPath: '/items/1' })
  })

  it('checks the input', async () => {
    expect((await change(1, { title: 'Lamp' })).status).toBe(400) // no reason
    expect((await change(1, { reason: 'Nothing changes here' })).status).toBe(400)
    expect((await change(1, { status: 'SOLD', reason: 'Not possible' })).status).toBe(400)
    expect((await change(1, { categoryId: 999, reason: 'Wrong category' })).status).toBe(400)
    expect((await change(9999, { status: 'REMOVED', reason: 'Not there' })).status).toBe(404)
  })

  it('cancels everything when another module refuses', async () => {
    let isRefusing = true
    listen('item.gone', ({ itemId }) => {
      if (isRefusing && itemId === 4) throw ApiError.conflict('An open trade needs this item.')
    })
    expect((await change(4, { status: 'REMOVED', reason: 'Test of the rollback' })).status).toBe(409)
    expect((await db.Item.findByPk(4)).status).toBe('ON_SALE')
    expect(await db.AdminAction.count({ where: { targetItemId: 4 } })).toBe(0)
    isRefusing = false
  })

  it('removes an item, records the decision and hides the item', async () => {
    expect((await change(4, { status: 'REMOVED', reason: 'Broken cable, not safe' })).status).toBe(200)
    expect((await api().get('/api/items/4')).status).toBe(404)
    expect((await lastNotification(AMINA)).content).toBe('An admin removed your item "Rice cooker, 1.6 litres": Broken cable, not safe')

    const records = await get('/admin/actions?action=REMOVE_ITEM')
    expect(records.body.data.items[0]).toMatchObject({
      reason: 'Broken cable, not safe',
      admin: { name: 'El Dorado Admin' },
      target: { type: 'ITEM', id: 4 },
    })
    expect((await change(4, { title: 'New title', reason: 'Too late now' })).status).toBe(409)
  })
})
