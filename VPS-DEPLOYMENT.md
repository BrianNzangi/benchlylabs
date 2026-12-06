# Benchly Labs — production deployment on Dokploy

**Target:** one Ubuntu 24.04 VPS (2 Slices: 1 vCPU, 4 GB RAM, 80 GB SSD, 4 TB transfer), Dokploy (self-hosted, Docker Swarm + Traefik), Cloudflare Free, and the existing Benchly Labs Laravel application.

**Status:** initial production launch runbook. Written against the repository at commit `61205dd` (Laravel 13.44.1, PHP 8.4, Inertia/React, PostgreSQL, Redis, synchronous PDF processing) and Dokploy's current self-hosted release line (`v0.31.x`, Traefik `v3.8`, no `dokploy-redis`). Dokploy moves quickly; verify the panel version and UI labels before following a step you have not seen.

**Scope:** this guide replaces the previous manual Nginx + PHP-FPM + Supervisor deployment and the earlier Coolify draft. It does not change Benchly Labs branding, product scope, or application functionality. It documents the deployment, the Dokploy/Docker configuration, the operational runbooks, and the verified constraints of the confirmed infrastructure.

> This file is intentionally ignored by Git (`.gitignore` includes `/VPS-DEPLOYMENT.md`). Keep it on the server or in your private notes. The `Dockerfile`, `docker-compose.production.yml`, `docker/` and `requirements.txt` are the source of truth for the image and **must be committed to the production branch** — Dokploy clones the repository to build. They are currently untracked in this working tree, so commit them before the first deploy and keep them in Git history (§12.1).

---

## 0. Context legend

Commands and actions are labelled so they are not mixed up:

| Label | Where it runs |
| --- | --- |
| **VPS** | Root (or sudo) shell on the Ubuntu server |
| **Dokploy** | Dokploy dashboard action |
| **Container** | Dokploy terminal for the `web`/`scheduler` container, or `docker exec` on the VPS |
| **Windows** | PowerShell on the local Windows machine |

Never paste production secrets into Git, a Dockerfile, this guide, a ticket, or a chat. Use the placeholders and Dokploy's secret fields.

---

## 1. What is actually being deployed

The repository is the source of truth. The facts below were checked against the code, not assumed:

| Item | Verified value |
| --- | --- |
| Framework | Laravel 13.44.1 (`composer.lock`) |
| PHP | `^8.3` in `composer.json`; local runtime 8.4.25 |
| Frontend | Inertia.js v3 + React 19, Vite 8, pnpm 10 lockfile |
| Database | PostgreSQL (`DB_CONNECTION=pgsql`) |
| Cache/session | Redis (`CACHE_STORE=redis`, `SESSION_DRIVER=redis`) |
| Queue | **None.** `QUEUE_CONNECTION=sync` is the documented default; there is no `app/Jobs`, no `dispatch()` and no queue worker. |
| PDF processing | **Synchronous inside the web request.** There are no queued PDF jobs. |
| PDF binaries | `qpdf`, `pdftoppm`/`pdfinfo` (Poppler), `mutool` (MuPDF), `ocrmypdf` + Tesseract, LibreOffice headless |
| Python tools | `pikepdf`, Pillow, pdfplumber, python-docx (see `requirements.txt`) |
| Temporary files | `storage/app/private/tools` (private `tools` disk, `serve => false`) |
| Public content files | `public/uploads/articles`, `public/uploads/ads` |
| Scheduler | 4 tasks: `tools:cleanup` every 15 min, `content:publish-scheduled` every minute, `analytics:cleanup` daily 02:30, `contact:cleanup` daily 03:10 |
| Health endpoint | `GET /up` (Laravel health route) |
| Admin bootstrap | `php artisan admin:create`, `admin:grant`, `admin:revoke` |
| Mail | Plunk transport; the only mailable is the contact-form notification |
| Registration / password reset | **Not implemented.** The public tool site is anonymous; `/register`, `/login`, `/forgot-password`, `/reset-password`, `/verify-email` are permanent redirects to `/`. |
| SSR | No Inertia SSR server is deployed. The SSR bundle is built by Vite but not served. |

### Deployment shape

```
Internet
  └─ Cloudflare (DNS, TLS edge, WAF/rate limit, cache bypass rules)
       └─ Dokploy Traefik (container `dokploy-traefik`, ports 80/443)
            ├─ web container  (Nginx :8080 + PHP-FPM web pool x2 + PHP-FPM pdf pool x1)
            │    ├─ PostgreSQL  (Dokploy database service, dokploy-network)
            │    └─ Redis       (Dokploy database service, dokploy-network)
            └─ scheduler container (php artisan schedule:work, same image)
```

- One image: Nginx, PHP-FPM, the PDF binaries, and the Python runtime.
- Two Compose services: `web` and `scheduler`.
- **No queue worker.** There are no jobs.
- **No host Nginx, PHP-FPM, Supervisor, PostgreSQL or Redis.** Dokploy/Docker owns them.
- PostgreSQL and Redis are Dokploy database resources. They are **not** published publicly and are **not** defined in the Compose file. They join the same `dokploy-network` overlay as the Compose services.

### Dokploy on this server

The official installer (already run) leaves this behind:

| Piece | Name | Port |
| --- | --- | --- |
| Panel (Swarm service) | `dokploy` | `3000` (host publish) |
| Panel database (Swarm service) | `dokploy-postgres` | internal only |
| Reverse proxy (container) | `dokploy-traefik` | `80`, `443` (TCP/UDP) |
| Shared overlay network | `dokploy-network` | — |
| Config directory | `/etc/dokploy` | — |

- The panel's own Postgres password is a Docker secret (`dokploy_postgres_password`); the auth secret is `dokploy_auth_secret`. They are not in `/etc/dokploy`, so the panel's built-in backup (which covers `/etc/dokploy` and `dokploy-postgres`) is the recovery path, not a copied `.env` file.
- `dokploy-redis` does not exist on current versions (removed in `v0.29.9`). Do not create one.
- Dokploy controls the local host through the Docker socket, not SSH. SSH is for you, not the platform.

### Responsibilities

| Dokploy manages | You still manage |
| --- | --- |
| Image build, Compose lifecycle, Traefik routing, TLS certificates you upload, domains, environment storage, database containers, database/volume backups to S3 | OS updates, SSH keys, firewall, Docker host security, domain/DNS, Cloudflare, S3 bucket, off-site copies, restore tests, monitoring alerts, secret recovery |

---

## 2. Capacity and hard limits (read before deploying)

### 2.1 The 1-core reality

Dokploy's documented minimum is **2 GB RAM and 30 GB disk**; this VPS has 4 GB and 80 GB, so it clears the published minimum. Dokploy publishes no CPU-core minimum, but Docker Swarm, the panel, Traefik, image builds and PDF work all share a **single core**, so this is a resource-constrained deployment, not a comfortable one.

Consequences:

- **Image builds are slow.** MuPDF, Node/Vite, Composer and the Python wheels can take **15–30 minutes** on the first build. Docker layer caching makes later deployments much faster, but avoid rebuilding during peak traffic.
- **PDF work is serialized by design.** One PDF operation at a time (see §10). A second PDF request waits, then receives a plain `503` if it waits too long.
- **Everything shares one core.** During a long OCR/Word-to-PDF job, normal page latency increases.
- **Do not run unrelated applications on this VPS.** The budget in §2.3 assumes Benchly Labs only.
- **Keep concurrent builds at 1.** Dokploy has a Concurrent Builds setting; with one core, parallel builds (and parallel deploys) will starve the site. Set it to 1 in the server settings.

If the server is consistently above ~80% CPU or swaps, the first upgrade is **2 vCPU cores** (keep 4 GB RAM). That is an infrastructure upgrade, not a code change.

### 2.2 Cloudflare Free limits that shape the product

These are edge limits, not application bugs:

| Limit | Cloudflare Free | What it means here |
| --- | --- | --- |
| Upload request body | **100 MB** | The application is configured for **80 MB per operation** and Nginx/PHP for **90 MB**. A request near 100 MB can still be rejected at the edge. |
| Origin response timeout | **100 seconds** | PDF timeouts are capped at **80 s** and page counts reduced. Long OCR or PDF-to-Word jobs can still receive a Cloudflare `524`; the application may finish the work, but the browser gets the edge error. |
| Cache | Static assets only by default | HTML, PDF processing and downloads are explicitly bypassed (see §5.4). |

If larger uploads or longer jobs become a product requirement, the safe options are a non-proxied processing hostname or a paid edge plan/Enterprise timeout increase. Both change the confirmed infrastructure; do not silently raise the app limits without addressing the edge.

### 2.3 Resource budget

Caps are enforced where Docker/Dokploy allows. The OS line is a reservation, not a container. Dokploy's own footprint varies by version and build activity; measure it and adjust.

| Component | CPU cap | Memory cap | Notes |
| --- | --- | ---: | --- |
| Ubuntu + Docker + kernel | — | ~450 MB | Page cache is reclaimable; do not count it as free. |
| Dokploy control plane (`dokploy` + `dokploy-postgres` + `dokploy-traefik`) | — | ~900 MB (measure) | No hard caps by default; see below. |
| `web` container | 1.0 | 1,400 MB | Nginx + 2 web FPM workers + 1 PDF FPM worker + PDF subprocesses. |
| `scheduler` container | 0.25 | 160 MB | `schedule:work`, one Laravel process. |
| PostgreSQL (app) | 0.5 | 384 MB | Dokploy database resource; see §9.2. |
| Redis (app) | 0.25 | 96 MB | `maxmemory 64mb`; see §9.3. |
| **Reserved total** | — | **~3,390 MB** | Leaves ~700 MB of headroom on a 4 GB machine. |

That headroom is intentionally not allocated. It absorbs PDF spikes, page cache, SSH sessions and Dokploy's own jobs. If `free -m` shows less than ~250 MB available during normal traffic, reduce the `web` cap or upgrade RAM.

Optional caps for Dokploy's own Swarm services. Measure first (`docker stats --no-stream`) and leave headroom for builds; re-apply after a Dokploy upgrade, which recreates the service:

```bash
docker service update --limit-memory 768M dokploy
docker service update --limit-memory 256M dokploy-postgres
```

Traefik is a standalone container created by Dokploy. Dokploy recreates it on updates and when Traefik settings change, so a `--memory` flag added manually would be lost; leave it uncapped.

### 2.4 Application-level limits that are intentional

The deployment review found the following. They are documented, not hidden:

1. **Synchronous PDF processing.** Concurrency is controlled by a one-worker PHP-FPM pool (§10), not by a queue. A queue with a single worker would be the better long-term design, but it requires an application change and approval. It is not part of this launch.
2. **Stale `.processing` markers.** `ToolOperationCleanup` skips any operation with a `.processing` marker. A request killed by a deploy, an OOM kill or a hard crash can leave an operation directory that the scheduled cleanup will never remove. §10.6 provides a safe manual cleanup; an application-level stale-marker check is the proper fix and requires a code change.
3. **No seed for ads.** `database/seeders` contains categories, pages and the 25 articles, but **no advertisement seeder**. A fresh production database has no ads until they are created in `/admin/ads`. Do not claim ads are seeded.
4. **No password-reset flow.** There is no password-reset email or route. If the admin password is lost, create a new administrator with `admin:create` and revoke the old one with `admin:revoke`.
5. **MuPDF version.** The compressor uses `mutool clean --structure=keep` and `--recompress-images-when=smaller`, which require **MuPDF 1.27+**. Debian 13 ships 1.25.1. The image builds and pins **MuPDF 1.28.2**; do not replace it with the distro package.
6. **`ocrmypdf` version.** The OCR service uses `--pdfa-backend`, `--rasterizer pypdfium`, `--pdf-renderer fpdf2` and the image-mpixel flags. These require **ocrmypdf 17.13+**. The image pins 17.13.0.
7. **No queue tables.** There are no `jobs`/`failed_jobs` migrations. Do not add a queue worker to "fix" a backlog that cannot exist.
8. **No post-deploy hook for Compose.** Dokploy runs `docker compose up` for a Compose service; it has no "post-deployment command" field for Compose (unlike Applications). Migrations are a manual step after each release (§9.4), or a CI/API action you add deliberately.

