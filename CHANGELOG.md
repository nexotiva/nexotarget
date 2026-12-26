# Changelog

## Unreleased
- Initial deterministic advisory decision model.
- Strict request and context contracts, response codes and schema generation.
- Synthetic decision and contract test suites.
- Project governance, security boundaries and CI bootstrap.
- Adopt dev-to-main upstream workflow; bootstrap reproducible dependency lockfile.

- Reduce redundant CI triggers and use a single routine runner; retain milestone compatibility validation.
- Update Vitest to 5.1.2 to remove the vulnerable tinypool dependency; Linux bootstrap and final locked compatibility validation passed.

- Commit reviewed dependency lockfile and generated request/result JSON Schemas; enforce frozen installs and schema consistency.

- Validate the technical foundation: all six Node/OS CI jobs passed, with 74 tests, schema consistency and dependency audit confirmed on the primary runner.
- Add Phase 01.1 recognition preparation and record remaining administrative controls.

- Add quickstart, synthetic demonstration, complete interface/reason reference, release and security review policies.
- Add deterministic malformed-input, identity, expiry and fail-closed tests; reuse cases for native coverage without a new dependency.
- Configure SHA-pinned CodeQL advanced scanning for relevant dev changes.
- Record verified branch protection and initial OpenSSF Passing criteria evidence.

- Record Phase 01.1: 80 tests passed; measured module coverage and dependency audit verified; CodeQL SARIF uploaded; maintainer reported zero open alerts on dev.

- Record OpenSSF Best Practices Passing award notification (2026-12-26, project 18723) and add the official linked badge. No software release or product security certification is implied.

- Prepare read-only trusted-base integration and contribution DCO checks with deterministic unit tests, SHA-pinned checkout v7.0.1, tighter documentation-only filtering and broader CodeQL input coverage.
- Add point-in-time Scorecard assessment, OSPS Baseline worksheet, Phase 01 completion criteria and Phase 02 specification. Validation and administrative enforcement are pending.

- Record Phase 01.2 six-job CI success, 80 product and 10 policy tests, dependency audit, CodeQL upload and initial Scorecard 6.4/10 on preceding main.
- Address medium CodeQL finding #1 by replacing event-file input with validated scalar metadata and exact API endpoint allowlist; add regression tests. Remediation CI (94 tests) and CodeQL SARIF upload passed; alert closure confirmed by the maintainer.

No released versions.

Remediation validation (2026-12-26): [CI 51966253756](https://github.com/nexotiva/nexotarget/actions/runs/51966253756) succeeded at `954f9edb870ce6734dc57999602e13fad065a51a` on Ubuntu/Node 24. The log confirms 80 product tests, 14 policy tests, frozen dependency install, schema consistency and no known dependency vulnerabilities. [CodeQL 51966253647](https://github.com/nexotiva/nexotarget/actions/runs/51966253647) succeeded and uploaded SARIF for that exact revision. The earlier six-platform matrix remains evidence for the unchanged product and dependency tree. The connector cannot access the private alert list; the maintainer subsequently confirmed 0 open and 1 closed on dev. No additional badge or release is claimed.

On 2026-12-26, after remediation CI 51966253756 and CodeQL 51966253647 at `954f9edb870ce6734dc57999602e13fad065a51a`, the maintainer confirmed the dev alert view showed 0 open and 1 closed alert. Closure is maintainer-confirmed, not independently inspected through the connector; no alert dismissal was performed by the automation. The product/dependency/runtime inputs remain unchanged from the successful six-job matrix. Only allowlisted documentation changed after the remediation validation. Live PR check and required-rule enforcement remain separate acceptance steps.


- Update the OpenSSF Baseline Level 1 worksheet to criteria v2026.08.28 with individual evidence for all 24 controls; distinguish independently verified settings, maintainer confirmations and release-conditioned N/A items. Submission remains pending authenticated access.
\n\n- Submit and verify the official OpenSSF Baseline Level 1 badge for project 18723 (criteria v2026.08.28). Passing remains active; no release was created.\n