import assert from 'node:assert/strict';
import {mkdtemp,writeFile,readFile,rm,symlink} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {Result} from '@nexotiva/nexotarget-schemas';
import {evaluateAction,encodeActionOutputs,writeActionOutputs} from '../packages/cli/dist/github-action.js';
import {runCli} from '../packages/cli/dist/index.js';

const trusted={GITHUB_ACTIONS:'true',RUNNER_ENVIRONMENT:'github-hosted',GITHUB_EVENT_NAME:'push',
  GITHUB_REF_TYPE:'branch',GITHUB_REF_PROTECTED:'true',GITHUB_REF:'refs/heads/fixture',
  NX_ACTION_ENVIRONMENT:'staging',NX_ACTION_RESOURCE:'db',NX_ACTION_OPERATION:'read_metadata',NX_ACTION_LIVE:'true'};
const r=(patch={})=>({schemaVersion:1,decision:'ALLOW',reasonCode:'POLICY_MATCH',expectedEnvironment:'staging',
  resolvedEnvironment:'staging',mode:'enforce',protectionLevel:'verification',enforcement:false,
  executionPermitted:false,operationExecuted:false,exitCode:0,...patch});
const cli=(value,patch={})=>({stdout:JSON.stringify(value)+'\n',stderr:'',exitCode:value.exitCode,...patch});
const noCall=async()=>{assert.fail('CLI must not be invoked');};
const checkDeny=(report,code,reason,exit=2)=>{
  assert.equal(report.actionCode,code);assert.equal(report.result.decision,'DENY');
  assert.equal(report.result.reasonCode,reason);assert.equal(report.result.exitCode,exit);
  assert.equal(Result.safeParse(report.result).success,true);
  assert.equal(report.result.executionPermitted,false);assert.equal(report.result.operationExecuted,false);
};
async function outputFixture(fn){
  const dir=await mkdtemp(join(tmpdir(),'nexotarget-action-'));
  try{
    const path=join(dir,'output');await writeFile(path,'',{flag:'wx',mode:0o600});
    await fn(path,dir);
  }finally{await rm(dir,{recursive:true,force:true});}
}
export function registerActionCases(test){
  test('Action rejects PR, privileged PR, indirect, unprotected, tag and non-hosted contexts before CLI',async()=>{
    for(const patch of [
      {GITHUB_EVENT_NAME:'pull_request'},{GITHUB_EVENT_NAME:'pull_request_target'},{GITHUB_EVENT_NAME:'workflow_run'},
      {GITHUB_EVENT_NAME:'repository_dispatch'},{GITHUB_EVENT_NAME:'schedule'},{GITHUB_REF_PROTECTED:'false'},
      {GITHUB_REF_TYPE:'tag',GITHUB_REF:'refs/tags/v1'},{GITHUB_REF:'refs/pull/1/merge'},
      {RUNNER_ENVIRONMENT:'self-hosted'},{GITHUB_ACTIONS:'false'},{GITHUB_REF:undefined}
    ])checkDeny(await evaluateAction({...trusted,...patch},noCall),'UNTRUSTED_WORKFLOW','INVALID_TRUSTED_CONTEXT');
  });
  test('Action accepts only trusted protected push or manual dispatch and forces enforce JSON arguments',async()=>{
    for(const event of ['push','workflow_dispatch']){
      let calls=0;
      const report=await evaluateAction({...trusted,GITHUB_EVENT_NAME:event,NX_ACTION_MODE:'observe',NX_ACTION_CONFIG:'/ignored',NX_ACTION_ACTUAL_HANDLE:'ignored'},async args=>{
        calls++;assert.deepEqual(args,['check','--environment','staging','--resource','db','--operation','read_metadata','--mode','enforce','--format','json','--live']);
        return cli(r());
      });
      assert.equal(calls,1);assert.equal(report.actionCode,'CHECK_RESULT');assert.equal(report.result.exitCode,0);
    }
  });
  test('Action rejects malformed and injection-shaped inputs without echo or CLI',async()=>{
    for(const patch of [
      {NX_ACTION_ENVIRONMENT:'bogus'},{NX_ACTION_RESOURCE:'db\nforged-output=1'},
      {NX_ACTION_RESOURCE:'$(touch /tmp/forged)'},{NX_ACTION_RESOURCE:undefined},{NX_ACTION_OPERATION:'destructive'},
      {NX_ACTION_OPERATION:'run'},{NX_ACTION_LIVE:'TRUE'},{NX_ACTION_ARTIFACT_DIGEST:'a'.repeat(64)},
      {NX_ACTION_OPERATION:'apply_reviewed_migration'},{NX_ACTION_OPERATION:'apply_reviewed_migration',NX_ACTION_ARTIFACT_DIGEST:'invalid'}
    ]){
      const report=await evaluateAction({...trusted,...patch},noCall);checkDeny(report,'INVALID_INPUT','INVALID_REQUEST');
      assert.ok(!encodeActionOutputs(report).includes('forged'));
    }
  });
  test('Action rejects production before CLI',async()=>{
    checkDeny(await evaluateAction({...trusted,NX_ACTION_ENVIRONMENT:'production'},noCall),'INVALID_INPUT','PRODUCTION_PROTECTED',1);
  });
  test('Action binds reviewed digest to migration advisory request',async()=>{
    const digest='b'.repeat(64);
    const report=await evaluateAction({...trusted,NX_ACTION_OPERATION:'apply_reviewed_migration',NX_ACTION_ARTIFACT_DIGEST:digest},async args=>{
      assert.deepEqual(args.slice(-3),['--artifact-digest',digest,'--live']);return cli(r());
    });
    assert.equal(report.result.decision,'ALLOW');
    assert.equal(report.result.executionPermitted,false);
  });
  test('Action preserves mismatch and approval-required as nonzero refusals',async()=>{
    const deny=r({decision:'DENY',reasonCode:'TARGET_MISMATCH',resolvedEnvironment:'development',exitCode:1});
    checkDeny(await evaluateAction(trusted,async()=>cli(deny)),'CHECK_RESULT','TARGET_MISMATCH',1);
    const approval=r({decision:'APPROVAL_REQUIRED',reasonCode:'APPROVAL_REQUIRED',exitCode:1});
    const report=await evaluateAction(trusted,async()=>cli(approval));
    assert.equal(report.actionCode,'CHECK_RESULT');assert.equal(report.result.decision,'APPROVAL_REQUIRED');assert.equal(report.result.exitCode,1);
  });
  test('Action rejects an apparent ALLOW in offline mode',async()=>{
    const report=await evaluateAction({...trusted,NX_ACTION_LIVE:'false'},async args=>{
      assert.ok(!args.includes('--live'));return cli(r());
    });
    checkDeny(report,'INVALID_CHECK_RESULT','VERIFICATION_FAILED');
  });
  test('Action real offline CLI denies missing configuration and never probes',async()=>{
    let calls=0;const ports={now:()=>Date.now(),neonGet:async()=>{calls++;throw Error('unexpected');},probe:async()=>{calls++;throw Error('unexpected');}};
    const report=await evaluateAction({...trusted,NX_ACTION_LIVE:'false'},args=>runCli(args,{env:{},nodeVersion:'24.0.0',ports}));
    checkDeny(report,'CHECK_RESULT','INVALID_TRUSTED_CONTEXT');assert.equal(calls,0);
  });
  test('Action refuses invalid, contradictory, oversized and noisy CLI results',async()=>{
    for(const value of [
      cli(r({mode:'observe'})),cli(r({resolvedEnvironment:'development'})),cli(r({expectedEnvironment:'development'})),
      cli(r({reasonCode:'TARGET_MISMATCH'})),cli(r({operationExecuted:true})),cli(r({executionPermitted:true})),
      cli(r({decision:'DENY',reasonCode:'POLICY_DENY'})),cli(r(),{exitCode:1}),
      cli(r(),{stderr:'private error'}),cli(r(),{stdout:'x'.repeat(8193)}),cli(r(),{stdout:'not json'}),
      cli(r({private:'secret-value'}))
    ])checkDeny(await evaluateAction(trusted,async()=>value),'INVALID_CHECK_RESULT','VERIFICATION_FAILED');
    checkDeny(await evaluateAction(trusted,async()=>{throw Error('private error');}),'INVALID_CHECK_RESULT','VERIFICATION_FAILED');
  });
  test('Action preserves canonical SDK error without request context',async()=>{
    const report=await evaluateAction(trusted,async()=>cli(r({decision:'DENY',reasonCode:'VERIFICATION_FAILED',expectedEnvironment:null,resolvedEnvironment:null,mode:null,exitCode:2})));
    checkDeny(report,'CHECK_RESULT','VERIFICATION_FAILED');
  });
  test('Action outputs contain only validated canonical data and existing runner file',()=>outputFixture(async path=>{
    const report=await evaluateAction(trusted,async()=>cli(r()));
    await writeActionOutputs(path,report);
    const actual=await readFile(path,'utf8');assert.equal(actual,encodeActionOutputs(report));
    const lines=actual.trimEnd().split('\n');assert.equal(lines.length,11);
    const values=Object.fromEntries(lines.map(line=>{const i=line.indexOf('=');return [line.slice(0,i),line.slice(i+1)];}));
    assert.equal(values['action-code'],'CHECK_RESULT');assert.equal(values['execution-permitted'],'false');assert.equal(values['operation-executed'],'false');
    assert.deepEqual(Result.parse(JSON.parse(values['result-json'])),report.result);
    assert.throws(()=>encodeActionOutputs({...report,actionCode:'x\nforged=1'}));
    assert.throws(()=>encodeActionOutputs({...report,result:{...report.result,reasonCode:'x\nforged=1'}}));
  }));
  test('Action output writer rejects missing, relative, directory and POSIX symlink paths',()=>outputFixture(async(path,dir)=>{
    const report=await evaluateAction(trusted,async()=>cli(r()));
    await assert.rejects(writeActionOutputs('relative',report));
    await assert.rejects(writeActionOutputs(join(dir,'missing'),report));
    await assert.rejects(writeActionOutputs(dir,report));
    if(process.platform!=='win32'){
      const link=join(dir,'link');await symlink(path,link);await assert.rejects(writeActionOutputs(link,report));
    }
    assert.equal(await readFile(path,'utf8'),'');
  }));
  test('Action binary publishes offline failure and nonzero exit without secrets',()=>outputFixture(async path=>{
    const bin=fileURLToPath(new URL('../packages/cli/dist/action-bin.js',import.meta.url));
    const child=spawnSync(process.execPath,[bin],{encoding:'utf8',shell:false,timeout:10000,
      env:{...trusted,NX_ACTION_LIVE:'false',GITHUB_OUTPUT:path,NEXOTARGET_STAGE_PASSWORD:'private-fixture-value',...(process.platform==='win32'&&process.env.SystemRoot?{SystemRoot:process.env.SystemRoot}:{})}});
    assert.equal(child.status,2);assert.equal(child.stderr,'');assert.match(child.stdout,/DENY \/ INVALID_TRUSTED_CONTEXT/);
    const out=await readFile(path,'utf8');assert.match(out,/decision=DENY/);assert.match(out,/exit-code=2/);
    assert.ok(!(child.stdout+out).includes('private-fixture-value'));
  }));
}
