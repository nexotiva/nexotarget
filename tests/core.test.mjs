import {test} from 'vitest';
import {evaluateValidated,baselineDecision} from '@nexotiva/nexotarget-core';
import {registerCoreCases} from './core-cases.mjs';
registerCoreCases(test,evaluateValidated,baselineDecision);
