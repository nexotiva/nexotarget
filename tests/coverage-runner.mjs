// Run the same registered tests once under Node's native coverage runner.
// Vitest remains the routine runner; no duplicate suite on a coverage job.
import {test} from 'node:test';
import {evaluateValidated,baselineDecision} from '@nexotiva/nexotarget-core';
import {registerCoreCases} from './core-cases.mjs';
import {registerContractCases} from './contract-cases.mjs';
import {registerSecurityCases} from './security-cases.mjs';
registerCoreCases(test,evaluateValidated,baselineDecision);
registerContractCases(test);
registerSecurityCases(test);
import {registerResolverCases} from './resolver-cases.mjs';
registerResolverCases(test);
import {registerCliCases} from './cli-cases.mjs';
registerCliCases(test);
import {registerActionCases} from './action-cases.mjs';
registerActionCases(test);
import {registerHookCases} from './claude-hook-cases.mjs';
registerHookCases(test);
import {registerProtectedRunCases} from './protected-run-cases.mjs';
registerProtectedRunCases(test);
import {registerDxCases} from './dx-cases.mjs';
registerDxCases(test);

import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
test('Generated schemas are reproducible and exactly match the tracked contracts',()=>{
  const files=['request','result'].map(x=>'packages/schemas/json-schema/'+x+'.schema.json');
  const before=files.map(p=>readFileSync(p));
  execFileSync(process.execPath,['--enable-source-maps','packages/schemas/dist/generate.js'],{stdio:'inherit',timeout:30000});
  files.forEach((p,i)=>assert.deepEqual(readFileSync(p),before[i],p));
});
if(process.env.NEXOTARGET_COVERAGE_DISPOSABLE==='YES'){
  test('Disposable PostgreSQL fixture: actual TLS, protected transaction and replay checks',{timeout:200000},()=>{
    assert.equal(process.platform,'linux');
    execFileSync('bash',['scripts/test-postgres-fixtures.sh'],{stdio:'inherit',timeout:180000});
  });
}
