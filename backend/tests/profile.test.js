// API tests for public profiles, the own profile, the picture and closing an account.
import fs from 'node:fs'
import path from 'node:path'
import fsPromises from 'node:fs/promises'
import { describe, it, expect, beforeAll, vi } from 'vitest'
import sharp from 'sharp'
import { api, loginAs, makePicture } from './helpers.js'
import { db, sequelize } from '../src/models/index.js'
import { env } from '../src/config/env.js'
import { run as deleteUnusedPictures } from '../src/jobs/unusedPictures.job.js'

const AMINA = 2
const DANIEL = 3
let amina

const diskPath = (url) => path.join(env.uploadFolder, url.replace('/uploads/', ''))
const sendAvatar = (buffer, name = 'me.jpg', type = 'image/jpeg') =>
  api().put('/api/users/me/avatar').set('Authorization', amina).attach('avatar', buffer, { filename: name, contentType: type })

beforeAll(async () => {
  amina = await loginAs('amina')
})

describe('public profile', () => {
  it('shows rating and trades, but no private data', async () => {
    const response = await api().get(`/api/users/${AMINA}`)
    expect(response.status).toBe(200)
    expect(response.body.data).toMatchObject({ name: 'Amina', averageRating: 5, completedTrades: 1, itemsOnSale: 5, isOwn: false })
    expect(JSON.stringify(response.body)).not.toMatch(/eldorado\.test|2099000|"KE"|"email"|"studentId"|"homeCountry"/)
  })

  it('exists only for approved users', async () => {
    expect((await api().get('/api/users/8')).status).toBe(404) // waiting for approval
    expect((await api().get('/api/users/1')).status).toBe(404) // admin
    expect((await api().get('/api/users/9999')).status).toBe(404)
    const admin = await loginAs('admin')
    expect((await api().get('/api/users/8').set('Authorization', admin)).status).toBe(200)
  })
})

describe('own profile', () => {
  const save = (body) => api().put('/api/users/me').set('Authorization', amina).send(body)

  it('changes name and text, and an empty text is allowed', async () => {
    const response = await save({ name: 'Amina K.', bio: 'I sell my lamp.' })
    expect(response.status).toBe(200)
    expect(response.body.data).toMatchObject({ name: 'Amina K.', bio: 'I sell my lamp.' })
    expect((await save({ name: 'Amina', bio: '' })).body.data.bio).toBeNull()
  })

  it('refuses short names and text that is not English', async () => {
    const response = await save({ name: 'A', bio: '你好' })
    expect(response.status).toBe(400)
    expect(response.body.data.fields).toMatchObject({ bio: 'Please write in English.' })
    expect(response.body.data.fields).toHaveProperty('name')
  })

  it('ignores fields that only admins may change', async () => {
    await save({ name: 'Amina', bio: '', role: 'admin', status: 'ACTIVE', studentId: '1' })
    expect(await db.User.findByPk(AMINA)).toMatchObject({ role: 'user', studentId: '209900000001' })
  })
})

// The clean-up takes new files too. One minute more, because some disks save the time of a file up to 2 seconds late.
const ANY_AGE = { minimumAge: -60_000 }

