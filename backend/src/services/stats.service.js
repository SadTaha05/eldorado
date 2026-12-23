// Numbers for the admin dashboard. MySQL counts, so no rows travel to the server for nothing.
import { QueryTypes } from 'sequelize'
import { sequelize } from '../models/index.js'
import { campusDate } from '../utils/campusDate.js'

const select = (sql, replacements = {}) => sequelize.query(sql, { replacements, type: QueryTypes.SELECT })

// [{ status: 'ACTIVE', count: 6 }] becomes { ACTIVE: 6 }
const toObject = (rows) => Object.fromEntries(rows.map(({ status, count }) => [status, Number(count)]))

export async function getOverview() {
  const [users, items, orders, reports, [trades]] = await Promise.all([
    select("SELECT status, COUNT(*) AS count FROM users WHERE role = 'user' GROUP BY status"),
    select('SELECT status, COUNT(*) AS count FROM items GROUP BY status'),
    select('SELECT status, COUNT(*) AS count FROM orders GROUP BY status'),
    select('SELECT status, COUNT(*) AS count FROM reports GROUP BY status'),
    select("SELECT COUNT(*) AS count, COALESCE(SUM(offer_price), 0) AS value FROM orders WHERE status = 'COMPLETED'"),
  ])

  const usersByStatus = toObject(users)
  const itemsByStatus = toObject(items)
  const reportsByStatus = toObject(reports)
  return {
    activeUsers: usersByStatus.ACTIVE ?? 0,
    waitingUsers: usersByStatus.PENDING ?? 0,
    itemsOnSale: itemsByStatus.ON_SALE ?? 0,
    openReports: (reportsByStatus.OPEN ?? 0) + (reportsByStatus.IN_REVIEW ?? 0),
    completedTrades: Number(trades.count),
    tradedValue: Number(trades.value),
    usersByStatus,
    itemsByStatus,
    ordersByStatus: toObject(orders),
  }
}

// One entry for each day, also for days on which nothing happened
export function fillDays(rows, days) {
  const counts = new Map(rows.map(({ day, count }) => [day, Number(count)]))
  return Array.from({ length: days }, (_, index) => {
    const date = campusDate(index - days + 1)
    return { date, count: counts.get(date) ?? 0 }
  })
}

// The database saves UTC. A day of the campus starts eight hours earlier.
const campusDay = (column) => `DATE_FORMAT(${column} + INTERVAL 8 HOUR, '%Y-%m-%d')`

export async function getTrends({ days }) {
  const firstDay = campusDate(1 - days)
  const [newItems, trades, categories] = await Promise.all([
    select(
      `SELECT ${campusDay('created_at')} AS day, COUNT(*) AS count FROM items
        WHERE created_at >= TIMESTAMP(:firstDay) - INTERVAL 8 HOUR GROUP BY day`,
      { firstDay },
    ),
    select(
      `SELECT ${campusDay('created_at')} AS day, COUNT(DISTINCT order_id) AS count FROM order_status_logs
        WHERE status = 'COMPLETED' AND created_at >= TIMESTAMP(:firstDay) - INTERVAL 8 HOUR GROUP BY day`,
      { firstDay },
    ),
    select(
      `SELECT c.id, c.name, COUNT(i.id) AS count
         FROM categories c LEFT JOIN items i ON i.category_id = c.id AND i.status = 'ON_SALE'
        GROUP BY c.id, c.name ORDER BY count DESC, c.name`,
    ),
  ])

  return {
    days,
    newItems: fillDays(newItems, days),
    completedTrades: fillDays(trades, days),
    itemsByCategory: categories.map(({ id, name, count }) => ({ id, name, count: Number(count) })),
  }
}
