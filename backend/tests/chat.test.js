// The chat over REST. Item 1 is the desk lamp of Amina (2). Daniel (3) wants to buy it.
import { beforeAll, describe, expect, it } from 'vitest'
import { db } from '../src/models/index.js'
import { api, loginAs } from './helpers.js'


const AMINA = 2
const DANIEL = 3
const token = {}
let chatId


beforeAll(async () => {
  for (const name of ['admin', 'amina', 'daniel', 'pending']) token[name] = await loginAs(name)
})


const call = (method, path, name) => {
  const request = api()[method](`/api/conversations${path}`)
  return name ? request.set('Authorization', token[name]) : request
}
const send = (name, content, id = chatId) => call('post', `/${id}/messages`, name).send({ content })
const read = async (name, query = '') => (await call('get', `/${chatId}/messages${query}`, name)).body.data


describe('POST /api/conversations', () => {
  it('starts a conversation about an item', async () => {
    const response = await call('post', '', 'daniel').send({ itemId: 1 })
    expect(response.status).toBe(201)
    expect(response.body.data).toMatchObject({ item: { id: 1 }, other: { id: AMINA, name: 'Amina' }, canWrite: true })
    chatId = response.body.data.id
  })


  it('opens the same conversation again', async () => {
    const response = await call('post', '', 'daniel').send({ itemId: 1 })
    expect(response.status).toBe(200)
    expect(response.body.data.id).toBe(chatId)
  })


  it('creates only one conversation when two requests come at the same moment', async () => {
    const answers = await Promise.all([1, 2, 3].map(() => call('post', '', 'daniel').send({ itemId: 4 })))
    expect(new Set(answers.map(({ body }) => body.data.id)).size).toBe(1)
    expect(await db.Conversation.count({ where: { itemId: 4, buyerId: DANIEL } })).toBe(1)
  })


  it('refuses the own item, sold items and unknown items', async () => {
    expect((await call('post', '', 'amina').send({ itemId: 1 })).status).toBe(403)
    expect((await call('post', '', 'daniel').send({ itemId: 26 })).status).toBe(404) // sold
    expect((await call('post', '', 'daniel').send({ itemId: 99999 })).status).toBe(404)
    expect((await call('post', '', 'daniel').send({})).status).toBe(400)
  })


  it('needs a login and an approved account', async () => {
    expect((await call('post', '').send({ itemId: 1 })).status).toBe(401)
    expect((await call('post', '', 'pending').send({ itemId: 1 })).status).toBe(403)
    expect((await call('post', '', 'admin').send({ itemId: 1 })).status).toBe(403)
  })


  it('lets both sides of a trade start from the order, also when the item is sold', async () => {
    // Order 1: Daniel bought item 25 from Amina
    const seller = await call('post', '', 'amina').send({ orderId: 1 })
    expect(seller.status).toBe(201)
    expect(seller.body.data.other.id).toBe(DANIEL)
    const buyer = await call('post', '', 'daniel').send({ orderId: 1 })
    expect(buyer.body.data.id).toBe(seller.body.data.id)
    expect((await call('post', '', 'daniel').send({ orderId: 5 })).status).toBe(403) // Linh and Amina
  })
})


