// Exercise release metadata against a reserved origin using files only.
// No domain is contacted. No customer data, authentication or external submissions.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { targetFor } from '../config/target.mjs';
import { expectedRoutes } from '../tests/route-inventory.ts';
import { legacyContacts } from '../src/components/utility/legacyContacts.ts';

const expected = [...expectedRoutes].sort();
const scratch = resolve('cook/checkpoints/local');
const release = join(scratch,'metadata-test');
const origin = 'https://prestige.example.invalid';
const preview = targetFor({}).site;
const read = file => readFile(file,'utf8');
const checks = { PRESTIGE_INDEXING:'production',PRESTIGE_SITE_URL:origin };
assert.equal(targetFor({PRESTIGE_SITE_URL:origin}).indexable,false);
assert.equal(targetFor(checks).site,origin);
assert.throws(()=>targetFor({PRESTIGE_INDEXING:'true'}));
for (const site of [undefined,'ftp://prestige.ca','http://prestige.ca','https://127.0.0.1',
                    'https://localhost','https://[::1]','https://group.local','https://one.example:4321',
                    'https://name@one.example','https://host.example/path','https://host.example?x=1','https://host.example/#other']){
  assert.throws(()=>targetFor({...checks,PRESTIGE_SITE_URL:site}),site);
}

await mkdir(scratch,{recursive:true});
const base = resolve('dist');
const before = await read(join(base,'index.html'));
assert.match(before,/noindex, nofollow/);
execFileSync(process.execPath, ['node_modules/astro/bin/astro.mjs','build','--outDir','./cook/checkpoints/local/metadata-test'],{
  env:{...process.env,...checks,ASTRO_TELEMETRY_DISABLED:'1'},stdio:['ignore','pipe','inherit'],
});
assert.equal(await read(join(base,'index.html')),before,'The fixture changed dist');

const browser = await chromium.launch({
  channel:process.platform==='win32'&&!process.env.PRESTIGE_TEST_BROWSER?'chrome':undefined,
  executablePath:process.env.PRESTIGE_TEST_BROWSER,
});
const page = await browser.newPage({javaScriptEnabled:false,reducedMotion:'reduce'});
await page.route('**/*',route=>route.abort());
const reports=[];
const words = x=>x.toLowerCase().match(/[\p{Letter}\d]+/gu) ?? [];
const clean = s=>s.replace(/\s+/g,' ').trim();
const normalize = s=>clean(s).replace(/[\s-]/g,'').toLowerCase();

async function inspectPage(html){
  await page.setContent(html,{waitUntil:'domcontentloaded'});
  return page.evaluate(()=>{
    const canonical = Array.from(document.querySelectorAll('link[rel="canonical"]'),l=>l.getAttribute('href'));
    const meta=Object.fromEntries(Array.from(document.querySelectorAll('meta[content]'),m=>[m.name||m.getAttribute('property'),m.content]));
    const json=Array.from(document.querySelectorAll('script[type="application/ld+json"]'),el=>JSON.parse(el.textContent));
    const main=document.querySelector('main');
    const copy=main.innerText;
    const services=Array.from(main.querySelectorAll('.service-list a'), link=>[
      link.getAttribute('href'), link.querySelector('strong')?.innerText.trim()
    ]);
    const brand=document.querySelector('.masthead .brand')?.innerText.trim();
    const links=Array.from(document.querySelectorAll('a[href]'),a=>a.getAttribute('href'));
    const labels=Array.from(document.querySelectorAll('h1'),h=>h.textContent.trim().replace(/\s+/g,' '));
    // Include user-openable answers in the comparison, leave the default text separately inspectable.
    for(const d of main.querySelectorAll('details'))d.open=true;
    const expanded=main.innerText;
    for(const el of document.body.querySelectorAll('script,template,svg,style'))el.remove();
    return {canonical,meta,json,links,brand,services,copy,expanded,labels,body:document.body.textContent,title:document.title};
  });
}

