import { useState } from 'react'
import { mintaRekomendasiAI } from '../services/ai.js'
import '../assets/detail-destinasi.css'
import '../assets/fitur-baru.css'

export default function AsistenAI() {
  const [form, setForm] = useState({
    jenis: 'semua',
    durasiHari: 2,
    tingkat: 'semua',
    jumlahOrang: 2,
    minat: '',
  })
  const [hasil, setHasil] = useState(null)
  const [loading, setLoading] = useState(false)
  const [galat, setGalat] = useState('')

  function ubah(e) {
    const { name, value } = e.target
    setForm((f) => ({
      ...f,
      [name]: value,
      ...(name === 'jenis' && value === 'pantai' ? { tingkat: 'semua' } : {}),
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setGalat('')
    setLoading(true)
    try {
      const data = await mintaRekomendasiAI({
        ...form,
        durasiHari: Number(form.durasiHari),
        jumlahOrang: Number(form.jumlahOrang),
      })
      setHasil(data)
    } catch (err) {
      setGalat(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="halaman">
      <h2>Asisten Itinerary AI (Groq LLM)</h2>
      <p>
        Ceritakan preferensi perjalanan Anda. AI akan menyusun rekomendasi destinasi gunung &amp; pantai
        serta jadwal harian berdasarkan data resmi Visit Bandung.
      </p>

      <form className="form-rencana" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="kolom">
            <label htmlFor="ai-jenis">Jenis destinasi</label>
            <select id="ai-jenis" name="jenis" value={form.jenis} onChange={ubah}>
              <option value="semua">Gunung &amp; Pantai</option>
              <option value="gunung">Khusus Gunung</option>
              <option value="pantai">Khusus Pantai</option>
            </select>
          </div>

          <div className="kolom">
            <label htmlFor="ai-durasi">Durasi (hari)</label>
            <input
              id="ai-durasi"
              name="durasiHari"
              type="number"
              min="1"
              max="7"
              value={form.durasiHari}
              onChange={ubah}
            />
          </div>

          <div className="kolom">
            <label htmlFor="ai-tingkat">Tingkat pendakian</label>
            <select
              id="ai-tingkat"
              name="tingkat"
              value={form.tingkat}
              onChange={ubah}
              disabled={form.jenis === 'pantai'}
            >
              <option value="semua">Semua tingkat</option>
              <option value="mudah">Mudah</option>
              <option value="sedang">Sedang</option>
              <option value="sulit">Sulit</option>
            </select>
          </div>

          <div className="kolom">
            <label htmlFor="ai-jumlah">Jumlah orang</label>
            <input
              id="ai-jumlah"
              name="jumlahOrang"
              type="number"
              min="1"
              max="20"
              value={form.jumlahOrang}
              onChange={ubah}
            />
          </div>
        </div>

        <div className="kolom">
          <label htmlFor="ai-minat">Preferensi &amp; minat perjalanan *</label>
          <textarea
            id="ai-minat"
            name="minat"
            rows="3"
            required
            minLength={3}
            maxLength={400}
            value={form.minat}
            onChange={ubah}
            placeholder="Contoh: Ingin camping santai di tempat sejuk, lihat sunrise, dan tidak terlalu jauh dari kota Bandung."
          />
        </div>

        {galat && <p className="pesan-galat" role="alert">{galat}</p>}

        <button type="submit" className="tombol" disabled={loading}>
          {loading ? 'Menyusun rekomendasi AI...' : 'Buat Rekomendasi AI'}
        </button>
      </form>

      {hasil && (
        <section className="hasil-ai" aria-live="polite">
          <h3 className="judul-bagian">Hasil Rekomendasi AI</h3>
          <p className="ai-ringkasan">{hasil.ringkasan}</p>

          {Array.isArray(hasil.destinasiDisarankan) && hasil.destinasiDisarankan.length > 0 && (
            <>
              <h4>Destinasi yang Disarankan</h4>
              <ul className="ai-grid">
                {hasil.destinasiDisarankan.map((d, idx) => (
                  <li key={idx} className="ai-kartu">
                    <span className="rencana-lencana">{d.jenis || 'destinasi'}</span>
                    <h5>{d.nama}</h5>
                    <p>{d.alasan}</p>
                    {d.estimasiAktivitas && <p className="catatan-kecil">Estimasi: {d.estimasiAktivitas}</p>}
                  </li>
                ))}
              </ul>
            </>
          )}

          {Array.isArray(hasil.itinerary) && hasil.itinerary.length > 0 && (
            <>
              <h4>Rencana Perjalanan Harian</h4>
              <div className="ai-itinerary">
                {hasil.itinerary.map((day, idx) => (
                  <article key={idx} className="ai-hari">
                    <h5>Hari {day.hari}: {day.judul}</h5>
                    <ul>
                      {(day.kegiatan || []).map((k, i) => (
                        <li key={i}>{k}</li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </>
          )}

          {Array.isArray(hasil.tips) && hasil.tips.length > 0 && (
            <>
              <h4>Tips Perjalanan</h4>
              <ul className="ai-tips">
                {hasil.tips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </>
          )}

          <p className="catatan-kecil">Dihasilkan oleh model Groq: {hasil.model}</p>
        </section>
      )}
    </main>
  )
}

