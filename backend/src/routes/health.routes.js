import { Router } from 'express'
import { sequelize } from '../config/database.js'
import { ok } from '../utils/respond.js'

const router = Router()

// Tells whether the server runs and can reach the database
router.get('/health', async (req, res) => {
  await sequelize.authenticate()
  ok(res, { status: 'up', time: new Date().toISOString() })
})

export default router
