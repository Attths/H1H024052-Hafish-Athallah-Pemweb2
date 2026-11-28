import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { simpanMahasiswa } from '../api/layananMahasiswa'
import { konfigurasiAktif, normalisasiGalat } from '../api/konfigurasiBackend'

const DAFTAR_PRODI = [
  { id: 1, kode: 'TK', nama: 'Teknik Komputer' },
  { id: 2, kode: 'IF', nama: 'Informatika' },
  { id: 3, kode: 'TE', nama: 'Teknik Elektro' },
]

export default function TambahMahasiswa() {
  const [programStudiId, setProgramStudiId] = useState('1')
  const [nim, setNim] = useState('')
  const [nama, setNama] = useState('')
  const [email, setEmail] = useState('')
  const [angkatan, setAngkatan] = useState('')
  const [ipk, setIpk] = useState('')
  const [aktif, setAktif] = useState(true)

  const [sedangMenyimpan, setSedangMenyimpan] = useState(false)
  const [pesanGalat, setPesanGalat] = useState('')
  const [galatField, setGalatField] = useState({})

  const navigasi = useNavigate()

  async function tanganiKirim(peristiwa) {
    peristiwa.preventDefault()
    setPesanGalat('')
    setGalatField({})
    setSedangMenyimpan(true)
    const payload = {
      program_studi_id: Number(programStudiId),
      nim: nim.trim(),
      nama: nama.trim(),
      email: email.trim(),
      angkatan: angkatan === '' ? 0 : Number(angkatan),
      ipk: ipk === '' ? 0 : Number(ipk),
      aktif,
    }
    try {
      const hasil = await simpanMahasiswa(payload)
      navigasi('/mahasiswa', { state: { pesanSukses: hasil.pesan || 'Data berhasil ditambahkan' } })
    } catch (galat) {
      const hasilGalat = normalisasiGalat(galat)
      setPesanGalat(hasilGalat.pesan)
      setGalatField(hasilGalat.galatField)
    } finally {
      setSedangMenyimpan(false)
    }
  }

  function ErrField({ nama: n }) {
    const daftar = galatField[n]
    if (!daftar?.length) return null
    return <span className="field-error">{daftar.join(', ')}</span>
  }

  return (
    <div className="form-page">
      {/* Top Bar */}
      <header className="top-bar">
        <span className="top-bar-brand">Sistem Mahasiswa</span>
        <div className="top-bar-actions">
          <span className="badge badge-blue">{konfigurasiAktif.nama}</span>
          <Link to="/mahasiswa">
            <button className="btn btn-outline">← Kembali</button>
          </Link>
        </div>
      </header>

      <div className="form-content">
        <div className="page-header" style={{ marginBottom: 24 }}>
          <div className="page-header-left">
            <h1>Tambah Mahasiswa</h1>
            <small>Isi formulir berikut untuk mendaftarkan mahasiswa baru</small>
          </div>
        </div>

        {pesanGalat && (
          <div className="alert alert-error">{pesanGalat}</div>
        )}

        <div className="card">
          <div className="card-body">
            <form onSubmit={tanganiKirim} noValidate>
              {/* Program Studi */}
              <div className="form-group">
                <label htmlFor="program_studi_id">Program Studi</label>
                <select
                  id="program_studi_id"
                  value={programStudiId}
                  onChange={(e) => setProgramStudiId(e.target.value)}
                >
                  {DAFTAR_PRODI.map((p) => (
                    <option key={p.id} value={p.id}>{p.kode} — {p.nama}</option>
                  ))}
                </select>
                <ErrField nama="program_studi_id" />
              </div>

              {/* NIM */}
              <div className="form-group">
                <label htmlFor="nim">NIM</label>
                <input
                  id="nim"
                  type="text"
                  placeholder="Contoh: H1D024001"
                  value={nim}
                  onChange={(e) => setNim(e.target.value)}
                />
                <ErrField nama="nim" />
              </div>

              {/* Nama */}
              <div className="form-group">
                <label htmlFor="nama">Nama Lengkap</label>
                <input
                  id="nama"
                  type="text"
                  placeholder="Nama sesuai KTP"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                />
                <ErrField nama="nama" />
              </div>

              {/* Email */}
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  placeholder="nama@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <ErrField nama="email" />
              </div>

              {/* Angkatan & IPK — 2 kolom */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label htmlFor="angkatan">Angkatan</label>
                  <input
                    id="angkatan"
                    type="number"
                    placeholder="2024"
                    value={angkatan}
                    onChange={(e) => setAngkatan(e.target.value)}
                  />
                  <ErrField nama="angkatan" />
                </div>

                <div className="form-group">
                  <label htmlFor="ipk">IPK</label>
                  <input
                    id="ipk"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={ipk}
                    onChange={(e) => setIpk(e.target.value)}
                  />
                  <ErrField nama="ipk" />
                </div>
              </div>

              {/* Aktif */}
              <div className="form-group" style={{ marginBottom: 24 }}>
                <label
                  htmlFor="aktif"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    cursor: 'pointer',
                    fontWeight: 400,
                    color: 'var(--clr-text)',
                  }}
                >
                  <input
                    id="aktif"
                    type="checkbox"
                    checked={aktif}
                    onChange={(e) => setAktif(e.target.checked)}
                    style={{ width: 'auto', display: 'inline' }}
                  />
                  Mahasiswa Aktif
                </label>
                <ErrField nama="aktif" />
              </div>

              {/* Tombol */}
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <Link to="/mahasiswa">
                  <button type="button" className="btn btn-outline">Batal</button>
                </Link>
                <button type="submit" className="btn btn-primary" disabled={sedangMenyimpan}>
                  {sedangMenyimpan ? 'Menyimpan...' : 'Simpan Mahasiswa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
