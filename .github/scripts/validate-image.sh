#!/usr/bin/env bash
#
# Validates the production image before it is published to GHCR.
#
# Usage: .github/scripts/validate-image.sh <image-ref>
#
# The checks run against the image itself, not against the build log, because a
# successful `docker build` does not prove that the runtime can serve Benchly
# Labs. Everything here is read-only.

set -euo pipefail

image="${1:-}"

if [[ -z "$image" ]]; then
    echo "usage: $0 <image-ref>" >&2
    exit 2
fi

fail() {
    echo "::error::$*" >&2
    exit 1
}

architecture="$(docker image inspect --format '{{.Architecture}}' "$image")"

if [[ "$architecture" != "amd64" ]]; then
    fail "Image architecture is '${architecture}', expected amd64 to match the production VPS."
fi

echo "Architecture: ${architecture}"

healthcheck="$(docker image inspect --format '{{json .Config.Healthcheck}}' "$image")"

if [[ "$healthcheck" != *"/up"* ]]; then
    fail "The image healthcheck is missing or does not probe /up."
fi

echo "Healthcheck: ${healthcheck}"

docker run --rm -i --entrypoint /bin/sh "$image" -s <<'CONTAINER_CHECKS'
set -eu

fail() {
    echo "IMAGE CHECK FAILED: $*" >&2
    exit 1
}

# --- PHP runtime ----------------------------------------------------------
php -v | head -n 1 | grep -q '^PHP 8\.4\.' || fail "PHP 8.4 is not the runtime version."

for extension in pdo_pgsql redis zip pcntl exif mbstring xml; do
    php -r "exit(extension_loaded('${extension}') ? 0 : 1);" || fail "PHP extension '${extension}' is missing."
done

# OPcache is a Zend extension named "Zend OPcache"; extension_loaded('opcache')
# is false even when it is active.
php -r 'exit(function_exists("opcache_get_status") ? 0 : 1);' || fail "PHP extension 'opcache' is missing."

# Extensions declared by the production Composer packages.
for extension in ctype dom fileinfo filter hash iconv json libxml openssl pcre session tokenizer; do
    php -r "exit(extension_loaded('${extension}') ? 0 : 1);" || fail "PHP extension '${extension}' is missing."
done

php -r 'exit(class_exists("Redis") ? 0 : 1);' || fail "The phpredis extension does not expose Redis."

# --- Process model --------------------------------------------------------
[ -x /usr/local/sbin/php-fpm ] || fail "php-fpm is missing."
[ -x /usr/sbin/nginx ] || fail "nginx is missing."
[ -x /usr/bin/supervisord ] || fail "supervisord is missing."
[ -x /usr/local/bin/benchly-entrypoint ] || fail "The entrypoint is missing or not executable."
[ -f /etc/supervisor/conf.d/benchly.conf ] || fail "The Supervisor configuration is missing."
grep -q 'program:nginx' /etc/supervisor/conf.d/benchly.conf || fail "Supervisor does not manage nginx."
grep -q 'program:php-fpm' /etc/supervisor/conf.d/benchly.conf || fail "Supervisor does not manage php-fpm."

mkdir -p /run/php /tmp/nginx-client-body
php-fpm -t
nginx -t

# --- PDF binaries ---------------------------------------------------------
for binary in qpdf pdftoppm pdfinfo mutool tesseract libreoffice; do
    command -v "$binary" >/dev/null 2>&1 || fail "Binary '${binary}' is missing from PATH."
done

[ -x /opt/benchly/venv/bin/ocrmypdf ] || fail "ocrmypdf is missing from the Python virtual environment."

mutool -v 2>&1 | grep -Eq 'version 1\.(2[7-9]|[3-9][0-9])' \
    || fail "MuPDF 1.27 or newer is required by the compressor."

tesseract --version 2>&1 | head -n 1
qpdf --version
pdftoppm -v 2>&1 | head -n 1
libreoffice --version
/opt/benchly/venv/bin/ocrmypdf --version

# --- Python runtime -------------------------------------------------------
/opt/benchly/venv/bin/python - <<'PY'
import importlib
import importlib.metadata as metadata
import re

module_names = {
    "pikepdf": "pikepdf",
    "Pillow": "PIL",
    "pdfplumber": "pdfplumber",
    "python-docx": "docx",
    "ocrmypdf": "ocrmypdf",
}

checked = []

with open("/var/www/html/requirements.txt", encoding="utf-8") as requirements:
    for line in requirements:
        line = line.strip()
        if not line or line.startswith("#"):
            continue

        requirement, _, pinned_version = line.partition("==")
        package = re.split(r"[\[<>=!~ ]", requirement, maxsplit=1)[0]
        installed_version = metadata.version(package)

        if installed_version != pinned_version:
            raise SystemExit(
                f"IMAGE CHECK FAILED: {package} is {installed_version}, expected {pinned_version}"
            )

        importlib.import_module(module_names[package])
        checked.append(f"{package}=={pinned_version}")

print("Python packages OK:", ", ".join(checked))
PY

# --- Laravel application --------------------------------------------------
[ -f /var/www/html/artisan ] || fail "artisan is missing."
[ -d /var/www/html/vendor ] || fail "vendor/ is missing."
[ -f /var/www/html/public/index.php ] || fail "public/index.php is missing."
[ -f /var/www/html/public/build/manifest.json ] || fail "The Vite manifest is missing."
[ -d /var/www/html/storage/app/private/tools ] || fail "The temporary tools directory is missing."
[ -d /var/www/html/public/uploads ] || fail "public/uploads is missing."

# The runtime image must not carry tests, build tooling or secrets.
[ ! -d /var/www/html/tests ] || fail "tests/ must not be in the production image."
[ ! -d /var/www/html/node_modules ] || fail "node_modules/ must not be in the production image."
[ ! -e /var/www/html/.env ] || fail ".env must not be in the production image."
[ ! -e /var/www/html/public/hot ] || fail "public/hot must not be in the production image."
[ ! -e /usr/local/bin/composer ] || fail "composer must not remain in the production image."

echo "Runtime image checks passed."
CONTAINER_CHECKS
