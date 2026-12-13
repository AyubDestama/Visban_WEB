import prisma from '../config/prisma.js'
import { createDestinasiRouter } from './destinasiFactory.js'
import { createPantaiSchema, updatePantaiSchema } from '../validators/destinasiValidator.js'

/**
 * @openapi
 * /api/pantai:
 *   get:
 *     tags: [Pantai]
 *     summary: Mengambil daftar destinasi pantai (mendukung filter & pagination)
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: kabupaten
 *         schema: { type: string }
 *       - in: query
 *         name: maxJarak
 *         schema: { type: integer }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 50 }
 *     responses:
 *       200:
 *         description: Daftar pantai beserta metadata pagination
 *   post:
 *     tags: [Pantai]
 *     summary: Menambah destinasi pantai baru (Admin)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Pantai berhasil ditambahkan
 * /api/pantai/{id}:
 *   get:
 *     tags: [Pantai]
 *     summary: Mengambil detail satu pantai berdasarkan ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Detail pantai
 *       404:
 *         description: Pantai tidak ditemukan
 *   put:
 *     tags: [Pantai]
 *     summary: Memperbarui data pantai (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Data pantai diperbarui
 *   delete:
 *     tags: [Pantai]
 *     summary: Menghapus data pantai (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       204:
 *         description: Pantai dihapus
 */
export default createDestinasiRouter({
  model: prisma.pantai,
  namaLabel: 'Pantai',
  createSchema: createPantaiSchema,
  updateSchema: updatePantaiSchema,
  buildWhere: ({ search, kabupaten, maxJarak }) => ({
    ...(kabupaten ? { kabupaten: { equals: kabupaten, mode: 'insensitive' } } : {}),
    ...(maxJarak ? { jarak: { lte: maxJarak } } : {}),
    ...(search
      ? {
          OR: [
            { nama: { contains: search, mode: 'insensitive' } },
            { lokasi: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
  }),
})
