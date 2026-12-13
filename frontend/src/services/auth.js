import { apiRequest } from '../api.js'

export function registerAkun(payload) {
  return apiRequest('/auth/register', { method: 'POST', body: payload })
}

export function loginAkun(payload) {
  return apiRequest('/auth/login', { method: 'POST', body: payload })
}

export function ambilProfil(token) {
  return apiRequest('/auth/me', { token })
}

