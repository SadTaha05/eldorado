// API tests for reading notifications, and for the messages about accounts. 

import { describe, it, expect, beforeAll } from 'vitest' 

import { api, loginAs } from './helpers.js' 

import { notify, notifyMany } from '../src/services/notify.service.js' 

 

const AMINA = 2 

const MEI = 8 

let amina, daniel 

 

const send = (method, url, token, body) => api()[method](`/api${url}`).set('Authorization', token).send(body) 

const list = async (token, query = '') => (await send('get', `/notifications${query}`, token)).body.data 

 

beforeAll(async () => { 

  amina = await loginAs('amina') 

  daniel = await loginAs('daniel') 

}) 

 

describe('notifications', () => { 

  it('lists the newest first and counts the unread ones', async () => { 

    await notify({ userId: AMINA, type: 'ITEM', content: 'Hello Amina', linkPath: '/items/1' }) 

    const result = await list(amina) 

    expect(result).toMatchObject({ total: 3, unreadCount: 3 }) // two come from the demo data 

    expect(result.items[0]).toMatchObject({ content: 'Hello Amina', isRead: false, linkPath: '/items/1' }) 

    expect(await list(daniel)).toMatchObject({ total: 0, unreadCount: 0 }) 

  }) 

 

  it('marks one or all as read', async () => { 

    const [first] = (await list(amina)).items 

    expect((await send('put', `/notifications/${first.id}/read`, amina)).body.data.isRead).toBe(true) 

    expect((await list(amina)).unreadCount).toBe(2) 

    expect((await send('put', '/notifications/read-all', amina)).status).toBe(204) 

    expect((await list(amina)).unreadCount).toBe(0) 

  }) 

 

  it('protects the notifications of other users', async () => { 

    const [first] = (await list(amina)).items 

    expect((await send('put', `/notifications/${first.id}/read`, daniel)).status).toBe(403) 

    expect((await send('delete', `/notifications/${first.id}`, daniel)).status).toBe(403) 

    expect((await api().get('/api/notifications')).status).toBe(401) 

    expect((await send('delete', `/notifications/${first.id}`, amina)).status).toBe(204) 

    expect((await send('delete', `/notifications/${first.id}`, amina)).status).toBe(404) 

  }) 

 

  it('splits long lists into pages', async () => { 

    await notifyMany(Array(12).fill(AMINA), { type: 'ITEM', content: 'Again' }) 

    expect((await list(amina, '?page=2')).items).toHaveLength(4) 

    expect((await send('get', '/notifications?page=0', amina)).status).toBe(400) 

  }) 

}) 

 

describe('messages about the account', () => { 

  it('tells the user about a rejection and an approval', async () => { 

    const admin = await loginAs('admin') 

    const mei = await loginAs('pending') 

    await send('put', `/admin/users/${MEI}`, admin, { status: 'REJECTED', reason: 'The student ID does not exist' }) 

    expect((await list(mei)).items[0]).toMatchObject({ 

      type: 'ACCOUNT', 

      content: 'Your account was not approved: The student ID does not exist', 

      linkPath: '/account', 

    }) 

    await send('put', `/admin/users/${MEI}`, admin, { status: 'ACTIVE' }) 

    expect((await list(mei)).items[0].content).toContain('Your account is approved') 

  }) 

})