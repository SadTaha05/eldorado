// Starts work that repeats in the background. It finds all files that end with .job.js.
// A job exports: name (text), everyMinutes (number), run (function)
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadFolder } from '../utils/loadFolder.js'

const folder = path.dirname(fileURLToPath(import.meta.url))

export async function startJobs() {
  const jobs = await loadFolder(folder, '.job.js')

  for (const { name, everyMinutes, run } of jobs) {
    const runSafely = async () => {
      try {
        const result = await run()
        if (result) console.log(`Job "${name}": ${result}`)
      } catch (error) {
        // A failed job must never stop the server. It tries again next time.
        console.error(`Job "${name}" failed: ${error.message}`)
      }
    }
    runSafely()
    setInterval(runSafely, everyMinutes * 60 * 1000)
  }
}
