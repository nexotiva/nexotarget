// Explicit operator-only disposable acceptance harness. Not an agent tool or signer service.
// Only the fixed reviewed artifact below is signed, using an ephemeral test key.
// No owner credentials, arbitrary SQL, cloud provisioning, or automatic retries.
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {rootCertificates} from 'node:tls';
import {createHash,generateKeyPairSync,randomUUID,sign} from 'node:crypto';
import {spawn} from 'node:child_process';
import {canonicalIdentity,createDatabasePorts,migrationDigest,policyDigest,approvalBytes} from '@nexotiva/nexotarget-sdk';
import {ExecutionResult} from '@nexotiva/nexotarget-schemas';
import {withDatabaseSession,readSessionMetadata} from '../packages/sdk/dist/native-ports.js';
import {secret,metadataMatches} from '../packages/sdk/dist/resolvers.js';
import {parseEnrollment,enrollmentMatches,getPassword} from './phase02-lab-setup.mjs';

const TABLE='nx_neon_phase03';
class SafeError extends Error{}
const ensure=(condition,message)=>{if(!condition)throw new SafeError(message);};

export function parseProtectedEnrollment(args){
  ensure(args[0]==='--run-protected-disposable-lab','Explicit protected disposable lab opt-in required.');
  return parseEnrollment(['--run-disposable-lab',...args.slice(1)]).map(({passwordEnv,...t},i)=>({
    ...t,role:'nexotarget_executor',passwordEnv:i===0?'NEXOTARGET_STAGE_WRITER_PASSWORD':'NEXOTARGET_OTHER_WRITER_PASSWORD'
  }));
}

// The alternate branch is development, not real production. This exercises the
// actual identity mismatch rather than only the earlier production policy denial.
export function makeLabFixture(targets,now=Date.now()){
  const {publicKey,privateKey}=generateKeyPairSync('ed25519');
  const principalId='disposable-neon-lab-operator';
  const inventory=targets.map((t,i)=>({environment:i===0?'staging':'development',resource:'lab-db',identity:canonicalIdentity(t)}));
  const content={state:'trusted',maxEvidenceAgeMs:30000,inventory,denyOperations:[],approvalOperations:[]};
  const policy={...content,revisionDigest:policyDigest(content)};
  const artifact={schemaVersion:1,kind:'create_empty_table',table:TABLE};
  const request={schemaVersion:1,mode:'enforce',environment:'staging',resource:'lab-db',operation:'apply_reviewed_migration',artifactDigest:migrationDigest(artifact)};
  const payload={schemaVersion:1,approvalId:randomUUID(),grant:{
    principalId,environment:request.environment,resource:request.resource,operation:request.operation,
    artifactDigest:request.artifactDigest,policyRevisionDigest:policy.revisionDigest,
    targetIdentity:inventory[0].identity,notBeforeMs:now-1000,expiresAtMs:now+240000
  }};
  const signature=sign(null,approvalBytes(payload),privateKey).toString('base64url');
  return {principalId,policy,approvalPublicKey:publicKey.export({type:'spki',format:'pem'}),
    envelope:{request,artifact,approval:{payload,signature}}};
}

export function auditMatches(state,committed){
  return state.relations===(committed?1:0)&&state.expected===(committed?1:0)&&
    state.ledger===(committed?1:0)&&state.matching===(committed?1:0)&&state.rows===(committed?0:null);
}

export async function runScenarios(fixture,run,report=()=>{}){
  const envelope=fixture.envelope;
  async function check(label,handle,input,outcome,reason,verificationReason){
    const parsed=ExecutionResult.safeParse(await run(handle,input));
    ensure(parsed.success,'Worker returned an invalid result; stop and reconcile.');
    const r=parsed.data;
    report({case:label,outcome:r.outcome,reason:r.reasonCode,verification:r.verification?.reasonCode??null,
      operationExecuted:r.operationExecuted});
    ensure(r.outcome===outcome&&r.reasonCode===reason&&
      (verificationReason===undefined||r.verification?.reasonCode===verificationReason),
      'Unexpected worker result; stop and reconcile. Do not retry automatically.');
  }
  await check('wrong-target','lab-other',envelope,'BLOCKED','POLICY_REJECTED','TARGET_MISMATCH');
  const forged=Buffer.from(envelope.approval.signature,'base64url');forged[0]^=1;
  await check('forged-approval','lab-stage',{...envelope,approval:{...envelope.approval,signature:forged.toString('base64url')}},
    'BLOCKED','INVALID_APPROVAL');
  await check('approved-migration','lab-stage',envelope,'COMMITTED','COMMIT_CONFIRMED','POLICY_MATCH');
  await check('replay','lab-stage',envelope,'BLOCKED','APPROVAL_REPLAY','POLICY_MATCH');
}

