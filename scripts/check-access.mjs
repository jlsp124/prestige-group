// Broader checks for built pages. No personal data or external requests.
import { chromium, webkit } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname,resolve } from 'node:path';
import { expectedRoutes } from '../tests/route-inventory.ts';

const [address='http://127.0.0.1:4321/',filename='cook/audits/access.json'] = process.argv.slice(2);
const base = new URL(address);
if(!['127.0.0.1','localhost','[::1]'].includes(base.hostname)) throw Error('Loopback only');
const routes = [...expectedRoutes,'/invalid-location/'];
const report = {url:base.href,engines:[],errors:[],checks:[],axe:[],touch:[]};
const out=resolve(filename);
await mkdir(dirname(out),{recursive:true});
const save=()=>writeFile(out,JSON.stringify(report,null,2)+'\n');
for(const engine of [chromium,webkit]) {
  const name=engine.name();
  const browser=await engine.launch({
    channel:name==='chromium'&&process.platform==='win32'&&!process.env.PRESTIGE_TEST_BROWSER?'chrome':undefined,
    executablePath:name==='chromium'?process.env.PRESTIGE_TEST_BROWSER:process.env.PRESTIGE_TEST_WEBKIT,
  });
  report.engines.push({name,version:browser.version()});
  try {
    const context=await browser.newContext({baseURL:base.origin,serviceWorkers:'block',reducedMotion:'reduce'});
    await context.route('**/*',r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
    const page=await context.newPage();
    page.on('pageerror',err=>report.errors.push({name,url:page.url(),error:err.message}));
    for(const width of [390,320]) {
      await page.setViewportSize({width,height:844});
      for(const path of routes) {
        await page.goto(path,{waitUntil:'load'});
        await page.evaluate(()=>document.fonts.ready);
        if(name==='chromium' && width===390){
          const {violations,incomplete}=await new AxeBuilder({page})
            .withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
          report.axe.push({path,violations:violations.map(v=>[v.id,v.nodes.map(n=>[n.target,n.failureSummary])]),manual:incomplete.map(i=>i.id)});
        }
        await page.addStyleTag({content:'html{font-size:200% !important}'});
        await page.evaluate(()=>document.fonts.ready);
        const result=await page.evaluate(()=>({
          spill:document.documentElement.scrollWidth-innerWidth,
          clipped:Array.from(document.querySelectorAll('h1,h2,h3,p,summary,a,button')).filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+3 && !e.matches('.skip') && !(e.matches('.utility-sr') && e.clientWidth<=1 && getComputedStyle(e).clipPath==='inset(50%)') && !e.closest('details:not([open])>nav')).map(e=>[e.tagName,e.textContent.trim().slice(0,32),e.scrollWidth-e.clientWidth])
        }));
        report.checks.push({name,width,path,...result});
      }
      await save();
      console.log(name,width,'done');
    }
    await context.close();
    for(const reducedMotion of ['reduce','no-preference']){
      const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,baseURL:base.origin,reducedMotion});
      const p=await mobile.newPage();
      await p.goto('/');
      const menu=p.locator('details.mobile-menu');
      const paths=await menu.locator('.menu-list a').evaluateAll(links=>links.map(a=>a.getAttribute('href')));
      for (const path of paths) {
        await p.goto('/');
        await menu.locator('summary').tap();
        await menu.locator('a[href="'+path+'"]').tap({timeout:4000});
        const ok=await p.waitForURL(new URL(path,base).href,{timeout:2500}).then(()=>true,()=>false);
        report.touch.push({name,reducedMotion,path,ok});
      }
      await mobile.close();
      await save();
    }
  } finally { await browser.close(); }
}
const failures=[...report.errors,...report.checks.filter(x=>x.spill>1||x.clipped.length),...report.axe.filter(x=>x.violations.length),...report.touch.filter(x=>!x.ok)];
console.log('Failures requiring inspection',failures.length);
if(failures.length)process.exitCode=1;
