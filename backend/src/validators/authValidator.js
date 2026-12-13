import { z } from 'zod'

export const registerSchema = {
  body: z.object({
    nama: z
      .string({ required_error: 'Nama wajib diisi' })
      .min(3, 'Nama minimal 3 karakter')
      .max(80, 'Nama maksimal 80 karakter'),
    email: z
      .string({ required_error: 'Email wajib diisi' })
      .email('Format email tidak valid')
      .toLowerCase(),
    password: z
      .string({ required_error: 'Password wajib diisi' })
      .min(6, 'Password minimal 6 karakter')
      .max(72, 'Password maksimal 72 karakter'),
  }),
}

export const loginSchema = {
  body: z.object({
    email: z
      .string({ required_error: 'Email wajib diisi' })
      .email('Format email tidak valid')
      .toLowerCase(),
    password: z
      .string({ required_error: 'Password wajib diisi' })
      .min(1, 'Password wajib diisi'),
  }),
}