async function confirmEnrollment(targets,key,ports){
  for(const t of targets){
    const signal=AbortSignal.timeout(15000);
    const e=await ports.neonGet(t,key,'endpoint',signal),b=await ports.neonGet(t,key,'branch',signal),d=await ports.neonGet(t,key,'databases',signal);
    ensure(enrollmentMatches(t,e,b,d),'Provider enrollment mismatch; stop.');
  }
}

// Independent read-only sessions using the restricted writer (not an admin).
// Maintainer/administrator must additionally reconcile through a separate trusted session.
async function audit(t,password,fixture){
  const signal=AbortSignal.timeout(30000);
  const {approvalId,grant}=fixture.envelope.approval.payload;
  return withDatabaseSession(t,password,signal,async sql=>{
    return sql.begin('read only',async tx=>{
      await tx`set local statement_timeout = '5s'`.signal(signal);
      await tx`set local search_path = pg_catalog`.signal(signal);
      const metadata=await readSessionMetadata(tx,t,signal);
      ensure(metadataMatches(t,metadata)&&metadata.sessionUser===t.role&&metadata.recovery===false,
        'Audit identity mismatch; stop and reconcile.');
      const [objects]=await tx`select count(*)::int as relations,
        count(*) filter (where c.relname='nx_neon_phase03' and c.relkind='r')::int as expected
        from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace
        where n.nspname='nexotarget_sandbox' and c.relkind in ('r','p','v','m','f','S')`.signal(signal);
      const [ledger]=await tx`select count(*)::int as ledger,
        count(*) filter (where approval_id=${approvalId}::uuid and artifact_digest=${grant.artifactDigest})::int as matching
        from nexotarget_guard.applied_approvals`.signal(signal);
      let rows=null;
      if(objects?.expected===1){
        const [table]=await tx`select count(*)::int as rows from nexotarget_sandbox.nx_neon_phase03`.signal(signal);
        rows=table?.rows;
      }
      ensure(objects&&ledger,'Audit did not return the expected state.');
      return {...objects,...ledger,rows};
    }).signal(signal);
  });
}

function runWorker(configPath,passwordEnv,password,key,envelope){
  return new Promise((ok,reject)=>{
    const invalid=()=>new SafeError('Worker unavailable or result unconfirmed; stop and reconcile. Do not retry automatically.');
    const env={NEXOTARGET_DISPOSABLE_ONLY:'YES',NEXOTARGET_PHASE03_OPERATOR_CONFIG:configPath,
      NEXOTARGET_NEON_API_KEY:key,[passwordEnv]:password};
    if(process.platform==='win32'&&process.env.SystemRoot)env.SystemRoot=process.env.SystemRoot;
    const child=spawn(process.execPath,[fileURLToPath(new URL('./phase03-executor.mjs',import.meta.url))],
      {shell:false,stdio:['pipe','pipe','pipe'],env});
    const chunks=[];let bytes=0,stderr=0,invalidOutput=false;
    const timeout=setTimeout(()=>{invalidOutput=true;child.kill();reject(invalid());},35000);
    child.stdout.on('data',chunk=>{
      bytes+=chunk.length;
      if(bytes>65536){invalidOutput=true;child.kill();}else chunks.push(chunk);
    });
    child.stderr.on('data',chunk=>{stderr+=chunk.length;if(stderr>65536){invalidOutput=true;child.kill();}});
    child.stdin.on('error',()=>{});
    child.on('error',()=>{clearTimeout(timeout);reject(invalid());});
    child.on('close',(code)=>{
      clearTimeout(timeout);
      try{
        ensure(!invalidOutput&&stderr===0,'Unexpected worker output.');
        const parsed=ExecutionResult.safeParse(JSON.parse(Buffer.concat(chunks).toString('utf8')));
        ensure(parsed.success&&parsed.data.exitCode===code,'Unexpected worker exit.');
        ok(parsed.data);
      }catch{reject(invalid());}
    });
    child.stdin.end(JSON.stringify(envelope));
  });
}

