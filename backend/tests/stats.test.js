// The dashboard: only admins, and the numbers must be the numbers of the database.
import { beforeAll, describe, expect, it } from 'vitest'
import { db } from '../src/models/index.js'
import { campusDate } from '../src/utils/campusDate.js'
import { api, loginAs } from './helpers.js'

let admin
let student
beforeAll(async () => {
  admin = await loginAs('admin')
  student = await loginAs('amina')
})

const get = (path, token) => {
  const request = api().get(`/api/admin/stats/${path}`)
  return token ? request.set('Authorization', token) : request
}
const total = (list) => list.reduce((sum, { count }) => sum + count, 0)

describe('GET /api/admin/stats: access', () => {
  it.each(['overview', 'trends'])('%s needs a login', async (path) => {
    expect((await get(path)).status).toBe(401)
  })
  it.each(['overview', 'trends'])('%s is closed for normal users', async (path) => {
    expect((await get(path, student)).status).toBe(403)
  })
})

describe('GET /api/admin/stats/overview', () => {
  it('counts users, items, orders and reports', async () => {
    const { body } = await get('overview', admin)
    expect(body.data).toMatchObject({
      activeUsers: 6,
      waitingUsers: 2,
      itemsOnSale: 24,
      completedTrades: 3,
      tradedValue: 58,
      openReports: 0,
      ordersByStatus: { PENDING: 2, COMPLETED: 3 },
    })
  })

  it('counts open reports and reports in review together', async () => {
    const report = { reporterId: 3, itemId: 1, reasonType: 'FAKE', description: 'The photo shows another item.' }
    await db.Report.bulkCreate([report, { ...report, status: 'IN_REVIEW' }, { ...report, status: 'DISMISSED' }])
    const { body } = await get('overview', admin)
    expect(body.data.openReports).toBe(2)
  })
})

describe('GET /api/admin/stats/trends', () => {
  it('gives 30 days without gaps, and the last day is today', async () => {
    const { body } = await get('trends', admin)
    expect(body.data.newItems).toHaveLength(30)
    expect(body.data.completedTrades).toHaveLength(30)
    expect(body.data.newItems.at(-1).date).toBe(campusDate())
    expect(body.data.newItems[0].date).toBe(campusDate(-29))
  })

  // Boundary values of the number of days
  it.each([
    [6, 400],
    [7, 200],
    [90, 200],
    [91, 400],
    ['many', 400],
  ])('days=%s gives %i', async (days, status) => {
    expect((await get(`trends?days=${days}`, admin)).status).toBe(status)
  })

  it('counts a trade on the day when it was completed', async () => {
    const before = (await get('trends?days=7', admin)).body.data
    await db.OrderStatusLog.create({ orderId: 4, status: 'COMPLETED', changedBy: 7 })
    const after = (await get('trends?days=7', admin)).body.data
    expect(after.completedTrades.at(-1).count).toBe(before.completedTrades.at(-1).count + 1)
  })

  it('shows every category, also an empty one', async () => {
    const category = await db.Category.create({ name: 'Empty shelf', sortOrder: 99 })
    const { body } = await get('trends', admin)
    expect(body.data.itemsByCategory).toHaveLength(9)
    expect(body.data.itemsByCategory.find(({ id }) => id === category.id).count).toBe(0)
    expect(total(body.data.itemsByCategory)).toBe(24)
  })
})
