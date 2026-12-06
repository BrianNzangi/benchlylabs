# CI/CD: GitHub Actions, GHCR and Dokploy

Operational reference for the Benchly Labs production pipeline. It covers what
runs automatically, what an operator must configure by hand, how to verify a
release and how to roll back.

> This document contains no credentials. Keep tokens in GitHub Actions secrets
> and in Dokploy, never in this file, the Dockerfile, workflow YAML or a ticket.

---

## 1. Architecture

```
developer push / pull request
        │
        ▼
GitHub Actions  (.github/workflows/ci.yml)
  ├─ Pest suite on PHP 8.4 + pnpm build + Pint
  └─ production image build (linux/amd64, no push)
       └─ runtime validation inside the built image
        │
        ▼  push to main
GitHub Actions  (.github/workflows/deploy.yml)
  ├─ calls ci.yml (same validation)
  ├─ builds release candidate, validates it, then pushes:
  │     ghcr.io/<owner>/benchlylabs:<full-commit-sha>
  │     ghcr.io/<owner>/benchlylabs:latest
  │  with provenance and an SBOM
  └─ deploy job (opt-in, gated)
       ├─ POST /api/application.update   (set the image to the SHA tag)
       └─ POST /api/application.deploy   (trigger the Dokploy deployment)
        │
        ▼
Dokploy (Docker image provider)
  └─ pulls the private GHCR image and recreates the application container
       ├─ Nginx :8080 + PHP-FPM web pool (2 workers)
       ├─ PHP-FPM PDF pool (1 worker, synchronous PDF processing)
       └─ scheduler: Dokploy scheduled task (every minute) in the same container
```

- One production image contains Nginx, PHP-FPM (two pools), the PDF binaries and
  the Python runtime.
- PostgreSQL and Redis are Dokploy database resources. They are not built by
  this pipeline.
- There is **no queue worker** and no queued PDF processing.
- The production image is private. Only GitHub Actions publishes it with
  `GITHUB_TOKEN`; Dokploy pulls it with a separate read-only credential.

### Why the image is built in CI

The production VPS has 1 vCPU and 4 GB of RAM. Compiling MuPDF, installing
Python wheels and building Vite there competes with live traffic. Building on
the GitHub-hosted runner keeps the VPS for serving requests, and every publish
is validated before Dokploy can see it.

---

## 2. Workflow triggers

### `ci.yml`

| Event | Runs |
| --- | --- |
| Pull request targeting `main` | Full validation, no image push |
| Push to `main` | Full validation, no image push |
| `workflow_dispatch` | Full validation on the selected branch |
| `workflow_call` | Invoked by `deploy.yml` before publishing |

Concurrency cancels superseded pull-request runs only. A push to `main` is never
cancelled by a newer commit while it is publishing.

### `deploy.yml`

| Event | Runs |
| --- | --- |
| Push to `main` | Validate, publish to GHCR, optionally deploy |
| `workflow_dispatch` from `main` | Same |

Pull-request workflows never receive `packages: write`, and `deploy.yml` only
publishes when `github.ref` is `refs/heads/main`.

> A push to `main` triggers `ci.yml` directly **and** `deploy.yml`, which calls
> the same validation again. That is intentional: the standalone CI run remains
> the required check for the branch, while `deploy.yml` must not publish on the
> strength of a different run. The second build reuses the GitHub Actions layer
> cache, so the cost is the test suite plus a cached rebuild.

### Workflow permissions

| Workflow / job | `GITHUB_TOKEN` permissions |
| --- | --- |
| `ci.yml` (all jobs) | `contents: read` |
| `deploy.yml` → `validate` | `contents: read` |
| `deploy.yml` → `publish` | `contents: read`, `packages: write` |
| `deploy.yml` → `deploy` | `contents: read` (plus the `production` environment and its protection rules) |

No workflow requests `actions: write`, `id-token: write` or repository write
access. Pull-request runs never receive `packages: write`.

