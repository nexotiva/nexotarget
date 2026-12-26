# Roadmap

Upstream development uses `dev`; `main` receives validated milestones only. The first main milestone is the advisory foundation, not the v0.1.0 protected-execution alpha.

- Phase 00: foundation and scope approved; npm namespace and trademark checks remain open.
- Phase 01: governance, contracts, decision engine, CI and reviewed dependency lockfile; technical validation complete (six compatibility jobs passed).
- Phase 01.1: OpenSSF recognition preparation: criteria-by-criteria evidence, repository administrative controls, initial Scorecard assessment and Best Practices registration. Quickstart, API reference, release policy, secure-development guide, coverage and CodeQL executed successfully; maintainer reported zero open alerts; OpenSSF Passing award notification received on 2026-12-26 for project 18723; Baseline Level 1 and Scorecard assessment remain pending. Do not delay the functional MVP merely to optimize scores.
- Phase 01.2: administrative review recorded; integration gate, contribution DCO, checkout update, targeted dependency updates, Baseline worksheet, point-in-time Scorecard and final evidence; initial six-job CI and Scorecard complete; medium CodeQL finding remediation passed routine CI and CodeQL execution; alert closure confirmed by the maintainer; verify live PR check and activate required check before closing.
- Phase 02: PostgreSQL and Neon evidence resolvers; Git context only.
- Phase 03: isolated typed executor; same-session revalidation and two disposable database demonstration.
- Phase 04: CLI, GitHub Action, cooperative Claude Code hook, documentation.
- Phase 05: external pilots, security review, approved alpha release and OpenSSF evidence.
- Phase 06: Vercel, advisory MCP and agent integrations.
- Phase 07: stable SDK candidate, community adapters and external approval.
- Phase 08: stable interfaces and independent security review.

Future dates and certification achievements are not asserted. The Passing award is a documented recognition milestone, not a production release.

Remediation validation (2026-12-26): [CI 51966253756](https://github.com/nexotiva/nexotarget/actions/runs/51966253756) succeeded at `954f9edb870ce6734dc57999602e13fad065a51a` on Ubuntu/Node 24. The log confirms 80 product tests, 14 policy tests, frozen dependency install, schema consistency and no known dependency vulnerabilities. [CodeQL 51966253647](https://github.com/nexotiva/nexotarget/actions/runs/51966253647) succeeded and uploaded SARIF for that exact revision. The earlier six-platform matrix remains evidence for the unchanged product and dependency tree. The connector cannot access the private alert list; the maintainer subsequently confirmed 0 open and 1 closed on dev. No additional badge or release is claimed.

On 2026-12-26, after remediation CI 51966253756 and CodeQL 51966253647 at `954f9edb870ce6734dc57999602e13fad065a51a`, the maintainer confirmed the dev alert view showed 0 open and 1 closed alert. Closure is maintainer-confirmed, not independently inspected through the connector; no alert dismissal was performed by the automation. The product/dependency/runtime inputs remain unchanged from the successful six-job matrix. Only allowlisted documentation changed after the remediation validation. Live PR check and required-rule enforcement remain separate acceptance steps.


## Compliance checkpoint — Baseline Level 1

The v2026.08.28 Baseline worksheet covers all 24 controls. Public GitHub evidence and maintainer-confirmed administrative settings are explicitly distinguished. Submission and badge verification remain pending authenticated OpenSSF access; no release or Phase 02 implementation is authorized by this checkpoint.
\n\nThe OpenSSF Baseline Level 1 badge was awarded and verified on 2026-12-26 under criteria v2026.08.28. Passing remains valid.\n