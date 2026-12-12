// Use a stalled image to test genuine interactions while the loader is visible.
import {chromium} from '@playwright/test';
import {writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';

const [address='http://127.0.0.1:4321/',filename='cook/audits/lens.json'] = process.argv.slice(2);
const base=new URL(address);
if(!['127.0.0.1','localhost','[::1]'].includes(base.hostname))throw Error('Loopback only');
const browser=await chromium.launch({channel:process.platform==='win32'&&!process.env.PRESTIGE_TEST_BROWSER?'chrome':undefined,executablePath:process.env.PRESTIGE_TEST_BROWSER});

const results=[],failures=[];
const afterPaint=process.argv.includes('--after-paint');
try {
  for (const [width,height] of [[320,568],[375,667],[390,844],[430,932],[768,1024],[1024,768],[1440,900],[844,390]]) {
    const mobile=width<=430||height<=390;
    const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block'});
    const page=await ctx.newPage();
    await page.addInitScript(()=>{
      window.actions=[];
      new PerformanceObserver(list=>{
        for (const e of list.getEntries()) if(e.interactionId)window.actions.push({
          name:e.name,ms:e.duration,start:e.startTime,delay:e.processingStart-e.startTime,
          processing:e.processingEnd-e.processingStart,
        });
      }).observe({type:'event',buffered:true,durationThreshold:16});
    });
    let unblock;
    const gate=new Promise(resolve=>{unblock=resolve});
    await page.route('**/optics/*.webp',async route=>{await gate;await route.abort().catch(()=>{})});
    await page.goto(base.href,{waitUntil:'domcontentloaded'});
    await page.evaluate(()=>document.fonts.ready);
    if(afterPaint)await page.waitForFunction(()=>performance.getEntriesByName('first-contentful-paint').length>0,undefined,{polling:20});
    const row=await page.evaluate(()=>{
      const box=s=>document.querySelector(s).getBoundingClientRect();
      const title=box('.wordmark'), skip=box('.skip-reveal'), first=box('[data-service]'), last=box('[data-service=safety]');
      const overlap=(a,b)=>Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top) && Math.min(a.right,b.right)>Math.max(a.left,b.left);
      return {width:innerWidth,height:innerHeight,stage:document.documentElement.dataset.exposing,skipHeight:skip.height,
        clear:!overlap(skip,title)&&!overlap(skip,first)&&!overlap(skip,box('header summary')),first:first.y,last:last.bottom};
    });
    if(!row.clear||row.skipHeight<44||row.stage!=='true') failures.push({reason:'skip',row});
    const press=async selector=>mobile?page.locator(selector).tap():page.locator(selector).click();
    try {
      await press('header summary');
      await page.locator('.mobile-menu[open]').waitFor({timeout:1300});
      await page.waitForTimeout(240);
      await page.keyboard.press('Escape');
      await page.locator('.mobile-menu:not([open])').waitFor();
      row.title=await page.locator('h1 span').evaluate(e=>getComputedStyle(e).opacity);
      const metrics=await page.evaluate(()=>({
        actions:window.actions,
        firstContentfulPaint:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
      }));
      Object.assign(row,metrics);
      if(row.title!=='1')failures.push({reason:'title',row});
      await press('[data-service=monitoring]');
      await page.waitForURL('**/monitoring/',{waitUntil:'domcontentloaded'});
    } finally { unblock(); }
    await page.waitForLoadState('load');
    row.labels=[];
    for(const scale of [100,200]){
      await page.evaluate(s=>document.documentElement.style.fontSize=s+'%',scale);
      await page.evaluate(()=>document.fonts.ready);
      await page.waitForTimeout(100);
      const labels=await page.evaluate(()=>{
        const outer=document.querySelector('.station-scene').getBoundingClientRect();
        const labels=[...document.querySelectorAll('.station-scene__place,.station-scene__context')];
        const rects=labels.map(el=>el.getBoundingClientRect());
        return labels.map((el,i)=>{
          const r=rects[i];
          return {name:el.textContent.trim(),size:getComputedStyle(el).fontSize,inside:r.left>=outer.left-1&&r.right<=outer.right+1&&r.top>=outer.top-1&&r.bottom<=outer.bottom+1&&el.scrollWidth-el.clientWidth<2,
            overlaps:rects.some((b,j)=>i!==j&&Math.min(r.bottom,b.bottom)>Math.max(r.top,b.top)&&Math.min(r.right,b.right)>Math.max(r.left,b.left))};
        });
      });
      row.labels.push({scale,labels});
      if(labels.some(l=>l.overlaps||!l.inside))failures.push({reason:'labels',width,height,scale,labels});
    }
    results.push(row);
    await ctx.close();
  }
} finally {await browser.close()}
await mkdir(dirname(resolve(filename)),{recursive:true});
await writeFile(resolve(filename),JSON.stringify({afterPaint,results,failures},null,2)+'\n');
console.log(results.length+' stalled-lens tests, '+failures.length+' failures');
if(failures.length) process.exitCode=1;
