// API tests for favourites and for the message about a lower price.
import { describe, it, expect, beforeAll } from 'vitest'
import { api, loginAs, lastNotification } from './helpers.js'
import { db } from '../src/models/index.js'

const DANIEL = 3
const LAMP = 1 // an item of Amina
let amina, daniel

const send = (method, url, token, body) => api()[method](`/api${url}`).set('Authorization', token).send(body)
const savedIds = async () => (await send('get', '/users/me/favorites', daniel)).body.data.map((item) => item.id)

beforeAll(async () => {
  amina = await loginAs('amina')
  daniel = await loginAs('daniel')
})

describe('favourites', () => {
  it('saves an item once, even after many clicks', async () => {
    const clicks = await Promise.all([1, 2, 3].map(() => send('put', `/items/${LAMP}/favorite`, daniel)))
    expect(clicks.map((click) => click.status)).toEqual([200, 200, 200])
    expect(await db.Favorite.count({ where: { userId: DANIEL } })).toBe(1)
    expect(await savedIds()).toEqual([LAMP])
  })

  it('refuses the own item, unknown items and visitors', async () => {
    expect((await send('put', `/items/${LAMP}/favorite`, amina)).status).toBe(400)
    expect((await send('put', '/items/9999/favorite', daniel)).status).toBe(404)
    expect((await api().put(`/api/items/${LAMP}/favorite`)).status).toBe(401)
    expect((await send('get', '/users/me/favorites', await loginAs('pending'))).status).toBe(403)
  })

  it('shows the current status and hides deleted items', async () => {
    await send('put', '/items/2/favorite', daniel)
    await send('put', '/items/4/favorite', daniel)
    await db.Item.update({ status: 'SOLD' }, { where: { id: 2 } })
    await db.Item.update({ status: 'DELETED' }, { where: { id: 4 } })
    const list = await send('get', '/users/me/favorites', daniel)
    expect(list.body.data.map(({ id, status }) => [id, status])).toEqual(expect.arrayContaining([[2, 'SOLD'], [LAMP, 'ON_SALE']]))
    expect(list.body.data).toHaveLength(2)
  })

  it('tells the user when a saved item becomes cheaper, but not when it becomes more expensive', async () => {
    const item = await db.Item.findByPk(LAMP)
    const data = {
      title: item.title,
      description: item.description,
      usageInfo: item.usageInfo,
      categoryId: item.categoryId,
      meetupPointId: item.meetupPointId,
      condition: item.itemCondition,
      isNegotiable: true,
    }
    await send('put', `/items/${LAMP}`, amina, { ...data, price: 45 })
    expect(await lastNotification(DANIEL)).toBeNull()

    await send('put', `/items/${LAMP}`, amina, { ...data, price: 30 })
    expect(await lastNotification(DANIEL)).toMatchObject({
      type: 'PRICE',
      content: '"Desk lamp with adjustable arm" is cheaper now: ¥30 instead of ¥45.',
      linkPath: `/items/${LAMP}`,
    })
  })

  it('removes an item, and doing it twice is no error', async () => {
    expect((await send('delete', `/items/${LAMP}/favorite`, daniel)).status).toBe(204)
    expect((await send('delete', `/items/${LAMP}/favorite`, daniel)).status).toBe(204)
    expect(await savedIds()).toEqual([2])
  })
})
