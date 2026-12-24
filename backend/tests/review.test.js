// Reviews. Order 1: Daniel (3) bought a dictionary from Amina (2). Both already wrote a review.
import { beforeAll, describe, expect, it } from 'vitest'
import { db } from '../src/models/index.js'
import { api, lastNotification, loginAs } from './helpers.js'

const AMINA = 2
const DANIEL = 3
const OMAR = 7
const DAY = 24 * 3600 * 1000

const token = {}
beforeAll(async () => {
  for (const name of ['admin', 'amina', 'daniel', 'pending']) token[name] = await loginAs(name)
})

const call = (method, path, name) => {
  const request = api()[method](`/api${path}`)
  return name ? request.set('Authorization', token[name]) : request
}

// Creates a complete trade: Daniel buys item 1 from Amina
async function makeTrade({ daysAgo = 0, status = 'COMPLETED', buyerId = DANIEL } = {}) {
  const time = new Date(Date.now() - daysAgo * DAY)
  const order = await db.Order.create({ itemId: 1, buyerId, meetupPointId: 1, offerPrice: 30, meetAt: time, status })
  if (status === 'COMPLETED') await db.OrderStatusLog.create({ orderId: order.id, status, changedBy: buyerId, createdAt: time })
  return order.id
}

const write = (orderId, name, body = { rating: 5, comment: 'Friendly and on time.' }) =>
  call('post', `/orders/${orderId}/reviews`, name).send(body)

describe('POST /api/orders/:id/reviews', () => {
  it('lets both sides review a complete trade, and tells the other side', async () => {
    const orderId = await makeTrade()

    const first = await write(orderId, 'daniel', { rating: 4, comment: 'Good lamp.' })
    expect(first.status).toBe(201)
    expect(first.body.data).toMatchObject({ rating: 4, comment: 'Good lamp.', isOwn: true, canEdit: true })
    const message = await lastNotification(AMINA)
    expect(message.type).toBe('REVIEW')
    expect(message.content).toBe('Daniel gave you 4 stars for the trade of "Desk lamp with adjustable arm".')

    expect((await write(orderId, 'amina', { rating: 1 })).status).toBe(201)
    expect((await lastNotification(DANIEL)).content).toContain('gave you 1 star for')
  })

  it('refuses a second review of the same person', async () => {
    const response = await write(1, 'daniel')
    expect(response.status).toBe(409)
    expect(response.body.code).toBe(40971)
  })

  it('is closed for people who did not take part, also for admins', async () => {
    const orderId = await makeTrade({ buyerId: OMAR })
    expect((await write(orderId, 'daniel')).status).toBe(403)
    expect((await write(orderId, 'admin')).status).toBe(403)
  })

  it.each(['PENDING', 'ACCEPTED', 'HANDED_OVER', 'CANCELLED', 'DISPUTED'])('waits while the order is %s', async (status) => {
    const response = await write(await makeTrade({ status }), 'daniel')
    expect(response.status).toBe(409)
    expect(response.body.code).toBe(40970)
  })

  it.each([
    [13.9, 201],
    [14.1, 409],
  ])('answers %d days after the trade with %i', async (daysAgo, status) => {
    expect((await write(await makeTrade({ daysAgo }), 'daniel')).status).toBe(status)
  })

  // Equivalence classes and boundary values of the input
  it.each([
    [{ rating: 0 }, 'rating'],
    [{ rating: 6 }, 'rating'],
    [{ rating: 3.5 }, 'rating'],
    [{ rating: '5' }, 'rating'],
    [{ comment: 'No stars' }, 'rating'],
    [{ rating: 5, comment: 'x'.repeat(501) }, 'comment'],
    [{ rating: 5, comment: '很好' }, 'comment'],
  ])('refuses %j', async (body, field) => {
    const response = await write(await makeTrade(), 'daniel', body)
    expect(response.status).toBe(400)
    expect(response.body.data.fields).toHaveProperty(field)
  })

  it('accepts a review without a comment, and a comment with 500 characters', async () => {
    const empty = await write(await makeTrade(), 'daniel', { rating: 1, comment: '  ' })
    expect(empty.body.data.comment).toBeNull()
    expect((await write(await makeTrade(), 'daniel', { rating: 5, comment: 'x'.repeat(500) })).status).toBe(201)
  })

  it('needs a login and an existing order', async () => {
    expect((await write(1)).status).toBe(401)
    expect((await write(99999, 'daniel')).status).toBe(404)
    expect((await write('abc', 'daniel')).status).toBe(400)
  })
})

