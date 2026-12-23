// Unit tests for the choice of pages that load in the background.
import { describe, it, expect, vi } from 'vitest'

vi.mock('@/api/http', () => ({ http: { get: vi.fn() } }))

import { pagesToLoad } from '../../src/router/loadAhead'

const later = () => Promise.resolve()
const routes = [
  { path: '/', meta: {}, components: { default: { name: 'already loaded' } } },
  { path: '/items', meta: {}, components: { default: later } },
  { path: '/login', meta: { requires: 'guest' }, components: { default: later } },
  { path: '/orders', meta: { requires: 'login' }, components: { default: later } },
  { path: '/sell', meta: { requires: 'approved' }, components: { default: later } },
  { path: '/admin', meta: { requires: 'admin' }, components: { default: later } },
]
const paths = (person) => pagesToLoad(routes, person).map(({ path }) => path)

describe('pagesToLoad', () => {
  it.each([
    ['a guest', { isLoggedIn: false, isAdmin: false }, ['/items', '/login']],
    ['a user', { isLoggedIn: true, isAdmin: false }, ['/items', '/orders', '/sell']],
    ['an admin', { isLoggedIn: true, isAdmin: true }, ['/items', '/orders', '/sell', '/admin']],
  ])('loads the right pages for %s', (_who, person, expected) => {
    expect(paths(person)).toEqual(expected)
  })
})
