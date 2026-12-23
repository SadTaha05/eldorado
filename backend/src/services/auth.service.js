// Business rules for accounts: register, log in, log out, change password.
import bcrypt from 'bcryptjs'
import { db } from '../models/index.js'
import { endLive } from '../live/index.js'
import { ApiError } from '../utils/ApiError.js'
import { createToken } from '../utils/token.js'
import { checkNotLocked, recordFailure, clearFailures } from './loginGuard.service.js'

const WORK_FACTOR = 10

// Compared when the email is unknown, so both cases take the same time.
const DUMMY_HASH = bcrypt.hashSync('no-such-user', WORK_FACTOR)

async function assertFree(field, value, message, ownId = null) {
  const existing = await db.User.findOne({ where: { [field]: value } })
  if (existing && existing.id !== ownId) {
    throw ApiError.conflict(message, 40901, { fields: { [field]: message } })
  }
}

export async function register({ email, password, name, studentId, homeCountry }) {
  await assertFree('email', email, 'This email already has an account.')
  await assertFree('studentId', studentId, 'This student ID already has an account.')

  const user = await db.User.create({
    email,
    password: await bcrypt.hash(password, WORK_FACTOR),
    name,
    studentId,
    homeCountry,
    role: 'user',
    status: 'PENDING', // an admin must approve the account before it can trade
  })
  return { token: createToken(user), user: user.toPrivateJson() }
}

export async function login({ email, password }) {
  checkNotLocked(email)

  const user = await db.User.findOne({ where: { email } })
  const isCorrect = await bcrypt.compare(password, user?.password ?? DUMMY_HASH)

  if (!user || !isCorrect || user.status === 'CLOSED') {
    recordFailure(email)
    throw ApiError.unauthorized('Email or password is incorrect.', 40102)
  }
  if (user.status === 'BLOCKED') {
    throw ApiError.forbidden('This account is blocked. Please contact an admin.', 40304)
  }

  clearFailures(email)
  return { token: createToken(user), user: user.toPrivateJson() }
}

// A higher token version makes all tokens of this account invalid, on every device.
export async function logout(user) {
  await user.increment('tokenVersion')
  endLive(user.id)
}

export async function changePassword(user, { currentPassword, newPassword }) {
  const isCorrect = await bcrypt.compare(currentPassword, user.password)
  if (!isCorrect) {
    const message = 'The current password is not correct.'
    throw ApiError.badRequest(message, { fields: { currentPassword: message } })
  }

  user.password = await bcrypt.hash(newPassword, WORK_FACTOR)
  user.tokenVersion += 1
  await user.save()
  endLive(user.id)
  return { token: createToken(user), user: user.toPrivateJson() }
}

// The reason comes from the last rejection, so the user knows what to correct.
export async function getAccount(user) {
  const account = user.toPrivateJson()
  if (user.status === 'REJECTED') {
    const decision = await db.AdminAction.findOne({
      where: { targetUserId: user.id, action: 'REJECT_USER' },
      order: [['id', 'DESC']],
    })
    account.rejectionReason = decision?.reason ?? null
  }
  return account
}

export async function resubmit(user, { studentId, homeCountry }) {
  if (user.status !== 'REJECTED') {
    throw ApiError.conflict('Only a rejected account can ask for a new check.', 40910)
  }
  await assertFree('studentId', studentId, 'This student ID already has an account.', user.id)
  await user.update({ studentId, homeCountry, status: 'PENDING' })
  return user.toPrivateJson()
}
