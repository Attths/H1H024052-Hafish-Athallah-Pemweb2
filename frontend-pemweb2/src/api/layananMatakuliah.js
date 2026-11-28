import klien from './klien'

export async function ambilDaftarMatakuliah() {
  const respons = await klien.get('/matakuliah')
  return respons.data?.data || []
}

export async function simpanMatakuliah(data) {
  const respons = await klien.post('/matakuliah', data)
  return respons.data
}

export async function hapusMatakuliah(id) {
  const respons = await klien.delete(`/matakuliah/${id}`)
  return respons.data
}
