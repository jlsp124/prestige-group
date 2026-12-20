import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';

const [address='http://127.0.0.1:4321/',folder='cook/audits/entrance'] = process.argv.slice(2);
const base=new URL(address);
if (!['127.0.0.1','localhost','[::1]'].includes(base.hostname)) throw Error('Loopback only');
const browser=await chromium.launch({channel:process.platform==='win32'&&!process.env.PRESTIGE_TEST_BROWSER?'chrome':undefined,executablePath:process.env.PRESTIGE_TEST_BROWSER});
const out=resolve(folder);
await mkdir(out,{recursive:true});
const results=[];
try {
  for(const phase of ['loading','illuminate','reduced']) {
    const ctx=await browser.newContext({isMobile:true,hasTouch:true,deviceScaleFactor:2,
      reducedMotion:phase==='reduced'?'reduce':'no-preference',viewport:{width:390,height:844}});
    const page=await ctx.newPage(),cdp=await ctx.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
    await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
    await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:100000});
    await page.goto(base.href,{waitUntil:'domcontentloaded'});
    if(phase==='illuminate')await page.waitForSelector('html[data-exposing=illuminate]',{timeout:6000});
    const state=await page.evaluate(()=>{
      window.samples=[];
      window.logging=true;
      requestAnimationFrame(function sample(t){
        window.samples.push({t,y:scrollY,phase:document.documentElement.dataset.exposing||'settled'});
        if(window.logging)requestAnimationFrame(sample);
      });
      return {start:performance.now(),actual:document.documentElement.dataset.exposing||'settled',complete:document.querySelector('[data-camera-image]').complete};
    });
    const touch=async(type,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:201,y}]:[]});
    await touch('touchStart',427);
    for(let i=1;i<=16;i++) {
      await touch('touchMove',427-15*i);
      await page.waitForTimeout(16);
    }
    await touch('touchEnd');
    await page.waitForTimeout(300);
    const report=await page.evaluate(()=>{
      window.logging=false;
      const frames=window.samples;
      const intervals=frames.slice(1).map((r,i)=>r.t-frames[i].t).sort((a,b)=>a-b);
      return {max:intervals.at(-1),p95:intervals[Math.floor(.95*intervals.length)],scrolled:frames.at(-1).y,
        final:frames.at(-1).phase,count:frames.length,frames};
    });
    const {frames,...compact}=report;
    console.log(phase,JSON.stringify({...state,...compact}));
    results.push({phase,...state,...report});
    if(!report.scrolled||report.final!=='settled')process.exitCode=1;
    await ctx.close();
  }
} finally {await browser.close()}
await writeFile(resolve(out,'entrance.json'),JSON.stringify(results,null,2)+'\n');
