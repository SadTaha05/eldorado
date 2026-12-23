// API tests for categories and meet-up points.
import { describe, it, expect, beforeAll } from 'vitest'
import { api, loginAs } from './helpers.js'

let admin
let user

beforeAll(async () => {
  admin = await loginAs('admin')
  user = await loginAs('amina')
})

const send = (method, path, token, body) => {
  const request = api()[method](`/api${path}`)
  if (token) request.set('Authorization', token)
  return request.send(body)
}

describe.each([
  ['categories', '/categories', '/admin/categories', { name: 'Garden', sortOrder: 20, isActive: true }],
  ['meet-up points', '/meetup-points', '/admin/meetup-points', { name: 'Post office', description: null, isActive: true }],
])('%s', (label, publicPath, adminPath, newObject) => {
  it('shows the list to visitors', async () => {
    const response = await send('get', publicPath)
    expect(response.status).toBe(200)
    expect(response.body.data.length).toBeGreaterThan(3)
  })

  it('lets only admins create', async () => {
    expect((await send('post', adminPath, null, newObject)).status).toBe(401)
    expect((await send('post', adminPath, user, newObject)).status).toBe(403)
  })

  it('runs the full loop: create, view, edit, hide, delete', async () => {
    const created = await send('post', adminPath, admin, newObject)
    expect(created.status).toBe(201)
    const { id } = created.body.data

    const edited = await send('put', `${adminPath}/${id}`, admin, { ...newObject, name: 'New name', isActive: false })
    expect(edited.status).toBe(200)
    expect(edited.body.data.name).toBe('New name')

    const forVisitors = await send('get', publicPath)
    expect(forVisitors.body.data.some((entry) => entry.id === id)).toBe(false)
    const forAdmins = await send('get', publicPath, admin)
    expect(forAdmins.body.data.some((entry) => entry.id === id)).toBe(true)

    expect((await send('delete', `${adminPath}/${id}`, admin)).status).toBe(204)
    expect((await send('delete', `${adminPath}/${id}`, admin)).status).toBe(404)
  })

  it('refuses a name that already exists', async () => {
    const list = await send('get', publicPath)
    const response = await send('post', adminPath, admin, { ...newObject, name: list.body.data[0].name })
    expect(response.status).toBe(409)
    expect(response.body.data.fields).toHaveProperty('name')
  })

  it('refuses to delete an entry that items still use', async () => {
    expect((await send('delete', `${adminPath}/1`, admin)).status).toBe(409)
  })

  it('refuses a name that is not in English letters', async () => {
    const response = await send('post', adminPath, admin, { ...newObject, name: '图书馆' })
    expect(response.status).toBe(400)
    expect(response.body.data.fields.name).toBe('Please write in English.')
  })
})
