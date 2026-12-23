// Rules for reports.
import { z } from 'zod'
import { englishText } from '../utils/textRules.js'

export const REPORT_REASONS = ['FAKE', 'PROHIBITED', 'SCAM', 'ABUSE', 'NOT_ENGLISH', 'OTHER']
export const REPORT_STATUSES = ['OPEN', 'IN_REVIEW', 'RESOLVED', 'DISMISSED']

const targetId = z.number({ error: 'The ID must be a number.' }).int().positive()

const reportText = {
  reasonType: z.enum(REPORT_REASONS, { error: 'Please choose a reason.' }),
  description: englishText('Description', 10, 500),
}

export const createReportSchema = z
  .object({ itemId: targetId.optional(), userId: targetId.optional(), ...reportText })
  .refine((body) => (body.itemId === undefined) !== (body.userId === undefined), 'Report one item or one user.')

export const updateReportSchema = z.object(reportText)

export const listReportsSchema = z.object({
  status: z.enum(REPORT_STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
})

export const handleReportSchema = z
  .object({
    status: z.enum(['IN_REVIEW', 'RESOLVED', 'DISMISSED'], { error: 'This status does not exist.' }),
    note: englishText('Note', 5, 200).optional(),
  })
  .refine((body) => body.status === 'IN_REVIEW' || body.note, {
    path: ['note'],
    message: 'Please write a note. The user who reported this will read it.',
  })
