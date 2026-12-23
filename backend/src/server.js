// Starts the server: first the database connection, then the HTTP port and the live connection.
import http from 'node:http'
import { app } from './app.js'
import { env } from './config/env.js'
import { sequelize } from './config/database.js'
import { startJobs } from './jobs/index.js'
import { startLive, stopLive } from './live/index.js'

try {
  await sequelize.authenticate()
} catch (error) {
  console.error(`Cannot connect to MySQL: ${error.message}`)
  console.error('Check that MySQL runs, that backend/.env is correct, and that you ran "npm run db:setup".')
  process.exit(1)
}

const server = http.createServer(app)
await startLive(server)

server.listen(env.port, () => {
  if (env.isProduction) console.log(`El Dorado:      http://localhost:${env.port}`)
  console.log(`El Dorado API:  http://localhost:${env.port}/api/health`)
  console.log(`Swagger page:   http://localhost:${env.port}/api/docs`)
})

await startJobs()

// A hosting service stops the server with this signal. Running requests may finish first.
process.on('SIGTERM', async () => {
  setTimeout(() => process.exit(0), 3000).unref() // but not longer than three seconds
  await stopLive() // also closes the HTTP server
  await sequelize.close()
  process.exit(0)
})
