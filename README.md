# Sistem Informasi Akademik Mahasiswa (Pemrograman Web II)

Repositori ini berisi implementasi lengkap praktikum **Pemrograman Web II** yang mengintegrasikan dua backend RESTful API (**Laravel 13** dan **Go Fiber v3**) dengan satu aplikasi frontend (**React + Vite**).

## Struktur Repositori

```text
pemweb2/
├── .github/workflows/uji.yml       # CI GitHub Actions untuk pengujian Go otomatis
├── openapi.yaml                    # Spesifikasi OpenAPI 3.0.3 seluruh endpoint
├── postman_collection.json         # Koleksi Postman (v2.1.0) untuk Laravel & Fiber
├── latihan-laravel/                # Backend utama (Laravel 13 + Sanctum + MySQL)
├── latihan-fiber/latihan-fiber-api/# Backend layanan kedua (Go Fiber v3 + GORM + JWT)
└── frontend-pemweb2/               # Aplikasi frontend (React + Vite + Axios)
```

## Entitas & Relasi Basis Data

1. **ProgramStudi** (`program_studis`) — berelasi 1-ke-banyak dengan `Mahasiswa`.
2. **Mahasiswa** (`mahasiswas`) — memiliki foreign key `program_studi_id` dan relasi banyak-ke-banyak dengan `Matakuliah`.
3. **Matakuliah** (`matakuliahs`) — daftar mata kuliah beserta SKS.
4. **Pengguna** (`users` di Laravel / `penggunas` di Fiber) — menyimpan akun serta peran (`admin`, `dosen`, `mahasiswa`).

## Cara Menjalankan di Lokal

### 1. Backend Laravel (`http://127.0.0.1:8000`)
```bash
cd latihan-laravel
composer install
php artisan migrate --seed
php artisan serve
```

### 2. Backend Fiber (`http://localhost:3000`)
```bash
cd latihan-fiber/latihan-fiber-api
go run ./cmd/api
```

### 3. Frontend React (`http://localhost:5173`)
```bash
cd frontend-pemweb2
npm install
npm run dev
```
Untuk berpindah target backend utama pada frontend, ubah `VITE_BACKEND=fiber` atau `VITE_BACKEND=laravel` pada `frontend-pemweb2/.env`, lalu restart `npm run dev`.

## Pengujian Otomatis

* **Laravel** (`latihan-laravel`):
  ```bash
  php artisan test
  ```
* **Go Fiber** (`latihan-fiber/latihan-fiber-api`):
  ```bash
  go vet ./...
  go test ./... -cover
  ```

## Akun Pengujian Default (Admin)

* **Fiber**: `test@example.com` / `password123`
* **Laravel**: `admin@unsoed.ac.id` / `password123`
