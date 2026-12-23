// Shared rules for text that users type. The website is in English only.
import { z } from 'zod'

// Finds letters that do not belong to the Latin alphabet, such as Chinese or Arabic.
// Digits, punctuation and emoji are allowed.
const NON_LATIN_LETTER = /(?!\p{Script=Latin})\p{L}/u

export function isEnglishAlphabet(text) {
  return !NON_LATIN_LETTER.test(text)
}

export function englishText(label, min, max) {
  return z
    .string({ error: `${label} is required.` })
    .trim()
    .min(min, min === 1 ? `${label} is required.` : `${label} needs at least ${min} characters.`)
    .max(max, `${label} can have at most ${max} characters.`)
    .refine(isEnglishAlphabet, 'Please write in English.')
}

// For fields that may stay empty. An empty text is stored as NULL.
export function optionalEnglishText(label, max) {
  return z
    .string()
    .trim()
    .max(max, `${label} can have at most ${max} characters.`)
    .refine(isEnglishAlphabet, 'Please write in English.')
    .transform((text) => text || null)
    .nullish()
}

export const idParam = z.object({
  id: z.coerce.number({ error: 'The ID must be a number.' }).int().positive('The ID must be a positive number.'),
})
