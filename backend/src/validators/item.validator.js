// Rules for the search filters in the page address.
import { z } from 'zod'

export const ITEM_CONDITIONS = ['NEW', 'LIKE_NEW', 'GOOD', 'FAIR', 'POOR']

const price = (label) =>
  z.coerce.number({ error: `${label} must be a number.` }).min(0, `${label} cannot be negative.`).max(99999.99)

const id = z.coerce.number().int().positive()

export const searchItemsSchema = z
  .object({
    keyword: z.string().trim().max(80, 'The search text is too long.').optional(),
    categoryId: id.optional(),
    meetupPointId: id.optional(),
    sellerId: id.optional(),
    condition: z.enum(ITEM_CONDITIONS, { error: 'This condition does not exist.' }).optional(),
    minPrice: price('Lowest price').optional(),
    maxPrice: price('Highest price').optional(),
    leavingSoon: z.enum(['true', 'false']).transform((value) => value === 'true').optional(),
    sort: z.enum(['newest', 'price_asc', 'price_desc', 'popular']).default('newest'),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(48).default(12),
  })
  .refine((query) => query.minPrice === undefined || query.maxPrice === undefined || query.minPrice <= query.maxPrice, {
    path: ['maxPrice'],
    message: 'The highest price must be above the lowest price.',
  })
