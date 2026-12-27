import assert from 'node:assert/strict';
import {verify} from 'node:crypto';
import {approvalBytes,migrationDigest,policyDigest} from '@nexotiva/nexotarget-sdk';
import {parseProtectedEnrollment,makeLabFixture,auditMatches,runScenarios} from '../examples/phase03-neon-lab.mjs';

const args=['--run-protected-disposable-lab','--project','lab-project',
  '--stage','br-a:ep-a:ep-a.us-east-1.aws.neon.tech:1234:16396',
  '--other','br-b:ep-b:ep-b.us-east-1.aws.neon.tech:1235:16396'];
const fixture=()=>makeLabFixture(parseProtectedEnrollment(args));
const verification=(reasonCode,decision)=>({schemaVersion:1,decision,reasonCode,expectedEnvironment:'staging',
  resolvedEnvironment:reasonCode==='TARGET_MISMATCH'?'development':'staging',mode:'enforce',protectionLevel:'verification',
  enforcement:false,executionPermitted:false,operationExecuted:false,exitCode:decision==='ALLOW'?0:1});
const result=(outcome,reasonCode,v=null)=>({schemaVersion:1,protectionLevel:'protected_executor',enforcement:true,verification:v,
  outcome,reasonCode,executionPermitted:outcome==='COMMITTED'||outcome==='INDETERMINATE',
  operationExecuted:outcome==='COMMITTED'?true:outcome==='INDETERMINATE'?null:false,
  exitCode:outcome==='COMMITTED'?0:outcome==='BLOCKED'?1:2});
const responses=()=>[
  result('BLOCKED','POLICY_REJECTED',verification('TARGET_MISMATCH','DENY')),
  result('BLOCKED','INVALID_APPROVAL'),
  result('COMMITTED','COMMIT_CONFIRMED',verification('POLICY_MATCH','ALLOW')),
  result('BLOCKED','APPROVAL_REPLAY',verification('POLICY_MATCH','ALLOW'))
];

export function registerNeonLabCases(test){
  test('protected lab requires separate opt-in and dedicated writer registrations',()=>{
    const [a,b]=parseProtectedEnrollment(args);
    assert.equal(a.role,'nexotarget_executor');assert.equal(b.role,a.role);
    assert.equal(a.passwordEnv,'NEXOTARGET_STAGE_WRITER_PASSWORD');
    assert.equal(b.passwordEnv,'NEXOTARGET_OTHER_WRITER_PASSWORD');
    assert.throws(()=>parseProtectedEnrollment(['--run-disposable-lab',...args.slice(1)]));
    assert.throws(()=>parseProtectedEnrollment([...args.slice(0,6),args[4]]));
  });
  test('Neon test signer signs only the fixed reviewed artifact and bounded staging grant',()=>{
    const f=fixture(),{request,artifact,approval}=f.envelope,{revisionDigest,...content}=f.policy;
    assert.equal(artifact.table,'nx_neon_phase03');
    assert.equal(request.artifactDigest,migrationDigest(artifact));
    assert.equal(approval.payload.grant.policyRevisionDigest,policyDigest(content));
    assert.equal(approval.payload.grant.targetIdentity.resourceId,'br-a');
    assert.equal(f.policy.inventory[1].environment,'development');
    assert.ok(approval.payload.grant.expiresAtMs-approval.payload.grant.notBeforeMs<=300000);
    assert.equal(verify(null,approvalBytes(approval.payload),f.approvalPublicKey,Buffer.from(approval.signature,'base64url')),true);
    assert.equal(Object.hasOwn(f,'privateKey'),false);
  });
  test('Neon lab orchestrates exact blocked/committed/replay sequence with the same approval',async()=>{
    const f=fixture(),outputs=responses(),calls=[];
    await runScenarios(f,async(handle,input)=>{calls.push({handle,input});return outputs.shift();});
    assert.deepEqual(calls.map(c=>c.handle),['lab-other','lab-stage','lab-stage','lab-stage']);
    assert.equal(calls[0].input,calls[2].input);assert.equal(calls[2].input,calls[3].input);
    assert.notEqual(calls[1].input.approval.signature,f.envelope.approval.signature);
    assert.equal(verify(null,approvalBytes(f.envelope.approval.payload),f.approvalPublicKey,
      Buffer.from(calls[1].input.approval.signature,'base64url')),false);
  });
  test('Neon lab stops before signing is exercised further on an unexpected negative result',async()=>{
    let calls=0;await assert.rejects(runScenarios(fixture(),async()=>{calls++;return responses()[2];}));
    assert.equal(calls,1);
  });
  test('Neon lab never retries an indeterminate commit or malformed worker output',async()=>{
    const outputs=responses();outputs[2]=result('INDETERMINATE','COMMIT_UNCERTAIN',verification('POLICY_MATCH','ALLOW'));
    let calls=0;await assert.rejects(runScenarios(fixture(),async()=>{calls++;return outputs.shift();}));
    assert.equal(calls,3);
    await assert.rejects(runScenarios(fixture(),async()=>({outcome:'COMMITTED'})));
  });
  test('Neon audit rejects pre-existing, nonempty, wrong-target or unmatched ledger state',()=>{
    const empty={relations:0,expected:0,ledger:0,matching:0,rows:null};
    const committed={relations:1,expected:1,ledger:1,matching:1,rows:0};
    assert.equal(auditMatches(empty,false),true);assert.equal(auditMatches(committed,true),true);
    assert.equal(auditMatches(committed,false),false);
    for(const patch of [{ledger:2},{relations:2},{matching:0},{expected:0},{rows:1}])
      assert.equal(auditMatches({...committed,...patch},true),false);
  });
}
