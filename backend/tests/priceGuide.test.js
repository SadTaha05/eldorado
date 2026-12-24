// The price guide needs at least 5 complete trades of the last 90 days.
import { beforeAll, describe, expect, it } from 'vitest'
import { db } from '../src/models/index.js'
import { api } from './helpers.js'

const LAMP = 1 // this item is in category 4
const CATEGORY = 4
const DAY = 24 * 3600 * 1000

async function trade(offerPrice, daysAgo = 1, status = 'COMPLETED') {
  const time = new Date(Date.now() - daysAgo * DAY)
  const order = await db.Order.create({ itemId: LAMP, buyerId: 3, meetupPointId: 1, offerPrice, meetAt: time, status })
  await db.OrderStatusLog.create({ orderId: order.id, status, changedBy: 3, createdAt: time })
}
const guide = async (id = CATEGORY) => (await api().get(`/api/categories/${id}/price-guide`)).body.data

describe('GET /api/categories/:id/price-guide', () => {
  beforeAll(async () => {
    for (const price of [10, 20, 30, 41]) await trade(price)
  })

  it('says nothing with 4 trades', async () => {
    expect(await guide()).toMatchObject({ isAvailable: false, trades: 4 })
  })

  it('does not count gifts, old trades and trades that were cancelled', async () => {
    await trade(0)
    await trade(500, 91)
    await trade(500, 1, 'CANCELLED')
    expect(await guide()).toMatchObject({ isAvailable: false, trades: 4 })
  })

  it('shows lowest, average and highest price from the 5th trade on', async () => {
    await trade(60, 89)
    expect(await guide()).toEqual({
      category: { id: CATEGORY, name: 'Dorm and furniture' },
      days: 90,
      trades: 5,
      isAvailable: true,
      lowest: 10,
      average: 32, // 161 / 5 = 32.2
      highest: 60,
    })
  })

  it('answers wrong addresses with 404 and 400', async () => {
    expect((await api().get('/api/categories/999/price-guide')).status).toBe(404)
    expect((await api().get('/api/categories/abc/price-guide')).status).toBe(400)
  })
})
