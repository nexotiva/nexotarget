import {generateKeyPairSync,randomUUID,sign} from 'node:crypto';
import {createProtectedExecutor,canonicalIdentity,migrationDigest,policyDigest,approvalBytes} from '@nexotiva/nexotarget-sdk';

// Test-only signer. No runtime private key, operator approval, or real account.
export function executionFixture(registrations,credentials,{actualHandle='stage',otherEnvironment='development',policyPatch={}}={}){
  const keys=generateKeyPairSync('ed25519');
  const approvalPublicKey=keys.publicKey.export({type:'spki',format:'pem'});
  const principalId='fixture-independent-principal';
  const inventory=registrations.map(t=>({environment:t.handle==='stage'?'staging':otherEnvironment,resource:'db',identity:canonicalIdentity(t)}));
  const content={state:'trusted',maxEvidenceAgeMs:30000,inventory,denyOperations:[],approvalOperations:[],...policyPatch};
  const policy={...content,revisionDigest:policyDigest(content)};
  const options={registrations,credentials,actualHandle,principalId,policy,approvalPublicKey};
  function signed(payload){return {payload,signature:sign(null,approvalBytes(payload),keys.privateKey).toString('base64url')};}
  function operation(table='nx_approved',patch={}){
    const artifact={schemaVersion:1,kind:'create_empty_table',table};
    const request={schemaVersion:1,mode:'enforce',environment:'staging',resource:'db',operation:'apply_reviewed_migration',artifactDigest:migrationDigest(artifact)};
    const now=Date.now();
    const grant={principalId,environment:'staging',resource:'db',operation:request.operation,artifactDigest:request.artifactDigest,policyRevisionDigest:policy.revisionDigest,targetIdentity:inventory.find(i=>i.environment==='staging').identity,notBeforeMs:now-1000,expiresAtMs:now+120000,...patch};
    const payload={schemaVersion:1,approvalId:randomUUID(),grant};
    return {request,artifact,payload,approval:signed(payload)};
  }
  return {options,policy,operation,signed,executor:patch=>createProtectedExecutor({...options,...patch})};
}
