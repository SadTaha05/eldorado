// API tests for the order process, from the request to the finished trade. 

import { describe, it, expect, beforeAll } from 'vitest' 

import { api, loginAs, lastNotification } from './helpers.js' 

import { db, sequelize } from '../src/models/index.js' 

import { announce } from '../src/utils/events.js' 

import { completeOldOrders } from '../src/services/order.service.js' 

 

const AMINA = 2 

const DANIEL = 3 

const BILAL = 5 

const DAY = 24 * 3600 * 1000 

 

let amina, daniel, bilal, sofia, admin 

 

const send = (method, url, token, body) => api()[method](`/api${url}`).set('Authorization', token).send(body) 

const step = (id, name, token, note) => send('post', `/orders/${id}/${name}`, token, note ? { note } : {}) 

const itemStatus = async (id) => (await db.Item.findByPk(id)).status 

const orderStatus = async (id) => (await db.Order.findByPk(id)).status 

 

const login = async (email) => { 

  const response = await api().post('/api/auth/login').send({ email, password: 'Student123' }) 

  return `Bearer ${response.body.data.token}` 

} 

 

// An order that fits to the item. Tests change only the part they are about. 

async function request(token, itemId, changes = {}) { 

  const { price } = await db.Item.findByPk(itemId) 

  return send('post', '/orders', token, { 

    itemId, 

    offerPrice: price, 

    meetupPointId: 1, 

    meetAt: new Date(Date.now() + DAY).toISOString(), 

    ...changes, 

  }) 

} 

const requestId = async (...args) => (await request(...args)).body.data.id 

 

beforeAll(async () => { 

  amina = await loginAs('amina') 

  daniel = await loginAs('daniel') 

  admin = await loginAs('admin') 

  bilal = await login('bilal@eldorado.test') 

  sofia = await login('sofia@eldorado.test') 

}) 

 

describe('request to buy', () => { 

  it('creates a PENDING order and tells the seller', async () => { 

    const response = await request(daniel, 1, { offerPrice: 35, note: 'Is the bulb included?' }) 

    expect(response.status).toBe(201) 

    expect(response.body.data).toMatchObject({ 

      status: 'PENDING', 

      offerPrice: 35, 

      role: 'buyer', 

      steps: ['cancel'], 

      canEdit: true, 

      buyer: { name: 'Daniel' }, 

      seller: { name: 'Amina' }, 

    }) 

    expect(await itemStatus(1)).toBe('ON_SALE') 

    expect(await lastNotification(AMINA)).toMatchObject({ 

      type: 'ORDER', 

      content: 'Daniel wants to buy "Desk lamp with adjustable arm" for ¥35.', 

      linkPath: `/orders/${response.body.data.id}`, 

    }) 

    expect(JSON.stringify(response.body)).not.toMatch(/eldorado\.test|"studentId"|"email"/) 

  }) 

 

  it('checks the price against the item', async () => { 

    expect((await request(bilal, 1, { offerPrice: 40.01 })).body.data.fields).toHaveProperty('offerPrice') 

    // Item 9 has a fixed price of 25 

    expect((await request(bilal, 9, { offerPrice: 24 })).status).toBe(400) 

    expect((await request(bilal, 9, { offerPrice: 25 })).status).toBe(201) 

  }) 

 

  it('refuses the own item, sold and unknown items, and hidden places', async () => { 

    expect((await request(amina, 1)).status).toBe(403) 

    expect((await request(daniel, 25)).status).toBe(409) 

    expect((await send('post', '/orders', daniel, { itemId: 9999, offerPrice: 1, meetupPointId: 1, meetAt: new Date(Date.now() + DAY).toISOString() })).status).toBe(404) 

    expect((await request(daniel, 2, { meetupPointId: 99 })).body.data.fields).toHaveProperty('meetupPointId') 

  }) 

 

  it('keeps one open order per buyer and item, even after five quick clicks', async () => { 

    const clicks = await Promise.all([1, 2, 3, 4, 5].map(() => request(daniel, 2))) 

    expect(clicks.map((click) => click.status).sort()).toEqual([201, 409, 409, 409, 409]) 

    const refused = clicks.find((click) => click.status === 409) 

    expect(refused.body.data.orderId).toBeGreaterThan(0) // the page can open the existing order 

  }) 

 

  it('is only for approved users', async () => { 

    expect((await api().post('/api/orders').send({})).status).toBe(401) 

    expect((await request(await loginAs('pending'), 1)).status).toBe(403) 

    expect((await request(admin, 1)).status).toBe(403) 

  }) 

}) 

 

