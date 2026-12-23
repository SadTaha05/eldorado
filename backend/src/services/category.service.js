// Business rules for categories.
import { QueryTypes } from 'sequelize'
import { db, sequelize } from '../models/index.js'
import { ApiError } from '../utils/ApiError.js'

// Visitors see active categories only. Admins also see the hidden ones.
export async function listCategories({ includeInactive = false } = {}) {
  return sequelize.query(
    `SELECT c.id, c.name, c.sort_order AS sortOrder, c.is_active AS isActive,
         COUNT(i.id) AS itemCount,
         CAST(COALESCE(SUM(i.status = 'ON_SALE'), 0) AS UNSIGNED) AS onSaleCount
      FROM categories c
      LEFT JOIN items i ON i.category_id = c.id
     WHERE c.is_active = TRUE OR :includeInactive
     GROUP BY c.id
     ORDER BY c.sort_order, c.name`,
    { replacements: { includeInactive }, type: QueryTypes.SELECT },
  ).then((rows) => rows.map((row) => ({ ...row, isActive: Boolean(row.isActive) })))
}

async function findCategory(id) {
  const category = await db.Category.findByPk(id)
  if (!category) throw ApiError.notFound('This category does not exist.', 40403)
  return category
}

async function assertNameIsFree(name, ownId = null) {
  const existing = await db.Category.findOne({ where: { name } })
  if (existing && existing.id !== ownId) {
    const message = 'A category with this name already exists.'
    throw ApiError.conflict(message, 40920, { fields: { name: message } })
  }
}

export async function createCategory(data) {
  await assertNameIsFree(data.name)
  return db.Category.create(data)
}

export async function updateCategory(id, data) {
  const category = await findCategory(id)
  await assertNameIsFree(data.name, id)
  return category.update(data)
}

export async function deleteCategory(id) {
  const category = await findCategory(id)
  const [{ total }] = await sequelize.query(
    'SELECT COUNT(*) AS total FROM items WHERE category_id = :id',
    { replacements: { id }, type: QueryTypes.SELECT },
  )
  if (total > 0) {
    throw ApiError.conflict(`This category still has ${total} items. Hide it instead of deleting it.`, 40921)
  }
  await category.destroy()
}