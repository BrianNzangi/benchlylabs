# UI-UNIVERSAL-FILE-WORKSPACE-001 — Homepage File Upload Experience Redesign

## Objective

Redesign the Benchly Labs homepage universal file upload experience, with emphasis on the
uploaded-file state. Replace the restrictive filename + action dropdown + Continue layout with a
polished, file-first workspace that helps users discover and choose compatible tools.

Primary file: `resources/js/components/tools/universal-file-workspace.tsx`.

This is a focused frontend UX change. Backend processing, routes, issuers and contracts remain
untouched.

## Existing implementation

- Accepts PDF, JPG, JPEG and DOCX through `detectSupportedFile()`.
- Resolves actions from the supplied `FileActionManifest` and groups from
  `FileActionRecommendation.groups`.
- Stores the file and selected action in component state.
- Uses `setFileHandoff()` and `router.visit()` to reach the tool.
- Tracks `universal_file_detected`, `universal_file_unsupported`, `universal_file_removed` and
  `universal_handoff_started`.
- Uses `FileToolWorkspace` and `FileDropZone`.

## Design direction

Use existing semantic brand tokens: Primary `#0F1015`, Electric Blue `#3B82F6`, Warm Amber
`#F59E0B`, Cloud White `#F8FAFC`, White surfaces, Soft Slate borders `#E2E8F0`, Slate text
`#334155`, Muted Slate `#64748B`. Clean white surfaces, subtle borders, rounded corners,
comfortable spacing, restrained blue, minimal shadows, accessible states.

## Requirements

### Empty upload state

- Prominent upload icon, heading "Drop a file to get started".
- Supporting text: "Upload a PDF, JPG, or Word document and discover what you can do with it."
- Primary "Choose file" action.
- Hint that reflects the real accepted formats: PDF, JPG, JPEG and DOCX.
- Secondary option to browse available tools.
- Preserve drag-and-drop, keyboard access and responsiveness.

### Uploaded-file state

Three sections: file summary, action discovery, continue action.

Summary:

- Type icon, original filename with safe truncation, detected format, formatted size.
- Ready status after detection; Checking status during detection.
- Replace file and Remove file actions with accessible labels.
- Compact layout. Use existing Lucide icons; reuse detector output.

Replace file: same accepted formats, replaces file, clears recommendation/selection/errors, starts
fresh detection, and prevents stale asynchronous results from overwriting the newer selection.

Remove file: clears file, recommendation, selection and errors, restores the empty state, and keeps
the `universal_file_removed` analytics event.

Action discovery:

- "What would you like to do with your PDF?" / "Choose an action to continue."
- Visual selectable cards with icon, name, short description and selected state.
- No automatic selection; Continue disabled until a selection exists.
- `actionKey()` remains authoritative; selection survives expansion/collapse.
- Descriptions from reliable metadata or a small centralized presentation mapping; generic
  fallback; no invented popularity data.
- Icons mapped from existing tool/operation metadata.

Progressive disclosure:

- Show up to six actions initially, using manifest group/action order.
- `View all compatible actions (n)` only when more than six exist; calculate `n` from the manifest.
- Expanded catalogue preserves original groups and labels, keeps selection, avoids duplicates,
  and can be collapsed.
- Support all file types through the manifest, not hardcoded PDF groups.

Continue:

- Instruction before selection; disabled state; no handoff.
- Contextual label such as "Continue to Compress PDF".
- ArrowRight icon, Electric Blue token, hover/focus/disabled states, mobile accessible.
- Prevent duplicate submissions.
- Preserve the existing `go()` flow, handoff payload and analytics properties.

### Detection and state

- Preserve `detectSupportedFile` → manifest → recommendation → handoff flow.
- Implement request-generation or equivalent cancellation so older detections cannot overwrite
  newer selections.
- Handle idle, selected, checking, ready, action selected, validation error, unsupported, removed
  and replaced states; derive state where possible.
- Invalid files: accessible inline error, replace/remove available, no incompatible actions,
  Continue disabled, preserve `universal_file_unsupported`.
- Keep the workflow single-file; destination tools remain responsible for extra inputs.

### Responsive and accessibility

- Desktop: centered workspace, multi-column grid, distinct Continue.
- Tablet/mobile: reduced columns, stacked summary, tappable cards, no horizontal overflow.
- Sticky mobile Continue only when it cannot obscure content; account for safe areas.
- Semantic buttons, keyboard interaction, visible focus, ARIA selection state, accessible
  icon-only labels, `aria-live` detection status, `role="alert"` errors, sufficient contrast,
  selection not conveyed by colour alone, accessible expanded catalogue.

### Analytics and privacy

Preserve existing events and properties. Optionally add `universal_action_selected` with source
format, operation, tool slug and output format only.

Never store file contents in localStorage, sessionStorage, IndexedDB or query parameters; never
expose contents through Inertia props; no file history; no logging of filenames or contents; no
browser-only content sent to analytics. Preserve memory-only handoff and existing temporary
processing/download mechanisms.

### Constraints

Laravel 13, React 19, Inertia, TypeScript, Tailwind CSS 4, shadcn/ui, Lucide, existing Pest and
JavaScript test infrastructure. Keep the change primarily in the component; focused supporting
changes only; no new dependencies; no file-router architecture change; no manifest format change;
no backend/route/processing change; strict TypeScript; remove unused imports.

### Testing and acceptance

Cover empty state, successful upload, action selection, catalogue expansion, replacement/removal,
detection failure and race protection, handoff, accessibility and responsive layout with project
tooling. Do not introduce a new testing framework.

Acceptance: improved empty state; redesigned uploaded state; clean summary; working Replace and
Remove; cards replace the dropdown; first six visible; expansion works; manifest groups preserved;
no auto-selection; disabled Continue; contextual label; detection, handoff, analytics and privacy
preserved; races handled; responsive and accessible; existing and new tests pass; TypeScript and
production build pass.

## Out of scope

Homepage-wide redesign, global navigation, brand identity, new tools, tool routes, backend
processing, multi-file upload, new storage, analytics architecture changes, unrelated admin/CMS
work.
