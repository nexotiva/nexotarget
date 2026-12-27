// Native coverage driver. Git is selected from system locations, not inherited PATH.
import {execFileSync,spawnSync} from 'node:child_process';
import {mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {coverageArguments,operationalSources,trackedSources,parseCoverage,buildSourceReport} from './coverage-report.mjs';

export function listTrackedSources(root,platform=process.platform,execute=execFileSync){
  if(typeof root!=='string'||root.length===0)throw Error('Coverage repository root is required');
  const args=['ls-files','-z','--',':(glob)packages/*/src/**/*.ts',...operationalSources];
  const repositoryRoot=resolve(root);
  const options={cwd:repositoryRoot,encoding:'utf8',timeout:10000,shell:false};
  // Standard system installations only; fail closed rather than search PATH.
  if(platform==='win32')return execute('C:\\Program Files\\Git\\cmd\\git.exe',args,{
    ...options,env:{SystemRoot:'C:\\Windows',PATH:'C:\\Program Files\\Git\\cmd;C:\\Windows\\System32',GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'NUL',GIT_OPTIONAL_LOCKS:'0'}
  }).split('\0');
  if(platform!=='linux'&&platform!=='darwin')throw Error('Unsupported coverage platform');
  return execute('/usr/bin/git',args,{
    ...options,env:{PATH:'/usr/bin:/bin',GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null',GIT_OPTIONAL_LOCKS:'0'}
  }).split('\0');
}

export function runNativeCoverage(args,root){
  const child=spawnSync(process.execPath,args,{cwd:root,stdio:'inherit',shell:false,timeout:300000});
  if(child.error)throw child.error;
  if(child.status!==0)throw Error('Native coverage process failed: '+(child.status??child.signal??'unknown'));
}

// Test-only callers may supply a runner for a temporary fixture. The CLI always
// uses the real native runner and validates the actual tracked inventory.
export function generateCoverage(root=process.cwd(),runTests=runNativeCoverage,log=console.log){
  mkdirSync(resolve(root,'coverage'),{recursive:true});
  const raw='coverage/native.lcov',out='coverage/lcov.info';
  for(const file of [raw,out])rmSync(resolve(root,file),{force:true});
  const expected=trackedSources(listTrackedSources(root));
  runTests(coverageArguments(raw),root);
  const parsed=parseCoverage(readFileSync(resolve(root,raw),'utf8'),expected,root,file=>readFileSync(resolve(root,file),'utf8'));
  const {text,evidence}=buildSourceReport(parsed,expected,out);
  writeFileSync(resolve(root,out),text);
  log('NEXOTARGET_SOURCE_COVERAGE '+JSON.stringify(evidence));
  log('Native line/branch/function coverage: tracked package sources and measured operational files; not statement or whole-repository coverage.');
  return evidence;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)generateCoverage();
