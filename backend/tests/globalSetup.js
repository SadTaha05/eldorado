// Runs once before all tests: creates a fresh test database with the demo data.
import { setupDatabase } from '../scripts/db-setup.js'

export async function setup() {
  await setupDatabase({ quiet: true })
}
