// Count the real page dependencies including Astro's inline modules. Report
// individually gzipped assets as estimates. Use profile-load for wire bytes.
import {readFile,readdir,stat} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {join} from 'node:path';
import {expectedRoutes} from '../tests/route-inventory.ts';
import {lab,save} from './preview-audit.mjs';

const files=await readdir('dist',{recursive:true,withFileTypes:true});
const sizes={};
for (const f of files.filter(f=>f.isFile())) {
  const ext=f.name.split('.').at(-1);
  const bytes=(await stat(join(f.parentPath,f.name))).size;
  sizes[ext]=(sizes[ext]||0)+bytes;
}
const rows=[];
const local = 'https://preview.invalid';
const size = data => ({
  raw:data.reduce((sum,row)=>sum+Buffer.byteLength(row),0),
  gzip:data.reduce((sum,row)=>sum+gzipSync(row).byteLength,0),
});
for (const path of [...expectedRoutes,'/404.html']) {
  const html=await readFile(join('dist',path,path.endsWith('/')?'index.html':''),'utf8');
  const css=[],js=[];
  const urls=new Set();
  function track(code,ref) {
    for (const [,url] of code.matchAll(/(?:import|from)\s*['"]([^'"]+\.js)['"]/g)) {
      urls.add(new URL(url,ref).pathname);
    }
  }
  for (const [tag] of html.matchAll(/<link\b[^>]+>/g)) {
    const href=tag.match(/href="([^"]+)"/)?.[1];
    if (href && /\.(css|js)$/.test(href)) urls.add(href);
  }
  let inline='';
  for (const [,attrs,body] of html.matchAll(/<script([^>]*)>(.*?)<\/script>/gs)) {
    if (attrs.includes('application/ld+json')) continue;
    const src=attrs.match(/src="([^"]+)"/)?.[1];
    if (src) urls.add(src);
    else { inline += body; track(body,local+path); }
  }
  if (inline) js.push(inline);
  for (const url of urls) {
    if (!url.startsWith('/_astro/')) throw Error('Unexpected dependency '+url);
    const code=await readFile(join('dist',url),'utf8');
    if (url.endsWith('.css')) css.push(code);
    else { js.push(code);track(code,local+url); }
  }
  rows.push({path,html:size([html]),inline:Buffer.byteLength(inline),js:size(js),css:size(css),urls:[...urls]});
}
console.log('Whole static export',sizes);
for (const key of ['html','js','css']) {
  const values=rows.map(row=>row[key].raw);
  console.log(key,'min/max B',Math.min(...values),Math.max(...values));
}
await save(lab+'/bundles.json',{sizes,rows});
