// Starts the server: first the database connection, then the HTTP port.
import { app } from './app.js'
import { env } from './config/env.js'
import { sequelize } from './config/database.js'
import { startJobs } from './jobs/index.js'

try {
  await sequelize.authenticate()
} catch (error) {
  console.error(`Cannot connect to MySQL: ${error.message}`)
  console.error('Check that MySQL runs, that backend/.env is correct, and that you ran "npm run db:setup".')
  process.exit(1)
}

app.listen(env.port, () => {
  console.log(`El Dorado API:  http://localhost:${env.port}/api/health`)
  console.log(`Swagger page:   http://localhost:${env.port}/api/docs`)
})

await startJobs()
