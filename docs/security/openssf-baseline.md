# OSPS Baseline Level 1 — evidence worksheet

Assessment date: 2026-12-26. Criteria version: v2026.08.28 (confirmed on the OpenSSF form at https://www.bestpractices.dev/en/projects/18723/baseline-1). The authenticated Work session reported successful submission of all 24 Baseline Level 1 controls (v2026.08.28) and verification of the award on 2026-12-26. The maintainer's subsequent account screenshot confirms Passing, but does not show Baseline status. The follow-up reviewer could not retrieve project 18723's live Baseline page or SVG independently. The [official live Baseline badge](https://www.bestpractices.dev/projects/18723/baseline) is authoritative for current status; see [OpenSSF's embedding guide](https://openssf.org/blog/2026/02/25/getting-an-openssf-baseline-badge-with-the-best-practices-badge-system/). Do not represent a reported-practices badge as an independent security audit or a production-readiness guarantee.

Evidence labels: Verified = public repository or GitHub API; Maintainer-confirmed = authenticated/private setting reported by Lucas Pinheiro; N/A = conditional criterion not applicable and subject to the form permitting N/A.

| ID | Assessment | Evidence and justification |
|---|---|---|
| OSPS-AC-01.01 | Met — maintainer-confirmed | The maintainer confirmed MFA is required for organization access. Public project: https://github.com/nexotiva/nexotarget. Organization security settings were not readable through the connector. |
| OSPS-AC-02.01 | Met — verified/maintainer-confirmed | Organization default collaborator permission is Read, confirmed by the maintainer; repository is administered under https://github.com/nexotiva. Recheck if membership policy changes. |
| OSPS-AC-03.01 | Met — verified | Protect main is active, requires pull requests, has no bypass actors and current_user_can_bypass=never: https://github.com/nexotiva/nexotarget/rules/30539007. |
| OSPS-AC-03.02 | Met — verified | Protect main and Protect dev both contain deletion rules and are active: https://github.com/nexotiva/nexotarget/rules/30539007 and https://github.com/nexotiva/nexotarget/rules/30561670. |
| OSPS-BR-01.01 | Met — verified | CI validates matrix values and uses fixed SHA-pinned actions: https://github.com/nexotiva/nexotarget/blob/main/.github/workflows/ci.yml. The integration and DCO helpers validate PR/base/head identifiers and reject malformed or stale values: https://github.com/nexotiva/nexotarget/blob/main/scripts/pr-policy.mjs. |
| OSPS-BR-01.03 | Met — verified/maintainer-confirmed | pull_request_target is limited to pr-policy.yml and dco.yml; both checkout the trusted base SHA, use read-only permissions, disable persisted credentials, and do not execute PR-head code: https://github.com/nexotiva/nexotarget/blob/main/.github/workflows/pr-policy.yml and https://github.com/nexotiva/nexotarget/blob/main/.github/workflows/dco.yml. External-workflow approval behavior was confirmed by the maintainer. |
| OSPS-BR-03.01 | Met — verified | Official repository, issue tracker, security-reporting link and project website use HTTPS in README and SECURITY: https://github.com/nexotiva/nexotarget/blob/main/README.md and https://github.com/nexotiva/nexotarget/blob/main/SECURITY.md. |
| OSPS-BR-03.02 | N/A — verified | No package, release, tag or other public distribution channel exists; release policy prohibits publication until separately authorized: https://github.com/nexotiva/nexotarget/blob/main/docs/release-policy.md and https://github.com/nexotiva/nexotarget/releases. |
| OSPS-BR-07.01 | Met — verified/maintainer-confirmed | .gitignore excludes .env files, logs, build output and coverage; the maintainer confirmed Secret Scanning and Push Protection are enabled: https://github.com/nexotiva/nexotarget/blob/main/.gitignore. |
| OSPS-DO-01.01 | N/A — verified | The project has made no release; it is pre-alpha and the releases page is empty. Reassess before first release: https://github.com/nexotiva/nexotarget/releases. |
| OSPS-DO-02.01 | N/A — verified | The project has made no release. SECURITY and CONTRIBUTING document current reporting routes; this release-conditioned requirement is not applicable before distribution: https://github.com/nexotiva/nexotarget/blob/main/SECURITY.md. |
| OSPS-GV-02.01 | Met — verified | Public issues and pull requests provide searchable discussion of proposed changes and usage obstacles: https://github.com/nexotiva/nexotarget/issues. |
| OSPS-GV-03.01 | Met — verified | CONTRIBUTING explains supported branches, tests, DCO and pull requests: https://github.com/nexotiva/nexotarget/blob/main/CONTRIBUTING.md. |
| OSPS-LE-02.01 | Met — verified | Source code is licensed Apache-2.0: https://github.com/nexotiva/nexotarget/blob/main/LICENSE. |
| OSPS-LE-02.02 | N/A — verified | No released software assets exist; reassess every released asset before publication: https://github.com/nexotiva/nexotarget/blob/main/docs/release-policy.md. |
| OSPS-LE-03.01 | Met — verified | Source license is maintained at repository root in LICENSE: https://github.com/nexotiva/nexotarget/blob/main/LICENSE. |
| OSPS-LE-03.02 | N/A — verified | No release assets exist. Future artifacts must include the license and applicable notices before distribution. |
| OSPS-QA-01.01 | Met — verified | Source repository is public at a stable URL: https://github.com/nexotiva/nexotarget. |
| OSPS-QA-01.02 | Met — verified | GitHub exposes public history, authors and timestamps: https://github.com/nexotiva/nexotarget/commits/main. |
| OSPS-QA-02.01 | Met — verified | package.json, workspace manifests and pnpm-lock.yaml record direct language dependencies: https://github.com/nexotiva/nexotarget/tree/main. |
| OSPS-QA-04.01 | N/A — verified | NexoTarget currently has one authoritative source repository; reassess if another repository becomes part of the project. |
| OSPS-QA-05.01 | Met — verified | Tracked tree contains source, configuration and generated JSON schemas, but no generated executable artifacts; dist/build output is ignored: https://github.com/nexotiva/nexotarget/blob/main/.gitignore. |
| OSPS-QA-05.02 | Met — verified | Public tree review found no unreviewable binary artifacts: https://github.com/nexotiva/nexotarget/tree/main. |
| OSPS-VM-02.01 | Met — verified | SECURITY.md provides private vulnerability reporting and maintainer contact guidance: https://github.com/nexotiva/nexotarget/blob/main/SECURITY.md. |

## Administrative audit

Independently verified: public repository visibility; protected main and dev; active rulesets; no ruleset bypass actors; PR requirement and strict integration-gate status on main; SHA-pinned workflow actions; minimal workflow permissions; Dependabot workflow files; private-reporting link; no releases or packages.

Maintainer-confirmed (not independently readable through the connector): organization MFA, organization default Read permissions, Actions secrets presence/absence as recorded by Work; not independently verified, external workflow approval behavior, Secret Scanning and Push Protection, and zero open CodeQL alerts with one remediated alert.

Work-reported completion: all 24 answers were submitted and the award was verified by that session. Independent follow-up access to the live Baseline status was unavailable. Private organization settings remain labeled maintainer-confirmed. No secret values were accessed or disclosed.
