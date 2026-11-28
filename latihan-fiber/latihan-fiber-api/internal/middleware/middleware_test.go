package middleware_test

import (
	"net/http/httptest"
	"testing"

	"github.com/gofiber/fiber/v3"
	"latihan-fiber-api/internal/middleware"
)

func TestAutentikasiTanpaDanFormatSalah(t *testing.T) {
	app := fiber.New()
	app.Get("/terlindungi", middleware.Autentikasi(), func(c fiber.Ctx) error {
		return c.SendStatus(fiber.StatusOK)
	})

	// Tanpa header Authorization
	reqTanpaHeader := httptest.NewRequest("GET", "/terlindungi", nil)
	res1, err := app.Test(reqTanpaHeader)
	if err != nil {
		t.Fatal(err)
	}
	if res1.StatusCode != fiber.StatusUnauthorized {
		t.Errorf("tanpa header diharapkan 401, diperoleh %d", res1.StatusCode)
	}

	// Format bukan Bearer
	reqFormatSalah := httptest.NewRequest("GET", "/terlindungi", nil)
	reqFormatSalah.Header.Set("Authorization", "Basic abcdef")
	res2, err := app.Test(reqFormatSalah)
	if err != nil {
		t.Fatal(err)
	}
	if res2.StatusCode != fiber.StatusUnauthorized {
		t.Errorf("format salah diharapkan 401, diperoleh %d", res2.StatusCode)
	}
}

func TestHanyaPeran(t *testing.T) {
	app := fiber.New()

	app.Get("/tanpa-peran", middleware.HanyaPeran("admin"), func(c fiber.Ctx) error {
		return c.SendStatus(fiber.StatusOK)
	})

	app.Get("/mahasiswa", func(c fiber.Ctx) error {
		c.Locals("peran", "mahasiswa")
		return c.Next()
	}, middleware.HanyaPeran("admin"), func(c fiber.Ctx) error {
		return c.SendStatus(fiber.StatusOK)
	})

	app.Get("/admin", func(c fiber.Ctx) error {
		c.Locals("peran", "admin")
		return c.Next()
	}, middleware.HanyaPeran("admin", "dosen"), func(c fiber.Ctx) error {
		return c.SendStatus(fiber.StatusOK)
	})

	kasus := []struct {
		path string
		kode int
	}{
		{"/tanpa-peran", fiber.StatusForbidden},
		{"/mahasiswa", fiber.StatusForbidden},
		{"/admin", fiber.StatusOK},
	}

	for _, k := range kasus {
		res, err := app.Test(httptest.NewRequest("GET", k.path, nil))
		if err != nil {
			t.Fatal(err)
		}
		if res.StatusCode != k.kode {
			t.Errorf("path %s diharapkan %d, diperoleh %d", k.path, k.kode, res.StatusCode)
		}
	}
}

func TestWaktuProsesDanKunciApi(t *testing.T) {
	app := fiber.New()
	app.Use(middleware.WaktuProses())
	app.Get("/cek", middleware.KunciApi("kunci-test"), func(c fiber.Ctx) error {
		return c.SendStatus(fiber.StatusOK)
	})

	resGagal, err := app.Test(httptest.NewRequest("GET", "/cek", nil))
	if err != nil {
		t.Fatal(err)
	}
	if resGagal.StatusCode != fiber.StatusUnauthorized {
		t.Errorf("tanpa X-Api-Key diharapkan 401, diperoleh %d", resGagal.StatusCode)
	}
	if resGagal.Header.Get("X-Waktu-Proses-Ms") == "" {
		t.Error("header X-Waktu-Proses-Ms seharusnya terisi")
	}

	reqSukses := httptest.NewRequest("GET", "/cek", nil)
	reqSukses.Header.Set("X-Api-Key", "kunci-test")
	resSukses, err := app.Test(reqSukses)
	if err != nil {
		t.Fatal(err)
	}
	if resSukses.StatusCode != fiber.StatusOK {
		t.Errorf("dengan X-Api-Key valid diharapkan 200, diperoleh %d", resSukses.StatusCode)
	}
}