describe('picture', () => {
  it('cuts the picture to a square and removes the GPS position', async () => {
    const photo = await sharp(await makePicture({ width: 900, height: 600 }))
      .withExif({ IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '32/1 12/1 0/1' } })
      .toBuffer()
    expect((await sharp(photo).metadata()).exif).toBeDefined()

    const response = await sendAvatar(photo)
    expect(response.status).toBe(200)
    // Read the file first. With the file name, sharp would keep the file open, and Windows could not delete it.
    const saved = await sharp(fs.readFileSync(diskPath(response.body.data.avatarUrl))).metadata()
    expect(saved).toMatchObject({ width: 320, height: 320, format: 'webp' })
    expect(saved.exif).toBeUndefined()
  })

  it('deletes the old picture from the disk', async () => {
    const first = diskPath((await sendAvatar(await makePicture())).body.data.avatarUrl)
    expect(fs.existsSync(first)).toBe(true)
    await sendAvatar(await makePicture({ format: 'png' }), 'me.png', 'image/png')
    expect(fs.existsSync(first)).toBe(false)
    expect((await api().delete('/api/users/me/avatar').set('Authorization', amina)).status).toBe(204)
    expect((await db.User.findByPk(AMINA)).avatarPath).toBeNull()
  })

  it('refuses wrong, fake, damaged and large files', async () => {
    expect((await sendAvatar(Buffer.from('%PDF-1.7'), 'cv.pdf', 'application/pdf')).status).toBe(415)
    // A text file that says it is a picture
    const fake = await sendAvatar(Buffer.from('<script>alert(1)</script>'), 'photo.jpg')
    expect(fake.status).toBe(415)
    expect(fake.body.message).toContain('photo.jpg')
    // A real JPEG that ends in the middle
    const damaged = (await makePicture({ width: 800, height: 800 })).subarray(0, 700)
    expect((await sendAvatar(damaged)).status).toBe(415)
    expect((await sendAvatar(Buffer.alloc(2 * 1024 * 1024 + 1), 'big.jpg')).status).toBe(413)
    expect((await api().put('/api/users/me/avatar').set('Authorization', amina)).status).toBe(400)
  })

  it('cleans up files that nobody uses, but keeps the others', async () => {
    const used = diskPath((await sendAvatar(await makePicture())).body.data.avatarUrl)
    const unused = path.join(path.dirname(used), 'old.webp')
    fs.copyFileSync(used, unused)

    // Another program has the file open: nobody gets an error, and the next run deletes it
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const locked = vi.spyOn(fsPromises, 'rm').mockRejectedValue(new Error('EBUSY: resource busy or locked'))
    expect((await sendAvatar(await makePicture())).status).toBe(200)
    expect(await deleteUnusedPictures(ANY_AGE)).toBeNull()
    expect(fs.existsSync(unused)).toBe(true)
    expect(warning).toHaveBeenCalled()
    locked.mockRestore()
    warning.mockRestore()

    const current = diskPath((await sendAvatar(await makePicture())).body.data.avatarUrl)
    await deleteUnusedPictures(ANY_AGE)
    expect(fs.existsSync(current)).toBe(true)
    expect(fs.existsSync(used)).toBe(false)
    expect(fs.existsSync(unused)).toBe(false)
  })
})

describe('closing an account', () => {
  const close = (token, password) => api().post('/api/users/me/close').set('Authorization', token).send({ password })

  it('needs the password and no open order', async () => {
    const daniel = await loginAs('daniel')
    expect((await close(daniel, 'wrong')).status).toBe(400)

    await sequelize.query(
      `INSERT INTO orders (id, item_id, buyer_id, meetup_point_id, offer_price, meet_at)
       VALUES (900, 2, ${DANIEL}, 1, 200, NOW() + INTERVAL 1 DAY)`,
    )
    expect((await close(daniel, 'Student123')).status).toBe(409)
    await sequelize.query('DELETE FROM orders WHERE id = 900')
  })

  it('replaces the personal data and hides the items', async () => {
    const daniel = await loginAs('daniel')
    expect((await close(daniel, 'Student123')).status).toBe(204)

    const row = await db.User.findByPk(DANIEL)
    expect(row).toMatchObject({ status: 'CLOSED', name: 'Former student', bio: null })
    expect(row.email).not.toContain('daniel')
    expect(await db.Item.count({ where: { sellerId: DANIEL, status: 'ON_SALE' } })).toBe(0)
    expect((await api().get('/api/users/me').set('Authorization', daniel)).status).toBe(401)
    expect((await api().get(`/api/users/${DANIEL}`)).status).toBe(404)
    // The review that Daniel wrote still counts for Amina
    expect((await api().get(`/api/users/${AMINA}`)).body.data.averageRating).toBe(5)
  })

  it('is not possible for admins', async () => {
    expect((await close(await loginAs('admin'), 'Admin123!')).status).toBe(409)
  })
})