describe('edit a request', () => { 

  it('is possible for the buyer while it is PENDING', async () => { 

    const id = await requestId(daniel, 3) 

    const change = { offerPrice: 30, meetupPointId: 2, meetAt: new Date(Date.now() + 2 * DAY).toISOString(), note: '' } 

    const response = await send('put', `/orders/${id}`, daniel, change) 

    expect(response.body.data).toMatchObject({ offerPrice: 30, meetupPoint: { id: 2 }, note: null }) 

    expect((await send('put', `/orders/${id}`, daniel, { ...change, offerPrice: 36 })).status).toBe(400) 

    expect((await send('put', `/orders/${id}`, bilal, change)).status).toBe(403) 

    expect((await step(id, 'cancel', daniel)).status).toBe(200) 

    expect((await send('put', `/orders/${id}`, daniel, change)).status).toBe(409) 

  }) 

}) 

 

describe('a complete trade', () => { 

  let id, otherId 

 

  beforeAll(async () => { 

    id = await requestId(daniel, 6) 

    otherId = await requestId(bilal, 6) 

  }) 

 

  it('accept: reserves the item and rejects the other buyers', async () => { 

    const response = await step(id, 'accept', sofia) 

    expect(response.body.data).toMatchObject({ status: 'ACCEPTED', role: 'seller', steps: ['cancel', 'handover'] }) 

    expect(await itemStatus(6)).toBe('RESERVED') 

    expect(await orderStatus(otherId)).toBe('REJECTED') 

    expect((await lastNotification(BILAL)).content).toBe('"Acoustic guitar with bag" went to another buyer.') 

  }) 

 

  it('refuses steps of the wrong person or at the wrong time', async () => { 

    expect((await step(id, 'handover', daniel)).status).toBe(409) 

    expect((await step(id, 'confirm', daniel)).status).toBe(409) 

    expect((await step(id, 'accept', sofia)).status).toBe(409) 

    expect((await step(id, 'handover', bilal)).status).toBe(403) 

    expect((await step(9999, 'handover', sofia)).status).toBe(404) 

  }) 

 

  it('hand over and confirm: the item is sold', async () => { 

    expect((await step(id, 'handover', sofia)).body.data.status).toBe('HANDED_OVER') 

    const response = await step(id, 'confirm', daniel) 

    expect(response.body.data).toMatchObject({ status: 'COMPLETED', steps: [] }) 

    expect(await itemStatus(6)).toBe('SOLD') 

  }) 

 

  it('has a timeline that only the two people and an admin can read', async () => { 

    const response = await send('get', `/orders/${id}`, admin) 

    expect(response.body.data.timeline.map(({ status, changedBy }) => [status, changedBy])).toEqual([ 

      ['PENDING', 'Daniel'], 

      ['ACCEPTED', 'Sofia'], 

      ['HANDED_OVER', 'Sofia'], 

      ['COMPLETED', 'Daniel'], 

    ]) 

    expect((await send('get', `/orders/${id}`, bilal)).status).toBe(403) 

    expect((await api().get(`/api/orders/${id}`)).status).toBe(401) 

  }) 

}) 

 

