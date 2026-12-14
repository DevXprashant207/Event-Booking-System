# AI attribution correction

This is an additive provenance note. It does not amend, rebase, or otherwise rewrite any historical commit.

The project owner confirms that Claude was not used and that the tools used were OpenCode, Kilo, Codex, and ChatGPT. Four commits contain `Co-authored-by: Claude <noreply@anthropic.com>`:

- `3ef85d9` — phase 6 booking cancellation
- `c72c36a` — phase 7 integration and security tests
- `559bdc8` — phase 8 Swagger and Postman documentation
- `eb1e8ec` — phase progress documentation

The original OpenCode session export contains contemporaneous user prompts about cancellation, integration/security tests, Swagger, and Postman. Those prompts occur during the same OpenCode session and close to these commits. This is the best-supported source attribution: **OpenCode-assisted work, not Claude**. The historical commit metadata does not provide a cryptographic one-to-one mapping between each prompt and commit, so this note corrects the group attribution without claiming more precise per-commit provenance than the surviving evidence supports.

Existing `OpenCode Big Pickle` co-author trailers are preserved. Other generic `AI Tool` trailers and commits without an AI trailer are not automatically relabeled; their specific tool attribution must be supported by source history before correction.
