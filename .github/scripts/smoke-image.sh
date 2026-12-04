#!/usr/bin/env bash
#
# Starts the production image with throwaway configuration and waits for the
# Laravel health endpoint. This proves that the entrypoint, Supervisor, Nginx
# and the PHP-FPM web pool start together and can serve a request.
#
# It does not connect to PostgreSQL or Redis: `/up` is a liveness route.
#
# Usage: .github/scripts/smoke-image.sh <image-ref>

set -euo pipefail

image="${1:-}"

if [[ -z "$image" ]]; then
    echo "usage: $0 <image-ref>" >&2
    exit 2
fi

container="benchly-smoke-${RANDOM}${RANDOM}"

trap 'docker rm -f "$container" >/dev/null 2>&1 || true' EXIT

docker run --detach --name "$container" \
    --env APP_NAME="Benchly Labs" \
    --env APP_ENV=production \
    --env APP_DEBUG=false \
    --env APP_KEY="base64:YWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWE=" \
    --env APP_URL="http://127.0.0.1" \
    --env LOG_CHANNEL=single \
    --env LOG_LEVEL=warning \
    --env DB_CONNECTION=pgsql \
    --env DB_HOST=127.0.0.1 \
    --env DB_DATABASE=benchlylabs \
    --env DB_USERNAME=benchly \
    --env DB_PASSWORD=ci-only \
    --env SESSION_DRIVER=array \
    --env CACHE_STORE=array \
    --env QUEUE_CONNECTION=sync \
    --env MAIL_MAILER=log \
    --env BROADCAST_CONNECTION=log \
    --env INERTIA_SSR_ENABLED=false \
    --env TRUSTED_HOSTS=benchlylabs.com \
    --env TRUSTED_PROXIES="127.0.0.1,172.16.0.0/12" \
    "$image" >/dev/null

for attempt in $(seq 1 45); do
    if docker exec "$container" curl --fail --silent --show-error \
        --header 'Host: benchlylabs.com' \
        --max-time 5 \
        "http://127.0.0.1:8080/up" >/dev/null 2>&1; then
        echo "Smoke test passed: /up responded after ${attempt} attempt(s)."
        exit 0
    fi

    if [[ "$(docker inspect --format '{{.State.Running}}' "$container")" != "true" ]]; then
        echo "::error::The container exited before answering /up."
        docker logs "$container" || true
        exit 1
    fi

    sleep 2
done

echo "::error::The container did not answer /up within 90 seconds."
docker logs "$container" || true
exit 1
