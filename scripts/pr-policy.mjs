import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const ROOT_DOCS = new Set(["README.md","CHANGELOG.md","DECISIONS.md","PROJECT_STATUS.md","ROADMAP.md","CONTRIBUTING.md","GOVERNANCE.md","SECURITY.md","CODE_OF_CONDUCT.md","AGENTS.md"]);
const sha = x => typeof x === 'string' && /^[0-9a-f]{40}$/.test(x);
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
export function plainDoc(x) {
  return x.type === 'blob' && x.mode === '100644' &&
    (ROOT_DOCS.has(x.path) || /^docs\/.+\.md$/.test(x.path));
}
export function treeEntries(tree) {
  if (tree.truncated !== false || !Array.isArray(tree.tree)) throw Error('Incomplete Git tree');
  const rows = tree.tree.filter(x=>x.type!=='tree');
  if (rows.some(x=>!sha(x.sha)||typeof x.path!=='string'||typeof x.mode!=='string')) throw Error('Invalid Git tree entry');
  return rows.sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
}
export function fingerprint(entries, filter = () => true) {
  return entries.filter(filter).map(x=>[x.path,x.mode,x.type,x.sha]);
}
export function scanRelevant(x) {
  return /^(packages\/|tests\/|scripts\/|examples\/|\.github\/workflows\/codeql\.yml$|package\.json$|pnpm-lock\.yaml$|pnpm-workspace\.yaml$|tsconfig.*\.json$)/.test(x.path);
}
export function needsMatrix(base,head) {
  const relevant=x=>/^(package\.json$|pnpm-lock\.yaml$|pnpm-workspace\.yaml$|packages\/[^/]+\/package\.json$|tsconfig.*\.json$|\.github\/workflows\/ci\.yml$)/.test(x.path);
  return !same(fingerprint(base,relevant),fingerprint(head,relevant));
}
export function allowedMainSource(pr, repo) {
  return pr.base?.ref==='main' && pr.base?.repo?.full_name===repo &&
    pr.head?.ref==='dev' && pr.head?.repo?.full_name===repo &&
    sha(pr.base.sha) && sha(pr.head.sha);
}
// DCO is an author's legal attestation, not cryptographic authentication.
// Only a matching final trailer is accepted; arbitrary body text is insufficient.
export function hasDco(commit) {
  const author=commit?.commit?.author;
  if(typeof author?.name!=='string'||!author.name.trim()||typeof author.email!=='string'||!author.email.trim()) return false;
  const message=commit?.commit?.message;
  if(typeof message!=='string') return false;
  const paragraphs=message.trimEnd().split(/\r?\n\s*\r?\n/);
  if(paragraphs.length<2) return false;
  const block=paragraphs.at(-1);
  if(!block || !block.split(/\r?\n/).every(l=>/^[A-Za-z0-9-]+:\s+\S.*$/.test(l))) return false;
  return block.split(/\r?\n/).some(l=>{
    const m=/^Signed-off-by:\s+([^<>]+)\s+<([^<>\s]+)>\s*$/.exec(l);
    return !!m && m[1].trim()===author.name.trim() && m[2].toLowerCase()===author.email.toLowerCase();
  });
}
const successJob=(jobs,name)=>jobs.find(j=>j.name===name&&j.status==='completed'&&j.conclusion==='success');
const stepOK=(job,name)=>job?.steps?.some(s=>s.name===name&&s.conclusion==='success');
export function validCI(jobs,full) {
  const primary=successJob(jobs,'validate (ubuntu-latest, 24)');
  if (!primary || !(stepOK(primary,'Build and run Vitest')||stepOK(primary,'Build and run coverage (same test cases, once)')) ||
      !stepOK(primary,'Validate PR policy helpers') || !stepOK(primary,'Verify generated schemas and lockfile') || !stepOK(primary,'Dependency audit')) return false;
  return !full || ['ubuntu-latest','macos-latest','windows-latest'].every(os=>[24,26].every(n=>{
    const j=successJob(jobs,'validate ('+os+', '+n+')');
    return !!j && (stepOK(j,'Build and run Vitest')||stepOK(j,'Build and run coverage (same test cases, once)'));
  }));
}
export function validScan(jobs) {
  return !!successJob(jobs,'Analyze JavaScript and TypeScript');
}
export async function findEvidence(api,repo,workflow,headTree,filter,jobCheck) {
  const list=await api('/actions/workflows/'+workflow+'/runs?branch=dev&per_page=50');
  if(!Array.isArray(list.workflow_runs)) throw Error('Invalid workflow list');
  const target=fingerprint(headTree,filter);
  // Only upstream dev push/manual runs are evidence, never PR or fork runs.
  for(const r of list.workflow_runs) {
    if(r.conclusion!=='success'||r.status!=='completed'||r.head_branch!=='dev'||
      !['push','workflow_dispatch'].includes(r.event)||r.head_repository?.full_name!==repo||
      r.path!=='.github/workflows/'+workflow||!sha(r.head_sha)||!Number.isSafeInteger(r.id)) continue;
    const entries=await loadTree(api,r.head_sha);
    if(!same(fingerprint(entries,filter),target)) continue;
    const result=await api('/actions/runs/'+r.id+'/jobs?per_page=100&filter=latest');
    if(result.total_count>100 || !Array.isArray(result.jobs)) throw Error('Incomplete workflow jobs');
    if(jobCheck(result.jobs)) return r.id;
  }
  throw Error('No matching successful '+workflow+' run. Finish validation on dev; rerun only this gate.');
}
export async function loadTree(api,commit) {
  if(!sha(commit)) throw Error('Invalid commit SHA');
  const c=await api('/git/commits/'+commit);
  if(!sha(c.tree?.sha)) throw Error('Missing commit tree');
  return treeEntries(await api('/git/trees/'+c.tree.sha+'?recursive=1'));
}
export async function mainGate(api,pr,repo) {
  if(!allowedMainSource(pr,repo)) throw Error('Main accepts only the upstream dev branch');
  if(!Number.isSafeInteger(pr.number)||pr.number<1) throw Error('Invalid PR number');
  let current=await api('/pulls/'+pr.number);
  // GitHub computes mergeability asynchronously. Bound retries; never accept unknown.
  for(let attempt=0;current.mergeable===null&&attempt<4;attempt++){
    await new Promise(resolve=>setTimeout(resolve,1000));
    current=await api('/pulls/'+pr.number);
  }
  if(!allowedMainSource(current,repo)||current.head.sha!==pr.head.sha||current.base.sha!==pr.base.sha||current.state!=='open')
    throw Error('PR changed; rerun gate');
  if(current.mergeable!==true||!sha(current.merge_commit_sha)) throw Error('Merge tree not ready or conflict; rerun gate');
  const [base,head,merge]=await Promise.all([loadTree(api,pr.base.sha),loadTree(api,pr.head.sha),loadTree(api,current.merge_commit_sha)]);
  if(!same(fingerprint(head),fingerprint(merge))) throw Error('Merge result differs from dev; integrate main into dev and validate');
  const technical=x=>!plainDoc(x);
  const changed=!same(fingerprint(base,technical),fingerprint(head,technical));
  const evidence={ci:null,codeql:null};
  if(changed) evidence.ci=await findEvidence(api,repo,'ci.yml',head,technical,j=>validCI(j,needsMatrix(base,head)));
  if(!same(fingerprint(base,scanRelevant),fingerprint(head,scanRelevant)))
    evidence.codeql=await findEvidence(api,repo,'codeql.yml',head,scanRelevant,validScan);
  const end=await api('/pulls/'+pr.number);
  if(!allowedMainSource(end,repo)||end.head.sha!==pr.head.sha||end.base.sha!==pr.base.sha||end.state!=='open'||end.mergeable!==true||end.merge_commit_sha!==current.merge_commit_sha) throw Error('PR changed during gate');
  return evidence;
}
export async function dcoGate(api,pr) {
  if(pr.base?.ref!=='dev'||!Number.isSafeInteger(pr.number)||pr.number<1||!sha(pr.head?.sha)) throw Error('Invalid contribution PR');
  const current=await api('/pulls/'+pr.number);
  if(current.head.sha!==pr.head.sha||current.base.ref!=='dev'||current.state!=='open') throw Error('PR changed; rerun DCO');
  // GitHub PR commits endpoint has a 250-commit maximum. Split oversized PRs.
  if(!Number.isSafeInteger(current.commits)||current.commits<1||current.commits>250) throw Error('Invalid or oversized PR; split the contribution');
  let commits=[];
  for(let page=1;commits.length<current.commits&&page<=3;page++){
    const part=await api('/pulls/'+pr.number+'/commits?per_page=100&page='+page);
    if(!Array.isArray(part)||!part.length) throw Error('Incomplete commit list');
    commits.push(...part);
  }
  if(commits.length!==current.commits||new Set(commits.map(c=>c.sha)).size!==commits.length||commits.some(c=>!sha(c.sha))) throw Error('Incomplete commit list');
  const bad=commits.filter(c=>!hasDco(c)).map(c=>c.sha);
  if(bad.length) throw Error('Missing matching author DCO trailer on commit(s): '+bad.join(', '));
  const end=await api('/pulls/'+pr.number);
  if(end.head.sha!==pr.head.sha||end.base.ref!=='dev'||end.state!=='open') throw Error('PR changed during DCO check');
  return commits.length;
}
async function run() {
  const repo=process.env.GITHUB_REPOSITORY;
  if(repo!=='nexotiva/nexotarget'||!process.env.GITHUB_TOKEN||!process.env.GITHUB_EVENT_PATH) throw Error('Unexpected repository or missing trusted runtime inputs');
  const pr=JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,'utf8')).pull_request;
  if(!pr) throw Error('Missing PR event');
  const api=async path=>{
    if(typeof path!=='string'||!path.startsWith('/')||path.includes('..')||path.includes('\\')) throw Error('Invalid API path');
    const res=await fetch('https://api.github.com/repos/'+repo+path,{headers:{Authorization:'Bearer '+process.env.GITHUB_TOKEN,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},redirect:'error',signal:AbortSignal.timeout(15000)});
    if(!res.ok) throw Error('GitHub API request failed: '+res.status);
    return res.json();
  };
  const kind=process.argv[2];
  if(kind==='main') console.log('Integration evidence: '+JSON.stringify(await mainGate(api,pr,repo)));
  else if(kind==='dco') console.log('Verified DCO trailers: '+await dcoGate(api,pr));
  else throw Error('Unknown gate mode');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  run().catch(e=>{console.error('Gate failed: '+e.message);process.exitCode=1;});
