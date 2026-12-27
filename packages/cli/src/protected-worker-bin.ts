import {ProtectedEnvelope,ExecutionResult} from '@nexotiva/nexotarget-schemas';
import {createProtectedExecutor} from '@nexotiva/nexotarget-sdk';
import {parseProtectedOperator,protectedCredentials} from './protected-config.js';
import {readWorkerPayload} from './protected-run.js';
import {object} from './config.js';

// Internal worker; its OS environment and private pipe are part of the
// trusted operator boundary, not interfaces for an agent.
try{
  if(process.argv.length!==2||!/^(24|26)\./.test(process.versions.node)||
    process.env.NEXOTARGET_RUN_WORKER!=='YES'||process.env.NEXOTARGET_DISPOSABLE_ONLY!=='YES'||process.env.NODE_TLS_REJECT_UNAUTHORIZED==='0')
    throw Error('Invalid worker context');
  const payload=await readWorkerPayload(process.stdin);
  if(!object(payload)||Object.keys(payload).length!==2||!Object.hasOwn(payload,'operator')||!Object.hasOwn(payload,'envelope'))throw Error('Invalid worker payload');
  const envelope=ProtectedEnvelope.parse(payload.envelope);
  const snapshot=parseProtectedOperator(payload.operator);
  const c=protectedCredentials(snapshot.names,process.env);
  if(!c)throw Error('Missing protected credential');
  const worker=createProtectedExecutor({...snapshot.options,credentials:async handle=>handle===snapshot.options.actualHandle?c:undefined});
  const result=ExecutionResult.parse(await worker.execute(envelope.request,envelope.artifact,envelope.approval));
  process.stdout.write(JSON.stringify(result)+'\n');
  process.exitCode=result.exitCode;
}catch{
  process.stderr.write('Protected worker did not return a confirmed result. Reconcile before any further execution.\n');
  process.exitCode=2;
}
