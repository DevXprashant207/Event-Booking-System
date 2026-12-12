# Prompts / AI Chat History

This folder contains AI session history for this assessment.

## Structure
- `opencode/` – OpenCode session export + cleaned English prompt list
- `kilo/` – Kilo session export/history (add full unedited exports here)

## OpenCode (included)
- `opencode/opencode-session-ses_d9f070a98ffeDBMLWabfEzZ6RC/` (full exported session records from local OpenCode DB; split into parts, not summarized/rewritten)
  - `manifest.json`
  - `part-001.jsonl` ... `part-004.jsonl`
- `opencode/user-prompts-english.md` (all user prompts from this session, rewritten clearly in English; secrets redacted)

### Export/redaction note
- Source: local OpenCode session DB (`~/.local/share/opencode/opencode.db`, `session_message` rows for the project session).
- Exported at record level and split into multiple `.jsonl` files for manageability.
- Redactions applied only for secrets/credentials (JWT secret, Google client secret/id, DB URL, admin password values found in local env).

## Kilo
Kilo was reported as used. Place the full unedited Kilo chat history/export in `prompts/kilo/`.

## If other AI tools were used
Add their full exported chats here as separate files/folders (unaltered), or public share links in a text file.
