// Rules for orders.
import { z } from 'zod'
import { englishText, optionalEnglishText } from '../utils/textRules.js'

export const ORDER_STATUSES = ['PENDING', 'ACCEPTED', 'HANDED_OVER', 'COMPLETED', 'REJECTED', 'CANCELLED', 'DISPUTED']
export const MAX_DAYS_AHEAD = 14
const DAY = 24 * 60 * 60 * 1000

const meetAt = z.iso
  .datetime({ offset: true, error: 'Please choose a day and a time.' })
  .transform((text) => new Date(text))
  .refine((date) => date.getTime() > Date.now(), 'This time is over. Please choose a later time.')
  .refine(
    (date) => date.getTime() <= Date.now() + MAX_DAYS_AHEAD * DAY,
    `Please meet within the next ${MAX_DAYS_AHEAD} days.`,
  )

export const editOrderSchema = z.object({
  offerPrice: z
    .number({ error: 'Please enter a price.' })
    .min(0, 'The price cannot be negative.')
    .max(99999.99, 'The price is too high.')
    .refine((value) => Number(value.toFixed(2)) === value, 'Use at most two digits after the point.'),
  meetupPointId: z.number({ error: 'Please choose a meet-up point.' }).int().positive('Please choose a meet-up point.'),
  meetAt,
  note: optionalEnglishText('Note', 300),
})

export const createOrderSchema = editOrderSchema.extend({
  itemId: z.number({ error: 'The item is missing.' }).int().positive(),
})

// The steps "cancel" and "dispute" can need a reason. The service decides when.
export const stepSchema = z.object({ note: englishText('Reason', 5, 200).optional() })

export const resolveSchema = z.object({
  result: z.enum(['COMPLETED', 'CANCELLED'], { error: 'Please choose who is right.' }),
  note: englishText('Decision', 5, 200),
})

const paging = {
  status: z.enum(ORDER_STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
}

export const listOrdersSchema = z.object({ side: z.enum(['buying', 'selling']).default('buying'), ...paging })
export const listAllOrdersSchema = z.object(paging)