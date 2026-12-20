// Check the real Astro preview, not just the Playwright fixture server.
import {strict as assert} from 'node:assert';
import {readFile} from 'node:fs/promises';
import {expectedRoutes} from '../tests/route-inventory.ts';
import {context,lab,launch,local,save} from './preview-audit.mjs';
const origin = local(process.argv[2]);
const results=[];
async function verify(path,html,code) {
  const r=await fetch(new URL(path,origin),{redirect:'manual'});
  assert.equal(r.status,code,path);
  assert.match(r.headers.get('content-type'),/text\/html/i);
  const source=await r.text();
  assert.equal(source===html,true,'Unexpected body on '+path);
  assert.match(source,/<meta name="robots" content="noindex, nofollow"/);
  assert.ok(source.includes('href="/support/"'));
  results.push({path,status:r.status});
}
for (const path of expectedRoutes) {
  const body=await readFile('dist'+path+'index.html','utf8');
  await verify(path,body,200);
  if (path!=='/') await verify(path.slice(0,-1),body,200);
}
const error=await readFile('dist/404.html','utf8');
for(const path of ['/missing','/missing/','/help','/answering/nowhere','/security/broken-link.html']) {
  await verify(path,error,404);
}
const browser=await launch();
try {
  const ctx=await context(browser,origin);
  const p=await ctx.newPage();
  const query='?service=answering&market=regina';
  for (const path of ['/quote','/quote/']) {
    await p.goto(path+query);
    await p.waitForSelector('#quote-service:enabled');
    assert.equal(new URL(p.url()).search,query);
    assert.equal(await p.locator('#quote-service :checked').inputValue(),'answering');
    assert.equal(await p.locator('.quote-call a.action:visible').getAttribute('href'),'tel:+13067817111');
    results.push({path:path+query,status:200});
  }
} finally {await browser.close();}
await save(lab+'/preview-routes.json',results);
console.log(results.length,'preview responses checked, with and without trailing slash, including 404s and query strings');
