import axios from 'axios'

async function cekSatu(url) {
  if (!url) return false
  try {
    const res = await axios.get(`${url}/status`, { timeout: 3000 })
    return Boolean(res.data?.sukses)
  } catch {
    return false
  }
}

export async function cekStatusSemuaBackend() {
  const [laravel, fiber] = await Promise.all([
    cekSatu(import.meta.env.VITE_API_LARAVEL),
    cekSatu(import.meta.env.VITE_API_FIBER),
  ])

  return { laravel, fiber }
}