Every action is pinned to a commit SHA with a version comment. Update a pinned
SHA deliberately and review the release notes before changing it.

---

## 3. Validation performed before publishing

### PHP and frontend

1. `composer install` from `composer.lock`.
2. `pnpm install --frozen-lockfile` using pnpm 10.33.3.
3. `pnpm build` (client and SSR bundles).
4. `php artisan test --compact` (Pest, 590 tests locally; SQLite in-memory, no
   external PostgreSQL or Redis services required by the suite).
5. `vendor/bin/pint --test --format=agent`.

TypeScript is not part of CI because the repository does not define a type-check
script and `tsc --noEmit` currently reports pre-existing type errors in
`resources/js/pages/admin/ai-visibility.tsx`. Add a `typecheck` script and fix
those errors before making it a required check.

### Image

The image job builds `linux/amd64` with Buildx and the GitHub Actions cache, then
runs `.github/scripts/validate-image.sh`. The script checks the image itself:

- PHP 8.4 and the extensions the application calls directly (`pdo_pgsql`,
  `redis`, `zip`, `pcntl`, `exif`, `mbstring`, `xml`, `opcache`).
- Extensions declared by production Composer packages (`ctype`, `dom`,
  `fileinfo`, `filter`, `hash`, `iconv`, `json`, `libxml`, `openssl`, `pcre`,
  `session`, `tokenizer`).
- `php-fpm -t`, `nginx -t`, Supervisor configuration and entrypoint.
- PDF binaries: `qpdf`, `pdftoppm`, `pdfinfo`, `mutool` (1.27+),
  `tesseract`, `libreoffice`, `ocrmypdf`.
- Python packages match `requirements.txt` and import successfully.
- Laravel files, Composer vendor directory and the Vite manifest are present.
- Tests, `node_modules`, `.env`, `public/hot` and the Composer binary are absent.
- Architecture is `amd64` and the image healthcheck probes `/up`.

The Compose definition is validated with `docker compose config` so a broken
interpolation or service definition fails the pull request even though
production no longer builds that file.

A container smoke test then starts the built image with throwaway environment
values and waits for `GET /up` through Nginx. That proves the entrypoint,
Supervisor, Nginx and the PHP-FPM web pool start together and answer a request.
It does not require PostgreSQL or Redis because `/up` is a liveness route.

---

## 4. GHCR publishing

- Registry: `ghcr.io`
- Repository: `ghcr.io/<github-owner>/benchlylabs` (owner lowercased by the
  workflow)
- Tags per publish:
  - `<full-commit-sha>` — immutable deployment reference
  - `latest` — convenience only, never used for deployment or rollback
- Authentication: built-in `GITHUB_TOKEN`
- Job permissions: `contents: read`, `packages: write`
- Provenance: `provenance: mode=max`
- SBOM: `sbom: true`

The workflow writes the image reference and digest to the job summary. The
digest is the authoritative artifact for an audit.

### Make the package private

GHCR packages inherit visibility from the repository in most cases, but confirm
it once after the first publish:

1. GitHub → your profile or organization → **Packages**.
2. Open the `benchlylabs` package → **Package settings**.
3. Under **Danger Zone**, set visibility to **Private** and confirm.
4. Verify the **Manage Actions access** section still allows the repository to
   publish.

An anonymous pull must fail:

```bash
docker logout ghcr.io
docker pull ghcr.io/<owner>/benchlylabs:latest
# expected: denied / unauthorized
```

---

## 5. Dokploy configuration

### 5.1 Application shape

Use Dokploy's **Docker image provider**, not the Git build provider.

| Setting | Value |
| --- | --- |
| Provider | Docker image |
| Image | `ghcr.io/<owner>/benchlylabs` |
| Tag | full commit SHA (for example `3f1c…`) |
| Container port | `8080` |
| Domain | `https://benchlylabs.com` → port `8080` |
| Healthcheck | `curl -fsS -H 'Host: benchlylabs.com' http://127.0.0.1:8080/up` |
| Restart policy | `unless-stopped` |
| Memory limit | 1400 MB |
| CPU limit | 1.0 |
| Mounts | tools, logs, uploads (see below) |

