import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {plainDoc,treeEntries,fingerprint,scanRelevant,needsMatrix,allowedMainSource,hasDco,validCI,validScan,findEvidence,mainGate,dcoGate,eventSnapshot,loadEventPR,apiURL} from '../scripts/pr-policy.mjs';
const a='a'.repeat(40),b='b'.repeat(40),c='c'.repeat(40),d='d'.repeat(40);
const repo='nexotiva/nexotarget';
const item=(path,sha=a,mode='100644',type='blob')=>({path,sha,mode,type});
const pr={number:1,state:'open',mergeable:true,merge_commit_sha:c,base:{ref:'main',sha:a,repo:{full_name:repo}},head:{ref:'dev',sha:b,repo:{full_name:repo}}};
const jobs=[{name:'validate (ubuntu-latest, 24)',status:'completed',conclusion:'success',steps:['Build and run Vitest','Validate PR policy helpers','Verify generated schemas and lockfile','Dependency audit'].map(name=>({name,conclusion:'success'}))}];
test('documentation allowlist rejects symlinks, executable files and arbitrary markdown',()=>{
 assert.ok(plainDoc(item('README.md')));assert.ok(plainDoc(item('docs/a/b.md')));
 for(const x of [item('README.md',a,'120000'),item('docs/x.md',a,'100755'),item('packages/a.md'),item('.github/x.md'),item('LICENSE')]) assert.equal(plainDoc(x),false);
});
test('tree handling is deterministic and fails on incomplete responses',()=>{
 assert.throws(()=>treeEntries({truncated:true,tree:[]}));
 assert.deepEqual(treeEntries({truncated:false,tree:[item('z'),item('a')]}).map(x=>x.path),['a','z']);
 assert.notDeepEqual(fingerprint([item('x',a)]),fingerprint([item('x',b)]));
});
test('main accepts only upstream dev and immutable SHAs',()=>{
 assert.ok(allowedMainSource(pr,repo));
 assert.equal(allowedMainSource({...pr,head:{...pr.head,repo:{full_name:'fork/nexotarget'}}},repo),false);
 assert.equal(allowedMainSource({...pr,head:{...pr.head,ref:'other'}},repo),false);
});
test('DCO trailer must match author and be a final trailer, not body text',()=>{
 const commit=message=>({commit:{author:{name:'Example Author',email:'a@example.invalid'},message}});
 assert.ok(hasDco(commit('change\n\nSigned-off-by: Example Author <a@example.invalid>')));
 for(const msg of ['change','Signed-off-by: Other <a@example.invalid>','change\n\nSigned-off-by: Example Author <other@example.invalid>','change\n\nSigned-off-by: Example Author <a@example.invalid>\n\nnot a trailer']) assert.equal(hasDco(commit(msg)),false);
});
test('CI checks actual successful steps and full matrix when needed',()=>{
 assert.ok(validCI(jobs,false));assert.equal(validCI(jobs,true),false);
 assert.equal(validCI([{...jobs[0],steps:jobs[0].steps.slice(0,-1)}],false),false);
 assert.ok(needsMatrix([item('pnpm-lock.yaml',a)],[item('pnpm-lock.yaml',b)]));
 assert.equal(needsMatrix([item('README.md',a)],[item('README.md',b)]),false);
 assert.ok(scanRelevant(item('scripts/pr-policy.mjs')));assert.equal(scanRelevant(item('docs/a.md')),false);
 assert.ok(validScan([{name:'Analyze JavaScript and TypeScript',status:'completed',conclusion:'success'}]));
});
function mock(base,head,merge,runs=[],allJobs=jobs) {
 return async path=>{
   if(path==='/pulls/1')return pr;
   if(path.startsWith('/git/commits/'))return {tree:{sha:path.split('/').at(-1)}};
   if(path.startsWith('/git/trees/')){const s=path.split('/').at(-1).split('?')[0];return {truncated:false,tree:s===a?base:s===b||s===d?head:merge};}
   if(path.includes('/runs?'))return {workflow_runs:runs};
   if(path.includes('/jobs?'))return {total_count:allJobs.length,jobs:allJobs};
   throw Error('unexpected API path');
 };
}
const run={id:7,head_sha:d,head_branch:'dev',head_repository:{full_name:repo},path:'.github/workflows/ci.yml',event:'push',status:'completed',conclusion:'success'};
test('documentation-only integration reuses main evidence without another CI run',async()=>{
 const x=[item('README.md',a),item('package.json')],y=[item('README.md',b),item('package.json')];
 assert.deepEqual(await mainGate(mock(x,y,y),pr,repo),{ci:null,codeql:null});
});
test('gate rejects mismatched merge tree and missing evidence',async()=>{
 const x=[item('config.json',a)],y=[item('config.json',b)];
 await assert.rejects(mainGate(mock(x,y,x),pr,repo),/Merge result differs/);
 await assert.rejects(mainGate(mock(x,y,y),pr,repo),/No matching successful/);
 assert.deepEqual(await mainGate(mock(x,y,y,[run]),pr,repo),{ci:7,codeql:null});
});
test('fork or PR runs cannot satisfy evidence',async()=>{
 const entries=[item('config.json')];
 for(const invalid of [{...run,event:'pull_request'},{...run,head_repository:{full_name:'fork/nexotarget'}},{...run,conclusion:'failure'}])
   await assert.rejects(findEvidence(mock(entries,entries,entries,[invalid]),repo,'ci.yml',entries,()=>true,()=>true),/No matching successful/);
});
test('DCO checks every commit and rejects missing author attestation',async()=>{
 const p={...pr,base:{...pr.base,ref:'dev'}};
 const commit={sha:a,commit:{author:{name:'A',email:'a@example.invalid'},message:'change\n\nSigned-off-by: A <a@example.invalid>'}};
 const api=async path=>path.includes('/commits?')?[commit]:{...p,commits:1};
 assert.equal(await dcoGate(api,p),1);
 await assert.rejects(dcoGate(async path=>path.includes('/commits?')?[{...commit,commit:{...commit.commit,message:'change'}}]:{...p,commits:1},p),/Missing matching/);
});

