import { describe, expect, it, vi } from 'vitest'

vi.mock('../src/config/prisma.js', () => ({
  default: {
    gunung: {
      findMany: vi.fn().mockResolvedValue([
        { id: 1, nama: 'Gunung Manglayang', lokasi: 'Bandung / Sumedang', ketinggian: 1818, jarak: 25, tingkat: 'mudah' },
      ]),
    },
    pantai: {
      findMany: vi.fn().mockResolvedValue([
        { id: 1, nama: 'Pantai Sayang Heulang', lokasi: 'Pameungpeuk, Garut', kabupaten: 'garut', jarak: 145, keunggulan: 'Hamparan pasir dan karang' },
      ]),
    },
  },
}))

import { generateRekomendasi } from '../src/services/groqService.js'
import { env } from '../src/config/env.js'

describe('Groq LLM Service', () => {
  it('menghasilkan itinerary terstruktur dari respons Groq', async () => {
    const mockClient = {
      chat: {
        completions: {
          create: vi.fn().mockResolvedValue({
            model: 'llama-3.3-70b-versatile',
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    ringkasan: 'Perjalanan santai ke Bandung Timur.',
                    destinasiDisarankan: [
                      { nama: 'Gunung Manglayang', jenis: 'gunung', alasan: 'Cocok untuk pemula', estimasiAktivitas: '4 jam' },
                    ],
                    itinerary: [{ hari: 1, judul: 'Pendakian Pagi', kegiatan: ['Berangkat pukul 05.30'] }],
                    tips: ['Bawa jaket hangat'],
                  }),
                },
              },
            ],
          }),
        },
      },
    }

    const result = await generateRekomendasi({
      jenis: 'gunung',
      durasiHari: 1,
      tingkat: 'mudah',
      jumlahOrang: 3,
      minat: 'Pendakian santai lihat sunrise',
      client: mockClient,
    })

    expect(mockClient.chat.completions.create).toHaveBeenCalledOnce()
    expect(result.ringkasan).toContain('Bandung')
    expect(result.destinasiDisarankan).toHaveLength(1)
    expect(result.model).toBe('llama-3.3-70b-versatile')
  })

  it('melakukan fallback ke model alternatif jika model utama mengembalikan 404 model_not_found', async () => {
    const create = vi
      .fn()
      .mockRejectedValueOnce({ status: 404, error: { code: 'model_not_found' }, message: 'model_not_found' })
      .mockResolvedValueOnce({
        model: 'openai/gpt-oss-120b',
        choices: [
          {
            message: {
              content: JSON.stringify({
                ringkasan: 'Rekomendasi fallback berhasil.',
                destinasiDisarankan: [],
                itinerary: [],
                tips: [],
              }),
            },
          },
        ],
      })

    const result = await generateRekomendasi({
      jenis: 'pantai',
      durasiHari: 2,
      tingkat: 'semua',
      jumlahOrang: 2,
      minat: 'Menikmati sunset di pantai selatan',
      client: { chat: { completions: { create } } },
    })

    expect(create).toHaveBeenCalledTimes(2)
    expect(result.ringkasan).toBe('Rekomendasi fallback berhasil.')
    expect(result.model).toBe('openai/gpt-oss-120b')
  })

  it('melempar ServiceUnavailableError jika API key tidak tersedia', async () => {
    const prevKey = env.groqApiKey
    env.groqApiKey = ''
    try {
      await expect(
        generateRekomendasi({
          jenis: 'semua',
          durasiHari: 2,
          tingkat: 'semua',
          jumlahOrang: 2,
          minat: 'Camping keluarga',
        }),
      ).rejects.toMatchObject({ statusCode: 503, code: 'SERVICE_UNAVAILABLE' })
    } finally {
      env.groqApiKey = prevKey
    }
  })
})

