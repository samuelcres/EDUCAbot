---
name: EDUCAbot PII persistence sinks
description: Where a shared practice can persist user text, so any privacy guardrail covers every path
---

# EDUCAbot: PII must be redacted at the source, because it flows to several sinks

EDUCAbot lets teachers describe practices; a data-protection guardrail must guarantee no
personal data (DNI/NIE, email, phone, names of pupils/teachers/school) is ever stored.

The subtlety: user text reaches persistence/export through **multiple** sinks, all reading
the same in-memory state:
- Saving an experience builds DB `content` from the user messages in `state.messages`, and
  other DB fields from `collectedFields`.
- Exporting/downloading a session serializes `state.messages` (and other state) to JSON.
- Importing a saved session writes message content and `collectedFields` back into state.

**Why:** guarding only the live chat input still leaks — the raw message was appended to
`state.messages` before the check, and both the DB-save and JSON-export read that array. An
imported file could also reintroduce raw PII.

**How to apply:** redact PII at the point it enters `state` (before it is stored), not just
at one sink. That means: redact in the live-input handler *before* appending to messages, and
redact again on import (every non-bot message content + every string in `collectedFields`).
A single shared redaction helper over global regexes keeps all entry points consistent. If you
add a new sink or a new way to inject text into state, run it through the same redaction.
