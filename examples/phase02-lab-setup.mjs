// Operator-only Neon smoke test. IDs must come from independent lab enrollment.
// No production, account changes, SQL writes, secret files or external executables.
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {rootCertificates} from 'node:tls';
import {createHash} from 'node:crypto';
import {request as httpsRequest} from 'node:https';
import {createDatabasePorts,createTargetResolver,canonicalIdentity,checkResolved} from '@nexotiva/nexotarget-sdk';

const database='nexotarget_lab', role='nexotarget_probe';
const id=/^[a-z0-9][a-z0-9-]{0,59}$/;
const number=/^[1-9][0-9]{0,9}$/;
const validSecret=value=>typeof value==='string'&&value.length>0&&value.length<=4096&&!/[\x00-\x1f\x7f]/.test(value);
class SafeError extends Error{}
const fail=message=>{throw new SafeError(message);};

export function parseEnrollment(args){
  if(args.length!==7||args[0]!=='--run-disposable-lab'||args[1]!=='--project'||args[3]!=='--stage'||args[5]!=='--other'||!id.test(args[2]??''))fail('Provide explicit disposable project and two independently enrolled targets.');
  const projectId=args[2];
  const parse=(value,handle,passwordEnv)=>{
    const parts=value.split(':');
    if(parts.length!==5)fail('Each target must be branch:endpoint:hostname:providerDatabaseId:databaseOid.');
    const [branchId,endpointId,host,providerDatabaseId,databaseOid]=parts;
    if(!id.test(branchId)||!branchId.startsWith('br-')||!id.test(endpointId)||!endpointId.startsWith('ep-')||
      host.length>253||!host.startsWith(endpointId+'.')||!host.endsWith('.neon.tech')||!host.split('.').every(x=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(x))||
      !number.test(providerDatabaseId)||!number.test(databaseOid)||BigInt(databaseOid)>4294967295n)fail('Invalid enrolled direct target.');
    return {provider:'neon',handle,projectId,branchId,endpointId,host,providerDatabaseId,databaseOid,database,role,port:5432,passwordEnv};
  };
  const a=parse(args[4],'lab-stage','NEXOTARGET_STAGE_PASSWORD'),b=parse(args[6],'lab-other','NEXOTARGET_OTHER_PASSWORD');
  if(a.branchId===b.branchId||a.endpointId===b.endpointId||a.host===b.host||a.providerDatabaseId===b.providerDatabaseId)fail('Two distinct disposable branches and database records are required.');
  return [a,b];
}

export function enrollmentMatches(t,endpoint,branch,databases){
  const e=endpoint?.endpoint,b=branch?.branch,db=databases?.databases;
  return e?.id===t.endpointId&&e.project_id===t.projectId&&e.branch_id===t.branchId&&e.host===t.host&&e.type==='read_write'&&
    b?.id===t.branchId&&b.project_id===t.projectId&&b.name===t.handle&&Array.isArray(db)&&db.length<=10000&&
    db.filter(x=>x?.name===t.database).length===1&&db.filter(x=>x?.name===t.database&&x.branch_id===t.branchId&&String(x.id)===t.providerDatabaseId).length===1;
}

// Internal operator examples only; caller must first corroborate the explicit enrollment.
export function getPassword(t,key){
  if(t.database!==database||!['nexotarget_probe','nexotarget_executor'].includes(t.role)||!validSecret(key))
    return Promise.reject(new SafeError('Invalid dedicated disposable lab role.'));
  // Only the exact enrolled project/branch/endpoint and non-owner lab role.
  const params=new URLSearchParams({branch_id:t.branchId,endpoint_id:t.endpointId,database_name:t.database,role_name:t.role,pooled:'false'});
  const path='/api/v2/projects/'+t.projectId+'/connection_uri?'+params;
  return new Promise((ok,reject)=>{
    const error=()=>reject(new SafeError('Neon could not return the lab role password. Set the corresponding dedicated lab-role password locally if your scoped key cannot read it.'));
    const req=httpsRequest({hostname:'console.neon.tech',port:443,path,method:'GET',agent:false,ca:[...rootCertificates],rejectUnauthorized:true,minVersion:'TLSv1.2',
      signal:AbortSignal.timeout(10000),headers:{Authorization:'Bearer '+key,Accept:'application/json'}},res=>{
      if(res.statusCode!==200){res.destroy();error();return;}
      let size=0;const chunks=[];
      res.on('data',chunk=>{size+=chunk.length;if(size>65536){res.destroy();error();}else chunks.push(chunk);});
      res.on('error',error);res.on('aborted',error);
      res.on('end',()=>{
        try{
          const uri=new URL(JSON.parse(Buffer.concat(chunks).toString('utf8')).uri);
          const password=decodeURIComponent(uri.password);
          if(!['postgresql:','postgres:'].includes(uri.protocol)||uri.hostname!==t.host||uri.port&&uri.port!=='5432'||
            decodeURIComponent(uri.username)!==t.role||decodeURIComponent(uri.pathname)!=='/'+t.database||!validSecret(password))throw Error('Invalid connection response');
          ok(password);
        }catch{error();}
      });
    });
    req.on('error',error);req.end();
  });
}

