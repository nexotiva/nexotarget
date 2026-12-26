import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync,spawn} from 'node:child_process';
import {createDatabasePorts,createTargetResolver,canonicalIdentity,checkResolved,readGitContext} from '@nexotiva/nexotarget-sdk';
import {fixture} from './fixtures.mjs';
import {executionFixture} from './executor-fixtures.mjs';
import {ExecutionResult} from '@nexotiva/nexotarget-schemas';

function required(key){const value=process.env[key];if(!value)throw Error('Missing disposable fixture setting');return value;}
function target(prefix,handle,port){return {provider:'postgresql',handle,host:'127.0.0.1',port,database:'fixture_app',role:'nexotarget_probe',databaseOid:required(prefix+'_OID'),caFile:required(prefix+'_CA'),caSha256:required(prefix+'_DIGEST'),authorityId:'ci-disposable',endpointId:'endpoint-'+handle,systemIdentifier:required(prefix+'_SYSTEM')};}
const a=target('NX_STAGE','stage',55431),b=target('NX_OTHER','other',55432);
const credentials=async handle=>({password:required(handle==='stage'?'NX_STAGE_PASSWORD':'NX_OTHER_PASSWORD')});
const ports=createDatabasePorts();
const build=entries=>createTargetResolver(entries,credentials,ports,{timeoutMs:15000});
const resolver=build([a,b]);
for(const t of [a,b]){
  const e=await resolver.resolve(t.handle);
  assert.equal(e.state,'verified','real TLS metadata probe did not verify');
  assert.deepEqual(e.identity,canonicalIdentity(t));
}
assert.deepEqual(await build([{...a,caFile:b.caFile,caSha256:b.caSha256}]).resolve('stage'),{state:'unavailable'},'wrong CA must fail TLS');
assert.deepEqual(await build([{...a,databaseOid:'1'}]).resolve('stage'),{state:'conflict'},'wrong database OID must fail');
assert.deepEqual(await build([{...a,systemIdentifier:b.systemIdentifier}]).resolve('stage'),{state:'conflict'},'wrong instance identifier must fail');
assert.deepEqual(await build([{...a,caSha256:'0'.repeat(64)}]).resolve('stage'),{state:'unavailable'},'changed CA bytes must fail');
assert.deepEqual(await build([{...a,role:'nexotarget_nobind'}]).resolve('stage'),{state:'unavailable'},'unbound authentication must fail even with a valid certificate');
assert.deepEqual(await createTargetResolver([a],async()=>({password:'invalid-fixture-password'}),ports,{timeoutMs:10000}).resolve('stage'),{state:'unavailable'},'wrong password must fail');
const f=fixture(), now=Date.now();
f.context.policy.inventory=[{environment:'staging',resource:'db',identity:canonicalIdentity(a)},{environment:'production',resource:'db',identity:canonicalIdentity(b)}];
f.context.policy.maxEvidenceAgeMs=30000;
f.context.grant={...f.context.grant,targetIdentity:canonicalIdentity(a),notBeforeMs:now-1000,expiresAtMs:now+60000};
const {evidence,nowMs,...ctx}=f.context;
const match=await checkResolved(f.request,ctx,resolver,'stage');
assert.equal(match.decision,'ALLOW');assert.equal(match.executionPermitted,false);
const mismatch=await checkResolved(f.request,ctx,resolver,'other');
assert.equal(mismatch.reasonCode,'TARGET_MISMATCH');assert.equal(mismatch.resolvedEnvironment,'production');assert.equal(mismatch.operationExecuted,false);
console.log('Real PostgreSQL: matching identity and wrong-target denial passed (advisory only)');

