# Project status

Phase 00 scope approved. Phase 01 technical foundation validated; Phase 01.1 technical preparation complete; OpenSSF Passing award notification received. Baseline and Scorecard assessment remain pending. Administrative controls and formal founder-document revisions are tracked separately.

- [x] Initial pure decision engine.
- [x] Zod contracts and JSON Schema generation source.
- [x] Synthetic core fixtures and 62 core cases; local offline run on Node 22 passed before upload.
- [x] Initial Linux CI: 74 tests passed (62 core and 12 contract cases).
- [x] Initial governance and CI definitions.
- [x] Review and commit the generated pnpm lockfile and request/result schemas; require frozen installs.
- [x] Final frozen-lockfile CI passed all six Node/OS jobs. Schema drift check and dependency audit passed on the primary runner.
- [x] Final dependency audit reported no known vulnerabilities at validation time.
- [x] Protect main active, verified ruleset 30539007; retired feature branch removed.
- [x] Protect dev active, verified ruleset 30561670; deletion and non-fast-forward updates blocked.
- [x] Record maintainer confirmation of remaining administrative settings and screenshots of fork approval and read-only default workflow permissions.
- [ ] Validate integration and DCO workflows; activate required integration check after live verification.
- [ ] Reconcile approved changes into private founder-document revision v0.2 (do not publish internal documents).
- [ ] Validate name/npm namespace and formal trademark clearance before distribution.
- [ ] Implement authenticated resolvers and executor, integration tests and real evidence.
- [x] Record OpenSSF Passing award notification and publish linked badge.
- [ ] Evaluate OpenSSF Baseline Level 1 and Scorecard; document remaining SLSA controls.

No packages or releases have been published. No database operations, production testing or external security audits have been completed; Passing is a reported-practices badge, not a product security certification.

## CI efficiency and dependency remediation

