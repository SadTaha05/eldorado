// The live connection to the browsers (Socket.IO).
// With REST the browser must ask first. Here the server can speak first,
// for example when a notification or a chat message arrives.
//
// Other modules only need sendLive(). The files *.live.js in this folder can also
// listen to a browser: they export onConnect({ socket, user, sendLive }).
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Server } from 'socket.io'
import { env } from '../config/env.js'
import { findUserByToken } from '../middleware/auth.js'
import { loadFolder } from '../utils/loadFolder.js'
import { verifyToken } from '../utils/token.js'

const folder = path.dirname(fileURLToPath(import.meta.url))
const roomOf = (userId) => `user:${userId}`

let io = null

// Only logged-in users get a live connection. The browser sends the same token as for REST.
async function checkLogin(socket, next) {
  try {
    const { token } = socket.handshake.auth
    const user = await findUserByToken(token)
    if (!user) return next(new Error('Please log in.'))
    socket.data.userId = user.id
    socket.data.user = { id: user.id, name: user.name, role: user.role }
    socket.data.endsAt = verifyToken(token).exp * 1000
    next()
  } catch (error) {
    next(error)
  }
}

export async function startLive(httpServer) {
  const modules = await loadFolder(folder, '.live.js')

  io = new Server(httpServer, {
    cors: { origin: env.frontendUrl },
    maxHttpBufferSize: 10_000, // browsers send only small signals here, everything else goes through REST
  })
  io.use(checkLogin)

  io.on('connection', (socket) => {
    const { user, endsAt } = socket.data
    // One user can have several tabs or devices. All of them are in the same room.
    socket.join(roomOf(user.id))

    // The connection must not live longer than the login
    const timer = setTimeout(() => socket.disconnect(true), endsAt - Date.now())
    socket.on('disconnect', () => clearTimeout(timer))

    for (const { onConnect } of modules) onConnect({ socket, user, sendLive })
  })
  return io
}

// Sends an event to all open tabs of one user. Without a live connection nothing happens:
// the data is in the database, and the browser loads it the next time.
export function sendLive(userId, eventName, data = {}) {
  io?.to(roomOf(userId)).emit(eventName, data)
}

// After a logout, a new password or a block, the open connections must end too
export function endLive(userId) {
  io?.in(roomOf(userId)).disconnectSockets(true)
}

export async function stopLive() {
  await io?.close()
  io = null
}
