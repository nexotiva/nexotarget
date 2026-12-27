# Scorecard — point-in-time assessment

Status: historical initial snapshot completed, 6.4/10. Stage 05.1 post-integration assessment is pending manual dispatch. The existing Passing badge is not a Scorecard result.

The [snapshot workflow](../../.github/workflows/scorecard-snapshot.yml) uses the official Scorecard CLI v5.7.0 from its [release](https://github.com/ossf/scorecard/releases/tag/v5.7.0), verifies its published SHA-256 digest, and assesses github.com/nexotiva/nexotarget on the public default branch. No scheduled scanning, extra paid service, public score publication or SARIF upload. Only repository-scoped read permissions are requested.

Record the actual run URL, assessment date, assessed commit, CLI version, overall score and each check's score/reason after completion. Negative scores or inaccessible checks are unknown, not zero. Separate real security weaknesses from project maturity limitations (sole maintainer, pre-alpha/no releases). The first snapshot can precede the Phase 01.2 merge and must not be represented as a post-merge assessment.

Manual follow-up after material changes only. Review confirmed vulnerabilities, branch protection, workflow safety, pinned actions, token permissions, dependency update automation and security policy. Do not game check scores or publish a badge without a real result. No fixed score is a phase exit gate.

## Initial result

Run [51960220453](https://github.com/nexotiva/nexotarget/actions/runs/51960220453), 2026-12-26 14:19:47 UTC, CLI v5.7.0, assessed main commit `a6e49690beb66db7abcb7066b747e1c91b2fd6a7`. Overall 6.4/10.

| Check | Score | Interpretation / action |
|---|---:|---|
| Binary-Artifacts | 10 | No binaries detected |
| Branch-Protection | 3 | Complete required-check activation; retain direct-dev policy |
| CI-Tests | 0 | Historical PRs lacked associated CI checks; validate live gate |
| CII-Best-Practices | 5 | Passing detected |
| Code-Review | 0 | Sole maintainer; independent approval absent |
| Contributors | 0 | No contributing companies/organizations detected |
| Dangerous-Workflow | 10 | No dangerous patterns detected in assessed main |
| Dependency-Update-Tool | 10 | Detected |
| Fuzzing | 0 | Not implemented; evaluate when appropriate |
| License | 10 | Detected |
| Maintained | 0 | Project younger than 90 days per tool |
| Packaging | -1 | No packaging workflow detected |
| Pinned-Dependencies | 10 | Detected pinned dependencies |
| SAST | 7 | Not run on all commits |
| Security-Policy | 10 | Detected |
| Signed-Releases | -1 | No releases |
| Token-Permissions | 9 | Review necessary scoped permissions, including CodeQL upload |
| Vulnerabilities | 10 | No existing vulnerabilities detected at snapshot time |

No post-consolidation score is claimed. Negative values are unknown/not scored. Do not weaken necessary CodeQL permissions for a metric.

## Subsequent changes (not a new assessment)

The integration gate was validated in [run 51968616203](https://github.com/nexotiva/nexotarget/actions/runs/51968616203) and made mandatory on `main` with strict up-to-date enforcement and no bypass actors. [PR #7](https://github.com/nexotiva/nexotarget/pull/7) merged under these rules. Documentation PRs [#8](https://github.com/nexotiva/nexotarget/pull/8), [#9](https://github.com/nexotiva/nexotarget/pull/9) and [#10](https://github.com/nexotiva/nexotarget/pull/10) also passed the gate (runs 51971173559, 51971321354 and 51971769635). DCO has unit-test evidence but no live contribution PR validation yet. No updated numerical score is asserted; repeat a snapshot only after material changes warrant it.

## Phase 05.1 — integrated baseline

[PR #12](https://github.com/nexotiva/nexotarget/pull/12) merged the validated source at [bc57e3b](https://github.com/nexotiva/nexotarget/commit/bc57e3b5bd24b10edb442136a8a07a0650e66a46). The two branches were synchronized and the integration check reused CI 52008256685 and CodeQL 52008256703. The main source and governance changes justify a fresh point-in-time assessment. Do not rerun the old successful CI or CodeQL jobs to obtain it.

Run exactly one [Scorecard snapshot workflow](https://github.com/nexotiva/nexotarget/actions/workflows/scorecard-snapshot.yml): select **Run workflow**, choose **main**, and run with the existing settings. The pinned CLI v5.7.0 verifies its downloaded binary digest, assesses the public default branch and prints a JSON summary with assessment time, target repository/commit, tool version, aggregate score and individual checks. No checkout or execution of project code, paid runner, publishing permission or new credential is required. Record the resolved repository commit from the result, not merely the workflow trigger SHA; do not treat unknown scores as zero. The current connector exposes read and rerun operations but not workflow dispatch, and no new result was available at entry. This step remains pending.

The [official Scorecard Action documentation](https://github.com/ossf/scorecard-action#publishing-results) explains publishing results for the official dynamic badge. The existing local CLI workflow deliberately does not publish to that API; displaying an official score badge requires a genuine published result, and the official Action requires OIDC permission when publishing. Review that separate workflow and publication choice before enabling it; no new permissions or external publication have been authorized here.

The [public result endpoint](https://api.scorecard.dev/projects/github.com/nexotiva/nexotarget) could not be retrieved during the review. Do not infer whether the project has a cached public result. No new numerical score is claimed.
