// Shared helpers for all API tests.
import request from 'supertest'
import { app } from '../src/app.js'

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
