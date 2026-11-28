import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ambilDaftarMahasiswa, hapusMahasiswa } from '../api/layananMahasiswa'
import { logout } from '../api/layananAuth'
import { konfigurasiAktif, normalisasiGalat } from '../api/konfigurasiBackend'

export default function DaftarMahasiswa() {
  const [daftar, setDaftar] = useState([])
  const [meta, setMeta] = useState(null)
  const [halaman, setHalaman] = useState(1)
  const [cari, setCari] = useState('')
  const [sedangMemuat, setSedangMemuat] = useState(false)
  const [pesanGalat, setPesanGalat] = useState('')
  const [pesanSukses, setPesanSukses] = useState('')
  const [kunciMuatUlang, setKunciMuatUlang] = useState(0)
  const [calonHapus, setCalonHapus] = useState(null)
  const [sedangMenghapus, setSedangMenghapus] = useState(false)

  const lokasi = useLocation()
  const navigasi = useNavigate()

  useEffect(() => {
    if (lokasi.state?.pesanSukses) {
      setPesanSukses(lokasi.state.pesanSukses)
      navigasi(lokasi.pathname, { replace: true, state: null })
    }
  }, [lokasi, navigasi])

  useEffect(() => {
    let dibatalkan = false
    async function muatData() {
      setSedangMemuat(true)
      setPesanGalat('')
      try {
        const hasil = await ambilDaftarMahasiswa({ halaman, cari, perHalaman: 10 })
        if (!dibatalkan) { setDaftar(hasil.data); setMeta(hasil.meta) }
      } catch (galat) {
        if (!dibatalkan) {
          const { pesan } = normalisasiGalat(galat)
          setPesanGalat(pesan || 'Gagal memuat data')
        }
      } finally {
        if (!dibatalkan) setSedangMemuat(false)
      }
    }
    const penunda = setTimeout(muatData, 400)
    return () => { dibatalkan = true; clearTimeout(penunda) }
  }, [halaman, cari, kunciMuatUlang])

  async function konfirmasiHapus() {
    if (!calonHapus) return
    setSedangMenghapus(true)
    setPesanGalat('')
    setPesanSukses('')
    try {
      const hasil = await hapusMahasiswa(calonHapus.id)
      setPesanSukses(hasil.pesan || 'Data berhasil dihapus')
      setCalonHapus(null)
      if (daftar.length === 1 && halaman > 1) setHalaman(halaman - 1)
      else setKunciMuatUlang((v) => v + 1)
    } catch (galat) {
      const { pesan } = normalisasiGalat(galat)
      setPesanGalat(pesan)
      setCalonHapus(null)
    } finally {
      setSedangMenghapus(false)
    }
  }

  async function tanganiLogout() {
    try { await logout() } catch { /* tetap logout */ } finally {
      sessionStorage.removeItem('token')
      navigasi('/login', { replace: true })
    }
  }

  return (
    <div className="app-shell">
      {/* Top Bar */}
      <header className="top-bar">
        <span className="top-bar-brand">Sistem Mahasiswa</span>
        <div className="top-bar-actions">
          <span className="badge badge-blue">{konfigurasiAktif.nama}</span>
          <Link to="/mahasiswa/tambah">
            <button className="btn btn-primary">+ Tambah</button>
          </Link>
          <button className="btn btn-outline" onClick={tanganiLogout}>Keluar</button>
        </div>
      </header>

      <main className="page-content">
        {/* Header Halaman */}
        <div className="page-header">
          <div className="page-header-left">
            <h1>Daftar Mahasiswa</h1>
            {meta && (
              <small>{meta.total} mahasiswa terdaftar</small>
            )}
          </div>
        </div>

        {/* Toolbar Pencarian */}
        <div className="toolbar">
          <input
            type="search"
            className="search-input"
            placeholder="Cari nama atau NIM..."
            value={cari}
            onChange={(e) => { setHalaman(1); setCari(e.target.value) }}
          />
        </div>

        {/* Notifikasi */}
        {pesanSukses && <div className="alert alert-success">{pesanSukses}</div>}
        {pesanGalat  && <div className="alert alert-error">{pesanGalat}</div>}

        {/* Tabel */}
        <div className="tabel-wrapper">
          <table>
            <thead>
              <tr>
                <th>NIM</th>
                <th>Nama</th>
                <th>Angkatan</th>
                <th>IPK</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {sedangMemuat && (
                <tr>
                  <td colSpan={6} className="empty-state">Memuat data...</td>
                </tr>
              )}

              {!sedangMemuat && daftar.length === 0 && (
                <tr>
                  <td colSpan={6} className="empty-state">Tidak ada data mahasiswa</td>
                </tr>
              )}

              {!sedangMemuat && daftar.map((m) => (
                <tr key={m.id}>
                  <td>
                    <span style={{ fontFamily: 'monospace', fontSize: '.85rem', color: 'var(--clr-text-mute)' }}>
                      {m.nim}
                    </span>
                  </td>
                  <td><strong style={{ fontWeight: 500 }}>{m.nama}</strong></td>
                  <td>{m.angkatan}</td>
                  <td>
                    <span
                      className={`badge ${
                        m.ipk >= 3.5 ? 'badge-green' : m.ipk >= 2.5 ? 'badge-blue' : 'badge-gray'
                      }`}
                    >
                      {Number(m.ipk).toFixed(2)}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${m.aktif ? 'badge-green' : 'badge-gray'}`}>
                      {m.aktif ? 'Aktif' : 'Non-aktif'}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn btn-ghost-danger"
                      onClick={() => setCalonHapus(m)}
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Paginasi */}
        {meta && meta.total_halaman > 1 && (
          <div className="paginasi">
            <button
              className="btn btn-outline"
              onClick={() => setHalaman(halaman - 1)}
              disabled={halaman <= 1}
              style={{ padding: '6px 12px' }}
            >
              ← Sebelumnya
            </button>
            <span>Halaman {meta.halaman} dari {meta.total_halaman}</span>
            <button
              className="btn btn-outline"
              onClick={() => setHalaman(halaman + 1)}
              disabled={meta.halaman >= meta.total_halaman}
              style={{ padding: '6px 12px' }}
            >
              Berikutnya →
            </button>
          </div>
        )}
      </main>

      {/* Modal Konfirmasi Hapus */}
      {calonHapus && (
        <div className="modal-overlay" onClick={() => !sedangMenghapus && setCalonHapus(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h2>Hapus Mahasiswa</h2>
            <p>
              Yakin ingin menghapus data{' '}
              <strong>{calonHapus.nama}</strong>
              {' '}({calonHapus.nim})? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="modal-actions">
              <button
                className="btn btn-outline"
                onClick={() => setCalonHapus(null)}
                disabled={sedangMenghapus}
              >
                Batal
              </button>
              <button
                className="btn btn-danger"
                onClick={konfirmasiHapus}
                disabled={sedangMenghapus}
              >
                {sedangMenghapus ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
