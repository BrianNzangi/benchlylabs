# DOCS-006 — Integration, Security and Release QA

## Objective

Complete integration of the three tools into the public Benchly Labs platform.

## ToolRegistry integration

- Register Invoice Generator, Receipt Generator and Quotation Generator.
- Ensure the Documents category is discoverable through the existing category and
  navigation architecture.
- Do not introduce a separate category registry.

## Public pages

- Correct canonical URLs.
- Unique SEO titles and descriptions.
- Open Graph metadata and appropriate default OG images.
- Sitemap inclusion.
- Correct robots behaviour.
- Correct public navigation visibility.
- Use the existing SEO and Open Graph infrastructure.

## UX

Verify landing pages, editor entry points, template selection, validation messages,
empty states, loading states, error states, successful PDF downloads, mobile
responsiveness, accessibility and keyboard navigation.

## Security review

Verify guest access, CSRF protection, request validation, rate limiting, temporary file
isolation, download authorization, safe filename generation, file content validation,
cleanup and expiry, no persistent document histories, no sensitive data in logs and no
private file paths or download capabilities exposed.

## Regression testing

Run:

- Pest.
- Laravel Pint.
- TypeScript checks.
- Frontend tests.
- Production frontend build.
- SSR build.
- Route verification.
- ToolRegistry verification.
- PDF export tests.
- Existing PDF regression tests.

Record the exact TypeScript baseline and distinguish new errors from existing errors.

## Production verification

Test each generator in the production deployment:

1. Open each tool as a guest.
2. Create a document.
3. Add multiple line items.
4. Change tax and discount.
5. Change currency.
6. Upload a logo.
7. Switch templates.
8. Preview the document.
9. Download the PDF.
10. Open the downloaded PDF.
11. Verify calculations and layout.
12. Confirm temporary assets are cleaned up.

Verify resource consumption under the existing VPS constraints. Do not introduce
concurrency or memory requirements that exceed the configured production limits.

## Final deliverables

Files changed, architecture summary, ToolRegistry entries, routes, test results,
Pint result, TypeScript result, build result, PDF export QA, security review,
resource usage observations, remaining limitations.

Do not enable automatic production deployments or declare the feature production-ready
until all required checks pass.
