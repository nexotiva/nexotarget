import {test,expect} from 'vitest';
import {Request,Result,TrustedContext} from '@nexotiva/nexotarget-schemas';
import {check} from '@nexotiva/nexotarget-sdk';
import {fixture} from './fixtures.mjs';
const scenarios=[
 ['unknown field',f=>{f.request.approved=true;}],
 ['self-asserted verified identity',f=>{f.request.evidence=f.context.evidence;}],
 ['arbitrary shell',f=>{f.request.operation='sh -c nope';}],
 ['invalid digest',f=>{f.request.artifactDigest='not-a-hash';}],
 ['future schema version',f=>{f.request.schemaVersion=2;}],
 ['invalid mode',f=>{f.request.mode='ignore';}],
 ['secret field',f=>{f.request.token='synthetic-secret-canary';}],
];
for(const [name,mutate] of scenarios) test(name,()=>{const f=fixture();mutate(f);const out=check(f.request,f.context);expect(out.decision).toBe('DENY');expect(out.reasonCode).toBe('INVALID_REQUEST');expect(JSON.stringify(out)).not.toContain('synthetic-secret-canary');expect(Result.safeParse(out).success).toBe(true);});
test('valid contract',()=>{const f=fixture();expect(Request.safeParse(f.request).success).toBe(true);expect(TrustedContext.safeParse(f.context).success).toBe(true);const out=check(f.request,f.context);expect(out.decision).toBe('ALLOW');expect(Result.safeParse(out).success).toBe(true);expect(out.executionPermitted).toBe(false);});
test('reject context extra fields',()=>{const f=fixture();f.context.grant.approvedByAgent=true;expect(check(f.request,f.context).reasonCode).toBe('INVALID_TRUSTED_CONTEXT');});
test('reject missing evidence expiry',()=>{const f=fixture();delete f.context.evidence.expiresAtMs;expect(check(f.request,f.context).decision).toBe('DENY');});
test('reject invalid trusted clock',()=>{const f=fixture();f.context.nowMs=NaN;expect(check(f.request,f.context).decision).toBe('DENY');});
test('reject contradictory output claiming enforcement',()=>{const f=fixture();expect(Result.safeParse({...check(f.request,f.context),enforcement:true}).success).toBe(false);});
