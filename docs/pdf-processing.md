# PDF processing production requirements

Benchly Labs processes PDFs synchronously on application infrastructure. Uploaded files and generated results remain on the private `tools` filesystem disk until the configured operation expiry.

## Required software

- Install `qpdf` and ensure the application PHP user can execute it.
- Set `PDF_QPDF_BINARY` to `qpdf` when it is on `PATH`, or to its absolute executable path for the deployment environment.
- Keep `PDF_PROCESS_TIMEOUT` aligned with the web server and PHP request timeouts.
- Install MuPDF **1.27 or newer** for `PDF_COMPRESSOR_BINARY`. Compression passes `--structure=keep` (1.26+) and `--recompress-images-when=smaller` (1.27+); Debian 13's `mupdf-tools` 1.25.1 and Ubuntu 24.04's 1.23.10 reject these options.
- Install OCRmyPDF **17.13 or newer** for `PDF_OCR_BINARY`. OCR passes `--pdfa-backend`, `--rasterizer pypdfium`, `--pdf-renderer fpdf2`, `--max-image-mpixels`, `--max-ocr-image-mpixels`, `--tesseract-timeout` and `--optimize`; older releases do not expose all of them.
- OCR also needs Ghostscript and Tesseract with the configured language data (`tesseract-ocr-eng` for `eng`).
- The Python tools use the pinned runtime in `requirements.txt` (`pikepdf[pdfa]` 10.16.0, Pillow 12.2.0, pdfplumber 0.11.10, python-docx 1.2.0, ocrmypdf 17.13.0). Set `PDF_PAGE_NUMBERS_PYTHON`, `PDF_WATERMARK_PYTHON`, `PDF_CREATE_PYTHON` and `PDF_TO_WORD_PYTHON` to that interpreter. `PDF_CREATE_PYTHON` falls back to `PDF_PAGE_NUMBERS_PYTHON` when unset.
- Install `libreoffice-writer` (or the full LibreOffice package) and fonts for `LIBREOFFICE_BINARY`. The converter uses an isolated `-env:UserInstallation` profile per operation.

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

## Business document generation

Invoice, receipt and quotation exports share one renderer: `resources/scripts/render_business_document.py`. PHP validates the document, calculates authoritative totals in integer minor units, resolves every label and formatted amount, and posts the resolved model to Python. Python performs typography and pagination only, then returns a manifest that PHP cross-checks against its own totals, page count and paper size.

- The renderer uses the private `tools` disk and the existing tokenised download route. Documents are never stored permanently and the operation directory expires with `TOOLS_TEMPORARY_FILE_TTL`.
- `DOCUMENT_PYTHON` must point at an interpreter with `pikepdf` and `Pillow` (the pinned runtime in `requirements.txt`). It falls back to `PDF_CREATE_PYTHON`, then `PDF_PAGE_NUMBERS_PYTHON`.
- Text uses the bundled `resources/fonts/DejaVuSans.ttf` and `DejaVuSans-Bold.ttf` faces, embedded as Type0/Identity-H fonts with a `/ToUnicode` CMap. This keeps text selectable and searchable and supports the Naira, Rupee, Cedi, Euro and Pound signs plus Cyrillic and Greek. CJK and Arabic shaping are not supported; a document containing an unsupported character is rejected with a clear message instead of being rendered with missing glyphs.
- A4 and US Letter are supported in portrait. Defaults are 20 pages, 100 line items, a 256 KB JSON payload, a 4 MB logo, 100 MB output and five renders per minute. Raise `post_max_size` and proxy body limits to cover the logo plus the JSON payload.
- Logos are validated by detected type (JPEG/PNG/WebP), dimensions and pixel count, re-encoded to JPEG by Pillow, and never embedded from the raw upload bytes.
- Templates are data definitions in `App\Support\Documents\DocumentTemplateRegistry`: invoice (standard, minimal, modern, professional, corporate), receipt (standard, compact, modern, retail, service) and quotation (standard, modern, professional, corporate, simple). A document may override the template accent colour from the palette in `DOCUMENT_*` configuration; the server validates it.
- The PDF embeds the full font files rather than a subset, so a one-page document is roughly 700 KB. Subsetting is a future optimisation and does not change the document model.

## Object storage roadmap

Local private storage is intentional for the first synchronous merge release because qpdf needs local filesystem paths. For horizontally scaled deployment, use private Cloudflare R2 objects with random operation-scoped keys, short-lived presigned PUT/GET URLs, strict CORS, server-side PDF validation after upload, and lifecycle deletion as a second cleanup layer. The processing worker should download inputs to an isolated local work directory, upload the verified result, then remove local and R2 inputs. Never use public buckets or treat a client-supplied content type as validation.