async function inspectBuild(root,site,visible){
  const robots=await read(join(root,'robots.txt'));
  const xml=await read(join(root,'sitemap.xml'));
  if (visible) {
    assert.match(robots,/User-agent: \*\s+Allow: \/\s/);
    assert.match(robots,/User-agent: GPTBot\s+Disallow: \/\s/);
    assert.ok(robots.includes('Sitemap: '+site+'/sitemap.xml'));
  } else assert.equal(robots.trim(),'User-agent: *\nDisallow: /');
  const urls=await page.evaluate(s=>{
    const doc=new DOMParser().parseFromString(s,'application/xml');
    if(doc.querySelector('parsererror'))throw Error('invalid sitemap');
    return Array.from(doc.querySelectorAll('url > loc'),n=>n.textContent);
  },xml);
  assert.deepEqual(urls,expected.map(route=>site+route));
  const titles=new Set(), descriptions=new Set(), connected=new Set(), cards=new Set();
  let services=0,trails=0;
  for (const path of [...expected,'/404.html']) {
    const missing = path==='/404.html';
    const filename=missing?'404.html':path.slice(1)+'index.html';
    const html=await read(join(root,filename));
    const {canonical,meta,json,links,brand,services:serviceLinks,copy,expanded,labels,body,title}=await inspectPage(html);
    assert.equal(labels.length,1,path);
    assert.ok(clean(copy).includes(labels[0]),'H1 missing in plain copy at '+path);
    assert.equal(titles.has(title),false,'Duplicate title at '+path);
    assert.equal(descriptions.has(meta.description),false,'Duplicate description at '+path);
    titles.add(title);descriptions.add(meta.description);
    assert.ok(meta.description?.length>35);
    assert.equal(meta['og:title'],title);
    assert.equal(meta['og:description'],meta.description);
    assert.equal(meta['og:locale'],'en_CA');
    assert.equal(meta['og:site_name'],'Prestige Group');
    assert.equal(meta['twitter:card'],'summary_large_image');
    assert.equal(meta['twitter:image'],meta['og:image']);
    assert.equal(meta['twitter:image:alt'],meta['og:image:alt']);
    assert.ok(meta['og:image:alt'].includes('Prestige Group'));
    assert.equal(new URL(meta['og:image']).origin,site);
    const picture = new URL(meta['og:image']).pathname;
    if(!cards.has(picture)){
      const file=join(root,picture);
      const {width,height,format}=await sharp(file).metadata();
      assert.deepEqual([width,height,format],[1200,630,'jpeg']);
      assert.ok((await stat(file)).size<150*1024);
      cards.add(picture);
    }
    const indexed=visible&&!missing;
    assert.deepEqual(canonical,indexed?[site+path]:[],path);
    assert.equal(meta.robots,indexed?'index, follow, max-image-preview:large':'noindex, nofollow',path);
    assert.equal(meta['og:url'],missing?undefined:site+path,path);
    assert.equal(json.length,missing?0:1,path);
    if(missing)continue;
    for(const href of links)if(href.startsWith('/')){
      const url=new URL(href,site);
      assert.ok(expected.includes(url.pathname),path+' → '+href);
      if(url.pathname!==path)connected.add(url.pathname);
    }
    assert.equal(json[0]['@context'],'https://schema.org');
    const graph=json[0]['@graph'];
    const node=graph.find(n=>n['@id']===site+path+'#webpage');
    assert.equal(node.name,title);assert.equal(node.url,site+path);
    assert.equal(node.description,meta.description);
    assert.doesNotMatch(JSON.stringify(json),/LocalBusiness|ratingValue|areaServed|parentOrganization|streetAddress|aggregateRating|foundingDate|openingHours|ServiceChannel/);
    if(visible)assert.doesNotMatch(JSON.stringify(json),/localhost|127\.0\.0\.1/);
    if(path==='/'){
      const org=graph.find(n=>n['@type']==='Organization');
      assert.equal(org.name,'Prestige Group');assert.equal(brand,org.name);
      assert.equal(org.logo,undefined);
      assert.match(html,/href="\/wordmark\.svg"/);
      assert.equal(graph.find(n=>n['@type']==='WebSite').publisher['@id'],org['@id']);
      assert.deepEqual(serviceLinks, [
        ['/security/', 'Security systems'],
        ['/monitoring/', 'Alarm and video monitoring'],
        ['/answering/', 'Telephone answering'],
        ['/worker-safety/', 'Workforce safety'],
      ]);
      for (const [,label] of serviceLinks) assert.ok(clean(copy).includes(label),label);
    }
    const service=graph.find(n=>n['@type']==='Service');
    if(service){
      services++;
      assert.equal(node.mainEntity['@id'],service['@id']);
      assert.equal(normalize(service.name),normalize(labels[0]));
      assert.ok(service.provider.length);
      assert.ok(!path.startsWith('/answering/locations/'));
    }
    for(const org of service?.provider??node.mentions??[]){
      const team=legacyContacts.find(c=>org['@id']===site+'/our-companies/#'+c.id);
      assert.equal(team?.name,org.name);assert.equal(team.telephone,org.telephone);
      assert.equal(team.location,org.location.name);
      assert.ok(body.includes(org.name)&&body.includes(org.location.name),path+' '+org.name);
      assert.ok(links.includes('tel:'+org.telephone));
    }
    const crumbs=graph.find(n=>n['@type']==='BreadcrumbList');
    if(crumbs){
      trails++;
      const list=crumbs.itemListElement;
      assert.ok(list.length>=2);
      for(const [i,entry] of list.entries()){
        assert.equal(entry.position,i+1);
        assert.ok(urls.includes(entry.item));
        assert.ok(normalize(body).includes(normalize(entry.name)),path+' '+entry.name);
      }
      assert.equal(list.at(-1).item,site+path);
    }
    if(!visible) reports.push({path,title,description:meta.description,heading:labels[0],picture,
      text:copy.trim().replace(/ *\n+/g,'\n'),expanded:expanded.trim().replace(/ *\n+/g,'\n')});
    else assert.equal(copy.trim().replace(/ *\n+/g,'\n'),reports.find(r=>r.path===path).text,'Preview and fixture copy differ at '+path);
  }
  assert.deepEqual([...connected].sort(),expected);
  assert.deepEqual([services,trails,cards.size],[12,21,7]);
  console.log((visible?'Isolated fixture':'Private preview')+' passed. '+urls.length+' routes, '+services+' service graphs, '+trails+' trails, '+cards.size+' cards and the 404 page.');
}

