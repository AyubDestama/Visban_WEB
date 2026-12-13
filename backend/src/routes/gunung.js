import prisma from '../config/prisma.js'
import { createDestinasiRouter } from './destinasiFactory.js'
import { createGunungSchema, updateGunungSchema } from '../validators/destinasiValidator.js'

/**
 * @openapi
 * /api/gunung:
 *   get:
 *     tags: [Gunung]
 *     summary: Mengambil daftar destinasi gunung (mendukung filter & pagination)
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: tingkat
 *         schema: { type: string, enum: [mudah, sedang, sulit] }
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
 *         description: Daftar gunung beserta metadata pagination
 *   post:
 *     tags: [Gunung]
 *     summary: Menambah destinasi gunung baru (Admin)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Gunung berhasil ditambahkan
 *       401:
 *         description: Belum terautentikasi
 *       403:
 *         description: Khusus role ADMIN
 * /api/gunung/{id}:
 *   get:
 *     tags: [Gunung]
 *     summary: Mengambil detail satu gunung berdasarkan ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Detail gunung
 *       404:
 *         description: Gunung tidak ditemukan
 *   put:
 *     tags: [Gunung]
 *     summary: Memperbarui data gunung (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Data gunung diperbarui
 *   delete:
 *     tags: [Gunung]
 *     summary: Menghapus data gunung (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       204:
 *         description: Gunung dihapus
 */
export default createDestinasiRouter({
  model: prisma.gunung,
  namaLabel: 'Gunung',
  createSchema: createGunungSchema,
  updateSchema: updateGunungSchema,
  buildWhere: ({ search, tingkat, maxJarak }) => ({
    ...(tingkat ? { tingkat } : {}),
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
