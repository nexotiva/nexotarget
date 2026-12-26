# Phase 01 — completion checklist (candidate)

Scope: foundation and recognition, not a production release. Passing awarded, official link in README. Phase 01 technical foundation passed six platform/runtime jobs and Phase 01.1 passed 80 shared tests (see status for exact revisions). Both branch rulesets independently verified. Maintainer confirmed administrative review; screenshots showed external contributor approval and read-only workflow defaults. Private settings/alerts remain maintainer-confirmed, not independent API verification.

- [x] Record Passing, license, policy, branch protections, reproducible foundation.
- [x] Prepare documented integration and DCO policy, Baseline worksheet and Phase 02 specification.
- [x] Confirm initial candidate CI six-job matrix including policy tests and audit.
- [x] Validate remediation regression tests and fresh CodeQL execution on dev.
- [x] Maintainer confirmed 0 open and 1 closed CodeQL alert on dev; connector cannot independently inspect the closure reason.
- [x] Record point-in-time Scorecard result (6.4/10 on preceding main); no mandatory numerical threshold.
- [x] Merge verified candidate through dev-to-main PR #6.
- [ ] Observe live integration-gate on this documentation-only PR. Add required check to Protect main using GitHub Actions source; verify ruleset. Keep normal direct dev pushes; DCO is PR verification and direct commits are a personal policy.
- [ ] Confirm Baseline AC-02.01 and remaining worksheet evidence; submit in the authenticated project form if permitted. Additional badge award is not required to start Phase 02.
- [ ] Reconcile private founder documents v0.2 outside the public repository; do not expose them.
- [ ] Maintainer approval of [Phase 02 specification](phase-02-specification.md).

Do not close Phase 01 until technical validation and critical risks are addressed. Do not claim independent audit, production readiness or released artifacts. Unresolved high/critical findings require treatment; findings and unverified settings remain explicitly tracked.

Phase 01.2 validation (2026-12-26): [CI run 51960220282](https://github.com/nexotiva/nexotarget/actions/runs/51960220282), attempt 2, passed all six OS/Node combinations at `875630ccb1149aed994f0b6cd11e05659579f91c`. Primary logs report 80 product tests and 10 policy tests passed, schema/lockfile consistency and no known dependency vulnerabilities. The initial macOS/24 job was cancelled before steps ran; the rerun succeeded. [CodeQL run 51960220280](https://github.com/nexotiva/nexotarget/actions/runs/51960220280) completed and uploaded SARIF at the same revision; the maintainer screenshot then showed one open medium finding on dev, #1, File data in outbound network request, scripts/pr-policy.mjs:135. This is not evidence of actual secret exfiltration. [Scorecard run 51960220453](https://github.com/nexotiva/nexotarget/actions/runs/51960220453) scored the preceding main revision 6.4/10.

Remediation candidate: remove filesystem event reads; accept only the three event scalars (PR number, base SHA, head SHA) via workflow env, validate their format and repository/event, verify the current PR against the snapshot, restrict outbound GETs to explicit GitHub API paths with a fixed HTTPS repository origin and no redirects, and reject a changed DCO base. Four new regression cases cover input validation, stale PRs, API path restrictions and DCO base changes. No rule suppression or dismissal. Run routine CI and CodeQL on this revision; the preceding full matrix remains evidence for unchanged product/runtime/dependency inputs. Do not claim this finding is closed until the new alert view confirms remediation.

Remediation validation (2026-12-26): [CI 51966253756](https://github.com/nexotiva/nexotarget/actions/runs/51966253756) succeeded at `954f9edb870ce6734dc57999602e13fad065a51a` on Ubuntu/Node 24. The log confirms 80 product tests, 14 policy tests, frozen dependency install, schema consistency and no known dependency vulnerabilities. [CodeQL 51966253647](https://github.com/nexotiva/nexotarget/actions/runs/51966253647) succeeded and uploaded SARIF for that exact revision. The earlier six-platform matrix remains evidence for the unchanged product and dependency tree. The connector cannot access the private alert list; the maintainer subsequently confirmed 0 open and 1 closed on dev. No additional badge or release is claimed.

On 2026-12-26, after remediation CI 51966253756 and CodeQL 51966253647 at `954f9edb870ce6734dc57999602e13fad065a51a`, the maintainer confirmed the dev alert view showed 0 open and 1 closed alert. Closure is maintainer-confirmed, not independently inspected through the connector; no alert dismissal was performed by the automation. The product/dependency/runtime inputs remain unchanged from the successful six-job matrix. Only allowlisted documentation changed after the remediation validation. Live PR check and required-rule enforcement remain separate acceptance steps.

Bootstrap PR [#6](https://github.com/nexotiva/nexotarget/pull/6) merged the validated Phase 01.2 candidate into main at `36851f2f0fdb6e2601ca91a7838da69ed72ed03c`. This documentation-only follow-up synchronizes dev with that merge and exercises the trusted-base integration-gate without repeating product CI. The live result and required-check ruleset activation must be verified separately.


## Baseline Level 1 checkpoint

The repository now contains a complete v2026.08.28 worksheet for all 24 controls. Public evidence is independently verified; private organization settings and alert state are labeled maintainer-confirmed. Remaining acceptance steps are authenticated form submission, public Baseline badge verification, and live integration-gate observation. Do not close Phase 01.2 or start Phase 02 until those checks are recorded.
\n\n- [x] Submit and verify official OpenSSF Baseline Level 1 badge (v2026.08.28; 24/24 controls).\n- [ ] Observe the final integration-gate on this documentation PR and merge to main.\n

## Final closure record — 2026-12-26

PR #8 merged the documentation-only Baseline update into main at `62b81ddfd9a5d95f07fa147eff646e2bf6de418e`. The required `integration-gate` completed successfully on the exact dev head `6ab7b8a7ab6d34bb5096149b1aa57eda32795f22`; no redundant product matrix was run. Baseline Level 1 is awarded and publicly verified. Phase 01.2 is technically complete; private founder-document reconciliation and explicit Phase 02 specification approval remain governance follow-ups. Do not begin Phase 02 implementation in this change.
