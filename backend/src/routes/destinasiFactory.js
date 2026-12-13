import { Router } from 'express'
import { authenticate, authorize } from '../middlewares/auth.js'
import { validate } from '../middlewares/validate.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { NotFoundError } from '../utils/AppError.js'
import { idParamSchema, queryDestinasiSchema } from '../validators/destinasiValidator.js'

/**
 * Membuat router RESTful CRUD berbasis Prisma untuk model destinasi (Gunung/Pantai).
 */
export function createDestinasiRouter({
  model,
  namaLabel,
  createSchema,
  updateSchema,
  buildWhere,
}) {
  const router = Router()

  router.get(
    '/',
    validate(queryDestinasiSchema),
    asyncHandler(async (req, res) => {
      const { page, limit, ...filters } = req.validated.query
      const where = buildWhere(filters)
      const skip = (page - 1) * limit

      const [data, total] = await Promise.all([
        model.findMany({
          where,
          orderBy: { id: 'asc' },
          skip,
          take: limit,
        }),
        model.count({ where }),
      ])

      res.json({
        data,
        meta: {
          page,
          limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
      })
    }),
  )

  router.get(
    '/:id',
    validate(idParamSchema),
    asyncHandler(async (req, res) => {
      const item = await model.findUnique({ where: { id: req.validated.params.id } })
      if (!item) {
        throw new NotFoundError(`${namaLabel} tidak ditemukan`)
      }
      res.json(item)
    }),
  )

  router.post(
    '/',
    authenticate,
    authorize('ADMIN'),
    validate(createSchema),
    asyncHandler(async (req, res) => {
      const created = await model.create({ data: req.validated.body })
      res.status(201).json(created)
    }),
  )

  router.put(
    '/:id',
    authenticate,
    authorize('ADMIN'),
    validate(updateSchema),
    asyncHandler(async (req, res) => {
      const updated = await model.update({
        where: { id: req.validated.params.id },
        data: req.validated.body,
      })
      res.json(updated)
    }),
  )

  router.delete(
    '/:id',
    authenticate,
    authorize('ADMIN'),
    validate(idParamSchema),
    asyncHandler(async (req, res) => {
      await model.delete({ where: { id: req.validated.params.id } })
      res.status(204).send()
    }),
  )

  return router
}