describe('two things at the same moment', () => { 

  it('two orders of one item are accepted: exactly one wins', async () => { 

    const orders = [await requestId(daniel, 5), await requestId(bilal, 5), await requestId(sofia, 5)] 

    const omar = await login('omar@eldorado.test') 

    const answers = await Promise.all(orders.map((id) => step(id, 'accept', omar))) 

    expect(answers.map((answer) => answer.status).sort()).toEqual([200, 409, 409]) 

 

    const accepted = await db.Order.count({ where: { itemId: 5, status: 'ACCEPTED' } }) 

    expect(accepted).toBe(1) 

    expect(await db.Order.count({ where: { itemId: 5, status: 'PENDING' } })).toBe(0) 

    expect(await itemStatus(5)).toBe('RESERVED') 

  }) 

 

  it('the buyer cancels while the seller accepts: only one of them wins', async () => { 

    const id = await requestId(daniel, 13) 

    const linh = await login('linh@eldorado.test') 

    const answers = await Promise.all([step(id, 'cancel', daniel), step(id, 'accept', linh)]) 

    expect(answers.map((answer) => answer.status).sort()).toEqual([200, 409]) 

    const expected = { CANCELLED: 'ON_SALE', ACCEPTED: 'RESERVED' } 

    expect(await itemStatus(13)).toBe(expected[await orderStatus(id)]) 

  }) 

}) 

 

describe('cancel and reject', () => { 

  it('an accepted order needs a reason, and the item is on sale again', async () => { 

    const id = await requestId(daniel, 11) 

    await step(id, 'accept', bilal) 

    expect((await step(id, 'cancel', daniel)).body.data.fields).toHaveProperty('note') 

    expect((await step(id, 'cancel', daniel, 'no')).status).toBe(400) 

    expect((await step(id, 'cancel', daniel, 'I found another one')).body.data.status).toBe('CANCELLED') 

    expect(await itemStatus(11)).toBe('ON_SALE') 

    expect((await lastNotification(BILAL)).content).toContain('Reason: I found another one') 

  }) 

 

  it('a rejected order leaves the item on sale, and the buyer can ask again', async () => { 

    const id = await requestId(daniel, 11) 

    expect((await step(id, 'reject', bilal)).body.data.status).toBe('REJECTED') 

    expect(await itemStatus(11)).toBe('ON_SALE') 

    expect((await request(daniel, 11)).status).toBe(201) 

  }) 

 

  it('does not accept a request when the meeting time is over', async () => { 

    const id = await requestId(sofia, 11) 

    await db.Order.update({ meetAt: new Date(Date.now() - DAY) }, { where: { id } }) 

    expect((await step(id, 'accept', bilal)).status).toBe(409) 

  }) 

}) 

 

describe('dispute', () => { 

  async function disputedOrder(itemId) { 

    const id = await requestId(daniel, itemId) 

    await step(id, 'accept', bilal) 

    await step(id, 'handover', bilal) 

    expect((await step(id, 'dispute', daniel)).status).toBe(400) // no reason 

    expect((await step(id, 'dispute', daniel, 'The bike has no brakes')).body.data.status).toBe('DISPUTED') 

    return id 

  } 

  const decide = (id, body, token = admin) => send('post', `/admin/orders/${id}/resolve`, token, body) 

 

  it('an admin can decide for the buyer: the item is on sale again', async () => { 

    const id = await disputedOrder(15) 

    expect((await decide(id, { result: 'CANCELLED', note: 'The brakes are missing' }, daniel)).status).toBe(403) 

    expect((await decide(id, { result: 'CANCELLED' })).status).toBe(400) 

    expect((await send('get', '/admin/orders?status=DISPUTED', admin)).body.data).toMatchObject({ total: 1, disputeCount: 1 }) 

    expect((await decide(id, { result: 'CANCELLED', note: 'The brakes are missing' })).body.data.status).toBe('CANCELLED') 

    expect(await itemStatus(15)).toBe('ON_SALE') 

    // Both people hear about it 

    expect((await lastNotification(DANIEL)).content).toContain('An admin decided') 

    expect((await lastNotification(BILAL)).content).toContain('An admin decided') 

    expect((await decide(id, { result: 'COMPLETED', note: 'A second time' })).status).toBe(409) 

  }) 

 

  it('an admin can decide for the seller: the item is sold', async () => { 

    const id = await disputedOrder(23) 

    expect((await decide(id, { result: 'COMPLETED', note: 'The photo shows the brakes' })).body.data.status).toBe('COMPLETED') 

    expect(await itemStatus(23)).toBe('SOLD') 

  }) 

}) 

 

