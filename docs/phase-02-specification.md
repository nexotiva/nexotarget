# Phase 02 — Target resolution specification (implementation candidate; acceptance pending)

## Goal and non-goals

Produce trustworthy, short-lived PostgreSQL and Neon resource identity evidence for the existing pure decision engine. Preserve public contracts unless a documented compatibility decision is approved. The current SDK remains advisory; no execution authorization, arbitrary SQL, migration execution, shell commands, deployment, MCP server, production tests or package publication. Git context is supplementary evidence only and cannot establish database identity or approval.

## Design boundaries

1. Operator-controlled configuration: inventory and credentials are outside agent inputs, bound to the principal and intended resource; grant/policy authenticity must be established by an operator-side integration. No caller-controlled trusted context endpoint or inferred trust from JSON validation.
2. Resolver port: narrowly scoped typed input with expected resource handle, deadlines and cancellation; output only canonical identity (provider, authorityId, resourceId, endpointId, databaseId), evidence state and timestamps consistent with canonical Zod contracts. Keep credentials and raw connection strings out of requests, logs, exceptions and results. Fail closed on unknown, unavailable, expired or conflicting evidence. Preserve strict schema versioning.
3. PostgreSQL: use an authenticated TLS-validated connection to an operator-allowlisted endpoint; verify database and server identity with least-privilege read-only metadata and an independently registered instance/database identifier. Host, database name, aliases, IP, and connection strings alone are not authoritative. Document limitations of cloneable database-local identifiers, pooled connections, replicas, DNS changes, certificate identity and database rename. If independent instance identity cannot be established, return unverified; no fallback ALLOW. Select driver and review dependency changes before implementation.
4. Neon: operator-provided scoped credentials and allowlisted official API endpoint; independently verify project, branch, endpoint and database identity using provider metadata and bind the observed endpoint/session to that identity. Do not treat a branch name, endpoint host string, or copied connection string as proof. Handle rate limits, timeouts, deleted/recreated branches and conflicting provider/database evidence. If the provider cannot support the required binding, return unverified.
5. Network and credentials: deny user-controlled network destinations, redirects and unsupported connection modes; use TLS verification, timeouts and cancellation; never disable certificate validation or access arbitrary URLs. Redact errors, never log secrets, no telemetry. Use disposable least-privilege test credentials. Do not connect to Nexotiva production or any customer data.
6. Evidence normalization: only trusted resolver paths may construct verified evidence; normalize canonical IDs with explicit source and freshness rules. Use the trusted clock and enforce bounded evidence lifetime; missing/conflicting evidence fails closed. Keep provenance internal or introduce schema changes only through ADR. Integrate with the existing evaluator without changing its advisory flags.
7. Git context: collect repository/ref/commit and dirty state from an explicitly configured workspace, with no shell interpolation and no inference that a branch label authorizes production access. Use as context, never as a trust root.
8. Phase 03 boundary: a later isolated executor must revalidate on the same direct connection, authorize the exact reviewed artifact, prevent bypass through other privileged paths and reject production mutation. Phase 02 does not solve TOCTOU or enforce operations.

## Delivery sequence

| Step | Deliverable | Acceptance |
|---|---|---|
| 02.1 | Resolver interfaces, threat model, fixtures and ADR | Document independent trust sources; existing contracts and tests remain compatible. |
| 02.2 | PostgreSQL resolver | Disposable two-instance tests for correct/mismatched identity, unavailable evidence, clone, wrong database, invalid TLS and timeout; never mutate resources. |
| 02.3 | Neon resolver | Mock provider API and explicitly authorized disposable Neon resources; verify project/branch/endpoint/database binding, errors, expiry and collisions. No production access. |
| 02.4 | Git context and integration | Branch/name cannot grant authority; strict, normalized evidence feeds existing evaluator. |
| 02.5 | Validation and documentation | Unit, negative/security, disposable integration tests; frozen dependency audit, schema consistency, appropriate compatibility matrix and CodeQL. Document limitations and update README/status/roadmap/decisions/changelog. |

Acceptance of Phase 02: independently authenticated evidence identifies the expected disposable target; wrong registered destinations may yield a verified actual identity but must never yield a policy match; ambiguous, expired and unavailable evidence must never yield a policy match. Demonstrate wrong-database denial without writing to either resource. An ALLOW remains advisory (enforcement=false, executionPermitted=false, operationExecuted=false). All new network access and credential boundaries must be reviewed, with no live production credentials. Maintainer approval is required before execution tests or releases in later phases.

## Implementation decisions and acceptance status

The maintainer authorized the next phase's implementation; see D02-01 in [decisions](../DECISIONS.md). The initial native transport uses fixed psql/libpq metadata probes without a shell, plus direct official Neon HTTPS GETs. It is an internal preview, not the execution driver. A standalone PostgreSQL identity requires a dedicated operator-pinned CA, direct server metadata and independently enrolled system ID/OID. Neon requires a provider endpoint/branch/database snapshot before and after a direct TLS metadata probe with independently enrolled DB OID. See [resolver design](architecture/resolvers.md). No npm dependency or schema changes are required. [Disposable lab](getting-started/phase02-lab.md) documents the remaining manual Neon inputs. CI/CodeQL and real Neon evidence must be recorded before acceptance. Phase 03 is not started.
