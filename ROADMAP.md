# Roadmap

Development uses `dev`; integration into `main` requires a validated pull request and maintainer authorization. Recognition is evidence-driven, not a substitute for useful features or independent security review.

| Phase | Scope | Status |
| --- | --- | --- |
| 00 | Scope, trust boundaries, business rules | Approved |
| 01 / 01.1 / 01.2 | Foundation, reproducibility, governance, security recognition | Implemented |
| 02 | PostgreSQL/Neon evidence; Git context | Tested disposable scope accepted |
| 03 | Isolated typed executor, approval and replay ledger | Tested disposable scope accepted |
| 04 | CLI, Action, cooperative hook, protected handoff, docs and badges | Maintainer-accepted 2026-12-27; closure documentation integrates via PR #21 |
| 05 | External pilots, recognition, release preparation, supply-chain evidence, alpha | In progress: 05.1 assessment recorded, 05.2–05.4 first hardening batch passed on dev; [plan](docs/phase-05-plan.md); publication not authorized |
| 06 | Vercel, advisory MCP and agent integrations | Planned |
| 07 | Stable SDK candidate and community adapters | Planned |
| 08 | Stable interfaces and independent security review | Planned |

## Phase 04 exit

The maintainer authorized integration of the validated pre-alpha source via [PR #12](https://github.com/nexotiva/nexotarget/pull/12) using the mandatory GitHub gate. The Linux offline smoke and alert review are recorded and accepted as documented; no manual Windows smoke was performed. See [status](PROJECT_STATUS.md), [MVP acceptance](docs/phase-04-plan.md) and [validation record](docs/validation/evidence.md).

## Phase 05 — in progress

PR #12 merged under the mandatory GitHub integration check; the maintainer authorized Phase 05 implementation. Phase 04 acceptance is recorded; release-specific validation remains required. Stage 05.1 is in progress; the post-integration Scorecard assessment completed at 5.6/10. The review identifies an upstream false-positive pattern and genuine improvement priorities; see [assessment](docs/security/scorecard-assessment.md). No redundant Scorecard scan is required on the unchanged default branch. Phase 05.2–05.4 hardening includes license metadata and official lint, narrower CodeQL permissions, reproducible adversarial cases and a native coverage baseline; automated validation passed; exact result and remaining gaps are documented in the phase plan. The first hardening batch is integrated. The second integrated candidate ([PR #15](https://github.com/nexotiva/nexotarget/pull/15)) expands meaningful tests, introduces a complete tracked TypeScript source inventory for LCOV, and prevents Node automatic coverage-directory propagation into the privileged worker. Primary CI, CodeQL and all six compatibility jobs passed; the cancelled macOS/24 job passed on its isolated retry. Source-mapped coverage reports all 20 tracked modules. External coverage/quality services remain separate from validation and release. See the [detailed work plan](docs/phase-05-plan.md). Implementation sequence:

1. Verify the live recognition records, reassess Scorecard after integration, and add truthful CI/CodeQL indicators.
2. Evaluate REUSE, complete coverage measurement and open-source quality analysis within free limits. Do not duplicate existing validation jobs.
3. Review the current Silver and OSPS Baseline Level 2 requirements. Claims must reflect actual contributors, governance and adoption.
4. Prepare namespace/trademark clearance, immutable release, SBOM, signed provenance and appropriate SLSA evidence; a dynamic preflight badge must bind to real results and freshness.
5. Recruit external pilots and document practical feedback. Publish an alpha only after the separately authorized release gates pass.

Independent community growth, external security review and stable interfaces take time. No guarantee of score, recognition, adoption or production readiness. See [recognition](docs/security/recognition.md) and [release policy](docs/release-policy.md).

Codecov onboarding and the free plan are maintainer-confirmed. The [OIDC upload candidate](docs/security/quality-services.md) is activated on dev after PR #15 merged. The full matrix and isolated publisher passed in CI 52054220532, with Codecov returning a successful patch status for the exact dev commit. The maintainer confirmed 90.61% Codecov coverage on dev. PR #16 merged under the mandatory gate. [Main publication](https://github.com/nexotiva/nexotarget/actions/runs/52056894259) passed with Codecov patch success. The dynamic official badge is linked in README; the main service percentage remains unverified independently. SonarQube Cloud evaluation and statement-coverage evidence remain separate work.

SonarQube for OSS administrative migration is complete according to the maintainer. The targeted hardening passed all six local compatibility jobs and CodeQL. The first CI-based scan uploaded successfully but the Quality Gate failed; review the authenticated issue list, failed conditions and analyzer diagnostic before further remediation. Preserve the Sonar way gate and review the actual new issue inventory before claiming ratings or badges. [Assessment](docs/security/sonarqube-assessment.md).

Phase 05.3 coverage correction: authenticated audit isolated the failed Sonar way condition to New Code coverage (66.67%). Extend the verified native LCOV inventory to the two operational sources reported missing plus the report validator, without changing quality settings or repeating tests. Recheck analyzer integrity and establish the main baseline after validated integration. [Assessment](docs/security/sonarqube-assessment.md).

Phase 05.3 CI efficiency correction: isolate Ubuntu/24 coverage from the five optional-at-dispatch compatibility jobs. Preserve the required full compatibility gate for CI changes and applicable milestones. The previous 266-check result is valid for its revision; new workflow validation pending.

Phase 05.3 security correction: resolve the single reported S4036 in the coverage driver without altering the gate; include the driver in actual LCOV, add targeted driver/governance/reference regressions and require the 24-source inventory. Previous New Code coverage 96.0% and overall 86.5% are historical maintainer-audited results. [Third scan](https://github.com/nexotiva/nexotarget/actions/runs/52070299246/job/161003537204) passed Quality Gate; [CI](https://github.com/nexotiva/nexotarget/actions/runs/52070299246) passed 280 checks and 6/6 compatibility jobs. Review Codecov patch failure, analyzer integrity and latest dashboard metrics; establish main baseline after authorized integration.


## Quality gates

- [x] Revalidate Codecov Patch: [success on ca8c86f](https://app.codecov.io/gh/nexotiva/nexotarget/commit/ca8c86fb2513b7e85a28c7a15057141487ab7e7c); [283 tests and 6/6 jobs](https://github.com/nexotiva/nexotarget/actions/runs/52079246335) passed.
- [x] Preserve SonarQube Quality Gate and the fixed Git executable security remediation.
- [ ] Establish the trusted SonarQube baseline on main separately; do not change New Code settings to close the Patch issue.

Phase 05.3–05.4: validated ca8c86f preserves the security remediation and both quality-service approvals. Promotion authorized; reuse the validated technical tree through the mandatory integration gate. Next: establish main SonarQube baseline, verify badge and current dashboard metrics, review outstanding analyzer/alert/acceptance evidence, then continue the Phase 05 recognition and release-readiness plan. No release authorization.


## Fase 04 — fechamento de segurança

A investigação dos cinco alertas conhecidos foi registrada em [docs/security/phase-04-alert-audit.md](docs/security/phase-04-alert-audit.md). All five known alerts were individually dispositioned as false positives; the authenticated audit reported zero open alerts in the two branch filters. The maintainer accepted the Linux smoke and existing compatibility evidence on 2026-12-27. The next milestone is Phase 05.5 — verifiable release preparation, followed by 05.6 external Alpha only after separate authorization and applicable release gates. No manual Windows smoke is claimed; the analyzer diagnostic remains open.

## Phase 05.5–05.6 candidate status

The verifiable-release dry run is complete for the proposed `v0.1.0-alpha.1`: package tarballs, clean-install smoke, SBOM and integrity hashes passed locally. Release workflow and public-alpha documentation are prepared, but publication, immutable tag, GitHub Release and external announcement remain pending explicit maintainer authorization. The candidate is `GO COM RESSALVAS` for independent review, not a production-readiness declaration.

## Final Alpha validation correction

The release candidate now has explicit Windows command-shim and operator-environment isolation regressions. The release workflow runs one real tarball install on each of the six existing Linux/macOS/Windows × Node 24/26 jobs when manually invoked; the ordinary CI matrix runs the same check only for the deliberate `[ci release]` validation marker. Local dry-run evidence remains simulated with respect to Windows/macOS and must not be described as native evidence. No package publication, tag, release or Phase 06 work is authorized.

Final Phase 05.5 validation completed on candidate `8e086bb`: CI 52136775542 passed 6/6 native tarball installations, CodeQL 52136775540 passed, SonarQube Quality Gate passed, Codecov Patch passed at 92.36% against 91.29%, and the mandatory integration gate passed after its single race-related rerun. The npm-release environment is protected and the Free `@nexotiva` organization is maintainer-confirmed. Phase 05.6 is prepared but publication remains explicitly unauthorized; no npm package, staged placeholder, tag or release exists.


## v0.1.0-alpha.2 preparation

The next public Alpha candidate updates all four packages to `0.1.0-alpha.2`. It corrects SonarQube `javascript:S8786` in `scripts/release-dry-run.mjs` with bounded ordered output checks, adds focused regressions and derives release tarball names from the reviewed `RELEASE_VERSION` artifact. The published `0.1.0-alpha.1` remains immutable.

Validation remains on `dev` only. The release workflow preserves the protected `npm-release` environment, job-scoped OIDC, npm provenance, SHA-256 verification and the explicit `alpha` dist-tag. It does not move or remove `latest` automatically. No alpha.2 publication, tag, GitHub Release, token, secret, bypass or merge to `main` is part of this preparation.