Set the same environment variables that the Compose file documents in
`docker-compose.production.yml` (Laravel, PostgreSQL, Redis, mail, proxy, PDF
binaries, limits). Do not add `build.args` or secrets to the image; the image
reads configuration only from runtime environment variables.

Mounts must be persistent because a new container is created on every deploy:

| Mount path | Purpose | Backup |
| --- | --- | --- |
| `/var/www/html/storage/app/private/tools` | temporary PDF operations | no |
| `/var/www/html/storage/logs` | Laravel and security logs | optional |
| `/var/www/html/public/uploads` | article covers and ad images | yes |

The temporary tools directory is shared with the scheduler task. Uploaded user
files are intentionally not backed up.

Set the health check in Dokploy explicitly; do not rely on the image
`HEALTHCHECK` alone, because the platform decides whether an unhealthy container
receives traffic.

### 5.2 Registry credentials in Dokploy

1. Create a **fine-grained or classic GitHub token** that can only read
   packages:
   - Classic: scope `read:packages` only. No `repo`, no `write:packages`.
   - Fine-grained: grant the package read permission for this repository/owner.
2. In Dokploy, add a registry credential (Settings → Registry, or the
   application's registry field):
   - Registry: `ghcr.io`
   - Username: the GitHub account that owns the token
   - Password: the read-only token
3. Attach that credential to the application.
4. Deploy once from the Dokploy UI and confirm the pull succeeds.

Do **not** reuse the Actions publishing token. `GITHUB_TOKEN` is short-lived and
cannot be exported; the pull credential is a separate, long-lived, read-only
token.

### 5.3 Scheduler (required)

The image does not start a scheduler by itself. Production relies on a Dokploy
**scheduled task** that runs Laravel's scheduler inside the running application
container every minute:

| Setting | Value |
| --- | --- |
| Name | `benchlylabs-scheduler` |
| Schedule | `* * * * *` |
| Timezone | UTC |
| Shell | `/bin/sh` |
| Command | `runuser -u www-data -- php artisan schedule:run` |
| Enabled | on |

Why this shape:

- It runs in the same container, so it sees the same environment variables and
  the same `tools` and `logs` mounts. `tools:cleanup` can remove operations
  created by the web process.
- It adds no second container to the 4 GB budget.
- Laravel's `withoutOverlapping(10)` locks (Redis cache) prevent two executions
  of the same task, even if a run takes longer than a minute.
- `schedule:run` is short-lived; the long-running `schedule:work` process is not
  required.

Fallback: a second Dokploy application from the same image with the Docker
command `runuser -u www-data -- php artisan schedule:work` and the same `tools`
and `logs` mounts. That uses an extra ~160 MB and is only worth it if scheduled
task overhead becomes a problem. Never run both shapes at once. If you adopt the
fallback, the deploy workflow still updates only `DOKPLOY_APPLICATION_ID`; point
the scheduler application at the same SHA tag manually or extend the workflow
with a second application ID before relying on it.

Every scheduled task creates a Dokploy deployment log entry with the command
output; check it when a cleanup or publishing task appears stuck.

### 5.4 Memory budget (4 GB VPS)

| Component | Memory cap |
| --- | ---: |
| Ubuntu + Docker + kernel | ~450 MB |
| Dokploy control plane (panel, panel database, Traefik) | ~900 MB |
| Application container | 1400 MB |
| PostgreSQL | 384 MB |
| Redis | 96 MB |
| **Reserved total** | **~3230 MB** |

Leaves ~850 MB for page cache, PDF subprocess spikes, SSH and Dokploy jobs.
Inside the 1400 MB application cap:

- 2 web workers × 256 MB = 512 MB
- 1 PDF worker × 384 MB = 384 MB
- ~500 MB for Nginx, both FPM masters and the PDF subprocess
  (LibreOffice, ocrmypdf, mutool)
- the one-minute scheduler task adds a short-lived PHP process (~60–90 MB) for
  a few seconds; it runs inside the same cap

If `docker stats` shows the application container at its cap during normal
traffic, reduce the PDF page limits or add RAM before raising the cap.

---

## 6. Required GitHub configuration

### Secrets

| Secret | Purpose |
| --- | --- |
| `DOKPLOY_API_TOKEN` | Dokploy API key that can update and deploy the application |
| `DOKPLOY_APPLICATION_ID` | The Dokploy application ID (not the display name) |

`GITHUB_TOKEN` is provided automatically; do not create a replacement secret.

### Variables

| Variable | Purpose |
| --- | --- |
| `DOKPLOY_DEPLOY_ENABLED` | Set to `true` to enable the deploy job. Any other value skips it. |
| `DOKPLOY_API_URL` | Optional. Defaults to `https://deploy.benchlylabs.com`. |

Create them under **Settings → Secrets and variables → Actions**.

The API token must belong to a Dokploy user that can read the application and
create deployments. The update endpoint checks `service:create`; deploy checks
`deployment:create`.

### Enabling the pipeline

1. Confirm the first image is published and private.
2. Confirm Dokploy pulled the image successfully with the read-only credential.
3. Confirm the application ID and that the current tag is the expected SHA.
4. Add the two secrets and `DOKPLOY_DEPLOY_ENABLED=true`.
5. Recommended: add required reviewers to the `production` environment so a
   deployment waits for approval.
6. Run **Publish and deploy** manually from `main` once.
7. Confirm the Dokploy deployment log shows the new image and that the container
   health check passes.

Until step 4 is complete, `deploy.yml` still validates and publishes images but
the deploy job is skipped.

---

## 7. Dokploy API contract

Verified against Dokploy v0.31.7 (OpenAPI document in the upstream repository):

```
POST {DOKPLOY_API_URL}/api/application.update
x-api-key: <DOKPLOY_API_TOKEN>
Content-Type: application/json

{"applicationId": "<DOKPLOY_APPLICATION_ID>", "dockerImage": "ghcr.io/<owner>/benchlylabs:<sha>"}
```

```
POST {DOKPLOY_API_URL}/api/application.deploy
x-api-key: <DOKPLOY_API_TOKEN>
Content-Type: application/json

{"applicationId": "<DOKPLOY_APPLICATION_ID>"}
```

`application.update` performs a partial update: sending only `dockerImage` keeps
the existing registry credentials, mounts, environment and command. Sending
`saveDockerProvider` would overwrite username/password fields, which is why the
workflow does not use it.

`application.deploy` is asynchronous. A 200 means the deployment was queued, not
that the new container is live. Confirm the result in the Dokploy deployment log
and with the health check.

If a future Dokploy version changes these endpoints, verification must be
repeated before re-enabling the deploy job. The deactivate switch is
`DOKPLOY_DEPLOY_ENABLED`.

---

## 8. Operating the pipeline

### Inspect a failed workflow

1. GitHub → **Actions** → select the run.
2. Open the failed job; the failing step is expanded automatically.
3. `php artisan test --compact` prints the failing test and assertion.
4. The image job fails at the first missing extension, binary, package version
   or file listed by `validate-image.sh`.
5. Read the job summary for the image reference and digest.

From a workstation with the GitHub CLI:

```bash
gh run list --workflow=ci.yml --limit 10
gh run view <run-id> --log-failed
```

### Verify an image in GHCR

```bash
docker login ghcr.io
docker buildx imagetools inspect ghcr.io/<owner>/benchlylabs:<sha>
docker pull ghcr.io/<owner>/benchlylabs:<sha>
docker run --rm --entrypoint php ghcr.io/<owner>/benchlylabs:<sha> -v
```

The `imagetools inspect` output includes the manifest digest. It must match the
digest in the workflow summary and in Dokploy's deployment log.

### Identify the deployed image SHA

- GitHub: the publish job summary and the deploy job summary both print the
  image reference (`:<full-sha>`) and digest.
- Dokploy: the application's **Deployments** log shows the image it pulled and
  the deployment start time.
- On the VPS:

```bash
docker ps --format '{{.Names}}\t{{.Image}}' | grep benchlylabs
docker inspect <container> --format '{{.Config.Image}} {{.Image}}'
docker image inspect <image> --format '{{index .RepoDigests 0}}'
```

The tag is the commit SHA. Do not trust `latest` for identifying a release.

### Roll back to a previous SHA

The previous image is still in GHCR; no rebuild is needed.

1. Find the previous successful publish SHA in the Actions run history or in
   Dokploy's deployment log.
2. In Dokploy, set the application image tag to that SHA.
3. Deploy and confirm the health check.
4. Run any database steps in reverse only if the release included a forward-only
   migration that requires manual repair. Laravel migrations are not rolled back
   automatically by a container rollback.
5. Record the rollback SHA and the reason.

Using the API (same contract as the workflow):

```bash
curl --fail-with-body -X POST "https://deploy.benchlylabs.com/api/application.update" \
  -H "x-api-key: $DOKPLOY_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"applicationId":"<APP_ID>","dockerImage":"ghcr.io/<owner>/benchlylabs:<previous-sha>"}'

curl --fail-with-body -X POST "https://deploy.benchlylabs.com/api/application.deploy" \
  -H "x-api-key: $DOKPLOY_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"applicationId":"<APP_ID>"}'
```

Do not roll back by retagging `latest`. Keep at least the last few SHA images in
GHCR; GitHub Packages retention for private packages is controlled by the
repository's plan and settings, so delete old versions deliberately rather than
assuming they expire.

### Rotate credentials

| Credential | Rotation |
| --- | --- |
| Dokploy pull token | Create a new read-only GitHub token, update the Dokploy registry credential, deploy once, then revoke the old token. |
| `DOKPLOY_API_TOKEN` | Create a new Dokploy API key with the same permissions, update the GitHub secret, run a manual publish from `main`, then revoke the old key. |
| `DOKPLOY_APPLICATION_ID` | Not a secret in the cryptographic sense, but stored as one. Update it if the application is recreated; verify the new ID before enabling a deploy. |
| `GITHUB_TOKEN` | Rotated automatically by GitHub Actions. Nothing to store. |
| GHCR package access | GitHub → package settings → **Manage Actions access**; remove unknown repositories or roles. |

Log out unused sessions and review Dokploy audit logs after any rotation.

---

## 9. Relationship to the Compose stack

`docker-compose.production.yml` remains the reproducible full-stack definition
and the fallback path. It builds the same Dockerfile locally and runs a separate
`scheduler` container with `schedule:work`.

The primary production path documented here uses Dokploy's Docker image
provider: one application container plus a Dokploy scheduled task. The two
shapes must not run at the same time. If you switch back to Compose, disable the
Dokploy scheduled task and the image-provider application first.

The deployment runbook in `VPS-DEPLOYMENT.md` is a private, git-ignored operator
note. This file is the committed source of truth for the pipeline itself.

---

## 10. Manual steps still required after implementation

1. Push the workflows and confirm the first CI run is green on GitHub.
2. Publish one image from `main` and verify the GHCR package is private.
3. Create the Dokploy Docker-image application with the mounts, environment,
   domain, health check and memory/CPU limits.
4. Add the read-only GHCR credential and confirm Dokploy can pull a private
   image.
5. Add the Dokploy scheduled task for the Laravel scheduler.
6. Add `DOKPLOY_API_TOKEN`, `DOKPLOY_APPLICATION_ID` and
   `DOKPLOY_DEPLOY_ENABLED=true`.
7. Run a manual deployment and verify the image SHA and health check.
8. Record the first successful production SHA for future rollbacks.
