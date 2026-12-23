// Business rules for meet-up points.
import { QueryTypes } from 'sequelize'
import { db, sequelize } from '../models/index.js'
import { ApiError } from '../utils/ApiError.js'

export async function listMeetupPoints({ includeInactive = false } = {}) {
  const where = includeInactive ? {} : { isActive: true }
  return db.MeetupPoint.findAll({ where, order: [['name', 'ASC']] })
}

async function findMeetupPoint(id) {
  const point = await db.MeetupPoint.findByPk(id)
  if (!point) throw ApiError.notFound('This meet-up point does not exist.', 40404)
  return point
}

async function assertNameIsFree(name, ownId = null) {
  const existing = await db.MeetupPoint.findOne({ where: { name } })
  if (existing && existing.id !== ownId) {
    const message = 'A meet-up point with this name already exists.'
    throw ApiError.conflict(message, 40922, { fields: { name: message } })
  }
}

export async function createMeetupPoint(data) {
  await assertNameIsFree(data.name)
  return db.MeetupPoint.create({ ...data, description: data.description || null })
}

export async function updateMeetupPoint(id, data) {
  const point = await findMeetupPoint(id)
  await assertNameIsFree(data.name, id)
  return point.update({ ...data, description: data.description || null })
}

export async function deleteMeetupPoint(id) {
  const point = await findMeetupPoint(id)
  const [{ isUsed }] = await sequelize.query(
    `SELECT EXISTS (SELECT 1 FROM items WHERE meetup_point_id = :id)
       OR EXISTS (SELECT 1 FROM orders WHERE meetup_point_id = :id) AS isUsed`,
    { replacements: { id }, type: QueryTypes.SELECT },
  )
  if (isUsed) {
    throw ApiError.conflict('Items or orders still use this place. Hide it instead of deleting it.', 40923)
  }
  await point.destroy()
}