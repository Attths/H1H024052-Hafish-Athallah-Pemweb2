package validasi

import (
	"regexp"

	"github.com/go-playground/validator/v10"
)

var pemeriksa = validator.New()

func init() {
	// Memastikan diawali huruf H lalu angka (misal H1D023001 atau H12345)
	pemeriksa.RegisterValidation("nim_unsoed", func(fl validator.FieldLevel) bool {
		cocok, _ := regexp.MatchString(`^H[0-9][A-Za-z0-9]*$`, fl.Field().String())
		return cocok
	})
}

type PesanGalat struct {
	Field string `json:"field"`
	Pesan string `json:"pesan"`
}

func Periksa(data any) []PesanGalat {
	err := pemeriksa.Struct(data)
	if err == nil {
		return nil
	}

	daftar := []PesanGalat{}

	for _, item := range err.(validator.ValidationErrors) {
		daftar = append(daftar, PesanGalat{
			Field: item.Field(),
			Pesan: susunPesan(item),
		})
	}

	return daftar
}

func susunPesan(item validator.FieldError) string {
	switch item.Tag() {
	case "required":
		return "Field ini wajib diisi"
	case "email":
		return "Format email tidak valid"
	case "min":
		return "Nilai minimal adalah " + item.Param()
	case "max":
		return "Nilai maksimal adalah " + item.Param()
	case "gte":
		return "Nilai tidak boleh kurang dari " + item.Param()
	case "lte":
		return "Nilai tidak boleh lebih dari " + item.Param()
	case "nim_unsoed": // <-- Pesan galat kustom
		return "NIM harus diawali huruf H dan diikuti angka"
	default:
		return "Nilai tidak memenuhi aturan " + item.Tag()
	}
}