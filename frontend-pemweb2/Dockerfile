FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .

ARG VITE_API_LARAVEL=/laravel-api
ARG VITE_API_FIBER=/fiber-api
ARG VITE_BACKEND=fiber

ENV VITE_API_LARAVEL=$VITE_API_LARAVEL
ENV VITE_API_FIBER=$VITE_API_FIBER
ENV VITE_BACKEND=$VITE_BACKEND

RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80