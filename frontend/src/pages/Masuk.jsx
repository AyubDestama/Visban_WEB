import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import '../assets/detail-destinasi.css'
import '../assets/fitur-baru.css'

export default function Masuk() {
  const { masuk } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [galat, setGalat] = useState('')
  const [memuat, setMemuat] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setGalat('')
    setMemuat(true)
    try {
      await masuk({ email, password })
      navigate('/rencana-saya')
    } catch (err) {
      setGalat(err.message)
    } finally {
      setMemuat(false)
    }
  }

  return (
    <main className="halaman auth-container">
      <h2>Masuk ke Akun Visban</h2>
      <p>Masuk untuk menyimpan, melihat, mengubah, dan menghapus rencana perjalanan Anda.</p>

      <form className="form-rencana auth-form" onSubmit={handleSubmit}>
        <div className="kolom">
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
          />
        </div>

        <div className="kolom">
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan password"
          />
        </div>

        {galat && <p className="pesan-galat" role="alert">{galat}</p>}

        <button type="submit" className="tombol" disabled={memuat}>
          {memuat ? 'Memproses...' : 'Masuk'}
        </button>
      </form>

      <p className="auth-switch">
        Belum punya akun? <Link to="/daftar">Daftar di sini</Link>
      </p>
    </main>
  )
}

