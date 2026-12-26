# CI efficiency and validation gates

## Workflow policy

| Change / event | Validation |
| --- | --- |
| Routine technical dev push | Ubuntu / Node 24, CodeQL as configured |
| External PR into dev | CI and DCO under the trusted workflow policies |
| Milestone / runtime / dependency / platform change | Full Linux/macOS/Windows × Node 24/26 |
| Enumerated Markdown-only change | Reuse exact technical-tree evidence; no redundant CI |
| dev-to-main PR | Mandatory integration gate; do not repeat the same technical suite |

Use frozen dependencies, pinned actions, minimum permissions and standard hosted runners. No paid larger runners, real cloud writes, secrets in logs or privileged contributor code. Superseded runs are cancelled by existing concurrency policy.

## Commands and primary CI

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm check
pnpm schema
```

For coverage, build once and use `pnpm test:coverage` in place of repeating the same cases in Vitest. Primary Ubuntu/24 CI verifies governance helpers, generated schema and lockfile consistency, disposable loopback PostgreSQL and Git integration, actual Action offline refusal, and dependency audit. Other matrix jobs verify frozen build and product tests. Request full validation through the trusted dev commit marker `[ci full]` or workflow_dispatch compatibility=true when available. Retry failed jobs only when relevant; never repeat successful jobs solely to refresh a badge.

## Main integration

The mandatory integration-gate workflow on main checks the exact dev source and expected merge tree, validates matching trusted CI and CodeQL evidence, and runs only trusted base code. Main requires reviewed pull requests and the integration status check with no bypass; preserve branch rules. Dev blocks force pushes and deletion. Independent human review/continuity is still a governance maturity item. Do not use direct main ref updates or bypass the gate. Documentation-only commits can reuse matching technical evidence after verifying paths/modes and no executable/config change. A missing or failed required check is not a waiver.

The final candidate passed all six jobs in [CI 52008256685](https://github.com/nexotiva/nexotarget/actions/runs/52008256685) and CodeQL execution in [52008256703](https://github.com/nexotiva/nexotarget/actions/runs/52008256703), technical commit 9e900f5. Primary CI passed 236 tests; each platform job passed 221 product tests. Final maintainer alert review and offline smoke are separate gates; see [current status](../../PROJECT_STATUS.md).

See [validation evidence](../validation/evidence.md) for results and [historical CI record](https://github.com/nexotiva/nexotarget/blob/817dc7b88a9db1f380a06f029ffbbca34eed2e39/docs/architecture/ci.md) for earlier policy decisions, failures and remediations. The completed Neon lab must not be repeated. A passing suite does not certify production security or universal enforcement.
