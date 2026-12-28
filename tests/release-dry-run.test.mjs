import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync,mkdtempSync,mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {basename,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {VERSION,PACKAGE_NAMES,REQUIRED_ENTRIES,assertProtectedRefusal,assertTextInOrder,createIsolatedEnvironment,executeReleaseDryRun,mainIfInvoked,runCommand,validateInstalledSmoke,validateManifest,validateTarballEntries,windowsShimCommand} from '../scripts/release-dry-run.mjs';

const manifest=()=>({version:VERSION,license:'Apache-2.0',repository:{url:'https://github.com/nexotiva/nexotarget.git'},publishConfig:{access:'public'},engines:{node:'^24.0.0 || ^26.0.0'}});

test('Release manifests require public metadata, supported Node and immutable alpha version',()=>{
  assert.equal(validateManifest('fixture',manifest()),true);
  assert.throws(()=>validateManifest('fixture',null),/Invalid manifest/);
  for(const mutate of [m=>{m.version='0.0.0';},m=>{m.private=true;},m=>{m.publishConfig.access='restricted';},m=>{m.engines.node='^22.0.0';},m=>{delete m.repository;}]){
    const invalid=manifest();mutate(invalid);assert.throws(()=>validateManifest('fixture',invalid));
  }
});

test('Tarball inspection rejects forbidden content and missing legal entries',()=>{
  const valid=[...REQUIRED_ENTRIES,'package/dist/index.js'];
  assert.deepEqual(validateTarballEntries('fixture',valid),valid);
  assert.throws(()=>validateTarballEntries('fixture',[...valid,'package/.env']),/Forbidden/);
  assert.throws(()=>validateTarballEntries('fixture',valid.filter(x=>x!=='package/NOTICE')),/Missing package\/NOTICE/);
  assert.throws(()=>validateTarballEntries('fixture',[...valid,'package/node_modules/x.js']),/Forbidden/);
});

test('Protected refusal validates exact handoff, reason, execution and exit fields',()=>{
  const payload=assertProtectedRefusal({status:2,stdout:JSON.stringify({handoff:'NOT_SUBMITTED',reasonCode:'OPERATOR_OPT_IN_REQUIRED',operationExecuted:false,exitCode:2})});
  assert.equal(payload.operationExecuted,false);
  for(const mutate of [p=>{p.handoff='SUBMITTED';},p=>{p.reasonCode='OTHER';},p=>{p.operationExecuted=true;},p=>{p.exitCode=0;}]){
    const invalid={handoff:'NOT_SUBMITTED',reasonCode:'OPERATOR_OPT_IN_REQUIRED',operationExecuted:false,exitCode:2};mutate(invalid);
    assert.throws(()=>assertProtectedRefusal({status:2,stdout:JSON.stringify(invalid)}));
  }
});

test('Release output contracts use bounded ordered text matching',()=>{
  assert.equal(assertTextInOrder('Usage:\n  nexotarget doctor\n  nexotarget --help',['Usage:','nexotarget doctor','nexotarget --help']),true);
  assert.equal(assertTextInOrder('Usage: nexotarget --help',['Usage:','nexotarget doctor']),false);
  assert.equal(assertTextInOrder('x'.repeat(10000),['x'.repeat(9999),'z']),false);
});

function smokeResult(args){
  if(args[0]==='--help')return {status:0,stdout:'NexoTarget\nUsage:\n  nexotarget doctor\n  nexotarget --help\n'};
  if(args[0]==='--version')return {status:0,stdout:VERSION+'\n'};
  if(args[0]==='doctor')return {status:0,stdout:'NEXOTARGET DOCTOR — read-only diagnostics\nNo operation executed.\nExit code: 0\n'};
  if(args[0]==='demo')return {status:0,stdout:'NEXOTARGET — synthetic offline demonstration\nALLOW / POLICY_MATCH\nDENY / TARGET_MISMATCH\nNo operation executed.\n'};
  return {status:2,stdout:JSON.stringify({handoff:'NOT_SUBMITTED',reasonCode:'OPERATOR_OPT_IN_REQUIRED',operationExecuted:false,exitCode:2})};
}

test('Windows shims use cmd.exe without shell interpolation and reject metacharacters',()=>{
  const command=windowsShimCommand('C:\\Program Files\\nodejs\\npm.cmd',['install','package with spaces.tgz'],'win32');
  assert.equal(command.file,'C:\\Windows\\System32\\cmd.exe');
  assert.deepEqual(command.args.slice(0,3),['/d','/s','/c']);
  assert.match(command.args[3],/npm\.cmd/);
  assert.match(command.args[3],/"package with spaces\.tgz"/);
  assert.equal(command.options.shell,false);
  assert.throws(()=>windowsShimCommand('pnpm',['install','bad&command'],'win32'),/Unsafe Windows/);
});

test('Release command runner preserves direct argument execution',()=>{
  assert.match(runCommand(process.execPath,['--version']),/^v\d+/);
});

test('Release smoke environment excludes inherited operator credentials',()=>{
  const environment=createIsolatedEnvironment({cwd:'C:\\alpha',platform:'win32',source:{PATH:'C:\\Windows',NPM_TOKEN:'secret',NODE_OPTIONS:'--require evil'}});
  assert.equal(environment.PATH,'C:\\Windows');
  assert.equal(Object.hasOwn(environment,'NPM_TOKEN'),false);
  assert.equal(Object.hasOwn(environment,'NODE_OPTIONS'),false);
  assert.match(environment.NPM_CONFIG_USERCONFIG,/C:\\alpha[\\/]\.npmrc$/);
});

function fakeSmokeSpawn(file,args){
  if(args.some(arg=>arg.includes('@nexotiva/nexotarget-sdk')))return {status:0,stdout:''};
  if(file.toLowerCase().endsWith('cmd.exe')){
    const match=args.at(-1)?.match(/--help|--version|doctor|demo/);
    return smokeResult([match?.[0]??'protected']);
  }
  return smokeResult(args);
}

test('Installed distribution smoke validates output contracts and SDK import on both CLI shim styles',()=>{
  const calls=[];
  const spawn=(file,args)=>{calls.push({file,args});return fakeSmokeSpawn(file,args);};
  assert.deepEqual(validateInstalledSmoke({cwd:'/tmp/alpha',cli:'/tmp/.bin/nexotarget',spawn}),{help:true,version:true,doctor:true,demo:true,sdk:true,protectedRefusal:true});
  assert.doesNotThrow(()=>validateInstalledSmoke({cwd:'C:\\alpha',cli:'C:\\alpha\\node_modules\\.bin\\nexotarget.cmd',platform:'win32',spawn}));
  assert.ok(calls.some(call=>call.args.some(arg=>arg.includes('@nexotiva/nexotarget-sdk'))));
});

test('Release orchestration handles packaging, installation, SBOM, integrity and clean output through injected commands',()=>{
  const workspaceRoot=mkdtempSync(join(tmpdir(),'nexotarget-release-fixture-'));
  const output=join(workspaceRoot,'release-artifacts');
  try{
    for(const name of PACKAGE_NAMES){
      const dir=join(workspaceRoot,'packages',name);mkdirSync(dir,{recursive:true});
      writeFileSync(join(dir,'package.json'),JSON.stringify(manifest()));
    }
    const command=(file,args,options={})=>{
      if(file==='pnpm'&&args[0]==='pack'){
        const name=basename(options.cwd);const tarball=join(output,`nexotiva-nexotarget-${name}-${VERSION}.tgz`);
        writeFileSync(tarball,`fixture-${name}`);return JSON.stringify({filename:tarball});
      }
      if(file==='tar')return [...REQUIRED_ENTRIES,'package/dist/index.js'].join('\n');
      if(file==='npm'&&args[0]==='sbom')return JSON.stringify({bomFormat:'CycloneDX',components:PACKAGE_NAMES.map(name=>({name}))});
      return '';
    };
    const result=executeReleaseDryRun({workspaceRoot,output,command,spawn:fakeSmokeSpawn});
    assert.equal(result.packages,4);assert.equal(readFileSync(join(output,'RELEASE_VERSION'),'utf8'),`${VERSION}\n`);assert.ok(existsSync(join(output,'SHA256SUMS')));assert.ok(existsSync(join(output,'sbom.cdx.json')));
    assert.equal(JSON.parse(readFileSync(join(output,'sbom.cdx.json'))).components.length,4);
    const windows=executeReleaseDryRun({workspaceRoot,output:join(workspaceRoot,'release-artifacts-windows'),command,platform:'win32',spawn:fakeSmokeSpawn});
    assert.equal(windows.packages,4);
  }finally{rmSync(workspaceRoot,{recursive:true,force:true});}
});

test('Release CLI entrypoint is testable without publishing or rebuilding',()=>{
  const logs=[];
  const script=fileURLToPath(new URL('../scripts/release-dry-run.mjs',import.meta.url));
  const result=mainIfInvoked(['/usr/bin/node',script],{
    execute:()=>({packages:4,version:VERSION}),
    log:message=>logs.push(message),
  });
  assert.equal(result.packages,4);
  assert.match(logs[0],new RegExp(`Prepared 4 public ${VERSION.replaceAll('.','\\.')} tarballs`));
  assert.equal(mainIfInvoked(['/usr/bin/node','/workspace/nexotarget/scripts/other.mjs']),null);
});