The initial dev audit reported five advisories (three moderate, two critical in the Vitest 3 transitive dependency tinypool). The test runner has been updated to Vitest 5.1.2, whose worker pool no longer uses tinypool. Dev CI run 51891740942 passed 74/74 tests and reported no known vulnerabilities using Vitest 5.1.2. The reviewed lockfile contains no tinypool dependency. Generated files were recovered with matching SHA-256 digests. Final [CI run 51892118343](https://github.com/nexotiva/nexotarget/actions/runs/51892118343) on commit `5bb424edcac0c32d153fde0bf1f681fc4bf8f544` completed successfully: all six jobs passed, and the Ubuntu/24 log confirms 74/74 tests, schema consistency and no known vulnerabilities. The following documentation-only milestone commit does not change the validated code or workflow.


## Phase 01.1 — Compliance work

OpenSSF project 18723 registered; form not edited by the automation. Added user quickstart, internal API reference, release policy, secure-development guide, private reporting instructions, synthetic demo, input-mutation tests, coverage harness and advanced CodeQL. Phase 01.1 [CI](https://github.com/nexotiva/nexotarget/actions/runs/51894933313) passed 80/80 shared tests on Ubuntu/Node 24, with frozen installation, schema consistency and no known vulnerabilities reported by the dependency audit. Native coverage of the three compiled workspace index modules was 100% lines, 100% functions and 93.94% branches. [CodeQL](https://github.com/nexotiva/nexotarget/actions/runs/51894933371) completed and uploaded SARIF results; the maintainer reported zero open alerts on dev after reviewing the alert view. Both runs evaluated commit `85ab8e301153487ca041283c1b2d18a61eac04f6`. No full compatibility matrix was repeated for this test/documentation change. On 2026-12-26, the maintainer reported zero open CodeQL alerts after filtering to the analyzed dev branch. This is maintainer-confirmed evidence, not an independent API verification; the connector cannot read the alert list. The result applies to the analyzed revision and is not a guarantee of absence of vulnerabilities. Secret Protection and Push protection were shown enabled in the maintainer screenshot; private-reporting and malware/dependency settings require final confirmation. Dependabot version update run 51892495721 was blocked by its 3-day release-age rule for Vite 8.4.6; do not bypass the cooldown or change validated dependencies merely to clear the job. No release or credential use.

## Recognition milestone

The maintainer received the OpenSSF Best Practices Passing award notification on 2026-12-26 for [project 18723](https://www.bestpractices.dev/en/projects/18723). The linked official badge reflects the live program status. Passing is based on the project's reported practices, not an independent security audit, product certification or production-readiness guarantee. Baseline, Scorecard and higher levels remain separate goals.

## Phase 01.2 — Consolidation candidate (2026-12-26)

Maintainer confirmation covers repository administrative review, including private vulnerability reporting, dependency and secret protections, MFA and integrations. Screenshots confirmed external contributor workflow approval, read-only default token permissions and prohibition on Actions creating/approving PRs. The maintainer subsequently confirmed the remaining settings, including full-SHA policy. These settings are maintainer-confirmed unless separately exposed by the API. Protect main and Protect dev are independently verified. No independent verification of private alerts or account settings is claimed.

Prepared: SHA-pinned checkout v7.0.1, strict docs allowlist, PR integration evidence and author DCO helpers with tests, separate trusted-base workflows, point-in-time Scorecard workflow, scheduled Dependabot version proposals targeting dev, 24-control OSPS worksheet, and Phase 02 specification. Initial CI and Scorecard results are recorded below; remediation validation, protected-branch check activation and Baseline submission remain pending. No resolver or executor is implemented.

Phase 01.2 validation (2026-12-26): [CI run 51960220282](https://github.com/nexotiva/nexotarget/actions/runs/51960220282), attempt 2, passed all six OS/Node combinations at `875630ccb1149aed994f0b6cd11e05659579f91c`. Primary logs report 80 product tests and 10 policy tests passed, schema/lockfile consistency and no known dependency vulnerabilities. The initial macOS/24 job was cancelled before steps ran; the rerun succeeded. [CodeQL run 51960220280](https://github.com/nexotiva/nexotarget/actions/runs/51960220280) completed and uploaded SARIF at the same revision; the maintainer screenshot then showed one open medium finding on dev, #1, File data in outbound network request, scripts/pr-policy.mjs:135. This is not evidence of actual secret exfiltration. [Scorecard run 51960220453](https://github.com/nexotiva/nexotarget/actions/runs/51960220453) scored the preceding main revision 6.4/10.

Remediation candidate: remove filesystem event reads; accept only the three event scalars (PR number, base SHA, head SHA) via workflow env, validate their format and repository/event, verify the current PR against the snapshot, restrict outbound GETs to explicit GitHub API paths with a fixed HTTPS repository origin and no redirects, and reject a changed DCO base. Four new regression cases cover input validation, stale PRs, API path restrictions and DCO base changes. No rule suppression or dismissal. Run routine CI and CodeQL on this revision; the preceding full matrix remains evidence for unchanged product/runtime/dependency inputs. Do not claim this finding is closed until the new alert view confirms remediation.

Remediation validation (2026-12-26): [CI 51966253756](https://github.com/nexotiva/nexotarget/actions/runs/51966253756) succeeded at `954f9edb870ce6734dc57999602e13fad065a51a` on Ubuntu/Node 24. The log confirms 80 product tests, 14 policy tests, frozen dependency install, schema consistency and no known dependency vulnerabilities. [CodeQL 51966253647](https://github.com/nexotiva/nexotarget/actions/runs/51966253647) succeeded and uploaded SARIF for that exact revision. The earlier six-platform matrix remains evidence for the unchanged product and dependency tree. The connector cannot access the private alert list; the maintainer subsequently confirmed 0 open and 1 closed on dev. No additional badge or release is claimed.

On 2026-12-26, after remediation CI 51966253756 and CodeQL 51966253647 at `954f9edb870ce6734dc57999602e13fad065a51a`, the maintainer confirmed the dev alert view showed 0 open and 1 closed alert. Closure is maintainer-confirmed, not independently inspected through the connector; no alert dismissal was performed by the automation. The product/dependency/runtime inputs remain unchanged from the successful six-job matrix. Only allowlisted documentation changed after the remediation validation. Live PR check and required-rule enforcement remain separate acceptance steps.

## Integration policy bootstrap

Bootstrap PR [#6](https://github.com/nexotiva/nexotarget/pull/6) merged the validated Phase 01.2 candidate into main at `36851f2f0fdb6e2601ca91a7838da69ed72ed03c`. This documentation-only follow-up synchronizes dev with that merge and exercises the trusted-base integration-gate without repeating product CI. The live result and required-check ruleset activation must be verified separately.


## OpenSSF Baseline Level 1 — 2026-12-26

- [x] Confirmed the form criteria version v2026.08.28 and documented all 24 controls.
- [x] Audited public repository/ruleset/workflow evidence and recorded maintainer-confirmed private settings separately.
- [ ] Submit the authenticated form, verify the Baseline Level 1 badge, and confirm the Passing badge remains valid.
- [ ] Complete the live integration-gate acceptance on the documentation PR before final Phase 01.2 closure.
\n\n- [x] Submit and verify OpenSSF Baseline Level 1 (criteria v2026.08.28); official badge public at https://www.bestpractices.dev/en/projects/18723/baseline-1.\n

## Final Phase 01.2 closure — 2026-12-26

PR #8 merged into main at `62b81ddfd9a5d95f07fa147eff646e2bf6de418e` after the required `integration-gate` succeeded on `6ab7b8a7ab6d34bb5096149b1aa57eda32795f22`. The OpenSSF Baseline Level 1 badge is public and Passing remains valid. Remaining items are non-blocking governance follow-ups: reconcile private founder documents outside the repository and obtain explicit maintainer approval of the Phase 02 specification. No Phase 02 implementation was started.
