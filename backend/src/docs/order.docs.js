import { describe } from './helpers.js' 

 

const name = 'Orders' 

export const tag = { name, description: 'Request to buy, and every step until the trade is complete' } 

 

const example = { offerPrice: 35, meetupPointId: 1, meetAt: '2026-12-24T18:00:00+08:00', note: 'Is the bulb included?' } 

const paging = { status: 'string', page: 'integer', pageSize: 'integer' } 

 

const step = (summary, body) => ({ 

  post: describe({ 

    tag: name, 

    summary, 

    login: true, 

    params: ['id'], 

    body, 

    codes: [200, 400, 401, 403, 404, 409], 

  }), 

}) 

 

export const paths = { 

  '/orders': { 

    post: describe({ 

      tag: name, 

      summary: 'Send a request to buy an item', 

      login: true, 

      body: { itemId: 2, ...example }, 

      codes: [201, 400, 401, 403, 404, 409], 

    }), 

    get: describe({ 

      tag: name, 

      summary: 'Own orders. side: buying or selling', 

      login: true, 

      query: { side: 'string', ...paging }, 

      codes: [200, 400, 401, 403], 

    }), 

  }, 

  '/orders/{id}': { 

    get: describe({ 

      tag: name, 

      summary: 'One order with its timeline and the steps that are possible now', 

      login: true, 

      params: ['id'], 

      codes: [200, 401, 403, 404], 

    }), 

    put: describe({ 

      tag: name, 

      summary: 'The buyer changes a PENDING request', 

      login: true, 

      params: ['id'], 

      body: example, 

      codes: [200, 400, 401, 403, 404, 409], 

    }), 

  }, 

  '/orders/{id}/accept': step('The seller accepts. The item is reserved, all other requests are rejected.'), 

  '/orders/{id}/reject': step('The seller rejects a request'), 

  '/orders/{id}/cancel': step('Cancel. After the seller accepted, a reason is needed.', { note: 'I found another lamp' }), 

  '/orders/{id}/handover': step('The seller has handed over the item'), 

  '/orders/{id}/confirm': step('The buyer confirms. The trade is complete, the item is sold.'), 

  '/orders/{id}/dispute': step('The buyer reports a problem. An admin decides.', { note: 'The lamp does not work' }), 

  '/admin/orders': { 

    get: describe({ tag: name, summary: 'Admin: list all orders', login: true, query: paging, codes: [200, 400, 401, 403] }), 

  }, 

  '/admin/orders/{id}/resolve': { 

    post: describe({ 

      tag: name, 

      summary: 'Admin: decide a dispute. COMPLETED = the seller is right, CANCELLED = the buyer is right.', 

      login: true, 

      params: ['id'], 

      body: { result: 'CANCELLED', note: 'The lamp is broken' }, 

      codes: [200, 400, 401, 403, 404, 409], 

    }), 

  }, 

}