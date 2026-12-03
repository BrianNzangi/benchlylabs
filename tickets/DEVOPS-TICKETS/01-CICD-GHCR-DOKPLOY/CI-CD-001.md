# CI/CD-001 — GitHub Actions, GHCR and Dokploy Deployment

## Issues to resolve

1. **Composer platform verification:** `--ignore-platform-reqs` bypasses dependency checks. Add `composer check-platform-reqs --no-dev` against the completed runtime image.
2. **MuPDF build resources:** GitHub-hosted runners should handle compilation. Limit build parallelism if necessary.
3. **PHP-FPM memory:** Two web workers and one PDF worker can consume significant memory. We need to account for the VPS's 4 GB RAM, including Dokploy, PostgreSQL and Redis.
4. **PHP extension verification:** Add an automated check for required extensions, including any used by application dependencies.
5. **Stale comment:** Your `php.ini` still says Coolify injects environment variables. Change that comment to Dokploy.
6. **Scheduler:** The provided configuration does not establish how the Laravel scheduler will run in Dokploy. We should configure this separately rather than assume it is handled by the web container.

## Objective

Implement a secure production CI/CD pipeline for Benchly Labs using:

- Private GitHub repository
- GitHub Actions for CI and Docker image builds
- GitHub Container Registry (GHCR) for private production images
- Dokploy v0.31.7 for production deployment
- Existing production Dockerfile and Docker configuration

The pipeline must build and validate the production image before publishing it. Production deployment must happen only after a successful image push.

Do not deploy to production during initial implementation or validation.

## 1. Inspect the existing repository

Before modifying files, inspect:

- `Dockerfile`
- `.dockerignore`
- `composer.json` and `composer.lock`
- `package.json` and `pnpm-lock.yaml`
- `requirements.txt`
- `docker/`
- `.env.example`
- Existing GitHub Actions workflows
- Pest configuration and test environment
- Laravel application and PDF processing configuration

Preserve the existing application architecture and production Dockerfile unless a concrete issue requires a change.

The application uses a single production image containing Nginx, PHP-FPM, PDF binaries and Python dependencies. PostgreSQL and Redis are external services.

There must be no dedicated PDF queue worker. PDF processing remains synchronous, with the PDF PHP-FPM pool restricted to one child process.

## 2. GitHub Actions workflows

Create:

`.github/workflows/ci.yml`

The workflow must:

- Run on pull requests targeting `main`.
- Run on pushes to `main`.
- Support manual execution through `workflow_dispatch`.
- Use pinned or maintained GitHub Actions versions.
- Set minimal permissions at workflow/job level.
- Avoid exposing production secrets to pull-request workflows.
- Use concurrency controls to avoid unnecessary duplicate runs.

### CI validation

Run appropriate checks for the existing stack:

- Install PHP dependencies using the lockfile.
- Install Node dependencies using the frozen pnpm lockfile.
- Run frontend production compilation.
- Run the Pest test suite.
- Run relevant formatting, static analysis or type checks if already configured.
- Validate Docker build configuration.

Do not introduce a new testing framework or replace Pest.

Inspect the current test environment and configure PostgreSQL/Redis services only where required by the existing tests. Do not silently skip tests that need these services.

### Docker image build validation

Build the production Dockerfile on pull requests without pushing an image.

Use Docker Buildx and GitHub Actions cache.

The build must target `linux/amd64`, matching the VPS architecture.

Check the final image for:

- PHP version and required extensions.
- Nginx and PHP-FPM availability.
- PDF binaries: `qpdf`, `pdftoppm`, `mutool`, `tesseract`, `ocrmypdf`, and LibreOffice.
- Python virtual environment and required Python packages.
- Laravel application files and compiled frontend assets.
- Entrypoint and Supervisor configuration.
- Healthcheck configuration.

Do not assume that a successful Docker build proves runtime compatibility.

Investigate the existing Composer `--ignore-platform-reqs` usage. Identify why it is necessary and verify that the final runtime image satisfies all actual Composer platform requirements. Do not remove the flag without validating the Composer build stage and runtime requirements.

## 3. GHCR image publishing

Create or extend:

`.github/workflows/deploy.yml`

Trigger publishing only on pushes to `main` and manual execution from `main`.

Use:

`ghcr.io/<github-owner>/benchlylabs`

Do not hardcode the GitHub owner. Derive it from GitHub Actions context and normalize the image name to lowercase.

Authenticate to GHCR using the built-in `GITHUB_TOKEN`.

Required permissions:

- `contents: read`
- `packages: write`

Publish these tags:

- Full commit SHA: immutable deployment reference.
- `latest`: convenience reference.

Example:

- `ghcr.io/<owner>/benchlylabs:<full-commit-sha>`
- `ghcr.io/<owner>/benchlylabs:latest`

Use Docker Buildx with layer caching.

Do not publish images from pull requests.

Do not publish an image if tests or build validation fail.

Generate image provenance and an SBOM if supported by the selected Buildx/GitHub Actions configuration.

