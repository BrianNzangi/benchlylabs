# CI/CD-001 — Implementation Record

**Status:** COMPLETE for the pipeline implementation and local validation.
Production publishing and deployment are intentionally not enabled yet; the
deploy job is wired but gated by an operator-controlled repository variable, as
required by the ticket. No production deployment was performed.

**Date:** 2026-12-03

---

## 1. What was delivered

A three-stage production pipeline:

1. `ci.yml` validates every pull request, push to `main` and manual run:
   Composer install from the lockfile, frozen pnpm install, frontend build, Pest
   suite, Pint, a `linux/amd64` image build, runtime image validation, a
   container smoke test and Compose configuration validation.
2. `deploy.yml` reuses that validation, builds a release candidate, validates it
   before any push, publishes `ghcr.io/<owner>/benchlylabs:<sha>` and `:latest`
   with provenance and an SBOM, then records the digest.
3. The deploy job updates the Dokploy application's image to the exact commit
   SHA through `application.update`, triggers `application.deploy`, and is
   disabled until `DOKPLOY_DEPLOY_ENABLED=true` is set.

Production remains a single image (Nginx, two PHP-FPM pools, PDF binaries and
Python), deployed through Dokploy's Docker image provider. The Laravel scheduler
is a Dokploy scheduled task inside the application container. There is still no
queue worker and PDF processing remains synchronous with one PDF worker.

---

## 2. Files created

| File | Purpose |
| --- | --- |
| `.github/workflows/ci.yml` | Pull-request/push/manual validation; reusable via `workflow_call` |
| `.github/workflows/deploy.yml` | GHCR publish plus gated Dokploy deployment |
| `.github/scripts/validate-image.sh` | Runtime image assertions (PHP, extensions, binaries, Python, files, hygiene) |
| `.github/scripts/smoke-image.sh` | Starts the image and waits for `/up` through Nginx/PHP-FPM |
| `docs/deployment/github-actions-ghcr-dokploy.md` | Operator documentation: architecture, GHCR, Dokploy, secrets, rollback, rotation |
| `tickets/DEVOPS-TICKETS/01-CICD-GHCR-DOKPLOY/CI-CD-001.md` | Original ticket specification |
| `tickets/DEVOPS-TICKETS/01-CICD-GHCR-DOKPLOY/CI-CD-001-IMPLEMENTATION.md` | This record |

## 3. Files modified

| File | Change |
| --- | --- |
| `Dockerfile` | Added Composer platform verification, PHP extension verification, capped MuPDF parallelism, Dokploy comments, hadolint annotations |
| `docker/php/php.ini` | Coolify comment changed to Dokploy |
| `docker/php/10-web.conf` | Web worker memory limit 320 MB → 256 MB, explicit memory budget |
| `docker/php/20-pdf.conf` | Explicit memory budget comment |
| `docker/entrypoint.sh` | Scheduler comment reflects Dokploy scheduled task |
| `docker-compose.production.yml` | Documented image-provider production path, fallback role, 4 GB memory budget |

`Dockerfile`, `docker/`, `.dockerignore`, `docker-compose.production.yml` and
`requirements.txt` were already untracked in the working tree before this
ticket. They remain uncommitted. `docs/pdf-processing.md` was already modified
by the user and was not touched.

---

## 4. Dockerfile and configuration changes

### 4.1 Composer platform verification

The vendor stage keeps `--ignore-platform-reqs` because `composer:2` does not
carry `pdo_pgsql`, `redis`, `zip`, `pcntl`, `exif` or `mbstring`. The runtime
stage now copies Composer in temporarily and runs:

```text
composer check-platform-reqs --no-dev
```

after the extensions, Python runtime, application and vendor tree are in place.
The binary is removed in the same layer, so it is absent from the final image.
The build log confirms every production package requirement succeeded on
PHP 8.4.28.

### 4.2 PHP extension verification

The Dockerfile now fails the build when a required extension is missing. It
checks `pdo_pgsql`, `redis`, `zip`, `pcntl`, `exif`, `mbstring` and `xml` with
`extension_loaded()`. OPcache is a Zend extension named `Zend OPcache`, so it is
checked through `function_exists('opcache_get_status')`.

This check found a real bug during the first image build: the original loop used
`extension_loaded('opcache')`, which is false even when OPcache is active. The
build failed exactly as intended, and the check was corrected in both the
Dockerfile and `validate-image.sh`.

`composer check-platform-reqs` covers extensions declared by dependencies; the
explicit list covers extensions the application calls directly but that no
package declares.

### 4.3 MuPDF build parallelism

