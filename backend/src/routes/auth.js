import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import prisma from '../config/prisma.js'
import { env } from '../config/env.js'
import { authenticate } from '../middlewares/auth.js'
import { validate } from '../middlewares/validate.js'
import { loginSchema, registerSchema } from '../validators/authValidator.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { ConflictError, NotFoundError, UnauthorizedError } from '../utils/AppError.js'

const router = Router()

function signToken(user) {
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET belum dikonfigurasi')
  }
  return jwt.sign(
    { sub: user.id, email: user.email, nama: user.nama, role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn },
  )
}

function publicUser(user) {
  return {
    id: user.id,
    nama: user.nama,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  }
}

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Registrasi akun pengguna baru
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterInput'
 *     responses:
 *       201:
 *         description: Akun berhasil dibuat beserta JWT token
 *       400:
 *         description: Validasi input gagal
 *       409:
 *         description: Email sudah terdaftar
 */
router.post(
  '/register',
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    const { nama, email, password } = req.validated.body
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      throw new ConflictError('Email sudah terdaftar')
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const user = await prisma.user.create({
      data: { nama, email, passwordHash, role: 'USER' },
    })

    const token = signToken(user)
    res.status(201).json({ user: publicUser(user), token })
  }),
)

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Masuk dan mendapatkan JWT token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginInput'
 *     responses:
 *       200:
 *         description: Login berhasil
 *       401:
 *         description: Email atau password salah
 */
router.post(
  '/login',
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.validated.body
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      throw new UnauthorizedError('Email atau password salah')
    }

    const valid = await bcrypt.compare(password, user.passwordHash)
    if (!valid) {
      throw new UnauthorizedError('Email atau password salah')
    }

    const token = signToken(user)
    res.json({ user: publicUser(user), token })
  }),
)

/**
 * @openapi
 * /api/auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Mengambil profil pengguna yang sedang login
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Data profil pengguna
 *       401:
 *         description: Token tidak valid atau tidak ditemukan
 */
router.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } })
    if (!user) {
      throw new NotFoundError('Pengguna tidak ditemukan')
    }
    res.json({ user: publicUser(user) })
  }),
)

export default router

