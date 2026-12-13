import { z } from 'zod'

export const aiRekomendasiSchema = {
  body: z.object({
    jenis: z.enum(['semua', 'gunung', 'pantai']).default('semua'),
    durasiHari: z.coerce.number().int().min(1, 'Durasi minimal 1 hari').max(7, 'Durasi maksimal 7 hari').default(2),
    tingkat: z.enum(['semua', 'mudah', 'sedang', 'sulit']).default('semua'),
    jumlahOrang: z.coerce.number().int().min(1).max(20).default(2),
    minat: z
      .string()
      .min(3, 'Ceritakan singkat minat perjalanan Anda (minimal 3 karakter)')
      .max(400, 'Minat maksimal 400 karakter'),
  }),
}