describe('GET /api/orders/:id/reviews', () => {
  it('says if and until when I can review', async () => {
    const orderId = await makeTrade()
    const before = (await call('get', `/orders/${orderId}/reviews`, 'daniel')).body.data
    expect(before.canReview).toBe(true)
    expect(new Date(before.reviewUntil).getTime()).toBeGreaterThan(Date.now() + 13 * DAY)

    await write(orderId, 'daniel')
    const after = (await call('get', `/orders/${orderId}/reviews`, 'daniel')).body.data
    expect(after.canReview).toBe(false)
    expect(after.reviews).toHaveLength(1)
    expect((await call('get', `/orders/${orderId}/reviews`, 'amina')).body.data.canReview).toBe(true)
  })

  it('is closed for other users, open for admins', async () => {
    const orderId = await makeTrade({ buyerId: OMAR })
    expect((await call('get', `/orders/${orderId}/reviews`, 'daniel')).status).toBe(403)
    const admin = await call('get', `/orders/${orderId}/reviews`, 'admin')
    expect(admin.status).toBe(200)
    expect(admin.body.data.canReview).toBe(false)
  })
})

describe('PUT and DELETE /api/reviews/:id', () => {
  const makeReview = async (values = {}) => {
    const orderId = await makeTrade()
    return db.Review.create({ orderId, reviewerId: DANIEL, rating: 5, comment: 'Good', ...values })
  }

  it('lets the author change the review', async () => {
    const { id } = await makeReview()
    const response = await call('put', `/reviews/${id}`, 'daniel').send({ rating: 3, comment: 'The lamp stopped working.' })
    expect(response.status).toBe(200)
    expect(response.body.data).toMatchObject({ rating: 3, comment: 'The lamp stopped working.' })
  })

  it('is too late for a change after 7 days, but not for deleting', async () => {
    const { id } = await makeReview({ createdAt: new Date(Date.now() - 7.1 * DAY) })
    const change = await call('put', `/reviews/${id}`, 'daniel').send({ rating: 1 })
    expect(change.status).toBe(409)
    expect(change.body.code).toBe(40974)
    expect((await call('delete', `/reviews/${id}`, 'daniel')).status).toBe(204)
    expect(await db.Review.findByPk(id)).toBeNull()
  })

  it('is closed for everybody except the author', async () => {
    const { id } = await makeReview()
    expect((await call('put', `/reviews/${id}`, 'amina').send({ rating: 1 })).status).toBe(403)
    expect((await call('delete', `/reviews/${id}`, 'amina')).status).toBe(403)
    expect((await call('delete', `/reviews/${id}`)).status).toBe(401)
    expect((await call('delete', '/reviews/99999', 'daniel')).status).toBe(404)
  })
})