`MUPDF_BUILD_JOBS` was added with a default of `2` and replaces `$(nproc)`:

```text
make -C /src build=release HAVE_X11=no HAVE_GLUT=no tools -j"${MUPDF_BUILD_JOBS}"
```

Both workflows pass `MUPDF_BUILD_JOBS=2`. The checksum check on the source
tarball is unchanged. MuPDF 1.28.2 built successfully in the verification image.

### 4.4 PHP-FPM memory

Budget on the 4 GB VPS:

| Component | Cap |
| --- | ---: |
| Web pool (2 × 256 MB) | 512 MB |
| PDF pool (1 × 384 MB) | 384 MB |
| Nginx, FPM masters, PDF subprocess headroom | ~500 MB |
| **Application container** | **1400 MB** |

The web pool's PHP memory limit was reduced from 320 MB to 256 MB so the two
workers plus the PDF worker leave room for a LibreOffice/ocrmypdf subprocess
inside the container cap. The full host budget (OS, Dokploy, PostgreSQL, Redis,
application) is documented in the new deployment guide and totals ~3230 MB,
leaving ~850 MB of headroom.

### 4.5 Scheduler

The production shape is one Dokploy application plus a Dokploy scheduled task:

| Setting | Value |
| --- | --- |
| Schedule | `* * * * *` |
| Shell | `/bin/sh` |
| Command | `runuser -u www-data -- php artisan schedule:run` |

Dokploy executes the task with `docker exec` inside the running application
container, so it shares the environment, the tools volume and the logs volume.
Laravel's `withoutOverlapping(10)` locks prevent duplicate executions. The
Compose `scheduler` service remains only as the fallback/local shape and is
labelled as such.

### 4.6 Other review outcomes

- Remaining Coolify comments were changed to Dokploy; no Coolify references
  remain.
- `.dockerignore` already excluded `.env`, `.env.*`, `storage`, `public/uploads`,
  `public/build`, `tests`, `node_modules`, `vendor`, `docs`, `.github` and local
  tooling. The runtime validation asserts the resulting image has no `.env`,
  `tests/`, `node_modules/`, `public/hot` or Composer binary.
- The runtime image contains no dev dependencies (`composer install --no-dev`)
  and no build toolchain (build tools exist only in the MuPDF stage).
- No secret is passed through a build argument; the image has no `.env`.
- The Supervisor process model is unchanged: Nginx + PHP-FPM in one container.

---

## 5. CI workflow design

`ci.yml` triggers on pull requests to `main`, pushes to `main`,
`workflow_dispatch`, and `workflow_call`.

- Top-level permission: `contents: read`.
- Concurrency cancels superseded pull-request runs only.
- Actions are pinned to commit SHAs with version comments.
- No secrets are referenced by `ci.yml`.
- The test environment uses the existing Pest configuration: SQLite in memory,
  array cache/session, sync queue. No external PostgreSQL or Redis service is
  needed; adding one would be unused. `INERTIA_SSR_ENABLED=false` is set because
  `.env.example` enables SSR and CI does not run an SSR server.
- TypeScript is not a gate because `tsc --noEmit` currently fails on
  pre-existing errors in `resources/js/pages/admin/ai-visibility.tsx`; this is
  documented as a follow-up rather than silently making CI fail.

The image job:

1. Builds the production Dockerfile with Buildx, `linux/amd64`, no push, using
   the GitHub Actions cache.
2. Runs `validate-image.sh` (architecture, healthcheck, PHP version and
   extensions, `php-fpm -t`, `nginx -t`, Supervisor, entrypoint, PDF binaries,
   MuPDF version, Python package pins and imports, Laravel files, Vite manifest,
   absence of tests/secrets/build tooling).
3. Runs `smoke-image.sh`, which starts the image and waits for `/up`.
4. Validates `docker-compose.production.yml` with `docker compose config`.

## 6. Publish workflow design

`deploy.yml` triggers on pushes to `main` and `workflow_dispatch`; the publish
job requires `github.ref == 'refs/heads/main'`.

- `validate` calls `ci.yml` with `contents: read`.
- `publish` has `contents: read` and `packages: write`.
- Image name is derived from `github.repository_owner`, lowercased, and always
  `ghcr.io/<owner>/benchlylabs`.
- The release candidate is built with `load: true` and validated, including the
  smoke test, **before** any push.
- The push build publishes the full SHA and `latest`, with
  `provenance: mode=max` and `sbom: true`.
- The digest and image reference are written to `GITHUB_STEP_SUMMARY`.

## 7. Dokploy API integration

The deploy job is gated by the repository variable `DOKPLOY_DEPLOY_ENABLED` and
uses the `production` environment. When enabled it:

