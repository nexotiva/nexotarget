export function fixture() {
  const staging = {provider:'postgresql',authorityId:'demo',resourceId:'db-stage',endpointId:'stage-endpoint',databaseId:'app'};
  const production = {...staging,resourceId:'db-prod',endpointId:'prod-endpoint'};
  const artifactDigest='a'.repeat(64), revisionDigest='b'.repeat(64);
  const request={schemaVersion:1,mode:'enforce',environment:'staging',resource:'db',operation:'apply_reviewed_migration',artifactDigest};
  const context={schemaVersion:1,principalId:'operator-agent-01',nowMs:1000,
    policy:{state:'trusted',revisionDigest,maxEvidenceAgeMs:1000,inventory:[{environment:'staging',resource:'db',identity:staging},{environment:'production',resource:'db',identity:production}],denyOperations:[],approvalOperations:[]},
    grant:{principalId:'operator-agent-01',environment:'staging',resource:'db',operation:'apply_reviewed_migration',artifactDigest,policyRevisionDigest:revisionDigest,targetIdentity:{...staging},notBeforeMs:500,expiresAtMs:2000},
    evidence:{state:'verified',level:'VERIFIED',identity:{...staging},issuedAtMs:900,expiresAtMs:1100}};
  return {request,context,production,staging};
}
export function useProduction(f) {
  f.request.environment='production'; f.context.grant.environment='production';
  f.context.grant.targetIdentity={...f.production}; f.context.evidence.identity={...f.production};
}
export function useOperation(f,operation) {
  f.request.operation=operation; f.context.grant.operation=operation;
  if(operation!=='apply_reviewed_migration'){delete f.request.artifactDigest;delete f.context.grant.artifactDigest;}
}
