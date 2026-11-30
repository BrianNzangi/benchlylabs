# PDF processing production requirements

Benchly Labs processes PDFs synchronously on application infrastructure. Uploaded files and generated results remain on the private `tools` filesystem disk until the configured operation expiry.

## Required software

- Install `qpdf` and ensure the application PHP user can execute it.
- Set `PDF_QPDF_BINARY` to `qpdf` when it is on `PATH`, or to its absolute executable path for the deployment environment.
- Keep `PDF_PROCESS_TIMEOUT` aligned with the web server and PHP request timeouts.
- Create PDF requires the pinned Python runtime with `pikepdf` 10.16.0 and `Pillow` installed. Set `PDF_CREATE_PYTHON` to that interpreter; it falls back to `PDF_PAGE_NUMBERS_PYTHON` when unset.

## Filesystem

The application PHP user needs read, write, and delete access to `storage/app/private/tools`. Do not expose this directory through the public storage symlink or web server.

## Scheduler

Run Laravel's scheduler every minute using the platform's normal scheduler or cron facility:

```text
php artisan schedule:run
```

The `tools:cleanup` task runs every fifteen minutes, does not overlap, and removes only expired inactive operation directories.

## PHP upload limits

PHP's `upload_max_filesize` must be at least the configured per-file limit. `post_max_size` must be large enough for the maximum request body, including multipart overhead and the supported file count. Web-server and proxy body-size limits must be configured consistently.

The merge operation also enforces `TOOLS_MAX_OPERATION_SIZE_MB` (100 MB by default) across all selected PDFs. Set the upstream request limit above this value to allow for multipart overhead; application validation remains the authoritative product limit.

Split PDF uses a two-stage inspected operation. `PDF_SPLIT_MAX_OUTPUTS` defaults to 50 and limits both range outputs and every-page splitting. Multiple outputs are packaged with PHP's ZIP extension, which must be enabled in production. The source and all generated PDFs remain in the same private expiring operation directory.

Rotate PDF uses the same inspected capability workflow and accepts only relative clockwise, counterclockwise, or half-turn operations. qpdf receives normalized page IDs and controlled rotation arguments; no raw page syntax or arbitrary angle is forwarded.

PDF protect and unlock never place the user password in the qpdf process arguments. qpdf receives the password over stdin (`--password-file=-`) and encryption arguments are supplied through stdin (`@-`), keeping the secret out of process listings.

Create PDF is a single-stage JSON operation. The browser posts a validated document model plus optional JPEG/PNG assets. PHP revalidates the model, stores assets privately, and invokes `resources/scripts/create_pdf.py` with pikepdf and Pillow. The script creates native PDF pages, text (Helvetica/WinAnsi), shapes, annotations, and embedded JPEG images, then qpdf validates the output. Defaults are 20 pages, 100 elements per page, 500 total elements, 10 images at 10 MB each, a 1 MB JSON payload, 100 MB output, and five requests per minute. Raise `post_max_size`, `upload_max_filesize`, and proxy body limits to cover the image payload and multipart overhead. Images are decoded and re-encoded through Pillow, never embedded as raw upload bytes.

## Object storage roadmap

Local private storage is intentional for the first synchronous merge release because qpdf needs local filesystem paths. For horizontally scaled deployment, use private Cloudflare R2 objects with random operation-scoped keys, short-lived presigned PUT/GET URLs, strict CORS, server-side PDF validation after upload, and lifecycle deletion as a second cleanup layer. The processing worker should download inputs to an isolated local work directory, upload the verified result, then remove local and R2 inputs. Never use public buckets or treat a client-supplied content type as validation.
