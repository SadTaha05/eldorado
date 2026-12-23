// Finds all files that end with .model.js, creates the models and links them.
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { sequelize } from '../config/database.js'
import { loadFolder } from '../utils/loadFolder.js'

const folder = path.dirname(fileURLToPath(import.meta.url))
const modules = await loadFolder(folder, '.model.js')

export const db = {}

for (const { defineModel } of modules) {
  const model = defineModel(sequelize)
  db[model.name] = model
}

// Links such as "an item belongs to a category" need all models, so they come last.
for (const { linkModel } of modules) {
  linkModel?.(db)
}

export { sequelize }
