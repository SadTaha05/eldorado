// Rules for the category form and the meet-up point form.
import { z } from 'zod'
import { englishText } from '../utils/textRules.js'

const isActive = z.boolean({ error: 'Please choose active or inactive.' }).default(true)

export const categorySchema = z.object({
  name: englishText('Name', 2, 50),
  sortOrder: z
    .number({ error: 'Position must be a number.' })
    .int('Position must be a whole number.')
    .min(0, 'Position cannot be negative.')
    .max(999, 'Position can be at most 999.')
    .default(0),
  isActive,
})

export const meetupPointSchema = z.object({
  name: englishText('Name', 2, 80),
  description: englishText('Description', 0, 200).nullish(),
  isActive,
})