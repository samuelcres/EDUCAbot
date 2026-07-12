---
name: EDUCAbot PII persistence sinks
description: Where a shared practice can persist user text, so any privacy guardrail covers every path
---

# EDUCAbot: PII must be redacted at the source, because it flows to several sinks

EDUCAbot lets teachers describe practices; a data-protection guardrail must guarantee no
personal data (DNI/NIE, email, phone, names of pupils/teachers/school) is ever stored.

The subtlety: user text reaches persistence/export through **multiple** sinks:
- Saving an experience builds DB `content` from the user messages in `state.messages`, and
  other DB fields from `collectedFields`.
- Exporting/downloading a session serializes `state.messages` (and other state) to JSON.
- Importing a saved session writes message content and `collectedFields` back into state.
- **Server-side bulk import** (`POST /api/experiences/import`) accepts externally-authored
  JSON and writes straight to the DB — a sink that never passes through the client chat at all.

**Why:** guarding only the live chat input still leaks — the raw message was appended to
`state.messages` before the check, and both the DB-save and JSON-export read that array. An
imported file (session or bulk) could also reintroduce raw PII, and the bulk-import path
bypasses the client entirely, so client-only redaction would miss it.

**How to apply:** the redaction helper lives in **`shared/pii.ts`** (single source of truth,
imported by both client chat and server importer — do not re-duplicate the regexes). Redact at
every entry point: redact in the live-input handler *before* appending to messages, redact on
session import (every non-bot message + every `collectedFields` string), and redact server-side
in the bulk-import mapper before persisting. Any NEW sink or way to inject text into stored data
must run through `shared/pii.ts`.
