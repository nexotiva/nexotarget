import {test} from 'node:test';
import assert from 'node:assert/strict';
import {plainDoc,treeEntries,fingerprint,scanRelevant,needsMatrix,allowedMainSource,hasDco,validCI,validScan,findEvidence,mainGate,dcoGate} from '../scripts/pr-policy.mjs';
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
