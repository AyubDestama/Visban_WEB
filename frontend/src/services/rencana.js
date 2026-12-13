import { apiRequest } from '../api.js'

export function kirimRencana(rencana, token) {
  return apiRequest('/rencana', {
    method: 'POST',
    body: rencana,
    token,
  })
}

export function ambilDaftarRencana(token, { jenis, page = 1, limit = 20 } = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) })
  if (jenis) params.set('jenis', jenis)
  return apiRequest(`/rencana?${params.toString()}`, { token })
}

export function perbaruiRencana(id, payload, token) {
  return apiRequest(`/rencana/${id}`, {
    method: 'PATCH',
    body: payload,
    token,
  })
}

export function hapusRencana(id, token) {
  return apiRequest(`/rencana/${id}`, {
    method: 'DELETE',
    token,
  })
}
