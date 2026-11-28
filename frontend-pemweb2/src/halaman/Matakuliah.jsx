import { useEffect, useState } from 'react'
import TopBar from '../komponen/TopBar'
import { ambilDaftarMatakuliah, simpanMatakuliah, hapusMatakuliah } from '../api/layananMatakuliah'
import { normalisasiGalat } from '../api/konfigurasiBackend'

export default function Matakuliah() {
  const [daftar, setDaftar] = useState([])
  const [sedangMemuat, setSedangMemuat] = useState(false)
  const [pesanGalat, setPesanGalat] = useState('')
  const [pesanSukses, setPesanSukses] = useState('')

  const [kode, setKode] = useState('')
  const [nama, setNama] = useState('')
  const [sks, setSks] = useState('3')
  const [sedangMenyimpan, setSedangMenyimpan] = useState(false)

  async function muatData() {
    setSedangMemuat(true)
    setPesanGalat('')
    try {
      const hasil = await ambilDaftarMatakuliah()
      setDaftar(hasil)
    } catch (galat) {
      const { pesan } = normalisasiGalat(galat)
      setPesanGalat(pesan)
    } finally {
      setSedangMemuat(false)
    }
  }

  useEffect(() => {
    muatData()
  }, [])

  async function tanganiTambah(e) {
    e.preventDefault()
    setPesanGalat('')
    setPesanSukses('')
    setSedangMenyimpan(true)
    try {
      const res = await simpanMatakuliah({
        kode: kode.trim(),
        nama: nama.trim(),
        sks: Number(sks),
        semester: 5,
      })
      setPesanSukses(res.pesan || 'Mata kuliah berhasil ditambahkan')
      setKode('')
      setNama('')
      setSks('3')
      await muatData()
    } catch (galat) {
      const { pesan } = normalisasiGalat(galat)
      setPesanGalat(pesan)
    } finally {
      setSedangMenyimpan(false)
    }
  }

  async function tanganiHapus(mk) {
    if (!window.confirm(`Hapus mata kuliah ${mk.nama} (${mk.kode})?`)) return
    setPesanGalat('')
    setPesanSukses('')
    try {
      const res = await hapusMatakuliah(mk.id)
      setPesanSukses(res.pesan || 'Mata kuliah berhasil dihapus')
      await muatData()
    } catch (galat) {
      const { pesan } = normalisasiGalat(galat)
      setPesanGalat(pesan)
    }
  }

  return (
    <div className="app-shell">
      <TopBar />

      <main className="page-content">
        <div className="page-header">
          <div className="page-header-left">
            <h1>Daftar Mata Kuliah</h1>
            <small>{daftar.length} mata kuliah tersedia</small>
          </div>
        </div>

        {pesanSukses && <div className="alert alert-success">{pesanSukses}</div>}
        {pesanGalat && <div className="alert alert-error">{pesanGalat}</div>}

        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-body">
            <h3 style={{ marginBottom: 12 }}>Tambah Mata Kuliah</h3>
            <form onSubmit={tanganiTambah} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <div style={{ flex: '1 1 120px' }}>
                <label htmlFor="mk-kode">Kode</label>
                <input id="mk-kode" type="text" placeholder="IF501" value={kode} onChange={(e) => setKode(e.target.value)} required />
              </div>
              <div style={{ flex: '2 1 220px' }}>
                <label htmlFor="mk-nama">Nama Mata Kuliah</label>
                <input id="mk-nama" type="text" placeholder="Pemrograman Web II" value={nama} onChange={(e) => setNama(e.target.value)} required />
              </div>
              <div style={{ flex: '0 1 90px' }}>
                <label htmlFor="mk-sks">SKS</label>
                <input id="mk-sks" type="number" min="1" max="6" value={sks} onChange={(e) => setSks(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary" disabled={sedangMenyimpan}>
                {sedangMenyimpan ? 'Menyimpan...' : '+ Simpan'}
              </button>
            </form>
          </div>
        </div>

        <div className="tabel-wrapper">
          <table>
            <thead>
              <tr>
                <th>Kode</th>
                <th>Nama Mata Kuliah</th>
                <th>SKS</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {sedangMemuat && (
                <tr><td colSpan={4} className="empty-state">Memuat data...</td></tr>
              )}
              {!sedangMemuat && daftar.length === 0 && (
                <tr><td colSpan={4} className="empty-state">Belum ada data mata kuliah</td></tr>
              )}
              {!sedangMemuat && daftar.map((mk) => (
                <tr key={mk.id}>
                  <td><span style={{ fontFamily: 'monospace' }}>{mk.kode}</span></td>
                  <td><strong style={{ fontWeight: 500 }}>{mk.nama}</strong></td>
                  <td><span className="badge badge-blue">{mk.sks} SKS</span></td>
                  <td>
                    <button className="btn btn-ghost-danger" onClick={() => tanganiHapus(mk)}>
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}
