import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {createTargetResolver, canonicalIdentity, checkResolved, createDatabasePorts, readGitContext} from '@nexotiva/nexotarget-sdk';
import {fixture} from './fixtures.mjs';
import {registerExecutorCases} from './executor-cases.mjs';
import {registerPlatformCases} from './platform-cases.mjs';
import {registerNeonLabCases} from './phase03-neon-cases.mjs';
import {parseEnrollment,enrollmentMatches} from '../examples/phase02-lab-setup.mjs';
const caFile=resolve('fictional-ca.pem');
const pg={provider:'postgresql',handle:'stage',host:'stage.example.invalid',port:5432,database:'app',role:'probe',databaseOid:'12345',caFile,caSha256:'a'.repeat(64),authorityId:'lab',endpointId:'ep-stage',systemIdentifier:'7123456789012345678'};
const prod={...pg,handle:'other',host:'other.example.invalid',caSha256:'b'.repeat(64),endpointId:'ep-other',systemIdentifier:'7123456789012345679'};
const neon={provider:'neon',handle:'neon',host:'ep-lab.us-east-2.aws.neon.tech',port:5432,database:'app',role:'probe',databaseOid:'12345',caFile,caSha256:'c'.repeat(64),projectId:'lab-project',branchId:'br-lab',endpointId:'ep-lab',providerDatabaseId:'654321'};
const creds=async()=>({password:'synthetic-only',apiKey:'synthetic-api'});
function mock(overrides={}){
  return {now:()=>Date.now(),probe:async t=>({database:t.database,role:t.role,oid:t.databaseOid,readOnly:'on',systemIdentifier:t.systemIdentifier,ssl:true,recovery:false}),
    neonGet:async (t,_key,kind)=>kind==='endpoint'?{endpoint:{id:t.endpointId,project_id:t.projectId,branch_id:t.branchId,host:t.host,type:'read_write'}}:
      kind==='branch'?{branch:{id:t.branchId,project_id:t.projectId}}:{databases:[{id:Number(t.providerDatabaseId),name:t.database,branch_id:t.branchId}]},...overrides};
}
const create=(entries=[pg],ports=mock(),credentialReader=creds,options={})=>createTargetResolver(entries,credentialReader,ports,options);
export function registerResolverCases(test){
  registerExecutorCases(test);
  registerNeonLabCases(test);
  registerPlatformCases(test,pg,neon);
  const args=['--run-disposable-lab','--project','lab-project','--stage','br-a:ep-a:ep-a.us-east-1.aws.neon.tech:1234:16396','--other','br-b:ep-b:ep-b.us-east-1.aws.neon.tech:1235:16396'];
  test('lab enrollment accepts only two explicit distinct direct targets',()=>{
    const [a,b]=parseEnrollment(args);assert.notEqual(a.branchId,b.branchId);assert.equal(a.databaseOid,b.databaseOid);
    assert.throws(()=>parseEnrollment(args.slice(1)));
    assert.throws(()=>parseEnrollment([...args.slice(0,6),args[4]]));
    assert.throws(()=>parseEnrollment(args.map(x=>x.replace('ep-a.us-east-1.aws.neon.tech','ep-a-pooler.us-east-1.aws.neon.tech'))));
  });
  test('lab enrollment fails closed when provider metadata differs',()=>{
    const [t]=parseEnrollment(args);
    const endpoint={endpoint:{id:t.endpointId,project_id:t.projectId,branch_id:t.branchId,host:t.host,type:'read_write'}};
    const branch={branch:{id:t.branchId,project_id:t.projectId,name:t.handle}};
    const databases={databases:[{id:Number(t.providerDatabaseId),branch_id:t.branchId,name:t.database}]};
    assert.equal(enrollmentMatches(t,endpoint,branch,databases),true);
    assert.equal(enrollmentMatches(t,{endpoint:{...endpoint.endpoint,host:'wrong.neon.tech'}},branch,databases),false);
    assert.equal(enrollmentMatches(t,endpoint,{branch:{...branch.branch,name:'other'}},databases),false);
    assert.equal(enrollmentMatches(t,endpoint,branch,{databases:[...databases.databases,...databases.databases]}),false);
  });
  test('PostgreSQL registered direct identity is normalized',async()=>{
    const e=await create().resolve('stage');assert.equal(e.state,'verified');assert.deepEqual(e.identity,canonicalIdentity(pg));assert.ok(e.expiresAtMs-e.issuedAtMs<=30000);
  });
  test('unknown actual handle never reads credentials or probes',async()=>{
    let calls=0;const r=create([pg],mock({probe:async()=>{calls++;}}),async()=>{calls++;return undefined;});
    assert.deepEqual(await r.resolve('https://untrusted.invalid'),{state:'unverified'});assert.equal(calls,0);
  });
  for(const [label,patch] of [
    ['cluster mismatch',{systemIdentifier:'1234'}],['database OID mismatch',{oid:'54321'}],['wrong database',{database:'wrong'}],['wrong role',{role:'owner'}],['not read-only',{readOnly:'off'}],['no server TLS',{ssl:false}],['replica',{recovery:true}]
  ])test('PostgreSQL rejects '+label,async()=>{
    const p=mock();const r=create([pg],mock({probe:async t=>({...await p.probe(t),...patch})}));assert.deepEqual(await r.resolve('stage'),{state:'conflict'});
  });
  test('missing credentials fail before network',async()=>{
    let calls=0;const r=create([pg],mock({probe:async()=>{calls++;}}),async()=>undefined);
    assert.deepEqual(await r.resolve('stage'),{state:'unavailable'});assert.equal(calls,0);
  });
  test('errors are redacted',async()=>{
    assert.deepEqual(await create([pg],mock({probe:async()=>{throw Error('secret raw driver output');}})).resolve('stage'),{state:'unavailable'});
  });
  test('cloned system identifier and reused CA cannot be independent clusters',()=>{
    assert.throws(()=>create([pg,{...prod,systemIdentifier:pg.systemIdentifier}]));
    assert.throws(()=>create([pg,{...prod,caSha256:pg.caSha256}]));
  });
  test('duplicate handle and route rejected',()=>{
    assert.throws(()=>create([pg,{...prod,handle:'stage'}]));assert.throws(()=>create([pg,{...pg,handle:'different'}]));
  });
  for(const patch of [{host:'evil.example,stage.example'},{host:'/tmp'},{port:0},{role:'user=evil'},{database:'postgresql://evil'},{databaseOid:'0'},{caFile:'relative.pem'},{caSha256:'invalid'}])
    test('malformed registry rejected: '+Object.keys(patch)[0],()=>assert.throws(()=>create([{...pg,...patch}])));
  test('registry snapshot cannot be redirected after creation',async()=>{
    const source={...pg},r=create([source]);source.host='elsewhere.invalid';source.systemIdentifier='1';
    assert.deepEqual((await r.resolve('stage')).identity,canonicalIdentity(pg));
  });
  test('expired or backward evidence clock fails closed',async()=>{
    for(const times of [[1000,31000],[1000,999]]){
      const r=create([pg],mock({now:()=>times.shift()}));assert.deepEqual(await r.resolve('stage'),{state:'unavailable'});
    }
  });
  test('aborted request never reads credentials',async()=>{
    let calls=0;const ctl=new AbortController();ctl.abort();
    const r=create([pg],mock(),async()=>{calls++;return undefined;});
    assert.deepEqual(await r.resolve('stage',ctl.signal),{state:'unavailable'});assert.equal(calls,0);
  });
  test('deadline bounds an unresponsive probe',async()=>{
    const r=create([pg],mock({probe:()=>new Promise(()=>{})}),creds,{timeoutMs:20});
    // AbortSignal.timeout uses an unref timer; keep the test process alive.
    const keep=setTimeout(()=>{},100);
    try{assert.deepEqual(await r.resolve('stage'),{state:'unavailable'});}finally{clearTimeout(keep);}
  });
  test('Neon corroborates endpoint, branch, database, and live OID twice',async()=>{
    const p=mock();let gets=0;
    const r=create([neon],mock({neonGet:async(...args)=>{gets++;return p.neonGet(...args);}}));
    const e=await r.resolve('neon');assert.equal(e.state,'verified');assert.deepEqual(e.identity,canonicalIdentity(neon));assert.equal(gets,6);
  });
  test('Neon rejects pooled and aliased hosts',()=>{
    assert.throws(()=>create([{...neon,host:'ep-lab-pooler.us-east-2.aws.neon.tech'}]));
    assert.throws(()=>create([{...neon,host:'ep-lab.attacker.invalid'}]));
  });
  for(const [kind,patch] of [['endpoint',{project_id:'wrong-project'}],['endpoint',{branch_id:'br-wrong'}],['endpoint',{host:'ep-lab.wrong.neon.tech'}],['endpoint',{type:'read_only'}],['branch',{id:'br-wrong'}],['databases',{id:777}],['databases',{branch_id:'br-wrong'}]]){
    test('Neon conflicting '+kind+' '+Object.keys(patch)[0],async()=>{
      const p=mock();let probes=0;
      const r=create([neon],mock({probe:async()=>{probes++;},neonGet:async(t,key,k)=>{
        const v=await p.neonGet(t,key,k);
        if(k!==kind)return v;
        return k==='databases'?{databases:[{...v.databases[0],...patch}]}:{[k]:{...v[k],...patch}};
      }}));
      assert.deepEqual(await r.resolve('neon'),{state:'conflict'});assert.equal(probes,0);
    });
  }
  test('Neon rejects duplicate DB records',async()=>{
    const p=mock();const r=create([neon],mock({neonGet:async(t,k,kind)=>{
      const v=await p.neonGet(t,k,kind);return kind==='databases'?{databases:[...v.databases,...v.databases]}:v;
    }}));assert.deepEqual(await r.resolve('neon'),{state:'conflict'});
  });
  test('Neon rejects metadata changing after the live probe',async()=>{
    const p=mock();let checked=0;
    const r=create([neon],mock({neonGet:async(t,k,kind)=>{
      const v=await p.neonGet(t,k,kind);if(kind==='endpoint'&&++checked===2)v.endpoint.branch_id='br-other';return v;
    }}));assert.deepEqual(await r.resolve('neon'),{state:'conflict'});
  });
  test('Neon unavailable provider never verifies',async()=>{
    assert.deepEqual(await create([neon],mock({neonGet:async()=>{throw Error('429 raw response');}})).resolve('neon'),{state:'unavailable'});
  });
  test('Neon rejects live OID mismatch despite correct API',async()=>{
    const p=mock();assert.deepEqual(await create([neon],mock({probe:async t=>({...await p.probe(t),oid:'9876'})})).resolve('neon'),{state:'conflict'});
  });
  test('JavaScript transport requires no executable and rejects malformed targets before network',async()=>{
    const ports=createDatabasePorts();
    await assert.rejects(ports.probe({...pg,host:'https://untrusted.invalid'},'fixture-password',new AbortController().signal),{message:'Invalid operator connection'});
  });
  test('JavaScript transport rejects pre-aborted probe',async()=>{
    const controller=new AbortController();controller.abort();
    await assert.rejects(createDatabasePorts().probe(pg,'fixture-password',controller.signal));
  });
  test('JavaScript transport rejects untrusted CA before connecting',async()=>{
    await assert.rejects(createDatabasePorts().probe(pg,'fixture-password',new AbortController().signal),{message:'PostgreSQL trust material unavailable'});
  });
  test('Git context does not accept relative workspace or executable',async()=>{
    assert.deepEqual(await readGitContext({gitPath:'git',workspace:'.',repository:'lab'}),{state:'unavailable'});
  });
  function operator(){
    const f=fixture(),now=Date.now();const a=canonicalIdentity(pg),b=canonicalIdentity(prod);
    f.context.policy.inventory=[{environment:'staging',resource:'db',identity:a},{environment:'production',resource:'db',identity:b}];
    f.context.policy.maxEvidenceAgeMs=30000;
    f.context.grant={...f.context.grant,targetIdentity:a,notBeforeMs:now-1000,expiresAtMs:now+60000};
    const {evidence,nowMs,...ctx}=f.context;return {request:f.request,ctx};
  }
  test('resolver integration produces advisory ALLOW for matching destination',async()=>{
    const {request,ctx}=operator();const result=await checkResolved(request,ctx,create([pg,prod]),'stage');
    assert.equal(result.decision,'ALLOW');assert.equal(result.executionPermitted,false);assert.equal(result.operationExecuted,false);assert.equal(result.enforcement,false);
  });
  test('actual registered wrong destination denies independently of expected request',async()=>{
    const {request,ctx}=operator();const result=await checkResolved(request,ctx,create([pg,prod]),'other');
    assert.equal(result.decision,'DENY');assert.equal(result.reasonCode,'TARGET_MISMATCH');assert.equal(result.resolvedEnvironment,'production');assert.equal(result.operationExecuted,false);
  });
  test('invalid request and grant never trigger resolver',async()=>{
    const {request,ctx}=operator();let calls=0;const r={resolve:async()=>{calls++;return {state:'unavailable'};}};
    assert.equal((await checkResolved({...request,host:'attacker'},ctx,r,'stage')).reasonCode,'INVALID_REQUEST');
    assert.equal((await checkResolved(request,{...ctx,grant:{...ctx.grant,principalId:'wrong'}},r,'stage')).reasonCode,'SCOPE_MISMATCH');assert.equal(calls,0);
  });
  test('Registry requires exact own enumerable keys independently of insertion order',async()=>{
    const reordered=Object.fromEntries(Object.entries(pg).reverse());
    assert.equal((await create([reordered]).resolve('stage')).state,'verified');
    const {host,...rest}=pg;
    assert.throws(()=>create([{...rest,unexpectedHost:host}]));
    assert.throws(()=>create([Object.assign(Object.create({host}),rest)]));
    assert.throws(()=>create([{...pg,'host,port':'fixture'}]));
  });
}