---

## 3. Repository runtime inventory

Verified from the repository; use this when reviewing a deployment failure.

### 3.1 PHP extensions

Required at runtime:

- `pdo_pgsql` (PostgreSQL)
- `redis` (phpredis; cache/session)
- `zip` (Split PDF packaging via `ZipArchive`)
- `pcntl` (scheduler signal handling)
- `exif` (JPEG orientation; the app checks `function_exists('exif_read_data')`)
- `mbstring`, `xml`, `opcache`
- built-in: `curl`, `fileinfo`, `openssl`, `pdo`, `session`, `tokenizer`

`gd` and `imagick` are **not** used by the PDF path (JPEGs are embedded directly; Pillow handles image decoding in Python). Do not add them "just in case".

### 3.2 PDF binaries and minimum versions

| Binary | Config key | Used by | Minimum / pinned |
| --- | --- | --- | --- |
| `qpdf` | `PDF_QPDF_BINARY` | merge, split, rotate, protect, unlock, validation | Debian 13 `qpdf` 12.x is fine |
| `pdftoppm` | `PDF_RENDERER_BINARY` | PDF → JPG | Poppler 25.x |
| `pdfinfo` | `PDF_INFO_BINARY` | page dimensions before rendering | Poppler 25.x |
| `mutool` | `PDF_COMPRESSOR_BINARY` | compress | **1.27+ required; image builds 1.28.2** |
| `ocrmypdf` | `PDF_OCR_BINARY` | OCR | **17.13.0 pinned** |
| `tesseract` | `PDF_OCR_TESSERACT_DIRECTORY` (`/usr/bin`) | OCR engine | `tesseract-ocr` + `tesseract-ocr-eng` |
| `libreoffice` | `LIBREOFFICE_BINARY` | Word → PDF | `libreoffice-writer` (headless) |
| Python + venv | `PDF_*_PYTHON` | page numbers, watermark, create, PDF → Word | Python 3.13 + `requirements.txt` |

`ghostscript` is installed for ocrmypdf/PDF tooling compatibility, even though the OCR invocation prefers the internal/pypdfium/fpdf2 backends.

### 3.3 File locations

| Path | Purpose | Persistent? |
| --- | --- | --- |
| `storage/app/private/tools` | Uploaded inputs, work dirs, outputs, `operation.json`, `.processing` marker | Volume, **temporary** |
| `storage/logs` | `laravel-YYYY-MM-DD.log`, `security-YYYY-MM-DD.log` | Volume |
| `public/uploads/articles` | Generated article covers / admin-uploaded images | Volume, public content |
| `public/uploads/ads` | Admin-uploaded ad images | Volume, public content |
| `storage/framework/*`, `bootstrap/cache` | Compiled views, config/route caches | Ephemeral (rebuilt per container) |
| `/tmp` | PHP upload temp files, Nginx body temp, Python/LibreOffice scratch | Ephemeral (container layer) |
| `public/build` | Vite assets | Baked into the image |

### 3.4 Scheduled tasks

`routes/console.php` registers exactly:

```
tools:cleanup              every 15 minutes, withoutOverlapping(10)
analytics:cleanup          daily at 02:30, withoutOverlapping(10)
content:publish-scheduled  every minute, withoutOverlapping(10)
contact:cleanup            daily at 03:10, withoutOverlapping(10)
```

The `scheduler` service runs `runuser -u www-data -- php artisan schedule:work`, which is Laravel's long-running scheduler under the unprivileged application user. Do not add a host cron entry and do not create a Dokploy scheduled job for these tasks — one scheduler must own them.

### 3.5 Health and mail

