# GitHub Action preview — Phase 04.2

NexoTarget's source-based composite Action is a **pre-alpha advisory preflight**, not a published Marketplace action, execution service, or approval mechanism. It reuses the CLI's canonical `check` command in enforce mode. A workflow step succeeds only on an actual advisory ALLOW; DENY, APPROVAL_REQUIRED, unavailable evidence, invalid inputs and adapter errors fail the step. A successful step does not give permission to execute anything or guarantee a later operation uses the same connection. The protected executor remains separate.

## Trust boundary and prerequisites

Use a reviewed immutable full commit SHA of this repository, a fresh standard GitHub-hosted runner, and a protected branch with trusted workflow definitions. The adapter rejects events other than push and workflow_dispatch, unprotected refs, tags, PR events (including pull_request_target), indirect workflow_run, and self-hosted runners. These checks are defense in depth, not caller authentication: a malicious workflow, runner or operator can bypass or forge its own environment. Never check out or execute untrusted contribution code, consume untrusted artifacts, or let an agent choose operator configuration, credentials, policy or actual handle in this job. Do not set continue-on-error or unconditional follow-up execution on the consumer preflight.

The preview deliberately requires a separate trusted source checkout and frozen build **before** exposing credentials. This avoids executing package installation or build steps in the credential-bearing Action step, avoids shipping generated bundles, and reuses the existing SDK without an extra dependency. Direct remote `uses: nexotiva/nexotarget@SHA` is not supported yet; no release, package or Marketplace publication is authorized. The following is a template, not a live workflow in this repository. Replace the reviewed SHA placeholder before use.

```yaml
name: NexoTarget preflight
on:
  workflow_dispatch:
permissions:
  contents: read
jobs:
  preflight:
    if: github.ref == 'refs/heads/main' && github.ref_protected
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1
        with:
          repository: nexotiva/nexotarget
          ref: REVIEWED_FULL_COMMIT_SHA
          path: .nexotarget-preview
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce
        with:
          node-version: '24'
          package-manager-cache: false
      - name: Build reviewed source without operator secrets
        working-directory: .nexotarget-preview
        run: |
          npm install --global pnpm@10.24.0 --ignore-scripts
          pnpm install --frozen-lockfile --ignore-scripts
          pnpm build
      - name: Advisory preflight (offline refusal example)
        id: preflight
        uses: ./.nexotarget-preview
        with:
          environment: staging
          resource: lab-db
          operation: read_metadata
          live: 'false'
      # No sensitive action is run here. The offline preflight fails closed.
```

