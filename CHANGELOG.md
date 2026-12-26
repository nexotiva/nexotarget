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

No released versions.
