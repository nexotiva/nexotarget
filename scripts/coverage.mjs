// Local native line/branch/function coverage. No external upload or new dependency.
// Only publish source-mapped records when every tracked package source is present.
import {execFileSync,spawnSync} from 'node:child_process';
import {mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {resolve,relative} from 'node:path';
import assert from 'node:assert/strict';

mkdirSync('coverage',{recursive:true});
const raw='coverage/native.lcov',out='coverage/lcov.info';
for(const file of [raw,out])rmSync(file,{force:true});
const child=spawnSync(process.execPath,['--enable-source-maps','--test','--experimental-test-coverage',
  '--test-coverage-include=packages/*/dist/*.js','--test-coverage-include=packages/*/dist/**/*.js',
  '--test-coverage-include=packages/*/src/*.ts','--test-coverage-include=packages/*/src/**/*.ts',
  '--test-reporter=spec','--test-reporter-destination=stdout',
  '--test-reporter=lcov','--test-reporter-destination='+raw,'tests/coverage-runner.mjs'],
  {stdio:'inherit',shell:false,timeout:300000});
if(child.error)throw child.error;
if(child.status!==0)process.exit(child.status??1);
const normalize=p=>relative(process.cwd(),resolve(p)).replaceAll('\\','/');
const expected=new Set(execFileSync('git',['ls-files','-z','--',':(glob)packages/*/src/**/*.ts'],{encoding:'utf8',timeout:10000})
  .split('\0').filter(p=>p&&!p.endsWith('.d.ts')));
assert.ok(expected.size>0,'Tracked package source inventory is empty');
const source=new Map(),compiled=[];
for(const part of readFileSync(raw,'utf8').split(/^end_of_record\r?$/m)){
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
  for(const line of lines.filter(l=>l.startsWith('DA:')||l.startsWith('BRDA:')||l.startsWith('FN:'))){
    const n=Number(line.slice(line.indexOf(':')+1).split(',')[0]);
    assert.ok(Number.isInteger(n)&&n>=1&&n<=readFileSync(file,'utf8').split(/\r?\n/).length,'Coverage line outside source: '+file);
  }
  source.set(file,{text:['SF:'+file,...lines.slice(1),'end_of_record',''].join('\n'),metrics});
}
const missing=[...expected].filter(p=>!source.has(p));
console.log('Source coverage inventory: '+source.size+'/'+expected.size+' tracked package modules; '+compiled.length+' unmapped compiled records excluded');
if(missing.length){console.error('Missing source records: '+missing.join(', '));throw Error('Incomplete source coverage; no uploadable report produced');}
const names=['lines','branches','functions'];
const totals=names.map((name,i)=>{
  let hit=0,total=0;for(const {metrics} of source.values()){hit+=metrics[i][0];total+=metrics[i][1];}
  return {name,hit,total,percent:total?Number((100*hit/total).toFixed(2)):null};
});
writeFileSync(out,'TN:\n'+[...source.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([,record])=>record.text).join(''));
console.log('NEXOTARGET_SOURCE_COVERAGE '+JSON.stringify({files:source.size,expected:expected.size,unmappedCompiledRecords:compiled.length,totals,report:out}));
console.log('Native source-mapped line/branch/function coverage only; statement coverage and external service validation remain separate.');
