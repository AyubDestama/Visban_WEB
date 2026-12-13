import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import '../assets/detail-destinasi.css'
import '../assets/fitur-baru.css'

export default function Daftar() {
  const { daftar } = useAuth()
  const navigate = useNavigate()
  const [nama, setNama] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [galat, setGalat] = useState('')
  const [memuat, setMemuat] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setGalat('')
    setMemuat(true)
    try {
      await daftar({ nama, email, password })
      navigate('/rencana-saya')
    } catch (err) {
      setGalat(err.message)
    } finally {
      setMemuat(false)
    }
  }

  return (
    <main className="halaman auth-container">
      <h2>Daftar Akun Baru</h2>
      <p>Buat akun wisatawan untuk mengelola rencana pendakian dan kunjungan pantai.</p>

      <form className="form-rencana auth-form" onSubmit={handleSubmit}>
        <div className="kolom">
          <label htmlFor="reg-nama">Nama lengkap</label>
          <input
            id="reg-nama"
            type="text"
            required
            minLength={3}
            autoComplete="name"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Minimal 3 karakter"
          />
        </div>

        <div className="kolom">
          <label htmlFor="reg-email">Email</label>
          <input
            id="reg-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
          />
        </div>

        <div className="kolom">
          <label htmlFor="reg-password">Password</label>
          <input
            id="reg-password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimal 6 karakter"
          />
        </div>

        {galat && <p className="pesan-galat" role="alert">{galat}</p>}

        <button type="submit" className="tombol" disabled={memuat}>
          {memuat ? 'Mendaftarkan...' : 'Daftar sekarang'}
        </button>
      </form>

      <p className="auth-switch">
        Sudah punya akun? <Link to="/masuk">Masuk di sini</Link>
      </p>
    </main>
  )
}

