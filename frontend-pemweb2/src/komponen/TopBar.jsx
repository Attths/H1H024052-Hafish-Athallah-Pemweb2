import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { logout } from '../api/layananAuth'
import { konfigurasiAktif } from '../api/konfigurasiBackend'
import { cekStatusSemuaBackend } from '../api/layananStatus'

export default function TopBar({ aksiTambahan = null }) {
  const [statusBackend, setStatusBackend] = useState({ laravel: null, fiber: null })
  const lokasi = useLocation()
  const navigasi = useNavigate()

  useEffect(() => {
    let aktif = true
    cekStatusSemuaBackend().then((hasil) => {
      if (aktif) setStatusBackend(hasil)
    })
    return () => { aktif = false }
  }, [])

  async function tanganiLogout() {
    try { await logout() } catch { /* tetap logout lokal */ } finally {
      sessionStorage.removeItem('token')
      navigasi('/login', { replace: true })
    }
  }

  function badgeStatus(nama, aktif) {
    const kelas = aktif === null ? 'badge-gray' : aktif ? 'badge-green' : 'badge-gray'
    const label = aktif === null ? '...' : aktif ? 'Aktif' : 'Mati'
    return (
      <span className={`badge ${kelas}`} title={`Status API ${nama}`}>
        {nama}: {label}
      </span>
    )
  }

  const diMahasiswa = lokasi.pathname.startsWith('/mahasiswa')
  const diMatakuliah = lokasi.pathname.startsWith('/matakuliah')

  return (
    <header className="top-bar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <span className="top-bar-brand">Sistem Mahasiswa</span>
        <nav style={{ display: 'flex', gap: 8 }}>
          <Link to="/mahasiswa">
            <button className={`btn ${diMahasiswa ? 'btn-primary' : 'btn-outline'}`} style={{ padding: '6px 12px' }}>
              Mahasiswa
            </button>
          </Link>
          <Link to="/matakuliah">
            <button className={`btn ${diMatakuliah ? 'btn-primary' : 'btn-outline'}`} style={{ padding: '6px 12px' }}>
              Mata Kuliah
            </button>
          </Link>
        </nav>
      </div>

      <div className="top-bar-actions">
        {badgeStatus('Laravel', statusBackend.laravel)}
        {badgeStatus('Fiber', statusBackend.fiber)}
        <span className="badge badge-blue">Aktif: {konfigurasiAktif.nama}</span>
        {aksiTambahan}
        <button className="btn btn-outline" onClick={tanganiLogout}>Keluar</button>
      </div>
    </header>
  )
}
