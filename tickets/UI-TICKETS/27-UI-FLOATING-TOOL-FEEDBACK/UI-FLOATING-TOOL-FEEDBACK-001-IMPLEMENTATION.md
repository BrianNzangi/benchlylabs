# UI-FLOATING-TOOL-FEEDBACK-001 Implementation Record

## Outcome

Feedback is now a floating bottom-right widget on the PDF tool workspaces:

- Collapsed circular button with the feedback message icon.
- Expands on hover/focus into a `Give feedback` pill with a small collapse control.
- Opens a centered modal with a branded illustration panel and the form: 1–5 stars, optional comment, **Send feedback**, **Hide this button** and Privacy policy link.
- Successful submission closes the modal and shows `Thanks for the feedback.` near the button.
- Hide this button removes the widget for the current page session.
- Modal closes on Escape, backdrop click or close button and locks body scrolling while open.

## Architecture

- New `resources/js/components/tools/tool-feedback-widget.tsx` holds the floating CTA, modal and `useForm` submission to `/tool-feedback`, with the existing `tool_feedback_submitted` analytics event.
- `ToolWorkbench` accepts `feedbackToolId` and renders the widget for tool pages; all 16 PDF tool pages pass their registry id (Create PDF passes `create-pdf`).
- `ToolResultWorkspace` no longer imports or renders `ToolFeedbackCard`; feedback stays available independently of result state.
- Removed `resources/js/components/tools/tool-feedback-card.tsx`.
- Added `Message01` export to the shared icon module.
- Updated feature tests to assert the floating widget, modal and removal of the inline result card.

## Verification

- Affected Pest files: **55 passed, 1,162 assertions**.
- `vendor/bin/pint --dirty --format agent`: passed.
- `pnpm run build`: passed (client + SSR).
- Headless Chrome check on `/pdf/merge`: collapsed CTA shown bottom right, hover expands to `Give feedback` with collapse control, click opens `role="dialog"` with body scroll locked.

## Follow-up changes

- Removed `Hide this button`, the `Help us improve` and `Feedback` badges, and the `Every note helps us make Benchly Labs…` helper line from the feedback modal.
- Modal now closes through the X, backdrop or Escape; the collapse control remains on the floating pill.
- Affected test suite after cleanup: 56 passed, 1,161 assertions.

## Limitations and deviations

- Document generator pages are not ToolWorkbench pages and were not changed.
- The full Pest suite was not run in this turn; only affected tool tests were run.
