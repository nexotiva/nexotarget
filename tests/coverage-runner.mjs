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
