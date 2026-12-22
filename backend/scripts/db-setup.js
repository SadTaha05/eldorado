// Creates the database, all tables and the demo data.
// Run it with: npm run db:setup
// Careful: it deletes all data that is in the database and starts from the beginning.
import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import mysql from 'mysql2/promise'
import { env, BACKEND_ROOT } from '../src/config/env.js'

const SQL_FOLDER = path.join(BACKEND_ROOT, '..', 'database')

export async function setupDatabase({ quiet = false } = {}) {
  const { host, port, user, password, name, allowPublicKeyRetrieval } = env.database
  const connection = await mysql.createConnection({
    host,
    port,
    user,
    password,
    allowPublicKeyRetrieval,
    charset: 'utf8mb4',
    timezone: 'Z',
    multipleStatements: true, // each SQL file has many commands
  })

  try {
    await connection.query("SET time_zone = '+00:00'")
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`)
    await connection.query(`USE \`${name}\``)

    for (const file of ['schema.sql', 'data.sql']) {
      await connection.query(await fs.readFile(path.join(SQL_FOLDER, file), 'utf8'))
      if (!quiet) console.log(`Done: ${file}`)
    }

    const [tables] = await connection.query('SHOW TABLES')
    if (!quiet) console.log(`The database "${name}" is ready with ${tables.length} tables.`)
  } finally {
    await connection.end()
  }
}

// This part runs only when the file is started directly, not when a test imports it.
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await setupDatabase()
  } catch (error) {
    console.error(`The setup failed: ${error.message}`)
    if (error.code === 'ER_ACCESS_DENIED_ERROR') console.error('Check DB_USER and DB_PASSWORD in backend/.env.')
    if (error.code === 'ECONNREFUSED') console.error('MySQL does not answer. Is the MySQL service running?')
    process.exitCode = 1
  }
}
