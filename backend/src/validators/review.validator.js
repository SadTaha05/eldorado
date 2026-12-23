// Rules for reviews.
import { z } from 'zod'
import { englishText, optionalEnglishText } from '../utils/textRules.js'

const RATING_TEXT = 'Please choose 1 to 5 stars.'

export const reviewSchema = z.object({
  rating: z.number({ error: RATING_TEXT }).int(RATING_TEXT).min(1, RATING_TEXT).max(5, RATING_TEXT),
  comment: optionalEnglishText('Comment', 500),
})

export const listReviewsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(5),
})

// An admin gives a reason. It goes to the author and into the records.
export const moderateReviewSchema = z.object({
  isHidden: z.boolean({ error: 'isHidden must be true or false.' }),
  reason: englishText('Reason', 5, 150),
})
