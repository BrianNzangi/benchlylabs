# Benchly Labs production image.
#
# One image contains Nginx, PHP-FPM (two pools), the PDF binaries and the Python
# runtime. Dokploy runs it as the production web application; the Laravel
# scheduler is triggered by a Dokploy scheduled task inside that container.
# PostgreSQL and Redis are separate Dokploy database resources.
#
# The PHP application is synchronous: there are no queued jobs, so there is no
# queue worker image or service.

ARG PHP_VERSION=8.4
ARG NODE_VERSION=22
ARG MUPDF_VERSION=1.28.2
ARG MUPDF_SHA256=44075a84e329db55b9bef5f342a70fd26d69e48ad1d33cb89d9664581c641156
# Cap compiler parallelism: MuPDF's build is memory-hungry, and the image may be
# built on the 4 GB production VPS or on a GitHub-hosted runner. Override with
# --build-arg MUPDF_BUILD_JOBS=<n> on a larger machine.
ARG MUPDF_BUILD_JOBS=2

# ---------------------------------------------------------------------------
# MuPDF: the application calls `mutool clean` options that were added in 1.27.
# Debian 13 (trixie) ships 1.25.1, so build a pinned release and copy the
# statically linked tool into the runtime image.
# ---------------------------------------------------------------------------
FROM debian:trixie-slim AS mupdf

ARG MUPDF_VERSION
ARG MUPDF_SHA256
ARG MUPDF_BUILD_JOBS

SHELL ["/bin/bash", "-o", "pipefail", "-c"]

