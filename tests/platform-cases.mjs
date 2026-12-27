import assert from 'node:assert/strict';
import {execFileSync,spawnSync} from 'node:child_process';
import {mkdtemp,writeFile,realpath,mkdir,rm} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {readGitContext,createDatabasePorts} from '@nexotiva/nexotarget-sdk';
import {readSessionMetadata} from '../packages/sdk/dist/native-ports.js';

const unavailable={state:'unavailable'};
const childEnv=()=>process.platform==='win32'?{SystemRoot:process.env.SystemRoot??'C:\\Windows'}:{};
const runBinary=(path,args=[],env={},input='')=>spawnSync(process.execPath,
  ['--enable-source-maps',resolve(path),...args],{shell:false,env:{...childEnv(),...env},input,encoding:'utf8',timeout:10000,maxBuffer:65536});

async function withGit(fn){
  const root=await mkdtemp(join(tmpdir(),'nx-git-'));
  try{
    const found=execFileSync(process.platform==='win32'?'where.exe':'which',
      [process.platform==='win32'?'git.exe':'git'],{encoding:'utf8',timeout:5000}).split(/\r?\n/).find(Boolean);
    assert.ok(found,'Git must be available on the supported test platform');
    const gitPath=await realpath(found),workspace=await realpath(root);
    const env={...childEnv(),PATH:process.env.PATH??'',LC_ALL:'C',
      GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:process.platform==='win32'?'NUL':'/dev/null',
      GIT_TERMINAL_PROMPT:'0',GIT_OPTIONAL_LOCKS:'0'};
    const run=(...args)=>execFileSync(gitPath,args,{cwd:workspace,env,stdio:'pipe',encoding:'utf8',timeout:5000});
    run('init','--initial-branch=fixture');
    run('config','--local','user.name','Disposable Fixture');
    run('config','--local','user.email','fixture@example.invalid');
    run('config','--local','commit.gpgsign','false');
    await writeFile(join(workspace,'file.txt'),'fixture\n');
    run('add','file.txt');run('commit','--no-gpg-sign','-m','fixture');
    await fn({gitPath,workspace,repository:'test-fixture'},run);
  }finally{await rm(root,{recursive:true,force:true});}
}

