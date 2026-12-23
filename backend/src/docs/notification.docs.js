import { describe } from './helpers.js' 

 

const name = 'Notifications' 

export const tag = { name, description: 'Messages from the system to the user' } 

 

export const paths = { 

  '/notifications': { 

    get: describe({ 

      tag: name, 

      summary: 'Own notifications and the number of unread ones', 

      login: true, 

      query: { page: 'integer', pageSize: 'integer' }, 

      codes: [200, 400, 401], 

    }), 

  }, 

  '/notifications/read-all': { 

    put: describe({ tag: name, summary: 'Mark all as read', login: true, codes: [204, 401] }), 

  }, 

  '/notifications/{id}/read': { 

    put: describe({ 

      tag: name, 

      summary: 'Mark one as read', 

      login: true, 

      params: ['id'], 

      codes: [200, 401, 403, 404], 

    }), 

  }, 

  '/notifications/{id}': { 

    delete: describe({ 

      tag: name, 

      summary: 'Delete one notification', 

      login: true, 

      params: ['id'], 

      codes: [204, 401, 403, 404], 

    }), 

  }, 

} 