// Phase 03: separate least-privileged writer. Test signer is ephemeral and
// only exists in this disposable fixture, never in the SDK.
const writers=[{...a,role:'nexotarget_executor'},{...b,role:'nexotarget_executor'}];
const writerCredentials=async handle=>({password:required(handle==='stage'?'NX_STAGE_WRITER_PASSWORD':'NX_OTHER_WRITER_PASSWORD')});
const ef=executionFixture(writers,writerCredentials);
const approved=ef.operation();
const execute=(instance,o)=>instance.execute(o.request,o.artifact,o.approval);
const wrong=await execute(ef.executor({actualHandle:'other'}),approved);
assert.equal(wrong.outcome,'BLOCKED');assert.equal(wrong.verification?.reasonCode,'TARGET_MISMATCH');assert.equal(wrong.operationExecuted,false);
const forged=await execute(ef.executor(),{...approved,approval:{...approved.approval,signature:'A'.repeat(86)}});
assert.equal(forged.reasonCode,'INVALID_APPROVAL');
const badCa=await execute(ef.executor({registrations:[{...writers[0],caFile:b.caFile,caSha256:b.caSha256}]}),approved);
assert.equal(badCa.outcome,'FAILED');assert.equal(badCa.operationExecuted,false);
// Two separate connections race the same approval. Exactly one may commit.
// Exercise the operator worker in a separate process as one of the two contenders.
const workerDir=await mkdtemp(join(tmpdir(),'nexotarget-executor-'));
let race;
try{
  const configPath=join(workerDir,'operator.json');
  const {credentials:_,...operator}=ef.options;
  await writeFile(configPath,JSON.stringify({...operator,registrations:writers.map(t=>({...t,passwordEnv:t.handle==='stage'?'NEXOTARGET_STAGE_WRITER_PASSWORD':'NEXOTARGET_OTHER_WRITER_PASSWORD'}))}),{mode:0o600,flag:'wx'});
  const worker=(envelope)=>new Promise((ok,reject)=>{
    const child=spawn(process.execPath,[resolve('examples/phase03-executor.mjs')],{shell:false,stdio:['pipe','pipe','pipe'],env:{NEXOTARGET_DISPOSABLE_ONLY:'YES',NEXOTARGET_PHASE03_OPERATOR_CONFIG:configPath,NEXOTARGET_STAGE_WRITER_PASSWORD:required('NX_STAGE_WRITER_PASSWORD'),NEXOTARGET_OTHER_WRITER_PASSWORD:required('NX_OTHER_WRITER_PASSWORD')}});
    let output='',stderr='';
    const timeout=setTimeout(()=>{child.kill();reject(Error('Worker timeout'));},35000);
    child.stdout.on('data',s=>{output+=s;if(output.length>65536)child.kill();});
    child.stderr.on('data',s=>{stderr+=s;if(stderr.length>65536)child.kill();});
    child.on('error',()=>{clearTimeout(timeout);reject(Error('Worker launch failed'));});
    child.stdin.on('error',()=>{});
    child.on('close',code=>{clearTimeout(timeout);try{assert.equal(stderr,'');const r=JSON.parse(output);assert.equal(code,r.exitCode);ok(r);}catch{reject(Error('Worker did not return a protected result'));}});
    child.stdin.end(JSON.stringify(envelope));
  });
  const envelope={request:approved.request,artifact:approved.artifact,approval:approved.approval};
  race=await Promise.all([worker(envelope),execute(ef.executor(),approved)]);
}finally{await rm(workerDir,{recursive:true,force:true});}
assert.equal(race.filter(r=>r.outcome==='COMMITTED').length,1,JSON.stringify(race));
assert.equal(race.filter(r=>r.reasonCode==='APPROVAL_REPLAY').length,1,JSON.stringify(race));
for(const r of race)assert.equal(ExecutionResult.safeParse(r).success,true);
const replay=await execute(ef.executor(),approved);
assert.equal(replay.reasonCode,'APPROVAL_REPLAY');assert.equal(replay.operationExecuted,false);
// A fresh approval targeting an already-existing table cannot create it again;
// failure after dispatch is conservatively indeterminate, and ledger must roll back.
const duplicate=await execute(ef.executor(),ef.operation());
assert.equal(duplicate.outcome,'INDETERMINATE');assert.equal(duplicate.operationExecuted,null);
console.log('Protected executor: wrong target/forgery/TLS blocked; one commit, concurrent and subsequent replay denied; duplicate DDL handled without retry');

const workspace=await mkdtemp(join(tmpdir(),'nexotarget-git-'));
try{
  const gitPath=required('NX_GIT');
  const run=(...args)=>execFileSync(gitPath,args,{cwd:workspace,stdio:'ignore',env:{...process.env,GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null'}});
  run('init','--initial-branch=fixture');run('config','user.name','Disposable Fixture');run('config','user.email','fixture@example.invalid');
  await writeFile(join(workspace,'file.txt'),'fixture\n');run('add','file.txt');run('commit','-m','fixture');
  const options={gitPath,workspace,repository:'ci-fixture'};
  const clean=await readGitContext(options);assert.equal(clean.state,'available');assert.equal(clean.branch,'fixture');assert.equal(clean.dirty,false);
  await writeFile(join(workspace,'file.txt'),'changed\n');const dirty=await readGitContext(options);assert.equal(dirty.state,'available');assert.equal(dirty.dirty,true);
  run('checkout','--detach');assert.equal((await readGitContext(options)).branch,null);
  run('config','filter.demo.clean','false');assert.deepEqual(await readGitContext(options),{state:'unavailable'});
  console.log('Disposable Git context: clean, dirty, detached, unsafe filter rejection passed');
}finally{await rm(workspace,{recursive:true,force:true});}
