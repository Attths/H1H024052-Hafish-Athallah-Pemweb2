import klien from './klien'
import { konfigurasiAktif } from './konfigurasiBackend'

export async function ambilDaftarMahasiswa({ halaman = 1, cari = '', perHalaman = 10 }) {
  const params = konfigurasiAktif.siapkanParameterDaftar({
    halaman,
    cari,
    perHalaman,
  })
  const respons = await klien.get('/mahasiswa', { params })

  return konfigurasiAktif.normalisasiResponDaftar(respons.data)
}

export async function ambilDetailMahasiswa(id) {
  const respons = await klien.get(`/mahasiswa/${id}`)

  return respons.data
}

export async function simpanMahasiswa(data) {
  const respons = await klien.post('/mahasiswa', data)

  return respons.data
}

export async function hapusMahasiswa(id) {
  const respons = await klien.delete(`/mahasiswa/${id}`)

  return respons.data
}
