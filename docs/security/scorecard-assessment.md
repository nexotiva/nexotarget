# Scorecard — point-in-time assessment

Status: post-integration snapshot completed, 5.6/10 on integrated main bc57e3b (2026-12-27 UTC). The previous 6.4/10 is historical. The existing Passing badge is not a Scorecard result.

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

This initial result is historical. Negative values are unknown/not scored. Do not weaken necessary CodeQL permissions for a metric.

## Subsequent changes (not a new assessment)

The integration gate was validated in [run 51968616203](https://github.com/nexotiva/nexotarget/actions/runs/51968616203) and made mandatory on `main` with strict up-to-date enforcement and no bypass actors. [PR #7](https://github.com/nexotiva/nexotarget/pull/7) merged under these rules. Documentation PRs [#8](https://github.com/nexotiva/nexotarget/pull/8), [#9](https://github.com/nexotiva/nexotarget/pull/9) and [#10](https://github.com/nexotiva/nexotarget/pull/10) also passed the gate (runs 51971173559, 51971321354 and 51971769635). DCO has unit-test evidence but no live contribution PR validation yet. No updated numerical score is asserted; repeat a snapshot only after material changes warrant it.

## Phase 05.1 — integrated baseline

[PR #12](https://github.com/nexotiva/nexotarget/pull/12) merged the validated source at [bc57e3b](https://github.com/nexotiva/nexotarget/commit/bc57e3b5bd24b10edb442136a8a07a0650e66a46). The two branches were synchronized and the integration check reused CI 52008256685 and CodeQL 52008256703. The main source and governance changes justify a fresh point-in-time assessment. Do not rerun the old successful CI or CodeQL jobs to obtain it.

Run exactly one [Scorecard snapshot workflow](https://github.com/nexotiva/nexotarget/actions/workflows/scorecard-snapshot.yml): select **Run workflow**, choose **main**, and run with the existing settings. The pinned CLI v5.7.0 verifies its downloaded binary digest, assesses the public default branch and prints a JSON summary with assessment time, target repository/commit, tool version, aggregate score and individual checks. No checkout or execution of project code, paid runner, publishing permission or new credential is required. Record the resolved repository commit from the result, not merely the workflow trigger SHA; do not treat unknown scores as zero. The maintainer dispatched the workflow once; the result is recorded below. The connector does not expose workflow dispatch. Do not run again for this unchanged assessed revision.

The [official Scorecard Action documentation](https://github.com/ossf/scorecard-action#publishing-results) explains publishing results for the official dynamic badge. The existing local CLI workflow deliberately does not publish to that API; displaying an official score badge requires a genuine published result, and the official Action requires OIDC permission when publishing. Review that separate workflow and publication choice before enabling it; no new permissions or external publication have been authorized here.

The [public result endpoint](https://api.scorecard.dev/projects/github.com/nexotiva/nexotarget) could not be retrieved during the review. Do not infer whether the project has a cached public result. The repository's own completed snapshot is distinct from a result published to the public Scorecard API.

## Post-integration assessment — actual result

[Run 52048093022](https://github.com/nexotiva/nexotarget/actions/runs/52048093022), [job 160932371169](https://github.com/nexotiva/nexotarget/actions/runs/52048093022/job/160932371169). Assessed at 2026-12-27 03:03:48 UTC (December 26 local time), public default branch commit `bc57e3b5bd24b10edb442136a8a07a0650e66a46`, pinned CLI v5.7.0 at d7552fb3cdc05e9f6426177d3328887304fce554. Workflow completed successfully, including verified binary download. Overall **5.6/10**, down from 6.4/10. The aggregate is risk-weighted, not the average of these values.

| Check | Previous | Current | Current result (summary) |
| --- | ---: | ---: | --- |
| Binary-Artifacts | 10 | 10 | No binaries found in the repo |
| Branch-Protection | 3 | 4 | Branch protection is not maximal on development and all release branches |
| CI-Tests | 0 | 10 | 1 of 1 sampled merged PRs checked by CI |
| CII-Best-Practices | 5 | 5 | Passing detected |
| Code-Review | 0 | 0 | 0 of 1 sampled changesets approved |
| Contributors | 0 | 0 | 0 contributing companies or organizations detected |
| Dangerous-Workflow | 10 | 0 | Dangerous workflow patterns detected; see analysis below |
| Dependency-Update-Tool | 10 | 10 | Update tool detected |
| Fuzzing | 0 | 0 | Project is not fuzzed |
| License | 10 | 10 | License file detected |
| Maintained | 0 | 0 | Project created within the last 90 days |
| Packaging | -1 | -1 | Packaging workflow not detected |
| Pinned-Dependencies | 10 | 10 | All dependencies pinned |
| SAST | 7 | 7 | SAST detected but not run on all commits |
| Security-Policy | 10 | 10 | Security policy detected |
| Signed-Releases | -1 | -1 | No releases found |
| Token-Permissions | 9 | 9 | Workflow tokens flagged as having excessive permissions |
| Vulnerabilities | 10 | 10 | 0 existing vulnerabilities detected |

### Dangerous-Workflow: review of the actual pattern

Inspected all five workflow files and the composite action at the assessed commit. The integration and contribution DCO workflows intentionally use pull_request_target with read-only permissions, no persisted checkout credentials, and checkout of the exact base SHA (`github.event.pull_request.base.sha`). Their trusted script validates scalar PR metadata against fixed API endpoints; neither workflow checks out or executes the submitted head, or consumes its artifacts. The pinned scanner's [v5.7.0 implementation](https://github.com/ossf/scorecard/blob/v5.7.0/checks/raw/dangerous_workflow.go#L181-L230) flags any checkout ref containing the broader string `github.event.pull_request`, including base.sha. This establishes that our trusted-base pattern is flagged by the detector. The upstream [issue #5379](https://github.com/ossf/scorecard/issues/5379) and [draft correction #5393](https://github.com/ossf/scorecard/pull/5393) explicitly distinguish this false positive from untrusted head checkout. The latest stable release checked during this review was v5.7.0.

The snapshot prints a summary only, not file-level findings. The two false-positive matches are established by direct source inspection; the aggregate warning is not independently proven to contain only these matches. This is not an independent workflow audit or a claim of zero risk. Preserve exact trusted-base checkout, read-only permissions and required gate. Do not switch to an unreviewed branch ref or suppress a finding to improve the score. Obtain detailed output in the next justified assessment (retain per-check details), and consider a reviewed stable upstream scanner update after the relevant correction ships.

### Improvement priorities

1. Token permissions: default CodeQL workflow permissions are read-only except the necessary security-events write grant. Move that grant to its analysis job during the next consolidated technical changes; retain upload capability. See [official check guidance](https://github.com/ossf/scorecard/blob/main/docs/checks.md#token-permissions). Validate without weakening CodeQL.
2. Branch protection and review: inspect actual protections and continuity needs with the maintainer; do not assume a higher score is possible or bypass independent review requirements. Genuine contributors and project age are not artificial metrics to optimize.
3. Fuzzing and SAST: prioritize bounded adversarial contract/parser tests and evaluate reproducible fuzzing in 05.3/05.4. The 7/10 SAST score partly reflects selective technical-change scanning; retain relevant scans and avoid duplicating docs-only work purely for scoring.
4. Packaging and signed releases: unscored until real distribution evidence exists; prepare in 05.5. Preserve 10/10 dependency pinning, license, policy and known-vulnerability results; no assertion of absolute security.

The 5.6 result is public as a repository workflow record, not a published official API score. No new third-party enrollment, paid resources, workflow edits, repeated scans or release is necessary for recording this assessment. Phase 05.1 independent live award verification and official badge publication assessment remain open; the licensing/coverage work can proceed without waiting for a scanner fix.

## First Phase 05 remediation candidate

CodeQL's required upload permission was moved from the workflow default to the analysis job. Bounded generated adversarial cases and the native coverage run are being validated in the same batch, plus REUSE metadata and official lint. The Scorecard Fuzzing detector may not recognize this custom deterministic test generator; do not imply a new score. No change to trusted-base checkout, branch rules, public Scorecard publication or other protections. Reassess after authorized integration and reviewed upstream scanner improvements; no redundant run against the unchanged main.

Validated first remediation batch: [CI](https://github.com/nexotiva/nexotarget/actions/runs/52048805507) passed 240 tests and native coverage, [CodeQL](https://github.com/nexotiva/nexotarget/actions/runs/52048805538) succeeded with the job-scoped permission, and [REUSE](https://github.com/nexotiva/nexotarget/actions/runs/52048805590) confirmed 3.3 metadata compliance. No post-remediation Scorecard score is asserted until the appropriate new assessment on an integrated revision. Existing trusted-base workflows are unchanged.


## Auditoria complementar da Fase 04 — 2026-12-27

Os workflows privilegiados foram inspecionados novamente após os alertas SonarCloud #7 e #8. Ambos fazem checkout somente de `github.event.pull_request.base.sha`, com credenciais persistentes desativadas, permissões de leitura e sem execução da cabeça do fork ou consumo de artefatos não confiáveis. A conclusão de falso positivo foi confirmada por inspeção direta, sem alterar o modelo de confiança. O inventário completo e a pendência de tratamento formal estão em [phase-04-alert-audit.md](phase-04-alert-audit.md).
