// Rules for the user administration.
import { z } from 'zod'
import { englishText } from '../utils/textRules.js'

export const USER_STATUSES = ['PENDING', 'ACTIVE', 'REJECTED', 'BLOCKED', 'CLOSED']

export const listUsersSchema = z.object({
  keyword: z.string().trim().max(100).optional(),
  status: z.enum(USER_STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
})

export const updateUserSchema = z
  .object({
    name: englishText('Display name', 2, 50).optional(),
    role: z.enum(['user', 'admin']).optional(),
    status: z.enum(['ACTIVE', 'REJECTED', 'BLOCKED']).optional(),
    reason: englishText('Reason', 5, 200).optional(),
  })
  .refine((body) => body.name || body.role || body.status, 'There is nothing to change.')
  .refine((body) => !['REJECTED', 'BLOCKED'].includes(body.status) || body.reason, {
    path: ['reason'],
    message: 'Please give a reason. The user or other admins will read it.',
  })
