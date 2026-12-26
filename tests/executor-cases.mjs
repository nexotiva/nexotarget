import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {generateKeyPairSync} from 'node:crypto';
import {MigrationArtifact,ExecutionResult} from '@nexotiva/nexotarget-schemas';
import {createProtectedExecutor,migrationDigest,approvalBytes,policyDigest} from '@nexotiva/nexotarget-sdk';
import {executionFixture} from './executor-fixtures.mjs';
const a={provider:'postgresql',handle:'stage',host:'stage.example.invalid',port:5432,database:'fixture_app',role:'nexotarget_executor',databaseOid:'12345',caFile:resolve('fictional-ca.pem'),caSha256:'a'.repeat(64),authorityId:'lab',endpointId:'ep-stage',systemIdentifier:'7123456789012345678'};
const b={...a,handle:'other',host:'other.example.invalid',endpointId:'ep-other',caSha256:'b'.repeat(64),systemIdentifier:'7123456789012345679'};
export function registerExecutorCases(test){
  test('canonical typed artifact digest binds semantics and rejects SQL/unsafe names',()=>{
    const artifact={schemaVersion:1,kind:'create_empty_table',table:'nx_example'};
    assert.equal(migrationDigest(artifact),migrationDigest({table:artifact.table,kind:artifact.kind,schemaVersion:1}));
    assert.notEqual(migrationDigest(artifact),migrationDigest({...artifact,table:'nx_other'}));
    for(const v of [{...artifact,sql:'select 1'},{...artifact,table:'nx_x; DROP TABLE x'},{...artifact,table:'public.x'},{...artifact,kind:'drop_table'}])assert.equal(MigrationArtifact.safeParse(v).success,false);
  });
  const cases=[
    ['raw SQL / extra field','INVALID_INPUT',o=>({artifact:{...o.artifact,sql:'select 1'}})],
    ['observe mode','UNSUPPORTED_OPERATION',o=>({request:{...o.request,mode:'observe'}})],
    ['production request','PRODUCTION_PROTECTED',o=>({request:{...o.request,environment:'production'}})],
    ['non-migration operation','UNSUPPORTED_OPERATION',o=>({request:{...o.request,operation:'destructive'}})],
    ['missing approval','INVALID_APPROVAL',()=>({approval:undefined})],
    ['tampered signature','INVALID_APPROVAL',o=>({approval:{...o.approval,signature:'A'.repeat(86)}})],
    ['tampered approval payload','INVALID_APPROVAL',o=>({approval:{...o.approval,payload:{...o.payload,grant:{...o.payload.grant,principalId:'attacker'}}}})],
    ['artifact substitution','INVALID_APPROVAL',o=>({artifact:{...o.artifact,table:'nx_other'}})],
    ['request digest substitution','INVALID_APPROVAL',o=>({request:{...o.request,artifactDigest:'0'.repeat(64)}})],
  ];
  for(const [label,reason,patch] of cases)test('executor rejects '+label+' before credentials',async()=>{
    let calls=0;const f=executionFixture([a,b],async()=>{calls++;return undefined;});
    const o=f.operation(),p={...o,...patch(o)};
    const r=await f.executor().execute(p.request,p.artifact,p.approval);
    assert.equal(r.reasonCode,reason);assert.equal(r.outcome,'BLOCKED');assert.equal(r.executionPermitted,false);assert.equal(r.operationExecuted,false);
    assert.equal(ExecutionResult.safeParse(r).success,true);assert.equal(calls,0);
  });
  for(const [label,grantPatch] of [
    ['expired',{notBeforeMs:1,expiresAtMs:2}],['future',{notBeforeMs:Date.now()+60000,expiresAtMs:Date.now()+120000}],
    ['overlong',{notBeforeMs:Date.now()-1000,expiresAtMs:Date.now()+600000}],
    ['wrong principal',{principalId:'someone-else'}],['wrong policy revision',{policyRevisionDigest:'0'.repeat(64)}],
    ['wrong target identity',{targetIdentity:{...a,provider:'postgresql',authorityId:'lab',resourceId:'unrelated',endpointId:'x',databaseId:'y'}}]
  ])test('executor rejects signed '+label+' grant before credentials',async()=>{
    let calls=0;const f=executionFixture([a,b],async()=>{calls++;return undefined;});
    const patch=label==='wrong target identity'?{targetIdentity:{provider:'postgresql',authorityId:'lab',resourceId:'unrelated',endpointId:'x',databaseId:'y'}}:grantPatch;
    const o=f.operation('nx_approved',patch),r=await f.executor().execute(o.request,o.artifact,o.approval);
    assert.equal(r.outcome,'BLOCKED');assert.equal(r.operationExecuted,false);assert.equal(calls,0);
  });
  test('executor rejects even a signed staging request routed to registered production',async()=>{
    let calls=0;const f=executionFixture([a,b],async()=>{calls++;return undefined;},{actualHandle:'other',otherEnvironment:'production'});
    const o=f.operation();const r=await f.executor().execute(o.request,o.artifact,o.approval);
    assert.equal(r.reasonCode,'PRODUCTION_PROTECTED');assert.equal(calls,0);
  });
  for(const policyPatch of [{denyOperations:['apply_reviewed_migration']},{approvalOperations:['apply_reviewed_migration']},{state:'untrusted'}])
    test('signed approval cannot override policy '+JSON.stringify(policyPatch),async()=>{
      let calls=0;const f=executionFixture([a,b],async()=>{calls++;return undefined;},{policyPatch});
      const o=f.operation();assert.equal((await f.executor().execute(o.request,o.artifact,o.approval)).outcome,'BLOCKED');assert.equal(calls,0);
    });
  test('executor verifies signature against configured independent public key',async()=>{
    let calls=0;const f=executionFixture([a,b],async()=>{calls++;return undefined;});
    const o=f.operation(),other=generateKeyPairSync('ed25519').publicKey.export({type:'spki',format:'pem'});
    assert.equal((await f.executor({approvalPublicKey:other}).execute(o.request,o.artifact,o.approval)).reasonCode,'INVALID_APPROVAL');assert.equal(calls,0);
  });
  test('operator config rejects modified policy, non-executor role and ambiguous registry',()=>{
    const f=executionFixture([a,b],async()=>undefined);
    assert.throws(()=>createProtectedExecutor({...f.options,policy:{...f.policy,maxEvidenceAgeMs:1}}));
    assert.throws(()=>createProtectedExecutor({...f.options,registrations:[{...a,role:'postgres'},b]}));
    assert.throws(()=>createProtectedExecutor({...f.options,registrations:[a,{...b,systemIdentifier:a.systemIdentifier}]}));
  });
  test('aborted protected request never reads credentials',async()=>{
    let calls=0;const f=executionFixture([a,b],async()=>{calls++;return undefined;});
    const o=f.operation(),c=new AbortController();c.abort();
    const r=await f.executor().execute(o.request,o.artifact,o.approval,c.signal);
    assert.equal(r.outcome,'FAILED');assert.equal(r.operationExecuted,false);assert.equal(calls,0);
  });
  test('canonical approval payload includes approval id and policy identity',()=>{
    const f=executionFixture([a,b],async()=>undefined),o=f.operation();
    assert.notDeepEqual(approvalBytes(o.payload),approvalBytes({...o.payload,approvalId:'00000000-0000-4000-8000-000000000001'}));
    const {revisionDigest,...content}=f.policy;assert.equal(policyDigest(content),revisionDigest);
  });
  test('execution results distinguish uncertain commit from a confirmed block',()=>{
    const base={schemaVersion:1,protectionLevel:'protected_executor',enforcement:true,verification:null,outcome:'INDETERMINATE',reasonCode:'COMMIT_UNCERTAIN',executionPermitted:true,operationExecuted:null,exitCode:2};
    assert.equal(ExecutionResult.safeParse(base).success,true);
    assert.equal(ExecutionResult.safeParse({...base,operationExecuted:false}).success,false);
  });
}
