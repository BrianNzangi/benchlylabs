# DOCS-001 — Document Generation Foundation

## Objective

Establish reusable architecture for creating, editing, calculating, rendering and exporting business documents.

Implementation order: DOCS-001 → DOCS-002 → DOCS-003 → DOCS-004 → DOCS-005 → DOCS-006. This ticket covers DOCS-001 only.

## Non-negotiable architecture rules

1. Laravel ToolRegistry remains the authoritative source of truth for tool identity, metadata, category, URL, visibility and availability.
2. Preserve the existing public guest-access experience. No account or installation is required.
3. Do not introduce a separate application or independent tool registry.
4. Reuse existing PDF generation and download infrastructure wherever appropriate.
5. Browser-side calculations and document editing should remain browser-side wherever practical.
6. Do not send document content to Laravel merely to perform browser-side calculations or preview rendering.
7. Do not introduce queues, workers, Redis jobs or another processing service.
8. Do not permanently store generated documents, document content, user histories or uploaded logos.
9. Do not log document contents, sensitive business information, filenames or private download capabilities.
10. Do not weaken existing upload validation, private storage, download authorization, expiration or cleanup protections.
11. Keep implementation compatible with the existing VPS resource constraints.
12. Do not modify existing PDF tools or unrelated features unnecessarily.

## Backend requirements

Inspect the existing codebase before implementation. Identify and reuse:

- ToolRegistry.
- Existing PDF generation services.
- Existing document/download operation infrastructure.
- Existing file validation and temporary storage.
- Existing application configuration and route conventions.

Create a reusable document-generation foundation.

Define typed document structures for:

- Business identity.
- Customer identity.
- Document metadata.
- Document number.
- Issue date.
- Due date or validity date where applicable.
- Currency.
- Line items.
- Quantity.
- Unit price.
- Tax rate.
- Discount.
- Subtotal.
- Tax total.
- Grand total.
- Notes.
- Terms and conditions.

Define separate schemas or discriminated document types for invoices, receipts and quotations.

Implement centralized, deterministic calculation logic.

Calculation rules:

- Monetary values must use integer minor units or another explicitly safe decimal representation.
- Never use floating-point arithmetic for authoritative monetary calculations.
- Define currency precision.
- Validate quantities and prices.
- Validate tax and discount boundaries.
- Reject invalid or negative totals.
- Ensure the displayed totals agree with the calculated totals.
- Make rounding rules explicit and testable.

Create reusable validation and serialization contracts.

Do not create database persistence for user-generated documents.

## Frontend requirements

Create reusable TypeScript types matching the backend document contract.

Create reusable document state and calculation utilities.

Support:

- Document metadata.
- Business information.
- Customer information.
- Dynamic line items.
- Adding and removing line items.
- Quantity and unit-price editing.
- Tax and discount editing.
- Notes and terms.
- Currency selection.

Keep document content in memory only.

Do not persist document contents in localStorage, sessionStorage, analytics or URLs.

## PDF requirements

Use the existing PDF generation infrastructure.

Inspect the existing PDF Create tool and determine whether its renderer can safely support these document layouts.

Prefer a dedicated reusable document renderer if the existing Create PDF implementation is not suitable.

Support:

- A4.
- US Letter.
- Multiple pages when necessary.
- Consistent typography.
- Headers and footers.
- Page numbers where appropriate.
- Currency formatting.
- Long descriptions and line-item pagination.

Do not introduce another PDF engine without demonstrating that existing infrastructure cannot satisfy the requirements.

## Tests

Add Pest coverage for:

- Document schema validation.
- Monetary calculations.
- Rounding.
- Quantity validation.
- Tax calculations.
- Discount calculations.
- Currency precision.
- Serialization.
- Invalid payloads.
- PDF rendering integration.

Add frontend tests using the existing project testing conventions.

## Acceptance criteria

- Shared document architecture exists.
- Calculations are deterministic and accurate.
- No permanent document persistence exists.
- Existing PDF functionality remains unchanged.
- Existing tests pass.

## Deliverables

- Files changed.
- Architecture decisions.
- Tests added.
- Test results.
- Pint result.
- TypeScript result.
- Production build result.
- Remaining limitations.

Do not start DOCS-002 until approved.
