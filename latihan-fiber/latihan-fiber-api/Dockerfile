FROM golang:alpine AS builder
ENV GOTOOLCHAIN=auto
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -p 1 -ldflags="-s -w" -o fiber-api ./cmd/api

FROM alpine:latest
WORKDIR /app
COPY --from=builder /app/fiber-api .
EXPOSE 3000
CMD ["./fiber-api"]