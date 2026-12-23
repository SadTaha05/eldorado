// Reads the settings from the file backend/.env and checks them once at start.
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'

const currentFolder = path.dirname(fileURLToPath(import.meta.url))
export const BACKEND_ROOT = path.resolve(currentFolder, '../..')

dotenv.config({ path: path.join(BACKEND_ROOT, '.env'), quiet: true })

const isTest = process.env.NODE_ENV === 'test'
const isProduction = process.env.NODE_ENV === 'production'

function required(name) {
  const value = process.env[name]
  if (!value) {
    throw new Error(`The setting ${name} is missing. Copy backend/.env.example to backend/.env and fill it in.`)
  }
  return value
}

const databaseName = process.env.DB_NAME || 'eldorado'
const databaseHost = process.env.DB_HOST || '127.0.0.1'

export const env = {
  isTest,
  isProduction,
  port: Number(process.env.PORT) || 3000,
  database: {
    host: databaseHost,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD ?? '',
    // Tests use their own database, so they never touch the normal data.
    name: isTest ? `${databaseName}_test` : databaseName,
    // MySQL 8.4 sends a public key at login. Without TLS this is only safe on the own computer
    // or in the private network of Docker.
    allowPublicKeyRetrieval:
      ['127.0.0.1', 'localhost'].includes(databaseHost) || process.env.DB_PRIVATE_NETWORK === 'true',
    // A database in the cloud needs an encrypted connection. Some services have their own certificate.
    ssl: process.env.DB_TLS === 'true' ? { ca: process.env.DB_CA || undefined } : undefined,
    // How long the server waits for a database that starts or wakes up. On the own computer it tells the error at once.
    patienceSeconds: Number(process.env.DB_WAIT_SECONDS ?? (isProduction ? 45 : 0)),
  },
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '2h',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  uploadFolder: path.join(BACKEND_ROOT, 'uploads'),
  // In production this server also delivers the finished frontend (npm run build)
  websiteFolder: path.join(BACKEND_ROOT, '..', 'frontend', 'dist'),
  // Pictures of the tests go to test-avatars and test-items. The tests delete them at the end.
  uploadPrefix: isTest ? 'test-' : '',
}
