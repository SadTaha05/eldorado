// A database in the cloud can be asleep. The first connection wakes it up, but it needs some seconds to answer.
// This function tries again until the database is there, or until the time is over.

// The database cannot be reached. A wrong password is not in this list, because waiting does not help there.
const NOT_READY = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'EAI_AGAIN',
  'EHOSTUNREACH',
  'ENETUNREACH',
  'ENOTFOUND',
  'EPIPE',
  'ETIMEDOUT',
  'PROTOCOL_CONNECTION_LOST',
  'ER_SERVER_SHUTDOWN',
])

const FIRST_PAUSE = 250
const LONGEST_PAUSE = 2000

export function isNotReady(error) {
  // Sequelize puts the original error of MySQL into "original"
  return NOT_READY.has(error?.code ?? error?.original?.code)
}

export async function connectWithPatience(connect, maximumSeconds) {
  const deadline = Date.now() + maximumSeconds * 1000

  for (let pause = FIRST_PAUSE; ; pause = Math.min(pause * 2, LONGEST_PAUSE)) {
    try {
      return await connect()
    } catch (error) {
      if (!isNotReady(error) || Date.now() + pause > deadline) throw error
      await new Promise((resolve) => setTimeout(resolve, pause))
    }
  }
}
