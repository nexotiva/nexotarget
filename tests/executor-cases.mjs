import assert from 'node:assert/strict';
import {resolve,join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdtemp,open,rename,rm,symlink} from 'node:fs/promises';
import {readOperatorConfig,readConfigFromHandle} from '../examples/operator-config.mjs';
import {generateKeyPairSync} from 'node:crypto';
import {MigrationArtifact,ExecutionResult} from '@nexotiva/nexotarget-schemas';
import {createProtectedExecutor,migrationDigest,approvalBytes,policyDigest} from '@nexotiva/nexotarget-sdk';
import {executionFixture} from './executor-fixtures.mjs';
const a={provider:'postgresql',handle:'stage',host:'stage.example.invalid',port:5432,database:'fixture_app',role:'nexotarget_executor',databaseOid:'12345',caFile:resolve('fictional-ca.pem'),caSha256:'a'.repeat(64),authorityId:'lab',endpointId:'ep-stage',systemIdentifier:'7123456789012345678'};
const b={...a,handle:'other',host:'other.example.invalid',endpointId:'ep-other',caSha256:'b'.repeat(64),systemIdentifier:'7123456789012345679'};
// Exclusive creation and all subsequent writes/metadata changes use a descriptor.
async function createConfigFile(path,content,mode=0o600){
  const handle=await open(path,'wx',0o600);
  try{
    await handle.writeFile(content);
    if(process.platform!=='win32'&&mode!==0o600)await handle.chmod(mode);
  }finally{await handle.close();}
}
async function configFixture(fn){
  const dir=await mkdtemp(join(tmpdir(),'nexotarget-config-'));
  try{await fn(dir);}finally{await rm(dir,{recursive:true,force:true});}
}
export function registerExecutorCases(test){
  test('operator config reads valid protected JSON and closes the file',()=>configFixture(async dir=>{
    const path=join(dir,'operator.json'),value={principalId:'fixture',registrations:[]};
    await createConfigFile(path,JSON.stringify(value));
    assert.deepEqual(await readOperatorConfig(path),value);
    await rename(path,join(dir,'renamed.json'));
  }));
  test('operator config rejects relative path, directory, empty and invalid content',()=>configFixture(async dir=>{
    await assert.rejects(readOperatorConfig('relative.json'));
    await assert.rejects(readOperatorConfig(dir));
    for(const [i,content] of ['', 'null', '[]', '{broken',Buffer.from([0xff,0xfe])].entries()){
      const path=join(dir,'bad-'+i+'.json');await createConfigFile(path,content);
      await assert.rejects(readOperatorConfig(path));
    }
  }));
  test('operator config enforces the exact byte limit',()=>configFixture(async dir=>{
    const path=join(dir,'operator.json');
    const value={v:'x'.repeat(131072-8)};
    const json=JSON.stringify(value);assert.equal(Buffer.byteLength(json),131072);
    await createConfigFile(path,json);
    assert.deepEqual(await readOperatorConfig(path),value);
    const oversized=join(dir,'oversized.json');
    await createConfigFile(oversized,json+' ');
    await assert.rejects(readOperatorConfig(oversized));
  }));
  test('operator config reads the opened descriptor, not a substituted pathname',()=>configFixture(async dir=>{
    const path=join(dir,'operator.json'),original={principalId:'trusted'};
    const replacement=join(dir,'replacement.json');
    await createConfigFile(path,JSON.stringify(original));
    await createConfigFile(replacement,JSON.stringify({principalId:'replacement'}));
    const handle=await open(path,'r');
    try{
      // Windows may prohibit rename of an open file; the POSIX race regression
      // deterministically replaces the pathname while retaining the original inode.
      if(process.platform!=='win32'){
        // Both files already exist in the private fixture directory. Rename atomically;
        // do not recreate a pathname after checking/moving it.
        await rename(replacement,path);
      }
      assert.deepEqual(await readConfigFromHandle(handle),original);
    }finally{await handle.close();}
  }));
  test('operator config rejects changed or growing file during descriptor read',()=>configFixture(async dir=>{
    const path=join(dir,'operator.json');
    await createConfigFile(path,'{"principalId":"trusted"}');
    const handle=await open(path,'r+');let changed=false;
    try{
      // Deterministic concurrent modification after the first descriptor stat.
      const wrapped={stat:async options=>{const info=await handle.stat(options);if(!changed){changed=true;await handle.truncate(131073);}return info;},read:handle.read.bind(handle)};
      await assert.rejects(readConfigFromHandle(wrapped));
    }finally{await handle.close();}
  }));
  test('operator config rejects POSIX symlinks and shared writable files',()=>configFixture(async dir=>{
    if(process.platform==='win32')return; // Windows requires protected path ACLs.
    const path=join(dir,'operator.json'),link=join(dir,'link.json');
    await createConfigFile(path,'{}');
    await symlink(path,link);
    await assert.rejects(readOperatorConfig(link));
    const writable=join(dir,'writable.json');
    await createConfigFile(writable,'{}',0o666);
    await assert.rejects(readOperatorConfig(writable));
  }));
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
  test('Executor refuses absent and invalid credentials after approval, without opening a session',async()=>{
    for(const creds of [undefined,{}, {password:''},{password:'fixture\nsecret'}]){
      let calls=0;const f=executionFixture([a,b],async()=>{calls++;return creds;});
      const o=f.operation(),r=await f.executor().execute(o.request,o.artifact,o.approval);
      assert.equal(calls,1);assert.equal(r.outcome,'BLOCKED');assert.equal(r.reasonCode,'TARGET_UNVERIFIED');
      assert.equal(r.operationExecuted,false);assert.equal(ExecutionResult.safeParse(r).success,true);
    }
  });
  test('Executor credential-reader failure is redacted and never retried',async()=>{
    let calls=0;const f=executionFixture([a,b],async()=>{calls++;throw Error('private-fixture-canary');});
    const o=f.operation(),r=await f.executor().execute(o.request,o.artifact,o.approval);
    assert.equal(calls,1);assert.equal(r.outcome,'FAILED');assert.equal(r.operationExecuted,false);
    assert.equal(JSON.stringify(r).includes('private-fixture-canary'),false);
  });
}
