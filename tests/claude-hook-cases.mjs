import assert from 'node:assert/strict';
import {request} from 'node:http';
import {readFile} from 'node:fs/promises';
import {evaluateHook,startHookServer,HOOK_PATH,HOOK_PORT} from '../packages/cli/dist/claude-hook.js';
import {runCli} from '../packages/cli/dist/index.js';

const token='a'.repeat(43);
const event={hook_event_name:'PreToolUse',tool_name:'mcp__nexotarget_lab__read_metadata',mcp_server:{name:'nexotarget_lab',source:'user'},
  tool_input:{environment:'staging',resource:'db'},session_id:'private-session',transcript_path:'/private/path'};
const r=(patch={})=>({schemaVersion:1,decision:'ALLOW',reasonCode:'POLICY_MATCH',expectedEnvironment:'staging',resolvedEnvironment:'staging',
  mode:'enforce',protectionLevel:'verification',enforcement:false,executionPermitted:false,operationExecuted:false,exitCode:0,...patch});
const cli=(result,patch={})=>({stdout:JSON.stringify(result),stderr:'',exitCode:result.exitCode,...patch});
const noCall=async()=>assert.fail('Unexpected verifier invocation');
const denied=(o,reason)=>{assert.equal(o.hookSpecificOutput.hookEventName,'PreToolUse');
  assert.equal(o.hookSpecificOutput.permissionDecision,'deny');assert.match(o.hookSpecificOutput.permissionDecisionReason,new RegExp(reason));
  assert.equal(Object.hasOwn(o.hookSpecificOutput,'updatedInput'),false);};
export const post=(server,body,headers={},path=HOOK_PATH,method='POST')=>new Promise((resolve,reject)=>{
  const data=typeof body==='string'?body:JSON.stringify(body);
  const req=request({host:'127.0.0.1',port:server.address().port,path,method,agent:false,
    headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(data),Authorization:'Bearer '+token,...headers},timeout:3000},res=>{
    let text='';res.setEncoding('utf8');res.on('data',x=>text+=x);res.on('end',()=>{try{resolve({status:res.statusCode,body:JSON.parse(text)});}catch(e){reject(e);}});
  });
  req.on('timeout',()=>req.destroy(Error('fixture timeout')));req.on('error',reject);req.end(data);
});
async function withServer(options,fn){
  const server=await startHookServer({port:0,token,live:false,...options});
  try{assert.equal(server.address().address,'127.0.0.1');await fn(server);}
  finally{await new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});}
}

