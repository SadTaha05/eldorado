// Shared helpers for all API tests.
import request from 'supertest'
import sharp from 'sharp'
import { app } from '../src/app.js'
import { db } from '../src/models/index.js'

export const api = () => request(app)

export const ACCOUNTS = {
  admin: { email: 'admin@eldorado.test', password: 'Admin123!' },
  amina: { email: 'amina@eldorado.test', password: 'Student123' },
  daniel: { email: 'daniel@eldorado.test', password: 'Student123' },
  pending: { email: 'mei@eldorado.test', password: 'Student123' },
}

// Returns the value for the Authorization header
export async function loginAs(name) {
  const response = await api().post('/api/auth/login').send(ACCOUNTS[name])
  if (response.status !== 200) throw new Error(`Login as ${name} failed: ${response.body.message}`)
  return `Bearer ${response.body.data.token}`
}

// Creates a small picture for upload tests. The colour makes each picture different.
export function makePicture({ width = 300, height = 200, format = 'jpeg', color = '#f2b705' } = {}) {
  return sharp({ create: { width, height, channels: 3, background: color } })
    .toFormat(format)
    .toBuffer()
}

// The newest notification of a user
export function lastNotification(userId) {
  return db.Notification.findOne({ where: { userId }, order: [['id', 'DESC']] })
}