test('DCO does not accept a sign-off as the entire commit message',()=>{
 assert.equal(hasDco({commit:{author:{name:'A',email:'a@example.invalid'},message:'Signed-off-by: A <a@example.invalid>'}}),false);
});

const eventEnv={GITHUB_REPOSITORY:repo,GITHUB_EVENT_NAME:'pull_request_target',NEXOTARGET_PR_NUMBER:'1',NEXOTARGET_BASE_SHA:a,NEXOTARGET_HEAD_SHA:b};
test('event adapter accepts only scalar PR identifiers and intended repository/event',()=>{
 assert.deepEqual(eventSnapshot(eventEnv,'main'),{number:1,baseRef:'main',baseSha:a,headSha:b});
 assert.equal(eventSnapshot(eventEnv,'dco').baseRef,'dev');
 for(const [key,value] of [['NEXOTARGET_PR_NUMBER','0'],['NEXOTARGET_PR_NUMBER','1/commits'],['NEXOTARGET_PR_NUMBER','1\n'],['NEXOTARGET_PR_NUMBER','1e3'],['NEXOTARGET_BASE_SHA','a'.repeat(40)+'\n'],['NEXOTARGET_HEAD_SHA','../secret'],['GITHUB_REPOSITORY','fork/nexotarget'],['GITHUB_EVENT_NAME','push']])
   assert.throws(()=>eventSnapshot({...eventEnv,[key]:value},'main'));
 assert.throws(()=>eventSnapshot(eventEnv,'unknown'));
});
test('event snapshot rejects a changed head, base, target branch or repository',async()=>{
 const snap=eventSnapshot(eventEnv,'main');
 assert.deepEqual(await loadEventPR(async path=>{assert.equal(path,'/pulls/1');return pr;},snap),pr);
 for(const changed of [{...pr,number:2},{...pr,state:'closed'},{...pr,head:{...pr.head,sha:c}},{...pr,base:{...pr.base,sha:c}},{...pr,base:{...pr.base,ref:'dev'}},{...pr,base:{...pr.base,repo:{full_name:'fork/nexotarget'}}}])
   await assert.rejects(loadEventPR(async()=>changed,snap),/no longer matches/);
});
test('API destination permits only exact fixed read endpoints',()=>{
 for(const path of ['/pulls/1','/pulls/1/commits?per_page=100&page=3','/git/commits/'+a,'/git/trees/'+b+'?recursive=1','/actions/workflows/ci.yml/runs?branch=dev&per_page=50','/actions/workflows/codeql.yml/runs?branch=dev&per_page=50','/actions/runs/7/jobs?per_page=100&filter=latest'])
   assert.equal(apiURL(path),'https://api.github.com/repos/nexotiva/nexotarget'+path);
 for(const path of ['https://example.invalid/','//example.invalid/','/pulls/1\n','/pulls/1?token=x','/pulls/1/../2','/pulls/1%2Fcommits','/actions/workflows/other.yml/runs?branch=dev&per_page=50','/git/trees/'+a+'?recursive=1&extra=x','/pulls/1/commits?per_page=100&page=4','/contents/.env'])
   assert.throws(()=>apiURL(path),/Disallowed/);
});
test('DCO fails closed when base changes',async()=>{
 const p={...pr,base:{...pr.base,ref:'dev'}};
 await assert.rejects(dcoGate(async()=>({...p,base:{...p.base,sha:c}}),p),/PR changed/);
});

