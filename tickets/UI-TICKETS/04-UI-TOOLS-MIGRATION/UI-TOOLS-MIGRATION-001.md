# UI-TOOLS-MIGRATION-001 — Migrate Existing PDF & Image Tools to Unified File Workflow

Status: COMPLETE
Roadmap: after UI-FOUNDATION-001, UI-FILE-ROUTER-001, UI-FILE-WORKFLOW-001; before UI-NONFILE-TOOLS-001.

## Objective

Standardize every operational PDF and Image tool around the Benchly Labs file workflow established by the completed UI tickets:

```text
Tool Page → Select/Receive File → Selected File → Configure → Process → Result → Download → Start Again / Change Action
```

The goal is one visual language, one file-workflow language, one result language, and one security model, while preserving each tool's specialized processing behavior. This is a UI migration, workflow-integration, consistency, and regression-hardening ticket — not a processor rewrite.

## Constraints

- Existing PDF/Image processors remain authoritative; do not rewrite working engines.
- `ToolRegistry` remains the source of tool inventory; `FileActionResolver` remains the source of compatible actions.
- Reuse the canonical memory-only handoff; do not introduce a second handoff or workflow system.
- Preserve `SiteContainer` (1280px), responsive gutters, `ToolPageShell`, `FileDropZone`, `SelectedFile`, sticky 160px `2xl` `top-24` ad rails.
- Ads must never sit between file/config and the primary action, or between result and Download.
- Passwords must never enter handoff, URLs, analytics, or persistent browser storage.
- Processing, validation, private storage, retention, cleanup, rate limits, timeouts, and capability security must not change.
- No new processing dependency, no state-management dependency, no new formats, no incomplete tools.
- Homepage, waitlist, and category pages must not regress.
- Direct tool URLs must remain stable for SEO and the sitemap.

## Workflow families

- A. Single-file simple
- B. Single-file configurable
- C. Single-file page-aware
- D. Multi-file
- E. Interactive editor
- F. Security / password
- G. Multi-output

## Scope

- Inventory every operational PDF and Image tool, identify disabled/incomplete tools, and assign families.
- Migrate all operational PDF tools (Merge, Split, Rotate, Delete Pages, Extract Pages, Protect, Unlock, PDF to JPG, JPG to PDF, Compress, OCR, PDF to Word, Word to PDF, Add Page Numbers, Watermark) and Image tools (Compress, Resize, Convert, Crop).
- Keep Image Metadata Viewer out (not operational). Do not create Reorder Pages, PDF Verify, or any new tool.
- Expand universal homepage/tool-to-tool handoff, including deliberate first-file handoff for multi-file tools with clear "add more".
- Provide Start Again for all tools and Change Action for eligible single-file tools using the original source file.

## Acceptance (grouped)

1. Prerequisite records read; green baseline confirmed and documented; every PDF/Image tool inventoried; disabled tools excluded and not exposed; families assigned.
2. Processing engines, `ToolRegistry` (source of truth), `FileActionResolver`, canonical handoff, `SiteContainer` (1280px), responsive gutters, `ToolPageShell`, `FileToolWorkspace`, `FileDropZone`, and `SelectedFile` reused.
3. Multi-file tools use deliberate multi-file presentation with add-more, ordering, and accessible remove; `SelectedFiles` introduced only where justified.
4. Direct visits work; eligible single-file tools support memory-only handoff without duplicate upload; destination validation authoritative; wrong-destination/format/stale handoff rejected; hard refresh returns to safe uploader.
5. Start Again resets single and multi-file workflows; eligible single-file tools support Change Action using the original source file; generated output is never silently chained; page-aware Change Action uses the original PDF; multi-file Change Action is deliberately Start Again only; passwords never enter Change Action.
6. Every listed tool migrated with its semantics preserved (Merge ordering/add-more/remove; Split modes/validation/packaging; Rotate semantics/targeting; Delete and Extract page validation/messaging; Protect/Unlock password privacy and validation; PDF-to-JPG DPI/multi-output; JPG-to-PDF EXIF/page-size/orientation/ordering; OCR OCRmyPDF/Tesseract-English accuracy; PDF-to-Word isolated pipeline/OCR fallback; Word-to-PDF LibreOffice isolation; Add Page Numbers formats/positions/sizes/rotated-page handling; Resize modes/ratio/no-upscaling/no-op/transparency/orientation; Image Convert six cross-format conversions with same-format exclusion; Crop interactive editor/numeric sync/aspect ratios/orientation/transparency).
7. Page-aware tools configure only after inspection; page-range parsing is reused, not duplicated; multi-output tools use appropriate result UI; single-output tools use shared result language; Download remains primary.
8. Ads never separate result from Download or configuration from the process action; sticky rails remain 160px, `2xl`-only, `top-24`, stable empty/filled; no mobile side rails.
9. Privacy messaging accurate; retention/cleanup/private storage/capabilities/rate limits/timeouts unchanged; no new PDF/Image/OCR/Office engine, generic processor, or universal process endpoint.
10. Operation-specific processing labels, no fake progress/cancellation; retry retains source; safe errors; password errors safe; analytics privacy-safe with safe structural metadata only (no filenames, contents, hashes, passwords, capabilities, paths, raw errors).
11. Keyboard file selection/configuration, announced processing/errors/success, accessible download/Start Again/Change Action, accessible multi-file remove/reorder, labelled page controls, mobile usability with no horizontal overflow at 375/390/768/1024/1280/1440/1920.
12. Recommendations reflect operational tools, preserve deterministic registry ordering, render no empty groups, keep same-format exclusions and unsupported formats excluded; category routes, URLs, SEO metadata, and sitemap remain correct.
13. Full Laravel suite, browser logic suite, TypeScript, Pint, production build, routes, SEO, and sitemap pass; starting and final baselines documented; browser visual QA reported truthfully.

## Out of scope

UI-NONFILE-TOOLS-001, UI-HOMEPAGE-001, UI-CATEGORIES-001, UI-POLISH-001, and all admin/auth/billing roadmap items. Do not begin UI-NONFILE-TOOLS-001 automatically.
