# Codex session archive inventory

Read-only inventory of `~/.codex/sessions` for the Event-Booking-System repository. The local store contained 18 JSONL session files; eight had `/Users/mac/Desktop/Event-Booking-System` as the recorded working directory or contained the repository path marker. All eight are archived here.

Each JSONL file preserves the native session metadata and every original visible `response_item` message record for user and assistant roles, including assistant commentary. Hidden reasoning, developer instructions, tool calls and outputs, world-state records, and usage telemetry are excluded because they are not the user-facing conversation. Three occurrences of the previously exposed temporary admin password were replaced with `[REDACTED: temporary admin password]`; no other credential-pattern matches were found in the selected records. Source comparison confirmed the archived visible message count matches all eight repository-related local sessions.

| Archived session file | Native records | Redactions |
| --- | ---: | ---: |
| `codex-2026-12-12T20-01-26-01a26aaa-74cc-7d41-9ec4-23a1cc973e76.jsonl` | 4 | 0 |
| `codex-2026-12-12T20-24-55-01a26abf-f578-7423-b5f9-41d23776e04d.jsonl` | 3 | 0 |
| `codex-2026-12-12T20-29-49-01a26ac4-739e-7b70-b479-97192cfdf109.jsonl` | 40 | 2 |
| `codex-2026-12-12T21-12-53-01a26aeb-e1ee-7491-9e8a-cf13b9215345.jsonl` | 3 | 0 |
| `codex-2026-12-12T21-15-15-01a26aee-0d5a-7f60-8ae7-0ec65172da2b.jsonl` | 4 | 0 |
| `codex-2026-12-12T21-15-54-01a26aee-a3a0-7fa1-bd5d-02008139023a.jsonl` | 3 | 0 |
| `codex-2026-12-12T21-18-35-01a26af1-1890-72e3-833a-b3603ba17428.jsonl` | 26 | 0 |
| `codex-2026-12-13T00-43-22-01a26bac-95ed-7093-9942-c67d48fc132c.jsonl` | 198 | 1 |

The eight files contain 281 native JSONL records: eight session metadata records and 273 user/assistant messages. This is a complete user-visible conversation archive in the Codex native stored record format, not a byte-for-byte copy of the complete internal session logs. The local originals were read-only sources and were not modified.