describe('GET /api/users/:id/reviews', () => {
  it('shows reviews about the user, not reviews by the user', async () => {
    await db.Review.destroy({ where: {} })
    await db.Review.bulkCreate([
      { orderId: 1, reviewerId: DANIEL, rating: 5 },
      { orderId: 1, reviewerId: AMINA, rating: 2 },
      { orderId: 2, reviewerId: DANIEL, rating: 1 }, // about Bilal
    ])
    const { data } = (await call('get', `/users/${AMINA}/reviews`)).body
    expect(data.total).toBe(1)
    expect(data.items[0]).toMatchObject({ rating: 5, role: 'seller', itemTitle: 'English dictionary', isOwn: false })
    expect(data.summary).toMatchObject({ count: 1, average: 5 })
  })

  it('has pages, the newest review first', async () => {
    for (const rating of [3, 4]) await db.Review.create({ orderId: await makeTrade(), reviewerId: DANIEL, rating })
    const { data } = (await call('get', `/users/${AMINA}/reviews?pageSize=2`)).body
    expect(data.total).toBe(3)
    expect(data.items.map(({ rating }) => rating)).toEqual([4, 3])
    expect(data.summary.average).toBe(4)
  })

  it('answers 404 for an unknown user and for a profile that is not public', async () => {
    expect((await call('get', '/users/99999/reviews')).status).toBe(404)
    await db.User.update({ status: 'BLOCKED' }, { where: { id: OMAR } })
    expect((await call('get', `/users/${OMAR}/reviews`)).status).toBe(404)
    expect((await call('get', `/users/${OMAR}/reviews`, 'admin')).status).toBe(200)
    await db.User.update({ status: 'ACTIVE' }, { where: { id: OMAR } })
  })
})

describe('PUT /api/admin/reviews/:id', () => {
  const hide = (id, body = { isHidden: true, reason: 'The comment is an insult' }, name = 'admin') =>
    call('put', `/admin/reviews/${id}`, name).send(body)

  it('hides a review: it disappears and does not count, and everything is recorded', async () => {
    const review = await db.Review.findOne({ where: { rating: 3, reviewerId: DANIEL } })
    expect((await hide(review.id)).status).toBe(200)

    const visitor = (await call('get', `/users/${AMINA}/reviews`)).body.data
    expect(visitor.items.map(({ id }) => id)).not.toContain(review.id)
    expect(visitor.summary.average).toBe(4.5)
    const profile = (await call('get', `/users/${AMINA}`)).body.data
    expect(profile.averageRating).toBe(4.5) // the profile uses the same rule

    const admin = (await call('get', `/users/${AMINA}/reviews`, 'admin')).body.data
    expect(admin.items.find(({ id }) => id === review.id).isHidden).toBe(true)

    const record = await db.AdminAction.findOne({ order: [['id', 'DESC']] })
    expect(record).toMatchObject({ action: 'HIDE_REVIEW', targetUserId: DANIEL, reason: 'The comment is an insult' })
    expect((await lastNotification(DANIEL)).content).toContain('An admin hid your review')
  })

  it('refuses the same decision twice', async () => {
    const review = await db.Review.findOne({ where: { isHidden: true } })
    expect((await hide(review.id)).status).toBe(409)
  })

  // Otherwise the author deletes the hidden review and publishes the same text again
  it('does not let the author change or delete a hidden review', async () => {
    const review = await db.Review.findOne({ where: { isHidden: true } })
    expect((await call('put', `/reviews/${review.id}`, 'daniel').send({ rating: 5 })).body.code).toBe(40973)
    expect((await call('delete', `/reviews/${review.id}`, 'daniel')).body.code).toBe(40973)
    expect(await db.Review.count({ where: { id: review.id } })).toBe(1)
  })

  it('shows it again', async () => {
    const review = await db.Review.findOne({ where: { isHidden: true } })
    const response = await hide(review.id, { isHidden: false, reason: 'We read it again' })
    expect(response.status).toBe(200)
    expect(response.body.data.isHidden).toBe(false)
  })

  it('needs a reason, and an admin', async () => {
    const review = await db.Review.findOne()
    expect((await hide(review.id, { isHidden: true })).status).toBe(400)
    expect((await hide(review.id, undefined, 'daniel')).status).toBe(403)
    expect((await hide(99999)).status).toBe(404)
  })
})
