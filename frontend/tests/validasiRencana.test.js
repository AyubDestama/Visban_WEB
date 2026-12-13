import { describe, expect, it } from 'vitest'
import { batasTanggal, validasiRencana } from '../src/utils/validasiRencana.js'

describe('validasiRencana', () => {
  const { min } = batasTanggal()

  it('mengembalikan objek kosong untuk input rencana yang valid', () => {
    const galat = validasiRencana({
      nama: 'Budi Santoso',
      email: 'budi@example.com',
      noHp: '081234567890',
      tanggal: min,
      jumlah: '4',
      catatan: 'Berangkat pagi',
      setuju: true,
    })
    expect(galat).toEqual({})
  })

  it('mendeteksi field wajib dan format yang salah', () => {
    const galat = validasiRencana({
      nama: 'A',
      email: 'bukan-email',
      noHp: '02112345',
      tanggal: '',
      jumlah: '25',
      catatan: 'x'.repeat(305),
      setuju: false,
    })
    expect(galat.nama).toBeTruthy()
    expect(galat.email).toBeTruthy()
    expect(galat.noHp).toBeTruthy()
    expect(galat.tanggal).toBeTruthy()
    expect(galat.jumlah).toBeTruthy()
    expect(galat.catatan).toBeTruthy()
    expect(galat.setuju).toBeTruthy()
  })
})

