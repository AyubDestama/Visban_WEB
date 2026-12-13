import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const logo = import.meta.env.BASE_URL + 'img/Ayam_Icikiwir.jpeg'

export default function AppHeader() {
  const menu = useRef(null)
  const [terbuka, setTerbuka] = useState(false)
  const { pathname } = useLocation()
  const { user, sudahMasuk, keluar } = useAuth()

  useEffect(() => {
    if (menu.current) menu.current.open = false
    setTerbuka(false)
  }, [pathname])

  return (
    <header className="site-header">
      <div className="brand">
        <img src={logo} alt="Logo Visit Indonesia" width="60" height="60" />
        <Link to="/" className="brand-link"><h1>Visit Indonesia</h1></Link>
      </div>

      <button type="button" className="burger" aria-label={terbuka ? 'Tutup menu' : 'Buka menu'} aria-expanded={terbuka} aria-controls="nav-utama" onClick={() => setTerbuka((o) => !o)}>
        <span className="burger-garis" aria-hidden="true" />
      </button>

      <nav id="nav-utama" className={terbuka ? 'terbuka' : ''} aria-label="Navigasi utama">
        <ul>
          <li>
            <details ref={menu}>
              <summary>Destinasi</summary>
              <ul>
                <li><NavLink to="/pantai">Pantai</NavLink></li>
                <li><NavLink to="/gunung">Gunung</NavLink></li>
              </ul>
            </details>
          </li>
          <li><NavLink to="/rencanakan">Rencanakan</NavLink></li>
          <li><NavLink to="/asisten-ai">Asisten AI</NavLink></li>
          <li><NavLink to="/rencana-saya">Rencana Saya</NavLink></li>
          <li><NavLink to="/informasi">Informasi</NavLink></li>
          {sudahMasuk ? (
            <li className="nav-auth-group">
              <span className="catatan-kecil">{user.nama}</span>
              <button type="button" className="tombol-keluar" onClick={keluar}>Keluar</button>
            </li>
          ) : (
            <li><NavLink to="/masuk">Masuk</NavLink></li>
          )}
        </ul>
      </nav>
    </header>
  )
}