- `GET /up` is provided by Laravel's health route. It is a **liveness** check; it does not check PostgreSQL or Redis. The Compose health check uses it with `Host: benchlylabs.com`.
- `MAIL_MAILER=plunk`, API base `https://next-api.useplunk.com` (matches Plunk's published API reference), endpoint `/v1/send`. The only mailable is `ContactMessageReceived`, sent synchronously after a contact submission.
- There are no password-reset, email-verification, or account emails. Do not test flows that do not exist.

---

## 4. VPS preparation

**VPS** unless noted.

### 4.1 Baseline

Use Ubuntu 24.04 LTS. A fresh server is strongly preferred; remove any snap-installed Docker first (Dokploy's installer runs `get.docker.com` and initializes Swarm, which does not coexist cleanly with snap Docker).

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y ca-certificates curl git ufw fail2ban unattended-upgrades
sudo timedatectl set-timezone UTC
sudo dpkg-reconfigure -plow unattended-upgrades
```

Do **not** install Nginx, PHP, PostgreSQL, Redis or Supervisor on the host. They belong in containers. Do not run a second reverse proxy on ports 80/443.

Harden the Docker daemon logging (Dokploy's own log rotation guidance). Create `/etc/docker/daemon.json`:

```json
{
  "live-restore": true,
  "userland-proxy": false,
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  }
}
```

```bash
sudo systemctl restart docker
docker ps --format 'table {{.Names}}\t{{.Status}}'
```

`live-restore` keeps running containers up across the daemon restart. Confirm `dokploy`, `dokploy-postgres.*` and `dokploy-traefik` are still running afterwards. If you had already deployed the app, confirm the `web`/`scheduler` containers too.

### 4.2 SSH access

Create your own sudo user and install your key:

```bash
adduser deploy
usermod -aG sudo,docker deploy
rsync --archive --chown=deploy:deploy ~/.ssh /home/deploy/
```

Test a second SSH session as `deploy` **before** changing `sshd_config`.

Dokploy manages the **local** server through `/var/run/docker.sock`, not over SSH, so the panel does not need root SSH here. Follow Dokploy's hardening baseline:

```
PubkeyAuthentication yes
PasswordAuthentication no
PermitRootLogin no
KbdInteractiveAuthentication no
```

```bash
sudo sed -i 's/^#\?PermitRootLogin.*/PermitRootLogin no/' /etc/ssh/sshd_config
sudo sed -i 's/^#\?PasswordAuthentication.*/PasswordAuthentication no/' /etc/ssh/sshd_config
sudo sed -i 's/^#\?KbdInteractiveAuthentication.*/KbdInteractiveAuthentication no/' /etc/ssh/sshd_config
sudo sshd -t && sudo systemctl reload ssh
```

> If you later add this machine to **another** Dokploy instance as a **Remote Server**, that flow expects root SSH (it provisions over SSH). Use a dedicated key for that case and only re-enable root on `prohibit-password` if you actually adopt Remote Servers. For a single-server install, keep root disabled.

Optionally restrict port 22 to known IPs at the provider firewall. Do not add password authentication back for convenience.

### 4.3 Firewall

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status verbose
```

**Docker and Swarm bypass UFW for published ports.** Traefik is a plain container with `-p 80:80 -p 443:443`, and the panel is a Swarm service published in host mode on `3000`; neither is governed by a `ufw deny 3000` rule. Treat the **provider firewall** as the authoritative control for 3000, or install `ufw-docker` so UFW and Docker agree:

```bash
sudo wget -O /usr/local/bin/ufw-docker https://github.com/chaifeng/ufw-docker/raw/master/ufw-docker
sudo chmod +x /usr/local/bin/ufw-docker
sudo ufw-docker install
sudo systemctl restart ufw
```

Do **not** publish ports 5432/6379 for the application database or Redis, at the firewall or in Dokploy ("External Credentials").

### 4.4 Dokploy installation (verify the existing install)

Dokploy is **already installed**. Use this section to verify it. The install command below is **rebuild/DR reference only — do not run it on the live host**: the official script runs `docker swarm leave --force` and re-initializes the Swarm, which would tear down the panel and every service on it.

The installer requires root, a non-container Linux host, and **ports 80, 443 and 3000 free**. It installs Docker if missing, runs `docker swarm init`, creates `dokploy-network`, and creates `dokploy-postgres`, `dokploy` and `dokploy-traefik`:

```bash
# REBUILD/DR ONLY. Never run this on the live server: it leaves the Swarm.
# Run as root, on the host (not inside a container).
curl -sSL https://dokploy.com/install.sh | sh
```

The script creates **no** admin account. You create the first administrator in the browser after installation, so have the password ready in your password manager.

Verify what is running, and record the version:

```bash
docker info --format '{{.ServerVersion}}'
docker node ls
docker service ls
docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
docker service inspect dokploy --format '{{.Spec.TaskTemplate.ContainerSpec.Image}}'
docker network inspect dokploy-network --format '{{range .IPAM.Config}}{{.Subnet}} {{end}}'
```

Expected: `dokploy` and `dokploy-postgres` services converged; `dokploy-traefik` running with 80/443 published; `dokploy-network` created (it is an overlay, usually `10.0.0.0/24`).

Update Dokploy only during a maintenance window:

```bash
curl -sSL https://dokploy.com/install.sh | sh -s update
```

Then open `http://<VPS_IP>:3000`, create the administrator account immediately (there is no environment-variable bootstrap), and enable 2FA or a passkey before doing anything else.

### 4.5 Panel access and locking down port 3000

The panel listens on `3000` and is published on all interfaces by Swarm. Until you close it, restrict it.

```bash
sudo ss -lntp | grep -E ':80|:443|:3000|:8080'
```

Expected: 80/443 on `dokploy-traefik`, 3000 on the `dokploy` Swarm task. Port **8080** should be absent; if it is present, the Traefik dashboard is enabled — turn it off in **Settings → Web Server → Traefik** (or block it at the firewall).

Choose one:

1. **Provider firewall (recommended).** Allow TCP 3000 only from your administration IPs, and use an SSH tunnel for normal access:

   ```powershell
   ssh -N -L 3000:127.0.0.1:3000 deploy@<VPS_IP>
   ```

   Then open `http://127.0.0.1:3000`. Keep the tunnel open only while administering the server.

2. **Tailscale.** Add the host to your tailnet, allow 3000 on `tailscale0`, and deny it publicly (§4.7).

3. **Panel domain, then disable 3000.** Only do this once the domain works end to end. Dokploy → **Settings → Server**: set **Host** to the panel hostname and enable **HTTPS**; add the hostname in DNS first. If you put Cloudflare Access in front of it, also set `BETTER_AUTH_TRUSTED_ORIGINS` (comma-separated origins) or logins hang. Then use **Settings → Web Server → Server → Disable Port 3000**. If you lose access, re-publish it:

   ```bash
   docker service update --publish-add published=3000,target=3000,mode=host dokploy
   ```

   Behind the Cloudflare proxy, Let's Encrypt's HTTP-01 validation can fail; verify the panel certificate (or use your uploaded Origin Certificate if Dokploy applies it to the panel route) **before** you disable 3000. If the certificate is wrong, keep the port restricted instead.

Do not expose the panel with only a password and no firewall. The panel holds every deployment secret and the Docker socket.

### 4.6 OS maintenance

`unattended-upgrades` handles security patches. Reboot during a maintenance window:

```bash
sudo reboot
```

After a reboot, verify the Dokploy services and the app containers return before announcing the service. On older Dokploy versions, `dokploy-traefik` can fail to start before the Swarm network is ready; if it is missing:

```bash
docker start dokploy-traefik
docker logs --tail 100 dokploy-traefik
```

Fail2ban is optional once password SSH is disabled. If enabled, do not ban Cloudflare's shared addresses; use the real client IP configuration in §5.6 first.

### 4.7 Optional: Tailscale for administration

Tailscale is **not required** for this launch. If you want SSH and the panel off the public internet without exposing port 3000:

```bash
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up --ssh --hostname=benchlylabs-prod
sudo ufw allow in on tailscale0
```

Then deny 3000 from the public interface at the provider firewall and administer the panel over the tailnet (`http://<tailnet-ip>:3000`). Do not use Tailscale Funnel for the application unless you deliberately want a second public entry point.

---

## 5. Cloudflare configuration

### 5.1 DNS

In Cloudflare → DNS:

| Type | Name | Content | Proxy |
| --- | --- | --- | --- |
| A | `benchlylabs.com` | `<VPS_IPV4>` | Proxied (orange) |
| A | `www` | `<VPS_IPV4>` | Proxied (orange) |
| AAAA | `benchlylabs.com` / `www` | `<VPS_IPV6>` | Proxied, **only if the VPS has working IPv6** |

Do **not** create an `A` record for the panel hostname unless you deliberately use the panel-domain option in §4.5.

If the VPS has no IPv6, do not create AAAA records. A broken AAAA record is a common cause of intermittent timeouts. Verify with:

```powershell
Resolve-DnsName benchlylabs.com -Type A
Resolve-DnsName benchlylabs.com -Type AAAA
```

### 5.2 TLS: Full (strict) with a Cloudflare Origin Certificate

Because Cloudflare Free imposes a 100 s origin timeout and the application is behind a proxy, use a **Cloudflare Origin Certificate** on the origin instead of relying on HTTP-01 Let's Encrypt renewals through the proxy. This also lets you lock the origin firewall to Cloudflare ranges.

**Cloudflare:** SSL/TLS → Origin Server → **Create Certificate**:

1. Hostnames: `benchlylabs.com` and `*.benchlylabs.com`.
2. Validity: 15 years. Key type: RSA 2048 (or ECDSA if you prefer).
3. Save the certificate and private key.

**Dokploy:** Certificates → **Add Certificate**:

- Name: `benchlylabs-origin`
- Certificate Data: the PEM certificate
- Private Key: the PEM key

Dokploy serves an uploaded certificate for any domain whose name matches it. Keep the PEM out of Git and chat; the panel stores it.

**Dokploy → Compose service → Domains** (after §9.4 creates the service): set the domain's **Certificate Provider** to **None**. Do not use **Let's Encrypt** for this domain: the origin is behind Cloudflare, and the Origin CA certificate is the intended trust path.

**Cloudflare:** SSL/TLS → Overview:

- SSL/TLS encryption mode: **Full (strict)**.
- Edge Certificates → **Always Use HTTPS**: On.
- Minimum TLS version: **TLS 1.2**.
- Opportunistic Encryption: On.
- TLS 1.3: On.

Do **not** enable HSTS at the Cloudflare edge yet. The origin sends HSTS with `includeSubDomains=false` (see §7.3). Enable edge HSTS/preload only after every subdomain is permanently HTTPS.

> An Origin CA certificate is only trusted by Cloudflare. A direct request to the origin IP with public DNS validation will fail the TLS check — that is deliberate and pairs with the origin lockdown in §5.7.

### 5.3 Canonical host

One canonical redirect only. Serve the apex from Dokploy and redirect `www` at the edge.

**Dokploy → Compose service → Domains:**

- Host `benchlylabs.com`, Path `/`, Service `web`, Container Port `8080`, HTTPS on, Certificate Provider **None**.

Dokploy for Compose writes Traefik **labels**, so **redeploy the service after adding or changing a domain**; label changes are not hot-reloaded.

**Cloudflare → Rules → Redirect Rules → Create rule:**

- Name: `www to apex`
- When incoming requests match: `http.host eq "www.benchlylabs.com"`
- Then: Static redirect
  - URL: `https://benchlylabs.com`
  - Status: `301`
  - Preserve query string: On

This is a single 301 at the edge. Do not also add a `www` domain/router in Dokploy, or you create a second hop.

`TRUSTED_HOSTS` must still include both hosts (see §7.2), so a request that reaches the origin with `Host: www` is not rejected.

### 5.4 Cache rules

Cloudflare's default only caches static extensions. Add explicit rules so private/process responses are never cached:

**Cache Rules:**

1. **Bypass** when the URI path starts with any of:
   - `/admin`
   - `/pdf`
   - `/tools/download`
   - `/contact`
   - `/tool-feedback`
   - `/ads/`
   - `/up`
   - `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/ads.txt`
2. **Bypass** for `/uploads/` so edited covers/ads are not stale. (The origin sends `max-age=3600`; Cloudflare can still cache it, so a bypass is intentional.)
3. **Cache eligible** for `/build/` with Edge TTL **1 year**; the filenames are content-hashed and immutable.
4. Do not create a "Cache Everything" rule for HTML or `*`.

Download responses already send `Cache-Control: private, no-store`; admin responses send `no-store, private`. Cloudflare honors `Set-Cookie`/`no-store`, but the bypass rules are the second layer.

### 5.5 Rate limiting and abuse protection

Cloudflare Free includes limited rate-limiting capability (verify the current rule count in your dashboard). If available, create one rule:

- Expression: `http.request.method eq "POST" and starts_with(http.request.uri.path, "/pdf/")`
- Rate: 20 requests per minute per IP.
- Action: Block for 1 minute (or Managed Challenge).

The Laravel application already throttles per IP (`config/tools.php`), so this is defense in depth. Enable **Bot Fight Mode** if it does not interfere with legitimate customers. Do not enable a challenge on `/pdf/*` GET pages or `/build/*`.

### 5.6 Real client IP and trusted proxies

The request chain is: **client → Cloudflare → Dokploy Traefik → app container**. Laravel must trust Traefik's network (the `dokploy-network` overlay) and Cloudflare's published ranges so `$request->ip()` is the client IP, not an edge or container address.

Find the shared network's subnet (the app containers and Traefik are both attached):

```bash
docker network inspect dokploy-network --format '{{range .IPAM.Config}}{{.Subnet}} {{end}}'
```

Fetch Cloudflare's current ranges (VPS):

```bash
CF_V4=$(curl -fsS https://www.cloudflare.com/ips-v4 | paste -sd, -)
CF_V6=$(curl -fsS https://www.cloudflare.com/ips-v6 | paste -sd, -)
printf '%s,%s\n' "$CF_V4" "$CF_V6"
```

In the Compose service's Environment tab, set:

```dotenv
TRUSTED_PROXIES=<dokploy-network-subnet>,<CF_V4>,<CF_V6>
TRUSTED_HOSTS=benchlylabs.com,www.benchlylabs.com
```

Example shape (do not copy stale ranges; use the commands above):

```dotenv
TRUSTED_PROXIES=10.0.0.0/24,173.245.48.0/20,103.21.244.0/22,2400:cb00::/32,...
```

Why the overlay range is acceptable: the application containers publish no host ports, and Traefik is the only ingress into that network. Never use `TRUSTED_PROXIES=*`. If you narrow the subnet later, update this value and redeploy.

Verify the real IP:

1. Open `https://benchlylabs.com/admin/login` from a network **not** using a VPN.
2. Submit a wrong password once.
3. Read `storage/logs/security-YYYY-MM-DD.log` in the `web` container.
4. The logged `ip` must match your public IP, not a `10.x`, `172.x`, or Cloudflare edge address.

If it does not, fix `TRUSTED_PROXIES` before relying on rate limits or security logs.

### 5.7 Origin lockdown

Once Cloudflare is proxying and the origin certificate works, restrict ports 80/443 to Cloudflare ranges. Prefer the **VPS provider's cloud firewall**:

- Allow TCP 22 from your administration IPs (or Tailscale only).
- Allow TCP 80 and 443 only from Cloudflare's current ranges.
- Deny TCP 3000 from the public internet (allow your admin IPs if you keep the panel port open).
- Deny everything else inbound.

If the provider has no firewall, Docker's published ports are the problem: UFW does not see them. `dokploy-traefik` is a plain container, so `DOCKER-USER` works for 80/443:

```bash
# Example skeleton; generate the ranges from Cloudflare, not from memory.
sudo iptables -I DOCKER-USER -p tcp --dport 443 -j DROP
sudo iptables -I DOCKER-USER -p tcp --dport 80 -j DROP
for ip in $(curl -fsS https://www.cloudflare.com/ips-v4); do
  sudo iptables -I DOCKER-USER -s "$ip" -p tcp --dport 443 -j ACCEPT
  sudo iptables -I DOCKER-USER -s "$ip" -p tcp --dport 80 -j ACCEPT
done
```

Repeat for `ip6tables` with the IPv6 list, and persist the rules with `iptables-persistent` or your provider's tooling. Cloudflare occasionally publishes new ranges; refresh the rules monthly. The panel's `3000` port is published by Swarm and is not reliably covered by `DOCKER-USER`; block it at the provider firewall (or with `ufw-docker`), not with this snippet alone.

Verify the origin is not directly reachable. Run this from **outside** the VPS (a laptop), using `-k` so the test measures the firewall rather than the certificate:

```bash
curl -k -sS -o /dev/null -w '%{http_code}\n' --connect-timeout 5 \
  --resolve benchlylabs.com:443:<VPS_IPV4> https://benchlylabs.com/
```

This should time out or be refused. Without `-k`, the same request fails certificate validation because the Origin CA certificate is not publicly trusted — that is expected, but it does not by itself prove the firewall works. Also inspect:

```bash
sudo ss -lntp | grep -E ':80|:443|:3000|:8080'
```

Port 3000 must not be reachable from the internet. If the origin IP is already in public DNS history, the allowlist is the control; Cloudflare proxying alone does not hide it.

---

## 6. Secrets and environment variables

### 6.1 Generate `APP_KEY`

Do this locally; never reuse the development key.

**Windows PowerShell:**

```powershell
$b = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b)
"base64:" + [Convert]::ToBase64String($b)
```

**VPS/Linux:**

```bash
printf 'base64:%s\n' "$(openssl rand -base64 32)"
```

Paste the value into the Dokploy Compose service's Environment tab as `APP_KEY`. Do **not** run `php artisan key:generate` inside the container; it would try to write a `.env` that intentionally does not exist in the image.

### 6.2 Dokploy variables

The Compose file requires these values (`${VAR:?}` blocks the build/deploy until set):

| Variable | Source / notes |
| --- | --- |
| `APP_KEY` | Generated above |
| `DB_HOST` | Internal Host from the PostgreSQL resource's Connection tab (service name) |
| `DB_DATABASE` | `benchlylabs` (the database you created) |
| `DB_USERNAME` | `benchly` (or the user you created) |
| `DB_PASSWORD` | Generated/entered in the PostgreSQL resource |
| `REDIS_HOST` | Internal Host from the Redis resource |
| `REDIS_PASSWORD` | Generated/entered in the Redis resource |
| `TRUSTED_PROXIES` | §5.6 |
| `PLUNK_API_KEY` | Plunk secret key (`sk_...`) |

Variables with defaults are edited in the same Environment tab. Review them:

`APP_URL`, `APP_NAME`, `LOG_LEVEL`, `LOG_SECURITY_LEVEL`, `DB_PORT`, `DB_SSLMODE`, `REDIS_PORT`, `REDIS_USERNAME`, `PLUNK_API_URL`, `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME`, `CONTACT_NOTIFICATION_ADDRESS`, `CONTACT_FALLBACK_ADDRESS`, `TRUSTED_HOSTS`, `ADS_*`.

How Dokploy stores them: the Environment tab is written to a `.env` file in the Compose service's directory on the host (root-owned), and the Compose file either references `${VAR}` or passes `env_file`. Our file passes the values through the `x-app-environment` anchor, so they are real runtime environment variables in both containers. The panel's own database (`dokploy-postgres`) also stores the service configuration that generates that `.env`.

- Never add these to `build.args`; the Dockerfile does not consume them, and build args can leak into image metadata.
- `.dockerignore` excludes `.env`, so it never enters the build context.
- Anyone with root on this host can read the `.env` on disk. That is inherent to a single-tenant VPS; do not treat the host as less trusted than the panel.

For stronger separation, Dokploy supports project/environment shared variables (`${{project.VAR}}`) and external secret providers (Vault/Infisical/etc.). Neither is required for this launch.

### 6.3 Configuration cache and environment injection

The container start script runs `php artisan config:cache`. When configuration is cached, Laravel does **not** load a `.env` file. That is intentional: Dokploy passes real environment variables into the process, and the PHP-FPM pools use `clear_env = no` so `getenv()` sees them.

Do not add a `.env` file to the image or mount one into the app container. If you add a variable, add it in Dokploy and redeploy/restart; editing a file inside a container is lost on the next deployment.

`TRUSTED_HOSTS` and `TRUSTED_PROXIES` are read in `bootstrap/app.php` during boot, so they must be real process environment variables too.

### 6.4 Rotation checklist

Rotate immediately if a value was ever pasted into a chat, ticket, commit, screenshot, or shared shell history:

- Plunk API key: create a new secret key in Plunk, update `PLUNK_API_KEY`, redeploy, revoke the old key.
- PostgreSQL password: edit it in the Dokploy PostgreSQL resource (Connection/Environment), update `DB_PASSWORD`, redeploy. Test the connection before removing the old credential.
- Redis password: same pattern; update `REDIS_PASSWORD`, redeploy.
- `APP_KEY`: rotating invalidates sessions (users are logged out) and any Laravel-encrypted payloads. The application has no encrypted model columns, so the database data is unaffected. Rotate only during a maintenance window.
- Dokploy panel credentials: change the password and re-enroll 2FA/passkey. The panel admin is not a Laravel user.
- `BETTER_AUTH_SECRET` (`dokploy_auth_secret`): rotating it invalidates panel sessions. Keep it stable; do not rotate casually.
- S3 destination keys (backups): rotate in the provider, update the Dokploy destination, run a test backup.
- Cloudflare API tokens / Origin Certificate key: revoke and reissue; upload the new certificate in Dokploy and remove the old one.

This guide intentionally contains no real credential values.

---

## 7. Production environment reference

The Compose file is the authoritative list. Values below explain the non-obvious choices.

### 7.1 Core Laravel

```dotenv
APP_NAME="Benchly Labs"
APP_ENV=production
APP_DEBUG=false
APP_URL=https://benchlylabs.com
LOG_CHANNEL=stack
LOG_STACK=daily
LOG_LEVEL=warning
LOG_SECURITY_LEVEL=warning
LOG_DAILY_DAYS=14
LOG_SECURITY_DAYS=30
```

- `APP_DEBUG=false` is mandatory. The error page renders a branded Inertia error, not a stack trace.
- Daily logs live on the `logs_data` volume. Docker stdout/stderr is only Nginx/FPM noise; inspect Laravel logs in the volume.
- The `security` channel is a separate daily file; the admin login controller writes failed and successful logins there.

### 7.2 Host and proxy

```dotenv
TRUSTED_HOSTS=benchlylabs.com,www.benchlylabs.com
TRUSTED_PROXIES=<dokploy-network-subnet>,<cloudflare ranges>
```

- Exact hosts only. Do not use `*`.
- If you temporarily use a Dokploy-generated `sslip.io` domain for a smoke test, add it to `TRUSTED_HOSTS` or expect a 400; remove it and the domain afterwards. `sslip.io` domains are HTTP-only and cannot use the Origin Certificate.
- `TRUSTED_PROXIES` must include the immediate proxy (`dokploy-network`) and Cloudflare. See §5.6.

### 7.3 Security headers

```dotenv
SECURITY_HSTS_ENABLED=true
SECURITY_HSTS_MAX_AGE=300
SECURITY_HSTS_INCLUDE_SUBDOMAINS=false
SECURITY_HSTS_PRELOAD=false
SECURITY_CSP_REPORT_ONLY=true
```

- Start with a 5-minute HSTS max-age. After a week of successful HTTPS-only traffic, raise it to `31536000` (1 year).
- Keep `includeSubDomains=false` until every subdomain is permanently HTTPS. `www` is covered by the origin certificate; other subdomains may not be.
- Keep CSP report-only until you have reviewed browser violations. The current policy needs `'unsafe-inline'` for the theme bootstrap and React style props.
- These headers are emitted by Laravel. You do not need a Traefik HSTS middleware, and keeping one source of truth avoids conflicting values.

### 7.4 Session, cache, queue

```dotenv
SESSION_DRIVER=redis
SESSION_SECURE_COOKIE=true
SESSION_HTTP_ONLY=true
SESSION_SAME_SITE=lax
CACHE_STORE=redis
QUEUE_CONNECTION=sync
```

- `SESSION_SECURE_COOKIE=true` requires the proxy to set `X-Forwarded-Proto: https` and `TRUSTED_PROXIES` to be correct. If logins fail, check that first.
- Redis is disposable state: sessions and cache. Losing it logs users out and clears the cache; nothing queued is lost because there is no queue.
- Do not change `QUEUE_CONNECTION` to `redis` without adding a worker and a queue design. The app has no jobs today.

### 7.5 Tools and PDF limits

See §10.2 for the complete table. The key product-facing limits are:

- 50 MB per uploaded file.
- 80 MB per operation (merge/JPG/compression workflows; create has its own 8×8 MB image limits).
- 20 files per operation.
- 15-minute temporary retention.
- 10-page OCR and 10-page PDF-to-Word, 20-page PDF-to-JPG, 25-page compression.
- 80-second processing timeouts, below Cloudflare's 100-second edge timeout.

---

## 8. Docker image and Compose stack

### 8.1 Files

| File | Purpose |
| --- | --- |
| `Dockerfile` | Multi-stage production image: MuPDF 1.28.2 build, Vite assets, Composer vendor, PHP/Nginx/Python runtime |
| `docker-compose.production.yml` | Dokploy Compose service: `web` + `scheduler`, `dokploy-network`, volumes, limits, health check |
| `.dockerignore` | Keeps local `.env`, `storage`, `vendor`, `node_modules`, `public/build`, `public/uploads`, tests and tooling out of the build context |
| `requirements.txt` | Pinned Python packages |
| `docker/nginx/default.conf` | Front controller, static caching, PDF pool routing, 503 overload response |
| `docker/php/php.ini` | PHP production limits |
| `docker/php/00-global.conf` | FPM global config |
| `docker/php/10-web.conf` | General FPM pool (2 workers) |
| `docker/php/20-pdf.conf` | Single-worker PDF pool |
| `docker/supervisord.conf` | Runs Nginx + PHP-FPM in the web container |
| `docker/entrypoint.sh` | Directory ownership, `config:cache`/`route:cache`/`view:cache`, exec |

### 8.2 Why MuPDF is built from source

`App\Services\Pdf\MuPdfCompressor` runs:

```text
mutool clean -gg -z -f -i -m --structure=keep \
  --color-image-subsample-method=bicubic ... \
  --color-image-recompress-method=jpeg:82 ... \
  --recompress-images-when=smaller ...
```

`--structure` exists in MuPDF 1.26; `--recompress-images-when` appears in 1.27. Debian 13 (trixie) ships 1.25.1 and Ubuntu 24.04 ships 1.23.10, so the distro package fails with `unknown option`. The image stage builds **MuPDF 1.28.2** from the pinned source tarball (SHA-256 verified), then copies the statically linked `mutool` into the runtime image. It is installed at `/usr/local/bin/mutool`; `PDF_COMPRESSOR_BINARY` points there.

Do not replace this with `apt install mupdf-tools`; Compress PDF will break.

### 8.3 Image build expectations

On the 1-core VPS the first build is the slowest part. Expect roughly:

- Base packages + PHP extensions: several minutes.
- MuPDF compile: several minutes (single core).
- Vite build + Composer + Python wheels: several minutes.

Dokploy builds with BuildKit on the host and reports the output in the deployment log. Later deployments that only change application code reuse the MuPDF/Python layers. Keep **Concurrent Builds = 1** and avoid rebuilding during business hours; if you must, temporarily stop the scheduler and avoid heavy PDF traffic.

If builds become unmanageable, build the image on your Windows machine or in CI and push it to a registry, then switch the Dokploy service to an image-based Compose service (or a Dokploy **Application** using the Docker provider). That is an optional future upgrade, not a launch requirement.

### 8.4 Services

| Service | Image | Command | Responsibility |
| --- | --- | --- | --- |
| `web` | `benchlylabs-app:runtime` (built by Compose) | default (`supervisord`) | Nginx :8080, PHP-FPM web/pdf pools, public site, admin, downloads |
| `scheduler` | `benchlylabs-app:runtime` | `runuser -u www-data -- php artisan schedule:work` | Scheduled cleanup and content publishing, running unprivileged |

There is **no queue worker** and **no separate PDF worker container**. The PDF pool is inside `web` because the application processes PDFs synchronously. Adding a queue worker now would only create an idle container and consume memory.

### 8.5 Volumes

| Volume | Mount | Services | Contents |
| --- | --- | --- | --- |
| `tools_data` | `/var/www/html/storage/app/private/tools` | `web`, `scheduler` | Temporary PDF operations; shared so the scheduler can clean them |
| `logs_data` | `/var/www/html/storage/logs` | `web`, `scheduler` | Laravel/security daily logs |
| `uploads_data` | `/var/www/html/public/uploads` | `web` only | Article covers and ad images (public content) |

Dokploy prefixes Compose volumes with the service's app name, so the Docker names are `<appName>_tools_data`, `<appName>_logs_data`, `<appName>_uploads_data` (confirm with `docker volume ls`). Use the prefixed names in Dokploy Volume Backups and in the manual commands in this guide.

The application code is **not** a volume. Every deployment replaces the container filesystem from the image; only these three volumes survive. `bootstrap/cache`, compiled views, `/tmp`, and framework caches are ephemeral and rebuilt on start.

### 8.6 Local validation

On Windows, the repository builds and the Compose file validates. These commands do not deploy anything:

```powershell
# Frontend build used by the image
pnpm build

# PHP platform/package check (on the local PHP runtime)
composer check-platform-reqs

# Compose syntax validation (requires a Docker CLI with the compose plugin)
docker compose -f docker-compose.production.yml config
```

CI or a pre-deploy check should also run `php artisan test --compact` and `vendor/bin/pint --test`. The production guide does not claim those suites were run against the server.

---

## 9. Create the Dokploy resources

### 9.1 Project, environment and network

**Dokploy:** Projects → New Project `Benchly Labs` → environment `production`.

Use the shared **`dokploy-network`** overlay for the Compose services, PostgreSQL and Redis. The installer already created it; you do not create a new network. When a resource has an **Advanced → Networks** card, attach `dokploy-network` and leave **Detach from dokploy-network** off.

- Dokploy automatically attaches `dokploy-network` to the Compose service selected in a domain. Our Compose file also declares it explicitly for `web` and `scheduler`, so the scheduler can resolve the database and Redis.
- **Do not enable Isolated Deployments** for this stack. It puts the Compose services on a private per-app network and connects Traefik to it; the database and Redis resources stay on `dokploy-network`, so the app would lose connectivity unless you attach the isolated network to both databases as well. Keeping everything on `dokploy-network` is simpler and matches the Compose file.
- Be aware of the trade-off: anything on `dokploy-network` can reach the app database by name. The host has no other tenants, so this is accepted. If you later add unrelated projects, revisit network isolation.

### 9.2 PostgreSQL

**Dokploy:** New Service → **Database** → **PostgreSQL**.

| Setting | Value |
| --- | --- |
| Name | `benchlylabs-db` |
| Image | `postgres:17-alpine` (pin it; the default may change) |
| Database Name | `benchlylabs` |
| Username | `benchly` |
| Password | Generated/entered in Dokploy (do not replace with a weak value) |
| External Credentials | **None** (no published port) |
| Resources (Advanced) | CPU 0.5, Memory 384 MB |

If your Dokploy version exposes the database name and user as environment variables rather than form fields, set `POSTGRES_DB=benchlylabs` and `POSTGRES_USER=benchly` **before the first deploy** (changing them afterwards does not rename an existing database).

Keep Dokploy's default start command for Postgres. The earlier draft of this guide pasted a custom `postgresql.conf`; Dokploy's database UI has no config file field, and overriding the container command can bypass the image's `initdb` entrypoint on a fresh volume. The defaults are acceptable for this database size and the 384 MB cap.

If you later want tuning, prefer SQL against the running database, for example:

```bash
docker exec -it <postgres-container> psql -U benchly -d benchlylabs \
  -c "ALTER SYSTEM SET shared_buffers = '96MB';" \
  -c "ALTER SYSTEM SET max_connections = 25;"
```

Then restart the database from Dokploy (or `docker service update --force <db-service>`). Only `shared_buffers` and a few other settings need a restart; verify with `SHOW shared_buffers;`.

Restart the database after changing resources. The database gets a persistent volume; container recreation does not delete data.

Copy the **Internal Connection URL** (Connection tab) and split it into `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`. Do not create external credentials.

Backups are configured in §12.

### 9.3 Redis

**Dokploy:** New Service → **Database** → **Redis**.

| Setting | Value |
| --- | --- |
| Name | `benchlylabs-redis` |
| Image | Dokploy default (pin it, e.g. `redis:8-alpine` or `valkey/valkey:9-alpine`) |
| External Credentials | **None** |
| Resources (Advanced) | CPU 0.25, Memory 96 MB |

Optionally cap memory and make eviction explicit using Dokploy's documented command override (Advanced → Run Command). The `REDIS_PASSWORD` variable is set by Dokploy:

- **Command:** `/bin/sh`
- **Args (one entry each):** `-c`, then `redis-server --requirepass "$REDIS_PASSWORD" --maxmemory 64mb --maxmemory-policy volatile-lru --save "" --appendonly no`

Why:

- Redis holds sessions and cache, both with TTLs. `volatile-lru` evicts only keys with a TTL, protecting any persistent key an operator might add.
- There is no queue, so eviction cannot drop a job. If a queue is introduced later, switch to a database queue or enable AOF and `noeviction` with monitoring.
- `save ""` disables RDB snapshots. Redis data is disposable; admin sessions re-authenticate and cache warms up. This is not a backup strategy, and no data is lost that the app needs.
- Dokploy does not offer Redis backups. Persistent storage keeps `/data` across restarts, but it is not a backup (§12).

Copy the **Internal Connection URL** and set `REDIS_HOST`, `REDIS_PORT`, `REDIS_USERNAME`, `REDIS_PASSWORD`.

### 9.4 Compose service

**Dokploy:** New Service → **Compose**.

| Setting | Value |
| --- | --- |
| Name | `benchlylabs-app` |
| Provider | Git (GitHub App, or Git URL + deploy key) |
| Branch | `main` (or your production branch) |
| Compose Path | `docker-compose.production.yml` (repository root) |
| Isolated Deployments | **Off** (§9.1) |
| Networks (Advanced) | `dokploy-network` on `web` and `scheduler` |
| Domains | `https://benchlylabs.com` → service `web`, port `8080` |
| Certificate Provider | **None** (uploaded Cloudflare Origin Certificate, §5.2) |

Use **Preview Compose** after adding the domain to confirm Dokploy injects the Traefik labels and the network without altering your services. Domain changes for Compose are labels: **redeploy after every domain change**.

**Health check:** Compose defines it; Dokploy shows container health. A broken health check can make a domain unreachable, so keep it working.

**Deployment behaviour and migrations:** Dokploy performs a `docker compose` build and `up` for a Compose service. There is **no post-deployment command hook** for Compose. After every release that adds migrations, run them manually in the `web` container (Dokploy → Docker → Containers → `benchlylabs-app-web-1` → Terminal, or `docker exec`):

```bash
runuser -u www-data -- php artisan migrate --force
```

Read the deployment log and run `migrate:status` — a successful deployment only means the containers started, not that migrations ran. Do not put migrations in a Dokploy scheduled job; they must run once per release, not on a timer.

Do not run `php artisan optimize` manually; the entrypoint already builds config/route/view caches. Never run `php artisan key:generate` in production.

**Resource limits:** the Compose file defines `mem_limit`/`cpus`; Docker Compose honours them. Do not add smaller limits in Dokploy's Advanced → Resources for this service — leave it empty so the Compose values win.

**Ports:** do not add a public port mapping for `web` in Dokploy (Advanced → Ports). Traefik reaches it over `dokploy-network`; publishing 8080 would bypass the proxy and expose the container directly.

### 9.5 Environment variables

Open the Compose service's **Environment** tab and paste the block from §7. At minimum:

```dotenv
APP_KEY=base64:...
DB_HOST=...
DB_DATABASE=benchlylabs
DB_USERNAME=benchly
DB_PASSWORD=...
REDIS_HOST=...
REDIS_PASSWORD=...
TRUSTED_PROXIES=...
PLUNK_API_KEY=sk_...
```

Save and deploy. The values are written to the service's `.env` on the host and substituted into the Compose file; they also reach the containers as process environment variables through the `x-app-environment` anchor.

The first deployment may fail if PostgreSQL/Redis are not healthy yet. Start/verify the database resources first, then redeploy the application. The manual migration step does not retry automatically.

### 9.6 First admin and content

After the first successful deployment and migration:

**Dokploy → Docker → Containers → `benchlylabs-app-web-1` → Terminal** (or the Compose service's terminal):

```bash
runuser -u www-data -- php artisan admin:create "Brian N" "platform@benchlylabs.com"
```

The command prompts for a password (minimum 12 characters, mixed case, numbers). It marks the user as an admin and verifies the email. Do not run `admin:create` twice with the same email.

Seed the static content once, **only on a brand-new database**:

```bash
runuser -u www-data -- php artisan db:seed --class=ContentCategorySeeder --force
runuser -u www-data -- php artisan db:seed --class=LegalPageSeeder --force
runuser -u www-data -- php artisan db:seed --class=AboutPageSeeder --force
runuser -u www-data -- php artisan db:seed --class=GuidePageSeeder --force
runuser -u www-data -- php artisan db:seed --class=ArticleLibrarySeeder --force
```

Notes:

- `ArticleLibrarySeeder` requires an existing administrator and writes 25 generated SVG covers to `public/uploads/articles/covers`. Run it in `web`, which has the `uploads_data` volume.
- Running it again overwrites edits to the seeded articles. Once production content is edited in the admin, never re-run it.
- Do **not** run `php artisan db:seed` without `--class`: `DatabaseSeeder` creates a `Test User`.
- Ads are not seeded. Create them in `/admin/ads` and `/admin/ads/settings` after launch.

### 9.7 Email (Plunk)

The application's Plunk transport posts to `PLUNK_API_URL` (default `https://next-api.useplunk.com`) `/v1/send` with the secret key and a verified `from` address. The only message is the contact-form notification.

1. In Plunk, add and verify `benchlylabs.com`.
2. Add the DNS records Plunk generates (3 DKIM CNAMEs, SPF TXT, bounce MX). If an SPF record already exists, merge Plunk's include into it; never create a second SPF record.
3. Add DMARC at `_dmarc.benchlylabs.com` with `p=none` first, for example:
   `v=DMARC1; p=none; rua=mailto:privacy@benchlylabs.com`
4. Set `PLUNK_API_KEY`, `MAIL_FROM_ADDRESS=noreply@benchlylabs.com`, `CONTACT_NOTIFICATION_ADDRESS=privacy@benchlylabs.com`.
5. Redeploy/restart.
6. Test from the public contact form (not a direct API call), with a real address you control. Confirm the admin message appears **and** the notification email arrives. A submitted message is saved even if the email fails, so check both the database/list and the mailbox.

Do not claim email is production-ready until this real test succeeds. There are no password-reset or verification emails to test.

---

## 10. PDF processing, concurrency and safety

### 10.1 The single-worker guarantee

The application has no queue. PDF work runs inside the PHP request that receives the process call. To prevent two PDF jobs from competing for one core, the image uses **two PHP-FPM pools**:

- `web` pool: 2 workers, all normal HTML/admin/download requests.
- `pdf` pool: **1 worker**, every `/pdf/*/inspect`, `/pdf/*/process`, `/pdf/merge`, `/pdf/create` request.

Nginx maps the original request URI to the pool after the front-controller rewrite (`docker/nginx/default.conf`). Consequences:

- At most one PDF operation executes at a time, per `web` container.
- A second PDF request waits in the FastCGI backlog. If it waits past 95 seconds, Nginx returns the plain `503` overload message.
- A long PDF job does not block normal page views or the admin, because those use the `web` pool.
- During a Dokploy Compose redeploy, the `web` container is recreated; in-flight PDF requests are interrupted after the 30 s stop grace period. Schedule deployments away from peak use.

This is an infrastructure-level control, not an application queue. True backpressure, retries and multi-user fairness need a queued job design, which is out of scope and requires approval.

### 10.2 Limits and timeouts

| Setting | Value | Reason |
| --- | ---: | --- |
| `TOOLS_MAX_UPLOAD_SIZE_MB` | 50 | Per-file ceiling |
| `TOOLS_MAX_OPERATION_SIZE_MB` | 80 | Keeps the whole request under Cloudflare's 100 MB edge limit |
| `TOOLS_MAX_FILES` | 20 | Merge/JPG file count |
| `TOOLS_TEMPORARY_FILE_TTL` | 15 min | Short retention on an 80 GB disk |
| `PDF_PROCESS_TIMEOUT` | 30 s | qpdf inspect/merge |
| `PDF_RENDER_TIMEOUT` / max pages | 60 s / 20 | PDF → JPG |
| `PDF_COMPRESS_TIMEOUT` / max pages | 80 s / 25 | MuPDF |
| `PDF_OCR_TIMEOUT` / max pages | 80 s / 10 | ocrmypdf/Tesseract |
| `PDF_OCR_TESSERACT_TIMEOUT` | 60 s | Tesseract per run |
| `PDF_TO_WORD_TIMEOUT` / max pages | 80 s / 10 | pdfplumber/python-docx |
| `WORD_TO_PDF_TIMEOUT` | 80 s | LibreOffice |
| `PDF_PAGE_NUMBERS_TIMEOUT` | 60 s | pikepdf |
| `PDF_WATERMARK_TIMEOUT` | 60 s | pikepdf |
| `PDF_CREATE_TIMEOUT` / max pages | 60 s / 20 | pikepdf/Pillow |
| `PDF_CREATE_MAX_IMAGES` / size | 8 / 8 MB | Keeps Create PDF under the request budget |
| `PHP upload_max_filesize` | 50 MB | Per-file |
| `PHP post_max_size` | 90 MB | Multipart overhead |
| Nginx `client_max_body_size` | 90 MB | Same |
| `request_terminate_timeout` (pdf) | 95 s | Kill before Cloudflare's 100 s |
| `php_admin_value[memory_limit]` (pdf) | 384 MB | PHP only; subprocesses are bounded by the container |

The page caps are deliberately lower than the application defaults. They are the practical compromise for a 1-core VPS behind Cloudflare Free. Raising them without changing the edge will produce `524` errors and longer queues.

### 10.3 Process isolation

- PHP-FPM workers run as `www-data`; every `Process::run()` subprocess (qpdf, pdftoppm, mutool, ocrmypdf, LibreOffice, Python) inherits that unprivileged user.
- The container runs Nginx/PHP-FPM masters as root so they can bind/drop privileges. PDF subprocesses never run as root.
- There is no `.env` file in the image. Secrets exist only as process environment variables in the container; a compromised PDF binary cannot read a mounted secret file.
- The application container has only three writable volumes (tools, logs, uploads). It does not mount the Docker socket or the host filesystem. Dokploy's **panel** mounts the Docker socket by design; the app must not.
- `no-new-privileges:true` is set on both services. Do not add `privileged` or extra capabilities.
- Do not disable Docker's default seccomp/AppArmor profile.

A malicious PDF still runs a parser in the same container as the web app. That is the residual risk of synchronous processing. A future dedicated PDF worker container with no DB/Redis/Plunk credentials would reduce blast radius; it requires a queue/worker design and is not part of this launch.

### 10.4 Duplicate protection and cross-user access

- Inspection creates a 64-character capability; processing consumes and removes it. A second process call with the same capability fails.
- Downloads require the operation UUID **and** a 64-character token whose SHA-256 hash is stored in `operation.json`. The token is generated after success and is not in the URL until then.
- The tools disk is private (`serve => false`), outside `public/`, and never served by Nginx.
- Download responses send `Cache-Control: private, no-store` and `Referrer-Policy: no-referrer`.
- To verify: copy a valid download URL, replace one character of the token, and confirm a 404. Try another operation's UUID with the token and confirm a 404.

### 10.5 Verify only one PDF job runs

Start a real OCR or Word-to-PDF job from the browser, then **VPS**:

```bash
docker ps --format '{{.Names}}' | grep -i benchlylabs
docker exec <web-container> sh -c "ps -eo user,pid,etime,cmd | grep -E 'ocrmypdf|tesseract|mutool|qpdf|soffice' | grep -v grep"
docker exec <web-container> sh -c "ps -eo cmd | grep 'pool pdf' | grep -v grep | wc -l"
```

Expected:

- At most one of the expensive commands (`ocrmypdf`, `soffice`, etc.).
- Exactly one `php-fpm: pool pdf` worker (it is static, so one process exists even when idle).
- All subprocesses run as `www-data`, never `root`.

Submit a second PDF job simultaneously. The second request waits; it does not start a second `ocrmypdf`/`soffice`. If two appear, the Nginx map or pool configuration is wrong.

### 10.6 Temporary cleanup and abandoned files

`tools:cleanup` runs every 15 minutes from the scheduler container, sharing the `tools_data` volume. It removes expired operations that do **not** have a `.processing` marker.

Failure modes:

- A completed or inspected operation is removed after the 15-minute TTL once cleanup runs.
- A request killed mid-processing can leave the `.processing` marker. The scheduled cleanup skips it indefinitely. This is the known application gap.
- After a container replacement, the volume survives; expired operations remain until cleanup runs. Downloads remain valid only while unexpired.

Manual stale-marker cleanup (safe because the longest request timeout is 95 s; four hours is far beyond any live operation). **Container**, as `www-data`:

```bash
docker exec -u www-data <web-container> sh -c \
  "find storage/app/private/tools -mindepth 1 -maxdepth 1 -type d -mmin +240 -exec rm -rf {} +"
```

Run it after an incident, not on a schedule that could race a live job. Check the volume size first:

```bash
docker exec -u www-data <web-container> sh -c "du -sh storage/app/private/tools; find storage/app/private/tools -mindepth 1 -maxdepth 1 -type d | wc -l"
```

The proper fix is a stale-marker age check in `ToolOperationCleanup`; that is an application change and needs approval.

---

## 11. Storage, privacy and retention

### 11.1 What is retained

| Data | Location | Retention | Backup? |
| --- | --- | --- | --- |
| Uploaded PDFs, work files, generated results | `tools_data` volume | 15 min TTL + cleanup; manual stale cleanup | **No** |
| Sessions, cache | Redis | TTL / LRU | **No** |
| Article covers, ad images | `uploads_data` volume | Indefinite (public content) | Yes (Dokploy Volume Backups, §12.3) |
| Posts, pages, ads, contact messages, analytics | PostgreSQL | App retention (`contact:cleanup`, `analytics:cleanup`) | Yes |
| Application/security logs | `logs_data` volume | 14/30 days | No |
| Container filesystem, `/tmp` | Docker layer | Until container replacement | No |

Uploaded user files are not written to localStorage, sessionStorage, IndexedDB, URLs (beyond the opaque capability/token), or Inertia props. The browser receives the operation UUID and capability only for the workflow; the download token is generated after processing.

### 11.2 Container replacement behavior

- `web` and `scheduler` are replaceable. Replacing them loses nothing except in-flight requests and ephemeral caches.
- `tools_data` persists across replacement, so a completed download link remains valid until its TTL, even across a deploy. This is intentional but temporary storage, not retention.
- Named volumes survive `docker compose down` unless Dokploy deletes the service with its "delete volumes" option ticked. Deleting a Compose service always deletes its service folder, including `../files` bind mounts; our stack uses named volumes only.
- If you scale to multiple servers later, a local named volume is not shared; downloads and cleanup would break. That requires shared/object storage and a queue, and is out of scope.

### 11.3 Isolation

- Each operation is a random UUID directory under `storage/app/private/tools`.
- The directory is not web-served; Nginx has no route to it.
- Cross-user access requires guessing the UUID and the 64-character token (or the capability before processing). Both are high-entropy and short-lived.
- PHP-FPM workers run as the same `www-data` user, so filesystem permissions alone do not separate users; the capability/token model does. Do not add a public route that streams from the tools disk.

### 11.4 Volumes are not backups

A Docker volume is live storage. Deleting the service with "delete volumes", corrupting PostgreSQL, or running a bad migration also affects the volume. Backups are separate S3 objects with their own retention and restore procedure (§12).

---

## 12. Backups and disaster recovery

### 12.1 What to back up

Configure an **S3 destination** first: Dokploy → Settings → **Destinations** (S3-compatible: Cloudflare R2, Backblaze B2, AWS S3, MinIO). Use a bucket-scoped key with write/list/delete only on the backup bucket.

| Data | Method | Frequency | Retention |
| --- | --- | --- | --- |
| PostgreSQL | Dokploy database **Backups** (`pg_dump -Fc … \| gzip`) → S3 | Daily 02:00 UTC | Keep latest 7 |
| `uploads_data` | Dokploy **Volume Backups** → S3 | Weekly | Bucket lifecycle (e.g. 90 days) |
| Dokploy instance | **Settings → Web Server → Backups** (`/etc/dokploy` + `dokploy-postgres`) → S3 | Weekly | Bucket lifecycle (e.g. 8 weeks) |
| S3 destination credentials | Password manager | On change | Keep 3 versions |
| Docker/Compose files | Git repository | Every change | Git history |

Do **not** back up `tools_data`, `storage/framework`, `bootstrap/cache`, `/tmp`, or Docker images. They are reproducible or temporary. Backing up `tools_data` would retain user files contrary to the privacy model.

Dokploy's database backup command is the platform's own (`pg_dump --format=custom --no-acl --no-owner` piped through gzip). It is a point-in-time dump, not WAL/PITR. Restores return the dump, not an arbitrary second.

### 12.2 PostgreSQL backup schedule

**Dokploy:** PostgreSQL resource → **Backups** → create a backup.

- Destination: your S3 destination.
- Database: `benchlylabs`.
- Schedule: `0 2 * * *` (02:00 server time; the server is UTC).
- Prefix: `postgres`.
- Custom file name: `benchlylabs`.
- Keep the latest: `7`.
- Enabled: on.

Click **Run Manual Backup** (play icon). Verify in the bucket that an object exists with a non-zero size, and check the backup's execution status in Dokploy. A backup that was not observed in the bucket is not a backup.

### 12.3 Dokploy instance backup and uploads

**Dokploy instance (Settings → Web Server → Backups):** create a backup with your S3 destination and a weekly cron, for example `0 3 * * 0`. Dokploy backs up `dokploy-postgres` and `/etc/dokploy` (Traefik static/dynamic config, certificates, acme state) into one `.zip`. This is the recovery path for the panel itself.

**Uploads volume (Compose service → Volume Backups):**

- Name: `benchlylabs-uploads`
- Schedule: `0 4 * * 0` (Sunday 04:00)
- Destination: same S3 destination
- Service Name: `web`
- Volume Name: `uploads_data` (Dokploy resolves the prefixed Docker volume name)
- Turn off Container: optional. Article covers and ads are written rarely; leaving the container on is usually fine. Turn it on if you are strict about consistent snapshots.
- Enabled: on

Dokploy does not encrypt backup archives client-side. Protect them at rest and in transit:

- Use HTTPS endpoint URLs (R2/B2/S3 all do).
- Enable default bucket encryption (SSE-S3/SSE-KMS; R2 and B2 encrypt at rest by default).
- Restrict the bucket policy and key scope to this use only.
- Optionally enable object versioning and a lifecycle rule so old backups expire predictably.

If you require client-side encryption, add restic **on top of** downloaded backups (or run your own `pg_dump` + restic job). That is an extra moving part and is not part of this launch.

### 12.4 Restore procedure

**Database (Dokploy, supported path):**

1. Announce a maintenance window; stop writes (put the app in maintenance if needed).
2. Take a fresh backup of the current database.
3. PostgreSQL resource → **Backups** → **Restore**.
4. Select the S3 destination, then the backup file (autocomplete works with nested prefixes).
5. Database Name: `benchlylabs` (or a disposable name for a drill).
6. Restore.
7. Verify: app homepage, `/blog` (25 articles), admin login, a PDF tool, contact form.
8. If the restore is bad, restore the fresh backup you took in step 2.

**Database (manual verification into a disposable database):**

Download the object from the bucket to the VPS (use the S3 CLI or your provider's tooling), then:

```bash
gunzip -c benchlylabs-YYYY-MM-DD...dump.gz > /tmp/restore.dump
docker ps --format '{{.Names}}' | grep benchlylabs-db
docker cp /tmp/restore.dump <postgres-container>:/tmp/restore.dump
docker exec -it <postgres-container> createdb -U benchly benchlylabs_restore
docker exec -it <postgres-container> pg_restore -U benchly -d benchlylabs_restore --no-owner /tmp/restore.dump
docker exec -it <postgres-container> psql -U benchly -d benchlylabs_restore -c "select count(*) from articles;"
docker exec -it <postgres-container> psql -U benchly -d benchlylabs_restore -c "select count(*) from users where is_admin;"
```

Expected: 25 articles, at least one admin. Then drop the disposable database. A restore is only verified when the application (or a query) can read the restored data, not when the file exists.

Notes: the object is a **gzip-compressed custom-format** dump, so decompress before `pg_restore`. If `benchly` lacks `CREATEDB`, run `createdb` as the container's Postgres superuser (`POSTGRES_USER`, usually the same `benchly` for a Dokploy-managed database). Check `df -h` first; decompressing a large dump doubles the space needed.

**Uploads (Dokploy Volume Backups):**

Dokploy's volume restore requires the target volume to **not** exist. To restore safely:

1. Stop the Compose service (Dokploy → Stop).
2. Take a safety copy of the current volume first:

   ```bash
   docker run --rm \
     -v <appName>_uploads_data:/data:ro \
     -v /var/backups/benchlylabs:/backup \
     alpine:3.20 \
     tar -czf /backup/uploads-before-restore-$(date +%F).tar.gz -C /data .
   ```

3. Remove the stopped containers that still reference the volume (Dokploy recreates them on the next Deploy), then remove the volume:

   ```bash
   docker ps -a --filter "name=<appName>" --format '{{.Names}}' | xargs -r docker rm -f
   docker volume rm <appName>_uploads_data
   ```

4. Compose service → **Volume Backups** → **Restore Volume**, choose the S3 object, and restore to `<appName>_uploads_data`.
5. Start/Deploy the service and check a cover image and an ad image.

If you are unsure of the exact prefixed name, list it first with `docker volume ls | grep -i uploads`.

**Dokploy instance:**

- Settings → Web Server → **Backups** → **Restore Backup**, choose the S3 destination and file.
- Restoration clears `/etc/dokploy`, drops and reloads `dokploy-postgres`; you may need to log in again.
- If you restore to a different server, update the server IP in Settings and fix DNS; reconnect the Git provider if it was configured by IP.
- Restart Traefik afterwards if domains do not come back.

The panel's Docker secrets (`dokploy_postgres_password`, `dokploy_auth_secret`) are not inside that zip. On the same server they remain; on a rebuilt server the installer creates new ones and the panel uses them for the restored database (the dump is restored into the new instance). If the panel database backup is lost, re-enter the application secrets from your password manager.

### 12.5 Redis recovery

There is no scheduled Redis backup and the configuration disables RDB snapshots. That is acceptable because Redis holds only sessions and cache:

- After Redis loss/recreation, users are logged out and caches are cold. The site remains functional.
- Do not restore Redis from an old snapshot; an old session/cache is not useful and can resurrect stale state.
- If you later introduce a Redis queue, change the design: use a database queue or enable AOF (`appendonly yes`, `appendfsync everysec`), use `noeviction` for queue safety, and add monitoring. Until then, treat Redis as disposable.

---

## 13. Monitoring and operations

### 13.1 Alerts to configure

Use Dokploy's notification providers (email/webhook/Slack) for deployment failures, plus an external uptime check and a disk check. Self-hosted Dokploy shows live per-service resource graphs but has no long-term metrics history (Dokploy's hosted Monitoring is a Cloud feature); do not rely on the panel as your only alerting. Do not install Prometheus/Grafana/Loki on this 4 GB VPS for the initial launch.

| Signal | How | Threshold |
| --- | --- | --- |
| HTTP availability | External uptime check (e.g. UptimeRobot free) on `https://benchlylabs.com/up` and `/` | 2 failures |
| Disk | Uptime tool or a daily `df` cron to your email/webhook | > 75% used |
| Memory | `docker stats` / `free -m` review | available < 250 MB or swap in use |
| CPU | `docker stats` / provider graph | sustained > 80% |
| PostgreSQL down | Dokploy service status + external check | unavailable |
| Redis down | Dokploy service status + external check | unavailable |
| Queue backlog | **Not applicable** (no queue) | — |
| Failed PDF processing | `analytics_events` outcomes / logs | spike in `failed` |
| Temp storage | `du -sh tools` | > 10 GB or growing |
| Laravel errors | `storage/logs/laravel-*.log` | 5xx/exception spike |
| Security | `storage/logs/security-*.log` | repeated failed admin logins |
| SSL expiry | Cloudflare edge is automatic; origin cert 15 years | check yearly |
| Backups | Bucket object listing + Dokploy backup status | any failure or missing day |

Dokploy's deployment notifications tell you when a deploy or build fails; they do not prove the site is serving. Keep the external uptime check.

### 13.2 Diagnostic commands

**VPS:**

```bash
# Containers and resource use
docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
docker service ls
docker stats --no-stream

# Memory, OOM kills, disk
free -m
dmesg -T | grep -i -E 'oom|killed process' | tail -20
df -h /
docker system df
du -sh /var/lib/docker/volumes/* 2>/dev/null | sort -h | tail -20

# Logs
docker logs --tail 200 <web-container>
docker logs --tail 200 <scheduler-container>
docker logs --tail 200 dokploy-traefik

# Dokploy panel health
docker service ps dokploy
docker service logs --tail 200 dokploy-postgres

# Limits actually applied
docker inspect <web-container> --format 'Mem={{.HostConfig.Memory}} NanoCpus={{.HostConfig.NanoCpus}}'
```

**Container (`web`):**

```bash
runuser -u www-data -- php artisan about
runuser -u www-data -- php artisan migrate:status
runuser -u www-data -- php artisan schedule:list
runuser -u www-data -- php artisan tools:cleanup

ls -lh storage/logs
tail -n 100 storage/logs/laravel-$(date +%F).log
tail -n 100 storage/logs/security-$(date +%F).log

# PDF binary sanity
qpdf --version
pdftoppm -v 2>&1 | head -1
/usr/local/bin/mutool -v
/opt/benchly/venv/bin/ocrmypdf --version
/usr/bin/libreoffice --version
/opt/benchly/venv/bin/python -c "import pikepdf, PIL, pdfplumber, docx; print(pikepdf.__version__, PIL.__version__, pdfplumber.__version__, docx.__version__)"
```

**PostgreSQL analytics query (via the database container terminal or `psql`):**

```sql
select tool_key,
       count(*) as runs,
       avg(duration_ms) as avg_ms,
       max(duration_ms) as max_ms,
       sum(case when outcome = 'failed' then 1 else 0 end) as failed
from analytics_events
where started_at > now() - interval '1 day'
group by tool_key
order by max_ms desc;
```

### 13.3 Log rotation

- Laravel daily logs: 14 days (`LOG_DAILY_DAYS`); security logs: 30 days.
- Docker logs: Compose sets `json-file` with `max-size: 10m`, `max-file: 3` per service.
- Dokploy's own containers use the daemon defaults; the `/etc/docker/daemon.json` baseline in §4.1 caps them at 10 MB × 3.
- Nginx access logs go to stdout; they are Docker logs and rotate with the service config.
- If you enable Traefik request logging, set the cleanup schedule in Dokploy → Settings → Web Server (it keeps the most recent 1000 entries).

### 13.4 Troubleshooting matrix

| Symptom | Likely cause | Check / fix |
| --- | --- | --- |
| `502 Bad Gateway` | PHP-FPM not running, wrong container port, or container unhealthy | `docker logs <web>`, `ls -l /run/php`, supervisor status, domain port `8080` |
| `404` from Traefik for the app domain | Compose domain added but not redeployed, or `web` not on `dokploy-network` | Redeploy the Compose service; `docker network inspect dokploy-network`; Preview Compose |
| `503 ... busy processing` | PDF worker queue exceeded 95 s | Normal overload; retry. Check for stuck jobs/OOM. |
| `524` from Cloudflare | Origin took >100 s | Lower page count/timeouts; check `analytics_events` duration. |
| `413` on upload | Cloudflare 100 MB or Nginx/PHP 90 MB | Check request size; raise only with edge plan review. |
| Login loops / cookies not set | `TRUSTED_PROXIES` or `X-Forwarded-Proto` wrong | §5.6, `SESSION_SECURE_COOKIE`, Traefik logs |
| 400 Bad Request | Host not in `TRUSTED_HOSTS` | `curl -I -H 'Host: ...'`; add exact host |
| Database connection refused | DB not healthy, wrong host, or wrong network | Dokploy DB status, `DB_HOST` = internal host, `dokploy-network` attachment |
| Redis connection refused | Redis not healthy/password wrong | Dokploy Redis status, `REDIS_PASSWORD` |
| PDF binary unavailable | Wrong version/path | Run the binary sanity block; `mutool` must be 1.28.2, `ocrmypdf` 17.13 |
| Compress PDF `unknown option` | Distro `mutool` replaced the built one | `which mutool`; must be `/usr/local/bin/mutool` |
| OCR fails immediately | Tesseract language or Ghostscript missing | `tesseract --list-langs`, `gs --version` |
| Word to PDF fails | LibreOffice/fonts missing or profile unwritable | `soffice --version`, `ls -ld /tmp`, container memory |
| Disk full | Temp files/logs/backups | `du` commands; run stale cleanup; prune Docker/backups |
| OOM kill | PDF peak or Dokploy/build spike | `dmesg`, `docker stats`; reduce web cap/limits or add RAM |
| Migration not applied | No post-deploy hook on Compose | Run `migrate --force` manually in `web`; check `migrate:status` |
| Scheduler not cleaning | Scheduler container down or volume not shared | `docker logs <scheduler>`, `ps`, `ls storage/app/private/tools` |
| Panel unreachable on 3000 | Panel service or its Postgres failed to start | `docker service ps dokploy`, `docker service logs dokploy`; race fix: `docker service scale dokploy=0` then `=1` |
| Traefik missing after reboot | Old Dokploy start ordering issue | `docker start dokploy-traefik`; see §4.6 |
| Admin cannot log in | Password/DB/session | Reset via new admin + revoke; check security log |
| Email not delivered | Plunk key/domain/from address | Test contact form, check `laravel.log`, Plunk logs |

---

## 14. Deployment procedure (first launch)

This is the order that avoids the common failures. Do not skip the database/Redis readiness step.

### Phase A — VPS

1. **VPS:** Ubuntu 24.04, updates, UTC, SSH keys, UFW, Docker `daemon.json` (§4.1–4.3).
2. **VPS:** Verify the existing Dokploy install: services converged, Traefik on 80/443, `dokploy-network` subnet recorded (§4.4).
3. **VPS:** Restrict panel port 3000 to admin IPs/Tailscale or set up the panel domain (§4.5).
4. **Dokploy:** Create the panel admin, enable 2FA/passkey (§4.4).

### Phase B — Cloudflare and origin TLS

5. **Cloudflare:** Create the Origin Certificate (§5.2).
6. **Dokploy:** Upload it under Certificates (§5.2).
7. **Cloudflare:** Set DNS proxied, Full (strict), Always Use HTTPS, TLS 1.2 (§5.1–5.2).
8. **Windows:** Verify DNS resolution; if the VPS has no IPv6, remove AAAA records.

### Phase C — Dokploy resources

9. **Dokploy:** Create the project/environment `Benchly Labs` / `production` (§9.1).
10. **Dokploy:** Create PostgreSQL `benchlylabs-db`, set `benchlylabs`/`benchly`, no external credentials, limits, deploy and wait until healthy (§9.2).
11. **Dokploy:** Create Redis `benchlylabs-redis`, no external credentials, limits, deploy and wait until healthy (§9.3).
12. **Dokploy:** Create the Compose service `benchlylabs-app`, Compose Path `docker-compose.production.yml`, Isolated Deployments off, `dokploy-network` on both services (§9.4).
13. **Dokploy:** Add the domain `benchlylabs.com`, service `web`, port `8080`, HTTPS, Certificate Provider None (§9.4, §5.2).
14. **Dokploy:** Add environment variables, including `APP_KEY`, DB/Redis credentials, `TRUSTED_PROXIES`, Plunk key (§7, §9.5).
15. **Dokploy:** Deploy. Watch the deployment log; the first build is long.
16. **Dokploy:** If the deploy failed because the DB was not ready, redeploy; then run `runuser -u www-data -- php artisan migrate --force` in `web` (§9.4).
17. **Dokploy:** Redeploy once more if you added the domain after the first deploy (Compose domains are labels).

### Phase D — Content and verification

18. **Container `web`:** Create the admin (§9.6).
19. **Container `web`:** Seed categories, pages and articles in the documented order (§9.6).
20. **Dokploy/Browser:** Open `https://benchlylabs.com/admin/login`, log in, verify the overview.
21. **Container `web`:** Confirm the 25 articles and covers; confirm ads are created manually (none are seeded).
22. **Cloudflare:** Add the `www` redirect rule, cache/rate rules (§5.3–5.5), then verify a `POST /pdf/*` is not cached.
23. **Cloudflare/VPS:** Lock the origin to Cloudflare ranges, deny 3000 publicly, and verify direct access fails (§5.7).
24. **Dokploy:** Configure the S3 destination and the PostgreSQL backup schedule, run a manual backup, verify the object (§12.1–12.2).
25. **Dokploy:** Configure the instance backup and the uploads Volume Backup; run each once (§12.3).
26. **VPS:** Verify a restore drill into a disposable database (§12.4).
27. **VPS/Dokploy:** Configure uptime/disk alerts and deployment notifications (§13.1).
28. **Windows:** Run the production acceptance tests (§15); record pass/fail.

### Phase E — Email

29. **Plunk:** Verify the sending domain and DNS records (§9.7).
30. **Dokploy:** Set the Plunk key and sender values; redeploy.
31. **Browser:** Submit a real contact message; confirm the admin message and the email (§9.7).

---

## 15. Production acceptance tests

Run these on the production server after deployment. Do not mark a test passed unless you actually executed it and observed the expected result.

### Application

| # | Test | Pass criteria | Status |
| --- | --- | --- | --- |
| A1 | `https://benchlylabs.com/` | 200, resolves the correct page, valid certificate | ☐ |
| A2 | `http://benchlylabs.com/` and `http://www.benchlylabs.com/` | 301 to `https://benchlylabs.com/...` (one hop) | ☐ |
| A3 | All intended PDF tools are reachable anonymously | `/pdf` and each tool page loads without login | ☐ |
| A4 | Public tool use without registration | A PDF can be processed without an account | ☐ |
| A5 | Admin protection | `/admin` redirects to `/admin/login` when logged out | ☐ |
| A6 | Admin login/logout/failure | Login works; wrong password fails; security log records it | ☐ |
| A7 | No debug output | No stack trace, no `APP_DEBUG` page, no `.env` content | ☐ |
| A8 | Canonical host | `www` redirects once to the apex | ☐ |
| A9 | Security headers | HSTS, nosniff, frame deny, referrer, permissions, CSP report-only | ☐ |
| A10 | Blog | `/blog` lists 25 published posts; 3 featured; covers load | ☐ |
| A11 | About/legal/guide pages | Pages return 200 and render | ☐ |

### PDF processing

| # | Test | Pass criteria | Status |
| --- | --- | --- | --- |
| P1 | Merge | Two valid PDFs merge and download | ☐ |
| P2 | Split / extract / delete pages / rotate | Output is valid and downloadable | ☐ |
| P3 | Compress | Balanced/strong/maximum produce a smaller valid PDF | ☐ |
| P4 | OCR | A scanned PDF becomes searchable; no `unknown option` errors | ☐ |
| P5 | PDF → Word | DOCX downloads and opens | ☐ |
| P6 | Word → PDF | Valid DOCX converts; fonts/layout retained | ☐ |
| P7 | JPG → PDF | Images become pages in the right order | ☐ |
| P8 | Create PDF | Text/shapes/images render; no oversized payload | ☐ |
| P9 | Protect / unlock / page numbers / watermark | Output valid; passwords not in process arguments | ☐ |
| P10 | Invalid/malformed PDF | Friendly error, no 500/stack trace | ☐ |
| P11 | Oversized upload | Rejected with a clear 413/validation message, no OOM | ☐ |
| P12 | Password-protected PDF | Expected behavior for inspect/process; no server error | ☐ |
| P13 | Large PDF | 20-page render / 25-page compress completes or fails cleanly | ☐ |
| P14 | Concurrency | A second PDF job waits; only one expensive subprocess runs | ☐ |
| P15 | Temp cleanup | Expired operation removed by `tools:cleanup` | ☐ |
| P16 | Expired download | Cleaned/expired URL returns 404 | ☐ |
| P17 | Cross-user access | Wrong token/UUID returns 404 | ☐ |
| P18 | Worker user | `ps` shows `www-data`, never `root`, for PDF subprocesses | ☐ |

### Infrastructure

| # | Test | Pass criteria | Status |
| --- | --- | --- | --- |
| I1 | PostgreSQL persistence | Restart the DB container; data remains | ☐ |
| I2 | Redis after recreation | Restart Redis; the app still serves (sessions reset) | ☐ |
| I3 | Scheduler | `schedule:work` container runs; `schedule:list` matches 4 tasks | ☐ |
| I4 | Queue worker | Not deployed (correct); no `jobs`/`failed_jobs` tables expected | ☐ |
| I5 | Logs rotate | Daily Laravel/security files; Docker max-size applied | ☐ |
| I6 | Resource limits | `docker inspect` shows the Compose memory/CPU values | ☐ |
| I7 | Disk | `df` < 75%; tools volume bounded; no runaway logs | ☐ |
| I8 | Database backup | S3 object exists, non-zero, and Dokploy reports success | ☐ |
| I9 | Restore | A copy restores into a disposable DB; row counts match | ☐ |
| I10 | Instance + uploads backup | Both objects exist in S3; uploads restore procedure documented/tested | ☐ |

### Security

| # | Test | Pass criteria | Status |
| --- | --- | --- | --- |
| S1 | PostgreSQL private | No external credentials/port; only `dokploy-network` reaches it | ☐ |
| S2 | Redis private | No external credentials/port; only `dokploy-network` reaches it | ☐ |
| S3 | Dokploy panel | 3000 not reachable publicly; 2FA/passkey enabled; Traefik dashboard off | ☐ |
| S4 | HTTPS enforced | HTTP redirects; HSTS present | ☐ |
| S5 | Trusted proxies | Security log shows the real public IP | ☐ |
| S6 | Origin exposure | Direct `--resolve` to the origin fails from outside Cloudflare | ☐ |
| S7 | Secrets | No secrets in Git, image, Compose file, logs or Docker inspect | ☐ |
| S8 | Upload validation | Invalid MIME/extension/content rejected | ☐ |
| S9 | Admin rate limit | Repeated failed logins are throttled | ☐ |
| S10 | Contact form | Spam trap/consent/rate limit behave as designed | ☐ |

### Email

| # | Test | Pass criteria | Status |
| --- | --- | --- | --- |
| E1 | Contact notification | Message saved and email delivered via Plunk | ☐ |
| E2 | Sender authentication | SPF/DKIM pass; DMARC `p=none` record present | ☐ |
| E3 | Failure behavior | If Plunk fails, the message is still saved and the fallback text appears | ☐ |

Record the date, command/output, and any deviation. A test that was not run is not a pass.

---

## 16. Rollback

### 16.1 Application rollback

Compose services in Dokploy have no built-in image rollback (Applications do). The safe procedure is:

1. Revert the offending commit on the production branch.
2. Dokploy → Compose service → **Deploy**.
3. Re-run migrations if the reverted release requires it (usually not; migrations are forward-only).

Before rolling back:

- Check whether the new release ran a migration. Migrations are forward-only; the old code must tolerate the new schema. If not, restore the database backup instead of rolling back code alone.
- A Compose redeploy stops/recreates containers; short downtime is expected. Do not deploy during a long PDF job.
- If you need faster, repeatable rollbacks, build and push tagged images and use an image-based service; that is a future improvement.

### 16.2 Emergency database rollback

1. Put the site into maintenance mode if you need to stop writes:
   **Container `web`:** `runuser -u www-data -- php artisan down --secret="<temporary-secret>"`
2. Take a fresh backup in Dokploy and confirm it uploaded.
3. Restore the known-good dump: PostgreSQL resource → Backups → **Restore** → choose the S3 object → database `benchlylabs`.
4. Verify with §15 application/PDF smoke tests.
5. Bring the site up: `runuser -u www-data -- php artisan up`.

Do not restore Redis; it is disposable.

### 16.3 Rollback of infrastructure changes

- Revert the firewall/provider rule if Cloudflare ranges were wrong.
- Remove the Cloudflare `www` redirect rule if you switch to an origin-level redirect.
- Re-upload the previous Origin Certificate in Dokploy if a new one breaks TLS; set the domain's Certificate Provider back to **None**.
- Dokploy's own upgrade rollback is outside this application; keep the instance backup and re-install a known-good version from the release's `install.sh` if needed.

---

## 17. Security checklist

- [ ] `APP_ENV=production`, `APP_DEBUG=false`
- [ ] Strong `APP_KEY`; not the local key; stored only in Dokploy's Environment tab
- [ ] SSH key-only; root login disabled; password auth disabled
- [ ] Docker socket not exposed over TCP; only Dokploy's panel mounts it
- [ ] UFW/provider firewall; 80/443 limited to Cloudflare; 3000 not public
- [ ] Traefik dashboard disabled; no extra published ports
- [ ] Cloudflare Full (strict), Always Use HTTPS, TLS 1.2+
- [ ] HSTS starts at 300 s, no includeSubDomains, no preload yet
- [ ] CSP remains report-only until reviewed
- [ ] `TRUSTED_HOSTS` exact; `TRUSTED_PROXIES` exact (never `*`)
- [ ] Secure, HttpOnly, SameSite session cookie
- [ ] PostgreSQL/Redis use Internal Credentials only; no external ports; strong generated credentials
- [ ] Dokploy 2FA or passkey enabled for every panel user; admin created immediately after install
- [ ] `BETTER_AUTH_SECRET` stable; panel behind firewall/VPN or Cloudflare Access if exposed
- [ ] No secrets in Git, Dockerfile, Compose file, docs, logs, or `docker inspect`
- [ ] S3 backup bucket: scoped key, encryption at rest, restricted policy, lifecycle/versioning
- [ ] `no-new-privileges`; no privileged containers; no Docker socket mount in the app
- [ ] PDF subprocesses run as `www-data`, not root
- [ ] `tools_data` private and not Nginx-served; uploads PHP execution impossible (only `index.php` is executable)
- [ ] Admin login rate limits active; security log monitored
- [ ] Contact form consent/spam trap/rate limits active
- [ ] Backups tested with an actual restore drill
- [ ] Cloudflare Bot Fight Mode / rate rule reviewed
- [ ] Rotate any credential that was ever shared in an unsafe context

---

## 18. Known limitations, blockers and next actions

### Blockers / accepted limitations for this launch

1. **1 vCPU is the bottleneck.** Dokploy's documented minimum (2 GB RAM / 30 GB disk) is met, but builds, Swarm, Traefik and PDF work all share one core. Treat 2 vCPU as the first upgrade if CPU saturation is observed.
2. **Synchronous PDF processing.** The single-worker FPM pool enforces one at a time, but there is no queue, retry, or fairness. A queued PDF design is an application change requiring approval.
3. **Cloudflare Free limits.** 100 MB request body and 100 s origin timeout reduce the practical OCR/Word-to-PDF page counts. The app limits are set below those ceilings; a `524` is still possible for unusually slow work.
4. **Stale `.processing` markers.** The scheduled cleanup skips them; §10.6 provides a manual four-hour cleanup. The proper fix is an application change.
5. **No ads seeder.** Ads must be created in `/admin/ads` after launch.
6. **No password-reset flow.** Use `admin:create` + `admin:revoke` for admin recovery.
7. **MuPDF and ocrmypdf are pinned for a reason.** Do not replace them with distro packages.
8. **No Compose post-deploy hook or rollback.** Migrations are manual after each release; rollback means reverting Git and redeploying (or restoring the database).
9. **No long-term self-hosted monitoring.** Dokploy shows live graphs and deployment notifications, but not historical metrics/alerting; use an external uptime check and log shipping if you need more.
10. **Secrets on disk.** Dokploy writes service environment variables to a root-owned `.env` in the service directory. Single-tenant host root is assumed trusted.

### Recommended next actions (in order)

1. **Rotate** any credential that was previously exposed (this guide contains none).
2. **Deploy** in the order in §14, starting with PostgreSQL/Redis before the app.
3. **Run** the §15 acceptance tests and record actual results.
4. **Configure** the S3 destination, PostgreSQL backups, Dokploy instance backup and uploads Volume Backup; run each once and test a restore.
5. **Configure** uptime/disk alerts and deployment notifications, and review `security-*.log` weekly.
6. **Create** the ads in the admin (none are seeded).
7. **Monitor** CPU/RAM for two weeks; upgrade to 2 vCPU if sustained > 80% or if PDF queueing causes frequent 503s.
8. **Plan** the application-level queue/stale-marker improvements separately, with approval.
9. **Consider** image-based deploys with tagged images if you need faster, reversible releases.

---

## 19. Quick reference

### Containers and services

| Name pattern | Role |
| --- | --- |
| `dokploy` (Swarm service, `dokploy.1.*`) | Panel UI on 3000 |
| `dokploy-postgres` (Swarm service, `dokploy-postgres.1.*`) | Panel database |
| `dokploy-traefik` (container) | Traefik (80/443) |
| `<appName>-web-1` (`benchlylabs-app-web-1`) | Nginx + PHP-FPM + PDF binaries |
| `<appName>-scheduler-1` | `runuser -u www-data -- php artisan schedule:work` |
| `<db-service>.1.*` (`benchlylabs-db`) | App PostgreSQL |
| `<redis-service>.1.*` (`benchlylabs-redis`) | App Redis |

### Useful container commands

```bash
# Admin
runuser -u www-data -- php artisan admin:create "Name" "email@example.com"
runuser -u www-data -- php artisan admin:grant "email@example.com"
runuser -u www-data -- php artisan admin:revoke "email@example.com"

# Database
runuser -u www-data -- php artisan migrate --force
runuser -u www-data -- php artisan migrate:status

# Scheduler
runuser -u www-data -- php artisan schedule:list
runuser -u www-data -- php artisan tools:cleanup

# Diagnostics
runuser -u www-data -- php artisan about
ls -lh storage/logs
tail -n 100 storage/logs/laravel-$(date +%F).log
```

### Dokploy recovery commands

```bash
# Panel health
docker service ps dokploy
docker service logs --tail 200 dokploy

# Restart the panel if it cannot reach its database
docker service scale dokploy=0 && docker service scale dokploy=1

# Re-publish port 3000 if you locked yourself out
docker service update --publish-add published=3000,target=3000,mode=host dokploy

# Traefik missing after a reboot (older versions)
docker start dokploy-traefik
```

### What not to do

- Do not install host Nginx/PHP/PostgreSQL/Redis/Supervisor.
- Do not add a second reverse proxy on 80/443.
- Do not add a queue worker (there are no jobs).
- Do not publish PostgreSQL, Redis, port 3000, or the Traefik dashboard.
- Do not enable Isolated Deployments for this stack without also attaching the isolated network to the database resources.
- Do not set `TRUSTED_PROXIES=*`.
- Do not mount the application code or the Docker socket into the app container.
- Do not persist `storage/app/private/tools` as a backup or mount `/var/www/html` as a volume.
- Do not run `php artisan db:seed` without a `--class` in production.
- Do not replace `/usr/local/bin/mutool` with an older distro package.
- Do not raise PDF limits above the Cloudflare limits without changing the edge design.
- Do not run `docker swarm leave` on this host; Dokploy depends on the Swarm.
