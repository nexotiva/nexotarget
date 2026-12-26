# Claude Code cooperative hook preview — Phase 04.3

Private pre-alpha, not an enforcement boundary, Claude plugin, or MCP server. Reviewed against the official [hook reference](https://code.claude.com/docs/en/hooks) on 2026-12-26: native HTTP PreToolUse sends JSON, accepts hookSpecificOutput decisions, supports timeout and onFailure=block (Claude Code 2.1.295+), and supplies MCP server provenance. Check `claude --version` before installation and do not use below 2.1.295. `requiredMinimumVersion` is a managed-only setting; the user/session example does not claim to impose it. An administrator may separately enforce the minimum through managed policy. Actual Claude client smoke testing remains pending; fixture HTTP requests exercise the documented protocol without an account.

## Architecture and supported calls

The separately started operator process listens only on IPv4 loopback, on port 47821 and path /pre-tool-use. It requires a local 32-byte random base64url capability token (43 characters). The agent receives this limited hook token only, never database/API keys, writer credentials or approval signing material. The operator controls the CLI config, actual physical route, grant, live opt-in, CA and probe credentials; the client cannot set any of these. No hosted service, telemetry, transcript reads, file writes, arbitrary SQL, shell execution or installation of tools. Only read-only verification through the existing CLI/SDK is performed. A session admits at most 32 authenticated requests, one active at a time, with bounded body/header sizes and timeouts. Restart manually only after review. Do not expose the endpoint to a network or proxy.

The matcher is intentionally scoped to `mcp__nexotarget_lab__.*`. The operator must independently install a user-scoped external MCP adapter named nexotarget_lab whose implementation honors the following exact typed contract (not provided by NexoTarget in this phase). No generic MCP integration or actual tool execution is shipped.

| Tool name | Exact tool_input | Behavior |
| --- | --- | --- |
| mcp__nexotarget_lab__read_metadata | environment, resource | Verify advisory read_metadata |
| mcp__nexotarget_lab__apply_reviewed_migration | environment, resource, artifactDigest | Verify advisory digest binding only; no migration execution |
| Other matched tool or extra fields | Any | deny |

The hook requires MCP source user and exact server name, rejects unknown tools, production, malformed inputs and raw SQL, and uses enforce-mode canonical checks. A verified ALLOW returns permissionDecision ask, not allow. DENY, APPROVAL_REQUIRED, unavailable/expired evidence and invalid result return deny with a fixed canonical reason. HTTP failures/timeouts must block with onFailure=block; do not disable it. No input rewrites or automatic approval.

The source/name fields, capability token and loopback checks are defense in depth, not proof of a tool's identity or an OS sandbox. Any actor controlling Claude settings, tool implementation, local process environment or operator OS account can bypass a cooperative hook. Other MCP servers, shell/PowerShell, injected skill commands and other tools are not covered. Even the matched tool may connect differently after verification (TOCTOU). The separate Phase 03 executor is the only narrow same-session protected candidate. Never enable bypass-permissions or let untrusted agents modify hook settings, executable, tool configuration, server or operator config; isolate the operator under appropriate OS permissions. Use an operator-reviewed external tool bound independently to the same actual target, or do not use live mode. Do not send sensitive values in tool_input. No client-visible output contains session ID, transcript path, host, token or credentials.

## Local setup (offline by default)

Build a reviewed checkout first. Copy/merge only the [settings example](../../examples/claude-hook.settings.example.json) into trusted Claude user settings after reviewing existing hooks; do not overwrite settings. Do not install automatically. Set the same locally generated NEXOTARGET_HOOK_TOKEN in the operator shell and the Claude session shell (not committed or displayed). The token limits calls to the verifier and is not an approval or infrastructure credential. For PowerShell, generate in the first shell with:

```powershell
$env:NEXOTARGET_HOOK_TOKEN = node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('base64url'))"
pnpm hook:serve
```

Supply the same token to the separate Claude session securely using your local environment controls; do not paste it into chat, committed settings or command history. Start Claude from a separate environment without database/API credentials. Restrict any HTTP hook allowlist to the literal loopback endpoint if configured; ensure localhost bypasses any HTTP proxy. Use /hooks to inspect the installed matcher. If managed HTTP hook restrictions apply, the literal URL and token variable must already be allowed by the administrator; never weaken managed controls. Without an independently configured adapter, there are no real tool calls to intercept. The offline verifier cannot allow. To test the protocol without using Claude, run the fixture command below. No model API calls are required by NexoTarget tests.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
pnpm exec vitest run tests/claude-hook.test.mjs
```

### Optional real Claude client denial smoke (no external MCP adapter needed)

Only if Claude Code is already available within your existing free/subscription quota; do not buy credits or use a paid API. In a disposable local session without database credentials, use the separate [smoke settings](../../examples/claude-hook.smoke.settings.json), which temporarily matches Bash and PowerShell to demonstrate refusal of unsupported tools. It deliberately blocks all matched shell calls; do not install as your normal settings or use it in a working development session. Run the offline hook with the same limited token in both processes; then, from a token-only shell, launch:

```powershell
claude --settings ./examples/claude-hook.smoke.settings.json
```

Inspect /hooks; ask Claude to invoke the Bash or PowerShell tool with the harmless command `echo NEXOTARGET_SMOKE`. Expect a denial containing UNTRUSTED_TOOL and no command output. Do not ask it to try alternate tools or bypass the denial. Stop the verifier and repeat only once to confirm the configured handler failure blocks the same call. Exit the temporary Claude session and stop the server. No files or persistent settings need modification. If the client cannot load the settings, local URL or onFailure behavior, record the actual error and keep runtime acceptance pending. This proves the client's native refusal/failure handling for the smoke matcher, not execution control over arbitrary shell commands or a live MCP tool.

For optional real read-only verification, a separate trusted operator may start the server with NEXOTARGET_HOOK_LIVE=YES, NEXOTARGET_DISPOSABLE_ONLY=YES, an absolute protected NEXOTARGET_OPERATOR_CONFIG and only its dedicated registered probe credentials. See [CLI configuration](cli.md). Never reuse the completed Phase 03 Neon evidence lab, provide writer credentials, or connect to shared/production data. Do not put these variables in Claude's environment. Stop the foreground server with Ctrl+C. The actual protected run integration is reserved for Phase 04.4; public MCP integration is Phase 06.

## Acceptance evidence scope

Unit cases cover native hook settings, malformed/unknown inputs, provenance, wrong target, expired evidence, approval required, no auto-allow, transport authentication, bounded loopback requests and concurrent refusal. The existing local disposable PostgreSQL integration exercises the real loopback hook with matching staging and alternative development probe targets; no Claude service, real cloud credentials or new paid infrastructure. Existing CI and CodeQL are reused. Live Claude runtime smoke test and final six-job compatibility remain mandatory before claiming that integration fully validated. No release or distribution.

### Phase 04.3 — Routine validation (2026-12-26)

On 2026-12-26 the initial [CI 52003108838](https://github.com/nexotiva/nexotarget/actions/runs/52003108838) failed due to a malformed test-source substitution; all 195 prior product tests passed. The fix retained every regression. [CI 52003200383](https://github.com/nexotiva/nexotarget/actions/runs/52003200383) passed at technical revision `2c9f6f1140760f96d870bb5ee995c04837a6eff5` on Ubuntu/Node 24: 209 product tests (14 new hook cases) and 15 governance tests, 224 total. Frozen installation, build, schemas and lockfile, dependency audit (no known vulnerabilities found), real disposable PostgreSQL hook ask/mismatch deny over loopback, Action binary/composite and protected executor/ledger regressions passed. [CodeQL 52003200452](https://github.com/nexotiva/nexotarget/actions/runs/52003200452) evaluates the same revision. CodeQL is running; successful conclusion and maintainer alert review remain pending. Actual Claude Code client smoke remains pending; the external MCP adapter is not shipped and no live MCP operation, live Neon, full platform compatibility or production enforcement is claimed. No new external dependencies, additional workflow jobs, paid resources, main integration or publication.
