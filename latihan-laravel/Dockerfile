FROM php:8.3-fpm-alpine

RUN apk add --no-cache nginx supervisor curl zip unzip libpng-dev oniguruma-dev \
    && docker-php-ext-install pdo_mysql mbstring gd

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html
COPY . .

RUN composer install --no-dev --optimize-autoloader --no-interaction \
    && chown -R www-data:www-data storage bootstrap/cache

EXPOSE 8000
CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8000"]