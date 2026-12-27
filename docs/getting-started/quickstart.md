# Quickstart — NexoTarget MVP candidate

Pre-alpha source preview, not a published package or production-ready service. Begin entirely offline with synthetic data; no AI account, provider account, database, secret or paid service required. Use Node.js 24 or 26 and pnpm 10.24.0; the final technical candidate passed the recorded six-job Linux/macOS/Windows matrix.

```sh
git clone https://github.com/nexotiva/nexotarget.git
cd nexotarget
git switch dev
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
pnpm cli doctor
pnpm cli demo
```

Use a reviewed immutable commit for reproducibility (dev is moving). See [current status](../../PROJECT_STATUS.md) for integration status. Doctor reports missing configuration as WARN and unavailable prerequisites as SKIP. It is not a live pass. Demo prints synthetic matching staging ALLOW/POLICY_MATCH and mismatched destination DENY/TARGET_MISMATCH. Both are advisory, with no operation executed. JSON: `pnpm --silent cli demo --format json`. The independent SDK synthetic demo remains available via `pnpm demo`.

## Choose the integration

| Goal | Start here | Boundary |
| --- | --- | --- |
| Local diagnostics and read-only identity check | [CLI](cli.md) | Advisory Result v1; no execution permission |
| Trusted hosted CI preflight | [GitHub Action](github-action.md) | Pinned reviewed source; no untrusted PR secrets |
| Cooperative agent hook | [Claude Code](claude-code.md) | Scoped typed tool matching, ask/deny; not universal enforcement |
| Independently approved typed sandbox artifact | [Protected run](protected-run.md) | Separate operator and fixed worker, same-session validation and ledger |
| Show actual adoption | [Official badges](badges.md) | Informational static mark, not protection/certification |

## Verify the source

```sh
pnpm check
pnpm schema
```

Use native coverage instead of repeating the same suite when needed: `pnpm build` then `pnpm test:coverage`. CI uses two disposable local PostgreSQL clusters for actual protected execution; no cloud resources are needed. Do not rerun the completed Neon lab. The [API](../architecture/api.md), [contract definitions](../architecture/contracts.md) and [trust boundaries](../security/trust-boundaries.md) distinguish an advisory decision from a protected worker result.

## Troubleshooting

- Wrong Node/pnpm version or lockfile mismatch: use pinned supported tools; never bypass frozen installs or enable dependency scripts to force a build.
- Missing configuration: Doctor can run offline; init creates only an incomplete non-secret template. An independent operator must enroll and authorize the destination.
- DENY or APPROVAL_REQUIRED: investigate reason codes, do not alter policy/evidence to force an ALLOW. A successful advisory check is not execution permission.
- Hook missing: use an isolated workspace, review native settings and minimum supported Claude version. A listed hook alone is not proof of blocking.
- Protected run NOT_SUBMITTED: no current handoff; investigate prerequisites independently. UNCONFIRMED or INDETERMINATE: stop and reconcile ledger and table; no retries.
- Report bugs with reviewed commit, runtime, sanitized fixed reason and minimal synthetic reproduction via [Issues](https://github.com/nexotiva/nexotarget/issues/new/choose). Use [SECURITY.md](../../SECURITY.md) for private vulnerability reporting. Never include credentials, raw driver errors, customer data or signed live approvals.

The [release policy](../release-policy.md) applies. No package/release or production use is authorized by these examples.