1. Verifies `DOKPLOY_API_TOKEN` and `DOKPLOY_APPLICATION_ID` are present.
2. Calls `POST /api/application.update` with the immutable image reference.
   Only `dockerImage` is sent so the existing registry credentials, mounts,
   environment, command and resources are preserved. `saveDockerProvider` was
   deliberately not used because it requires username/password fields and would
   overwrite the pull credential.
3. Calls `POST /api/application.deploy`.
4. Fails the workflow on any non-2xx response.
5. Records the image, digest and commit in the job summary.

The contract was checked against the Dokploy v0.31.7 OpenAPI document and the
`application` router source: update accepts `applicationId` plus `dockerImage`
and performs a partial update; deploy accepts `applicationId`; `x-api-key` is
accepted by the API handler. The call has **not** been executed against the live
instance because no token/application ID was provided.

Secrets are passed through step `env`, never interpolated into a shell command
or build argument. Curl output does not echo the token.

---

## 8. Verification results

All commands were run on 2026-12-03 in the repository working tree.

### Pest

```text
php artisan test --compact
590 passed, 5,251 assertions, 632,346 ms
```

The suite was run twice (before and after the changes) with the same result.

### Frontend

```text
pnpm build
exit 0
client build + SSR build completed (Vite 8 / rolldown)
```

### PHP formatting

```text
vendor/bin/pint --test --format=agent
{"tool":"pint","result":"passed"}
```

### Workflow and shell linting

```text
actionlint (rhysd/actionlint:latest)      exit 0
shellcheck ... (koalaman/shellcheck)      exit 0
hadolint Dockerfile                       exit 0
docker compose config --quiet             exit 0
```

`docker compose config` was run through the `docker:27-cli` image because the
local Docker installation has no Compose plugin. GitHub-hosted runners provide
the Compose plugin for the CI step.

### Docker image build

`linux/amd64` production image built successfully from the final Dockerfile:

| Field | Value |
| --- | --- |
| Tag used locally | `benchlylabs:local` |
| Image ID | `sha256:9523a94400216ee6b167ea55450693726f1a48867fd2b2039b59ab5633537627` |
| Architecture / OS | `amd64` / `linux` |
| Size | 487,353,410 bytes (~465 MiB) |
| PHP | 8.4.28 |
| MuPDF | 1.28.2 (source checksum verified) |

The build log confirms:

- `composer check-platform-reqs --no-dev`: all non-dev requirements successful.
- Extension check: "Required PHP extensions are loaded."
- `mutool version 1.28.2`.
- Python install of the exact pins (pikepdf 10.16.0, Pillow 12.2.0,
  pdfplumber 0.11.10, python-docx 1.2.0, ocrmypdf 17.13.0).
- `public/build/manifest.json` from the Vite stage.

A local environment note: the sandbox uses Kiri's Docker engine, whose BuildKit
container cannot reach Kiri's registry mirror at `172.18.0.1:47391`. The build
was completed with a temporary host-network Buildx builder, which is a
sandbox-only workaround. It was removed afterwards. GitHub-hosted runners use
standard Docker/Buildx and are unaffected.

### Runtime image validation

```text
bash .github/scripts/validate-image.sh benchlylabs:local
Architecture: amd64
Healthcheck: curl ... /up
tesseract 5.5.0
qpdf version 12.2.0
pdftoppm version 25.03.0
LibreOffice 26.8.3.1
ocrmypdf 17.13.0
Python packages OK: pikepdf==10.16.0, Pillow==12.2.0, pdfplumber==0.11.10,
  python-docx==1.2.0, ocrmypdf==17.13.0
Runtime image checks passed.
```

`php-fpm -t` and `nginx -t` passed. The script also confirmed the absence of
`.env`, `tests/`, `node_modules/`, `public/hot` and `/usr/local/bin/composer`.

### Container smoke test

```text
bash .github/scripts/smoke-image.sh benchlylabs:local
Smoke test passed: /up responded after 2 attempt(s).
```

This proves the entrypoint, Supervisor, Nginx and the PHP-FPM web pool start and
serve a request. PostgreSQL and Redis were not running; `/up` is a liveness
route.

---

## 9. GHCR publishing status

**Not published.** No GitHub remote credentials, repository owner context or
GHCR access were available in this environment. The workflow is complete and
publishes on the first push to `main` (or manual run) once committed. No image
tag or digest was produced, so none is reported.

The package must be confirmed private after that first publish; the steps are in
the deployment guide.

## 10. Dokploy status

