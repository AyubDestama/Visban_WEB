import { apiRequest } from '../api.js'

export function mintaRekomendasiAI(payload, signal) {
  return apiRequest('/ai/rekomendasi', {
    method: 'POST',
    body: payload,
    signal,
  })
}

