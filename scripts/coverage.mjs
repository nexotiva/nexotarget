// Local native line/branch/function coverage. No external upload or new dependency.
// Require every tracked package source plus the explicitly measured operational files.
import {execFileSync,spawnSync} from 'node:child_process';
import {mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {coverageArguments,operationalSources,trackedSources,parseCoverage,buildSourceReport} from './coverage-report.mjs';

mkdirSync('coverage',{recursive:true});
const raw='coverage/native.lcov',out='coverage/lcov.info';
for(const file of [raw,out])rmSync(file,{force:true});
const child=spawnSync(process.execPath,coverageArguments(raw),{stdio:'inherit',shell:false,timeout:300000});
if(child.error)throw child.error;
if(child.status!==0)process.exit(child.status??1);
const expected=trackedSources(execFileSync('git',['ls-files','-z','--',':(glob)packages/*/src/**/*.ts',...operationalSources],{encoding:'utf8',timeout:10000}).split('\0'));
const parsed=parseCoverage(readFileSync(raw,'utf8'),expected,process.cwd(),file=>readFileSync(file,'utf8'));
const {text,evidence}=buildSourceReport(parsed,expected,out);
writeFileSync(out,text);
console.log('NEXOTARGET_SOURCE_COVERAGE '+JSON.stringify(evidence));
console.log('Native line/branch/function coverage: tracked package sources and three operational files; not statement or whole-repository coverage.');
