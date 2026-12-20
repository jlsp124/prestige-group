// Matched, reproducible full pages for successive private reviews. Run only
// against the built preview. All raw files stay out of the deployment.
import {resolve} from 'node:path';
import {mkdir} from 'node:fs/promises';
import sharp from 'sharp';
import {context,lab,launch,local,missing,routes,save,visit} from './preview-audit.mjs';

const [edition='draft',address] = process.argv.slice(2);
if (!/^[a-z0-9-]+$/.test(edition)) throw Error('Give this review a simple local name.');
const base = local(address);
const root = resolve(lab,'review',edition);
await mkdir(root,{recursive:true});
const result = {edition, pages:[],errors:[]};
const browser = await launch();
result.engine = browser.version();
const slug = path=>path===missing ? 'missing' : path.replace(/^\/|\/$/g,'').replaceAll('/','-')||'home';
const order = ['/','/security/','/monitoring/','/answering/','/worker-safety/','/support/','/contact/','/quote/','/our-companies/'];
const sequence = [...order,...routes.filter(p=>!order.includes(p))];
if (new Set(sequence).size!==routes.length || sequence.length!==routes.length) throw Error('Review inventory');
const subset = process.env.REVIEW_PATHS?.split(',');
const geometry = () => {
  const rect = e => {
    const r = e.getBoundingClientRect();
    return [r.x,r.y,r.width,r.height].map(x=>Math.round(x));
  };
  const sections = Array.from(document.querySelectorAll('header.masthead,main > *,main > article > section,body > footer')).filter(el=>el.offsetHeight).map(el=>({
    id:el.id||el.classList[0]||el.tagName,title:el.querySelector('h1,h2')?.innerText||'',rect:rect(el),
  }));
  const headings = Array.from(document.querySelectorAll('main h1,main h2,main h3')).filter(e=>e.offsetHeight>2).map(el=>({
    level:el.tagName,text:el.innerText,rect:rect(el),size:parseFloat(getComputedStyle(el).fontSize),
  }));
  return {title:document.title,overflow:document.documentElement.scrollWidth-innerWidth,sections,headings,scroll:scrollY};
};
try {
  for (const [width,height] of [[1440,900],[390,844]]) {
    const phone=width===390;
    const ctx = await context(browser,base,{viewport:{width,height},deviceScaleFactor:2,hasTouch:phone,isMobile:phone});
    const page = await ctx.newPage();
    page.on('pageerror',e=>result.errors.push([width,page.url(),e.message]));
    page.on('response',r=>{
      if(r.status()>=400 && new URL(r.url()).pathname!==missing) result.errors.push([width,r.url(),r.status()]);
    });
    for (const path of sequence) {
      if(subset && !subset.includes(path)) continue;
      await visit(page,path);
      await page.evaluate(async()=>{
        await Promise.all(Array.from(document.images,i=>{i.loading='eager';return i.decode();}));
        await document.fonts.ready;
        await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
      });
      const id = slug(path);
      const info = await page.evaluate(geometry);
      if(info.overflow>1 || info.scroll!==0 || !info.headings.length) result.errors.push([id,width,'layout']);
      const frame = await page.screenshot({fullPage:true,animations:'disabled'});
      const name = width+'-'+id;
      const print = sharp(frame).resize(width);
      const meta=await print.clone().webp({quality:92,effort:3,smartSubsample:true}).toFile(resolve(root,name+'-full.webp'));
      await sharp(frame).extract({top:0,left:0,width:width*2,height:height*2}).resize(width).webp({quality:94,effort:3,smartSubsample:true}).toFile(resolve(root,name+'.webp'));
      result.pages.push({id,path,width,height,full:meta.height,...info});
      console.log(name,meta.height);
      await save(resolve(root,'pages.json'),result);
    }
    await ctx.close();
  }
} finally { await browser.close(); }
if(result.errors.length) throw Error(JSON.stringify(result.errors));
console.log(result.pages.length,'views captured');