async function main(){
  const enrolled=parseProtectedEnrollment(process.argv.slice(2));
  ensure([24,26].includes(Number(process.versions.node.split('.')[0])),'Use Node.js 24 or 26.');
  ensure(process.env.NODE_TLS_REJECT_UNAUTHORIZED!=='0','Restore TLS certificate verification.');
  const key=process.env.NEXOTARGET_NEON_API_KEY;
  ensure(secret(key),'Reuse NEXOTARGET_NEON_API_KEY from the ignored local Phase 02 env file.');
  const dir=await mkdtemp(join(tmpdir(),'nexotarget-neon-executor-'));
  try{
    const ca=Buffer.from(rootCertificates.join('\n')+'\n','utf8');
    ensure(ca.length>0&&ca.length<=262144,'Unexpected Node CA bundle size.');
    const caFile=join(dir,'root.pem'),caSha256=createHash('sha256').update(ca).digest('hex');
    await writeFile(caFile,ca,{mode:0o600,flag:'wx'});
    const targets=enrolled.map(({passwordEnv,...t})=>({...t,caFile,caSha256}));
    const ports=createDatabasePorts();
    await confirmEnrollment(targets,key,ports);
    const passwords=new Map();
    for(const [i,t] of targets.entries()){
      const supplied=process.env[enrolled[i].passwordEnv];
      const password=supplied===undefined?await getPassword(t,key):supplied;
      ensure(secret(password),'Invalid dedicated lab writer password.');
      passwords.set(t.handle,password);
    }
    const fixture=makeLabFixture(targets);
    const {approvalId,grant}=fixture.envelope.approval.payload;
    console.log(JSON.stringify({table:TABLE,approvalId,artifactDigest:grant.artifactDigest}));
    for(const t of targets){
      const state=await audit(t,passwords.get(t.handle),fixture);
      ensure(auditMatches(state,false),'Expected an empty disposable sandbox and ledger; no migration submitted. Do not reset the lab.');
      console.log(JSON.stringify({target:t.handle,phase:'before',...state}));
    }
    const configs=new Map();
    const registrations=targets.map((t,i)=>({...t,passwordEnv:enrolled[i].passwordEnv,apiKeyEnv:'NEXOTARGET_NEON_API_KEY'}));
    for(const t of targets){
      const configPath=join(dir,t.handle+'.json');
      await writeFile(configPath,JSON.stringify({registrations,actualHandle:t.handle,principalId:fixture.principalId,
        policy:fixture.policy,approvalPublicKey:fixture.approvalPublicKey}),{mode:0o600,flag:'wx'});
      configs.set(t.handle,configPath);
    }
    await runScenarios(fixture,(handle,envelope)=>runWorker(configs.get(handle),
      enrolled.find(t=>t.handle===handle).passwordEnv,passwords.get(handle),key,envelope),
      result=>console.log(JSON.stringify(result)));
    await confirmEnrollment(targets,key,ports);
    for(const t of targets){
      const state=await audit(t,passwords.get(t.handle),fixture);
      console.log(JSON.stringify({target:t.handle,phase:'after',...state}));
      ensure(auditMatches(state,t.handle==='lab-stage'),'Unexpected durable lab state; independent admin reconciliation required.');
    }
    console.log('Neon protected disposable lab: PASS (restricted session audit). Independent admin reconciliation pending.');
  }finally{await rm(dir,{recursive:true,force:true});}
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  main().catch(e=>{
    console.error(e instanceof SafeError?e.message:'Lab unavailable or result unconfirmed. No raw exception or credential is printed. Do not retry automatically.');
    process.exitCode=1;
  });
}
