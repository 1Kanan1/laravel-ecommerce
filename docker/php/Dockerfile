FROM php:8.6-fpm-alpine AS base

WORKDIR /var/www/backend

# Install Postgres and ICU runtime libs, compile extensions, then remove build tools in the same layer.
RUN apk add --no-cache libpq icu-libs \
    && apk add --no-cache --virtual .build-deps $PHPIZE_DEPS postgresql-dev icu-dev \
    && docker-php-ext-install -j"$(nproc)" pdo_pgsql pgsql intl bcmath \
    && apk del .build-deps

# Use PHP's production ini defaults.
RUN cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"


FROM base AS vendor

ENV COMPOSER_ALLOW_SUPERUSER=1 \
    COMPOSER_CACHE_DIR=/tmp/composer-cache

RUN apk add --no-cache unzip

# Pull only the Composer binary from the official Composer image.
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Install dependencies in an isolated stage so Composer and its cache stay out of the final image.
COPY backend/composer.json backend/composer.lock ./
RUN --mount=type=cache,target=/tmp/composer-cache \
    composer install \
    --no-dev \
    --no-interaction \
    --prefer-dist \
    --no-scripts \
    --optimize-autoloader


FROM base AS runtime

# Copy prebuilt vendor/ first so code edits do not invalidate the dependency layer.
COPY --from=vendor /var/www/backend/vendor ./vendor

# Copy application source after vendor/.
COPY backend/ ./

# Ensure writable cache/storage directories exist, discover packages, and hand them to www-data.
RUN mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && php artisan package:discover --ansi \
    && chown -R www-data:www-data storage bootstrap/cache

USER www-data

EXPOSE 9000
CMD ["php-fpm"]
