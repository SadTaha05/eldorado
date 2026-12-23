// The live connection: a real server, real browsers' code (socket.io-client), real messages.
import http from 'node:http'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { io as connectTo } from 'socket.io-client'
import { app } from '../src/app.js'
import { db, sequelize } from '../src/models/index.js'
import { startLive, stopLive } from '../src/live/index.js'
import { notify } from '../src/services/notify.service.js'
import { api, loginAs } from './helpers.js'

const AMINA = 2
const DANIEL = 3
let address
let open = []

beforeAll(async () => {
  const server = http.createServer(app)
  await startLive(server)
  await new Promise((done) => server.listen(0, done))
  address = `http://localhost:${server.address().port}`
})
afterEach(() => {
  open.forEach((socket) => socket.disconnect())
  open = []
})
afterAll(stopLive)

const once = (socket, eventName) => new Promise((done) => socket.once(eventName, done))

function connect(token) {
  const socket = connectTo(address, { auth: { token }, transports: ['websocket'], reconnection: false })
  open.push(socket)
  return socket
}

async function connectAs(name) {
  const header = await loginAs(name)
  const socket = connect(header.replace('Bearer ', ''))
  await once(socket, 'connect')
  return { socket, header }
}

// Collects everything that arrives in a short time
async function collect(socket, eventName, action, time = 300) {
  const received = []
  socket.on(eventName, (data) => received.push(data))
  await action()
  await new Promise((done) => setTimeout(done, time))
  return received
}

describe('Live connection: login', () => {
  it('refuses a connection without a token', async () => {
    const error = await once(connect(undefined), 'connect_error')
    expect(error.message).toBe('Please log in.')
  })

  it('refuses a wrong token', async () => {
    const error = await once(connect('not.a.token'), 'connect_error')
    expect(error.message).toBe('Please log in.')
  })

  it('refuses a token that ended with a logout', async () => {
    const header = await loginAs('daniel')
    await api().post('/api/auth/logout').set('Authorization', header)
    const error = await once(connect(header.replace('Bearer ', '')), 'connect_error')
    expect(error.message).toBe('Please log in.')
  })

  it('ends the connection when the user logs out', async () => {
    const { socket, header } = await connectAs('daniel')
    const ended = once(socket, 'disconnect')
    await api().post('/api/auth/logout').set('Authorization', header)
    expect(await ended).toBe('io server disconnect')
  })

  it('ends the connection when an admin blocks the user', async () => {
    const { socket } = await connectAs('pending')
    const ended = once(socket, 'disconnect')
    const admin = await loginAs('admin')
    const user = await db.User.findOne({ where: { email: 'mei@eldorado.test' } })
    await api().put(`/api/admin/users/${user.id}`).set('Authorization', admin).send({ status: 'ACTIVE' })
    await api()
      .put(`/api/admin/users/${user.id}`)
      .set('Authorization', admin)
      .send({ status: 'BLOCKED', reason: 'Test of the live connection' })
    expect(await ended).toBe('io server disconnect')
  })
})

describe('Live connection: notifications', () => {
  it('shows a new order request to the seller within one second', async () => {
    const { socket } = await connectAs('amina')
    const daniel = await loginAs('daniel')
    const start = Date.now()
    const arrived = once(socket, 'notification')

    const response = await api()
      .post('/api/orders')
      .set('Authorization', daniel)
      .send({ itemId: 1, offerPrice: 40, meetupPointId: 1, meetAt: new Date(Date.now() + 48 * 3600 * 1000).toISOString() })
    expect(response.status).toBe(201)

    const message = await arrived
    expect(Date.now() - start).toBeLessThan(1000)
    expect(message.type).toBe('ORDER')
    expect(message.linkPath).toBe(`/orders/${response.body.data.id}`)
    expect(message.content).toContain('Daniel')
  })

  it('reaches all open tabs of the user, but nobody else', async () => {
    const first = await connectAs('amina')
    const second = await connectAs('amina')
    const stranger = await connectAs('daniel')

    const arrived = Promise.all([once(first.socket, 'notification'), once(second.socket, 'notification')])
    const wrong = await collect(stranger.socket, 'notification', async () => {
      await notify({ userId: AMINA, type: 'ACCOUNT', content: 'Only for Amina' })
      await arrived
    })
    expect(wrong).toEqual([])
  })

  it('sends nothing when the database takes the change back', async () => {
    const { socket } = await connectAs('daniel')
    const received = await collect(socket, 'notification', () =>
      sequelize
        .transaction(async (transaction) => {
          await notify({ userId: DANIEL, type: 'ACCOUNT', content: 'Never saved' }, transaction)
          throw new Error('stop')
        })
        .catch(() => {}),
    )
    expect(received).toEqual([])
  })
})
