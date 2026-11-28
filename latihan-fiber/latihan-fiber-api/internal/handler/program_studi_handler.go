package handler

import (
	"github.com/gofiber/fiber/v3"
	"latihan-fiber-api/internal/config"
	"latihan-fiber-api/internal/model"
)

type ResponProgramStudi struct {
	model.ProgramStudi
	JumlahMahasiswa int64 `json:"jumlah_mahasiswa"`
}

func DaftarProgramStudi(c fiber.Ctx) error {
	var prodis []model.ProgramStudi
	if err := config.DB.Find(&prodis).Error; err != nil {
		return fiber.NewError(fiber.StatusInternalServerError, "Gagal mengambil program studi")
	}

	var hasil []ResponProgramStudi
	for _, prodi := range prodis {
		var count int64
		config.DB.Model(&model.Mahasiswa{}).Where("program_studi_id = ?", prodi.ID).Count(&count)
		hasil = append(hasil, ResponProgramStudi{
			ProgramStudi:    prodi,
			JumlahMahasiswa: count,
		})
	}

	return c.JSON(fiber.Map{
		"sukses": true,
		"data":   hasil,
	})
}