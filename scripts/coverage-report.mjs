// Pure report-validation helpers, shared by the native coverage driver and its tests.
// The test fixtures never become part of the published report.
import assert from 'node:assert/strict';
import {relative,resolve} from 'node:path';

export const operationalSources=Object.freeze([
  'scripts/pr-policy.mjs','examples/phase03-executor.mjs','scripts/coverage-report.mjs','scripts/coverage.mjs','scripts/release-dry-run.mjs'
]);
export const coverageArguments=raw=>[
  '--enable-source-maps','--test','--experimental-test-coverage',
  '--test-coverage-include=packages/*/dist/*.js','--test-coverage-include=packages/*/dist/**/*.js',
  '--test-coverage-include=packages/*/src/*.ts','--test-coverage-include=packages/*/src/**/*.ts',
  ...operationalSources.map(path=>'--test-coverage-include='+path),
  '--test-reporter=spec','--test-reporter-destination=stdout',
  '--test-reporter=lcov','--test-reporter-destination='+raw,
  'tests/coverage-runner.mjs','tests/pr-policy.test.mjs','tests/coverage-report.test.mjs','tests/coverage-driver.test.mjs','tests/release-dry-run.test.mjs'
];

export function trackedSources(paths){
  const packages=paths.filter(p=>/^packages\/[^/]+\/src\/.+\.ts$/.test(p)&&!p.endsWith('.d.ts'));
  assert.ok(packages.length>0,'Tracked package source inventory is empty');
  for(const path of operationalSources)assert.ok(paths.includes(path),'Untracked operational source: '+path);
  return new Set([...packages,...operationalSources]);
}

export function parseCoverage(raw,expected,root,readSource){
  assert.ok(raw.trimEnd().endsWith('end_of_record'),'Incomplete native coverage trace');
  const normalize=p=>relative(root,resolve(root,p)).replaceAll('\\','/');
  const source=new Map(),compiled=[];
  for(const part of raw.split(/^end_of_record\r?$/m)){
    const lines=part.trim().split(/\r?\n/).filter(line=>line&&!line.startsWith('TN:'));
    if(!lines.length)continue;
    assert.equal(lines.filter(line=>line.startsWith('SF:')).length,1,'Malformed native coverage record');
    assert.ok(lines[0].startsWith('SF:'),'Missing source path');
    const file=normalize(lines[0].slice(3));
    if(/^packages\/[^/]+\/dist\/.*\.js$/.test(file)){compiled.push(file);continue;}
    assert.ok(expected.has(file),'Unexpected coverage path: '+file);
    assert.ok(!source.has(file),'Duplicate source record: '+file);
    const value=key=>{
      const values=lines.filter(line=>line.startsWith(key+':'));
      assert.equal(values.length,1,'Missing/duplicate '+key+' for '+file);
      const n=Number(values[0].slice(key.length+1));
      assert.ok(Number.isSafeInteger(n)&&n>=0,'Invalid '+key+' for '+file);return n;
    };
    const metrics=[['LH','LF'],['BRH','BRF'],['FNH','FNF']].map(([hit,total])=>[value(hit),value(total)]);
    for(const [hit,total] of metrics)assert.ok(hit<=total,'Contradictory coverage for '+file);
    assert.ok(metrics[0][1]>0,'Empty source record: '+file);
    const length=readSource(file).split(/\r?\n/).length;
    for(const line of lines.filter(l=>l.startsWith('DA:')||l.startsWith('BRDA:')||l.startsWith('FN:'))){
      const n=Number(line.slice(line.indexOf(':')+1).split(',')[0]);
      assert.ok(Number.isInteger(n)&&n>=1&&n<=length,'Coverage line outside source: '+file);
    }
    assert.ok(lines.some(l=>l.startsWith('DA:')),'No line data for '+file);
    source.set(file,{text:['SF:'+file,...lines.slice(1),'end_of_record',''].join('\n'),metrics});
  }
  const missing=[...expected].filter(p=>!source.has(p));
  assert.equal(missing.length,0,'Incomplete source coverage; missing records: '+missing.join(', '));
  return {source,compiled};
}

function summarize(records){
  return ['lines','branches','functions'].map((name,i)=>{
    let hit=0,total=0;
    for(const {metrics} of records){hit+=metrics[i][0];total+=metrics[i][1];}
    return {name,hit,total,percent:total?Number((100*hit/total).toFixed(2)):null};
  });
}

export function buildSourceReport({source,compiled},expected,report){
  const packages=[...source].filter(([path])=>path.startsWith('packages/'));
  const operational=[...source].filter(([path])=>!path.startsWith('packages/'));
  return {
    text:'TN:\n'+[...source.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([,record])=>record.text).join(''),
    evidence:{
      files:source.size,expected:expected.size,unmappedCompiledRecords:compiled.length,
      totals:summarize([...source.values()]),packageFiles:packages.length,
      packageTotals:summarize(packages.map(([,record])=>record)),
      operationalFiles:operational.map(([path,record])=>({path,totals:summarize([record])})),report
    }
  };
}
