// Creates the database, all tables and the demo data.
// Run it with: npm run db:setup
// Careful: it deletes all data that is in the database and starts from the beginning.
// With --if-empty it only works on a database without users, so a hosting service can call it at every start.
import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import mysql from 'mysql2/promise'
import { env, BACKEND_ROOT } from '../src/config/env.js'
import { connectWithPatience } from '../src/utils/connectWithPatience.js'

const SQL_FOLDER = path.join(BACKEND_ROOT, '..', 'database')
const PHOTO_ENDINGS = ['.jpg', '.jpeg', '.png']

// Demo items start with a drawing, for example demo/desk-lamp.svg.
// If a real photo with the same name exists (demo/desk-lamp.jpg), the item shows the photo.
async function useRealPhotos(connection) {
  const files = await fs.readdir(path.join(env.uploadFolder, 'demo'))
  const photos = files.filter((file) => PHOTO_ENDINGS.includes(path.extname(file).toLowerCase()))

  let count = 0
  for (const photo of photos) {
    const drawing = `demo/${path.parse(photo).name}.svg`
    const [result] = await connection.query('UPDATE item_images SET file_path = ? WHERE file_path = ?', [
      `demo/${photo}`,
      drawing,
    ])
    count += result.affectedRows
  }
  return count
}

async function hasData(connection) {
  const [tables] = await connection.query("SHOW TABLES LIKE 'users'")
  if (tables.length === 0) return false
  const [[{ count }]] = await connection.query('SELECT COUNT(*) AS count FROM users')
  return count > 0
}

export async function setupDatabase({ quiet = false, withHistory = false, onlyIfEmpty = false } = {}) {
  const { host, port, user, password, name, allowPublicKeyRetrieval, ssl, patienceSeconds } = env.database
  const settings = {
    host,
    port,
    user,
    password,
    allowPublicKeyRetrieval,
    ssl,
    charset: 'utf8mb4',
    timezone: 'Z',
    multipleStatements: true, // each SQL file has many commands
  }
  const connection = await connectWithPatience(() => mysql.createConnection(settings), patienceSeconds)

  try {
    await connection.query("SET time_zone = '+00:00'")
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`)
    await connection.query(`USE \`${name}\``)

    if (onlyIfEmpty && (await hasData(connection))) {
      if (!quiet) console.log(`The database "${name}" already has data. Nothing was changed.`)
      return
    }

    const runFile = async (file) => {
      await connection.query(await fs.readFile(path.join(SQL_FOLDER, file), 'utf8'))
      if (!quiet) console.log(`Done: ${file}`)
    }

    await runFile('schema.sql')
    // All data or none: when something fails in the middle, the next start begins again
    await connection.beginTransaction()
    await runFile('data.sql')
    if (withHistory) await runFile('demo-history.sql')
    const photoCount = await useRealPhotos(connection)
    await connection.commit()
    if (!quiet && photoCount > 0) console.log(`Real photos used for ${photoCount} demo items.`)

    const [tables] = await connection.query('SHOW TABLES')
    if (!quiet) console.log(`The database "${name}" is ready with ${tables.length} tables.`)
  } finally {
    await connection.end()
  }
}

// This part runs only when the file is started directly, not when a test imports it.
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await setupDatabase({ withHistory: true, onlyIfEmpty: process.argv.includes('--if-empty') })
  } catch (error) {
    console.error(`The setup failed: ${error.message}`)
    if (error.code === 'ER_ACCESS_DENIED_ERROR') console.error('Check DB_USER and DB_PASSWORD in backend/.env.')
    if (error.code === 'ECONNREFUSED') console.error('MySQL does not answer. Is the MySQL service running?')
    process.exitCode = 1
  }
}
