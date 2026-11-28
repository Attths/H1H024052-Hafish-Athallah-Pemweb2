package middleware

import (
	"github.com/gofiber/fiber/v3"
)

// KunciApi memeriksa apakah header X-Api-Key cocok dengan kunci rahasia
func KunciApi(kunciRahasia string) fiber.Handler {
	return func(c fiber.Ctx) error {
		kunci := c.Get("X-Api-Key")

		if kunci == "" || kunci != kunciRahasia {
			return fiber.NewError(fiber.StatusUnauthorized, "Akses ditolak: API Key tidak valid atau tidak disertakan")
		}

		return c.Next()
	}
}

