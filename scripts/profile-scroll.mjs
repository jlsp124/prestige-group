import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';

const [address='http://127.0.0.1:4321/',folder='cook/checkpoints/local/scroll'] = process.argv.slice(2);
const base=new URL(address);
if (!['127.0.0.1','localhost','[::1]'].includes(base.hostname)) throw Error('Loopback only');
const browser=await chromium.launch({channel:process.platform==='win32'&&!process.env.PRESTIGE_TEST_BROWSER?'chrome':undefined,executablePath:process.env.PRESTIGE_TEST_BROWSER});
const out=resolve(folder);
await mkdir(out,{recursive:true});
const result=[];
try {
  for(const rate of [1,4]) {
    const ctx=await browser.newContext({reducedMotion:'no-preference',isMobile:true,hasTouch:true,deviceScaleFactor:2,viewport:{width:390,height:844}});
    const page=await ctx.newPage();
    const cdp=await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate',{rate});
    await page.addInitScript(()=>{
      window.samples=[];
      window.slowFrames=[];
      const observer=new PerformanceObserver(ls=>{
        for(const e of ls.getEntries()){
          window.slowFrames.push({start:e.startTime,duration:e.duration,render:e.renderStart,layout:e.styleAndLayoutStart,blocking:e.blockingDuration,scripts:e.scripts.map(s=>[s.invoker,s.sourceFunctionName,s.duration])});
        }
      });
      observer.observe({type:'long-animation-frame',buffered:true});
    });
    await page.goto(new URL('/monitoring/',base).href,{waitUntil:'load'});
    await page.waitForTimeout(1200);
    for(let run=0;run<3;run++){
      await page.evaluate(()=>scrollTo(0,0));
      await page.waitForTimeout(400);
      const t0=await page.evaluate(()=>{window.samples=[];window.slowFrames=[];window.running=true;function sample(t){window.samples.push([t,scrollY]);if(window.running)requestAnimationFrame(sample)}requestAnimationFrame(sample);return performance.now()});
      const touch=async(type,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:187,y}]:[]});
      for(let k=0;k<3;k++){
        await touch('touchStart',702);
        for(let i=1;i<=31;i++){
          await touch('touchMove',702-18*i);
          await page.waitForTimeout(16);
        }
        await page.waitForTimeout(115);
        await touch('touchEnd');
      }
      await page.waitForTimeout(120);
      const row=await page.evaluate((t0)=>{
        window.running=false;
        const ms=window.samples.slice(1).map(([t],i)=>t-window.samples[i][0]).sort((a,b)=>a-b);
        return {t0,scroll:scrollY,scene:document.querySelector('[data-station-story]').dataset.stationActive,live:document.querySelector('[data-station-map]').hasAttribute('data-station-live'),count:ms.length,p50:ms[Math.floor(ms.length*.5)],p95:ms[Math.floor(ms.length*.95)],max:ms.at(-1),slowFrames:window.slowFrames,frames:window.samples};
      },t0);
      const {frames,slowFrames,...summary}=row;
      console.log(JSON.stringify({rate,run,...summary,slow:slowFrames.length}));
      result.push({rate,run,...row});
    }
    await ctx.close();
  }
}finally{await browser.close()}
await writeFile(resolve(out,'timing.json'),JSON.stringify(result,null,2)+'\n');
