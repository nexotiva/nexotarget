# Phase 01 contracts

Schema version 1 is provisional and internal. Zod is the canonical source. Run pnpm schema to generate the public request/result JSON Schema, which is committed under packages/schemas/json-schema; trusted-context schemas remain internal. Fields unknown to strict objects are rejected.

Canonical identity tuple: provider, authorityId, resourceId, endpointId, databaseId. These IDs are synthetic at present. Different logical resources cannot share a tuple. The operator, not the requester, supplies the grant, policy, evidence and trusted clock. A future adapter must establish identity independently. The decision engine makes no network requests.

Supported decision model operations: read_metadata and apply_reviewed_migration. The latter denotes a reviewed, non-destructive artifact and must never be interpreted as arbitrary SQL. All other operations deny until their coverage is implemented. No execution or approval mechanism is implemented.

## Phase 03 internal contract addition

Existing request and advisory result schemas are unchanged. Strict MigrationArtifact accepts schemaVersion 1, kind=create_empty_table and a restricted nx_ identifier. ApprovalPayload binds a unique UUID and the existing Grant; SignedApproval adds a canonical Ed25519 signature. ExecutionResult is a discriminated union: BLOCKED/FAILED have executionPermitted=false and operationExecuted=false; COMMITTED has both true; INDETERMINATE has executionPermitted=true and operationExecuted=null. All refer only to the scoped protected executor, not system-wide enforcement. The nested verification remains unchanged. These preview contracts are not yet public JSON Schemas; see [specification](../phase-03-specification.md).

Phase 04.4 adds canonical strict ProtectedEnvelope and RunReport schemas in the existing Zod source; the preview wrapper separates transport uncertainty from ExecutionResult and validates matching outer outcome flags/exit. Request/Result v1 and their generated files are unchanged. See [operator handoff](../getting-started/protected-run.md). These additional preview contracts are not stable published interfaces.
