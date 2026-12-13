import { describe, expect, it } from 'vitest'
import { sanitizeInput, sanitizeString } from '../src/utils/sanitize.js'
import { registerSchema } from '../src/validators/authValidator.js'
import { createRencanaSchema } from '../src/validators/rencanaValidator.js'

describe('Input sanitization', () => {
  it('menghapus tag HTML, karakter kontrol, dan merapikan spasi', () => {
    const dirty = '  <b>Gunung</b>\u0000 <script>alert(1)</script>Manglayang  '
    expect(sanitizeString(dirty)).toBe('Gunung alert(1)Manglayang')
  })

  it('melakukan sanitasi rekursif pada objek dan array', () => {
    const result = sanitizeInput({
      nama: '  <i>Budi</i> ',
      catatan: ['  oke <img src=x>', 123],
    })
    expect(result).toEqual({
      nama: 'Budi',
      catatan: ['oke', 123],
    })
  })
})

describe('DTO validation schemas', () => {
  it('menerima data registrasi valid dan menormalkan email ke lowercase', () => {
    const parsed = registerSchema.body.safeParse({
      nama: 'Budi Santoso',
      email: 'BUDI@Example.COM',
      password: 'Password123',
    })
    expect(parsed.success).toBe(true)
    expect(parsed.data.email).toBe('budi@example.com')
  })

  it('menolak nomor HP yang tidak diawali 08 pada rencana kunjungan', () => {
    const parsed = createRencanaSchema.body.safeParse({
      jenis: 'gunung',
      destinasiId: 1,
      destinasi: 'Gunung Manglayang',
      nama: 'Budi Santoso',
      email: 'budi@example.com',
      noHp: '0215551234',
      tanggal: '2026-12-25',
      jumlah: 3,
      catatan: '',
    })
    expect(parsed.success).toBe(false)
  })
})