- Registry/application configuration is documented but not applied: no access
  to the Dokploy instance or its credentials.
- The API integration is implemented and gated. Not executed live.
- The scheduled task is documented but not created.
- No production deployment was triggered.

---

## 11. Remaining manual setup

1. Commit and push the new/modified files.
2. Confirm the first CI run is green on GitHub.
3. Publish one image from `main`; verify the GHCR package is private.
4. Create the Dokploy Docker-image application with:
   - image `ghcr.io/<owner>/benchlylabs`, SHA tag
   - container port `8080`, domain `benchlylabs.com`
   - tools, logs and uploads mounts
   - production environment variables
   - health check against `/up`
   - 1400 MB / 1.0 CPU limit
5. Add the read-only GHCR pull credential in Dokploy and confirm a private pull.
6. Add the Dokploy scheduled task:
   `* * * * *`, `/bin/sh`,
   `runuser -u www-data -- php artisan schedule:run`.
7. Add repository secrets `DOKPLOY_API_TOKEN`, `DOKPLOY_APPLICATION_ID`;
   add variable `DOKPLOY_DEPLOY_ENABLED=true` (and optionally
   `DOKPLOY_API_URL`).
8. Add required reviewers to the `production` GitHub environment.
9. Run the workflow manually from `main`, verify the Dokploy log shows the
   expected SHA, and verify the container health.
10. Run migrations manually after the first deploy:
    `runuser -u www-data -- php artisan migrate --force`.

## 12. Unresolved risks and limitations

- **Dokploy API is unexercised.** The endpoints and partial-update behaviour
  were verified from the v0.31.7 source, but the live instance has not been
  called. Keep `DOKPLOY_DEPLOY_ENABLED` off until the manual steps in §11 pass.
- **GHCR privacy is unverified** until the first package publish.
- **Scheduled task is unverified on the server.** Confirm its first execution
  and the resulting deployment log entry.
- **Rollbacks do not reverse migrations.** Restore the database or apply a
  forward fix if a release included a destructive migration.
- **Image retention is manual.** The workflow never deletes old SHA tags, so
  rollback remains possible; prune old versions deliberately.
- **`latest` moves.** Deployment and rollback use the SHA only.
- **Duplicate CI on `main`** is intentional (standalone CI plus the reusable
  call from `deploy.yml`) and costs one extra test run; the image build is
  cache-assisted.
- **TypeScript is not gated** because of pre-existing errors.
- **Single-host volumes.** Tools/logs/uploads are local volumes; horizontal
  scaling would need shared storage, which is outside this ticket.
- **Local build workaround.** The Kiri host-network builder was a sandbox
  workaround, not repository configuration.

---

## 13. Follow-up — CI PDF dependency installation (2026-12-04)

The first GitHub Actions test run failed 50 tests because the hosted runner had
none of the external PDF binaries or the pinned Python runtime. The application
code was not at fault; the `tests` job in `ci.yml` now installs and verifies the
same toolchain used by the production image.

### Changes

- `.github/workflows/ci.yml`: installs qpdf, Poppler, Ghostscript, LibreOffice
  Writer, Tesseract, the pinned Python packages from `requirements.txt` and
  MuPDF 1.28.5 before Pest runs; verifies every binary and package; points the
  `PDF_*` and `LIBREOFFICE_BINARY` variables at the CI runtimes.
- MuPDF 1.28.5 is built from the official source tarball with its published
  SHA-256 and cached under `$RUNNER_TEMP`. Ubuntu 24.04's MuPDF 1.23 package
  cannot run the compressor options added in 1.27.
- `tests/Feature/WordToPdfTest.php`: resolves LibreOffice from
  `documents.word_to_pdf.binary` and keeps the Windows install path only as a
  local fallback, so the same tests run on Linux CI.
- `deploy.yml` needed no change: its `validate` job calls the reusable
  `ci.yml`, so both workflows receive the fix.

### Verification

- `actionlint -shellcheck=shellcheck` (via `rhysd/actionlint:latest`): clean.
- Symfony YAML parse of `ci.yml`: clean.
- `vendor/bin/pint --dirty --format agent`: passed.
- `php artisan test --compact tests/Feature/WordToPdfTest.php`: 9 passed,
  53 assertions.
- The full Linux dependency installation could not be replayed in the local
  sandbox because its Docker network cannot reach the Ubuntu mirrors. The first
  GitHub Actions run after this commit is the end-to-end check.

### Note

The production image still pins MuPDF 1.28.2 (1.27+ is the runtime
requirement). CI uses 1.28.5 because `RealMuPdfCompressionTest` asserts that
version; both releases support the compressor options the application uses.
