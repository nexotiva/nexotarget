# Secure development and review

Maintainers must understand the principles below before making security-sensitive changes. This document is a learning and review aid, not a claim that any individual has completed training. The maintainer must personally confirm understanding for OpenSSF knowledge criteria.

## Design principles
| Principle | Application to NexoTarget |
|---|---|
| Simplicity | A small deterministic core; no arbitrary command interpreter |
| Default deny | Refuse unknown identities, evidence or operation categories |
| Complete mediation | Future executor must check every protected operation and prevent alternative credential paths; not implemented yet |
| Open design | Public design, security depends on protected authority and credentials, not obscurity |
| Separation of privilege | Operator grant and independently resolved identity are separate conditions; no agent self-approval |
| Least privilege | Read-only metadata access and isolated executor credentials when implemented |
| Minimize shared mechanisms | No mandatory shared service or global writable policy; isolate tenants and temporary state |
| Usability | Clear reasons, deterministic behavior, secure setup guidance |
| Small attack surface | No generic shell, network or mutation API in foundation |
| Allowlisted inputs | Strict bounded contracts and recognized operation types |

## Common failure modes
| Risk | Prevention / review |
|---|---|
| SQL and command injection | No arbitrary SQL/shell; use typed actions and parameterized SQL for values; reviewed artifact and bound session |
| Broken authentication or authorization | Separate authenticated operator context, scope, policy and target; never trust an agent assertion |
| TOCTOU and replay | Revalidate in the same controlled session; bind exact artifact and invalidate stale grants; future work |
| SSRF and unsafe redirects | Restrict provider endpoints and redirects; reject private/unapproved addresses where appropriate; future resolver work |
| Secret leakage | No credentials in requests or logs; sanitized errors, secret scanning and push protection |
| Prototype pollution and unsafe object access | Strict object schemas, allowlisted fields, no unsafe merge of untrusted objects; test malformed inputs |
| Resource exhaustion | Input limits and future network/time limits; avoid unbounded caller-controlled work |
| Supply-chain compromise | Frozen lockfile, review changes and audit dependencies, SHA-pinned actions, read-only CI |
| Weak cryptography | Use platform-reviewed crypto and TLS, no custom primitive; compare synthetic digest strings only in current core |
| Cross-site scripting | Not a web app now; if UI is added, escape output and apply browser security controls |
| Unsafe memory and native dependencies | TypeScript runs in a managed runtime; review native dependencies and use maintained runtime versions |

Review each change for trust-boundary shifts, fail-closed behavior, input bounds, credential exposure, dependency changes and tests. Never publish an unresolved confirmed exploitable medium-or-higher issue in a production release. Use the private reporting process.

Learning references: [OpenSSF Secure Software Development Fundamentals](https://openssf.org/training/), [OWASP Top 10](https://owasp.org/www-project-top-ten/), [CWE](https://cwe.mitre.org/), and the [Passing criteria with details](https://www.bestpractices.dev/en/criteria/0?details=true&rationale=true).
