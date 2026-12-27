import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
export function registerDxCases(test){
  test('Official SVG badges are static accessible factual marks, without executable or external references',async()=>{
    for(const [path,caption] of [['assets/badges/nexotarget-pre-alpha.svg','NexoTarget: Pre-alpha'],['assets/badges/uses-nexotarget.svg','Uses NexoTarget']]){
      const svg=await read(path);assert.match(svg,/^<svg /);assert.ok(svg.includes('<title id="title">'+caption+'</title>'));
      assert.doesNotMatch(svg,/<(?:script|foreignObject|image)\b|\bon[a-z]+\s*=|\b(?:href|src)\s*=|url\(https?:|\bProtected by\b/i);
    }
  });
  test('README links local stage badge and all MVP getting-started guides',async()=>{
    const readme=await read('README.md');
    for(const p of ['assets/badges/nexotarget-pre-alpha.svg','docs/getting-started/quickstart.md','docs/getting-started/cli.md',
      'docs/getting-started/github-action.md','docs/getting-started/claude-code.md','docs/getting-started/protected-run.md','docs/getting-started/badges.md']){
      assert.ok(readme.includes(p),p);await read(p);
    }
  });
}
