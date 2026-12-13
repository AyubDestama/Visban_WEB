import { Suspense, lazy, useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import AppHeader from './components/AppHeader.jsx'
import AppFooter from './components/AppFooter.jsx'

const Beranda = lazy(() => import('./pages/Beranda.jsx'))
const Rencanakan = lazy(() => import('./pages/Rencanakan.jsx'))
const Informasi = lazy(() => import('./pages/Informasi.jsx'))
const Gunung = lazy(() => import('./pages/Gunung.jsx'))
const Pantai = lazy(() => import('./pages/Pantai.jsx'))
const DetailGunung = lazy(() => import('./pages/DetailGunung.jsx'))
const DetailPantai = lazy(() => import('./pages/DetailPantai.jsx'))
const AsistenAI = lazy(() => import('./pages/AsistenAI.jsx'))
const RencanaSaya = lazy(() => import('./pages/RencanaSaya.jsx'))
const Masuk = lazy(() => import('./pages/Masuk.jsx'))
const Daftar = lazy(() => import('./pages/Daftar.jsx'))

const JUDUL = {
  '/': 'Beranda',
  '/rencanakan': 'Rencanakan Perjalanan Anda',
  '/informasi': 'Informasi Perjalanan',
  '/gunung': 'Destinasi Gunung',
  '/pantai': 'Destinasi Pantai',
  '/asisten-ai': 'Asisten Itinerary AI',
  '/rencana-saya': 'Rencana Kunjungan Saya',
  '/masuk': 'Masuk',
  '/daftar': 'Daftar Akun',
}

export default function App() {
  const { pathname } = useLocation()

  useEffect(() => {
    const judul = JUDUL[pathname] ?? (pathname.startsWith('/gunung/') ? 'Detail Gunung' : 'Detail Pantai')
    document.title = `${judul} - Visit Indonesia`
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <AppHeader />
      <Suspense fallback={<main className="halaman"><p>Memuat halaman...</p></main>}>
        <Routes>
          <Route path="/" element={<Beranda />} />
          <Route path="/rencanakan" element={<Rencanakan />} />
          <Route path="/informasi" element={<Informasi />} />
          <Route path="/gunung" element={<Gunung />} />
          <Route path="/gunung/:id" element={<DetailGunung />} />
          <Route path="/pantai" element={<Pantai />} />
          <Route path="/pantai/:id" element={<DetailPantai />} />
          <Route path="/asisten-ai" element={<AsistenAI />} />
          <Route path="/rencana-saya" element={<RencanaSaya />} />
          <Route path="/masuk" element={<Masuk />} />
          <Route path="/daftar" element={<Daftar />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <AppFooter />
    </>
  )
}