async function main(){
  const enrolled=parseEnrollment(process.argv.slice(2));
  if(![24,26].includes(Number(process.versions.node.split('.')[0])))fail('Use Node.js 24 or 26.');
  if(process.env.NODE_TLS_REJECT_UNAUTHORIZED==='0')fail('Restore TLS certificate verification before continuing.');
  const key=process.env.NEXOTARGET_NEON_API_KEY;
  if(!validSecret(key))fail('Set NEXOTARGET_NEON_API_KEY in your ignored local environment file.');
  const dir=await mkdtemp(join(tmpdir(),'nexotarget-lab-'));
  try{
    // Built-in Node public CA roots: no external CA download or admin rights.
    const ca=Buffer.from(rootCertificates.join('\n')+'\n','utf8');
    if(ca.length<1||ca.length>262144)fail('Unexpected Node CA bundle size.');
    const caFile=join(dir,'root.pem'),caSha256=createHash('sha256').update(ca).digest('hex');
    await writeFile(caFile,ca,{mode:0o600,flag:'wx'});
    const targets=enrolled.map(({passwordEnv,...t})=>({...t,caFile,caSha256}));
    const ports=createDatabasePorts(),passwords=new Map();
    const resolver=createTargetResolver(targets,async handle=>{
      const password=passwords.get(handle);
      return password?{password,apiKey:key}:undefined;
    },ports,{timeoutMs:30000});
    // Before reading any secret, corroborate all independently enrolled provider identities.
    for(const [i,t] of targets.entries()){
      const signal=AbortSignal.timeout(15000);
      const e=await ports.neonGet(t,key,'endpoint',signal),b=await ports.neonGet(t,key,'branch',signal),d=await ports.neonGet(t,key,'databases',signal);
      if(!enrollmentMatches(t,e,b,d))fail('Enrollment mismatch; no database connection attempted.');
      const supplied=process.env[enrolled[i].passwordEnv];
      const password=supplied||await getPassword(t,key);
      if(!validSecret(password))fail('Invalid lab role password.');
      passwords.set(t.handle,password);
      console.log('Provider metadata confirmed: '+t.handle);
    }
    const [stage,other]=targets;
    const inventory=[{environment:'staging',resource:'lab-db',identity:canonicalIdentity(stage)},{environment:'production',resource:'lab-db',identity:canonicalIdentity(other)}];
    const revisionDigest=createHash('sha256').update(JSON.stringify(inventory)).digest('hex'),now=Date.now();
    const request={schemaVersion:1,mode:'enforce',environment:'staging',resource:'lab-db',operation:'read_metadata'};
    const ctx={schemaVersion:1,principalId:'disposable-local-operator',policy:{state:'trusted',revisionDigest,maxEvidenceAgeMs:30000,inventory,denyOperations:[],approvalOperations:[]},
      grant:{principalId:'disposable-local-operator',environment:'staging',resource:'lab-db',operation:'read_metadata',policyRevisionDigest:revisionDigest,targetIdentity:inventory[0].identity,notBeforeMs:now,expiresAtMs:now+120000}};
    const match=await checkResolved(request,ctx,resolver,stage.handle);
    const mismatch=await checkResolved(request,ctx,resolver,other.handle);
    console.log(JSON.stringify({matchingTarget:match,wrongTarget:mismatch},null,2));
    const valid=match.decision==='ALLOW'&&match.reasonCode==='POLICY_MATCH'&&mismatch.decision==='DENY'&&mismatch.reasonCode==='TARGET_MISMATCH'&&[match,mismatch].every(r=>!r.enforcement&&!r.executionPermitted&&!r.operationExecuted);
    if(!valid)fail('Live lab not accepted. Share only the sanitized decisions above.');
    console.log('Neon disposable lab: PASS. No operation executed.');
  }finally{await rm(dir,{recursive:true,force:true});}
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  main().catch(e=>{console.error(e instanceof SafeError?e.message:'Lab unavailable. No raw exception or credential is printed.');process.exitCode=1;});
}
