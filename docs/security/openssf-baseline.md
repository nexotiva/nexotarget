# OSPS Baseline Level 1 — evidence worksheet

Source: [OSPS Baseline 2026.08.28, Level 1](https://baseline.openssf.org/versions/2026-08-28.html#level-1). 24 controls, using their official identifiers. This is a candidate assessment dated 2026-12-26, not a submitted form or badge. Evidence must be on main before submission. Confirm the assessment form's actual criteria version; do not automatically transpose answers between versions. "Confirmed" means repository/API evidence or a specifically stated maintainer confirmation, not an independent audit. Release-conditioned criteria remain inapplicable only while there are no releases and if the form permits N/A.

| ID | Candidate status | Project evidence / justification |
|---|---|---|
| OSPS-AC-01.01 | Maintainer-confirmed | The maintainer confirmed MFA and organization security settings; [organization security](https://github.com/organizations/nexotiva/settings/security). No independent private-account access. |
| OSPS-AC-02.01 | Verify | Sole maintainer confirmed; [organization member privileges](https://github.com/organizations/nexotiva/settings/member_privileges) must show manual assignment or minimum default privilege. A single member alone does not prove the control. |
| OSPS-AC-03.01 | Evidenced | [Protect main](https://github.com/nexotiva/nexotarget/rules/30539007) requires PRs with no bypass actors. |
| OSPS-AC-03.02 | Evidenced | Same ruleset prohibits primary-branch deletion; [Protect dev](https://github.com/nexotiva/nexotarget/rules/30561670) also protects dev. |
| OSPS-BR-01.01 | Candidate | [CI policy](../architecture/ci.md), [CI workflow](../../.github/workflows/ci.yml), [PR policy helper](../../scripts/pr-policy.mjs): fixed commands, validated SHA/PR inputs, no interpolation of arbitrary PR metadata into shell. Verify final workflow evidence. |
| OSPS-BR-01.03 | Candidate | [CI](../../.github/workflows/ci.yml) uses read-only permissions and no persisted credentials; [integration workflow](../../.github/workflows/pr-policy.yml) runs trusted base code only. External contributor execution requires approval per screenshot; review all secrets/environments and actual runs. |
| OSPS-BR-03.01 | Evidenced | Official repository, issue tracker, website and security channels in [README](../../README.md) and [SECURITY](../../SECURITY.md) use HTTPS. |
| OSPS-BR-03.02 | Evidenced | Public source via authenticated HTTPS GitHub channels; [release policy](../release-policy.md). No distributed package or release yet. |
| OSPS-BR-07.01 | Maintainer-confirmed | [.gitignore](../../.gitignore) excludes environment files and logs; secret scanning/push protection confirmed, [security policy](../../SECURITY.md). |
| OSPS-DO-01.01 | Not yet applicable | [No releases](https://github.com/nexotiva/nexotarget/releases); [quickstart](../getting-started/quickstart.md) covers current advisory functionality; reevaluate for first release. |
| OSPS-DO-02.01 | Not yet applicable | No releases; [CONTRIBUTING](../../CONTRIBUTING.md) already explains issue reporting. |
| OSPS-GV-02.01 | Evidenced | [Public issues](https://github.com/nexotiva/nexotarget/issues) and PRs enable discussion and suggestions. |
| OSPS-GV-03.01 | Evidenced | [CONTRIBUTING](../../CONTRIBUTING.md) outlines contribution process. |
| OSPS-LE-02.01 | Evidenced | [Apache-2.0](../../LICENSE) is an OSI-approved license. |
| OSPS-LE-02.02 | Not yet applicable | No released software assets; [release policy](../release-policy.md) requires appropriate licensing. Confirm applicability in form. |
| OSPS-LE-03.01 | Evidenced | [LICENSE](../../LICENSE) at repository root. |
| OSPS-LE-03.02 | Not yet applicable | No release assets; include license and notices in each distributed artifact before release. |
| OSPS-QA-01.01 | Evidenced | [Public source](https://github.com/nexotiva/nexotarget) at stable URL. |
| OSPS-QA-01.02 | Evidenced | [Public history](https://github.com/nexotiva/nexotarget/commits/main/); protected main preserves history with merge commits. |
| OSPS-QA-02.01 | Evidenced | [Workspace manifest](../../package.json), per-package manifests and [lockfile](../../pnpm-lock.yaml). |
| OSPS-QA-04.01 | Not yet applicable | Single authoritative repository, multiple workspace packages; document additional codebases if introduced. |
| OSPS-QA-05.01 | Evidenced | Reviewed tracked tree contains source/configuration/generated JSON schemas but no generated executable files; [.gitignore](../../.gitignore) excludes dist. |
| OSPS-QA-05.02 | Evidenced | Reviewed tracked tree contains no unreviewable binary artifacts. |
| OSPS-VM-02.01 | Evidenced | [SECURITY](../../SECURITY.md) links to private reporting and maintainer contact. |

Do not submit blindly. Check all candidate and verify rows, private settings and N/A semantics; no progress percentage or additional badge is asserted. The Passing award is separate. Required status checks and DCO are important project goals but are Level 2 controls in this version, not prerequisites invented for Level 1. Before distribution, revisit all release-conditioned controls and include license and NOTICE in artifacts.
