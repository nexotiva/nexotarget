import assert from 'node:assert/strict';
import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {runCli,VERSION} from '../packages/cli/dist/index.js';
import {canonicalIdentity,policyDigest} from '@nexotiva/nexotarget-sdk';
import {Result} from '@nexotiva/nexotarget-schemas';
const stage={provider:'postgresql',handle:'stage',host:'stage.example.invalid',port:5432,database:'app',role:'nexotarget_probe',databaseOid:'12345',caFile:resolve('fictional-ca.pem'),caSha256:'a'.repeat(64),authorityId:'lab',endpointId:'stage',systemIdentifier:'7123456789012345678'};
const other={...stage,handle:'other',host:'other.example.invalid',endpointId:'other',systemIdentifier:'7123456789012345679',caSha256:'b'.repeat(64)};
const mock=()=>{
  let count=0;
  return {count:()=>count,ports:{now:()=>Date.now(),neonGet:async()=>{count++;throw Error('unexpected provider');},
    probe:async t=>{count++;return {database:t.database,role:t.role,oid:t.databaseOid,readOnly:'on',systemIdentifier:t.systemIdentifier,ssl:true,recovery:false};}}};
};
const runtime=(env={},m=mock())=>({env,nodeVersion:'24.0.0',ports:m.ports});
const fixture=(actualHandle='stage',otherEnvironment='development')=>{
  const now=Date.now(),principalId='trusted-operator';
  const content={state:'trusted',maxEvidenceAgeMs:30000,inventory:[{environment:'staging',resource:'db',identity:canonicalIdentity(stage)},{environment:otherEnvironment,resource:'db',identity:canonicalIdentity(other)}],denyOperations:[],approvalOperations:[]};
  const policy={...content,revisionDigest:policyDigest(content)};
  return {schemaVersion:1,principalId,policy,grant:{principalId,environment:'staging',resource:'db',operation:'read_metadata',
    policyRevisionDigest:policy.revisionDigest,targetIdentity:canonicalIdentity(stage),notBeforeMs:now-1000,expiresAtMs:now+120000},
    actualHandle,registrations:[{...stage,passwordEnv:'NEXOTARGET_STAGE_PASSWORD'},{...other,passwordEnv:'NEXOTARGET_OTHER_PASSWORD'}]};
};
const request=['check','--environment','staging','--resource','db','--operation','read_metadata','--format','json'];
const parse=o=>JSON.parse(o.stdout);
const status=(o,id)=>parse(o).checks.find(c=>c.id===id)?.status;
async function withConfig(config,fn){
  const dir=await mkdtemp(join(tmpdir(),'nexotarget-cli-'));
  const path=join(dir,'operator.json');
  try{await writeFile(path,JSON.stringify(config),{flag:'wx',mode:0o600});await fn(path,dir);}
  finally{await rm(dir,{recursive:true,force:true});}
}
const liveEnv=path=>({NEXOTARGET_OPERATOR_CONFIG:path,NEXOTARGET_DISPOSABLE_ONLY:'YES',NEXOTARGET_STAGE_PASSWORD:'fixture-stage-secret',NEXOTARGET_OTHER_PASSWORD:'fixture-other-secret'});
export function registerCliCases(test){
  test('CLI help/version and explicit protected run opt-in',async()=>{
    assert.match((await runCli(['--help'])).stdout,/doctor/);
    assert.equal((await runCli(['--version'])).stdout.trim(),VERSION);
    assert.equal((await runCli(['run'])).exitCode,2);
    const bin=fileURLToPath(new URL('../packages/cli/dist/bin.js',import.meta.url));
    const child=spawnSync(process.execPath,[bin,'--version'],{encoding:'utf8',shell:false});
    assert.equal(child.status,0);assert.equal(child.stdout.trim(),VERSION);
    const pkg=JSON.parse(await readFile(new URL('../packages/cli/package.json',import.meta.url),'utf8'));
    assert.equal(pkg.version,VERSION);
  });
  test('Doctor is useful offline without config and does not access network',async()=>{
    const m=mock(),o=await runCli(['doctor','--format','json'],runtime({},m));
    assert.equal(o.exitCode,0);assert.equal(status(o,'runtime'),'PASS');assert.equal(status(o,'configuration'),'WARN');
    assert.equal(status(o,'live_database'),'SKIP');assert.equal(m.count(),0);assert.equal(parse(o).operationExecuted,false);
  });
  test('Doctor rejects unsupported Node runtime',async()=>{
    const o=await runCli(['doctor','--format','json'],{...runtime(),nodeVersion:'22.16.0'});
    assert.equal(o.exitCode,1);assert.equal(status(o,'runtime'),'FAIL');
  });
  test('init creates incomplete non-secret template and never overwrites',async()=>{
    const dir=await mkdtemp(join(tmpdir(),'nexotarget-init-'));
    try{
      const path=join(dir,'operator.json');
      assert.equal((await runCli(['init','--config',path],runtime())).exitCode,0);
      const first=await readFile(path,'utf8'),template=JSON.parse(first);
      assert.deepEqual(template.registrations,[]);assert.equal(template.policy,null);
      assert.equal((await runCli(['init','--config',path],runtime())).exitCode,2);
      assert.equal(await readFile(path,'utf8'),first);
      const doctor=await runCli(['doctor','--config',path,'--format','json'],runtime());
      assert.equal(status(doctor,'configuration'),'FAIL');
    }finally{await rm(dir,{recursive:true,force:true});}
  });
  test('Doctor reports policy, registration, grant and missing credentials without connection',()=>withConfig(fixture(),async path=>{
    const m=mock(),o=await runCli(['doctor','--config',path,'--format','json'],runtime({},m));
    for(const id of ['configuration','policy','target_registration','grant','environment_consistency'])assert.equal(status(o,id),'PASS');
    assert.equal(status(o,'credentials'),'WARN');assert.equal(status(o,'live_database'),'SKIP');assert.equal(m.count(),0);
  }));
  test('Doctor detects registered identity mismatch without fabricated evidence',()=>withConfig(fixture('other'),async path=>{
    const m=mock(),o=await runCli(['doctor','--config',path,'--format','json'],runtime({},m));
    assert.equal(status(o,'environment_consistency'),'FAIL');assert.equal(o.exitCode,1);assert.equal(m.count(),0);
  }));
  test('Doctor rejects unknown actual handle before live probe',()=>withConfig(fixture('unknown'),async path=>{
    const m=mock(),o=await runCli(['doctor','--live','--format','json'],runtime(liveEnv(path),m));
    assert.equal(status(o,'target_registration'),'FAIL');assert.equal(status(o,'live_database'),'FAIL');assert.equal(m.count(),0);
  }));
  test('Doctor never exposes credentials or configured paths',()=>withConfig(fixture(),async path=>{
    const o=await runCli(['doctor','--format','json'],runtime(liveEnv(path)));
    assert.equal(status(o,'credentials'),'PASS');
    assert.ok(!o.stdout.includes('fixture-stage-secret'));assert.ok(!o.stdout.includes(path));assert.ok(!o.stdout.includes(stage.host));
  }));
  test('Doctor rejects injected evidence and privileged role registration',async()=>{
    for(const c of [{...fixture(),evidence:{state:'verified'}},{...fixture(),registrations:[{...stage,role:'owner',passwordEnv:'NEXOTARGET_STAGE_PASSWORD'}]}]){
      await withConfig(c,async path=>{const o=await runCli(['doctor','--config',path,'--format','json'],runtime());assert.equal(status(o,'configuration'),'FAIL');});
    }
  });
  test('Doctor flags invalid policy digest and expired grant',async()=>{
    const c=fixture();c.policy.revisionDigest='0'.repeat(64);c.grant.expiresAtMs=Date.now()-1;
    await withConfig(c,async path=>{const o=await runCli(['doctor','--config',path,'--format','json'],runtime());assert.equal(status(o,'policy'),'FAIL');assert.equal(status(o,'grant'),'FAIL');});
  });
  test('Doctor live requires operator-owned path and explicit disposable opt-in',()=>withConfig(fixture(),async path=>{
    const m=mock();
    const a=await runCli(['doctor','--config',path,'--live','--format','json'],runtime(liveEnv(path),m));
    const b=await runCli(['doctor','--live','--format','json'],runtime({...liveEnv(path),NEXOTARGET_DISPOSABLE_ONLY:'NO'},m));
    assert.equal(status(a,'live_database'),'FAIL');assert.equal(status(b,'live_database'),'FAIL');assert.equal(m.count(),0);
  }));
  test('Doctor live read-only diagnostic uses registered resolver with no writes',()=>withConfig(fixture(),async path=>{
    const m=mock(),o=await runCli(['doctor','--live','--format','json'],runtime(liveEnv(path),m));
    assert.equal(status(o,'live_database'),'PASS');assert.equal(o.exitCode,0);assert.equal(m.count(),1);
  }));
  test('Offline check cannot mint ALLOW from config alone',()=>withConfig(fixture(),async path=>{
    const m=mock(),o=await runCli([...request,'--config',path],runtime({},m));
    const r=Result.parse(parse(o));assert.equal(r.reasonCode,'VERIFICATION_FAILED');assert.equal(r.operationExecuted,false);assert.equal(m.count(),0);
  }));
  test('Live check shares advisory SDK and denies wrong development target',async()=>{
    for(const [actual,decision,reason] of [['stage','ALLOW','POLICY_MATCH'],['other','DENY','TARGET_MISMATCH']]){
      await withConfig(fixture(actual),async path=>{
        const m=mock(),o=await runCli([...request,'--live'],runtime(liveEnv(path),m));
        const r=Result.parse(parse(o));assert.equal(r.decision,decision);assert.equal(r.reasonCode,reason);
        assert.equal(r.executionPermitted,false);assert.equal(r.operationExecuted,false);assert.equal(o.exitCode,r.exitCode);assert.equal(m.count(),1);
      });
    }
  });
  test('Live check rejects production routes, missing opt-in and expired grants before probes',async()=>{
    const expired=fixture();expired.grant.expiresAtMs=Date.now()-1;
    for(const [c,patch,reason] of [[fixture('other','production'),{},'PRODUCTION_PROTECTED'],[fixture(),{NEXOTARGET_DISPOSABLE_ONLY:'NO'},'VERIFICATION_FAILED'],[expired,{},'SCOPE_MISMATCH'],[fixture(),{NODE_TLS_REJECT_UNAUTHORIZED:'0'},'VERIFICATION_FAILED']]){
      await withConfig(c,async path=>{const m=mock(),o=await runCli([...request,'--live'],runtime({...liveEnv(path),...patch},m));assert.equal(parse(o).reasonCode,reason);assert.equal(m.count(),0);});
    }
  });
  test('Live check rejects actual-handle, SQL, duplicate options and unauthorized request scope',()=>withConfig(fixture(),async path=>{
    const m=mock(),rt=runtime(liveEnv(path),m);
    for(const extra of [['--actual-handle','other'],['--sql','select 1'],['--resource','db']])
      assert.equal((await runCli([...request,'--live',...extra],rt)).exitCode,2);
    const unsupported=request.map(v=>v==='read_metadata'?'destructive':v);
    assert.equal(parse(await runCli([...unsupported,'--live'],rt)).reasonCode,'UNSUPPORTED_OPERATION');
    const wrong=request.map(v=>v==='db'?'wrong':v);
    assert.equal(parse(await runCli([...wrong,'--live'],rt)).reasonCode,'SCOPE_MISMATCH');assert.equal(m.count(),0);
  }));
  test('CLI malformed arguments and errors never echo untrusted input',async()=>{
    const secret='sensitive-value-not-for-output';
    for(const args of [['doctor','--format',secret],['check','--unknown',secret],['doctor','--config',secret,'--live']]){
      const o=await runCli(args,runtime());assert.notEqual(o.exitCode,0);assert.ok(!(o.stdout+o.stderr).includes(secret));
    }
    const r=Result.parse(parse(await runCli(['check','--format','json'],runtime())));assert.equal(r.reasonCode,'INVALID_REQUEST');
  });
  test('Synthetic demo produces genuine advisory contracts without network',async()=>{
    const m=mock(),o=await runCli(['demo','--format','json'],runtime({},m)),r=parse(o);
    assert.equal(o.exitCode,0);assert.equal(r.synthetic,true);assert.equal(Result.parse(r.matching).decision,'ALLOW');
    assert.equal(Result.parse(r.mismatch).reasonCode,'TARGET_MISMATCH');assert.equal(r.matching.operationExecuted,false);assert.equal(m.count(),0);
  });
  test('Doctor rejects combined configuration keys and accepts ordinary reordered keys',async()=>{
    const original=fixture();
    const reordered=Object.fromEntries(Object.entries(original).reverse());
    await withConfig(reordered,async path=>{
      const o=await runCli(['doctor','--config',path,'--format','json'],runtime());
      assert.equal(status(o,'configuration'),'PASS');
    });
    const {schemaVersion,principalId,...rest}=original;
    await withConfig({...rest,'principalId,schemaVersion':principalId},async path=>{
      const m=mock(),o=await runCli(['doctor','--config',path,'--format','json'],runtime({},m));
      assert.equal(status(o,'configuration'),'FAIL');assert.equal(m.count(),0);
    });
  });
}
