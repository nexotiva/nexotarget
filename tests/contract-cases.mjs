import assert from 'node:assert/strict';
import {Request,Result,TrustedContext} from '@nexotiva/nexotarget-schemas';
import {check} from '@nexotiva/nexotarget-sdk';
import {fixture} from './fixtures.mjs';
export function registerContractCases(test) {
  const scenarios=[
    ['unknown field',f=>{f.request.approved=true;}],
    ['self-asserted verified identity',f=>{f.request.evidence=f.context.evidence;}],
    ['arbitrary shell',f=>{f.request.operation='sh -c nope';}],
    ['invalid digest',f=>{f.request.artifactDigest='not-a-hash';}],
    ['future schema version',f=>{f.request.schemaVersion=2;}],
    ['invalid mode',f=>{f.request.mode='ignore';}],
    ['secret field',f=>{f.request.token='synthetic-secret-canary';}],
  ];
  for(const [name,mutate] of scenarios) test(name,()=>{
    const f=fixture(); mutate(f); const out=check(f.request,f.context);
    assert.equal(out.decision,'DENY'); assert.equal(out.reasonCode,'INVALID_REQUEST');
    assert.ok(!JSON.stringify(out).includes('synthetic-secret-canary'));
    assert.equal(Result.safeParse(out).success,true);
  });
  test('valid contract',()=>{
    const f=fixture();
    assert.equal(Request.safeParse(f.request).success,true);
    assert.equal(TrustedContext.safeParse(f.context).success,true);
    const out=check(f.request,f.context);
    assert.equal(out.decision,'ALLOW'); assert.equal(Result.safeParse(out).success,true);
    assert.equal(out.executionPermitted,false);
  });
  test('reject context extra fields',()=>{const f=fixture();f.context.grant.approvedByAgent=true;assert.equal(check(f.request,f.context).reasonCode,'INVALID_TRUSTED_CONTEXT');});
  test('reject missing evidence expiry',()=>{const f=fixture();delete f.context.evidence.expiresAtMs;assert.equal(check(f.request,f.context).decision,'DENY');});
  test('reject invalid trusted clock',()=>{const f=fixture();f.context.nowMs=Number.NaN;assert.equal(check(f.request,f.context).decision,'DENY');});
  test('reject contradictory output claiming enforcement',()=>{const f=fixture();assert.equal(Result.safeParse({...check(f.request,f.context),enforcement:true}).success,false);});
}
