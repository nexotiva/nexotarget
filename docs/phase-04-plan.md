# Phase 04 — MVP implementation plan (awaiting authorization)

## Objective and entry gate

Make NexoTarget usable by developers, automation and cooperative coding agents without expanding the protected execution boundary. Phase 03 functional acceptance on disposable PostgreSQL and Neon is recorded in [the specification](phase-03-specification.md#phase-03--live-neon-functional-acceptance-2026-12-26). The maintainer confirmed zero open alerts following the latest dev analysis ([CodeQL 51998252976](https://github.com/nexotiva/nexotarget/actions/runs/51998252976)) on 2026-12-26. Phase 04 implementation still requires maintainer approval; review and remediate any new findings before advancing. The historical macOS gap is not a waiver: full compatibility on the final integration tree and explicit authorization are required for main integration and distribution.

## Primary developer journey

A developer independently enrolls a disposable target, runs a deterministic advisory check against the intended environment, receives a machine-readable decision and actionable reason, and observes a mismatched destination fail closed. An explicitly separate operator-supervised example may demonstrate the one reviewed typed sandbox artifact with independent approval and durable replay protection. Advisory ALLOW must never be described as execution permission.

## Delivery order

| Stage | Deliverable | Acceptance gate |
| --- | --- | --- |
| 04.1 | CLI vertical slice: workspace-local command, help/version, synthetic offline demo and operator-owned verification configuration | Stable existing request/result v1, deterministic JSON and human output, explicit advisory labels, existing reason/exit semantics, invalid-input/unknown-target/expired-evidence tests, no secret output |
| 04.2 | GitHub Action: advisory verification in trusted CI context | Least-privilege permissions; no secrets to untrusted PRs; no privileged contributor-code execution; immutable references; local deterministic fixtures and failure-path tests |
| 04.3 | Claude Code cooperative hook | Verify the actual supported hook interface against official documentation when implementing; known operation mapping, fail closed for unsupported or unverified target where configured, documented bypass limitations; no approval signing or writer credentials |
| 04.4 | Protected operator handoff | Separate worker and trusted supervisor, independently signed approval for the existing typed create-empty-table artifact, exact enrollment and policy, replay protection, no retries on uncertainty and administrator reconciliation guide |
| 04.5 | Developer experience and MVP acceptance | English quickstart, examples, CLI/Action/hook usage, threat model, compatibility and troubleshooting; full final security and compatibility gates; separate authorization before main integration or any distribution |

Build 04.1 first; verify the interface before extending it to 04.2/04.3. Prefer shared SDK and canonical contracts over reimplementing verification. Keep approval signing out of public requester interfaces. Do not add arbitrary SQL, shell commands, deployment execution, production access, telemetry, hosted infrastructure or new dependencies without a justified review and explicit authorization. Existing phase-specific fixtures remain internal.

## Test and cost policy

Use only dev and main. Batch each coherent technical change with README, status, decisions, roadmap and changelog updates. Reuse the current 178-test baseline; add focused regression cases to the existing suite and use one routine Ubuntu/Node 24 CI plus CodeQL per coherent technical batch. No live cloud credentials or mutations in CI, no historical successful-job reruns, no paid resources. Reserve the complete Linux/macOS/Windows Node 24/26 matrix for the final candidate and preserve all required gates. The completed Neon lab must not be reset or rerun.

## MVP exit criteria

The CLI is reproducible from a frozen checkout; supported integrations correctly preserve decisions and security boundaries; negative tests and secret-redaction checks pass; dependency audit and maintainer CodeQL review are recorded; the exact final technical tree passes mandatory compatibility; README and examples explain what is and is not protected. External pilots, approved alpha release, package distribution, namespace/trademark clearance and remaining recognition tasks belong to their existing governance and Phase 05 gates. Vercel, MCP, general migration execution and stable SDK interfaces are out of scope. No production readiness or release is implied.

Status: plan prepared; implementation, main integration and release not authorized by this document.
