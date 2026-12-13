import Groq from 'groq-sdk'
import prisma from '../config/prisma.js'
import { env } from '../config/env.js'
import { ServiceUnavailableError } from '../utils/AppError.js'

const FALLBACK_MODELS = ['openai/gpt-oss-20b', 'openai/gpt-oss-120b', 'qwen/qwen3.8-27b']

let defaultClient = null

function getClient(customClient) {
  if (customClient) return customClient
  if (!env.groqApiKey) {
    throw new ServiceUnavailableError(
      'GROQ_API_KEY belum dikonfigurasi pada server. Hubungi administrator.',
    )
  }
  if (!defaultClient) {
    defaultClient = new Groq({ apiKey: env.groqApiKey })
  }
  return defaultClient
}

async function requestWithFallback(groq, payload) {
  const candidates = [...new Set([env.groqModel, ...FALLBACK_MODELS].filter(Boolean))]
  let lastError

  for (const model of candidates) {
    try {
      return await groq.chat.completions.create({ ...payload, model })
    } catch (err) {
      lastError = err
      const isModelMissing =
        err?.status === 404 ||
        err?.error?.code === 'model_not_found' ||
        String(err?.message || '').includes('model_not_found')
      if (!isModelMissing) throw err
    }
  }
  throw lastError
}

/**
 * Menghasilkan rekomendasi & itinerary wisata Bandung berbasis data database
 * menggunakan Groq LLM API.
 */
export async function generateRekomendasi({
  jenis,
  durasiHari,
  tingkat,
  jumlahOrang,
  minat,
  client,
}) {
  const groq = getClient(client)

  const [gunungList, pantaiList] = await Promise.all([
    jenis === 'pantai'
      ? Promise.resolve([])
      : prisma.gunung.findMany({
          where: tingkat !== 'semua' ? { tingkat } : undefined,
          select: { id: true, nama: true, lokasi: true, ketinggian: true, jarak: true, tingkat: true },
        }),
    jenis === 'gunung'
      ? Promise.resolve([])
      : prisma.pantai.findMany({
          select: { id: true, nama: true, lokasi: true, kabupaten: true, jarak: true, keunggulan: true },
        }),
  ])

  const systemPrompt = [
    'Anda adalah asisten perencanaan wisata alam Visit Bandung (Visban).',
    'Gunakan HANYA destinasi dari daftar data resmi yang diberikan.',
    'Balas HANYA dalam JSON valid tanpa markdown dengan struktur:',
    '{',
    '  "ringkasan": "string singkat 1-2 kalimat",',
    '  "destinasiDisarankan": [{ "nama": "string", "jenis": "gunung|pantai", "alasan": "string", "estimasiAktivitas": "string" }],',
    '  "itinerary": [{ "hari": 1, "judul": "string", "kegiatan": ["string"] }],',
    '  "tips": ["string"]',
    '}',
  ].join('\n')

  const userPrompt = JSON.stringify({
    preferensi: { jenis, durasiHari, tingkat, jumlahOrang, minat },
    dataResmi: { gunung: gunungList, pantai: pantaiList },
  })

  try {
    const completion = await requestWithFallback(groq, {
      temperature: 0.5,
      max_tokens: 1024,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    })

    const raw = completion.choices?.[0]?.message?.content || '{}'
    let parsed
    try {
      parsed = JSON.parse(raw)
    } catch {
      parsed = {
        ringkasan: raw,
        destinasiDisarankan: [],
        itinerary: [],
        tips: [],
      }
    }

    return {
      ...parsed,
      model: completion.model || env.groqModel,
      generatedAt: new Date().toISOString(),
    }
  } catch (err) {
    if (err instanceof ServiceUnavailableError) throw err
    throw new ServiceUnavailableError(`Gagal memproses rekomendasi AI via Groq: ${err.message}`)
  }
}
