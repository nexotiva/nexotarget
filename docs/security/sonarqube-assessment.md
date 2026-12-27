# SonarQube OSS assessment

SonarQube for OSS enrollment confirmed by the maintainer on 2026-12-27: free public-project plan, US region, organization nexotiva, project nexotiva_nexotarget, GitHub App scoped to this repository only. Automatic analysis disabled; repository SONAR_TOKEN updated, previous token revoked, new token expires 2027-01-25. Administrative report is maintainer-supplied, not independently authenticated in this session. Old Free organization and its scan history were removed during the authorized migration; the 30 reported findings are historical and not current OSS scan results.

## Historical Free-plan snapshot (maintainer-provided administrative report)

Before recreation: 30 open/confirmed issues, Quality Gate not computed, security C (11), reliability D (10), maintainability A (10), reported hotspots reviewed 100%, coverage 0%, duplication 0%. Counts by category can overlap. These are not independently verified vulnerabilities or current OSS metrics. The history was not restored.

| Historical rule / reported severity | Location in prior report | Candidate treatment |
| --- | --- | --- |
| Untrusted fork code execution / security high | .github/workflows/dco.yml:19; pr-policy.yml:20 | Preserve trusted base SHA checkout, read-only permissions, no PR-head execution/artifacts. Review exact new scanner finding and trust boundary, not a blanket dismissal. |
| Client-side request forgery / security high; API traversal / security medium | scripts/pr-policy.mjs:165 | Existing fixed GitHub origin, allowlisted read endpoints, validated event identifiers and redirects disabled. Retain and review fresh taint path; do not weaken the gate. |
| Sort comparator / reliability high | examples/phase03-executor.mjs:17; CLI claude-hook.ts:10 and config.ts:11 (two each); SDK resolvers.ts:41 (two) | Replace sort/join key matching with direct exact enumerable membership; add shared regressions for combined and inherited keys and ordinary reordered inputs. |
| Unsafe throw / reliability high | packages/sdk/src/native-ports.ts:41 | Review cleanup exception precedence and commit uncertainty with targeted tests before changing behavior; do not swallow cleanup failures. |
| Potential hard-coded passwords / security medium | tests/action-cases.mjs:129; protected-run-cases.mjs:37 twice and :177; resolver-cases.mjs:13 | Inspect the synthetic disposable fixtures; never replace test data with real credentials or claim remediation by hiding it. |
| Regex runtime / reliability medium | scripts/pr-policy.mjs:45 | Replace paragraph delimiter with line-oriented final trailer parsing; require actual body, retain matching author and trailer checks. Regression includes CRLF, long whitespace and bodyless input. |
| Number.NaN / reliability medium and maintainability low | tests/contract-cases.mjs:31 | Use Number.NaN; preserve rejection assertion. |
| PATH trust / security low | scripts/coverage.mjs:20; tests/coverage-runner.mjs:36 | Review trusted CI tool resolution and local environment assumptions, without hardcoding nonportable paths or weakening executable trust. |
| No tests / maintainability blocker | Nine Vitest entry files (action, claude-hook, cli, contracts, core, dx, protected-run, resolvers, security) | Keep the actual shared registrations. Classify test files correctly; review analyzer recognition after CI-based scan. No fake tests or removed suites. |

## Current configuration

The separate SonarQube analysis job in the existing CI depends on successful validation and consumes the same digest-verified source LCOV artifact as Codecov. It runs only for trusted upstream dev coverage pushes or coverage-enabled manual dispatch on main/dev of the public repository. Pin official SonarSource scan action v9.0.0 to df8fcbf68e4d0aa897a60b23717c13dec6bfe079 and scanner CLI 8.5.0.16571, preserving signature verification. Use SONAR_REGION=us; pass the token only to the scanner step. Full Git history; frozen dependency install without lifecycle scripts for TypeScript resolution, no duplicate build/test. Analyze the repository source tree including workflows, scripts and examples, classify tests/** as test code without excluding them from analysis, and import coverage/lcov.info. No rule suppression, custom exclusions, gate relaxation or credentials in logs. Wait for Sonar way Quality Gate, record failures separately from the mandatory local gate during onboarding. Do not confuse successful job conclusion with passing scanner/quality gate. No secret-bearing scan for external PRs or forks; OSS branch/PR entitlement is broader than the currently configured trusted branch workflow. First analysis may require a main baseline; if so integrate only after mandatory local checks and maintainer authorization, then dispatch coverage once on main. No external badge until verified results.

## Acceptance

- Review the actual scan log and branch/revision, coverage import, analysis scope and Quality Gate separately.
- Record new issue keys, locations and severity. Add meaningful regressions for fixes to behavior. Keep all current protections and tests.
- Historical findings and scanner detection do not establish a current rating or prove that a specific issue is resolved. Do not suppress issues, narrow scope to improve metrics, or invent evidence.
- Native coverage measures all tracked package TypeScript modules; SonarQube analyzes additional scripts and examples, so percentages need not match Codecov or native Node. Neither proves Silver statement coverage.
- Pending: actual CI, CodeQL, SonarQube results, maintainer alert review and smoke, validated integration, first main baseline and verified public badges. No release.
