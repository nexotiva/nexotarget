import {createServer,type IncomingMessage,type ServerResponse,type Server} from 'node:http';
import {timingSafeEqual} from 'node:crypto';
import {Request} from '@nexotiva/nexotarget-schemas';
import {invokeAdvisory,type AdvisoryInvoke} from './advisory-preflight.js';
import {object} from './config.js';

export const HOOK_PORT=47821;
export const HOOK_PATH='/pre-tool-use';
const MAX_BODY=32768,MAX_REQUESTS=32;
const exact=(v:Record<string,unknown>,keys:string[])=>{
  const actual=Object.keys(v);
  return actual.length===keys.length&&actual.every(key=>keys.includes(key));
};
export type HookResponse={hookSpecificOutput:{hookEventName:'PreToolUse';permissionDecision:'ask'|'deny';permissionDecisionReason:string}};
const response=(decision:'ask'|'deny',reason:string):HookResponse=>({hookSpecificOutput:{
  hookEventName:'PreToolUse',permissionDecision:decision,permissionDecisionReason:reason}});
const deny=(reason:string)=>response('deny','NexoTarget: '+reason+'. No operation authorized.');
const tokenValid=(x:unknown):x is string=>typeof x==='string'&&/^[A-Za-z0-9_-]{43}$/.test(x);
const isAuthorized=(value:unknown,token:string):boolean=>{
  if(typeof value!=='string'||!value.startsWith('Bearer '))return false;
  const supplied=value.slice(7);
  return tokenValid(supplied)&&timingSafeEqual(Buffer.from(supplied,'ascii'),Buffer.from(token,'ascii'));
};

// Only a deliberately narrow external tool contract is modeled. The server
// name/source are additional cooperative checks, not authentication of a tool.
export async function evaluateHook(event:unknown,live:boolean,invoke?:AdvisoryInvoke):Promise<HookResponse>{
  if(!object(event)||event.hook_event_name!=='PreToolUse'||typeof event.tool_name!=='string')
    return deny('INVALID_HOOK_INPUT');
  if(!object(event.mcp_server)||event.mcp_server.name!=='nexotarget_lab'||event.mcp_server.source!=='user')
    return deny('UNTRUSTED_TOOL');
  const op=event.tool_name==='mcp__nexotarget_lab__read_metadata'?'read_metadata':
    event.tool_name==='mcp__nexotarget_lab__apply_reviewed_migration'?'apply_reviewed_migration':null;
  if(op===null)return deny('UNSUPPORTED_TOOL');
  const input=event.tool_input;
  if(!object(input)||!exact(input,op==='read_metadata'?['environment','resource']:['environment','resource','artifactDigest']))
    return deny('INVALID_REQUEST');
  const parsed=Request.safeParse({schemaVersion:1,mode:'enforce',environment:input.environment,resource:input.resource,
    operation:op,...(op==='apply_reviewed_migration'?{artifactDigest:input.artifactDigest}:{})});
  if(!parsed.success||(op==='apply_reviewed_migration'&&!parsed.data.artifactDigest))return deny('INVALID_REQUEST');
  const r=parsed.data;
  if(r.environment==='production')return deny('PRODUCTION_PROTECTED');
  const checked=await invokeAdvisory(r,live,invoke);
  if(!checked)return deny('VERIFICATION_FAILED');
  if(checked.decision!=='ALLOW')return deny(checked.reasonCode);
  // Never "allow", rewrite inputs or suppress the client's permission checks.
  return response('ask','NexoTarget: POLICY_MATCH (advisory only). Review this request independently; no execution permission or same-session guarantee is issued.');
}

function send(res:ServerResponse,status:number,body:HookResponse):void{
  if(res.destroyed||res.writableEnded)return;
  const data=JSON.stringify(body);
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Content-Length':Buffer.byteLength(data),
    'Cache-Control':'no-store','Connection':'close','X-Content-Type-Options':'nosniff'});
  res.end(data);
}
async function readBody(req:IncomingMessage):Promise<unknown>{
  const declared=req.headers['content-length'];
  if(declared!==undefined&&(!/^\d{1,6}$/.test(declared)||Number(declared)>MAX_BODY))throw Error('Invalid body');
  const timer=setTimeout(()=>req.destroy(),5000);
  try{
    const chunks:Buffer[]=[];let size=0;
    for await(const chunk of req){
      if(!Buffer.isBuffer(chunk))throw Error('Invalid body');
      size+=chunk.length;if(size>MAX_BODY)throw Error('Invalid body');
      chunks.push(chunk);
    }
    return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks,size)));
  }finally{clearTimeout(timer);}
}
export type HookServerOptions={token:string;live:boolean;port?:number;invoke?:AdvisoryInvoke};
export async function startHookServer(options:HookServerOptions):Promise<Server>{
  const {token,live,invoke}=options,port=options.port??HOOK_PORT;
  if(!tokenValid(token)||typeof live!=='boolean'||!Number.isInteger(port)||port<0||port>65535)throw Error('Invalid hook operator settings');
  let active=false,used=0;
  const server=createServer({maxHeaderSize:8192,requestTimeout:5000,headersTimeout:5000,keepAliveTimeout:1000},(req,res)=>{
    void (async()=>{
      const address=server.address();
      if(typeof address!=='object'||address===null||req.socket.remoteAddress!=='127.0.0.1'||
        req.headers.host!=='127.0.0.1:'+address.port||req.method!=='POST'||req.url!==HOOK_PATH||
        req.headers.origin!==undefined||!/^application\/json(?:;\s*charset=utf-8)?$/i.test(req.headers['content-type']??'')||
        req.headers['content-encoding']!==undefined){
        send(res,400,deny('INVALID_TRANSPORT'));return;
      }
      if(!isAuthorized(req.headers.authorization,token)){send(res,401,deny('UNAUTHORIZED_LOCAL_HOOK'));return;}
      if(active||used>=MAX_REQUESTS){send(res,429,deny('LOCAL_HOOK_LIMIT'));return;}
      // A bounded, operator-started foreground session; no queue or auto-retry.
      active=true;used++;
      try{
        const event=await readBody(req);
        const checked=await evaluateHook(event,live,invoke);
        send(res,200,checked);
      }catch{send(res,400,deny('INVALID_HOOK_INPUT'));}
      finally{active=false;}
    })().catch(()=>{try{send(res,500,deny('VERIFICATION_FAILED'));}catch{res.destroy();}});
  });
  server.maxConnections=8;server.maxRequestsPerSocket=1;
  server.on('clientError',(_error,socket)=>socket.destroy());
  await new Promise<void>((resolve,reject)=>{
    server.once('error',reject);
    server.listen(port,'127.0.0.1',()=>{server.removeListener('error',reject);resolve();});
  });
  return server;
}
