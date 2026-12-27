import assert from 'node:assert/strict';
import {Readable} from 'node:stream';
import {mkdtemp,writeFile,rm,readdir,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {executionFixture} from './executor-fixtures.mjs';
import {mutationSeeds,seeded,asciiId,hexDigest,illegalId,boundedInt} from './adversarial-inputs.mjs';
import {RunReport,ExecutionResult} from '@nexotiva/nexotarget-schemas';
import {runProtected,formatRunReport} from '../packages/cli/dist/protected-run.js';
import {runCli} from '../packages/cli/dist/index.js';
const stream=x=>Readable.from([Buffer.from(JSON.stringify(x),'utf8')]);
const noLaunch=async()=>assert.fail('Unexpected worker handoff');
const target=(handle,port,id)=>({provider:'postgresql',handle,host:'127.0.0.1',port,database:'fixture_app',role:'nexotarget_executor',
  databaseOid:'16384',caFile:join(tmpdir(),'fixture-'+handle+'.pem'),caSha256:id.repeat(64),authorityId:'fixture',endpointId:'ep-'+handle,systemIdentifier:'123'+port});
const registrations=[target('stage',55431,'a'),target('other',55432,'b')];
const v={schemaVersion:1,decision:'ALLOW',reasonCode:'POLICY_MATCH',expectedEnvironment:'staging',resolvedEnvironment:'staging',mode:'enforce',
  protectionLevel:'verification',enforcement:false,executionPermitted:false,operationExecuted:false,exitCode:0};
const committed={schemaVersion:1,protectionLevel:'protected_executor',enforcement:true,verification:v,outcome:'COMMITTED',
  reasonCode:'COMMIT_CONFIRMED',executionPermitted:true,operationExecuted:true,exitCode:0};
const blocked={...committed,verification:null,outcome:'BLOCKED',reasonCode:'INVALID_APPROVAL',executionPermitted:false,operationExecuted:false,exitCode:1};
const uncertain={...committed,outcome:'INDETERMINATE',reasonCode:'COMMIT_UNCERTAIN',operationExecuted:null,exitCode:2};
const reply=(r,patch={})=>({stdout:JSON.stringify(r),stderr:'',exitCode:r.exitCode,...patch});
const noSubmit=(r,reason)=>{RunReport.parse(r);assert.equal(r.handoff,'NOT_SUBMITTED');assert.equal(r.reasonCode,reason);assert.equal(r.operationExecuted,false);assert.equal(r.exitCode,2);};
const lost=r=>{RunReport.parse(r);assert.equal(r.handoff,'UNCONFIRMED');assert.equal(r.operationExecuted,null);assert.match(formatRunReport(r,false),/Do not retry/);};

async function fixture(fn,patch=x=>x){
  const dir=await mkdtemp(join(tmpdir(),'nx-run-'));
  try{
    const ef=executionFixture(registrations,async()=>undefined),{request,artifact,approval}=ef.operation();
    const raw=patch({schemaVersion:1,principalId:ef.options.principalId,policy:ef.policy,actualHandle:'stage',approvalPublicKey:ef.options.approvalPublicKey,
      registrations:registrations.map(t=>({...t,passwordEnv:t.handle==='stage'?'NEXOTARGET_STAGE_WRITER_PASSWORD':'NEXOTARGET_OTHER_WRITER_PASSWORD'}))});
    const path=join(dir,'operator.json');
    await writeFile(path,JSON.stringify(raw),{mode:0o600,flag:'wx'});
    const env={NEXOTARGET_PHASE04_OPERATOR_CONFIG:path,NEXOTARGET_DISPOSABLE_ONLY:'YES',NEXOTARGET_PROTECTED_RUN:'YES',
      NEXOTARGET_STAGE_WRITER_PASSWORD:'fixture-private-stage',NEXOTARGET_OTHER_WRITER_PASSWORD:'fixture-private-other',
      NEXOTARGET_UNUSED_API_KEY:'fixture-unused',NODE_OPTIONS:'--require untrusted.cjs',NEXOTARGET_SIGNING_KEY:'fixture-signer'};
    await fn({request,artifact,approval},env,raw);
  }finally{await rm(dir,{recursive:true,force:true});}
}
export function registerProtectedRunCases(test){
  test('Protected CLI requires explicit execute and separate operator opt-in; no input read',async()=>{
    const o=await runCli(['run']);assert.equal(o.exitCode,2);
    const child=spawnSync(process.execPath,[fileURLToPath(new URL('../packages/cli/dist/bin.js',import.meta.url)),'run','--execute','--format','json'],
      {encoding:'utf8',env:process.platform==='win32'?{SystemRoot:process.env.SystemRoot??'C:\\Windows'}:{},input:'',timeout:10000,shell:false});
    assert.equal(child.status,2,child.stderr);noSubmit(JSON.parse(child.stdout),'OPERATOR_OPT_IN_REQUIRED');
  });
  test('Run refuses absent opt-in, TLS override and relative operator config before reading',async()=>{
    for(const env of [{},{NEXOTARGET_PROTECTED_RUN:'YES',NEXOTARGET_DISPOSABLE_ONLY:'YES',NEXOTARGET_PHASE04_OPERATOR_CONFIG:'relative.json'},
      {NEXOTARGET_PROTECTED_RUN:'YES',NEXOTARGET_DISPOSABLE_ONLY:'YES',NEXOTARGET_PHASE04_OPERATOR_CONFIG:join(tmpdir(),'x.json'),NODE_TLS_REJECT_UNAUTHORIZED:'0'}])
      noSubmit(await runProtected(env,stream({}),noLaunch),'OPERATOR_OPT_IN_REQUIRED');
  });
  test('Run accepts only exact typed envelope, bounded UTF-8 and no injected configuration',()=>fixture(async(e,env)=>{
    for(const input of [{...e,operator:{}},{...e,request:{...e.request,actualHandle:'other'}},{...e,artifact:{...e.artifact,sql:'secret'}},
      {...e,approval:{...e.approval,signature:'short'}},null])noSubmit(await runProtected(env,stream(input),noLaunch),'INVALID_ENVELOPE');
    for(const input of [Buffer.alloc(65537,97),Buffer.from([0xff]),Buffer.from('{')])
      noSubmit(await runProtected(env,Readable.from([input]),noLaunch),'INVALID_ENVELOPE');
  }));
  test('Run rejects unsupported operations, observe mode and production before handoff',()=>fixture(async(e,env)=>{
    for(const patch of [{environment:'production'},{mode:'observe'},{operation:'read_metadata'}])
      noSubmit(await runProtected(env,stream({...e,request:{...e.request,...patch}}),noLaunch),'UNSUPPORTED_REQUEST');
  }));
  test('Run rejects unsafe or incomplete operator configuration and missing writer secret',async()=>{
    await fixture(async(e,env)=>noSubmit(await runProtected({...env,NEXOTARGET_STAGE_WRITER_PASSWORD:undefined},stream(e),noLaunch),'INVALID_OPERATOR_CONFIG'));
    for(const patch of [x=>({...x,actualHandle:'unknown'}),x=>({...x,extra:true}),x=>({...x,approvalPublicKey:'not a key'}),
      x=>({...x,registrations:x.registrations.map(t=>({...t,role:'postgres'}))}),x=>({...x,policy:{...x.policy,revisionDigest:'0'.repeat(64)}}),
      x=>({...x,policy:{...x.policy,state:'untrusted'}})])
      await fixture(async(e,env)=>noSubmit(await runProtected(env,stream(e),noLaunch),'INVALID_OPERATOR_CONFIG'),patch);
  });
  test('Supervisor sends one exact reviewed envelope and descriptor snapshot, only selected credentials',()=>fixture(async(e,env,raw)=>{
    let calls=0;
    const r=await runProtected(env,stream(e),async(payload,childEnv)=>{
      calls++;assert.deepEqual(JSON.parse(payload),{operator:raw,envelope:e});
      assert.equal(childEnv.NEXOTARGET_STAGE_WRITER_PASSWORD,'fixture-private-stage');
      for(const key of ['NEXOTARGET_OTHER_WRITER_PASSWORD','NEXOTARGET_UNUSED_API_KEY','NODE_OPTIONS','NEXOTARGET_SIGNING_KEY','NEXOTARGET_PHASE04_OPERATOR_CONFIG'])
        assert.equal(Object.hasOwn(childEnv,key),false);
      return reply(committed);
    });
    assert.equal(calls,1);assert.equal(r.handoff,'RESULT');assert.equal(r.operationExecuted,true);assert.equal(r.exitCode,0);
    assert.ok(!JSON.stringify(r).includes('fixture-private'));assert.ok(!JSON.stringify(r).includes('approvalPublicKey'));
  }));
  test('Supervisor preserves canonical refusal, failure and commit uncertainty without retries',()=>fixture(async(e,env)=>{
    const failed={...blocked,outcome:'FAILED',reasonCode:'EXECUTION_FAILED',exitCode:2};
    for(const result of [blocked,failed,uncertain]){
      let calls=0;const r=await runProtected(env,stream(e),async()=>{calls++;return reply(result);});
      assert.equal(calls,1);assert.equal(r.handoff,'RESULT');assert.deepEqual(r.execution,result);assert.equal(r.operationExecuted,result.operationExecuted);
      if(result.operationExecuted===null)assert.match(formatRunReport(r,false),/Do not retry/);
    }
  }));
  test('Supervisor never fabricates a denial or success after missing, malformed or inconsistent worker result',()=>fixture(async(e,env)=>{
    for(const bad of [null,{stdout:'private malformed text',stderr:'',exitCode:0},reply(committed,{exitCode:1}),reply(committed,{stderr:'private stderr'}),
      reply({...committed,verification:null}),reply({...committed,verification:{...v,resolvedEnvironment:'development'}}),reply(committed,{stdout:'x'.repeat(8193)})]){
      let calls=0;const r=await runProtected(env,stream(e),async()=>{calls++;return bad;});
      assert.equal(calls,1);lost(r);assert.ok(!JSON.stringify(r).includes('private'));
    }
    let calls=0;const r=await runProtected(env,stream(e),async()=>{calls++;throw Error('private worker failure');});assert.equal(calls,1);lost(r);
  }));
  test('Protected CLI rejects request-selected worker, config, SQL, live and duplicate flags',async()=>{
    const runtime={env:{},nodeVersion:'24.0.0',ports:{},protectedRun:async()=>assert.fail('Unexpected run')};
    for(const flags of [['--config','x'],['--sql','x'],['--worker','x'],['--live'],['--execute'],['--format','json','--format','human']]){
      const result=await runCli(['run','--execute',...flags],runtime);assert.equal(result.exitCode,2);
    }
  });
  test('RunReport rejects contradictory outer flags and retains distinct advisory contract',()=>{
    assert.equal(RunReport.safeParse({schemaVersion:1,kind:'protected_run',handoff:'RESULT',reasonCode:'WORKER_RESULT',execution:committed,operationExecuted:false,exitCode:0}).success,false);
    assert.equal(RunReport.safeParse(v).success,false);
  });

  test('Seeded malformed protected envelopes never reach configuration or a worker',()=>fixture(async(e,env)=>{
    const variants=[
      (x,n)=>({...x,[asciiId(n,'requester-')]:{worker:'untrusted'}}),
      (x,n)=>({...x,request:{...x.request,resource:illegalId(n)}}),
      (x,n)=>({...x,request:{...x.request,artifactDigest:hexDigest(n)+'g'}}),
      (x,n)=>({...x,artifact:{...x.artifact,table:'nx_'+illegalId(n)}}),
      (x,n)=>({...x,artifact:{...x.artifact,sql:asciiId(n)}}),
      (x,n)=>({...x,approval:{...x.approval,signature:asciiId(n)}}),
      (x,n)=>({...x,approval:{...x.approval,payload:{...x.approval.payload,approvalId:asciiId(n)}}}),
      (x,n)=>({...x,request:{...x.request,schemaVersion:2+boundedInt(n,100)}})
    ];
    let calls=0;
    const launch=async()=>{calls++;return null;};
    for(const seed of mutationSeeds){
      const next=seeded(seed);
      for(let i=0;i<64;i++){
        const label='seed='+seed.toString(16)+' case='+i;
        const bad=variants[i%variants.length](e,next);
        const result=await runProtected(env,stream(bad),launch);
        assert.equal(result.handoff,'NOT_SUBMITTED',label);
        noSubmit(result,'INVALID_ENVELOPE');
        assert.equal(calls,0,label);
      }
      // Invalid UTF-8 with a guaranteed forbidden leading byte, regardless of
      // the generated tail. No arbitrary network or filesystem operation.
      for(let i=0;i<16;i++){
        const bytes=Buffer.from([0xff,...Array.from({length:1+boundedInt(next,32)},()=>boundedInt(next,256))]);
        noSubmit(await runProtected(env,Readable.from([bytes]),launch),'INVALID_ENVELOPE');
      }
      assert.equal(calls,0);
    }
  }));
  test('Seeded contradictory worker replies remain unconfirmed without a retry',()=>fixture(async(e,env)=>{
    const variants=[
      (x,n)=>reply(x,{stderr:'private-'+asciiId(n)}),
      (x,n)=>reply(x,{exitCode:1+boundedInt(n,10)}),
      (x,n)=>reply({...x,[asciiId(n,'extra-')]:true}),
      (x,n)=>reply({...x,verification:{...v,expectedEnvironment:'development'}}),
      (x,n)=>reply({...x,verification:{...v,resolvedEnvironment:'production'}}),
      (x,n)=>reply({...x,operationExecuted:false}),
      (x,n)=>reply({...x,verification:{...v,reasonCode:'TARGET_MISMATCH'}}),
      (x,n)=>({stdout:'{'+asciiId(n),stderr:'',exitCode:0})
    ];
    for(const seed of mutationSeeds){
      const next=seeded(seed);
      for(let i=0;i<32;i++){
        const bad=variants[i%variants.length](committed,next);
        let calls=0;const result=await runProtected(env,stream(e),async()=>{calls++;return bad;});
        const label='seed='+seed.toString(16)+' case='+i;
        assert.equal(calls,1,label);
        assert.equal(result.handoff,'UNCONFIRMED',label);
        lost(result);
        assert.equal(JSON.stringify(result).includes('private-'),false,label);
      }
    }
  }));
  test('Actual worker rejects malformed context and payload without a session',()=>fixture(async(e,env,raw)=>{
    const bin=fileURLToPath(new URL('../packages/cli/dist/protected-worker-bin.js',import.meta.url));
    const minimal=process.platform==='win32'?{SystemRoot:process.env.SystemRoot??'C:\\Windows'}:{};
    const enabled={...minimal,NEXOTARGET_RUN_WORKER:'YES',NEXOTARGET_DISPOSABLE_ONLY:'YES'};
    const forged={...e,approval:{...e.approval,signature:'A'.repeat(86)}};
    for(const [childEnv,input] of [[minimal,'{}'],[enabled,'{'],[enabled,JSON.stringify({operator:raw,envelope:e,extra:true})],
      [enabled,JSON.stringify({operator:raw,envelope:e})]]){
      const child=spawnSync(process.execPath,['--enable-source-maps',bin],{shell:false,encoding:'utf8',input,env:childEnv,timeout:10000,maxBuffer:65536});
      assert.ifError(child.error);assert.equal(child.status,2);assert.equal(child.stdout,'');assert.match(child.stderr,/did not return a confirmed result/);
    }
    const child=spawnSync(process.execPath,['--enable-source-maps',bin],{shell:false,encoding:'utf8',input:JSON.stringify({operator:raw,envelope:forged}),
      env:{...enabled,NEXOTARGET_STAGE_WRITER_PASSWORD:'fixture-only'},timeout:10000,maxBuffer:65536});
    assert.ifError(child.error);assert.equal(child.stderr,'');assert.equal(child.status,1);
    const result=JSON.parse(child.stdout);assert.equal(result.outcome,'BLOCKED');assert.equal(result.reasonCode,'INVALID_APPROVAL');assert.equal(result.operationExecuted,false);
  }));
  test('Protected supervisor explicitly prevents Node automatic coverage-directory propagation',()=>fixture(async(e,env)=>{
    const dir=await mkdtemp(join(tmpdir(),'nx-cover-isolation-'));
    try{
      const bin=fileURLToPath(new URL('../packages/cli/dist/bin.js',import.meta.url));
      const forged={...e,approval:{...e.approval,signature:'A'.repeat(86)}};
      const childEnv={...env,NODE_V8_COVERAGE:dir};
      delete childEnv.NODE_OPTIONS;
      if(process.platform==='win32')childEnv.SystemRoot=process.env.SystemRoot??'C:\\Windows';
      const child=spawnSync(process.execPath,['--enable-source-maps',bin,'run','--execute','--format','json'],
        {shell:false,encoding:'utf8',input:JSON.stringify(forged),env:childEnv,timeout:15000,maxBuffer:65536});
      assert.ifError(child.error);assert.equal(child.stderr,'');assert.equal(child.status,1);
      const report=RunReport.parse(JSON.parse(child.stdout));
      assert.equal(report.handoff,'RESULT');assert.equal(report.execution.reasonCode,'INVALID_APPROVAL');assert.equal(report.operationExecuted,false);
      const files=(await readdir(dir)).filter(p=>p.endsWith('.json'));assert.ok(files.length>0,'Supervisor instrumentation must actually run');
      const urls=[];
      for(const file of files){const data=JSON.parse(await readFile(join(dir,file),'utf8'));urls.push(...data.result.map(s=>s.url));}
      assert.ok(urls.some(url=>url.endsWith('/packages/cli/dist/bin.js')));
      assert.equal(urls.some(url=>url.endsWith('/protected-worker-bin.js')),false,'Privileged worker must not write coverage output');
    }finally{await rm(dir,{recursive:true,force:true});}
  }));
  // Exercise the actual reference binary, with a separate minimal environment.
  const referenceBin=fileURLToPath(new URL('../examples/phase03-executor.mjs',import.meta.url));
  const referenceMinimal=()=>process.platform==='win32'?{SystemRoot:process.env.SystemRoot??'C:\\Windows'}:{};
  // Only this credential-free reference fixture may use the native test runner's
  // coverage directory. The supported privileged worker isolation is unchanged.
  const referenceEnv=env=>({...referenceMinimal(),NEXOTARGET_DISPOSABLE_ONLY:'YES',NEXOTARGET_PHASE03_OPERATOR_CONFIG:env.NEXOTARGET_PHASE04_OPERATOR_CONFIG,
    ...(process.env.NODE_V8_COVERAGE?{NODE_V8_COVERAGE:process.env.NODE_V8_COVERAGE}:{})});
  const runReference=(input,env)=>spawnSync(process.execPath,['--enable-source-maps',referenceBin],{shell:false,encoding:'utf8',input,env,timeout:10000,maxBuffer:65536});
  const rejectReference=(input,env)=>{
    const child=runReference(input,env);
    assert.ifError(child.error);assert.equal(child.status,2);assert.equal(child.stdout,'');
    assert.equal(child.stderr.trim(),'Protected executor worker rejected configuration or input.');
  };
  test('Reference executor refuses absent opt-in and invalid operator config',()=>fixture(async(e,env)=>{
    rejectReference('',referenceMinimal());
    rejectReference('',{...referenceEnv(env),NEXOTARGET_PHASE03_OPERATOR_CONFIG:'relative.json'});
  }));
  test('Reference executor rejects malformed JSON and non-object envelopes with redacted output',()=>fixture(async(e,env)=>{
    for(const input of ['{','null','[]'])
      rejectReference(input,referenceEnv(env));
  }));
  test('Reference executor refuses missing, extra and combined keys before execution',()=>fixture(async(e,env)=>{
    const {approval,...missing}=e;
    for(const input of [missing,{...e,private:'private-canary'},{request:e.request,'approval,artifact':e.artifact},
      {request:e.request,artifact:e.artifact,untrusted:e.approval}])
      rejectReference(JSON.stringify(input),referenceEnv(env));
  }));
  test('Reference executor processes reordered exact envelopes but cannot authorize forged approval or missing credentials',()=>fixture(async(e,env)=>{
    // No operator passwords, API keys, real database endpoints or signer are inherited.
    const reversed={request:e.request,artifact:e.artifact,approval:e.approval};
    for(const [input,reason] of [[{...reversed,approval:{...e.approval,signature:'A'.repeat(86)}},'INVALID_APPROVAL'],
      [reversed,'TARGET_UNVERIFIED']]){
      const child=runReference(JSON.stringify(input),referenceEnv(env));
      assert.ifError(child.error);assert.equal(child.status,1,child.stderr);assert.equal(child.stderr,'');
      const result=ExecutionResult.parse(JSON.parse(child.stdout));
      assert.equal(result.outcome,'BLOCKED');assert.equal(result.reasonCode,reason);assert.equal(result.operationExecuted,false);assert.equal(result.executionPermitted,false);
    }
  }));
  test('Reference executor rejects oversized input before authorization',()=>fixture(async(e,env)=>{
    rejectReference(' '.repeat(65537),referenceEnv(env));
  }));
  test('Reference executor refuses malformed registries and unknown actual handle',async()=>{
    for(const patch of [
      raw=>({...raw,registrations:null}),
      raw=>({...raw,registrations:Array.from({length:1001},()=>({}))}),
      raw=>({...raw,actualHandle:'missing'})
    ])await fixture(async(e,env)=>rejectReference(JSON.stringify(e),referenceEnv(env)),patch);
  });
  test('Reference executor rejects invalid credential environment names',async()=>{
    for(const patch of [
      target=>({...target,passwordEnv:'UNTRUSTED_PASSWORD'}),
      target=>({...target,provider:'neon',apiKeyEnv:'UNTRUSTED_API_KEY'})
    ])await fixture(async(e,env)=>rejectReference(JSON.stringify(e),referenceEnv(env)),raw=>({...raw,registrations:[patch(raw.registrations[0]),...raw.registrations.slice(1)]}));
  });
  test('Reference executor remains blocked with an optional API credential mapping but no actual credential',()=>fixture(async(e,env)=>{
    const child=runReference(JSON.stringify(e),referenceEnv(env));
    assert.ifError(child.error);assert.equal(child.status,1,child.stderr);assert.equal(child.stderr,'');
    const result=ExecutionResult.parse(JSON.parse(child.stdout));
    assert.equal(result.outcome,'BLOCKED');assert.equal(result.reasonCode,'TARGET_UNVERIFIED');assert.equal(result.operationExecuted,false);
  },raw=>({...raw,registrations:raw.registrations.map(target=>({...target,apiKeyEnv:'NEXOTARGET_FIXTURE_API_KEY'}))})));
}
