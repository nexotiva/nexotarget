import postgres from 'postgres';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { checkServerIdentity, rootCertificates } from 'node:tls';
import { request as httpsRequest } from 'node:https';
import {validRegistration, secret, type RegisteredTarget, type NeonTarget, type ResolverPorts} from './resolvers.js';

const MAX_BODY=1024*1024;
// Only explicitly constructed, fixed-message errors may cross the advisory transport boundary.
class SafeConnectionError extends Error {}
/** Internal only: operator-owned, dedicated direct connection. Never expose the SQL handle to a caller. */
export async function withDatabaseSession<T>(
  t:Readonly<RegisteredTarget>, password:string, signal:AbortSignal, work:(sql:postgres.Sql)=>Promise<T>
):Promise<T>{
  signal.throwIfAborted();
  if(!validRegistration(t)||!secret(password)||process.env.NODE_TLS_REJECT_UNAUTHORIZED==='0')throw new SafeConnectionError('Invalid operator connection');
  let ca:Buffer;
  try{
    ca=await readFile(t.caFile);
    if(ca.length<1||ca.length>262144||createHash('sha256').update(ca).digest('hex')!==t.caSha256)throw Error('Untrusted CA');
  }catch{throw new SafeConnectionError('PostgreSQL trust material unavailable');}
  signal.throwIfAborted();
  const sql=postgres({
    host:t.host,port:t.port,database:t.database,username:t.role,password,
    ssl:{ca,rejectUnauthorized:true,minVersion:'TLSv1.2',checkServerIdentity:(_host,cert)=>checkServerIdentity(t.host,cert)},
    sslnegotiation:'postgres',channel_binding:'require',require_auth:'scram-sha-256',
    max:1,min:0,max_pipeline:1,connect_timeout:5,queue_timeout:5,query_timeout:5,cancel_timeout:1,
    idle_timeout:2,max_lifetime:30,prepare:false,fetch_types:false,infer:false,debug:false,onnotice:false,
    target_session_attrs:'primary',connection:{application_name:'nexotarget-verification'}
  });
  let closing:Promise<void>|undefined;
  const close=()=>closing??=sql.end({timeout:0});
  const onAbort=()=>{void close().catch(()=>{});};
  signal.addEventListener('abort',onAbort,{once:true});
  try{
    signal.throwIfAborted();
    const value=await work(sql);
    return value;
  }finally{
    signal.removeEventListener('abort',onAbort);
    try{await close();}catch{throw Error('PostgreSQL session cleanup failed');}
  }
}

/** Fixed catalog reads; used by both the advisory and the protected transaction. */
export async function readSessionMetadata(tx:postgres.TransactionSql,t:Readonly<RegisteredTarget>,signal:AbortSignal):Promise<unknown>{
      const rows=t.provider==='postgresql'
        ? await tx`select pg_catalog.json_build_object(
            'database',pg_catalog.current_database(),'role',current_user,'oid',d.oid::text,
            'readOnly',pg_catalog.current_setting('transaction_read_only'),'pid',pg_catalog.pg_backend_pid()::text,'sessionUser',session_user,
            'systemIdentifier',c.system_identifier::text,
            'ssl',(select ssl from pg_catalog.pg_stat_ssl where pid=pg_catalog.pg_backend_pid()),
            'recovery',pg_catalog.pg_is_in_recovery()) as metadata
          from pg_catalog.pg_database as d cross join pg_catalog.pg_control_system() as c
          where d.datname=pg_catalog.current_database()`.signal(signal)
        : await tx`select pg_catalog.json_build_object(
            'database',pg_catalog.current_database(),'role',current_user,'oid',d.oid::text,
            'readOnly',pg_catalog.current_setting('transaction_read_only'),'pid',pg_catalog.pg_backend_pid()::text,'sessionUser',session_user,'recovery',pg_catalog.pg_is_in_recovery()) as metadata
          from pg_catalog.pg_database as d where d.datname=pg_catalog.current_database()`.signal(signal);
      if(rows.length!==1||!rows[0])throw Error('Unexpected metadata row count');
      const metadata:unknown=rows[0].metadata;
      return metadata;
}

async function probe(t:Readonly<RegisteredTarget>,password:string,signal:AbortSignal):Promise<unknown>{
  try{
    return await withDatabaseSession(t,password,signal,async sql=>{
      const observed=await sql.begin('read only',async tx=>{
        signal.throwIfAborted();
        await tx`set local statement_timeout = '5s'`.signal(signal);
        await tx`set local search_path = pg_catalog`.signal(signal);
        const metadata=await readSessionMetadata(tx,t,signal);
        await tx.rollback();
        return metadata;
      }).signal(signal);
      signal.throwIfAborted();
      return observed;
    });
  }catch(error){if(error instanceof SafeConnectionError)throw error;throw Error('PostgreSQL metadata unavailable');}
}
function neonGet(t:Readonly<NeonTarget>,apiKey:string,resource:'endpoint'|'branch'|'databases',signal:AbortSignal):Promise<unknown>{
  // Revalidate even direct calls to the operator-only transport. Fixed origin and GET only.
  if(process.env.NODE_TLS_REJECT_UNAUTHORIZED==='0'||!validRegistration(t)||t.provider!=='neon'||!secret(apiKey)||!['endpoint','branch','databases'].includes(resource))return Promise.reject(Error('Invalid Neon connection'));
  const base='/api/v2/projects/'+t.projectId;
  const path=resource==='endpoint'?base+'/endpoints/'+t.endpointId:base+'/branches/'+t.branchId+(resource==='databases'?'/databases':'');
  return new Promise((resolve,reject)=>{
    const fail=()=>reject(Error('Neon metadata unavailable'));
    const req=httpsRequest({hostname:'console.neon.tech',port:443,path,method:'GET',agent:false,rejectUnauthorized:true,ca:[...rootCertificates],minVersion:'TLSv1.2',signal,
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
/** Built-in JavaScript database transport. No external executable or native bindings. */
export function createDatabasePorts():ResolverPorts{
  return Object.freeze({probe,neonGet,now:()=>Date.now()});
}
/** Compatibility name for the private pre-alpha SDK. No psql path is needed. */
export const createNativePorts=createDatabasePorts;
