import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {mkdtempSync,readFileSync,rmSync,writeFileSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';

export const VERSION='0.1.0-alpha.2';
export const PACKAGE_NAMES=Object.freeze(['schemas','core','sdk','cli']);
export const PACKAGE_NPM_NAMES=Object.freeze({schemas:'@nexotiva/nexotarget-schemas',core:'@nexotiva/nexotarget-core',sdk:'@nexotiva/nexotarget-sdk',cli:'@nexotiva/nexotarget-cli'});
export const REQUIRED_ENTRIES=Object.freeze(['package/package.json','package/README.md','package/LICENSE','package/NOTICE']);
const NODE_RANGE='^24.0.0 || ^26.0.0';
const WINDOWS_CMD='C:\\Windows\\System32\\cmd.exe';
const root=resolve(fileURLToPath(new URL('..',import.meta.url)));

export function createIsolatedEnvironment({cwd,platform=process.platform,source=process.env}={}){
  const userConfig=join(cwd,'.npmrc');
  const env={PATH:source.PATH??'',NPM_CONFIG_USERCONFIG:userConfig,npm_config_userconfig:userConfig,HOME:cwd};
  // A package cache contains downloaded public artifacts, not operator credentials.
  // Preserve it only when the caller explicitly supplied one; never inherit the
  // user's npmrc, token, or arbitrary npm configuration into the smoke test.
  if(source.NPM_CONFIG_CACHE)env.NPM_CONFIG_CACHE=source.NPM_CONFIG_CACHE;
  if(source.npm_config_cache)env.npm_config_cache=source.npm_config_cache;
  if(platform==='win32')Object.assign(env,{SystemRoot:'C:\\Windows',USERPROFILE:cwd});
  return env;
}

function safeWindowsArgument(value){
  const text=String(value);
  if(/["\r\n&|<>^%!]/.test(text))throw Error('Unsafe Windows command argument');
  return /\s/.test(text)?`"${text}"`:text;
}

export function windowsShimCommand(file,args,platform=process.platform){
  if(platform!=='win32')return {file,args,options:{shell:false}};
  const lower=file.toLowerCase().replaceAll('\\','/');
  const shim=lower==='npm'||lower.endsWith('/npm.cmd')?'npm.cmd':lower==='pnpm'||lower.endsWith('/pnpm.cmd')?'pnpm.cmd':lower.endsWith('/nexotarget.cmd')?'.\\node_modules\\.bin\\nexotarget.cmd':null;
  if(!shim)return {file,args,options:{shell:false}};
  return {file:WINDOWS_CMD,args:['/d','/s','/c',[shim,...args].map(safeWindowsArgument).join(' ')],options:{shell:false}};
}

export function validateManifest(name,manifest){
  if(!manifest||typeof manifest!=='object')throw Error(`Invalid manifest: ${name}`);
  if(manifest.version!==VERSION)throw Error(`Invalid version in ${name}`);
  if(manifest.private===true)throw Error(`Private release manifest: ${name}`);
  if(manifest.publishConfig?.access!=='public')throw Error(`Non-public release manifest: ${name}`);
  if(manifest.engines?.node!==NODE_RANGE)throw Error(`Unsupported Node range in ${name}`);
  if(!manifest.license||!manifest.repository?.url)throw Error(`Incomplete release metadata: ${name}`);
  return true;
}

export function validateTarballEntries(name,entries){
  const normalized=entries.map(entry=>entry.replaceAll('\\','/')).filter(Boolean);
  const forbidden=/\.tsbuildinfo$|(^|\/)(node_modules|coverage|\.git|\.env)|(?:token|secret|credential)/i;
  if(normalized.some(entry=>forbidden.test(entry)))throw Error(`Forbidden release content in ${name}`);
  for(const required of REQUIRED_ENTRIES)if(!normalized.includes(required))throw Error(`Missing ${required} in ${name}`);
  return normalized;
}

export function assertProtectedRefusal(result){
  if(result.status!==2)throw Error(`Protected run exit code was ${result.status}`);
  let payload;
  try{payload=JSON.parse(result.stdout);}catch{throw Error('Protected run did not return JSON');}
  if(payload.handoff!=='NOT_SUBMITTED')throw Error('Protected run handoff contract changed');
  if(payload.reasonCode!=='OPERATOR_OPT_IN_REQUIRED')throw Error('Protected run refusal reason changed');
  if(payload.operationExecuted!==false)throw Error('Protected run execution flag was not false');
  if(payload.exitCode!==2)throw Error('Protected run JSON exit code changed');
  return payload;
}

export function assertTextInOrder(text,fragments){
  let offset=0;
  for(const fragment of fragments){
    const index=text.indexOf(fragment,offset);
    if(index===-1)return false;
    offset=index+fragment.length;
  }
  return true;
}

function assertOutput(result,expected,label){
  if(result.status!==0)throw Error(`Installed ${label} failed with ${result.status}`);
  const valid=typeof expected==='function'?expected(result.stdout):assertTextInOrder(result.stdout,expected);
  if(!valid)throw Error(`Installed ${label} output contract changed`);
}

export function validateInstalledSmoke({cwd,cli,spawn=spawnSync,node=process.execPath,platform=process.platform}){
  const environment=createIsolatedEnvironment({cwd,platform});
  const run=args=>{const command=windowsShimCommand(cli,args,platform);return spawn(command.file,command.args,{cwd,encoding:'utf8',input:'',env:environment,...command.options});};
  assertOutput(run(['--help']),['Usage:','nexotarget doctor','nexotarget --help'],'help');
  assertOutput(run(['--version']),text=>text===`${VERSION}\n`||text===`${VERSION}\r\n`,'version');
  assertOutput(run(['doctor']),['NEXOTARGET DOCTOR','No operation executed.','Exit code: 0'],'doctor');
  assertOutput(run(['demo']),['synthetic offline demonstration','ALLOW / POLICY_MATCH','DENY / TARGET_MISMATCH','No operation executed'],'demo');
  const sdk=spawn(node,['--input-type=module','-e',"import {check} from '@nexotiva/nexotarget-sdk'; if(typeof check!=='function') process.exit(9)"],{cwd,encoding:'utf8',shell:false,env:environment});
  assertOutput(sdk,text=>text.trim()==='','SDK import');
  const refused=run(['run','--execute','--format','json']);
  assertProtectedRefusal(refused);
  if(platform==='win32'&&!cli.toLowerCase().endsWith('.cmd'))throw Error('Windows CLI shim was not selected');
  return {help:true,version:true,doctor:true,demo:true,sdk:true,protectedRefusal:true};
}

export const runCommand=(file,args,options={},platform=process.platform)=>{
  const command=windowsShimCommand(file,args,platform);
  return execFileSync(command.file,command.args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe'],...options,...command.options});
};
const packageDir=(base,name)=>join(base,'packages',name);
const packageFile=(base,name)=>join(packageDir(base,name),'package.json');
const sha256=file=>createHash('sha256').update(readFileSync(file)).digest('hex');

export function executeReleaseDryRun({workspaceRoot=root,output=join(root,'release-artifacts'),command=runCommand,spawn=spawnSync,platform=process.platform}={}){
  rmSync(output,{recursive:true,force:true});
  mkdirSync(output,{recursive:true});
  const install=mkdtempSync(join(tmpdir(),'nexotarget-alpha-install-'));
  const environment=createIsolatedEnvironment({cwd:install,platform});
  writeFileSync(join(install,'.npmrc'),'');
  const invoke=command===runCommand?(file,args,options={})=>command(file,args,{...options,env:environment},platform):command;
  const tarballs=[];
  try{
    invoke('pnpm',['build'],{cwd:workspaceRoot});
    for(const name of PACKAGE_NAMES){
      const manifest=JSON.parse(readFileSync(packageFile(workspaceRoot,name),'utf8'));
      validateManifest(name,manifest);
      const response=JSON.parse(invoke('pnpm',['pack','--pack-destination',output,'--json'],{cwd:packageDir(workspaceRoot,name)}));
      const tarball=response.filename;
      const entries=invoke('tar',['-tzf',tarball]).trim().split(/\r?\n/);
      validateTarballEntries(name,entries);
      tarballs.push(tarball);
    }
    invoke('npm',['init','-y'],{cwd:install});
    invoke('npm',['install','--ignore-scripts',...tarballs],{cwd:install});
    const cliBase=join(install,'node_modules','.bin','nexotarget');
    const cli=platform==='win32'?cliBase+'.cmd':cliBase;
    validateInstalledSmoke({cwd:install,cli,platform,spawn});
    const sbom=invoke('npm',['sbom','--sbom-format','cyclonedx','--package-lock-only'],{cwd:install});
    writeFileSync(join(output,'sbom.cdx.json'),sbom);
  }finally{rmSync(install,{recursive:true,force:true});}
  const sums=tarballs.map(file=>`${sha256(file)}  ${file.slice(output.length+1)}`);
  writeFileSync(join(output,'SHA256SUMS'),sums.join('\n')+'\n');
  writeFileSync(join(output,'RELEASE_VERSION'),`${VERSION}\n`);
  return {version:VERSION,packages:tarballs.length,artifacts:tarballs.map(file=>file.slice(output.length+1)),sbom:'sbom.cdx.json',hashes:'SHA256SUMS',versionFile:'RELEASE_VERSION'};
}

export function mainIfInvoked(argv=process.argv,{execute=executeReleaseDryRun,log=console.log}={}){
  if(argv[1]&&import.meta.url===pathToFileURL(argv[1]).href){
    const result=execute();
    log(`Prepared ${result.packages} public ${result.version} tarballs, clean-install smoke, CycloneDX SBOM and SHA256SUMS.`);
    return result;
  }
  return null;
}

mainIfInvoked();