describe('changes by the system', () => { 

  it('completes a trade when the buyer is silent for 72 hours', async () => { 

    const id = await requestId(daniel, 17) // the mugs of Sofia 

    await step(id, 'accept', sofia) 

    await step(id, 'handover', sofia) 

 

    const setHours = (hours) => 

      sequelize.query( 

        `UPDATE order_status_logs SET created_at = UTC_TIMESTAMP() - INTERVAL ${hours} HOUR WHERE order_id = ${id} AND status = 'HANDED_OVER'`, 

      ) 

    await setHours(71) 

    expect(await completeOldOrders()).toBe(0) 

    await setHours(73) 

    expect(await completeOldOrders()).toBe(1) 

    expect(await itemStatus(17)).toBe('SOLD') 

    const { timeline } = (await send('get', `/orders/${id}`, daniel)).body.data 

    expect(timeline.at(-1)).toMatchObject({ status: 'COMPLETED', changedBy: null, note: 'No answer for 72 hours' }) 

  }) 

 

  it('cancels open requests when the item is removed, but not a trade after the hand-over', async () => { 

    const id = await requestId(daniel, 10) 

    const removed = await send('put', '/admin/items/10', admin, { status: 'REMOVED', reason: 'Not allowed here' }) 

    expect(removed.status).toBe(200) 

    expect(await orderStatus(id)).toBe('CANCELLED') 

    expect((await lastNotification(DANIEL)).content).toContain('Reason: Not allowed here') 

 

    const other = await requestId(daniel, 24) 

    await step(other, 'accept', sofia) 

    await step(other, 'handover', sofia) 

    expect((await send('put', '/admin/items/24', admin, { status: 'REMOVED', reason: 'Not allowed here' })).status).toBe(409) 

    expect(await itemStatus(24)).toBe('RESERVED') // everything was undone 

    await expect(announce('item.gone', { itemId: 24, reason: 'Test' })).rejects.toThrow('open trade') 

  }) 

 

  it('cancels the orders of a blocked user and tells the other side', async () => { 

    // Daniel has a request for the lamp of Amina, and Amina has two requests for her suitcase 

    await send('put', `/admin/users/${AMINA}`, admin, { status: 'BLOCKED', reason: 'Test of the block' }) 

    const open = await sequelize.query( 

      `SELECT o.id FROM orders o JOIN items i ON i.id = o.item_id WHERE i.seller_id = ${AMINA} AND o.status = 'PENDING'`, 

    ) 

    expect(open[0]).toEqual([]) 

    expect(await orderStatus(4)).toBe('CANCELLED') 

    expect((await lastNotification(7)).content).toContain('The other account is blocked.') 

  }) 

}) 

 

describe('lists', () => { 

  it('shows orders as buyer and as seller, and filters by status', async () => { 

    const buying = await send('get', '/orders?side=buying&status=COMPLETED&pageSize=50', daniel) 

    expect(buying.body.data.items.every((order) => order.buyer.id === DANIEL && order.status === 'COMPLETED')).toBe(true) 

    expect(buying.body.data.total).toBeGreaterThan(2) 

    const selling = await send('get', '/orders?side=selling', bilal) 

    expect(selling.body.data.items.every((order) => order.seller.id === BILAL)).toBe(true) 

    expect((await send('get', '/orders?status=LOST', daniel)).status).toBe(400) 

    expect((await send('get', '/admin/orders', daniel)).status).toBe(403) 

  }) 

})