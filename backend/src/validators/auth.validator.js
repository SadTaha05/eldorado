// Rules for the register, login and password forms.
import { z } from 'zod'
import { englishText } from '../utils/textRules.js'
import { COUNTRY_CODES } from '../utils/countries.js'

const email = z
  .string({ error: 'Email is required.' })
  .trim()
  .toLowerCase()
  .max(100, 'Email can have at most 100 characters.')
  .pipe(z.email('Please enter a valid email address.'))

const newPassword = z
  .string({ error: 'Password is required.' })
  .min(8, 'Password needs at least 8 characters.')
  .max(64, 'Password can have at most 64 characters.')
  .regex(/^[\x21-\x7E]+$/, 'Use letters, digits and common symbols, without spaces.')
  .regex(/[A-Za-z]/, 'Password needs at least one letter.')
  .regex(/\d/, 'Password needs at least one digit.')

export const registerSchema = z.object({
  email,
  password: newPassword,
  name: englishText('Display name', 2, 50),
  studentId: z
    .string({ error: 'Student ID is required.' })
    .trim()
    .regex(/^\d{12}$/, 'The student ID has 12 digits.'),
  homeCountry: z
    .string({ error: 'Home country is required.' })
    .refine((code) => COUNTRY_CODES.has(code), 'Please choose your home country from the list.'),
  isInternationalStudent: z.literal(true, {
    error: 'Only international students can join. Please confirm that you are one.',
  }),
})

export const loginSchema = z.object({
  email,
  password: z.string({ error: 'Password is required.' }).min(1, 'Password is required.').max(200),
})

export const changePasswordSchema = z.object({
  currentPassword: z.string({ error: 'Current password is required.' }).min(1, 'Current password is required.').max(200),
  newPassword,
})

export const resubmitSchema = z.object({
  studentId: registerSchema.shape.studentId,
  homeCountry: registerSchema.shape.homeCountry,
})
