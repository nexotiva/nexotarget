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
- Address medium CodeQL finding #1 by replacing event-file input with validated scalar metadata and exact API endpoint allowlist; add regression tests. Remediation validation pending.

No released versions.
