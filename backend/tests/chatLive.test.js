// The chat over the live connection: messages, "read" and "is typing" arrive without asking.
import http from 'node:http'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { io as connectTo } from 'socket.io-client'
import { app } from '../src/app.js'
import { startLive, stopLive } from '../src/live/index.js'
import { api, loginAs } from './helpers.js'


const user = {}
let chatId


beforeAll(async () => {
  const server = http.createServer(app)
  await startLive(server)
  await new Promise((done) => server.listen(0, done))


  for (const name of ['amina', 'daniel']) {
    const header = await loginAs(name)
    const socket = connectTo(`http://localhost:${server.address().port}`, {
      auth: { token: header.replace('Bearer ', '') },
      transports: ['websocket'],
    })
    await new Promise((done) => socket.once('connect', done))
    user[name] = { header, socket }
  }
  const started = await api().post('/api/conversations').set('Authorization', user.daniel.header).send({ itemId: 1 })
  chatId = started.body.data.id
})
afterAll(async () => {
  Object.values(user).forEach(({ socket }) => socket.disconnect())
  await stopLive()
})


const once = (name, eventName) => new Promise((done) => user[name].socket.once(eventName, done))
const write = (name, content) =>
  api().post(`/api/conversations/${chatId}/messages`).set('Authorization', user[name].header).send({ content })


describe('live chat', () => {
  it('delivers a message in less than one second', async () => {
    const start = Date.now()
    const arrived = once('amina', 'message')
    await write('daniel', 'Hello from the library')
    expect(await arrived).toMatchObject({ conversationId: chatId, content: 'Hello from the library', senderName: 'Daniel' })
    expect(Date.now() - start).toBeLessThan(1000)
  })


  it('tells the sender that the message was read', async () => {
    const arrived = once('daniel', 'message.read')
    await api().put(`/api/conversations/${chatId}/read`).set('Authorization', user.amina.header)
    expect(await arrived).toEqual({ conversationId: chatId })
  })


  it('shows "is typing" only to the other person', async () => {
    let echo = false
    user.daniel.socket.once('typing', () => (echo = true))
    const arrived = once('amina', 'typing')
    user.daniel.socket.emit('typing', { conversationId: chatId })
    expect(await arrived).toEqual({ conversationId: chatId })
    expect(echo).toBe(false)
  })


  it('ignores signals for foreign conversations and nonsense', async () => {
    let received = false
    user.amina.socket.once('typing', () => (received = true))
    for (const data of [null, {}, { conversationId: 'x' }, { conversationId: -1 }, { conversationId: 99999 }]) {
      user.daniel.socket.emit('typing', data)
    }
    await new Promise((done) => setTimeout(done, 250))
    expect(received).toBe(false)
    expect(user.daniel.socket.connected).toBe(true) // the server is still fine
  })
})
