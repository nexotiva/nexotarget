import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,writeFileSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';

const VERSION='0.1.0-alpha.1';
const PACKAGES=['schemas','core','sdk','cli'];
const root=resolve(new URL('..',import.meta.url).pathname);
const output=join(root,'release-artifacts');
const packageDir=name=>join(root,'packages',name);
const packageFile=name=>join(packageDir(name),'package.json');
const sha256=file=>createHash('sha256').update(readFileSync(file)).digest('hex');
const run=(file,args,options={})=>execFileSync(file,args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe'],...options});

rmSync(output,{recursive:true,force:true});
mkdirSync(output,{recursive:true});
run('pnpm',['build']);

const tarballs=[];
for(const name of PACKAGES){
  const manifest=JSON.parse(readFileSync(packageFile(name),'utf8'));
  if(manifest.version!==VERSION||manifest.private===true||manifest.publishConfig?.access!=='public')
    throw Error(`Invalid public release manifest: ${name}`);
  const response=JSON.parse(run('pnpm',['pack','--pack-destination',output,'--json'],{cwd:packageDir(name)}));
  const tarball=response.filename;
  const entries=run('tar',['-tzf',tarball]).trim().split(/\r?\n/).filter(Boolean);
  const forbidden=/\.tsbuildinfo$|(^|\/)(node_modules|coverage|\.git|\.env)|(?:token|secret|credential)/i;
  if(entries.some(entry=>forbidden.test(entry)))throw Error(`Forbidden release content in ${name}`);
  for(const required of ['package/package.json','package/README.md','package/LICENSE','package/NOTICE'])
    if(!entries.includes(required))throw Error(`Missing ${required} in ${name}`);
  tarballs.push(tarball);
}

const install=mkdtempSync(join(tmpdir(),'nexotarget-alpha-install-'));
try{
  run('npm',['init','-y'],{cwd:install});
  run('npm',['install','--ignore-scripts',...tarballs],{cwd:install});
  const cli=join(install,'node_modules','.bin','nexotarget');
  for(const args of [['--help'],['--version'],['doctor'],['demo']]){
    const result=spawnSync(cli,args,{cwd:install,encoding:'utf8',shell:false});
    if(result.status!==0)throw Error(`Installed CLI failed: ${args.join(' ')}`);
  }
  const refused=spawnSync(cli,['run','--execute','--format','json'],{cwd:install,encoding:'utf8',shell:false,input:''});
  if(refused.status!==2||!refused.stdout.includes('NOT_SUBMITTED')||!refused.stdout.includes('operationExecuted'))
    throw Error('Protected run did not fail closed in the clean install');
  const sbom=run('npm',['sbom','--sbom-format','cyclonedx','--package-lock-only'],{cwd:install});
  writeFileSync(join(output,'sbom.cdx.json'),sbom);
}finally{rmSync(install,{recursive:true,force:true});}

const sums=tarballs.map(file=>`${sha256(file)}  ${file.slice(output.length+1)}`);
writeFileSync(join(output,'SHA256SUMS'),sums.join('\n')+'\n');
console.log(`Prepared ${tarballs.length} public ${VERSION} tarballs, clean-install smoke, CycloneDX SBOM and SHA256SUMS.`);
