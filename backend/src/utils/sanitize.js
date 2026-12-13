/**
 * Membersihkan string input dari karakter kontrol dan tag HTML sederhana
 * serta merapikan spasi berlebih untuk mencegah injeksi XSS dasar.
 */
export function sanitizeString(value) {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<[^>]*>/g, '')
    .trim()
}

/**
 * Melakukan sanitasi rekursif pada objek/array/string sebelum validasi DTO.
 */
export function sanitizeInput(data) {
  if (typeof data === 'string') return sanitizeString(data)
  if (Array.isArray(data)) return data.map((item) => sanitizeInput(item))
  if (data !== null && typeof data === 'object') {
    const clean = {}
    for (const [key, val] of Object.entries(data)) {
      clean[key] = sanitizeInput(val)
    }
    return clean
  }
  return data
}