try {
  await inspectBuild(base,preview,false);
  await inspectBuild(release,origin,true);
} finally { await browser.close(); }

const excerpts=reports.map(({path,title,expanded})=>[path+' · '+title,expanded].join('\n')).join('\n\n');
await writeFile(join(scratch,'copy-review.txt'),excerpts+'\n');
function phrases(s) {
  const parts=words(s);
  return new Set(parts.slice(4).map((_,i)=>parts.slice(i,i+5).join(' ')));
}
const pairs=[];
for(const [idx,a] of reports.entries())for(const b of reports.slice(idx+1)){
  const x=phrases(a.expanded), y=phrases(b.expanded);
  const n=[...x].filter(p=>y.has(p)).length;
  pairs.push({pages:[a.path,b.path],overlap:n/(x.size+y.size-n)});
}
const order=pairs.sort((a,b)=>b.overlap-a.overlap);
const cities=order.filter(p=>p.pages.every(page=>page.startsWith('/answering/locations/')&&page!=='/answering/locations/'));
console.log('Most shared five-word phrases',JSON.stringify(order[0]));
console.log('Closest city pair',JSON.stringify(cities[0]));
assert.ok(order[0].overlap<1);
await writeFile(join(scratch,'search-review.json'),JSON.stringify({
  reports,highest:order.slice(0,10),cities:cities.slice(0,10)
},null,2)+'\n');
