import { Router } from 'express'
import prisma from '../config/prisma.js'
import { authenticate } from '../middlewares/auth.js'
import { validate } from '../middlewares/validate.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { ForbiddenError, NotFoundError } from '../utils/AppError.js'
import { idParamSchema } from '../validators/destinasiValidator.js'
import {
  createRencanaSchema,
  queryRencanaSchema,
  updateRencanaSchema,
} from '../validators/rencanaValidator.js'

const router = Router()

router.use(authenticate)

function assertOwnershipOrAdmin(rencana, user) {
  if (rencana.userId !== user.id && user.role !== 'ADMIN') {
    throw new ForbiddenError('Anda hanya dapat mengakses rencana kunjungan milik sendiri')
  }
}

/**
 * @openapi
 * /api/rencana:
 *   get:
 *     tags: [Rencana]
 *     summary: Mengambil daftar rencana kunjungan pengguna (Admin melihat semua)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: jenis
 *         schema: { type: string, enum: [gunung, pantai] }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200:
 *         description: Daftar rencana kunjungan
 *   post:
 *     tags: [Rencana]
 *     summary: Membuat rencana kunjungan baru
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RencanaInput'
 *     responses:
 *       201:
 *         description: Rencana kunjungan berhasil disimpan
 *       400:
 *         description: Validasi input gagal
 *       404:
 *         description: Destinasi tidak ditemukan
 */
router.get(
  '/',
  validate(queryRencanaSchema),
  asyncHandler(async (req, res) => {
    const { jenis, page, limit } = req.validated.query
    const where = {
      ...(req.user.role === 'ADMIN' ? {} : { userId: req.user.id }),
      ...(jenis ? { jenis } : {}),
    }
    const skip = (page - 1) * limit

    const [data, total] = await Promise.all([
      prisma.rencanaKunjungan.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.rencanaKunjungan.count({ where }),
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
    const item = await prisma.rencanaKunjungan.findUnique({
      where: { id: req.validated.params.id },
    })
    if (!item) {
      throw new NotFoundError('Rencana kunjungan tidak ditemukan')
    }
    assertOwnershipOrAdmin(item, req.user)
    res.json(item)
  }),
)

router.post(
  '/',
  validate(createRencanaSchema),
  asyncHandler(async (req, res) => {
    const body = req.validated.body
    const targetModel = body.jenis === 'gunung' ? prisma.gunung : prisma.pantai
    const destinasi = await targetModel.findUnique({ where: { id: body.destinasiId } })
    if (!destinasi) {
      throw new NotFoundError(`Destinasi ${body.jenis} dengan ID ${body.destinasiId} tidak ditemukan`)
    }

    const created = await prisma.rencanaKunjungan.create({
      data: {
        ...body,
        destinasi: destinasi.nama,
        userId: req.user.id,
      },
    })
    res.status(201).json(created)
  }),
)

/**
 * @openapi
 * /api/rencana/{id}:
 *   patch:
 *     tags: [Rencana]
 *     summary: Memperbarui rencana kunjungan milik sendiri
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Rencana kunjungan diperbarui
 *   delete:
 *     tags: [Rencana]
 *     summary: Menghapus rencana kunjungan milik sendiri
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       204:
 *         description: Rencana kunjungan dihapus
 */
router.patch(
  '/:id',
  validate(updateRencanaSchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.rencanaKunjungan.findUnique({
      where: { id: req.validated.params.id },
    })
    if (!existing) {
      throw new NotFoundError('Rencana kunjungan tidak ditemukan')
    }
    assertOwnershipOrAdmin(existing, req.user)

    const updated = await prisma.rencanaKunjungan.update({
      where: { id: existing.id },
      data: req.validated.body,
    })
    res.json(updated)
  }),
)

router.delete(
  '/:id',
  validate(idParamSchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.rencanaKunjungan.findUnique({
      where: { id: req.validated.params.id },
    })
    if (!existing) {
      throw new NotFoundError('Rencana kunjungan tidak ditemukan')
    }
    assertOwnershipOrAdmin(existing, req.user)

    await prisma.rencanaKunjungan.delete({ where: { id: existing.id } })
    res.status(204).send()
  }),
)

export default router

