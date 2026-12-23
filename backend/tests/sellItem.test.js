// API tests for sellers: publish, edit, hide, delete, and the pictures of an item.
import fs from 'node:fs'
import path from 'node:path'
import { describe, it, expect, beforeAll } from 'vitest'
import { api, loginAs, makePicture } from './helpers.js'
import { db } from '../src/models/index.js'
import { env } from '../src/config/env.js'
import { listen } from '../src/utils/events.js'

const ITEM = {
  title: 'Table tennis set',
  description: 'Two bats, a net and six balls in a bag.',
  usageInfo: 'One semester',
  categoryId: 6,
  meetupPointId: 4,
  condition: 'GOOD',
  price: 45.5,
  isNegotiable: true,
}

let amina, daniel, picture

const diskPath = (url) => path.join(env.uploadFolder, url.replace('/uploads/', ''))
const send = (method, url, token, body) => api()[method](`/api${url}`).set('Authorization', token).send(body)

// Sends the form with pictures, exactly like the browser does
function publish(token, fields = ITEM, pictures = [picture]) {
  const request = api().post('/api/items').set('Authorization', token)
  for (const [name, value] of Object.entries(fields)) request.field(name, String(value))
  pictures.forEach((buffer, index) => request.attach('images', buffer, { filename: `${index}.jpg`, contentType: 'image/jpeg' }))
  return request
}

function upload(token, id, count) {
  const request = api().post(`/api/items/${id}/images`).set('Authorization', token)
  for (let index = 0; index < count; index++) request.attach('images', picture, { filename: 'a.jpg', contentType: 'image/jpeg' })
  return request
}

beforeAll(async () => {
  amina = await loginAs('amina')
  daniel = await loginAs('daniel')
  picture = await makePicture()
})

describe('publish', () => {
  it('creates an item with pictures, and everybody can find it', async () => {
    const response = await publish(daniel, ITEM, [picture, await makePicture({ width: 3000, height: 2000 })])
    expect(response.status).toBe(201)
    const item = response.body.data
    expect(item).toMatchObject({ title: ITEM.title, price: 45.5, status: 'ON_SALE', isOwner: true })
    expect(item.images).toHaveLength(2)
    expect(item.coverUrl).toBe(item.images[0].url)
    expect(item.images.every((image) => fs.existsSync(diskPath(image.url)))).toBe(true)

    const found = await api().get('/api/items?keyword=table%20tennis')
    expect(found.body.data.items.map((entry) => entry.id)).toEqual([item.id])
  })

  it('names every wrong field and saves nothing', async () => {
    const before = await db.Item.count()
    const response = await publish(daniel, { ...ITEM, title: 'x', price: '', categoryId: '' })
    expect(response.status).toBe(400)
    expect(Object.keys(response.body.data.fields).sort()).toEqual(['categoryId', 'price', 'title'])
    expect((await publish(daniel, ITEM, [])).body.data.fields).toHaveProperty('images')
    expect((await publish(daniel, { ...ITEM, categoryId: 999 })).body.data.fields).toHaveProperty('categoryId')
    expect(await db.Item.count()).toBe(before)
  })

  it('refuses wrong files and deletes the good ones of the same form', async () => {
    const folder = path.join(env.uploadFolder, 'test-items')
    const before = fs.readdirSync(folder).length
    const wrong = await publish(daniel, ITEM, [picture, Buffer.from('this is only text')])
    expect(wrong.status).toBe(415)
    expect(wrong.body.message).toContain('1.jpg')
    expect(fs.readdirSync(folder)).toHaveLength(before)

    expect((await publish(daniel, ITEM, [Buffer.alloc(5 * 1024 * 1024 + 1)])).status).toBe(413)
    expect((await publish(daniel, ITEM, Array(7).fill(picture))).status).toBe(400)
  })

  it('is only for approved users', async () => {
    expect((await api().post('/api/items').send(ITEM)).status).toBe(401)
    expect((await publish(await loginAs('pending'))).status).toBe(403)
    expect((await publish(await loginAs('admin'))).status).toBe(403)
  })

  it('stores a script tag as plain text', async () => {
    const response = await publish(daniel, { ...ITEM, title: "<script>alert('x')</script>" })
    expect(response.body.data.title).toBe("<script>alert('x')</script>")
    await send('delete', `/items/${response.body.data.id}`, daniel)
  })
})

