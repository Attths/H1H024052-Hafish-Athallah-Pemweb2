import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login } from '../api/layananAuth'
import { konfigurasiAktif, normalisasiGalat } from '../api/konfigurasiBackend'

export default function Login() {
  const [email, setEmail] = useState('')
  const [kataSandi, setKataSandi] = useState('')
  const [pesanGalat, setPesanGalat] = useState('')
  const [sedangMemuat, setSedangMemuat] = useState(false)

  const navigasi = useNavigate()

  async function tanganiKirim(peristiwa) {
    peristiwa.preventDefault()
    setPesanGalat('')
    setSedangMemuat(true)
    try {
      const hasil = await login(email, kataSandi)
      sessionStorage.setItem('token', hasil.data.token)
      navigasi('/mahasiswa')
    } catch (galat) {
      const { pesan } = normalisasiGalat(galat)
      setPesanGalat(pesan)
    } finally {
      setSedangMemuat(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-box">
        {/* Logo / Judul */}
        <div className="login-logo">
          <h1>Sistem Mahasiswa</h1>
          <p>Pemrograman Web 2 &nbsp;·&nbsp; {konfigurasiAktif.nama}</p>
        </div>

        {/* Kartu Form */}
        <div className="card">
          <div className="card-body">
            <h2 style={{ marginBottom: 20 }}>Masuk ke Akun</h2>

            {pesanGalat && (
              <div className="alert alert-error">{pesanGalat}</div>
            )}

            <form onSubmit={tanganiKirim} noValidate>
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  placeholder="nama@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="kata-sandi">Kata Sandi</label>
                <input
                  id="kata-sandi"
                  type="password"
                  placeholder="••••••••"
                  value={kataSandi}
                  onChange={(e) => setKataSandi(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={sedangMemuat}
                style={{ width: '100%', justifyContent: 'center', marginTop: 4, padding: '10px 16px' }}
              >
                {sedangMemuat ? 'Memproses...' : 'Masuk'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
