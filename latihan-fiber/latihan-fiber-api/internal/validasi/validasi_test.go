package validasi_test

import (
	"testing"

	"latihan-fiber-api/internal/validasi"
)

type sampelData struct {
	Nim      string  `validate:"required,min=5,max=20,nim_unsoed"`
	Nama     string  `validate:"required,min=3,max=10"`
	Email    string  `validate:"required,email"`
	Angkatan int     `validate:"required,gte=2000,lte=2100"`
	Ipk      float64 `validate:"gte=0,lte=4"`
}

func TestPeriksaValid(t *testing.T) {
	data := sampelData{
		Nim:      "H1D023001",
		Nama:     "Budi",
		Email:    "budi@example.com",
		Angkatan: 2023,
		Ipk:      3.75,
	}

	galat := validasi.Periksa(data)
	if galat != nil {
		t.Fatalf("diharapkan tidak ada galat, diperoleh: %+v", galat)
	}
}

func TestPeriksaNimUnsoedTidakValid(t *testing.T) {
	kasus := []string{"12345", "A1D023001", "HABCD"}

	for _, nim := range kasus {
		data := sampelData{
			Nim:      nim,
			Nama:     "Budi",
			Email:    "budi@example.com",
			Angkatan: 2023,
			Ipk:      3.5,
		}

		galat := validasi.Periksa(data)
		if len(galat) == 0 {
			t.Errorf("NIM %q seharusnya gagal validasi nim_unsoed", nim)
			continue
		}

		if galat[0].Field != "Nim" {
			t.Errorf("field yang diharapkan Nim, diperoleh %s", galat[0].Field)
		}
	}
}

func TestPeriksaAturanLainnya(t *testing.T) {
	data := sampelData{
		Nim:      "",
		Nama:     "Ab",
		Email:    "bukan-email",
		Angkatan: 1990,
		Ipk:      4.5,
	}

	galat := validasi.Periksa(data)
	if len(galat) != 5 {
		t.Fatalf("diharapkan 5 galat validasi, diperoleh %d: %+v", len(galat), galat)
	}

	tercatat := map[string]bool{}
	for _, g := range galat {
		tercatat[g.Field] = true
		if g.Pesan == "" {
			t.Errorf("pesan galat untuk field %s tidak boleh kosong", g.Field)
		}
	}

	for _, field := range []string{"Nim", "Nama", "Email", "Angkatan", "Ipk"} {
		if !tercatat[field] {
			t.Errorf("field %s seharusnya masuk daftar galat", field)
		}
	}
}
