import { AppError } from '../utils/AppError.js'

/**
 * Global Express error handler untuk menstandarkan seluruh respon error API.
 */
export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
      ...(err.details ? { details: err.details } : {}),
    })
  }

  // Malformed JSON body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'Format JSON tidak valid',
      code: 'INVALID_JSON',
    })
  }

  // JWT errors
  if (err?.name === 'JsonWebTokenError' || err?.name === 'TokenExpiredError') {
    return res.status(401).json({
      error: 'Token tidak valid atau sudah kedaluwarsa',
      code: 'INVALID_TOKEN',
    })
  }

  // Prisma known request errors
  if (err?.code === 'P2002') {
    return res.status(409).json({
      error: 'Data dengan nilai unik tersebut sudah ada',
      code: 'UNIQUE_CONSTRAINT',
    })
  }

  if (err?.code === 'P2025') {
    return res.status(404).json({
      error: 'Data yang diminta tidak ditemukan',
      code: 'RECORD_NOT_FOUND',
    })
  }

  if (err?.code === 'P2003') {
    return res.status(400).json({
      error: 'Referensi relasi data tidak valid',
      code: 'FOREIGN_KEY_ERROR',
    })
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error(err)
  }

  return res.status(500).json({
    error: 'Terjadi kesalahan pada server',
    code: 'INTERNAL_SERVER_ERROR',
  })
}

