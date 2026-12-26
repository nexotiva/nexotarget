import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { isAbsolute, join } from 'node:path';
import { tmpdir } from 'node:os';
import { request as httpsRequest } from 'node:https';
import {validRegistration, secret, type RegisteredTarget, type NeonTarget, type ResolverPorts} from './resolvers.js';

const POSTGRES_QUERY = "BEGIN READ ONLY; SET LOCAL statement_timeout='5s'; SET LOCAL search_path=pg_catalog; SELECT pg_catalog.json_build_object('database',pg_catalog.current_database(),'role',current_user,'oid',d.oid::text,'readOnly',pg_catalog.current_setting('transaction_read_only'),'systemIdentifier',c.system_identifier::text,'ssl',(SELECT ssl FROM pg_catalog.pg_stat_ssl WHERE pid=pg_catalog.pg_backend_pid()),'recovery',pg_catalog.pg_is_in_recovery()) FROM pg_catalog.pg_database AS d CROSS JOIN pg_catalog.pg_control_system() AS c WHERE d.datname=pg_catalog.current_database(); ROLLBACK;";
const NEON_QUERY = "BEGIN READ ONLY; SET LOCAL statement_timeout='5s'; SET LOCAL search_path=pg_catalog; SELECT pg_catalog.json_build_object('database',pg_catalog.current_database(),'role',current_user,'oid',d.oid::text,'readOnly',pg_catalog.current_setting('transaction_read_only')) FROM pg_catalog.pg_database AS d WHERE d.datname=pg_catalog.current_database(); ROLLBACK;";
const MAX_BODY=1024*1024;
function isolatedEnv():NodeJS.ProcessEnv{
  const env:NodeJS.ProcessEnv={LC_ALL:'C',LANG:'C'};
  if(process.platform==='win32'&&process.env.SystemRoot)env.SystemRoot=process.env.SystemRoot;
  return env;
}
function runPsql(executable:string,args:string[],env:NodeJS.ProcessEnv,signal:AbortSignal):Promise<string>{
  return new Promise((resolve,reject)=>{
    execFile(executable,args,{env,signal,timeout:15000,maxBuffer:65536,encoding:'utf8',windowsHide:true,shell:false},(err,stdout)=>{
      if(err)reject(Error('PostgreSQL metadata unavailable'));else resolve(stdout);
    });
  });
}
const pgpassEscape=(s:string)=>s.replace(/\\/g,'\\\\').replace(/:/g,'\\:');
async function probe(executable:string,t:Readonly<RegisteredTarget>,password:string,signal:AbortSignal):Promise<unknown>{
  signal.throwIfAborted();
  if(!validRegistration(t)||!secret(password))throw Error('Invalid operator connection');
  const dir=await mkdtemp(join(tmpdir(),'nexotarget-'));
  try{
    const ca=await readFile(t.caFile);
    if(ca.length<1||ca.length>262144||createHash('sha256').update(ca).digest('hex')!==t.caSha256)throw Error('Untrusted CA');
    const root=join(dir,'root.pem'), pass=join(dir,'pgpass');
    await writeFile(root,ca,{mode:0o600,flag:'wx'});
    await writeFile(pass,[t.host,String(t.port),t.database,t.role,password].map(pgpassEscape).join(':')+'\n',{mode:0o600,flag:'wx'});
    const env:NodeJS.ProcessEnv={...isolatedEnv(),PGHOST:t.host,PGPORT:String(t.port),PGDATABASE:t.database,PGUSER:t.role,PGPASSFILE:pass,
      PGSSLMODE:'verify-full',PGSSLROOTCERT:root,PGSSLCERTMODE:'disable',PGGSSENCMODE:'disable',PGCHANNELBINDING:'require',
      PGSSLMINPROTOCOLVERSION:'TLSv1.2',PGCONNECT_TIMEOUT:'5',PGCLIENTENCODING:'UTF8'};
    const version=await runPsql(executable,['--version'],isolatedEnv(),signal);
    const major=/^psql \(PostgreSQL\) ([0-9]+)\./.exec(version.trim())?.[1];
    if(!major||Number(major)<16)throw Error('Unsupported PostgreSQL client');
    const stdout=await runPsql(executable,['--no-psqlrc','--no-password','--quiet','--no-align','--tuples-only','--set=ON_ERROR_STOP=1','--command',t.provider==='postgresql'?POSTGRES_QUERY:NEON_QUERY],env,signal);
    // One JSON row only. Never expose stdout/stderr or driver exceptions.
    return JSON.parse(stdout.trim()) as unknown;
  }finally{await rm(dir,{recursive:true,force:true});}
}
function neonGet(t:Readonly<NeonTarget>,apiKey:string,resource:'endpoint'|'branch'|'databases',signal:AbortSignal):Promise<unknown>{
  // Revalidate even direct calls to the operator-only transport. Fixed origin and GET only.
  if(!validRegistration(t)||t.provider!=='neon'||!secret(apiKey)||!['endpoint','branch','databases'].includes(resource))return Promise.reject(Error('Invalid Neon connection'));
  const base='/api/v2/projects/'+t.projectId;
  const path=resource==='endpoint'?base+'/endpoints/'+t.endpointId:base+'/branches/'+t.branchId+(resource==='databases'?'/databases':'');
  return new Promise((resolve,reject)=>{
    const fail=()=>reject(Error('Neon metadata unavailable'));
    const req=httpsRequest({hostname:'console.neon.tech',port:443,path,method:'GET',agent:false,rejectUnauthorized:true,minVersion:'TLSv1.2',signal,
      headers:{Accept:'application/json',Authorization:'Bearer '+apiKey}},res=>{
      if(res.statusCode!==200){res.destroy();fail();return;}
      let total=0;const chunks:Buffer[]=[];
      res.on('data',(chunk:Buffer)=>{total+=chunk.length;if(total>MAX_BODY){res.destroy();fail();}else chunks.push(chunk);});
      res.on('error',fail);
      res.on('aborted',fail);
      res.on('end',()=>{try{resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown);}catch{fail();}});
    });
    req.on('error',fail);
    req.setTimeout(5000,()=>{req.destroy();fail();});
    req.end();
  });
}
/** Built-in native transport. Absolute executable path and OS trust are operator-owned.
 * This is a fixed metadata probe, not an arbitrary command/SQL executor. */
export function createNativePorts(psqlPath:string):ResolverPorts{
  if(typeof psqlPath!=='string'||!isAbsolute(psqlPath)||/[\x00-\x1f]/.test(psqlPath))throw Error('Invalid trusted psql path');
  return Object.freeze({probe:(t:Readonly<RegisteredTarget>,password:string,signal:AbortSignal)=>probe(psqlPath,t,password,signal),neonGet,now:()=>Date.now()});
}