export function registerPlatformCases(test,pg,neon){
  test('Git context returns exact clean, dirty and detached identity from a disposable repo',async()=>withGit(async(options,run)=>{
    const commit=run('rev-parse','HEAD').trim();
    assert.deepEqual(await readGitContext(options),{state:'available',repository:'test-fixture',branch:'fixture',commit,dirty:false});
    await writeFile(join(options.workspace,'untracked.txt'),'fixture\n');
    assert.equal((await readGitContext(options)).dirty,true);
    await rm(join(options.workspace,'untracked.txt'));
    await writeFile(join(options.workspace,'file.txt'),'changed\n');
    assert.equal((await readGitContext(options)).dirty,true);
    run('checkout','--detach');
    assert.deepEqual(await readGitContext(options),{state:'available',repository:'test-fixture',branch:null,commit,dirty:true});
  }));
  test('Git refuses subdirectories, invalid identities, missing workspace and cancellation',async()=>withGit(async(options)=>{
    const sub=join(options.workspace,'sub');await mkdir(sub);
    assert.deepEqual(await readGitContext({...options,workspace:sub}),unavailable);
    assert.deepEqual(await readGitContext({...options,workspace:join(sub,'missing')}),unavailable);
    assert.deepEqual(await readGitContext({...options,repository:'invalid/resource'}),unavailable);
    assert.deepEqual(await readGitContext({...options,gitPath:join(sub,'missing-git')}),unavailable);
    const ctl=new AbortController();ctl.abort();
    assert.deepEqual(await readGitContext(options,ctl.signal),unavailable);
  }));
  test('Git rejects external filter and include configuration before status',async()=>withGit(async(options,run)=>{
    run('config','--local','filter.fixture.clean','false');
    assert.deepEqual(await readGitContext(options),unavailable);
    run('config','--local','--unset','filter.fixture.clean');
    const include=join(options.workspace,'fixture-include');
    await writeFile(include,'[user]\n\tname = Fixture\n');
    run('config','--local','include.path',include);
    assert.deepEqual(await readGitContext(options),unavailable);
  }));
  test('Native metadata reader uses fixed catalog reads and rejects non-singleton results',async()=>{
    const signal=new AbortController().signal,metadata={database:'fixture',pid:'123'};
    for(const t of [pg,neon]){
      let calls=0;
      const tx=(strings,...values)=>{
        calls++;assert.equal(values.length,0);
        const query=strings.join('');
        assert.match(query,/pg_catalog\.pg_database/);
        assert.equal(query.includes('pg_control_system'),t.provider==='postgresql');
        return {signal:s=>{assert.equal(s,signal);return Promise.resolve([{metadata}]);}};
      };
      assert.deepEqual(await readSessionMetadata(tx,t,signal),metadata);assert.equal(calls,1);
      for(const rows of [[],[{metadata},{metadata}],[null]])
        await assert.rejects(readSessionMetadata(()=>({signal:async()=>rows}),t,signal),{message:'Unexpected metadata row count'});
    }
  });
  test('Native transports refuse malformed requests and untrusted CA material before network',async()=>{
    const ports=createDatabasePorts(),signal=new AbortController().signal;
    for(const target of [pg,{...neon,host:'untrusted.invalid'},{...neon,projectId:'invalid/project'}])
      await assert.rejects(ports.neonGet(target,'fixture-api','endpoint',signal),{message:'Invalid Neon connection'});
    for(const secret of ['', 'bad\nsecret'])
      await assert.rejects(ports.neonGet(neon,secret,'endpoint',signal),{message:'Invalid Neon connection'});
    await assert.rejects(ports.neonGet(neon,'fixture-api','invalid',signal),{message:'Invalid Neon connection'});
    const dir=await mkdtemp(join(tmpdir(),'nx-ca-'));
    try{
      const caFile=join(dir,'fixture.pem');
      for(const bytes of [Buffer.alloc(0),Buffer.alloc(262145,65)]){
        await writeFile(caFile,bytes);
        const caSha256=createHash('sha256').update(bytes).digest('hex');
        await assert.rejects(ports.probe({...pg,caFile,caSha256},'fixture-password',signal),{message:'PostgreSQL trust material unavailable'});
      }
      await writeFile(caFile,'not trusted');
      await assert.rejects(ports.probe({...pg,caFile,caSha256:'0'.repeat(64)},'fixture-password',signal),{message:'PostgreSQL trust material unavailable'});
      await assert.rejects(ports.probe(pg,'bad\nsecret',signal),{message:'Invalid operator connection'});
    }finally{await rm(dir,{recursive:true,force:true});}
  });
  test('Actual hook entrypoint refuses invalid startup without opening a listener',()=>{
    const path='packages/cli/dist/claude-hook-bin.js';
    for(const [args,env] of [[[],{}],[['unexpected'],{NEXOTARGET_HOOK_TOKEN:'a'.repeat(43)}],
      [[],{NEXOTARGET_HOOK_TOKEN:'a'.repeat(43),NEXOTARGET_HOOK_LIVE:'invalid'}],
      [[],{NEXOTARGET_HOOK_TOKEN:'a'.repeat(43),NEXOTARGET_HOOK_LIVE:'YES'}],
      [[],{NEXOTARGET_HOOK_TOKEN:'short',NEXOTARGET_HOOK_LIVE:'NO'}]]){
      const child=runBinary(path,args,env);assert.ifError(child.error);
      assert.equal(child.status,2,child.stderr);assert.equal(child.stdout,'');
      assert.match(child.stderr,/NexoTarget local hook unavailable/);
    }
  });
  test('Actual Action entrypoint redacts output when runner output file is absent',()=>{
    const child=runBinary('packages/cli/dist/action-bin.js');
    assert.ifError(child.error);assert.equal(child.status,2);assert.equal(child.stdout,'');
    assert.match(child.stderr,/could not complete the advisory preflight or publish its outputs/);
  });
}
