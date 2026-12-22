// Finds all files that end with .routes.js and connects them to /api.
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Router } from 'express'
import { loadFolder } from '../utils/loadFolder.js'

const folder = path.dirname(fileURLToPath(import.meta.url))
const modules = await loadFolder(folder, '.routes.js')

export const apiRouter = Router()

for (const { default: router } of modules) {
  apiRouter.use(router)
}
