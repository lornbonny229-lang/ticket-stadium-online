# One image for the whole site: the React website plus the Laravel API.
FROM node:20-alpine AS web
WORKDIR /web
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM dunglas/frankenphp:php8.4
RUN install-php-extensions pdo_mysql gd zip opcache @composer
WORKDIR /app
COPY fresh-backend/ ./
RUN composer install --no-dev --optimize-autoloader --no-interaction
COPY --from=web /web/dist/ ./public/
COPY deploy/Caddyfile /etc/frankenphp/Caddyfile
COPY deploy/start.sh /start.sh
CMD ["sh", "/start.sh"]
