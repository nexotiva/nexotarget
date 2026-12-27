import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {operationalSources,coverageArguments,trackedSources,parseCoverage,buildSourceReport} from '../scripts/coverage-report.mjs';

const pkg='packages/core/src/index.ts',policy='scripts/pr-policy.mjs',root=resolve('coverage-fixture');
const expected=new Set([pkg,policy]);
const record=(file,hit=1)=>[
  'SF:'+file,'FN:1,entry','FNDA:'+hit+',entry','FNF:1','FNH:'+hit,
  'BRDA:1,0,0,'+hit,'BRF:1','BRH:'+hit,'DA:1,'+hit,'DA:2,0','LH:'+hit,'LF:2','end_of_record',''
].join('\n');
const trace='TN:\n'+record(pkg)+record(policy,0);
const parse=(raw,files=expected)=>parseCoverage(raw,files,root,()=>'first\nsecond\n');

test('Coverage inventory keeps all package sources and requires each tracked operational file',()=>{
  const paths=[pkg,'packages/core/src/types.d.ts','packages/sdk/src/internal/port.ts',...operationalSources];
  assert.deepEqual([...trackedSources(paths)],[pkg,'packages/sdk/src/internal/port.ts',...operationalSources]);
  assert.throws(()=>trackedSources([...operationalSources]),/package source inventory/);
  for(const missing of operationalSources)assert.throws(()=>trackedSources(paths.filter(p=>p!==missing)),/Untracked operational source/);
});

test('Native invocation includes each operational file and runs product, governance and report tests once',()=>{
  const args=coverageArguments('coverage/native.lcov');
  for(const file of operationalSources)assert.ok(args.includes('--test-coverage-include='+file));
  for(const file of ['tests/coverage-runner.mjs','tests/pr-policy.test.mjs','tests/coverage-report.test.mjs','tests/coverage-driver.test.mjs'])
    assert.equal(args.filter(x=>x===file).length,1);
  assert.ok(args.includes('--test-reporter-destination=coverage/native.lcov'));
  assert.ok(args.includes('--experimental-test-coverage'));
});

test('Validated LCOV keeps real source records, discards compiled records and separates package metrics',()=>{
  const parsed=parse(trace+record('packages/core/dist/index.js'));
  const {text,evidence}=buildSourceReport(parsed,expected,'coverage/lcov.info');
  assert.equal(text,trace);
  assert.equal(evidence.files,2);
  assert.equal(evidence.expected,2);
  assert.equal(evidence.unmappedCompiledRecords,1);
  assert.equal(evidence.packageFiles,1);
  assert.deepEqual(evidence.totals[0],{name:'lines',hit:1,total:4,percent:25});
  assert.equal(evidence.packageTotals[0].percent,50);
  assert.deepEqual(evidence.operationalFiles.map(x=>[x.path,x.totals[0].percent]),[[policy,0]]);
  assert.equal(evidence.report,'coverage/lcov.info');
  const noBranches=trace.replaceAll('BRF:1','BRF:0').replaceAll('BRH:1','BRH:0');
  assert.equal(buildSourceReport(parse(noBranches),expected,'coverage/lcov.info').evidence.totals[1].percent,null);
});

test('Coverage validation rejects incomplete, duplicate, unknown or malformed source records',()=>{
  for(const [bad,message] of [
    [trace.replace(/end_of_record\n$/,''),/Incomplete native coverage trace/],
    [record(pkg),/Incomplete source coverage/],
    [trace+record(pkg),/Duplicate source record/],
    [trace+record('../outside.mjs'),/Unexpected coverage path/],
    [trace.replace('SF:'+pkg,'SF:'+pkg+'\nSF:'+policy),/Malformed native coverage record/],
    [trace.replace('SF:'+pkg,'FN:1,unexpected'),/Malformed native coverage record/],
    [trace.replace('SF:'+pkg,'FN:1,unexpected\nSF:'+pkg),/Missing source path/],
    [trace.replace('LF:2','LF:2\nLF:2'),/Missing\/duplicate LF/],
    [trace.replace('LF:2','LF:bad'),/Invalid LF/],
    [trace.replace('LH:1','LH:3'),/Contradictory coverage/],
    [trace.replace('LH:1','LH:0').replace('LF:2','LF:0'),/Empty source record/],
    [trace.replace('DA:2,0','DA:4,0'),/Coverage line outside source/],
    [trace.replaceAll(/DA:\d+,\d+\n/g,''),/No line data/]
  ])assert.throws(()=>parse(bad),message);
});
