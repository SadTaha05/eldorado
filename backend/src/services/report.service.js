// Business rules for reports: users write them, admins decide.
import { db, sequelize } from '../models/index.js'
import { ApiError } from '../utils/ApiError.js'
import { notify } from './notify.service.js'

const UNFINISHED = ['OPEN', 'IN_REVIEW']

const includes = () => [
  {
    model: db.Item,
    as: 'item',
    attributes: ['id', 'title', 'status', 'sellerId'],
    include: [
      { model: db.User, as: 'seller', attributes: ['id', 'name', 'status'] },
      { model: db.ItemImage, as: 'images', attributes: ['filePath'], where: { sortOrder: 0 }, required: false },
    ],
  },
  { model: db.User, as: 'reportedUser', attributes: ['id', 'name', 'status'] },
]

// One shape for both kinds of report, so the pages do not need two versions.
function toTarget({ item, reportedUser }) {
  if (item) {
    return {
      type: 'ITEM',
      id: item.id,
      name: item.title,
      status: item.status,
      coverUrl: item.images[0]?.url ?? null,
      user: item.seller,
    }
  }
  return { type: 'USER', id: reportedUser.id, name: reportedUser.name, status: reportedUser.status, user: reportedUser }
}

const toJson = (report) => ({
  id: report.id,
  target: toTarget(report),
  reasonType: report.reasonType,
  description: report.description,
  status: report.status,
  adminNote: report.adminNote,
  createdAt: report.createdAt,
  closedAt: report.closedAt,
})

async function findReport(id, options = {}) {
  const report = await db.Report.findByPk(id, options)
  if (!report) throw ApiError.notFound('This report does not exist.', 40406)
  return report
}

async function loadReport(id) {
  return toJson(await findReport(id, { include: includes() }))
}

async function checkTarget(user, { itemId, userId }) {
  if (itemId) {
    const item = await db.Item.findByPk(itemId)
    if (!item || ['DELETED', 'REMOVED', 'OFF_SHELF'].includes(item.status)) {
      throw ApiError.notFound('This item does not exist or is no longer available.', 40401)
    }
    if (item.sellerId === user.id) throw ApiError.badRequest('You cannot report your own item.', null, 40010)
    return
  }
  if (userId === user.id) throw ApiError.badRequest('You cannot report yourself.', null, 40010)
  const reportedUser = await db.User.findOne({ where: { id: userId, role: 'user', status: 'ACTIVE' } })
  if (!reportedUser) throw ApiError.notFound('This user does not exist or is no longer active.', 40402)
}

export async function createReport(user, { itemId, userId, reasonType, description }) {
  await checkTarget(user, { itemId, userId })

  const report = await sequelize.transaction(async (transaction) => {
    // Two clicks at the same moment wait for each other here, so only one report is saved.
    await db.User.findByPk(user.id, { transaction, lock: transaction.LOCK.UPDATE })

    const target = itemId ? { itemId } : { reportedUserId: userId }
    const existing = await db.Report.findOne({
      where: { reporterId: user.id, status: UNFINISHED, ...target },
      transaction,
    })
    if (existing) {
      throw ApiError.conflict('You already reported this. An admin will look at it.', 40930, { reportId: existing.id })
    }
    return db.Report.create({ reporterId: user.id, ...target, reasonType, description }, { transaction })
  })
  return loadReport(report.id)
}

export async function listOwnReports(user) {
  const reports = await db.Report.findAll({
    where: { reporterId: user.id },
    include: includes(),
    order: [['id', 'DESC']],
  })
  return reports.map(toJson)
}

// Only the author may change a report, and only before an admin has started to work on it.
async function findOwnOpenReport(user, id) {
  const report = await findReport(id)
  if (report.reporterId !== user.id) throw ApiError.forbidden()
  if (report.status !== 'OPEN') {
    throw ApiError.conflict('An admin is already working on this report, so it cannot change any more.', 40931)
  }
  return report
}

export async function updateOwnReport(user, id, data) {
  const report = await findOwnOpenReport(user, id)
  await report.update(data)
  return loadReport(id)
}

export async function withdrawReport(user, id) {
  const report = await findOwnOpenReport(user, id)
  await report.destroy()
}

export async function listReports({ status, page, pageSize }) {
  const { rows, count } = await db.Report.findAndCountAll({
    where: status ? { status } : {},
    include: [
      ...includes(),
      { model: db.User, as: 'reporter', attributes: ['id', 'name'] },
      { model: db.User, as: 'admin', attributes: ['id', 'name'] },
    ],
    order: [['id', status && !UNFINISHED.includes(status) ? 'DESC' : 'ASC']], // the oldest open report comes first
    limit: pageSize,
    offset: (page - 1) * pageSize,
    distinct: true,
  })
  const openCount = await db.Report.count({ where: { status: 'OPEN' } })
  const items = rows.map((row) => ({ ...toJson(row), reporter: row.reporter, admin: row.admin }))
  return { items, total: count, page, pageSize, openCount }
}

export async function handleReport(admin, id, { status, note }) {
  await sequelize.transaction(async (transaction) => {
    const report = await findReport(id, { transaction, lock: transaction.LOCK.UPDATE })

    if (!UNFINISHED.includes(report.status)) {
      throw ApiError.conflict('This report is already closed.', 40932)
    }
    if (status === 'IN_REVIEW') {
      await report.update({ status, handledBy: admin.id }, { transaction })
      return
    }

    await report.update({ status, adminNote: note, handledBy: admin.id, closedAt: new Date() }, { transaction })
    const result = status === 'RESOLVED' ? 'We acted on your report' : 'We closed your report without action'
    await notify(
      { userId: report.reporterId, type: 'REPORT', content: `${result}: ${note}`, linkPath: '/reports' },
      transaction,
    )
  })
  return loadReport(id)
}
