// Rules for the form "Sell an item".
// A form with pictures sends every value as text, for example "true" or "40".
// Therefore these rules accept the text and turn it into the right type.
import { z } from 'zod'
import { campusDate } from '../utils/campusDate.js'
import { ITEM_CONDITIONS } from './item.validator.js'
import { itemText } from './itemText.js'

export const MAX_PICTURES = 6

// Without this, an empty price field would become the number 0, and the item would be free.
const emptyToMissing = (value) => (value === '' || value === null ? undefined : value)

const price = z.preprocess(
  emptyToMissing,
  z.coerce
    .number({ error: 'Please enter a price. Use 0 to give the item away.' })
    .min(0, 'The price cannot be negative.')
    .max(99999.99, 'The price can be at most 99,999.99.')
    .refine((value) => Number(value.toFixed(2)) === value, 'Use at most two digits after the point.'),
)

const choice = (message) => z.preprocess(emptyToMissing, z.coerce.number({ error: message }).int(message).positive(message))

const lastDay = z.preprocess(
  emptyToMissing,
  z.iso
    .date({ error: 'Please choose a date.' })
    .refine((date) => date >= campusDate(), 'This day is over. Please choose today or a later day.')
    .optional()
    .transform((date) => date ?? null),
)

export const sellItemSchema = z.object({
  ...itemText,
  categoryId: choice('Please choose a category.'),
  meetupPointId: choice('Please choose a meet-up point.'),
  condition: z.enum(ITEM_CONDITIONS, { error: 'Please choose the condition.' }),
  price,
  isNegotiable: z.union([z.boolean(), z.enum(['true', 'false']).transform((value) => value === 'true')], {
    error: 'Please choose whether buyers can offer a lower price.',
  }),
  availableUntil: lastDay,
})

export const shelfSchema = z.object({
  status: z.enum(['ON_SALE', 'OFF_SHELF'], { error: 'The status can be ON_SALE or OFF_SHELF.' }),
})

export const pictureOrderSchema = z.object({
  imageIds: z.array(z.number().int().positive(), { error: 'Please send the IDs of all pictures.' }).min(1).max(MAX_PICTURES),
})

export const pictureParams = z.object({
  id: z.coerce.number().int().positive(),
  imageId: z.coerce.number().int().positive(),
})
