import assert from 'node:assert/strict';
import {check} from '@nexotiva/nexotarget-sdk';
import {Result} from '@nexotiva/nexotarget-schemas';
import {fixture,useProduction} from './fixtures.mjs';
import {generatedCases,asciiId,hexDigest,illegalId,boundedInt} from './adversarial-inputs.mjs';
import {runDemo} from '../examples/wrong-database.mjs';

function assertDenied(out, expectedReason) {
  assert.equal(Result.safeParse(out).success,true);
  assert.equal(out.decision,'DENY');
  if(expectedReason) assert.equal(out.reasonCode,expectedReason);
  assert.equal(out.enforcement,false);
  assert.equal(out.executionPermitted,false);
  assert.equal(out.operationExecuted,false);
}
export function registerSecurityCases(test) {
  test('synthetic public example exercises both intended and wrong destination',()=>{
    const out=runDemo(); assert.equal(out.matching.decision,'ALLOW');
    assertDenied(out.mismatch,'TARGET_MISMATCH');
  });
  test('deterministic input mutation rejects malformed request fields',()=>{
    const f=fixture();
    const invalid=[null,true,false,0,-1,[],{},'',' '.repeat(129)];
    for(const value of invalid) assertDenied(check(value,f.context),'INVALID_REQUEST');
    for(const field of ['schemaVersion','environment','mode','resource','operation','artifactDigest']) {
      for(const value of [null,[],{},true,' '.repeat(129)]) {
        assertDenied(check({...f.request,[field]:value},f.context),'INVALID_REQUEST');
      }
    }
  });
  test('identity component mutations cannot authorize the wrong resource',()=>{
    for(const field of ['authorityId','resourceId','endpointId','databaseId','provider']) {
      const f=fixture();
      f.context.evidence.identity[field]=field==='provider'?'neon':'different-id';
      assertDenied(check(f.request,f.context),'TARGET_UNVERIFIED');
    }
  });
  test('time validity boundaries fail closed',()=>{
    for(const [field,value] of [['issuedAtMs',1001],['expiresAtMs',1000],['expiresAtMs',899]]) {
      const f=fixture();f.context.evidence[field]=value;
      assertDenied(check(f.request,f.context),'EVIDENCE_EXPIRED');
    }
    for(const [field,value] of [['notBeforeMs',1001],['expiresAtMs',1000],['expiresAtMs',499]]) {
      const f=fixture();f.context.grant[field]=value;
      assertDenied(check(f.request,f.context),'SCOPE_MISMATCH');
    }
  });
  test('throwing input accessors do not leak exceptions or permit execution',()=>{
    const f=fixture(), poison={...f.request};
    Object.defineProperty(poison,'resource',{enumerable:true,get(){throw Error('synthetic-private-canary');}});
    const out=check(poison,f.context);assertDenied(out,'INVALID_TRUSTED_CONTEXT');
    assert.ok(!JSON.stringify(out).includes('synthetic-private-canary'));
  });
  test('deny remains advisory regardless of mode and missing evidence',()=>{
    for(const mode of ['observe','enforce']) for(const state of ['unverified','unavailable','conflict']) {
      const f=fixture();f.request.mode=mode;f.context.evidence={state};
      const out=check(f.request,f.context);assertDenied(out);
      assert.equal(out.exitCode,state==='unverified'?(mode==='observe'?0:1):2);
    }
  });

  test('Seeded malformed request corpus fails closed, preserves inputs and redacts values',()=>{
    const mutations=[
      (r,n)=>{r.resource=illegalId(n);},
      (r,n)=>{r.resource='x'.repeat(129+boundedInt(n,128));},
      (r,n)=>{r.artifactDigest=hexDigest(n)+'g';},
      (r,n)=>{r.mode='invalid-'+asciiId(n);},
      (r,n)=>{r.environment='invalid-'+asciiId(n);},
      (r,n)=>{r.operation='invalid-'+asciiId(n);},
      (r,n)=>{r.schemaVersion=2+boundedInt(n,1000);},
      (r,n)=>{r[asciiId(n,'untrusted-')]='private-canary-'+asciiId(n);},
      (r,n)=>{r.resource={value:asciiId(n)};},
      (r,n)=>{r.artifactDigest=[hexDigest(n)];}
    ];
    generatedCases(128,mutations,(mutate,next,label)=>{
      const f=fixture();mutate(f.request,next);const before=JSON.stringify(f);
      const out=check(f.request,f.context);
      assert.equal(out.reasonCode,'INVALID_REQUEST',label);
      assertDenied(out,'INVALID_REQUEST');
      assert.equal(out.exitCode,2,label);
      assert.equal(JSON.stringify(f),before,label);
      assert.equal(JSON.stringify(out).includes('private-canary-'),false,label);
      assert.deepEqual(check(f.request,f.context),out,label);
    });
  });
  test('Seeded valid-shaped mismatches and time boundaries never authorize writes',()=>{
    const mutations=[
      (f,n)=>{f.context.evidence.identity.authorityId=asciiId(n,'other-');},
      (f,n)=>{f.context.evidence.identity.resourceId=asciiId(n,'other-');},
      (f,n)=>{f.context.evidence.identity.endpointId=asciiId(n,'other-');},
      (f,n)=>{f.context.evidence.identity.databaseId=asciiId(n,'other-');},
      (f,n)=>{f.context.grant.principalId=asciiId(n,'other-');},
      (f,n)=>{f.context.grant.policyRevisionDigest=hexDigest(n);},
      (f,n)=>{f.request.artifactDigest=hexDigest(n);},
      (f,n)=>{f.context.evidence.expiresAtMs=f.context.nowMs-boundedInt(n,100);},
      (f,n)=>{f.context.evidence.issuedAtMs=f.context.nowMs+1+boundedInt(n,100);},
      (f,n)=>{f.context.grant.notBeforeMs=f.context.nowMs+1+boundedInt(n,100);},
      (f,n)=>{f.context.policy.inventory.push({environment:'development',resource:asciiId(n),identity:{...f.staging}});},
      f=>{useProduction(f);}
    ];
    generatedCases(128,mutations,(mutate,next,label)=>{
      const f=fixture();
      assert.equal(check(f.request,f.context).decision,'ALLOW',label);
      mutate(f,next);const before=JSON.stringify(f);
      const out=check(f.request,f.context);
      assert.equal(out.decision,'DENY',label);assertDenied(out);
      assert.ok(out.exitCode===1||out.exitCode===2,label);
      assert.equal(JSON.stringify(f),before,label);
      assert.deepEqual(check(f.request,f.context),out,label);
    });
  });
}
