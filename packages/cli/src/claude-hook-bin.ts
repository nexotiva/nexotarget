import {startHookServer,HOOK_PORT} from './claude-hook.js';

try{
  if(process.argv.length!==2||!/^(24|26)\./.test(process.versions.node)||
    process.env.NODE_TLS_REJECT_UNAUTHORIZED==='0')throw Error('Invalid runtime');
  const token=process.env.NEXOTARGET_HOOK_TOKEN;
  const optIn=process.env.NEXOTARGET_HOOK_LIVE;
  if(token===undefined||(optIn!==undefined&&optIn!=='YES'&&optIn!=='NO'))throw Error('Invalid settings');
  const live=optIn==='YES';
  if(live&&(process.env.NEXOTARGET_DISPOSABLE_ONLY!=='YES'||!process.env.NEXOTARGET_OPERATOR_CONFIG))
    throw Error('Missing independent live prerequisites');
  const server=await startHookServer({token,live});
  const stop=()=>{server.close();server.closeAllConnections();};
  process.once('SIGINT',stop);process.once('SIGTERM',stop);
  server.on('error',()=>{process.stderr.write('NexoTarget local hook failed. Stop and review settings.\n');process.exitCode=2;stop();});
  process.stdout.write('NexoTarget local cooperative hook: 127.0.0.1:'+HOOK_PORT+' ('+(live?'read-only live opt-in':'offline refusal')+'). No operations executed.\n');
}catch{
  process.stderr.write('NexoTarget local hook unavailable. Review runtime, operator settings and loopback port.\n');
  process.exitCode=2;
}
