// Rules for the profile of a user.
import { z } from 'zod'
import { englishText, optionalEnglishText } from '../utils/textRules.js'

export const updateProfileSchema = z.object({
  name: englishText('Display name', 2, 50),
  bio: optionalEnglishText('About you', 300),
})

export const closeAccountSchema = z.object({
  password: z.string({ error: 'Password is required.' }).min(1, 'Password is required.').max(200),
})
