import assert from 'node:assert/strict';
import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync,spawn,spawnSync} from 'node:child_process';
import {createDatabasePorts,createTargetResolver,canonicalIdentity,checkResolved,readGitContext,policyDigest} from '@nexotiva/nexotarget-sdk';
import {fixture} from './fixtures.mjs';
import {executionFixture} from './executor-fixtures.mjs';
import {ExecutionResult,Result,RunReport} from '@nexotiva/nexotarget-schemas';
import {startHookServer} from '../packages/cli/dist/claude-hook.js';
import {runCli} from '../packages/cli/dist/index.js';
import {post as postHook} from './claude-hook-cases.mjs';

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


// Phase 04.2: same isolated local probe clusters, no cloud or real GitHub secrets.
// Exercise the actual Action binary with an explicit synthetic runner context,
// separate protected config files and fresh independent fixture grants.
const actionDir=await mkdtemp(join(tmpdir(),'nexotarget-action-live-'));
try{
  const principalId='fixture-action-operator';
  const content={state:'trusted',maxEvidenceAgeMs:30000,
    inventory:[{environment:'staging',resource:'db',identity:canonicalIdentity(a)},{environment:'development',resource:'db',identity:canonicalIdentity(b)}],
    denyOperations:[],approvalOperations:[]};
  const policy={...content,revisionDigest:policyDigest(content)};
  const registrations=[{...a,passwordEnv:'NEXOTARGET_STAGE_PASSWORD'},{...b,passwordEnv:'NEXOTARGET_OTHER_PASSWORD'}];
  for(const [actualHandle,decision,reason,exit] of [['stage','ALLOW','POLICY_MATCH',0],['other','DENY','TARGET_MISMATCH',1]]){
    const path=join(actionDir,actualHandle+'.json'),out=join(actionDir,actualHandle+'.out'),now=Date.now();
    const grant={principalId,environment:'staging',resource:'db',operation:'read_metadata',policyRevisionDigest:policy.revisionDigest,
      targetIdentity:canonicalIdentity(a),notBeforeMs:now-1000,expiresAtMs:now+60000};
    await writeFile(path,JSON.stringify({schemaVersion:1,principalId,policy,grant,actualHandle,registrations}),{mode:0o600,flag:'wx'});
    await writeFile(out,'',{mode:0o600,flag:'wx'});
    const child=spawnSync(process.execPath,[resolve('packages/cli/dist/action-bin.js')],{shell:false,encoding:'utf8',timeout:40000,
      env:{GITHUB_ACTIONS:'true',RUNNER_ENVIRONMENT:'github-hosted',GITHUB_EVENT_NAME:'push',GITHUB_REF_TYPE:'branch',
        GITHUB_REF_PROTECTED:'true',GITHUB_REF:'refs/heads/fixture',GITHUB_OUTPUT:out,
        NX_ACTION_ENVIRONMENT:'staging',NX_ACTION_RESOURCE:'db',NX_ACTION_OPERATION:'read_metadata',NX_ACTION_LIVE:'true',
        NEXOTARGET_DISPOSABLE_ONLY:'YES',NEXOTARGET_OPERATOR_CONFIG:path,
        NEXOTARGET_STAGE_PASSWORD:required('NX_STAGE_PASSWORD'),NEXOTARGET_OTHER_PASSWORD:required('NX_OTHER_PASSWORD')}});
    assert.equal(child.status,exit);assert.equal(child.stderr,'');
    const lines=(await readFile(out,'utf8')).trimEnd().split('\n');
    const outputs=Object.fromEntries(lines.map(line=>{const i=line.indexOf('=');return [line.slice(0,i),line.slice(i+1)];}));
    const r=Result.parse(JSON.parse(outputs['result-json']));
    assert.equal(outputs['action-code'],'CHECK_RESULT');assert.equal(r.decision,decision);assert.equal(r.reasonCode,reason);
    assert.equal(r.executionPermitted,false);assert.equal(r.operationExecuted,false);assert.equal(r.exitCode,exit);
    // Phase 04.3: real loopback hook with the same independently enrolled,
    // restricted disposable local TLS probe. No Claude account or cloud calls.
    const server=await startHookServer({port:0,token:'a'.repeat(43),live:true,invoke:args=>runCli(args,{
      nodeVersion:process.versions.node,ports:createDatabasePorts(),env:{NEXOTARGET_DISPOSABLE_ONLY:'YES',NEXOTARGET_OPERATOR_CONFIG:path,
        NEXOTARGET_STAGE_PASSWORD:required('NX_STAGE_PASSWORD'),NEXOTARGET_OTHER_PASSWORD:required('NX_OTHER_PASSWORD')}})});
    try{
      const event={hook_event_name:'PreToolUse',tool_name:'mcp__nexotarget_lab__read_metadata',mcp_server:{name:'nexotarget_lab',source:'user'},tool_input:{environment:'staging',resource:'db'}};
      const reply=await postHook(server,event);
      assert.equal(reply.status,200);assert.equal(reply.body.hookSpecificOutput.permissionDecision,decision==='ALLOW'?'ask':'deny');
      assert.match(reply.body.hookSpecificOutput.permissionDecisionReason,new RegExp(reason));
    }finally{await new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});}
  }
  console.log('Claude hook: actual disposable PostgreSQL advisory ask and wrong-target denial over loopback confirmed');
  console.log('Action binary: actual disposable PostgreSQL ALLOW and wrong-target DENY, advisory flags and output file confirmed');
}finally{await rm(actionDir,{recursive:true,force:true});}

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
// Phase 04.4: the supported CLI supervises a fixed worker. Two independent
// operator processes race the same signed envelope; exactly one can commit.
// Preserve the Phase 03 reference worker as an additional replay regression.
const workerDir=await mkdtemp(join(tmpdir(),'nexotarget-executor-'));
let race;
try{
  const configPath=join(workerDir,'operator.json'),otherPath=join(workerDir,'other.json'),referencePath=join(workerDir,'reference.json');
  const {credentials:_,...operator}=ef.options;
  const raw={...operator,registrations:writers.map(t=>({...t,passwordEnv:t.handle==='stage'?'NEXOTARGET_STAGE_WRITER_PASSWORD':'NEXOTARGET_OTHER_WRITER_PASSWORD'}))};
  await writeFile(configPath,JSON.stringify({schemaVersion:1,...raw}),{mode:0o600,flag:'wx'});
  await writeFile(otherPath,JSON.stringify({schemaVersion:1,...raw,actualHandle:'other'}),{mode:0o600,flag:'wx'});
  await writeFile(referencePath,JSON.stringify(raw),{mode:0o600,flag:'wx'});
  const worker=(envelope,{reference=false,path=configPath}={})=>new Promise((ok,reject)=>{
    const args=reference?[resolve('examples/phase03-executor.mjs')]:[resolve('packages/cli/dist/bin.js'),'run','--execute','--format','json'];
    const child=spawn(process.execPath,args,{shell:false,stdio:['pipe','pipe','pipe'],env:{NEXOTARGET_DISPOSABLE_ONLY:'YES',
      NEXOTARGET_PROTECTED_RUN:'YES',NEXOTARGET_PHASE04_OPERATOR_CONFIG:path,NEXOTARGET_PHASE03_OPERATOR_CONFIG:referencePath,
      NEXOTARGET_STAGE_WRITER_PASSWORD:required('NX_STAGE_WRITER_PASSWORD'),NEXOTARGET_OTHER_WRITER_PASSWORD:required('NX_OTHER_WRITER_PASSWORD')}});
    let output='',stderr='';
    const timeout=setTimeout(()=>{child.kill();reject(Error('Worker timeout; fixture state must be reconciled'));},55000);
    child.stdout.on('data',s=>{output+=s;if(output.length>65536)child.kill();});
    child.stderr.on('data',s=>{stderr+=s;if(stderr.length>65536)child.kill();});
    child.on('error',()=>{clearTimeout(timeout);reject(Error('Worker launch failed'));});
    child.stdin.on('error',()=>{});
    child.on('close',code=>{clearTimeout(timeout);try{
      assert.equal(stderr,'');const json=JSON.parse(output);
      if(reference){const r=ExecutionResult.parse(json);assert.equal(code,r.exitCode);ok(r);return;}
      const report=RunReport.parse(json);assert.equal(report.handoff,'RESULT');assert.equal(code,report.exitCode);ok(report.execution);
    }catch(e){reject(Error('Worker did not return a protected result: '+String(e)));}});
    child.stdin.end(JSON.stringify(envelope));
  });
  const envelope={request:approved.request,artifact:approved.artifact,approval:approved.approval};
  const badRoute=await worker(envelope,{path:otherPath});
  assert.equal(badRoute.outcome,'BLOCKED');assert.equal(badRoute.verification?.reasonCode,'TARGET_MISMATCH');
  const badSignature=await worker({...envelope,approval:{...envelope.approval,signature:'A'.repeat(86)}});
  assert.equal(badSignature.reasonCode,'INVALID_APPROVAL');
  race=await Promise.all([worker(envelope),worker(envelope)]);
  const referenceReplay=await worker(envelope,{reference:true});assert.equal(referenceReplay.reasonCode,'APPROVAL_REPLAY');
  console.log('Protected CLI run: wrong target and forged approval denied, two supervised workers raced one approval, reference worker replay denied');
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
