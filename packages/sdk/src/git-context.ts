import { execFile } from 'node:child_process';
import { isAbsolute } from 'node:path';
import { realpath } from 'node:fs/promises';

export type GitContext = {state:'available'; repository:string; branch:string|null; commit:string; dirty:boolean}|{state:'unavailable'};
/** Supplementary context only. The workspace, binary and Git configuration must
 * be isolated from untrusted modifications. Never run against a caller-supplied path. */
export async function readGitContext(options:{gitPath:string; workspace:string; repository:string}, cancellation?:AbortSignal):Promise<GitContext>{
  try{
    if(!isAbsolute(options.gitPath)||!isAbsolute(options.workspace)||!/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(options.repository))return {state:'unavailable'};
    const cwd=await realpath(options.workspace);
    const timer=AbortSignal.timeout(5000),signal=cancellation?AbortSignal.any([timer,cancellation]):timer;
    const env:NodeJS.ProcessEnv={LC_ALL:'C',GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:process.platform==='win32'?'NUL':'/dev/null',GIT_OPTIONAL_LOCKS:'0',GIT_TERMINAL_PROMPT:'0'};
    if(process.platform==='win32'&&process.env.SystemRoot)env.SystemRoot=process.env.SystemRoot;
    const run=(args:string[],allowDetached=false):Promise<string|null>=>new Promise((resolve,reject)=>{
      execFile(options.gitPath,['--no-optional-locks','-c','core.fsmonitor=false','-c','core.untrackedCache=false',...args],{cwd,env,signal,timeout:5000,maxBuffer:1048576,encoding:'utf8',windowsHide:true,shell:false},(err,stdout)=>{
        if(err){if(allowDetached&&err.code===1)resolve(null);else reject(Error('Git metadata unavailable'));}else resolve(stdout);
      });
    });
    const root=await run(['rev-parse','--show-toplevel']);
    if(!root||await realpath(root.trim())!==cwd)return {state:'unavailable'};
    // git status can invoke external clean filters. Reject filter configuration
    // before invoking it; operator isolation is necessary to prevent config races.
    const config=await run(['config','--null','--list','--includes']);
    if(config===null||config.split('\0').some(line=>/^(filter\.|include\.|includeif\.)/i.test(line)))return {state:'unavailable'};
    const head=async()=> (await run(['rev-parse','--verify','HEAD^{commit}']))?.trim();
    const branch=async()=> (await run(['symbolic-ref','--quiet','--short','HEAD'],true))?.trim()??null;
    const commit=await head(), ref=await branch();
    if(!commit||!/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(commit)||ref!==null&&(!ref||ref.length>255||/[\x00-\x1f\x7f]/.test(ref)))return {state:'unavailable'};
    const status=await run(['status','--porcelain=v1','-z','--untracked-files=normal','--ignore-submodules=all']);
    if(status===null||await head()!==commit||await branch()!==ref)return {state:'unavailable'};
    return {state:'available',repository:options.repository,branch:ref,commit,dirty:status.length>0};
  }catch{return {state:'unavailable'};}
}
