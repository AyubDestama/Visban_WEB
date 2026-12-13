import { z } from 'zod'

export const idParamSchema = {
  params: z.object({
    id: z.coerce.number().int('ID harus bilangan bulat').positive('ID harus lebih dari 0'),
  }),
}

export const queryDestinasiSchema = {
  query: z.object({
    search: z.string().max(100).optional(),
    tingkat: z.enum(['mudah', 'sedang', 'sulit']).optional(),
    kabupaten: z.string().max(60).optional(),
    maxJarak: z.coerce.number().int().positive().optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(50),
  }),
}

const gunungBody = z.object({
  nama: z.string().min(3, 'Nama minimal 3 karakter').max(100),
  lokasi: z.string().min(3, 'Lokasi minimal 3 karakter').max(120),
  ketinggian: z.coerce.number().int().min(100).max(9000),
  jarak: z.coerce.number().int().min(1).max(1000),
  tingkat: z.enum(['mudah', 'sedang', 'sulit']),
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
  deskripsi: z.string().min(10, 'Deskripsi minimal 10 karakter').max(1000),
})

export const createGunungSchema = {
  body: gunungBody,
}

export const updateGunungSchema = {
  ...idParamSchema,
  body: gunungBody.partial().refine((obj) => Object.keys(obj).length > 0, {
    message: 'Minimal satu field harus diisi untuk pembaruan',
  }),
}

const pantaiBody = z.object({
  nama: z.string().min(3, 'Nama minimal 3 karakter').max(100),
  lokasi: z.string().min(3, 'Lokasi minimal 3 karakter').max(120),
  kabupaten: z.string().min(2, 'Kabupaten minimal 2 karakter').max(60).toLowerCase(),
  jarak: z.coerce.number().int().min(1).max(1000),
  keunggulan: z.string().min(5, 'Keunggulan minimal 5 karakter').max(200),
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
  deskripsi: z.string().min(10, 'Deskripsi minimal 10 karakter').max(1000),
})

export const createPantaiSchema = {
  body: pantaiBody,
}

export const updatePantaiSchema = {
  ...idParamSchema,
  body: pantaiBody.partial().refine((obj) => Object.keys(obj).length > 0, {
    message: 'Minimal satu field harus diisi untuk pembaruan',
  }),
}

