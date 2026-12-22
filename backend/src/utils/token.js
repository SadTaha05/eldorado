// Creates and checks JSON Web Tokens (JWT).
// Everybody can read the content of a token, so it never contains a password.
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

export function createToken(user) {
  const payload = { userId: user.id, role: user.role, tokenVersion: user.tokenVersion }
  return jwt.sign(payload, env.jwtSecret, { subject: String(user.id), expiresIn: env.jwtExpiresIn })
}

// Returns the content of a valid token, or null for a wrong or expired one.
export function verifyToken(token) {
  try {
    return jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] })
  } catch {
    return null
  }
}
