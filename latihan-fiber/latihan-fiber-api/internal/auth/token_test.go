package auth_test

import (
	"testing"

	"latihan-fiber-api/internal/auth"
)

func TestTerbitkanDanPeriksaToken(t *testing.T) {
	rahasia := "kunci-rahasia-pengujian"

	token, err := auth.TerbitkanToken(42, "admin", rahasia, 60)
	if err != nil {
		t.Fatalf("gagal menerbitkan token: %v", err)
	}

	klaim, err := auth.PeriksaToken(token, rahasia)
	if err != nil {
		t.Fatalf("gagal memeriksa token valid: %v", err)
	}

	if klaim.Subject != "42" {
		t.Errorf("subject yang diharapkan 42, diperoleh %s", klaim.Subject)
	}
	if klaim.Peran != "admin" {
		t.Errorf("peran yang diharapkan admin, diperoleh %s", klaim.Peran)
	}
	if klaim.Issuer != "pemweb2-fiber-api" {
		t.Errorf("issuer yang diharapkan pemweb2-fiber-api, diperoleh %s", klaim.Issuer)
	}
}

func TestPeriksaTokenRahasiaSalah(t *testing.T) {
	token, err := auth.TerbitkanToken(1, "mahasiswa", "rahasia-benar", 60)
	if err != nil {
		t.Fatalf("gagal menerbitkan token: %v", err)
	}

	if _, err := auth.PeriksaToken(token, "rahasia-salah"); err == nil {
		t.Error("seharusnya gagal ketika secret tidak cocok")
	}
}

func TestPeriksaTokenKedaluwarsaDanRusak(t *testing.T) {
	rahasia := "kunci-rahasia-pengujian"

	tokenKedaluwarsa, err := auth.TerbitkanToken(1, "mahasiswa", rahasia, -5)
	if err != nil {
		t.Fatalf("gagal menerbitkan token: %v", err)
	}

	if _, err := auth.PeriksaToken(tokenKedaluwarsa, rahasia); err == nil {
		t.Error("token kedaluwarsa seharusnya ditolak")
	}

	if _, err := auth.PeriksaToken("bukan.token.jwt", rahasia); err == nil {
		t.Error("token dengan format rusak seharusnya ditolak")
	}
}