# hadolint ignore=DL3008
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        build-essential \
        ca-certificates \
        curl \
        libssl-dev \
    && rm -rf /var/lib/apt/lists/*

RUN curl -fsSL "https://mupdf.com/downloads/archive/mupdf-${MUPDF_VERSION}-source.tar.gz" \
        -o /tmp/mupdf.tar.gz \
    && echo "${MUPDF_SHA256}  /tmp/mupdf.tar.gz" | sha256sum -c - \
    && mkdir -p /src \
    && tar -xzf /tmp/mupdf.tar.gz -C /src --strip-components=1 \
    && make -C /src build=release HAVE_X11=no HAVE_GLUT=no tools -j"${MUPDF_BUILD_JOBS}" \
    && install -m 0755 /src/build/release/mutool /usr/local/bin/mutool \
    && /usr/local/bin/mutool -v

# ---------------------------------------------------------------------------
# Frontend assets: Node is only needed at build time.
# ---------------------------------------------------------------------------
FROM node:${NODE_VERSION}-bookworm-slim AS assets

WORKDIR /app

COPY .npmrc package.json pnpm-lock.yaml ./

RUN corepack enable \
    && corepack prepare pnpm@10.33.3 --activate \
    && pnpm install --frozen-lockfile

COPY vite.config.ts tsconfig.json components.json ./
COPY resources ./resources
COPY public ./public

RUN pnpm build

# ---------------------------------------------------------------------------
# Composer dependencies.
# The composer image does not carry the application's PHP extensions, so the
# platform check is deferred to the runtime image. That stage runs
# `composer check-platform-reqs --no-dev` after the extensions are installed, so
# the flag below cannot hide a genuine runtime platform mismatch.
# ---------------------------------------------------------------------------
FROM composer:2 AS vendor

WORKDIR /app

COPY composer.json composer.lock ./
RUN composer install \
        --no-dev \
        --no-interaction \
        --prefer-dist \
        --optimize-autoloader \
        --no-scripts \
        --ignore-platform-reqs

COPY app ./app
COPY database ./database
COPY artisan composer.json composer.lock ./

RUN composer dump-autoload --optimize --no-scripts --ignore-platform-reqs

# ---------------------------------------------------------------------------
# Runtime image.
# ---------------------------------------------------------------------------
FROM php:${PHP_VERSION}-fpm-trixie AS runtime

ENV HOME=/tmp \
    APP_ENV=production

# hadolint ignore=DL3008
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        ca-certificates \
        curl \
        fonts-dejavu-core \
        fonts-liberation \
        ghostscript \
        libreoffice-writer \
        nginx \
        poppler-utils \
        procps \
        python3 \
        python3-venv \
        qpdf \
        supervisor \
        tesseract-ocr \
        tesseract-ocr-eng \
    && rm -rf /var/lib/apt/lists/*

COPY --from=mlocati/php-extension-installer:2 /usr/bin/install-php-extensions /usr/local/bin/

RUN install-php-extensions \
        pdo_pgsql \
        redis \
        zip \
        pcntl \
        exif \
        mbstring \
        xml \
        opcache

COPY --from=mupdf /usr/local/bin/mutool /usr/local/bin/mutool

COPY requirements.txt /tmp/requirements.txt

RUN python3 -m venv /opt/benchly/venv \
    && /opt/benchly/venv/bin/pip install \
        --no-cache-dir \
        --disable-pip-version-check \
        -r /tmp/requirements.txt \
    && rm -f /tmp/requirements.txt

WORKDIR /var/www/html

COPY --chown=www-data:www-data . .
COPY --from=vendor --chown=www-data:www-data /app/vendor ./vendor
COPY --from=assets --chown=www-data:www-data /app/public/build ./public/build

# Verify that the completed runtime image satisfies every platform requirement
# declared in composer.lock (PHP version and ext-* requirements). This runs after
# the PHP extensions, Python runtime and vendor tree are in place; only static
# configuration, cache directories and the entrypoint are added afterwards.
# Composer is copied in for this check and removed in the same layer, so the
# final image contains no dependency-manager tooling.
COPY --from=vendor /usr/bin/composer /usr/local/bin/composer

RUN set -eu; \
    composer check-platform-reqs --no-dev; \
    rm -f /usr/local/bin/composer

# Extensions the application calls directly but that no PHP package declares in
# composer.json. Fail the build instead of discovering the gap in production.
# OPcache is a Zend extension whose module name is "Zend OPcache", so it is
# detected through its API rather than extension_loaded('opcache').
# hadolint ignore=SC2016
RUN php -r 'foreach (["pdo_pgsql", "redis", "zip", "pcntl", "exif", "mbstring", "xml"] as $extension) { if (! extension_loaded($extension)) { fwrite(STDERR, "Missing PHP extension: {$extension}\n"); exit(1); } } if (! function_exists("opcache_get_status")) { fwrite(STDERR, "Missing PHP extension: opcache\n"); exit(1); } echo "Required PHP extensions are loaded.\n";'

RUN rm -f public/hot \
    && rm -rf bootstrap/ssr \
    && rm -f /etc/nginx/sites-enabled/default \
    && rm -f /usr/local/etc/php-fpm.d/*.conf \
    && mkdir -p \
        storage/app/private/tools \
        storage/logs \
        storage/framework/cache \
        storage/framework/sessions \
        storage/framework/views \
        bootstrap/cache \
        public/uploads \
    && chown -R www-data:www-data storage bootstrap/cache public/uploads

COPY docker/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY docker/php/php.ini /usr/local/etc/php/conf.d/zz-benchly.ini
COPY docker/php/00-global.conf /usr/local/etc/php-fpm.d/00-global.conf
COPY docker/php/10-web.conf /usr/local/etc/php-fpm.d/10-web.conf
COPY docker/php/20-pdf.conf /usr/local/etc/php-fpm.d/20-pdf.conf
COPY docker/supervisord.conf /etc/supervisor/conf.d/benchly.conf
COPY docker/entrypoint.sh /usr/local/bin/benchly-entrypoint

RUN chmod 0755 /usr/local/bin/benchly-entrypoint

# Config and route caching happen at container start so Dokploy's runtime
# environment variables are the source of truth. The Dockerfile never bakes
# secrets or a cached .env into the image.

EXPOSE 8080

STOPSIGNAL SIGTERM

# hadolint ignore=DL3025
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
    CMD curl -fsS -H 'Host: benchlylabs.com' http://127.0.0.1:8080/up || exit 1

ENTRYPOINT ["/usr/local/bin/benchly-entrypoint"]
CMD ["supervisord", "-c", "/etc/supervisor/conf.d/benchly.conf"]
