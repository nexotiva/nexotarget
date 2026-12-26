# Phase 04 — MVP planning draft (not implementation authorization)

Objective: turn the advisory verifier and narrow operator-owned protected executor into a usable developer integration without broadening the execution boundary. Finalize this plan after Phase 03 live Neon acceptance and independent reconciliation.

| Workstream | Scope and acceptance |
| --- | --- |
| 04.1 CLI | Offline-first structured JSON and human-readable advisory results, stable reason/exit codes, explicit mode and trusted operator configuration; fail closed on unknown targets, invalid config and missing evidence. No arbitrary SQL, secret display or implied permission from ALLOW. |
| 04.2 GitHub Action | SHA-pinned, least-privilege advisory preflight for trusted CI contexts. No secrets or privileged execution for untrusted PRs; no pull_request_target execution of contributor code; deterministic failure behavior and local fixtures. |
| 04.3 Claude Code cooperative hook | Advisory preflight for documented supported operations; fail closed where configured, no claim of unbypassable enforcement. Do not expose signing keys, worker credentials or shell access. |
| 04.4 Operator handoff | Explicit protected executor integration for the one typed sandbox artifact only; separate supervisor, independent approval, immutable target registration and clear indeterminate-state reconciliation. |
| 04.5 DX and acceptance | English quickstart, examples, stable output contract, threat model, installation and compatibility documentation, negative tests and repeatable free-tier demo. No public package/release until separate approval. |

Prioritize the CLI vertical slice, then Action and hook. Preserve request/verification contract v1, independent operator authority, production denial, least privilege, TLS and strict SCRAM, durable replay ledger and no arbitrary execution. Do not add a hosted service, telemetry, paid resource or new dependency without justified review and authorization. Use only dev and main; batch routine CI and CodeQL; reserve the six-job matrix for the exact final integration tree. Phase 05 pilots and release, Vercel/MCP integrations and stable public SDK remain outside Phase 04 scope.

Entry gate: Phase 03 live acceptance plus independent state evidence and maintainer approval to implement. Final main integration and release additionally require the complete compatibility/security gate and explicit approval. No Phase 04 implementation is claimed or authorized by this draft.
