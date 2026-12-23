// Rules for the item moderation and for the list of admin records.
import { z } from 'zod'
import { englishText } from '../utils/textRules.js'
import { itemText } from './itemText.js'

export const ITEM_STATUSES = ['ON_SALE', 'RESERVED', 'SOLD', 'OFF_SHELF', 'REMOVED', 'DELETED']
export const ADMIN_ACTIONS = [
  'APPROVE_USER',
  'REJECT_USER',
  'BLOCK_USER',
  'UNBLOCK_USER',
  'EDIT_USER',
  'EDIT_ITEM',
  'REMOVE_ITEM',
  'HIDE_REVIEW',
  'SHOW_REVIEW',
]

const paging = {
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
}

export const listAllItemsSchema = z.object({
  keyword: z.string().trim().max(80, 'The search text is too long.').optional(),
  status: z.enum(ITEM_STATUSES).optional(),
  ...paging,
})

export const moderateItemSchema = z
  .object({
    title: itemText.title.optional(),
    description: itemText.description.optional(),
    usageInfo: itemText.usageInfo.optional(),
    categoryId: z.number().int().positive().optional(),
    status: z.literal('REMOVED', { error: 'An admin can only remove an item.' }).optional(),
    reason: englishText('Reason', 5, 150),
  })
  .refine(({ reason, ...changes }) => Object.values(changes).some(Boolean), 'There is nothing to change.')

export const listActionsSchema = z.object({
  action: z.enum(ADMIN_ACTIONS).optional(),
  ...paging,
})
