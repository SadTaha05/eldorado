// Deletes uploaded files that no user and no item uses any more,
// for example after "npm run db:setup" or when the server stopped during an upload.
import fs from 'node:fs/promises'
import path from 'node:path'
import { QueryTypes } from 'sequelize'
import { env } from '../config/env.js'
import { sequelize } from '../models/index.js'
import { removeFile } from '../utils/removeFile.js'

const FOLDERS = ['avatars', 'items']
const DAY = 24 * 60 * 60 * 1000

export const name = 'unused pictures'
export const everyMinutes = 12 * 60

export async function run({ minimumAge = DAY } = {}) {
  const rows = await sequelize.query(
    'SELECT file_path AS filePath FROM item_images UNION SELECT avatar_path FROM users WHERE avatar_path IS NOT NULL',
    { type: QueryTypes.SELECT },
  )
  const used = new Set(rows.map((row) => row.filePath))

  let count = 0
  for (const folder of FOLDERS.map((folderName) => `${env.uploadPrefix}${folderName}`)) {
    const files = await fs.readdir(path.join(env.uploadFolder, folder)).catch(() => [])
    for (const file of files) {
      const fullPath = path.join(env.uploadFolder, folder, file)
      const { mtimeMs } = await fs.stat(fullPath)
      // A new file may belong to an upload that is still running
      if (used.has(`${folder}/${file}`) || Date.now() - mtimeMs < minimumAge) continue
      if (await removeFile(fullPath)) count += 1
    }
  }
  return count > 0 ? `${count} files deleted` : null
}