describe('edit and shelf', () => {
  const LAMP = 1 // an item of Amina
  const LAMP_DATA = { ...ITEM, title: 'Desk lamp', categoryId: 4, meetupPointId: 1, price: 40 }

  it('changes an own item', async () => {
    const response = await send('put', `/items/${LAMP}`, amina, LAMP_DATA)
    expect(response.status).toBe(200)
    expect(response.body.data).toMatchObject({ title: 'Desk lamp', description: ITEM.description })
  })

  it('refuses other users, missing items and wrong data', async () => {
    expect((await send('put', `/items/${LAMP}`, daniel, LAMP_DATA)).status).toBe(403)
    expect((await send('delete', `/items/${LAMP}`, daniel)).status).toBe(403)
    expect((await send('put', '/items/9999', amina, LAMP_DATA)).status).toBe(404)
    expect((await send('put', `/items/${LAMP}`, amina, { ...LAMP_DATA, price: -1 })).status).toBe(400)
    expect((await api().put(`/api/items/${LAMP}`).send(LAMP_DATA)).status).toBe(401)
  })

  it('hides an item and shows it again', async () => {
    expect((await send('put', `/items/${LAMP}/status`, amina, { status: 'OFF_SHELF' })).status).toBe(200)
    expect((await api().get(`/api/items/${LAMP}`)).status).toBe(404)
    expect((await send('get', `/items/${LAMP}`, amina)).body.data.status).toBe('OFF_SHELF')
    await send('put', `/items/${LAMP}/status`, amina, { status: 'ON_SALE' })
    expect((await api().get(`/api/items/${LAMP}`)).status).toBe(200)
  })

  it('does not put an item back on sale after its last day', async () => {
    await db.Item.update({ availableUntil: '2020-01-01', status: 'OFF_SHELF' }, { where: { id: LAMP } })
    expect((await send('put', `/items/${LAMP}/status`, amina, { status: 'ON_SALE' })).status).toBe(409)
    await db.Item.update({ availableUntil: null, status: 'ON_SALE' }, { where: { id: LAMP } })
  })

  it('does not touch an item that is reserved or sold', async () => {
    for (const status of ['RESERVED', 'SOLD']) {
      await db.Item.update({ status }, { where: { id: 9 } })
      expect((await send('put', '/items/9', amina, LAMP_DATA)).status).toBe(409)
      expect((await send('put', '/items/9/status', amina, { status: 'OFF_SHELF' })).status).toBe(409)
      expect((await send('delete', '/items/9', amina)).status).toBe(409)
      expect((await upload(amina, 9, 1)).status).toBe(409)
    }
  })

  it('deletes an item for everybody, and tells the other modules', async () => {
    const events = []
    listen('item.gone', ({ itemId, changedBy }) => events.push({ itemId, changedBy }))
    expect((await send('delete', '/items/14', amina)).status).toBe(204)
    expect(events).toEqual([{ itemId: 14, changedBy: 2 }])
    expect((await send('get', '/items/14', amina)).status).toBe(404)
    expect((await send('delete', '/items/14', amina)).status).toBe(404)
  })

  it('lists the own items with the number of views, saves and requests', async () => {
    const list = await send('get', '/users/me/items', amina)
    expect(list.body.data.find((item) => item.id === LAMP)).toMatchObject({ savedCount: 0, requestCount: 0, status: 'ON_SALE' })
    expect(list.body.data.some((item) => item.id === 14)).toBe(false)
    const publicList = await api().get('/api/users/2/items')
    expect(publicList.body.data.items.every((item) => item.seller.id === 2 && item.status === 'ON_SALE')).toBe(true)
  })
})

describe('pictures', () => {
  let id, images

  beforeAll(async () => {
    const item = (await publish(daniel, ITEM, [picture])).body.data
    id = item.id
    images = (await upload(daniel, id, 2)).body.data
  })

  it('allows six pictures and not more', async () => {
    expect(images).toHaveLength(3)
    expect((await upload(daniel, id, 4)).status).toBe(400)
    expect(await db.ItemImage.count({ where: { itemId: id } })).toBe(3)
    expect((await upload(daniel, id, 0)).status).toBe(400)
    expect((await upload(amina, id, 1)).status).toBe(403)
  })

  it('sorts the pictures, and the first one is the cover', async () => {
    const [a, b, c] = images.map((image) => image.id)
    const response = await send('put', `/items/${id}/images/order`, daniel, { imageIds: [c, a, b] })
    expect(response.body.data.map((image) => image.id)).toEqual([c, a, b])
    expect((await api().get(`/api/items/${id}`)).body.data.coverUrl).toBe(images[2].url)

    // A picture is missing, doubled, or belongs to another item
    expect((await send('put', `/items/${id}/images/order`, daniel, { imageIds: [a, b] })).status).toBe(400)
    expect((await send('put', `/items/${id}/images/order`, daniel, { imageIds: [a, a, b] })).status).toBe(400)
    expect((await send('put', `/items/${id}/images/order`, daniel, { imageIds: [a, b, 1] })).status).toBe(400)
  })

  it('removes the cover, moves the next picture up, and keeps the last one', async () => {
    const [a, b, c] = images
    expect((await send('delete', `/items/${id}/images/${c.id}`, daniel)).status).toBe(204)
    expect(fs.existsSync(diskPath(c.url))).toBe(false)
    expect((await api().get(`/api/items/${id}`)).body.data.coverUrl).toBe(a.url)
    expect((await send('delete', `/items/${id}/images/${c.id}`, daniel)).status).toBe(404)
    expect((await send('delete', `/items/${id}/images/${a.id}`, daniel)).status).toBe(204)
    expect((await send('delete', `/items/${id}/images/${b.id}`, daniel)).status).toBe(409)
  })
})
