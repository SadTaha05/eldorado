// Production mode: the same server delivers the finished website.
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import express from 'express'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { website } from '../../src/middleware/website.js'

let folder
let app
beforeAll(async () => {
  folder = await fs.mkdtemp(path.join(os.tmpdir(), 'eldorado-website-'))
  await fs.mkdir(path.join(folder, 'assets'))
  await fs.writeFile(path.join(folder, 'index.html'), '<title>El Dorado</title>')
  await fs.writeFile(path.join(folder, 'assets', 'app-1a2b.js'), 'start()')
  app = express().use(website(folder))
})
afterAll(() => fs.rm(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }))

const open = (address, accept = 'text/html') => request(app).get(address).set('Accept', accept)

describe('website', () => {
  it.each(['/', '/items/5', '/admin/users?page=2'])('answers %s with the Vue app', async (address) => {
    const response = await open(address)
    expect(response.status).toBe(200)
    expect(response.text).toContain('El Dorado')
    expect(response.headers['cache-control']).toBe('no-cache')
  })

  it('lets browsers keep the built files for a year', async () => {
    const response = await open('/assets/app-1a2b.js', '*/*')
    expect(response.status).toBe(200)
    expect(response.headers['cache-control']).toContain('immutable')
  })

  it.each(['/api/nothing', '/uploads/none.jpg', '/assets/old-file.js'])('does not hide the missing address %s', async (address) => {
    expect((await open(address)).status).toBe(404)
  })

  it('does not send files from outside the folder', async () => {
    const response = await open('/..%2f..%2fetc%2fpasswd')
    expect(response.text).not.toContain('root:')
  })
})
