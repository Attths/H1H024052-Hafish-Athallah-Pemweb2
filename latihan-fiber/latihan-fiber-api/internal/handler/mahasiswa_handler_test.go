package handler_test

import (
	"encoding/json"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gofiber/fiber/v3"
	"latihan-fiber-api/internal/handler"
)

func TestStatusEndpoint(t *testing.T) {
	app := fiber.New()

	app.Get("/api/status", func(c fiber.Ctx) error {
		return c.JSON(fiber.Map{"sukses": true})
	})

	permintaan := httptest.NewRequest("GET", "/api/status", nil)

	respons, err := app.Test(permintaan)
	if err != nil {
		t.Fatal(err)
	}

	if respons.StatusCode != 200 {
		t.Errorf("status yang diharapkan 200, diperoleh %d", respons.StatusCode)
	}
}

func TestDetailMahasiswaIdBukanAngka(t *testing.T) {
	app := fiber.New()

	app.Get("/api/mahasiswa/:id", handler.DetailMahasiswa)

	permintaan := httptest.NewRequest("GET", "/api/mahasiswa/abc", nil)

	respons, err := app.Test(permintaan)
	if err != nil {
		t.Fatal(err)
	}

	if respons.StatusCode != 400 {
		t.Errorf("status yang diharapkan 400, diperoleh %d", respons.StatusCode)
	}
}

func TestBuatMahasiswaBodyRusakDanValidasiGagal(t *testing.T) {
	app := fiber.New()
	app.Post("/api/mahasiswa", handler.BuatMahasiswa)

	// JSON tidak valid -> 400
	reqRusak := httptest.NewRequest("POST", "/api/mahasiswa", strings.NewReader("{bukan-json"))
	reqRusak.Header.Set("Content-Type", "application/json")
	resRusak, err := app.Test(reqRusak)
	if err != nil {
		t.Fatal(err)
	}
	if resRusak.StatusCode != fiber.StatusBadRequest {
		t.Errorf("body rusak diharapkan 400, diperoleh %d", resRusak.StatusCode)
	}

	// Data gagal validasi -> 422 dengan daftar galat
	reqInvalid := httptest.NewRequest(
		"POST",
		"/api/mahasiswa",
		strings.NewReader(`{"program_studi_id":0,"nim":"123","nama":"Ab","email":"salah","angkatan":1999}`),
	)
	reqInvalid.Header.Set("Content-Type", "application/json")
	resInvalid, err := app.Test(reqInvalid)
	if err != nil {
		t.Fatal(err)
	}
	if resInvalid.StatusCode != fiber.StatusUnprocessableEntity {
		t.Fatalf("validasi gagal diharapkan 422, diperoleh %d", resInvalid.StatusCode)
	}

	var isi map[string]any
	if err := json.NewDecoder(resInvalid.Body).Decode(&isi); err != nil {
		t.Fatalf("gagal membaca body JSON: %v", err)
	}
	if isi["sukses"] != false {
		t.Errorf("field sukses diharapkan false, diperoleh %v", isi["sukses"])
	}
	galat, ok := isi["galat"].([]any)
	if !ok || len(galat) == 0 {
		t.Errorf("field galat diharapkan berupa array non-kosong, diperoleh %T", isi["galat"])
	}
}

func TestIdBukanAngkaUntukUbahHapusDanPulihkan(t *testing.T) {
	app := fiber.New()
	app.Put("/api/mahasiswa/:id", handler.PerbaruiMahasiswa)
	app.Delete("/api/mahasiswa/:id", handler.HapusMahasiswa)
	app.Post("/api/mahasiswa/:id/pulihkan", handler.PulihkanMahasiswa)

	kasus := []struct {
		method string
		path   string
	}{
		{"PUT", "/api/mahasiswa/abc"},
		{"DELETE", "/api/mahasiswa/abc"},
		{"POST", "/api/mahasiswa/abc/pulihkan"},
	}

	for _, k := range kasus {
		res, err := app.Test(httptest.NewRequest(k.method, k.path, nil))
		if err != nil {
			t.Fatal(err)
		}
		if res.StatusCode != fiber.StatusBadRequest {
			t.Errorf("%s %s diharapkan 400, diperoleh %d", k.method, k.path, res.StatusCode)
		}
	}
}

func TestAuthValidasiDanBodyRusak(t *testing.T) {
	app := fiber.New()
	app.Post("/api/auth/registrasi", handler.Registrasi)
	app.Post("/api/auth/login", handler.Login)

	// Registrasi gagal validasi -> 422
	reqReg := httptest.NewRequest(
		"POST",
		"/api/auth/registrasi",
		strings.NewReader(`{"nama":"A","email":"salah","kata_sandi":"123"}`),
	)
	reqReg.Header.Set("Content-Type", "application/json")
	resReg, err := app.Test(reqReg)
	if err != nil {
		t.Fatal(err)
	}
	if resReg.StatusCode != fiber.StatusUnprocessableEntity {
		t.Errorf("registrasi invalid diharapkan 422, diperoleh %d", resReg.StatusCode)
	}

	// Login body rusak -> 400
	reqLoginRusak := httptest.NewRequest("POST", "/api/auth/login", strings.NewReader("{"))
	reqLoginRusak.Header.Set("Content-Type", "application/json")
	resLoginRusak, err := app.Test(reqLoginRusak)
	if err != nil {
		t.Fatal(err)
	}
	if resLoginRusak.StatusCode != fiber.StatusBadRequest {
		t.Errorf("login body rusak diharapkan 400, diperoleh %d", resLoginRusak.StatusCode)
	}

	// Login gagal validasi -> 422
	reqLoginInvalid := httptest.NewRequest("POST", "/api/auth/login", strings.NewReader(`{"email":"","kata_sandi":""}`))
	reqLoginInvalid.Header.Set("Content-Type", "application/json")
	resLoginInvalid, err := app.Test(reqLoginInvalid)
	if err != nil {
		t.Fatal(err)
	}
	if resLoginInvalid.StatusCode != fiber.StatusUnprocessableEntity {
		t.Errorf("login validasi gagal diharapkan 422, diperoleh %d", resLoginInvalid.StatusCode)
	}
}
