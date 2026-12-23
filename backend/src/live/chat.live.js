// "Omar is typing". This small signal is not saved, so it does not need REST and the database.
import { findOtherPerson } from '../services/chat.service.js'


const MOST_CONVERSATIONS = 200 // nobody opens more in one session, except a program that tries numbers


export function onConnect({ socket, user, sendLive }) {
  // The database is asked only once per conversation, not for every key.
  // A wrong conversation is remembered too, as null.
  const others = new Map()


  socket.on('typing', async (data) => {
    const conversationId = Number(data?.conversationId)
    if (!Number.isInteger(conversationId) || conversationId <= 0) return
    if (others.size >= MOST_CONVERSATIONS && !others.has(conversationId)) return
    try {
      if (!others.has(conversationId)) others.set(conversationId, await findOtherPerson(user.id, conversationId))
    } catch {
      others.set(conversationId, null) // it does not exist or belongs to other people
    }
    const otherId = others.get(conversationId)
    if (otherId) sendLive(otherId, 'typing', { conversationId })
  })
}
