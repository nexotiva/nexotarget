import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname,join,resolve} from 'node:path';
import {generateCoverage,listTrackedSources,runNativeCoverage} from '../scripts/coverage.mjs';
import {operationalSources} from '../scripts/coverage-report.mjs';

const pkg='packages/core/src/index.ts';
const fixtureFiles=[pkg,...operationalSources];
const raw='coverage/native.lcov',out='coverage/lcov.info';
const fixtureRecord=file=>['SF:'+file,'DA:1,1','LH:1','LF:1','BRH:0','BRF:0','FNH:0','FNF:0','end_of_record',''].join('\n');
const fixtureTrace=()=> 'TN:\n'+fixtureFiles.map(fixtureRecord).join('');
function fixture(fn){
  const root=mkdtempSync(join(tmpdir(),'nx-coverage-'));
  try{
    const git=process.platform==='win32'?'C:\\Program Files\\Git\\cmd\\git.exe':'/usr/bin/git';
    const env=process.platform==='win32'?{SystemRoot:'C:\\Windows',PATH:'C:\\Program Files\\Git\\cmd;C:\\Windows\\System32',GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'NUL'}:
      {PATH:'/usr/bin:/bin',GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null'};
    const options={cwd:root,env,shell:false,timeout:10000,stdio:'pipe'};
    execFileSync(git,['init','--quiet'],options);
    for(const file of fixtureFiles){mkdirSync(dirname(join(root,file)),{recursive:true});writeFileSync(join(root,file),'export const fixture = 1;\n');}
    execFileSync(git,['add','--',...fixtureFiles],options);
    return fn(root);
  }finally{rmSync(root,{recursive:true,force:true});}
}

test('Coverage inventory ignores an injected PATH and Git index override, and excludes untracked sources',()=>fixture(root=>{
  const poison=join(root,'poison');mkdirSync(poison);
  writeFileSync(join(poison,process.platform==='win32'?'git.exe':'git'),'#!/bin/sh\nexit 91\n',{mode:0o755});
  writeFileSync(join(root,'packages/core/src/untracked.ts'),'export const untracked = 1;\n');
  const previousPath=process.env.PATH,previousIndex=process.env.GIT_INDEX_FILE;
  try{
    process.env.PATH=poison;process.env.GIT_INDEX_FILE=join(root,'missing-index');
    assert.deepEqual(listTrackedSources(root).filter(Boolean).sort(),[...fixtureFiles].sort());
  }finally{
    if(previousPath===undefined)delete process.env.PATH;else process.env.PATH=previousPath;
    if(previousIndex===undefined)delete process.env.GIT_INDEX_FILE;else process.env.GIT_INDEX_FILE=previousIndex;
  }
}));

test('Native coverage subprocess accepts success and refuses nonzero status and launch failure',()=>fixture(root=>{
  runNativeCoverage(['-e','process.exit(0)'],root);
  assert.throws(()=>runNativeCoverage(['-e','process.exit(7)'],root),/Native coverage process failed: 7/);
  assert.throws(()=>runNativeCoverage(['-e','process.exit(0)'],join(root,'missing-directory')),error=>error.code==='ENOENT');
}));

test('Coverage driver validates and writes a complete report in an isolated fixture',()=>fixture(root=>{
  mkdirSync(join(root,'coverage'));writeFileSync(join(root,out),'stale');writeFileSync(join(root,raw),'stale');
  const messages=[];
  const evidence=generateCoverage(root,(args,cwd)=>{
    assert.equal(cwd,root);assert.ok(args.includes('--test-reporter-destination='+raw));
    assert.ok(args.includes('--test-coverage-include=scripts/coverage.mjs'));
    assert.equal(existsSync(join(root,out)),false);assert.equal(existsSync(join(root,raw)),false);
    // Synthetic records remain inside this disposable repository only.
    writeFileSync(join(root,raw),fixtureTrace());
  },message=>messages.push(message));
  assert.equal(evidence.files,fixtureFiles.length);assert.equal(evidence.expected,fixtureFiles.length);
  assert.equal(evidence.packageFiles,1);assert.equal(evidence.totals[0].percent,100);
  assert.deepEqual(JSON.parse(messages[0].slice('NEXOTARGET_SOURCE_COVERAGE '.length)),evidence);
  assert.match(messages[1],/not statement or whole-repository coverage/);
  assert.ok(readFileSync(join(root,out),'utf8').includes('SF:scripts/coverage.mjs\n'));
}));

test('Coverage driver never publishes a stale or incomplete report after a failure',()=>fixture(root=>{
  for(const runner of [()=>{throw Error('fixture subprocess failure');},()=>{},()=>writeFileSync(join(root,raw),'broken'),()=>writeFileSync(join(root,raw),'TN:\n'+fixtureRecord(pkg))]){
    mkdirSync(join(root,'coverage'),{recursive:true});writeFileSync(join(root,out),'stale');
    assert.throws(()=>generateCoverage(root,runner));
    assert.equal(existsSync(join(root,out)),false);
  }
}));

test('Windows Git inventory uses the fixed executable contract without inherited PATH',()=>fixture(root=>{
  let observed;
  const files=listTrackedSources(root,'win32',(file,args,options)=>{
    observed={file,args,options};
    return execFileSync('/usr/bin/git',args,{...options,env:{SystemRoot:'C:\\Windows',PATH:'/usr/bin:/bin',GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null',GIT_OPTIONAL_LOCKS:'0'}});
  });
  assert.equal(observed.file,'C:\\Program Files\\Git\\cmd\\git.exe');
  assert.equal(observed.options.env.GIT_CONFIG_GLOBAL,'NUL');
  assert.ok(observed.args.includes('ls-files'));
  assert.equal(observed.options.shell,false);
  assert.equal(observed.options.cwd,resolve(root));
  assert.deepEqual(files.filter(Boolean).sort(),[...fixtureFiles].sort());
}));

test('Coverage inventory fails closed on unsupported platforms',()=>fixture(root=>{
  assert.throws(()=>listTrackedSources(root,'freebsd'),/Unsupported coverage platform/);
}));

test('Coverage inventory rejects an empty repository root before Git resolution',()=>{
  assert.throws(()=>listTrackedSources('','linux'),/Coverage repository root is required/);
});
