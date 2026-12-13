import { z } from 'zod'
import { idParamSchema } from './destinasiValidator.js'

const rencanaBody = z.object({
  jenis: z.enum(['gunung', 'pantai']),
  destinasiId: z.coerce.number().int().positive('destinasiId harus valid'),
  destinasi: z.string().min(2).max(120),
  nama: z
    .string()
    .min(3, 'Nama minimal 3 huruf')
    .max(100)
    .regex(/^[A-Za-zÀ-ɏ' .]+$/, 'Nama hanya boleh berisi huruf, spasi, titik, atau apostrof'),
  email: z.string().email('Format email belum benar').toLowerCase(),
  noHp: z
    .string()
    .transform((v) => v.replace(/[\s-]/g, ''))
    .refine((v) => /^08\d{8,11}$/.test(v), 'Nomor HP harus diawali 08 dan berisi 10-13 angka'),
  tanggal: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal harus YYYY-MM-DD'),
  jumlah: z.coerce.number().int().min(1, 'Minimal 1 orang').max(20, 'Maksimal 20 orang'),
  catatan: z.string().max(300, 'Catatan maksimal 300 karakter').optional().default(''),
})

export const createRencanaSchema = {
  body: rencanaBody,
}

export const updateRencanaSchema = {
  ...idParamSchema,
  body: rencanaBody
    .pick({ tanggal: true, jumlah: true, catatan: true, noHp: true })
    .partial()
    .refine((obj) => Object.keys(obj).length > 0, {
      message: 'Minimal satu field (tanggal, jumlah, noHp, catatan) harus diubah',
    }),
}

export const queryRencanaSchema = {
  query: z.object({
    jenis: z.enum(['gunung', 'pantai']).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  }),
}

