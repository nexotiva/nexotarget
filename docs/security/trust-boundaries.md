# Trust boundaries

The engine is a pure function over validated request and independently authenticated operator context. The current context schemas model policy state, grant, identity, time and evidence. They do not establish the truth of those fields. The SDK must not be exposed as an endpoint accepting caller-controlled context. Never infer trust from JSON validation.

A request declares a desired environment, resource and typed operation. The operator grant binds principal, policy revision, resource identity, operation, artifact digest and validity interval. The inventory must be unambiguous. Missing, expired, conflicting or unknown evidence denies. Production mutation is denied. Explicit policy restrictions cannot relax baseline. Unsupported operation classes deny.

The current result always has protectionLevel=verification, enforcement=false, executionPermitted=false, operationExecuted=false. ALLOW is a policy match, not a token or proof of safe SQL. Observe returns 0 for an evaluated decision, including DENY, but technical errors return 2. Enforce mode requests a strict decision and returns 1 for a non-allow; it is not actual enforcement.

Precedence: validate request/context; policy trust/inventory; explicit deny; grant binding/time/artifact; evidence state/age; inventory identity mismatch; coverage; baseline and additional approval.

Future resolvers must authenticate resources with trustworthy sources, reject unverified aliases/clones, protect credentials and restrict network destinations. Future executor must revalidate on the same direct session, hash the exact authorized artifact, reject unsupported operation forms and prevent alternative privileged paths. Until then there is no security barrier. No provider call, SQL execution or telemetry exists in Phase 01.