test('Action metadata is scan/matrix relevant and requires its actual CI assertion',()=>{
 assert.equal(plainDoc(item('action.yml')),false);
 assert.ok(scanRelevant(item('action.yml')));assert.ok(needsMatrix([item('action.yml',a)],[item('action.yml',b)]));
 assert.equal(validCI(jobs,false,true),false);
 const withAction=[{...jobs[0],steps:[...jobs[0].steps,{name:'Assert composite Action refusal and outputs',conclusion:'success'}]}];
 assert.equal(validCI(withAction,false,true),true);
 assert.equal(validCI([{...withAction[0],steps:withAction[0].steps.map(s=>s.name==='Assert composite Action refusal and outputs'?{...s,conclusion:'skipped'}:s)}],false,true),false);
});

test('DCO final trailer parsing handles blank lines and CRLF without accepting bodyless or malformed messages',()=>{
 const commit=message=>({commit:{author:{name:'Example Author',email:'a@example.invalid'},message}});
 const sign='Signed-off-by: Example Author <a@example.invalid>';
 for(const sep of ['\n\n','\r\n\r\n','\n \t\n','\n'+' '.repeat(100000)+'\n'])
   assert.ok(hasDco(commit('change'+sep+'Reviewed-by: Reviewer <r@example.invalid>\n'+sign)));
 for(const message of ['\n\n'+sign,' \n\t\n'+sign,'change\n'+sign,'change\n\n'+sign+'\nnot a trailer','change\n\n'+sign+'\n\nOther: trailer'])
   assert.equal(hasDco(commit(message)),false);
});

test('DCO requires a matching signature in the final trailer block, independent of line endings',()=>{
 const commit=message=>({commit:{author:{name:'Example Author',email:'a@example.invalid'},message}});
 const valid='Signed-off-by: Example Author <A@EXAMPLE.INVALID>';
 const other='Signed-off-by: Other <other@example.invalid>';
 assert.ok(hasDco(commit('change\r\n\r\n'+other+'\r\n'+valid+'\r\n')));
 for(const message of ['change\n\n'+valid+'\n\n'+other,'change\n\n'+valid+'\nInvalid trailer','change\n\n'+other+'\nReviewed-by: Reviewer <r@example.invalid>'])
   assert.equal(hasDco(commit(message)),false);
});

test('Independent primary and compatibility jobs still require all six successful environments for CI changes',async()=>{
 const before=[item('.github/workflows/ci.yml',a)],after=[item('.github/workflows/ci.yml',b)];
 const compatibility=[['ubuntu-latest',26],['windows-latest',24],['windows-latest',26],['macos-latest',24],['macos-latest',26]]
   .map(([os,node])=>({name:'validate ('+os+', '+node+')',status:'completed',conclusion:'success',steps:[{name:'Build and run Vitest',conclusion:'success'}]}));
 const primary={...jobs[0],steps:jobs[0].steps.map(step=>step.name==='Build and run Vitest'?{...step,name:'Build and run coverage (same test cases, once)'}:step)};
 const publisher={name:'Publish source coverage to Codecov (non-gating)',status:'completed',conclusion:'success',steps:[]};
 const sonar={name:'SonarQube Cloud OSS analysis (non-gating)',status:'completed',conclusion:'success',steps:[]};
 const complete=[primary,...compatibility,publisher,sonar];
 assert.ok(needsMatrix(before,after));
 assert.ok(validCI(complete,true));
 assert.deepEqual(await mainGate(mock(before,after,after,[run],complete),pr,repo),{ci:7,codeql:null});
 for(const job of compatibility){
   const absent=complete.filter(x=>x.name!==job.name);
   assert.ok(validCI(absent,false));
   assert.equal(validCI(absent,true),false);
   await assert.rejects(mainGate(mock(before,after,after,[run],absent),pr,repo),/No matching successful/);
   for(const status of ['cancelled','failure','skipped']){
     const unsuccessful=complete.map(x=>x.name===job.name?{...x,conclusion:status}:x);
     assert.equal(validCI(unsuccessful,true),false);
   }
 }
 const missingStep=complete.map(x=>x.name===compatibility[0].name?{...x,steps:[]}:x);
 assert.equal(validCI(missingStep,true),false);
 const primaryFailed=complete.map(x=>x.name===primary.name?{...x,conclusion:'failure'}:x);
 assert.equal(validCI(primaryFailed,false),false);
});

