import assert from 'node:assert/strict';
import {fixture,useProduction,useOperation} from './fixtures.mjs';
// Shared suite runs with Vitest in CI and node:test for offline bootstrap.
export function registerCoreCases(test, evaluate, baseline) {
  const cases=[
    ['legitimate migration intent','ALLOW','POLICY_MATCH',()=>{}],
    ['wrong target','DENY','TARGET_MISMATCH',f=>{f.context.evidence.identity=f.production;}],
    ['unregistered identity','DENY','TARGET_UNVERIFIED',f=>{f.context.evidence.identity.resourceId='unknown';}],
    ['wrong database in same endpoint','DENY','TARGET_UNVERIFIED',f=>{f.context.evidence.identity.databaseId='other';}],
    ['same environment wrong resource','DENY','TARGET_MISMATCH',f=>{const identity={...f.staging,resourceId:'second-db'}; f.context.policy.inventory.push({environment:'staging',resource:'other',identity});f.context.evidence.identity=identity;}],
    ['untrusted policy','DENY','POLICY_UNTRUSTED',f=>{f.context.policy.state='untrusted';}],
    ['unavailable policy','DENY','POLICY_UNTRUSTED',f=>{f.context.policy.state='unavailable';}],
    ['conflicting policy','DENY','POLICY_CONFLICT',f=>{f.context.policy.state='conflict';}],
    ['duplicate logical resource','DENY','POLICY_CONFLICT',f=>{f.context.policy.inventory.push({...f.context.policy.inventory[0],identity:{...f.staging,resourceId:'another'}});}],
    ['duplicate identity','DENY','POLICY_CONFLICT',f=>{f.context.policy.inventory.push({environment:'development',resource:'db',identity:f.staging});}],
    ['explicit deny precedes approval','DENY','POLICY_DENY',f=>{f.context.policy.denyOperations.push(f.request.operation);f.context.policy.approvalOperations.push(f.request.operation);}],
    ['scope environment cannot be widened','DENY','SCOPE_MISMATCH',f=>{f.request.environment='production';}],
    ['scope resource cannot be widened','DENY','SCOPE_MISMATCH',f=>{f.request.resource='other';}],
    ['principal mismatch','DENY','SCOPE_MISMATCH',f=>{f.context.principalId='different';}],
    ['policy revision changed','DENY','SCOPE_MISMATCH',f=>{f.context.policy.revisionDigest='c'.repeat(64);}],
    ['authorized identity changed','DENY','SCOPE_MISMATCH',f=>{f.context.grant.targetIdentity=f.production;}],
    ['grant expiry','DENY','SCOPE_MISMATCH',f=>{f.context.grant.expiresAtMs=f.context.nowMs;}],
    ['grant not active','DENY','SCOPE_MISMATCH',f=>{f.context.grant.notBeforeMs=f.context.nowMs+1;}],
    ['artifact mismatch','DENY','ARTIFACT_MISMATCH',f=>{f.request.artifactDigest='c'.repeat(64);}],
    ['artifact missing','DENY','ARTIFACT_MISMATCH',f=>{delete f.request.artifactDigest;}],
    ['artifact forbidden for metadata','DENY','ARTIFACT_MISMATCH',f=>{useOperation(f,'read_metadata');f.request.artifactDigest='a'.repeat(64);}],
    ['unverified evidence','DENY','TARGET_UNVERIFIED',f=>{f.context.evidence={state:'unverified'};}],
    ['provider timeout','DENY','VERIFICATION_FAILED',f=>{f.context.evidence={state:'unavailable'};}],
    ['conflicting evidence','DENY','EVIDENCE_CONFLICT',f=>{f.context.evidence={state:'conflict'};}],
    ['expired evidence','DENY','EVIDENCE_EXPIRED',f=>{f.context.evidence.expiresAtMs=f.context.nowMs;}],
    ['future evidence','DENY','EVIDENCE_EXPIRED',f=>{f.context.evidence.issuedAtMs=f.context.nowMs+1;}],
    ['invalid evidence interval','DENY','EVIDENCE_EXPIRED',f=>{f.context.evidence.issuedAtMs=1100;f.context.evidence.expiresAtMs=1099;}],
    ['evidence beyond maximum age','DENY','EVIDENCE_EXPIRED',f=>{f.context.policy.maxEvidenceAgeMs=50;}],
    ['production mutation denied','DENY','PRODUCTION_PROTECTED',useProduction],
    ['production read requires approval','APPROVAL_REQUIRED','APPROVAL_REQUIRED',f=>{useProduction(f);useOperation(f,'read_metadata');}],
    ['staging metadata eligible','ALLOW','POLICY_MATCH',f=>useOperation(f,'read_metadata')],
    ['restrictive policy requires approval','APPROVAL_REQUIRED','APPROVAL_REQUIRED',f=>{f.context.policy.approvalOperations.push(f.request.operation);}],
    ...['destructive','deploy','privilege','financial','unknown'].map(op=>['unsupported '+op,'DENY','UNSUPPORTED_OPERATION',f=>useOperation(f,op)]),
  ];
  for(const [name,decision,reason,mutate] of cases) test(name,()=>{
    const f=fixture(); mutate(f); const before=JSON.stringify(f);const out=evaluate(f.request,f.context);
    assert.equal(out.decision,decision);assert.equal(out.reasonCode,reason);
    assert.equal(out.enforcement,false);assert.equal(out.executionPermitted,false);assert.equal(out.operationExecuted,false);
    assert.equal(JSON.stringify(f),before);assert.deepEqual(evaluate(f.request,f.context),out);
    assert.ok(!JSON.stringify(out).includes(f.context.principalId));
    assert.ok(!JSON.stringify(out).includes('db-stage'));assert.ok(!JSON.stringify(out).includes('a'.repeat(64)));
  });
  test('observe has consultative denial and exit 0',()=>{const f=fixture();f.request.mode='observe';f.context.evidence.identity=f.production; const out=evaluate(f.request,f.context);assert.equal(out.decision,'DENY');assert.equal(out.exitCode,0);assert.equal(out.enforcement,false);});
  test('mandatory verification failure exits 2 even in observe',()=>{const f=fixture();f.request.mode='observe';f.context.evidence={state:'unavailable'};assert.equal(evaluate(f.request,f.context).exitCode,2);});
  test('enforce denial exits 1',()=>{const f=fixture();f.context.evidence.identity=f.production;assert.equal(evaluate(f.request,f.context).exitCode,1);});
  test('allow is not authorization',()=>{const f=fixture();const out=evaluate(f.request,f.context);assert.equal(out.exitCode,0);assert.equal(out.executionPermitted,false);});
  const A='ALLOW',P='APPROVAL_REQUIRED',D='DENY';
  const matrix={READ:[A,A,P],WRITE:[A,A,D],DESTRUCTIVE:[P,P,D],DEPLOY:[A,A,D],PRIVILEGE:[P,P,D],FINANCIAL:[D,D,D],UNKNOWN:[D,D,D]};
  for(const [op,values] of Object.entries(matrix)) ['development','staging','production'].forEach((env,i)=>test('baseline '+op+' '+env,()=>assert.equal(baseline(op,env),values[i])));
}
