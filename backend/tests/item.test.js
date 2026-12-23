// API tests for the search and the item page.
import { describe, it, expect } from 'vitest'
import { api, loginAs } from './helpers.js'
import { db } from '../src/models/index.js'

const search = async (query = '') => {
  const response = await api().get(`/api/items${query}`)
  return { status: response.status, ...response.body, ...response.body.data }
}

describe('search', () => {
  it('returns 12 items per page and the total number', async () => {
    const first = await search()
    const second = await search('?page=2')
    expect(first.items).toHaveLength(12)
    expect(first.total).toBe(24)
    expect(second.items).toHaveLength(12)
    const ids = new Set([...first.items, ...second.items].map((item) => item.id))
    expect(ids.size).toBe(24)
  })

  it('ignores upper and lower case and also looks in the description', async () => {
    const byTitle = await search('?keyword=DESK%20LAMP')
    expect(byTitle.items.map((item) => item.title)).toContain('Desk lamp with adjustable arm')
    const byDescription = await search('?keyword=vinegar')
    expect(byDescription.items.map((item) => item.title)).toEqual(['Electric kettle, 1.7 litres'])
  })

  it('treats special characters as normal text', async () => {
    expect((await search('?keyword=%25')).total).toBe(0)
    expect((await search(`?keyword=${encodeURIComponent("' OR 1=1 --")}`)).total).toBe(0)
  })

  it('applies all filters together', async () => {
    const result = await search('?categoryId=2&minPrice=100&maxPrice=200&condition=LIKE_NEW')
    expect(result.items.map((item) => item.title)).toEqual(['Mechanical keyboard, brown switches'])
  })

  it('sorts by price in both directions', async () => {
    const up = (await search('?sort=price_asc&pageSize=48')).items.map((item) => item.price)
    const down = (await search('?sort=price_desc&pageSize=48')).items.map((item) => item.price)
    expect(up).toEqual([...up].sort((a, b) => a - b))
    expect(down).toEqual([...down].sort((a, b) => b - a))
  })

  it('finds items of sellers who leave soon', async () => {
    const result = await search('?leavingSoon=true&pageSize=48')
    expect(result.total).toBe(6)
    expect(result.items.every((item) => item.availableUntil)).toBe(true)
  })

  it('hides items after their last day', async () => {
    await db.Item.update({ availableUntil: '2020-01-01' }, { where: { id: 21 } })
    expect((await search('?keyword=football')).total).toBe(0)
    await db.Item.update({ availableUntil: null }, { where: { id: 21 } })
    expect((await search('?keyword=football')).total).toBe(1)
  })

  it('explains wrong filters with 400', async () => {
    const wrongRange = await search('?minPrice=50&maxPrice=10')
    expect(wrongRange.status).toBe(400)
    expect(wrongRange.data.fields).toHaveProperty('maxPrice')
    expect((await search('?condition=BROKEN')).status).toBe(400)
    expect((await search('?pageSize=500')).status).toBe(400)
  })
})

describe('item page', () => {
  it('shows the item, the seller rating and similar items, but no private data', async () => {
    const response = await api().get('/api/items/1')
    expect(response.status).toBe(200)
    const item = response.body.data
    expect(item).toMatchObject({ title: 'Desk lamp with adjustable arm', price: 40, isOwner: false })
    expect(item.seller).toMatchObject({ name: 'Amina', averageRating: 5, completedTrades: 1 })
    expect(item.similarItems.every((similar) => similar.category.id === item.category.id && similar.id !== item.id)).toBe(true)
    expect(JSON.stringify(item)).not.toMatch(/eldorado\.test|2099000/)
  })

  it('counts views of visitors, but not of the seller', async () => {
    const before = (await db.Item.findByPk(2)).viewCount
    await api().get('/api/items/2')
    expect((await db.Item.findByPk(2)).viewCount).toBe(before + 1)

    const amina = await loginAs('amina')
    const own = (await db.Item.findByPk(4)).viewCount
    const response = await api().get('/api/items/4').set('Authorization', amina)
    expect(response.body.data.isOwner).toBe(true)
    expect((await db.Item.findByPk(4)).viewCount).toBe(own)
  })

  it('returns 404 for unknown and deleted items, and 400 for a wrong ID', async () => {
    expect((await api().get('/api/items/9999')).status).toBe(404)
    expect((await api().get('/api/items/abc')).status).toBe(400)
    await db.Item.update({ status: 'DELETED' }, { where: { id: 24 } })
    expect((await api().get('/api/items/24')).status).toBe(404)
    await db.Item.update({ status: 'ON_SALE' }, { where: { id: 24 } })
  })

  it('hides all items of a blocked seller', async () => {
    await db.User.update({ status: 'BLOCKED' }, { where: { id: 5 } })
    expect((await api().get('/api/items/2')).status).toBe(404)
    expect((await search('?sellerId=5')).total).toBe(0)
    await db.User.update({ status: 'ACTIVE' }, { where: { id: 5 } })
  })
})
