# Perbandingan Struktur Respons Backend (Laravel vs Fiber) & Usulan Kontrak API Tunggal

Dokumen ini disusun berdasarkan implementasi aktual pada `latihan-laravel` dan `latihan-fiber/latihan-fiber-api`.

## 1. Tabel Perbandingan Struktur Respons Kedua Backend

| Endpoint / Aspek | Backend Laravel (`http://127.0.0.1:8000/api`) | Backend Fiber (`http://localhost:3000/api`) | Perbedaan Utama |
| :--- | :--- | :--- | :--- |
| **Registrasi** (`POST`) | Path `/auth/register`, body `{ name, email, password, password_confirmation }`, respons `201`: `{ sukses, pesan, data: { pengguna: { id, nama, email, peran }, token } }` | Path `/auth/registrasi`, body `{ nama, email, kata_sandi }`, respons `201`: `{ sukses, pesan, data: { id, nama, email, peran, dibuat_pada, diubah_pada } }` | Beda path, nama field body (`name`/`password` vs `nama`/`kata_sandi`), dan Fiber tidak mengembalikan `token` saat registrasi. |
| **Login** (`POST /auth/login`) | Body `{ email, password }`; respons `200`: `{ sukses, pesan, data: { pengguna: { id, nama, email, peran, terakhir_login }, token } }` | Body `{ email, kata_sandi }`; respons `200`: `{ sukses, pesan, data: { pengguna: { id, nama, email, peran, dibuat_pada, diubah_pada }, token, tipe: "Bearer" } }` | Beda nama field sandi (`password` vs `kata_sandi`); Fiber menyertakan field `tipe`, Laravel menyertakan `terakhir_login`. |
| **Daftar Mahasiswa** (`GET /mahasiswa`) | Query `page`, `cari`, `per_halaman`; respons `200`: `{ data: [...], links: { first, last, prev, next }, meta: { current_page, from, last_page, links, path, per_page, to, total } }` | Query `halaman`, `cari`, `per_halaman`; respons `200`: `{ sukses: true, data: [...], meta: { halaman, per_halaman, total, total_halaman } }` | Laravel (`ResourceCollection`) tidak memiliki field `sukses`, menyertakan `links`, serta memakai kunci paginasi Inggris (`current_page`, `last_page`, `per_page`). Fiber memakai `sukses: true` dan kunci paginasi Indonesia (`halaman`, `total_halaman`, `per_halaman`). |
| **Detail Mahasiswa** (`GET /mahasiswa/{id}`) | `{ sukses: true, data: { id, nim, nama, email, angkatan, ipk, aktif, program_studi, dibuat_pada } }` | `{ sukses: true, data: { id, program_studi_id, program_studi, nim, nama, email, angkatan, ipk, aktif, dibuat_pada, diubah_pada } }` | Fiber menyertakan `program_studi_id` dan `diubah_pada` secara langsung; Laravel hanya menyertakan objek `program_studi` bersarang. |
| **Tambah Mahasiswa** (`POST /mahasiswa`) | `201`: `{ sukses: true, pesan: "Data mahasiswa berhasil dibuat", data: { ... } }` | `201`: `{ sukses: true, pesan: "Data mahasiswa berhasil dibuat", data: { ... } }` | Struktur amplop utama sudah seragam (`sukses`, `pesan`, `data`). |
| **Hapus Mahasiswa** (`DELETE /mahasiswa/{id}`) | `200`: `{ sukses: true, pesan: "Data mahasiswa berhasil dihapus" }` | `200`: `{ sukses: true, pesan: "Data mahasiswa berhasil dihapus" }` | Sudah seragam (keduanya membutuhkan peran `admin`). |
| **Galat Validasi** (`422`) | `{ sukses: false, pesan: "Data yang dikirim tidak valid", galat: { nim: ["..."], email: ["..."] } }` *(object of arrays, key snake_case)* | `{ sukses: false, pesan: "Data yang dikirim tidak valid", galat: [ { field: "Nim", pesan: "..." } ] }` *(array of objects, field PascalCase; atau tanpa `galat` saat duplikat DB)* | Bentuk `galat` berbeda total: Laravel memakai object key-value (`Record<string, string[]>`), sedangkan Fiber memakai array objek `{ field, pesan }` dengan nama field struct Go (`Nim`, `ProgramStudiID`). |
| **Galat Autentikasi / Otorisasi** (`401` / `403`) | `{ sukses: false, pesan: "..." }` | `{ sukses: false, pesan: "..." }` | Sudah seragam (`sukses`, `pesan`). |

---

## 2. Usulan Kontrak API Tunggal (Untuk Laravel & Fiber)

Agar frontend tidak memerlukan adaptor khusus per backend, kedua backend disarankan menyepakati kontrak standar berikut:

1. **Amplop Respons Seragam**
   * **Sukses tunggal / aksi (`200` / `201`)**:
     ```json
     {
       "sukses": true,
       "pesan": "Keterangan singkat hasil operasi",
       "data": { }
     }
     ```
   * **Sukses daftar dengan paginasi (`200`)**:
     * Query parameter standar: `halaman`, `per_halaman`, `cari` (konsisten Bahasa Indonesia di semua endpoint).
     ```json
     {
       "sukses": true,
       "data": [],
       "meta": {
         "halaman": 1,
         "per_halaman": 10,
         "total": 35,
         "total_halaman": 4
       }
     }
     ```
   * **Galat umum (`400`, `401`, `403`, `404`, `500`)**:
     ```json
     {
       "sukses": false,
       "pesan": "Pesan galat yang ramah pengguna"
     }
     ```
   * **Galat validasi (`422`)**: gunakan bentuk peta berbasis nama field JSON (`snake_case`) seperti Laravel agar langsung bisa dipetakan ke input form:
     ```json
     {
       "sukses": false,
       "pesan": "Data yang dikirim tidak valid",
       "galat": {
         "nim": ["NIM harus diawali huruf H dan diikuti angka"],
         "email": ["Format email tidak valid"]
       }
     }
     ```

2. **Standarisasi Endpoint & Payload Autentikasi**
   * Endpoint seragam: `POST /api/auth/registrasi`, `POST /api/auth/login`, `GET /api/auth/profil`, `POST /api/auth/logout`.
   * Payload login seragam: `{ "email": "...", "kata_sandi": "..." }`.
   * Respons login seragam: `{ "sukses": true, "pesan": "Login berhasil", "data": { "pengguna": { "id": 1, "nama": "...", "email": "...", "peran": "..." }, "token": "..." } }`.

3. **Standarisasi Skema Resource `Mahasiswa`**
   * Semua angka (`id`, `program_studi_id`, `angkatan`, `ipk`) dan boolean (`aktif`) dikembalikan sebagai tipe JSON asli (bukan string), dengan kunci `dibuat_pada` dan `diubah_pada` berformat ISO-8601.
