// Deletes a file. Returns true if the file is gone, and false if it is locked.
//
// Windows does not delete a file that another program has open, for example a virus scanner.
// Usually the file is free again a moment later, so we try three times. If it is still locked,
// the user must not get an error: the file stays, and the job "unused pictures" deletes it later.
import fs from 'node:fs/promises'
import { setTimeout as wait } from 'node:timers/promises'

const ATTEMPTS = 3
const PAUSE = 100 // milliseconds

export async function removeFile(fullPath) {
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      await fs.rm(fullPath, { force: true })
      return true
    } catch (error) {
      if (attempt === ATTEMPTS) console.warn(`This file could not be deleted now: ${error.message}`)
      else await wait(PAUSE)
    }
  }
  return false
}
