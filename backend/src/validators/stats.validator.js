import { z } from 'zod'

export const trendsSchema = z.object({
  days: z.coerce.number().int().min(7, 'At least 7 days').max(90, 'At most 90 days').default(30),
})
