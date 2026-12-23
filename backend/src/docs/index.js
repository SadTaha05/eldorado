// Builds the Swagger page. Each module describes its endpoints in a .docs.js file.
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadFolder } from '../utils/loadFolder.js'

const folder = path.dirname(fileURLToPath(import.meta.url))
const modules = await loadFolder(folder, '.docs.js')

// Two modules can describe different methods of the same address, for example GET and PUT.
function mergePaths(allPaths) {
  const merged = {}
  for (const [address, methods] of allPaths.flatMap(Object.entries)) {
    merged[address] = { ...merged[address], ...methods }
  }
  return merged
}

export const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'El Dorado API',
    version: '1.0.0',
    description:
      'REST API of the second-hand trading platform for international students. ' +
      'Every body has the form { code, message, data }. Log in, copy the token, and press "Authorize".',
  },
  servers: [{ url: '/api' }],
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
  },
  tags: modules.map((module) => module.tag),
  paths: mergePaths(modules.map((module) => module.paths)),
}