export function registerHookCases(test){
  test('Claude hook example uses scoped matcher, native HTTP and failure blocking',async()=>{
    const s=JSON.parse(await readFile(new URL('../examples/claude-hook.settings.example.json',import.meta.url),'utf8'));
    const h=s.hooks.PreToolUse[0],handler=h.hooks[0];
    assert.equal(Object.hasOwn(s,'requiredMinimumVersion'),false);assert.equal(h.matcher,'^mcp__nexotarget_lab__.*$');
    assert.equal(handler.type,'http');assert.equal(handler.url,'http://127.0.0.1:'+HOOK_PORT+HOOK_PATH);
    assert.equal(handler.onFailure,'block');assert.equal(handler.timeout,40);
    assert.deepEqual(handler.allowedEnvVars,['NEXOTARGET_HOOK_TOKEN']);assert.equal(handler.headers.Authorization,'Bearer $NEXOTARGET_HOOK_TOKEN');
    const smoke=JSON.parse(await readFile(new URL('../examples/claude-hook.smoke.settings.json',import.meta.url),'utf8'));
    assert.equal(smoke.hooks.PreToolUse[0].matcher,'^(Bash|PowerShell)
  });
  test('Hook refuses invalid events, unsupported tools and unknown or project MCP provenance',async()=>{
    for(const e of [null,[],{...event,hook_event_name:'PostToolUse'},{...event,tool_name:undefined}])
      denied(await evaluateHook(e,true,noCall),'INVALID_HOOK_INPUT');
    for(const e of [{...event,mcp_server:undefined},{...event,mcp_server:{name:'other',source:'user'}},{...event,mcp_server:{name:'nexotarget_lab',source:'project'}}])
      denied(await evaluateHook(e,true,noCall),'UNTRUSTED_TOOL');
    for(const name of ['Bash','PowerShell','mcp__nexotarget_lab__query','mcp__nexotarget_lab__run'])
      denied(await evaluateHook({...event,tool_name:name},true,noCall),'UNSUPPORTED_TOOL');
  });
  test('Hook rejects extra arguments, raw SQL, target overrides and production without probing',async()=>{
    for(const patch of [{sql:'secret SQL'},{actualHandle:'other'},{config:'/secret'},{resource:'bad\nvalue'},{artifactDigest:'a'.repeat(64)},{mode:'observe'},{resource:undefined}])
      denied(await evaluateHook({...event,tool_input:{...event.tool_input,...patch}},true,noCall),'INVALID_REQUEST');
    denied(await evaluateHook({...event,tool_input:{...event.tool_input,environment:'production'}},true,noCall),'PRODUCTION_PROTECTED');
  });
  test('Hook forces canonical enforce JSON check and asks rather than allowing',async()=>{
    const out=await evaluateHook(event,true,async args=>{
      assert.deepEqual(args,['check','--environment','staging','--resource','db','--operation','read_metadata','--mode','enforce','--format','json','--live']);
      return cli(r());
    });
    assert.equal(out.hookSpecificOutput.permissionDecision,'ask');assert.match(out.hookSpecificOutput.permissionDecisionReason,/POLICY_MATCH/);
    assert.ok(!JSON.stringify(out).includes('private-session'));assert.ok(!JSON.stringify(out).includes('/private/path'));
    assert.equal(Object.hasOwn(out.hookSpecificOutput,'updatedInput'),false);
  });
  test('Hook requires exact reviewed digest for modeled migration advisory request',async()=>{
    const name='mcp__nexotarget_lab__apply_reviewed_migration';
    for(const input of [event.tool_input,{...event.tool_input,artifactDigest:'invalid'},{...event.tool_input,artifactDigest:'a'.repeat(64),sql:'x'}])
      denied(await evaluateHook({...event,tool_name:name,tool_input:input},true,noCall),'INVALID_REQUEST');
    const digest='b'.repeat(64);
    const out=await evaluateHook({...event,tool_name:name,tool_input:{...event.tool_input,artifactDigest:digest}},true,async args=>{
      assert.deepEqual(args.slice(-3),['--artifact-digest',digest,'--live']);return cli(r());
    });assert.equal(out.hookSpecificOutput.permissionDecision,'ask');
  });
  test('Hook denies wrong destination, expired evidence, missing approval and failed verification',async()=>{
    for(const [decision,reason,exit,resolved] of [['DENY','TARGET_MISMATCH',1,'development'],['DENY','EVIDENCE_EXPIRED',1,null],
      ['APPROVAL_REQUIRED','APPROVAL_REQUIRED',1,'staging'],['DENY','VERIFICATION_FAILED',2,null]]){
      denied(await evaluateHook(event,true,async()=>cli(r({decision,reasonCode:reason,exitCode:exit,resolvedEnvironment:resolved}))),reason);
    }
  });
  test('Hook rejects offline ALLOW, tampered flags and malformed verifier output',async()=>{
    denied(await evaluateHook(event,false,async()=>cli(r())),'VERIFICATION_FAILED');
    for(const o of [cli(r({mode:'observe'})),cli(r({executionPermitted:true})),cli(r({operationExecuted:true})),cli(r(),{stdout:'not json'}),
      cli(r(),{stderr:'private error'}),cli(r({resolvedEnvironment:'development'}))])
      denied(await evaluateHook(event,true,async()=>o),'VERIFICATION_FAILED');
    denied(await evaluateHook(event,true,async()=>{throw Error('private exception');}),'VERIFICATION_FAILED');
  });
  test('Actual CLI offline hook refuses without configuration and never probes',async()=>{
    let calls=0;const ports={now:()=>Date.now(),neonGet:async()=>{calls++;throw Error('unexpected');},probe:async()=>{calls++;throw Error('unexpected');}};
    const out=await evaluateHook(event,false,args=>runCli(args,{env:{},nodeVersion:'24.0.0',ports}));
    denied(out,'INVALID_TRUSTED_CONTEXT');assert.equal(calls,0);
  });
  test('Loopback hook rejects invalid token, browser origin, path, method and media type',()=>withServer({invoke:noCall},async server=>{
    for(const [headers,path,method,status] of [[{Authorization:'Bearer '+'b'.repeat(43)},HOOK_PATH,'POST',401],
      [{Origin:'https://example.invalid'},HOOK_PATH,'POST',400],[{},'/other','POST',400],[{},HOOK_PATH,'GET',400],
      [{'Content-Type':'text/plain'},HOOK_PATH,'POST',400],[{Host:'example.invalid'},HOOK_PATH,'POST',400]]){
      const out=await post(server,event,headers,path,method);assert.equal(out.status,status);assert.equal(out.body.hookSpecificOutput.permissionDecision,'deny');
    }
  }));
  test('Loopback hook handles malformed and oversized JSON without forwarding',()=>withServer({invoke:noCall},async server=>{
    const a=await post(server,'{broken');assert.equal(a.status,400);denied(a.body,'INVALID_HOOK_INPUT');
    const b=await post(server,'x'.repeat(32769));assert.equal(b.status,400);denied(b.body,'INVALID_HOOK_INPUT');
  }));
  test('Loopback hook emits native JSON ask only for matching advisory result',()=>withServer({live:true,invoke:async()=>cli(r())},async server=>{
    const o=await post(server,event);assert.equal(o.status,200);assert.equal(o.body.hookSpecificOutput.permissionDecision,'ask');
    assert.ok(!JSON.stringify(o).includes(token));assert.ok(!JSON.stringify(o).includes('private-session'));
  }));
  test('Loopback hook rejects overlapping requests and limits foreground session to 32',()=>withServer({live:true,invoke:async()=>cli(r())},async server=>{
    for(let i=0;i<32;i++){const o=await post(server,event);assert.equal(o.status,200);}
    const o=await post(server,event);assert.equal(o.status,429);denied(o.body,'LOCAL_HOOK_LIMIT');
  }));
  test('Loopback hook has no queue and refuses a second concurrent verification',async()=>{
    let enter,release;const entered=new Promise(r=>enter=r),wait=new Promise(r=>release=r);
    await withServer({live:true,invoke:async()=>{enter();await wait;return cli(r());}},async server=>{
      const first=post(server,event);try{await entered;const second=await post(server,event);assert.equal(second.status,429);denied(second.body,'LOCAL_HOOK_LIMIT');}
      finally{release();await first;}
    });
  });
  test('Invalid local token fails before starting a listener',async()=>{await assert.rejects(startHookServer({token:'short',live:false,port:0}));});
}
);assert.deepEqual(smoke.hooks.PreToolUse[0].hooks,h.hooks);
  });
  test('Hook refuses invalid events, unsupported tools and unknown or project MCP provenance',async()=>{
    for(const e of [null,[],{...event,hook_event_name:'PostToolUse'},{...event,tool_name:undefined}])
      denied(await evaluateHook(e,true,noCall),'INVALID_HOOK_INPUT');
    for(const e of [{...event,mcp_server:undefined},{...event,mcp_server:{name:'other',source:'user'}},{...event,mcp_server:{name:'nexotarget_lab',source:'project'}}])
      denied(await evaluateHook(e,true,noCall),'UNTRUSTED_TOOL');
    for(const name of ['Bash','PowerShell','mcp__nexotarget_lab__query','mcp__nexotarget_lab__run'])
      denied(await evaluateHook({...event,tool_name:name},true,noCall),'UNSUPPORTED_TOOL');
  });
  test('Hook rejects extra arguments, raw SQL, target overrides and production without probing',async()=>{
    for(const patch of [{sql:'secret SQL'},{actualHandle:'other'},{config:'/secret'},{resource:'bad\nvalue'},{artifactDigest:'a'.repeat(64)},{mode:'observe'},{resource:undefined}])
      denied(await evaluateHook({...event,tool_input:{...event.tool_input,...patch}},true,noCall),'INVALID_REQUEST');
    denied(await evaluateHook({...event,tool_input:{...event.tool_input,environment:'production'}},true,noCall),'PRODUCTION_PROTECTED');
  });
  test('Hook forces canonical enforce JSON check and asks rather than allowing',async()=>{
    const out=await evaluateHook(event,true,async args=>{
      assert.deepEqual(args,['check','--environment','staging','--resource','db','--operation','read_metadata','--mode','enforce','--format','json','--live']);
      return cli(r());
    });
    assert.equal(out.hookSpecificOutput.permissionDecision,'ask');assert.match(out.hookSpecificOutput.permissionDecisionReason,/POLICY_MATCH/);
    assert.ok(!JSON.stringify(out).includes('private-session'));assert.ok(!JSON.stringify(out).includes('/private/path'));
    assert.equal(Object.hasOwn(out.hookSpecificOutput,'updatedInput'),false);
  });
  test('Hook requires exact reviewed digest for modeled migration advisory request',async()=>{
    const name='mcp__nexotarget_lab__apply_reviewed_migration';
    for(const input of [event.tool_input,{...event.tool_input,artifactDigest:'invalid'},{...event.tool_input,artifactDigest:'a'.repeat(64),sql:'x'}])
      denied(await evaluateHook({...event,tool_name:name,tool_input:input},true,noCall),'INVALID_REQUEST');
    const digest='b'.repeat(64);
    const out=await evaluateHook({...event,tool_name:name,tool_input:{...event.tool_input,artifactDigest:digest}},true,async args=>{
      assert.deepEqual(args.slice(-3),['--artifact-digest',digest,'--live']);return cli(r());
    });assert.equal(out.hookSpecificOutput.permissionDecision,'ask');
  });
  test('Hook denies wrong destination, expired evidence, missing approval and failed verification',async()=>{
    for(const [decision,reason,exit,resolved] of [['DENY','TARGET_MISMATCH',1,'development'],['DENY','EVIDENCE_EXPIRED',1,null],
      ['APPROVAL_REQUIRED','APPROVAL_REQUIRED',1,'staging'],['DENY','VERIFICATION_FAILED',2,null]]){
      denied(await evaluateHook(event,true,async()=>cli(r({decision,reasonCode:reason,exitCode:exit,resolvedEnvironment:resolved}))),reason);
    }
  });
  test('Hook rejects offline ALLOW, tampered flags and malformed verifier output',async()=>{
    denied(await evaluateHook(event,false,async()=>cli(r())),'VERIFICATION_FAILED');
    for(const o of [cli(r({mode:'observe'})),cli(r({executionPermitted:true})),cli(r({operationExecuted:true})),cli(r(),{stdout:'not json'}),
      cli(r(),{stderr:'private error'}),cli(r({resolvedEnvironment:'development'}))])
      denied(await evaluateHook(event,true,async()=>o),'VERIFICATION_FAILED');
    denied(await evaluateHook(event,true,async()=>{throw Error('private exception');}),'VERIFICATION_FAILED');
  });
  test('Actual CLI offline hook refuses without configuration and never probes',async()=>{
    let calls=0;const ports={now:()=>Date.now(),neonGet:async()=>{calls++;throw Error('unexpected');},probe:async()=>{calls++;throw Error('unexpected');}};
    const out=await evaluateHook(event,false,args=>runCli(args,{env:{},nodeVersion:'24.0.0',ports}));
    denied(out,'INVALID_TRUSTED_CONTEXT');assert.equal(calls,0);
  });
  test('Loopback hook rejects invalid token, browser origin, path, method and media type',()=>withServer({invoke:noCall},async server=>{
    for(const [headers,path,method,status] of [[{Authorization:'Bearer '+'b'.repeat(43)},HOOK_PATH,'POST',401],
      [{Origin:'https://example.invalid'},HOOK_PATH,'POST',400],[{},'/other','POST',400],[{},HOOK_PATH,'GET',400],
      [{'Content-Type':'text/plain'},HOOK_PATH,'POST',400],[{Host:'example.invalid'},HOOK_PATH,'POST',400]]){
      const out=await post(server,event,headers,path,method);assert.equal(out.status,status);assert.equal(out.body.hookSpecificOutput.permissionDecision,'deny');
    }
  }));
  test('Loopback hook handles malformed and oversized JSON without forwarding',()=>withServer({invoke:noCall},async server=>{
    const a=await post(server,'{broken');assert.equal(a.status,400);denied(a.body,'INVALID_HOOK_INPUT');
    const b=await post(server,'x'.repeat(32769));assert.equal(b.status,400);denied(b.body,'INVALID_HOOK_INPUT');
  }));
  test('Loopback hook emits native JSON ask only for matching advisory result',()=>withServer({live:true,invoke:async()=>cli(r())},async server=>{
    const o=await post(server,event);assert.equal(o.status,200);assert.equal(o.body.hookSpecificOutput.permissionDecision,'ask');
    assert.ok(!JSON.stringify(o).includes(token));assert.ok(!JSON.stringify(o).includes('private-session'));
  }));
  test('Loopback hook rejects overlapping requests and limits foreground session to 32',()=>withServer({live:true,invoke:async()=>cli(r())},async server=>{
    for(let i=0;i<32;i++){const o=await post(server,event);assert.equal(o.status,200);}
    const o=await post(server,event);assert.equal(o.status,429);denied(o.body,'LOCAL_HOOK_LIMIT');
  }));
  test('Loopback hook has no queue and refuses a second concurrent verification',async()=>{
    let enter,release;const entered=new Promise(r=>enter=r),wait=new Promise(r=>release=r);
    await withServer({live:true,invoke:async()=>{enter();await wait;return cli(r());}},async server=>{
      const first=post(server,event);try{await entered;const second=await post(server,event);assert.equal(second.status,429);denied(second.body,'LOCAL_HOOK_LIMIT');}
      finally{release();await first;}
    });
  });
  test('Invalid local token fails before starting a listener',async()=>{await assert.rejects(startHookServer({token:'short',live:false,port:0}));});
}
