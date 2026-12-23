// Rules for the chat.
import { z } from 'zod'
import { englishText } from '../utils/textRules.js'

const id = z.number({ error: 'The ID must be a number.' }).int().positive('The ID must be a positive number.')

// A buyer starts from an item. Inside a trade, buyer and seller start from the order.
export const startSchema = z
  .object({ itemId: id.optional(), orderId: id.optional() })
  .refine((body) => (body.itemId === undefined) !== (body.orderId === undefined), 'Please send itemId or orderId.')

export const messageSchema = z.object({ content: englishText('Message', 1, 1000) })

// before: older messages, when the user scrolls up.   after: messages that the browser missed.
export const listMessagesSchema = z.object({
  before: z.coerce.number().int().positive().optional(),
  after: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(30),
})
