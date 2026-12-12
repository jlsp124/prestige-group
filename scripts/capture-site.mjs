// Capture the built private website. No published reference images or remote calls.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {chromium} from '@playwright/test';

const [address='http://127.0.0.1:4321/',folder='cook/stills/infrared'] = process.argv.slice(2);
const base = new URL(address);
if (!['127.0.0.1','localhost','[::1]'].includes(base.hostname)) throw Error('Loopback only');
const out=resolve(folder);
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:process.platform==='win32' && !process.env.PRESTIGE_TEST_BROWSER ? 'chrome':undefined,executablePath:process.env.PRESTIGE_TEST_BROWSER});
const report = {url:base.href,status:'pass',critical:[],major:[],viewport:[]};
const names = {home:'/',security:'/security/',monitoring:'/monitoring/',answering:'/answering/',safety:'/worker-safety/',support:'/support/',quote:'/quote/',contact:'/contact/',companies:'/our-companies/',directory:'/answering/locations/',market:'/answering/locations/vernon/',detail:'/security/video-surveillance/',missing:'/not-on-site/'};
try {
  for(const [width,height] of [[1440,900],[390,844],[768,1024],[320,730]]) {
    const context=await browser.newContext({viewport:{width,height},hasTouch:width<600,isMobile:width<600});
    const page=await context.newPage();
    await context.route('**/*',r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
    page.on('pageerror',err=>report.critical.push(err.message));
    page.on('response',r=>{if(r.status()>=400&&new URL(r.url()).pathname!==names.missing)report.major.push(r.url()+' '+r.status())});
    const shot=async (name,fullPage=false)=>page.screenshot({path:resolve(out,width+'-'+name+'.jpg'),quality:92,fullPage});
    for(const [id,path] of Object.entries(names)) {
      if([768,320].includes(width)&&id!=='home') continue;
      const r=await page.goto(new URL(path,base).href,{waitUntil:'load'});
      await page.evaluate(async()=>{await document.fonts.ready; await Promise.all(Array.from(document.images,i=>{i.loading='eager';return i.decode().catch(()=>{});}));});
      await page.waitForTimeout(id==='home'?940:100);
      await page.evaluate(()=>document.getAnimations().forEach(a=>{if(a.timeline===document.timeline)a.finish()}));
      const state=await page.evaluate(()=>({h1:document.querySelector('h1')?.innerText,overflow:document.documentElement.scrollWidth-innerWidth,missing:Array.from(document.images).filter(i=>!i.naturalWidth).map(i=>i.currentSrc)}));
      report.viewport.push({width,id,status:r.status(),...state});
      if(state.overflow || !state.h1 || state.missing.length || r.status()!==(id==='missing'?404:200)) report.major.push(width+' '+path);
      await shot(id);
      if(width>320)await shot(id+'-page',true);
      if(id==='home') {
        if(width===390){
          await page.locator('summary[aria-label="Menu"]').tap();
          await page.waitForTimeout(250); await shot('menu'); await page.keyboard.press('Escape');
        }
        if(width===1440||width===390)for(const percent of [22,45,61,77,100,120]){
          await page.evaluate(v=>scrollTo(0,innerHeight*v/100),percent);
          await page.waitForTimeout(90);
          await shot('lens-'+percent);
        }
        await page.locator('#services').evaluate(el=>el.scrollIntoView());
        await page.waitForTimeout(100); await shot('services');
      }
      if(id==='quote'){
        await page.locator('button[type=submit]').click(); await shot('quote-errors');
      }
    }
    console.log(width,'complete'); await context.close();
  }
} finally { await browser.close() }
if(report.critical.length||report.major.length) report.status='fail';
await writeFile(resolve(out,'qa.json'),JSON.stringify(report,null,2)+'\n');
console.log(report.status,report.critical,report.major);
