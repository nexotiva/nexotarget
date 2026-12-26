// Explicit operator-only, disposable-resource smoke test. Never point this at production.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createNativePorts,createTargetResolver,canonicalIdentity,checkResolved} from '@nexotiva/nexotarget-sdk';

async function main(){
  if(process.env.NEXOTARGET_DISPOSABLE_ONLY!=='YES')throw Error('Explicit disposable opt-in required');
  const config=JSON.parse(await readFile(process.env.NEXOTARGET_LAB_CONFIG??'nexotarget.local.json','utf8'));
  if(!Array.isArray(config.targets)||config.targets.length!==2)throw Error('Two independent disposable targets required');
  const targets=config.targets.map(({passwordEnv,...target})=>target);
  const secretNames=new Map(config.targets.map(t=>[t.handle,t.passwordEnv]));
  const resolver=createTargetResolver(targets,async handle=>{
    const key=secretNames.get(handle);
    if(typeof key!=='string'||!/^NEXOTARGET_[A-Z0-9_]+_PASSWORD$/.test(key))return undefined;
    return {password:process.env[key]??'',apiKey:process.env.NEXOTARGET_NEON_API_KEY};
  },createNativePorts(process.env.NEXOTARGET_PSQL??''),{timeoutMs:30000});
  const [expected,other]=targets;
  if(expected.provider!==other.provider)throw Error('Use two targets of the same provider');
  const inventory=[{environment:'staging',resource:'lab-db',identity:canonicalIdentity(expected)},{environment:'production',resource:'lab-db',identity:canonicalIdentity(other)}];
  const revisionDigest=createHash('sha256').update(JSON.stringify(inventory)).digest('hex');
  const request={schemaVersion:1,mode:'enforce',environment:'staging',resource:'lab-db',operation:'read_metadata'};
  const now=Date.now();
  const ctx={schemaVersion:1,principalId:'disposable-local-operator',policy:{state:'trusted',revisionDigest,maxEvidenceAgeMs:30000,inventory,denyOperations:[],approvalOperations:[]},grant:{principalId:'disposable-local-operator',environment:'staging',resource:'lab-db',operation:'read_metadata',policyRevisionDigest:revisionDigest,targetIdentity:inventory[0].identity,notBeforeMs:now,expiresAtMs:now+120000}};
  // Both sessions read only fixed metadata. "production" is a fictional label.
  const match=await checkResolved(request,ctx,resolver,expected.handle);
  const mismatch=await checkResolved(request,ctx,resolver,other.handle);
  console.log(JSON.stringify({matchingTarget:match,wrongTarget:mismatch},null,2));
  if(match.decision!=='ALLOW'||mismatch.reasonCode!=='TARGET_MISMATCH'||match.operationExecuted||mismatch.operationExecuted)process.exitCode=1;
}
main().catch(()=>{console.error('Disposable smoke test unavailable; review operator configuration without exposing credentials.');process.exitCode=2;});
