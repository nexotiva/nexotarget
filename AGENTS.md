# Agent instructions

This repository is the independent NexoTarget project. Use TypeScript strict, pnpm workspaces, Vitest and the canonical Zod contracts. Keep public documentation in English.

Never modify operator policies, fabricate evidence, approve your own operations or connect to real resources during tests. Do not add arbitrary shell/SQL execution, privileged workflows, runtime telemetry, or use proprietary Nexotiva code. The current evaluator is advisory only, even for an ALLOW or mode=enforce. A valid schema is not authentication.

Use only `dev` for development and `main` for validated changes in the upstream repository. Always update README.md and the relevant documentation. Run pnpm check and pnpm schema. Record architectural changes in DECISIONS.md or an ADR, update PROJECT_STATUS.md and describe missing tests honestly. Do not publish packages, releases or merge into main without maintainer authorization.

Avoid duplicate Actions runs. Batch related code and docs into a single dev commit. Prefer the existing CI results; reserve the complete matrix for milestone, runtime, platform or dependency changes. Never rerun successful jobs without a relevant reason. See docs/architecture/ci.md.