Record the resulting image digest in the workflow output and deployment logs.

## 4. Dokploy private registry configuration

Document the manual Dokploy setup.

The production application must use Dokploy's Docker image provider, not its Git repository build provider.

Configure the image as:

`ghcr.io/<owner>/benchlylabs`

Configure the tag to use the immutable commit SHA supplied by the deployment workflow, using the supported Dokploy image/tag configuration.

Configure GHCR authentication in Dokploy.

Use a dedicated GitHub token with only the permissions required to pull packages, preferably a fine-grained or appropriately scoped read-only credential.

Do not reuse the GitHub Actions publishing token.

Do not put registry credentials in the repository, Dockerfile, workflow YAML, or image build arguments.

Verify that Dokploy can authenticate and pull a private GHCR image before attempting production deployment.

## 5. Dokploy deployment trigger

Use the documented Dokploy API.

Endpoint:

`POST https://deploy.benchlylabs.com/api/application.deploy`

Authentication:

`x-api-key: <DOKPLOY_API_TOKEN>`

JSON body:

`{"applicationId":"<DOKPLOY_APPLICATION_ID>"}`

The workflow must read these GitHub Actions secrets:

- `DOKPLOY_API_TOKEN`
- `DOKPLOY_APPLICATION_ID`

Do not invent or hardcode either value.

The deployment step must:

1. Run only after the GHCR image has been pushed successfully.
2. Use the exact immutable commit-SHA image tag.
3. Trigger the Dokploy application deployment.
4. Fail the workflow if the API request fails.
5. Avoid printing API tokens or other secrets.
6. Record the commit SHA and image digest associated with the deployment.

Verify the exact API behavior against the installed Dokploy version before enabling this step.

If the API call triggers a deployment but Dokploy does not update the configured image tag automatically, implement the correct supported image-tag update mechanism before enabling automatic deployment. Do not assume that triggering deployment alone changes the tag.

Do not use an undocumented endpoint or invent a Dokploy action.

## 6. Dockerfile and configuration review

Review the existing Dockerfile and supporting configuration for production readiness.

Specifically:

- Update remaining stale Coolify comments to Dokploy or platform-neutral wording.
- Check PHP extensions against Composer requirements.
- Check the runtime image for required executables and libraries.
- Verify MuPDF download checksum validation.
- Review build-stage dependency pinning.
- Review Python dependency installation.
- Confirm that no `.env` or production secret enters the image.
- Confirm that `public/uploads`, storage contents, local caches and other runtime data are excluded from the build context where appropriate.
- Confirm that the final image does not contain tests, development dependencies or unnecessary build tools.
- Confirm that the image runs with the intended entrypoint and Supervisor process model.

Do not make unrelated architectural changes.

Do not introduce a queue worker or change synchronous PDF processing.

Do not introduce Cloudflare R2 as part of this ticket.

## 7. Security requirements

- Keep the GitHub repository private.
- Keep the GHCR package private.
- Use `GITHUB_TOKEN` for publishing.
- Use a separate read-only registry credential for Dokploy.
- Store Dokploy API credentials only in GitHub Actions secrets.
- Never log secrets.
- Never pass secrets through Docker build arguments.
- Do not expose the Dokploy API token in workflow artifacts.
- Do not grant pull-request workflows production deployment permissions.
- Do not deploy from branches other than `main`.
- Pin third-party GitHub Actions to reviewed versions or commit SHAs where practical.

## 8. Deployment safety

For the initial implementation:

- Build and test the image.
- Push a test image to GHCR only after successful validation.
- Verify the package is private.
- Verify Dokploy can pull the image.
- Do not trigger production deployment automatically yet.

Report the exact manual configuration required to enable the deployment step.

Automatic deployment may be enabled only after the user confirms the Dokploy registry connection, application ID, API token and image configuration.

Use immutable SHA tags for production deployments. Preserve the previous deployed SHA tag so rollback is possible.

Do not rely exclusively on `latest` for deployment or rollback.

## 9. Documentation

Create:

`docs/deployment/github-actions-ghcr-dokploy.md`

Document:

- CI/CD architecture.
- Workflow triggers.
- Required GitHub Actions permissions.
- GHCR package visibility and authentication.
- Dokploy registry setup.
- Dokploy API configuration.
- Required GitHub Actions secrets.
- How to inspect a failed workflow.
- How to verify an image in GHCR.
- How to identify the deployed image SHA.
- How to roll back to a previous image SHA.
- How to rotate credentials.

Do not include actual tokens or credentials.

## 10. Completion report

Provide:

- Files created and modified.
- CI workflow results.
- Pest test results.
- Frontend build results.
- Docker image build results.
- Runtime image validation results.
- GHCR publishing status.
- Published image tag and digest, if published.
- Dokploy API integration status.
- Any remaining manual setup.
- Any unresolved risks.

Mark the ticket COMPLETE only when the implemented checks pass.

Do not claim production deployment succeeded unless it was explicitly performed and verified.
