// Runs before every test file: creates a fresh test database with the demo data.
// So no test file depends on what another file did.
import { setupDatabase } from '../scripts/db-setup.js'

await setupDatabase({ quiet: true })
