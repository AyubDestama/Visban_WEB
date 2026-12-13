import { Router } from 'express'
import { validate } from '../middlewares/validate.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { aiRekomendasiSchema } from '../validators/aiValidator.js'
import { generateRekomendasi } from '../services/groqService.js'

const router = Router()

/**
 * @openapi
 * /api/ai/rekomendasi:
 *   post:
 *     tags: [AI]
 *     summary: Menghasilkan rekomendasi destinasi & itinerary wisata dengan Groq LLM
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AiRekomendasiInput'
 *     responses:
 *       200:
 *         description: Rekomendasi itinerary berhasil dihasilkan oleh Groq AI
 *       400:
 *         description: Validasi input gagal
 *       503:
 *         description: Layanan Groq AI belum dikonfigurasi atau sedang tidak tersedia
 */
router.post(
  '/rekomendasi',
  validate(aiRekomendasiSchema),
  asyncHandler(async (req, res) => {
    const result = await generateRekomendasi(req.validated.body)
    res.json(result)
  }),
)

export default router

