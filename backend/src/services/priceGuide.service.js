// The price guide: what did students really pay for things of one category?
import { QueryTypes } from 'sequelize'
import { db, sequelize } from '../models/index.js'
import { ApiError } from '../utils/ApiError.js'

export const DAYS = 90
export const TRADES_NEEDED = 5 // fewer trades say nothing, and could show what one person paid

export async function getPriceGuide(categoryId) {
  const category = await db.Category.findByPk(categoryId)
  if (!category) throw ApiError.notFound('This category does not exist.', 40403)

  // The agreed price counts, not the price that the seller asked for. Gifts do not count.
  const [row] = await sequelize.query(
    `SELECT COUNT(*) AS trades, MIN(o.offer_price) AS lowest, AVG(o.offer_price) AS average, MAX(o.offer_price) AS highest
       FROM orders o
       JOIN items i ON i.id = o.item_id
      WHERE i.category_id = :categoryId
        AND o.status = 'COMPLETED'
        AND o.offer_price > 0
        AND EXISTS (SELECT 1 FROM order_status_logs l
                     WHERE l.order_id = o.id AND l.status = 'COMPLETED'
                       AND l.created_at >= UTC_TIMESTAMP() - INTERVAL :days DAY)`,
    { replacements: { categoryId, days: DAYS }, type: QueryTypes.SELECT },
  )

  const trades = Number(row.trades)
  const guide = { category: { id: category.id, name: category.name }, days: DAYS, trades }
  if (trades < TRADES_NEEDED) return { ...guide, isAvailable: false }
  return {
    ...guide,
    isAvailable: true,
    lowest: Number(row.lowest),
    average: Math.round(Number(row.average)),
    highest: Number(row.highest),
  }
}
