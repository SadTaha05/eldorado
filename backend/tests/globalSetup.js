// Runs once after all tests: deletes the pictures that the tests uploaded.
import fs from 'node:fs/promises'
import path from 'node:path'
import { env } from '../src/config/env.js'

export async function teardown() {
  for (const folder of ['test-avatars', 'test-items']) {
    await fs.rm(path.join(env.uploadFolder, folder), { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  }
}
