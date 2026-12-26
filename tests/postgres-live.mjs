import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createDatabasePorts,createTargetResolver,canonicalIdentity,checkResolved,readGitContext} from '@nexotiva/nexotarget-sdk';
import {fixture} from './fixtures.mjs';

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
