import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { ForbiddenError, UnauthorizedError } from '../utils/AppError.js'

/**
 * Memverifikasi Bearer JWT token dari header Authorization.
 */
export function authenticate(req, _res, next) {
  const header = req.headers.authorization || ''
  if (!header.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Token Bearer tidak ditemukan'))
  }

  const token = header.slice(7).trim()
  if (!token) {
    return next(new UnauthorizedError('Token tidak boleh kosong'))
  }

  try {
    if (!env.jwtSecret) {
      return next(new Error('JWT_SECRET belum dikonfigurasi'))
    }
    const payload = jwt.verify(token, env.jwtSecret)
    req.user = {
      id: payload.sub,
      email: payload.email,
      nama: payload.nama,
      role: payload.role,
    }
    return next()
  } catch (err) {
    return next(err)
  }
}

/**
 * Membatasi akses endpoint berdasarkan role pengguna.
 */
export function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new UnauthorizedError())
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new ForbiddenError('Role Anda tidak diizinkan mengakses resource ini'))
    }
    return next()
  }
}

