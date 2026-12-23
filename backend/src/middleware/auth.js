// Decides who sends a request and what this person may do.
import { db } from '../models/index.js'
import { verifyToken } from '../utils/token.js'
import { ApiError } from '../utils/ApiError.js'

// Used by REST requests and by the live connection
export async function findUserByToken(token) {
  const payload = verifyToken(token)
  if (!payload) return null

  const user = await db.User.findByPk(payload.userId)
  if (!user) return null

  // Logout, a new password and blocking raise tokenVersion, so older tokens stop working.
  if (user.tokenVersion !== payload.tokenVersion) return null
  if (user.status === 'BLOCKED' || user.status === 'CLOSED') return null
  return user
}

async function findUserFromHeader(req) {
  const header = req.get('authorization') || ''
  return header.startsWith('Bearer ') ? findUserByToken(header.slice(7)) : null
}

// 401 when nobody is logged in
export async function requireAuth(req, res, next) {
  req.user = await findUserFromHeader(req)
  if (!req.user) throw ApiError.unauthorized()
  next()
}

// For public pages: knows the user if there is one, but also lets visitors pass
export async function optionalAuth(req, res, next) {
  req.user = await findUserFromHeader(req)
  next()
}

// 403 when the role is wrong. Always used after requireAuth.
export function requireRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) throw ApiError.forbidden()
    next()
  }
}

// 403 when the account is not approved yet. Needed for every trade action.
export function requireApproved(req, res, next) {
  if (req.user.role === 'admin') {
    throw ApiError.forbidden('Admin accounts cannot trade. Please use a normal account.', 40302)
  }
  if (req.user.status !== 'ACTIVE') {
    throw ApiError.forbidden('Your account is waiting for approval. You can trade after an admin approves it.', 40303)
  }
  next()
}