This credential-free example is intentionally a refusal, not a green synthetic gate. For a live check, an independent operator must first provision a fresh protected config and pinned CA file in an operator-controlled runner directory. Follow the [CLI configuration guide](cli.md#independently-prepared-configuration). Do not commit the configuration or secrets, generate a grant from an untrusted request, or reuse the completed Phase 03 Neon lab. Provisioning, expiry and any approval belong to an independent trusted supervisor, not this Action. Keep the config and parent directories protected and the config immutable during the invocation. Use isolated disposable non-production probe targets only and restore all TLS/SCRAM protections.

Replace the offline preflight step in the example with the following only after the independent provisioning step exists. The configured absolute path must match the operator-provisioned file; the credential names must match the config. Set only secrets needed for the enrolled probe target. For standalone PostgreSQL omit the Neon API key. Never provide writer credentials, signer keys, privileged owner roles, or a production connection.

```yaml
      - name: Advisory preflight
        id: preflight
        uses: ./.nexotarget-preview
        env:
          NEXOTARGET_OPERATOR_CONFIG: ${{ runner.temp }}/nexotarget-operator/config.json
          NEXOTARGET_DISPOSABLE_ONLY: 'YES'
          NEXOTARGET_STAGE_PASSWORD: ${{ secrets.NEXOTARGET_STAGE_PASSWORD }}
          NEXOTARGET_NEON_API_KEY: ${{ secrets.NEXOTARGET_NEON_API_KEY }}
        with:
          environment: staging
          resource: lab-db
          operation: read_metadata
          live: 'true'
```

No secret values are accepted as inputs or emitted as outputs. Build and dependency installation must finish before the independent config/credential provisioning and preflight. Restrict access to the job, apply least privilege, and review the exact action revision. For background, see [GitHub secure use](https://docs.github.com/en/actions/reference/security/secure-use) and [composite action metadata](https://docs.github.com/en/actions/reference/workflows-and-actions/metadata-syntax).

## Inputs

| Input | Meaning |
| --- | --- |
| environment | Expected development or staging; production is rejected |
| resource | Logical policy resource, validated by canonical Request |
| operation | read_metadata or apply_reviewed_migration (advisory only) |
| artifact-digest | SHA-256 required for apply_reviewed_migration; forbidden for read_metadata |
| live | String true or false; false by default, cannot allow offline |

No observe mode, arbitrary shell/SQL, actual handle, path, credentials, grant, evidence, custom output command or synthetic success input is exposed.

## Outputs and failure semantics

The adapter emits only validated single-line canonical fields into the runner's existing GITHUB_OUTPUT file. `decision`, `reason-code`, `expected-environment`, `resolved-environment`, `exit-code`, `protection-level`, `enforcement`, `execution-permitted`, `operation-executed` and `result-json` preserve Result v1. Unknown environments are empty scalar outputs; the JSON uses null. All three execution flags are always false. The separate `action-code` reports CHECK_RESULT for a canonical CLI result, UNTRUSTED_WORKFLOW or INVALID_INPUT for early rejection, or INVALID_CHECK_RESULT for a malformed/contradictory CLI response or internal error. The adapter constructs a canonical DENY for these failures, not a verified evidence record. Exit 0 is restricted to live advisory ALLOW/POLICY_MATCH with matching resolved and expected environment. Exit 1 is a refusal; exit 2 is an invalid/unavailable/error result. A missing build or inability to publish outputs also fails closed; consumers must treat absent outputs as failure. Never treat the JSON or exit 0 as a reusable approval or a same-session protected execution guarantee.

## Validation

Unit cases exercise input/runner allowlists, forced enforce mode, malformed/contradictory results, credential redaction and output handling with no network. The existing disposable PostgreSQL integration now exercises the actual Action binary against the same two local TLS probe clusters, with an independently prepared synthetic fixture policy and fresh grant: ALLOW on staging and DENY on the alternative development destination. The existing primary dev push/manual CI job also calls the local composite with offline missing config; it must fail and a separate assertion step verifies its failure outcome and all key outputs. The expected-failure test alone uses continue-on-error; it is not a consumer example or an exception to the integration gate. No extra job, cloud credentials, live Neon or paid service is needed. Final full compatibility and maintainer CodeQL review remain required before integration or release.

### Phase 04.2 — Routine validation (2026-12-26)

On 2026-12-26 [CI 52002048993](https://github.com/nexotiva/nexotarget/actions/runs/52002048993) completed successfully on Ubuntu/Node 24 at technical revision `a1164df8d964dacf6cc8ff99ce7223d94d91495e`. Logs confirm 195 product tests (including all 13 Action adapter regressions) and 15 governance tests, 210 total; frozen installation, build, generated schemas/lockfile consistency and dependency audit (no known vulnerabilities reported). The actual Action binary exercised the existing two independent disposable PostgreSQL TLS probe clusters: advisory ALLOW/POLICY_MATCH on staging and DENY/TARGET_MISMATCH on the alternative development target, with canonical output files and execution flags false. The existing protected executor and independent administrator ledger/sentinel assertions passed. The real local composite invocation on the trusted dev push refused missing config (DENY/INVALID_TRUSTED_CONTEXT, exit 2); the independent assertion of expected step failure, canonical outputs and false execution flags passed. No new jobs, real cloud credentials, live Neon connection, paid resource or manual rerun. [CodeQL 52002049104](https://github.com/nexotiva/nexotarget/actions/runs/52002049104) targets the same revision. CodeQL completed successfully on the same technical revision, as verified through GitHub; the maintainer reported the latest alert review was all clear on 2026-12-26. The connector does not independently retrieve the private alert list, and no new numeric alert count is asserted. Full six-job compatibility remains mandatory before authorized integration, especially given the workflow changes. The source-built Action is a private pre-alpha candidate; no external release, direct remote bundled Action or production readiness is claimed.

### Phase 04.2 — Functional acceptance (2026-12-26)

Phase 04.2 is functionally accepted on dev for its source-based advisory Action scope. [CI 52002048993](https://github.com/nexotiva/nexotarget/actions/runs/52002048993) passed all 210 tests (195 product + 15 governance), the real disposable PostgreSQL adapter ALLOW/mismatch denial checks, protected executor regressions, and the actual GitHub composite offline-refusal assertion. [CodeQL 52002049104](https://github.com/nexotiva/nexotarget/actions/runs/52002049104) completed successfully; the maintainer confirmed the review was all clear. Both workflows evaluated technical revision `a1164df8d964dacf6cc8ff99ce7223d94d91495e`. No workflow rerun, production or Neon connection, package publication, or main integration. Full six-job compatibility, final integration and distribution gates remain mandatory. Phase 04.3 Claude Code cooperative hook is next and awaits maintainer authorization.