test('Main gate waits for GitHub mergeability and fails closed on API errors',async()=>{
 const entries=[item('README.md',a)];
 const api=mock(entries,entries,entries);
 let reads=0;
 assert.deepEqual(await mainGate(async path=>path==='/pulls/1'&&reads++===0?{...pr,mergeable:null}:api(path),pr,repo),{ci:null,codeql:null});
 assert.ok(reads>=3);
 await assert.rejects(mainGate(async()=>{throw Error('fixture API unavailable');},pr,repo),/fixture API unavailable/);
});

test('Main gate refuses persistently unknown mergeability after bounded retries',async()=>{
 let requests=0;
 await assert.rejects(mainGate(async path=>{
   assert.equal(path,'/pulls/1');requests++;return {...pr,mergeable:null};
 },pr,repo),/Merge tree not ready/);
 assert.equal(requests,5);
});

const gateBin=fileURLToPath(new URL('../scripts/pr-policy.mjs',import.meta.url));
function runGateFixture(kind,replies,withToken=true){
 // No external request or actual token. The preload replaces fetch before the
 // real CLI entrypoint runs, and every permitted request is checked in sequence.
 const preload='data:text/javascript,'+encodeURIComponent(
   'const replies='+JSON.stringify(replies)+';globalThis.fetch=async(url,options)=>{const next=replies.shift();if(!next||url!==next.url||options.method!=="GET"||options.redirect!=="error"||options.headers.Authorization!=="Bearer "+process.env.GITHUB_TOKEN)throw Error("Unexpected fixture API request");return {ok:next.status===200,status:next.status,json:async()=>next.body};};process.on("exit",()=>{if(replies.length)process.exitCode=99;});'
 );
 const env={...eventEnv,...(process.platform==='win32'?{SystemRoot:process.env.SystemRoot??'C:\\Windows'}:{}),
   ...(process.env.NODE_V8_COVERAGE?{NODE_V8_COVERAGE:process.env.NODE_V8_COVERAGE}:{})};
 if(withToken)env.GITHUB_TOKEN=randomUUID();
 const child=spawnSync(process.execPath,['--import',preload,gateBin,kind],{env,encoding:'utf8',shell:false,timeout:15000,maxBuffer:65536});
 assert.ifError(child.error);return child;
}
const fixtureReply=(path,body,status=200)=>({url:'https://api.github.com/repos/nexotiva/nexotarget'+path,status,body});
test('Actual DCO CLI accepts matching fixture trailers through the fixed read-only API contract',()=>{
 const contribution={...pr,base:{...pr.base,ref:'dev'},commits:1};
 const signed={sha:a,commit:{author:{name:'Example Author',email:'a@example.invalid'},message:'change\n\nSigned-off-by: Example Author <a@example.invalid>'}};
 const child=runGateFixture('dco',[fixtureReply('/pulls/1',contribution),fixtureReply('/pulls/1',contribution),fixtureReply('/pulls/1/commits?per_page=100&page=1',[signed]),fixtureReply('/pulls/1',contribution)]);
 assert.equal(child.status,0,child.stderr);assert.equal(child.stdout.trim(),'Verified DCO trailers: 1');assert.equal(child.stderr,'');
});
test('Actual main CLI reports documentation-only evidence through fixture responses',()=>{
 const entries=[item('README.md',a)];
 const replies=[fixtureReply('/pulls/1',pr),fixtureReply('/pulls/1',pr),
   ...[a,b,c].map(sha=>fixtureReply('/git/commits/'+sha,{tree:{sha}})),
   ...[a,b,c].map(sha=>fixtureReply('/git/trees/'+sha+'?recursive=1',{truncated:false,tree:entries})),
   fixtureReply('/pulls/1',pr)];
 const child=runGateFixture('main',replies);
 assert.equal(child.status,0,child.stderr);assert.equal(child.stdout.trim(),'Integration evidence: {"ci":null,"codeql":null}');assert.equal(child.stderr,'');
});
test('Actual CLI refuses missing token and unsuccessful API response without reporting success',()=>{
 const missing=runGateFixture('main',[],false);
 assert.equal(missing.status,1);assert.equal(missing.stdout,'');assert.match(missing.stderr,/Gate failed: Missing read-only API token/);
 const unavailable=runGateFixture('main',[fixtureReply('/pulls/1',null,503)]);
 assert.equal(unavailable.status,1);assert.equal(unavailable.stdout,'');assert.match(unavailable.stderr,/Gate failed: GitHub API request failed: 503/);
});
