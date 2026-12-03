#!/bin/sh
# Benchly Labs container entrypoint.
#
# Runs as root so it can prepare writable directories and drop to www-data for
# Laravel commands. PHP-FPM workers and every PDF subprocess run as www-data.

set -eu

umask 027

APP_ROOT=/var/www/html

mkdir -p \
    "$APP_ROOT/storage/app/private/tools" \
    "$APP_ROOT/storage/logs" \
    "$APP_ROOT/storage/framework/cache" \
    "$APP_ROOT/storage/framework/sessions" \
    "$APP_ROOT/storage/framework/views" \
    "$APP_ROOT/bootstrap/cache" \
    "$APP_ROOT/public/uploads" \
    /run/php \
    /tmp/nginx-client-body

chown -R www-data:www-data \
    "$APP_ROOT/storage" \
    "$APP_ROOT/bootstrap/cache" \
    "$APP_ROOT/public/uploads" \
    /run/php \
    /tmp/nginx-client-body

chmod -R u+rwX,g+rX,o-rwx \
    "$APP_ROOT/storage/app/private/tools" \
    "$APP_ROOT/storage/logs"

# Build the production caches for the web container. A separate scheduler
# container (if one is ever used instead of a Dokploy scheduled task) skips this
# block and boots Laravel on every run.
if [ "${1:-}" = "supervisord" ]; then
    runuser -u www-data -- php artisan config:cache

    if ! runuser -u www-data -- php artisan route:cache; then
        echo "WARN: route:cache failed; continuing without a route cache." >&2
    fi

    runuser -u www-data -- php artisan view:cache
fi

exec "$@"
