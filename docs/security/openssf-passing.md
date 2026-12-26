# OpenSSF Best Practices Passing — evidence worksheet

Project [18723](https://www.bestpractices.dev/en/projects/18723). Source: [official Passing criteria with details](https://www.bestpractices.dev/en/criteria/0?details=true&rationale=true). This is the historical preparation worksheet, not a transcription of the submitted answers, a score, or certification. The maintainer subsequently received the Passing award notification on 2026-12-26; consult the official project page for the actual assessment and live status. The candidate statuses below are preserved as preparation history and do not override the official entry. Candidate means the maintainer must verify evidence on main before selecting it. 'Verify' and 'Maintainer confirm' are unresolved; use Unknown/Unmet where evidence is absent. Never assert human knowledge or a release that has not occurred. Relative links in this worksheet target the repo root. The evidence file URLs in the questionnaire must point to main, not dev. The current project is pre-alpha; reassess at each major release.

## Basics

| Criterion | Suggested status | Evidence | Rationale / outstanding action |
|---|---|---|---|
| `description_good` | Candidate Met | [README.md](../../README.md) | Project purpose and limits. |
| `interact` | Candidate Met | [README.md](../../README.md) | Source, issues, contributing and security links. |
| `contribution` | Candidate Met | [CONTRIBUTING.md](../../CONTRIBUTING.md) | Contribution flow. |
| `contribution_requirements` | Candidate Met | [CONTRIBUTING.md](../../CONTRIBUTING.md) | Tests, docs, English, sign-off policy. |
| `floss_license` | Candidate Met | [LICENSE](../../LICENSE) | Public Apache-2.0 source. |
| `floss_license_osi` | Candidate Met | [LICENSE](../../LICENSE) | OSI-approved Apache-2.0. |
| `license_location` | Candidate Met | [LICENSE](../../LICENSE) | Root license. |
| `documentation_basics` | Candidate Met | [docs/getting-started/quickstart.md](../../docs/getting-started/quickstart.md) | Install, start, use, safe use; synthetic demo exercised successfully by the security suite. |
| `documentation_interface` | Candidate Met | [docs/architecture/api.md](../../docs/architecture/api.md) | Provisional library input/output. |
| `sites_https` | Candidate Met | [README.md](../../README.md) | GitHub HTTPS homepage and repository. |
| `discussion` | Candidate Met | [Public evidence](https://github.com/nexotiva/nexotarget/issues) | Public issues and PRs. |
| `english` | Candidate Met | [CONTRIBUTING.md](../../CONTRIBUTING.md) | English docs and contributions. |
| `maintained` | Candidate Met | [Public evidence](https://github.com/nexotiva/nexotarget/commits/main) | Active development. |

## Change control

| Criterion | Suggested status | Evidence | Rationale / outstanding action |
|---|---|---|---|
| `repo_public` | Candidate Met | [Public evidence](https://github.com/nexotiva/nexotarget) | Public Git. |
| `repo_track` | Candidate Met | [Public evidence](https://github.com/nexotiva/nexotarget/commits/main) | Commit authors, dates and diffs. |
| `repo_interim` | Candidate Met | [Public evidence](https://github.com/nexotiva/nexotarget/tree/dev) | Interim development public. |
| `repo_distributed` | Candidate Met | [Public evidence](https://github.com/nexotiva/nexotarget) | Git. |
| `version_unique` | Maintainer review | [docs/release-policy.md](../../docs/release-policy.md) | Commit IDs; no user release yet. Do not assert release history. |
| `version_semver` | Pending actual release | [docs/release-policy.md](../../docs/release-policy.md) | SemVer planned. |
| `version_tags` | Pending actual release | [docs/release-policy.md](../../docs/release-policy.md) | Tag policy; no tag claimed. |
| `release_notes` | Pending actual release | [CHANGELOG.md](../../CHANGELOG.md) | Human-readable unreleased notes; no user release. Do not claim N/A solely for pre-alpha. |
| `release_notes_vulns` | Candidate N/A | [CHANGELOG.md](../../CHANGELOG.md) | No release notes or known project-runtime CVE fixes to list; reassess per release. |

## Reporting

| Criterion | Suggested status | Evidence | Rationale / outstanding action |
|---|---|---|---|
| `report_process` | Candidate Met | [CONTRIBUTING.md](../../CONTRIBUTING.md) | Public non-security issue process. |
| `report_tracker` | Candidate Met | [Public evidence](https://github.com/nexotiva/nexotarget/issues) | Issue tracker. |
| `report_responses` | Maintainer confirm | [Public evidence](https://github.com/nexotiva/nexotarget/issues?q=is%3Aissue) | Review actual bug reports in applicable 2–12 month interval; new project. |
| `enhancement_responses` | Maintainer confirm | [Public evidence](https://github.com/nexotiva/nexotarget/issues?q=is%3Aissue) | Review legitimate enhancement requests in applicable interval; no fabricated history. |
| `report_archive` | Candidate Met | [Public evidence](https://github.com/nexotiva/nexotarget/issues?q=is%3Aissue) | Searchable public archive. |
| `vulnerability_report_process` | Candidate Met | [SECURITY.md](../../SECURITY.md) | Reporting and handling policy. |
| `vulnerability_report_private` | Maintainer confirm | [SECURITY.md](../../SECURITY.md) | Confirm private reporting is enabled and link works. |
| `vulnerability_report_response` | Maintainer confirm | [SECURITY.md](../../SECURITY.md) | N/A only if no reports received in last six months; otherwise check actual response times. |

## Quality

| Criterion | Suggested status | Evidence | Rationale / outstanding action |
|---|---|---|---|
| `build` | Candidate Met | [Public evidence](https://github.com/nexotiva/nexotarget/actions/runs/51892118343) | Frozen build succeeded. |
| `build_common_tools` | Candidate Met | [package.json](../../package.json) | pnpm and TypeScript. |
| `build_floss_tools` | Candidate Met | [package.json](../../package.json) | FLOSS build tools. |
| `test` | Candidate Met | [README.md](../../README.md) | Public automated tests and invocation. |
| `test_invocation` | Candidate Met | [package.json](../../package.json) | pnpm test/check. |
| `test_most` | Candidate Met | [docs/architecture/ci.md](../../docs/architecture/ci.md) | [CI evidence](https://github.com/nexotiva/nexotarget/actions/runs/51894933313): 100% lines/functions and 93.94% branches in three compiled index modules; review scope for criterion. |
| `test_continuous_integration` | Candidate Met | [.github/workflows/ci.yml](../../.github/workflows/ci.yml) | CI on dev. |
| `test_policy` | Candidate Met | [CONTRIBUTING.md](../../CONTRIBUTING.md) | Tests for major features/regressions. |
| `tests_are_added` | Candidate Met | [Public evidence](https://github.com/nexotiva/nexotarget/tree/main/tests) | Core and contract tests in original foundation; new tests require validation. |
| `tests_documented_added` | Candidate Met | [CONTRIBUTING.md](../../CONTRIBUTING.md) | Test requirement in contribution guide. |
| `warnings` | Candidate Met | [tsconfig.base.json](../../tsconfig.base.json) | Strict TypeScript. |
| `warnings_fixed` | Candidate Met | [Public evidence](https://github.com/nexotiva/nexotarget/actions/runs/51892118343) | Initial strict compilation succeeded. |
| `warnings_strict` | Candidate Met | [tsconfig.base.json](../../tsconfig.base.json) | Strict, unchecked index, exact optional properties. |

## Security

| Criterion | Suggested status | Evidence | Rationale / outstanding action |
|---|---|---|---|
| `know_secure_design` | Maintainer confirm | [docs/security/secure-development.md](../../docs/security/secure-development.md) | Primary developer must personally understand principles. |
| `know_common_errors` | Maintainer confirm | [docs/security/secure-development.md](../../docs/security/secure-development.md) | Primary developer must personally know mitigations. |
| `crypto_published` | Candidate N/A | [docs/security/trust-boundaries.md](../../docs/security/trust-boundaries.md) | Current evaluator compares synthetic strings; no implemented cryptographic mechanism, key exchange, password store or key/nonce generation. Reassess before adapters/executor. |
| `crypto_call` | Candidate N/A | [docs/security/trust-boundaries.md](../../docs/security/trust-boundaries.md) | Current evaluator compares synthetic strings; no implemented cryptographic mechanism, key exchange, password store or key/nonce generation. Reassess before adapters/executor. |
| `crypto_floss` | Candidate N/A | [docs/security/trust-boundaries.md](../../docs/security/trust-boundaries.md) | Current evaluator compares synthetic strings; no implemented cryptographic mechanism, key exchange, password store or key/nonce generation. Reassess before adapters/executor. |
| `crypto_keylength` | Candidate N/A | [docs/security/trust-boundaries.md](../../docs/security/trust-boundaries.md) | Current evaluator compares synthetic strings; no implemented cryptographic mechanism, key exchange, password store or key/nonce generation. Reassess before adapters/executor. |
| `crypto_working` | Candidate N/A | [docs/security/trust-boundaries.md](../../docs/security/trust-boundaries.md) | Current evaluator compares synthetic strings; no implemented cryptographic mechanism, key exchange, password store or key/nonce generation. Reassess before adapters/executor. |
| `crypto_weaknesses` | Candidate N/A | [docs/security/trust-boundaries.md](../../docs/security/trust-boundaries.md) | Current evaluator compares synthetic strings; no implemented cryptographic mechanism, key exchange, password store or key/nonce generation. Reassess before adapters/executor. |
| `crypto_pfs` | Candidate N/A | [docs/security/trust-boundaries.md](../../docs/security/trust-boundaries.md) | Current evaluator compares synthetic strings; no implemented cryptographic mechanism, key exchange, password store or key/nonce generation. Reassess before adapters/executor. |
| `crypto_password_storage` | Candidate N/A | [docs/security/trust-boundaries.md](../../docs/security/trust-boundaries.md) | Current evaluator compares synthetic strings; no implemented cryptographic mechanism, key exchange, password store or key/nonce generation. Reassess before adapters/executor. |
| `crypto_random` | Candidate N/A | [docs/security/trust-boundaries.md](../../docs/security/trust-boundaries.md) | Current evaluator compares synthetic strings; no implemented cryptographic mechanism, key exchange, password store or key/nonce generation. Reassess before adapters/executor. |
| `delivery_mitm` | Candidate Met | [Public evidence](https://github.com/nexotiva/nexotarget) | HTTPS source retrieval. |
| `delivery_unsigned` | Candidate Met | [docs/release-policy.md](../../docs/release-policy.md) | No HTTP hash retrieval mechanism; validate actual release process. |
| `vulnerabilities_fixed_60_days` | Maintainer confirm | [SECURITY.md](../../SECURITY.md) | Review public project vulnerabilities and dates; dependency audit alone insufficient. |
| `vulnerabilities_critical_fixed` | Maintainer confirm | [SECURITY.md](../../SECURITY.md) | Review actual known critical reports and remediation; no history fabricated. |
| `no_leaked_credentials` | Maintainer confirm | [Public evidence](https://github.com/nexotiva/nexotarget/security) | Protection enabled per screenshot; verify actual secret alerts/history. |

## Analysis

| Criterion | Suggested status | Evidence | Rationale / outstanding action |
|---|---|---|---|
| `static_analysis` | Candidate Met | [.github/workflows/codeql.yml](../../.github/workflows/codeql.yml) | [CodeQL run](https://github.com/nexotiva/nexotarget/actions/runs/51894933371) completed and uploaded results; maintainer reported zero open alerts on dev; no remediation claim. |
| `static_analysis_common_vulnerabilities` | Candidate Met | [.github/workflows/codeql.yml](../../.github/workflows/codeql.yml) | security-extended queries executed in [CodeQL](https://github.com/nexotiva/nexotarget/actions/runs/51894933371); maintainer reported zero open alerts on dev. |
| `static_analysis_fixed` | Maintainer-confirmed review | [SECURITY.md](../../SECURITY.md) | Maintainer reported zero open alerts on dev; assess any prior confirmed findings and applicable remediation history. |
| `static_analysis_often` | Unmet suggested | [.github/workflows/codeql.yml](../../.github/workflows/codeql.yml) | Relevant dev pushes, not all commits or daily; cost trade-off. |
| `dynamic_analysis` | Candidate Met | [tests/security-cases.mjs](../../tests/security-cases.mjs) | Input mutation and native coverage passed in [CI](https://github.com/nexotiva/nexotarget/actions/runs/51894933313); review exact official criterion. |
| `dynamic_analysis_unsafe` | Candidate N/A | [package.json](../../package.json) | Project source is TypeScript/JavaScript; reassess if memory-unsafe project code is added. |
| `dynamic_analysis_enable_assertions` | Candidate Met | [tests/security-cases.mjs](../../tests/security-cases.mjs) | Explicit assertions in varied-input cases passed. |
| `dynamic_analysis_fixed` | Verify tests | [SECURITY.md](../../SECURITY.md) | Triage actual findings; no unverified claim. |

## Maintainer confirmations required

Confirm 2FA, private report settings and actual report history, security knowledge (see secure-development.md), and current security alerts. Do not paste credentials, private reports or personal information. Use the questionnaire's exact criteria and details when answering. No public release is authorized by this worksheet. The dev CI and scan jobs completed. Maintainer reported zero open CodeQL alerts on dev; validate criterion wording and human attestations independently. The initial CI evidence relates to the original foundation only.

## Phase 01.1 execution evidence

Phase 01.1 [CI](https://github.com/nexotiva/nexotarget/actions/runs/51894933313) passed 80/80 shared tests on Ubuntu/Node 24, with frozen installation, schema consistency and no known vulnerabilities reported by the dependency audit. Native coverage of the three compiled workspace index modules was 100% lines, 100% functions and 93.94% branches. [CodeQL](https://github.com/nexotiva/nexotarget/actions/runs/51894933371) completed and uploaded SARIF results; the maintainer reported zero open alerts on dev after reviewing the alert view. Both runs evaluated commit `85ab8e301153487ca041283c1b2d18a61eac04f6`. No full compatibility matrix was repeated for this test/documentation change.

On 2026-12-26, the maintainer reported zero open CodeQL alerts after filtering to the analyzed dev branch. This is maintainer-confirmed evidence, not an independent API verification; the connector cannot read the alert list. The result applies to the analyzed revision and is not a guarantee of absence of vulnerabilities.

## Recognition outcome

The maintainer received the OpenSSF Best Practices Passing award notification on 2026-12-26 for [project 18723](https://www.bestpractices.dev/en/projects/18723). The linked official badge reflects the live program status. Passing is based on the project's reported practices, not an independent security audit, product certification or production-readiness guarantee. Baseline, Scorecard and higher levels remain separate goals.