describe('messages', () => {
  it('sends messages and shows them in the order of time', async () => {
    expect((await send('daniel', '  Hello! Does the lamp still work?  ')).status).toBe(201)
    await send('amina', 'Yes, it does.')
    await send('daniel', 'Great.')
    const { items, hasMore } = await read('amina')
    expect(items.map(({ content }) => content)).toEqual(['Hello! Does the lamp still work?', 'Yes, it does.', 'Great.'])
    expect(items[0]).toMatchObject({ senderId: DANIEL, readAt: null })
    expect(hasMore).toBe(false)
  })


  it('refuses empty, long and foreign texts', async () => {
    for (const content of ['', '   ', 'x'.repeat(1001), '你好']) {
      const response = await send('daniel', content)
      expect(response.status).toBe(400)
      expect(response.body.data.fields).toHaveProperty('content')
    }
  })


  it('keeps HTML as normal text', async () => {
    const response = await send('daniel', '<img src=x onerror=alert(1)>')
    expect(response.body.data.content).toBe('<img src=x onerror=alert(1)>') // Vue shows it as text, never as HTML
  })


  it('gives older messages with "before" and missed messages with "after"', async () => {
    const all = (await read('daniel')).items
    const newest = await read('daniel', '?limit=2')
    expect(newest.items.map(({ id }) => id)).toEqual(all.slice(-2).map(({ id }) => id))
    expect(newest.hasMore).toBe(true)


    const older = await read('daniel', `?limit=2&before=${newest.items[0].id}`)
    expect(older.items.map(({ id }) => id)).toEqual(all.slice(-4, -2).map(({ id }) => id))
    expect(older.hasMore).toBe(false)


    const missed = await read('daniel', `?after=${all[0].id}`)
    expect(missed.items.map(({ id }) => id)).toEqual(all.slice(1).map(({ id }) => id))
  })


  it('is closed for everybody else, also for admins', async () => {
    // Conversation between Linh (6) and Amina, Daniel does not belong to it
    const other = await db.Conversation.create({ itemId: 1, buyerId: 6 })
    expect((await call('get', `/${other.id}/messages`, 'daniel')).status).toBe(403)
    expect((await call('get', `/${other.id}`, 'daniel')).status).toBe(403)
    expect((await send('daniel', 'Hello', other.id)).status).toBe(403)
    expect((await call('put', `/${other.id}/read`, 'daniel')).status).toBe(403)
    expect((await call('get', `/${chatId}/messages`, 'admin')).status).toBe(403)
    expect((await call('get', '/99999/messages', 'daniel')).status).toBe(404)
  })


  it('does not send messages to a blocked user', async () => {
    await db.User.update({ status: 'BLOCKED' }, { where: { id: AMINA } })
    expect((await send('daniel', 'Are you there?')).status).toBe(409)
    expect((await call('get', `/${chatId}`, 'daniel')).body.data.canWrite).toBe(false)
    await db.User.update({ status: 'ACTIVE' }, { where: { id: AMINA } })
  })
})


describe('list and unread messages', () => {
  it('shows the last message, the number of unread messages, and hides empty conversations', async () => {
    const { data } = (await call('get', '', 'amina')).body
    const chat = data.items.find(({ id }) => id === chatId)
    expect(chat).toMatchObject({ other: { name: 'Daniel' }, unreadCount: 3 })
    expect(chat.item.coverUrl).toContain('desk-lamp')
    expect(chat.lastMessage).toMatchObject({ content: '<img src=x onerror=alert(1)>', isOwn: false })
    expect(new Date(chat.lastMessage.createdAt).getTime()).toBeGreaterThan(Date.now() - 60_000)
    expect(data.unreadCount).toBe(3)
    expect(data.items).toHaveLength(1) // the conversations without a message are not in the list
  })


  it('counts nothing after reading, and tells the time of reading', async () => {
    expect((await call('put', `/${chatId}/read`, 'amina')).status).toBe(204)
    expect((await call('get', '', 'amina')).body.data.unreadCount).toBe(0)
    const { items } = await read('daniel')
    expect(items.filter(({ senderId }) => senderId === DANIEL).every(({ readAt }) => readAt)).toBe(true)
    expect(items.find(({ senderId }) => senderId === AMINA).readAt).toBeNull() // Daniel did not read yet
  })


  it('puts the conversation with the newest message first', async () => {
    const second = await db.Conversation.findOne({ where: { itemId: 4, buyerId: DANIEL } })
    await send('daniel', 'And the rice cooker?', second.id)
    const { data } = (await call('get', '', 'amina')).body
    expect(data.items.map(({ id }) => id)).toEqual([second.id, chatId])
  })
})


describe('protection against spam', () => {
  it('stops after 20 messages in one minute', async () => {
    let response
    for (let index = 0; index < 21; index += 1) response = await send('daniel', `Message ${index}`)
    expect(response.status).toBe(429)
    expect((await send('amina', 'I can still write.')).status).toBe(201)
  })
})
