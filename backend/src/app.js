import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import { rateLimit } from 'express-rate-limit'
import swaggerUi from 'swagger-ui-express'
import { env } from './config/env.js'
import { swaggerSpec } from './config/swagger.js'
import authRouter from './routes/auth.js'
import gunungRouter from './routes/gunung.js'
import pantaiRouter from './routes/pantai.js'
import rencanaRouter from './routes/rencana.js'
import aiRouter from './routes/ai.js'
import { errorHandler } from './middlewares/errorHandler.js'

const app = express()

app.set('trust proxy', 1)

app.use(helmet())
app.use(compression())
app.use(
  cors({
    origin: env.corsOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
)
app.use(express.json({ limit: '100kb' }))

const isTest = env.nodeEnv === 'test'
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTest ? 1000 : 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Terlalu banyak percobaan autentikasi, coba lagi nanti.', code: 'RATE_LIMITED' },
})
const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTest ? 1000 : 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Batas permintaan AI tercapai, tunggu beberapa saat.', code: 'RATE_LIMITED' },
})

/**
 * @openapi
 * /api/health:
 *   get:
 *     tags: [System]
 *     summary: Mengecek status kesehatan server API
 *     responses:
 *       200:
 *         description: Server aktif
 */
app.get('/api/health', (_req, res) =>
  res.json({ status: 'ok', service: 'visban-backend', timestamp: new Date().toISOString() }),
)

app.get('/api/docs.json', (_req, res) => res.json(swaggerSpec))
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))

app.use('/api/auth', authLimiter, authRouter)
app.use('/api/gunung', gunungRouter)
app.use('/api/pantai', pantaiRouter)
app.use('/api/rencana', rencanaRouter)
app.use('/api/ai', aiLimiter, aiRouter)

app.use('/api', (_req, res) => res.status(404).json({ error: 'Endpoint tidak ditemukan', code: 'NOT_FOUND' }))
app.use(errorHandler)

export default app
