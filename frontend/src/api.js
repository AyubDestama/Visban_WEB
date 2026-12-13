import gunungLokal from './data/gunung.json'
import pantaiLokal from './data/pantai.json'

// Alamat backend. Saat dev, '/api' diteruskan oleh proxy Vite ke http://localhost:3000.
// Saat produksi, isi VITE_API_URL (mis. https://api.contoh.com) di .env.
export const API_BASE = (import.meta.env.VITE_API_URL || '') + '/api'

// Data cadangan: dipakai jika backend tidak aktif, supaya halaman tetap bisa dibuka.
const LOKAL = { gunung: gunungLokal, pantai: pantaiLokal }

function dariLokal(path) {
  const cleanPath = path.split('?')[0]
  const [, koleksi, id] = cleanPath.split('/')
  const data = LOKAL[koleksi]
  if (!data) throw new Error('Data tidak tersedia')
  if (id === undefined) return data
  return data.find((x) => x.id === Number(id)) ?? null
}

export async function getJSON(path, signal) {
  try {
    const res = await fetch(API_BASE + path, { signal })
    if (res.status === 404) return null
    if (!res.ok) throw new Error(`Gagal memuat data (${res.status})`)
    const json = await res.json()
    if (json && Array.isArray(json.data) && 'meta' in json) {
      return json.data
    }
    return json
  } catch (e) {
    if (e.name === 'AbortError') throw e
    return dariLokal(path) // backend mati / tidak terjangkau
  }
}

export async function apiRequest(path, { method = 'GET', body, token, signal } = {}) {
  const headers = {}
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json; charset=UTF-8'
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  let res
  try {
    res = await fetch(API_BASE + path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    })
  } catch {
    throw new Error('Tidak dapat terhubung ke server backend. Pastikan server sedang berjalan.')
  }

  if (res.status === 204) return null

  const payload = await res.json().catch(() => null)
  if (!res.ok) {
    const detailMsg = payload?.details?.[0]?.message
    throw new Error(detailMsg || payload?.error || `Permintaan gagal (kode ${res.status})`)
  }
  return payload
}
