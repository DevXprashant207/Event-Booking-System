# AI usage and session archives

This directory separates original session archives from reconstructed prompt notes. No missing conversation is recreated or presented as original.

## Tools used

| Tool | Evidence and scope |
| --- | --- |
| OpenCode | Original four-part session export in [`original/opencode/`](original/opencode/); implementation and testing work across backend and frontend. Credential values were redacted in the restored working copy. |
| Kilo Code | One native CLI `--sanitize` session export at [`kilo/ses_d9b4b12c4ffelh3dYAvXfOZck7.json`](kilo/ses_d9b4b12c4ffelh3dYAvXfOZck7.json). The repository-local CLI inventory and a read-only query of Kilo's local session database both returned exactly this one Event-Booking-System session; see the [inventory](kilo/SESSION_INVENTORY.md). |
| Codex | Eight repository-specific local Codex sessions archived in native JSONL record format under [`original/codex/`](original/codex/): all 273 visible user/assistant messages and eight session metadata records. The inventory records the source scope and per-session counts. Three occurrences of the previously exposed temporary admin password were redacted. Internal reasoning, hidden instructions, tool calls/outputs, and telemetry are excluded. |
| ChatGPT | Original project history is pending from the owner and will be added only when provided. |

The user-provided Kilo file is preserved at its original path and was not summarized, reformatted, or converted. It parses as JSON, its embedded session ID matches the filename, and it contains 367 messages. The Kilo CLI inventory at `/tmp/kilo-session-list.txt` lists exactly one session for this repository; a read-only query of `~/.local/share/kilo/kilo.db`, joined to project metadata and filtered for the repository path, independently returned the same single session ID and title. No additional assessment-related Kilo sessions were found in those checked sources. The credential-pattern scan found no AWS access key, GitHub token, Google OAuth secret, private key, password-bearing database URL, or credential assignment.

## Reconstructed notes

Cleaned or translated prompt notes are under [`reconstructed/`](reconstructed/). They are not verbatim transcripts. The older OpenCode translated prompt list and Kilo prompt notes were preserved there as reconstructed material.

## Redaction and provenance

Restored OpenCode copies preserve the original exported JSONL record structure and message ordering, with sensitive credential values redacted. The source export remains in the existing Git history; no history was rewritten. Codex exports preserve visible conversation messages and timestamps while excluding internal reasoning and tool telemetry. A redaction scan is documented in the compliance work report; no secret values are included here.

The Codex local session store contained 18 files when checked; eight have the repository as their recorded working directory, and the remaining files have other working directories and no repository marker. All eight matching sessions are archived. The native JSONL lines for each session's metadata and visible user/assistant message records were retained, apart from the noted credential redactions. Hidden reasoning and tool records are not part of the user-facing chat history. Previous transformed visible-message exports were retained under [`reconstructed/codex-visible-exports/`](reconstructed/codex-visible-exports/). The ChatGPT transcript must come from the owner.

See [AI attribution correction](AI_ATTRIBUTION_CORRECTION.md) for the incorrect Claude trailers in four historical commits.
