# Scorecard — point-in-time assessment

Status: not yet measured. The existing Passing badge is not a Scorecard result.

The [snapshot workflow](../../.github/workflows/scorecard-snapshot.yml) uses the official Scorecard CLI v5.7.0 from its [release](https://github.com/ossf/scorecard/releases/tag/v5.7.0), verifies its published SHA-256 digest, and assesses github.com/nexotiva/nexotarget on the public default branch. No scheduled scanning, extra paid service, public score publication or SARIF upload. Only repository-scoped read permissions are requested.

Record the actual run URL, assessment date, assessed commit, CLI version, overall score and each check's score/reason after completion. Negative scores or inaccessible checks are unknown, not zero. Separate real security weaknesses from project maturity limitations (sole maintainer, pre-alpha/no releases). The first snapshot can precede the Phase 01.2 merge and must not be represented as a post-merge assessment.

Manual follow-up after material changes only. Review confirmed vulnerabilities, branch protection, workflow safety, pinned actions, token permissions, dependency update automation and security policy. Do not game check scores or publish a badge without a real result. No fixed score is a phase exit gate.
