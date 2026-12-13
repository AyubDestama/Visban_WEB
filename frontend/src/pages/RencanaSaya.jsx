import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import useApi from '../hooks/useApi.js'
import FormRencanaKunjungan from '../components/detail/FormRencanaKunjungan.jsx'
import { ambilDaftarRencana, hapusRencana, perbaruiRencana } from '../services/rencana.js'
import '../assets/detail-destinasi.css'
import '../assets/fitur-baru.css'

export default function RencanaSaya() {
  const { user, token, sudahMasuk, memeriksa } = useAuth()
  const gunungApi = useApi('/gunung')
  const pantaiApi = useApi('/pantai')

  const [daftar, setDaftar] = useState([])
  const [loading, setLoading] = useState(false)
  const [galat, setGalat] = useState('')
  const [editId, setEditId] = useState(null)
  const [formEdit, setFormEdit] = useState({ tanggal: '', jumlah: 1, noHp: '', catatan: '' })
  const [pesanSukses, setPesanSukses] = useState('')

  const [bukaFormBaru, setBukaFormBaru] = useState(false)
  const [jenisBaru, setJenisBaru] = useState('gunung')
  const [destinasiIdBaru, setDestinasiIdBaru] = useState('')

  const daftarDestinasi = jenisBaru === 'gunung' ? (gunungApi.data ?? []) : (pantaiApi.data ?? [])
  const destinasiTerpilih =
    daftarDestinasi.find((d) => String(d.id) === String(destinasiIdBaru)) || daftarDestinasi[0] || null

  const muatData = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setGalat('')
    try {
      const res = await ambilDaftarRencana(token)
      setDaftar(res.data || [])
    } catch (err) {
      setGalat(err.message)
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    if (sudahMasuk) {
      muatData()
    }
  }, [sudahMasuk, muatData])

  function mulaiEdit(item) {
    setEditId(item.id)
    setFormEdit({
      tanggal: item.tanggal,
      jumlah: item.jumlah,
      noHp: item.noHp,
      catatan: item.catatan || '',
    })
    setPesanSukses('')
    setGalat('')
  }

  async function simpanEdit(e, id) {
    e.preventDefault()
    setGalat('')
    try {
      const updated = await perbaruiRencana(
        id,
        {
          tanggal: formEdit.tanggal,
          jumlah: Number(formEdit.jumlah),
          noHp: formEdit.noHp,
          catatan: formEdit.catatan,
        },
        token,
      )
      setDaftar((prev) => prev.map((r) => (r.id === id ? updated : r)))
      setEditId(null)
      setPesanSukses('Rencana kunjungan berhasil diperbarui.')
    } catch (err) {
      setGalat(err.message)
    }
  }

  async function handleHapus(id) {
    setGalat('')
    setPesanSukses('')
    try {
      await hapusRencana(id, token)
      setDaftar((prev) => prev.filter((r) => r.id !== id))
      setPesanSukses('Rencana kunjungan berhasil dihapus.')
    } catch (err) {
      setGalat(err.message)
    }
  }

  if (memeriksa) {
    return (
      <main className="halaman">
        <p>Memeriksa sesi akun...</p>
      </main>
    )
  }

  if (!sudahMasuk) {
    return (
      <main className="halaman">
        <h2>Rencana Kunjungan Saya</h2>
        <p>Anda belum masuk ke akun.</p>
        <div className="info-auth-banner">
          <p>
            Silakan <Link to="/masuk">Masuk</Link> atau <Link to="/daftar">Daftar</Link> untuk membuat, melihat, dan mengelola
            rencana perjalanan Anda.
          </p>
        </div>
      </main>
    )
  }

  return (
    <main className="halaman">
      <div className="rencana-header-bar">
        <div>
          <h2>Rencana Kunjungan Saya</h2>
          <p>
            Halo, <strong>{user.nama}</strong> ({user.email}). Buat dan kelola jadwal kunjungan gunung &amp; pantai Anda.
          </p>
        </div>
        <button
          type="button"
          className="tombol"
          onClick={() => {
            setBukaFormBaru((b) => !b)
            setPesanSukses('')
          }}
        >
          {bukaFormBaru ? 'Tutup Form' : '+ Buat Rencana Baru'}
        </button>
      </div>

      {bukaFormBaru && (
        <section className="panel-buat-rencana" aria-label="Buat rencana kunjungan baru">
          <div className="form-grid">
            <div className="kolom">
              <label htmlFor="pilih-jenis-rencana">Jenis destinasi</label>
              <select
                id="pilih-jenis-rencana"
                value={jenisBaru}
                onChange={(e) => {
                  setJenisBaru(e.target.value)
                  setDestinasiIdBaru('')
                }}
              >
                <option value="gunung">Gunung</option>
                <option value="pantai">Pantai</option>
              </select>
            </div>

            <div className="kolom">
              <label htmlFor="pilih-destinasi-rencana">Pilih destinasi</label>
              <select
                id="pilih-destinasi-rencana"
                value={destinasiTerpilih ? String(destinasiTerpilih.id) : ''}
                onChange={(e) => setDestinasiIdBaru(e.target.value)}
                disabled={daftarDestinasi.length === 0}
              >
                {daftarDestinasi.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.nama} ({d.lokasi})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {destinasiTerpilih ? (
            <FormRencanaKunjungan
              key={`${jenisBaru}-${destinasiTerpilih.id}`}
              jenis={jenisBaru}
              destinasi={destinasiTerpilih}
              onBerhasil={(baru) => {
                setDaftar((prev) => [baru, ...prev])
                setPesanSukses(`Rencana ke ${baru.destinasi} berhasil disimpan.`)
              }}
            />
          ) : (
            <p>Memuat daftar destinasi...</p>
          )}
        </section>
      )}

      {pesanSukses && <p className="pesan-berhasil" role="status">{pesanSukses}</p>}
      {galat && <p className="pesan-galat" role="alert">{galat}</p>}
      {loading && <p>Memuat daftar rencana...</p>}

      {!loading && daftar.length === 0 && (
        <div className="rencana-kosong">
          <p>Belum ada rencana kunjungan tersimpan.</p>
          <button type="button" className="tombol" onClick={() => setBukaFormBaru(true)}>
            + Buat Rencana Sekarang
          </button>
        </div>
      )}

      {!loading && daftar.length > 0 && (
        <ul className="daftar-rencana-saya">
          {daftar.map((item) => (
            <li key={item.id} className="kartu-rencana-saya">
              <div className="kartu-rencana-header">
                <div>
                  <span className="rencana-lencana">{item.jenis.toUpperCase()}</span>
                  <h3>
                    <Link to={`/${item.jenis}/${item.destinasiId}`}>{item.destinasi}</Link>
                  </h3>
                </div>
                <span className="catatan-kecil">ID #{item.id}</span>
              </div>

              {editId === item.id ? (
                <form className="form-edit-rencana" onSubmit={(e) => simpanEdit(e, item.id)}>
                  <div className="form-grid">
                    <div className="kolom">
                      <label htmlFor={`tgl-${item.id}`}>Tanggal</label>
                      <input
                        id={`tgl-${item.id}`}
                        type="date"
                        required
                        value={formEdit.tanggal}
                        onChange={(e) => setFormEdit((f) => ({ ...f, tanggal: e.target.value }))}
                      />
                    </div>
                    <div className="kolom">
                      <label htmlFor={`jml-${item.id}`}>Jumlah orang</label>
                      <input
                        id={`jml-${item.id}`}
                        type="number"
                        min="1"
                        max="20"
                        required
                        value={formEdit.jumlah}
                        onChange={(e) => setFormEdit((f) => ({ ...f, jumlah: e.target.value }))}
                      />
                    </div>
                    <div className="kolom">
                      <label htmlFor={`hp-${item.id}`}>No. HP</label>
                      <input
                        id={`hp-${item.id}`}
                        type="tel"
                        required
                        value={formEdit.noHp}
                        onChange={(e) => setFormEdit((f) => ({ ...f, noHp: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div className="kolom">
                    <label htmlFor={`cat-${item.id}`}>Catatan</label>
                    <textarea
                      id={`cat-${item.id}`}
                      rows="2"
                      maxLength={300}
                      value={formEdit.catatan}
                      onChange={(e) => setFormEdit((f) => ({ ...f, catatan: e.target.value }))}
                    />
                  </div>
                  <div className="aksi-kartu">
                    <button type="submit" className="tombol">Simpan</button>
                    <button type="button" className="tombol tombol-garis" onClick={() => setEditId(null)}>Batal</button>
                  </div>
                </form>
              ) : (
                <>
                  <p>
                    <strong>Tanggal:</strong> {item.tanggal} · <strong>Peserta:</strong> {item.jumlah} orang ·{' '}
                    <strong>Kontak:</strong> {item.noHp}
                  </p>
                  {item.catatan && <p><strong>Catatan:</strong> {item.catatan}</p>}
                  <div className="aksi-kartu">
                    <button type="button" className="tombol tombol-garis" onClick={() => mulaiEdit(item)}>Ubah</button>
                    <button type="button" className="tombol tombol-bahaya" onClick={() => handleHapus(item.id)}>Hapus</button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
