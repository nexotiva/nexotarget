# Phase 01 contracts

Schema version 1 is provisional and internal. Zod is the canonical source. Run pnpm schema to generate the public request/result JSON Schema, which is committed under packages/schemas/json-schema; trusted-context schemas remain internal. Fields unknown to strict objects are rejected.

Canonical identity tuple: provider, authorityId, resourceId, endpointId, databaseId. These IDs are synthetic at present. Different logical resources cannot share a tuple. The operator, not the requester, supplies the grant, policy, evidence and trusted clock. A future adapter must establish identity independently. The decision engine makes no network requests.

Supported decision model operations: read_metadata and apply_reviewed_migration. The latter denotes a reviewed, non-destructive artifact and must never be interpreted as arbitrary SQL. All other operations deny until their coverage is implemented. No execution or approval mechanism is implemented.
