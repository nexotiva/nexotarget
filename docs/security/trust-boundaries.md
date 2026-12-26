# Trust boundaries

The engine is a pure function over validated request and independently authenticated operator context. The current context schemas model policy state, grant, identity, time and evidence. They do not establish the truth of those fields. The SDK must not be exposed as an endpoint accepting caller-controlled context. Never infer trust from JSON validation.

A request declares a desired environment, resource and typed operation. The operator grant binds principal, policy revision, resource identity, operation, artifact digest and validity interval. The inventory must be unambiguous. Missing, expired, conflicting or unknown evidence denies. Production mutation is denied. Explicit policy restrictions cannot relax baseline. Unsupported operation classes deny.

The current result always has protectionLevel=verification, enforcement=false, executionPermitted=false, operationExecuted=false. ALLOW is a policy match, not a token or proof of safe SQL. Observe returns 0 for an evaluated decision, including DENY, but technical errors return 2. Enforce mode requests a strict decision and returns 1 for a non-allow; it is not actual enforcement.

Precedence: validate request/context; policy trust/inventory; explicit deny; grant binding/time/artifact; evidence state/age; inventory identity mismatch; coverage; baseline and additional approval.

Future resolvers must authenticate resources with trustworthy sources, reject unverified aliases/clones, protect credentials and restrict network destinations. Future executor must revalidate on the same direct session, hash the exact authorized artifact, reject unsupported operation forms and prevent alternative privileged paths. Until then there is no security barrier. No provider call, SQL execution or telemetry exists in Phase 01.

## Phase 02 operator-side boundary

The resolver registry, CA roots, credentials, trusted Git executable location and actual connection handle are owned by an independent operator integration. No caller-selected URLs or commands. Metadata probes use only fixed read-only queries and Neon GETs; evidence is short-lived and failures deny. The direct JavaScript-driver session is closed after verification, so this phase cannot enforce a later operation or prevent a time-of-check/time-of-use race. Never expose the trusted registry/ports as agent tools. See [resolver threat model](../architecture/resolvers.md).

The driver requires channel-bound SCRAM and verified TLS; credentials stay in memory, and raw driver errors and notices are suppressed. The operator-only lab helper may retrieve a disposable role password from the fixed official API after corroborating the enrolled target. It never returns credentials or uses them for production. No arbitrary commands or SQL are accepted.

## Phase 03 protected worker candidate

The separate executor adds an independently signed Ed25519 approval, explicit canonical policy/artifact digests, operator-fixed actual handle and authenticated principal, a direct transaction with repeated metadata and backend identity checks, a restricted writer and atomic append-only approval ledger. No production credential retrieval for registered production, no arbitrary SQL or shell. The caller may provide only the request, typed artifact and signature; cannot set operator configuration or sign approvals. A trusted supervisor must isolate writer credentials, public-key trust and worker environment from the agent. In-process SDK alone is not a sandbox; direct privileged paths, malicious admins, compromised processes and restored/cloned ledger state are outside this guarantee. A submitted DDL with unconfirmed commit/rollback is indeterminate; reconcile independently and do not retry automatically. The earlier advisory Result remains unchanged. See [Phase 03 threat model](../phase-03-specification.md).

The reference worker's operator config is loaded through a single bounded descriptor, not separate path-based check/read calls. All directories, paths, configuration ownership and ACLs remain operator-controlled; POSIX final symlinks and shared writable files are rejected. This is a defense against pathname replacement between check and use, not a sandbox against a compromised operator or malicious same-file writer. The CodeQL High finding #2 is tracked in the Phase 03 evidence and requires fresh analysis and maintainer-confirmed closure.
