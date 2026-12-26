# Agent instructions

This repository is the independent NexoTarget project. Use TypeScript strict, pnpm workspaces, Vitest and the canonical Zod contracts. Keep public documentation in English.

Never modify operator policies, fabricate evidence, approve your own operations or connect to real resources during tests. Do not add arbitrary shell/SQL execution, privileged workflows, runtime telemetry, or use proprietary Nexotiva code. The existing evaluator remains advisory only, even for an ALLOW or mode=enforce. The separate Phase 03 executor only accepts strictly typed reviewed sandbox DDL, independently signed approval and trusted operator configuration; never expand it to arbitrary SQL or expose writer credentials. A valid schema is not authentication.

Use only `dev` for development and `main` for validated changes in the upstream repository. Always update README.md and the relevant documentation. Run pnpm check and pnpm schema. Record architectural changes in DECISIONS.md or an ADR, update PROJECT_STATUS.md and describe missing tests honestly. Do not publish packages, releases or merge into main without maintainer authorization.

Avoid duplicate Actions runs. Batch related code and docs into a single dev commit. Prefer the existing CI results; reserve the complete matrix for milestone, runtime, platform or dependency changes. Never rerun successful jobs without a relevant reason. See docs/architecture/ci.md.

Phase 03 development is authorized on dev with the macOS validation gap documented; preserve the full final integration gate and R$0 budget. Do not claim macOS support, weaken gates, merge or publish before all required evidence and maintainer authorization. No cloud writes in CI; use disposable local fixtures only.

Phase 04.1 private CLI development is authorized. Doctor defaults offline; check remains advisory; live opt-in and configuration are controlled by an independent operator, restricted to registered disposable non-production probe targets. No run command, automatic grant, secret discovery or external distribution. Preserve existing security/compatibility gates.

Phase 04.2 source-based advisory GitHub Action development authorized. Build pinned reviewed source without secrets before preflight; protected trusted hosted job only; reject PR/indirect/unprotected contexts. Force enforce-mode CLI check; no observe-mode or synthetic success gate, no writer credential, no execution. Preserve final six-job gate and no distribution without approval.

Phase 04.3 cooperative Claude Code integration authorized on dev; only local loopback operator service, bounded read-only canonical verification, ask/deny, no automatically approved call or arbitrary command, no cloud/paid service or agent-visible DB/API secrets. No broad enforcement or actual Claude runtime claim without evidence. Phase 04.5 static badge design and Phase 05 dynamic badge planned; no release or merge.

Phase 04.3 functionally accepted for tested cooperative denial/failure behavior in the VS Code extension; no terminal-client or live external MCP acceptance claim. Phase 04.4 remains unauthorized until explicit maintainer instruction. Preserve all release/compatibility gates and free-tier constraints.

Maintainer authorized consolidated 04.4/04.5 implementation on dev followed by a single final full compatibility/CodeQL validation round. Preserve the Phase 03 executor and independent approval; only operator-controlled one-shot typed handoff, no arbitrary SQL/commands or signer, no uncertain retry. Static pre-alpha/adoption SVGs only; no public release, merge or paid resources. Final functional acceptance requires actual evidence.

Phase 04 consolidated implementation complete on dev; primary CI and four Linux/Windows jobs passed, CodeQL completed successfully. Keep both queued macOS jobs as the outstanding mandatory compatibility gate; do not rerun successful jobs or claim formal acceptance until all six jobs, maintainer alert review and final offline smoke are recorded. No main merge/release authorization.

Final Phase 04 six-job compatibility matrix completed successfully without reruns (CI 52008256685, technical commit 9e900f5). Historical queued macOS status is superseded. Require maintainer alert review and final offline smoke before formal acceptance; separate main integration and release authorization remain required.
