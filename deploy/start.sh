#!/bin/sh
set -e

# Keep uploaded images on the volume, when one is attached.
if [ -n "$RAILWAY_VOLUME_MOUNT_PATH" ]; then
    mkdir -p "$RAILWAY_VOLUME_MOUNT_PATH/uploads"
    if [ ! -L public/uploads ]; then
        cp -rn public/uploads/. "$RAILWAY_VOLUME_MOUNT_PATH/uploads/" 2>/dev/null || true
        rm -rf public/uploads
        ln -s "$RAILWAY_VOLUME_MOUNT_PATH/uploads" public/uploads
    fi
fi

php artisan migrate --force
php artisan db:seed --force
php artisan optimize

exec frankenphp run --config /etc/frankenphp/Caddyfile --adapter caddyfile
