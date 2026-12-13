import { BadRequestError } from '../utils/AppError.js'
import { sanitizeInput } from '../utils/sanitize.js'

/**
 * Middleware validasi DTO berbasis Zod sekaligus sanitasi input.
 * @param {{ body?: import('zod').ZodTypeAny, query?: import('zod').ZodTypeAny, params?: import('zod').ZodTypeAny }} schemas
 */
export function validate(schemas) {
  return (req, _res, next) => {
    try {
      req.validated = req.validated || {}

      if (schemas.params) {
        const cleanParams = sanitizeInput(req.params)
        const parsed = schemas.params.safeParse(cleanParams)
        if (!parsed.success) {
          throw new BadRequestError('Parameter URL tidak valid', formatZodErrors(parsed.error))
        }
        req.validated.params = parsed.data
      }

      if (schemas.query) {
        const cleanQuery = sanitizeInput(req.query)
        const parsed = schemas.query.safeParse(cleanQuery)
        if (!parsed.success) {
          throw new BadRequestError('Query parameter tidak valid', formatZodErrors(parsed.error))
        }
        req.validated.query = parsed.data
      }

      if (schemas.body) {
        const cleanBody = sanitizeInput(req.body ?? {})
        const parsed = schemas.body.safeParse(cleanBody)
        if (!parsed.success) {
          throw new BadRequestError('Validasi input gagal', formatZodErrors(parsed.error))
        }
        req.body = parsed.data
        req.validated.body = parsed.data
      }

      next()
    } catch (err) {
      next(err)
    }
  }
}

function formatZodErrors(zodError) {
  return zodError.issues.map((issue) => ({
    field: issue.path.join('.') || 'root',
    message: issue.message,
  }))
}

