const BACKEND_AKTIF = (import.meta.env.VITE_BACKEND || 'fiber').toLowerCase()

const PETA_FIELD_FIBER = {
  ProgramStudiID: 'program_studi_id',
  Nim: 'nim',
  Nama: 'nama',
  Email: 'email',
  Angkatan: 'angkatan',
  Ipk: 'ipk',
  Aktif: 'aktif',
  KataSandi: 'kata_sandi',
}

const adaptorBackend = {
  laravel: {
    nama: 'Laravel',
    baseURL: import.meta.env.VITE_API_LARAVEL,
    siapkanBodyLogin(email, kataSandi) {
      return {
        email: email,
        password: kataSandi,
      }
    },
    siapkanParameterDaftar({ halaman, cari, perHalaman }) {
      return {
        page: halaman,
        cari: cari,
        per_halaman: perHalaman,
      }
    },
    normalisasiResponDaftar(responData) {
      const meta = responData.meta || {}
      return {
        data: responData.data || [],
        meta: {
          halaman: meta.current_page ?? 1,
          total_halaman: meta.last_page ?? 1,
          per_halaman: meta.per_page ?? 10,
          total: meta.total ?? 0,
        },
      }
    },
  },
  fiber: {
    nama: 'Fiber',
    baseURL: import.meta.env.VITE_API_FIBER,
    siapkanBodyLogin(email, kataSandi) {
      return {
        email: email,
        kata_sandi: kataSandi,
      }
    },
    siapkanParameterDaftar({ halaman, cari, perHalaman }) {
      return {
        halaman: halaman,
        cari: cari,
        per_halaman: perHalaman,
      }
    },
    normalisasiResponDaftar(responData) {
      const meta = responData.meta || {}
      return {
        data: responData.data || [],
        meta: {
          halaman: meta.halaman ?? 1,
          total_halaman: meta.total_halaman ?? 1,
          per_halaman: meta.per_halaman ?? 10,
          total: meta.total ?? 0,
        },
      }
    },
  },
}

export const konfigurasiAktif =
  adaptorBackend[BACKEND_AKTIF] || adaptorBackend.fiber

export function normalisasiGalat(galat) {
  if (!galat.response) {
    return {
      pesan: 'Tidak dapat menghubungi server',
      galatField: {},
    }
  }

  const dataRespon = galat.response.data || {}
  const pesan = dataRespon.pesan || dataRespon.message || 'Terjadi kesalahan pada server'
  const galatMentah = dataRespon.galat || dataRespon.errors
  const galatField = {}

  if (Array.isArray(galatMentah)) {
    for (const item of galatMentah) {
      const namaField = PETA_FIELD_FIBER[item.field] || item.field?.toLowerCase()
      if (!namaField) continue
      if (!galatField[namaField]) {
        galatField[namaField] = []
      }
      galatField[namaField].push(item.pesan)
    }
  } else if (galatMentah && typeof galatMentah === 'object') {
    for (const [kunci, nilai] of Object.entries(galatMentah)) {
      galatField[kunci] = Array.isArray(nilai) ? nilai : [String(nilai)]
    }
  }

  return { pesan, galatField }
}
