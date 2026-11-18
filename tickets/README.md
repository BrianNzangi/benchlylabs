# Tickets

This directory stores product tickets and their implementation records. Each ticket belongs in its own numbered directory.

Use this structure:

```text
tickets/
├── 00-FOUNDATION/
│   ├── FOUNDATION-001.md
│   └── FOUNDATION-001-IMPLEMENTATION.md
├── PDF-TICKETS/
│   ├── 01-PDF-CORE/
│   │   ├── PDF-CORE-001.md
│   │   └── PDF-CORE-001-IMPLEMENTATION.md
│   └── ...
├── IMAGE-TICKETS/
│   ├── 01-IMAGE-COMPRESS/
│   │   ├── IMAGE-COMPRESS-001.md
│   │   └── IMAGE-COMPRESS-001-IMPLEMENTATION.md
│   └── ...
├── DEVELOPER-TICKETS/
│   └── ...
├── TEXT-TICKETS/
│   └── ...
└── GENERATOR-TICKETS/
    └── ...
```

Tool tickets are grouped into a parent directory per tool category, mirroring `App\Support\Tools\ToolCategory` (for example `PDF-TICKETS`, `IMAGE-TICKETS`, `DEVELOPER-TICKETS`, `TEXT-TICKETS`, `GENERATOR-TICKETS`). Use a two-digit sequence followed by the ticket family for each directory, restarting the sequence at `01` within each group. Store the original specification and its implementation record together.

After a ticket is implemented, add or update `{TICKET-ID}-IMPLEMENTATION.md` in that ticket's directory.

Each implementation record should contain:

- completion status and date
- implemented scope
- architecture and security decisions
- important files created or modified
- routes and configuration introduced
- environment and production requirements
- exact test, formatting, type-check, and build results
- known limitations and deviations

Implementation records describe what was actually delivered. They do not replace the original ticket specification.
