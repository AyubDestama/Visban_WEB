import { createContext, useContext, useEffect, useState } from 'react'
import { ambilProfil, loginAkun, registerAkun } from '../services/auth.js'

const AuthContext = createContext(null)
const KEY_TOKEN = 'visban_token'
const KEY_USER = 'visban_user'

function bacaStorage(key, parseJson = false) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    return parseJson ? JSON.parse(raw) : raw
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => bacaStorage(KEY_TOKEN))
  const [user, setUser] = useState(() => bacaStorage(KEY_USER, true))
  const [memeriksa, setMemeriksa] = useState(Boolean(bacaStorage(KEY_TOKEN)))

  useEffect(() => {
    if (!token) {
      setMemeriksa(false)
      return
    }
    let aktif = true
    ambilProfil(token)
      .then((res) => {
        if (!aktif) return
        setUser(res.user)
        localStorage.setItem(KEY_USER, JSON.stringify(res.user))
      })
      .catch(() => {
        if (!aktif) return
        setToken(null)
        setUser(null)
        localStorage.removeItem(KEY_TOKEN)
        localStorage.removeItem(KEY_USER)
      })
      .finally(() => {
        if (aktif) setMemeriksa(false)
      })
    return () => {
      aktif = false
    }
  }, [token])

  function simpanSesi(data) {
    setToken(data.token)
    setUser(data.user)
    localStorage.setItem(KEY_TOKEN, data.token)
    localStorage.setItem(KEY_USER, JSON.stringify(data.user))
  }

  async function masuk(payload) {
    const data = await loginAkun(payload)
    simpanSesi(data)
    return data.user
  }

  async function daftar(payload) {
    const data = await registerAkun(payload)
    simpanSesi(data)
    return data.user
  }

  function keluar() {
    setToken(null)
    setUser(null)
    localStorage.removeItem(KEY_TOKEN)
    localStorage.removeItem(KEY_USER)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        memeriksa,
        sudahMasuk: Boolean(token && user),
        masuk,
        daftar,
        keluar,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus digunakan di dalam AuthProvider')
  return ctx
}

