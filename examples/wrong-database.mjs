import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {check} from '@nexotiva/nexotarget-sdk';
import {fixture} from '../tests/fixtures.mjs';

// The entire context is deliberately synthetic. This is not a real resource
// resolver and must never be used to manufacture trust in a live integration.
export function runDemo() {
  const {request,context,production}=fixture();
  const matching=check(request,context);
  const mismatch=check(request,{...context,evidence:{...context.evidence,identity:production}});
  assert.equal(matching.decision,'ALLOW');
  assert.equal(mismatch.decision,'DENY');
  assert.equal(mismatch.reasonCode,'TARGET_MISMATCH');
  for (const response of [matching,mismatch]) {
    assert.equal(response.enforcement,false);
    assert.equal(response.executionPermitted,false);
    assert.equal(response.operationExecuted,false);
  }
  return {matching,mismatch};
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(runDemo(),null,2));
}
