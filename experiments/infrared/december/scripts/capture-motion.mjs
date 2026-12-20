import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';

const [site = 'http://127.0.0.1:4321/', folder = 'cook/stills/motion'] = process.argv.slice(2);
const origin = new URL(site);
if (!['127.0.0.1', 'localhost', '[::1]'].includes(origin.hostname)) {
  throw new Error('Use the local Prestige preview URL.');
}

const destination = resolve(folder);
await mkdir(destination, { recursive: true });
const browser = await chromium.launch({
  channel: process.platform === 'win32' && !process.env.PRESTIGE_TEST_BROWSER ? 'chrome' : undefined,
  executablePath: process.env.PRESTIGE_TEST_BROWSER,
});

const observations = [];
try {
  for (const [width,height] of [[1440,900],[390,844]]) {
    const context=await browser.newContext({viewport:{width,height},isMobile:width<600,hasTouch:width<600});
    const page=await context.newPage();
    const cdp=await context.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:120,downloadThroughput:360000,uploadThroughput:140000});
    await page.goto(origin.href,{waitUntil:'commit'});
    const shot=async label=>{
      const state=await page.evaluate(()=>({
        elapsed:Math.round(performance.now()),phase:document.documentElement.dataset.exposing||'complete',
        lit:document.querySelectorAll('.emitter-layer i.on').length,webgl:!!document.querySelector('[data-optics][data-rendered]'),
        shine:document.querySelector('.glass-stage')?.style.getPropertyValue('--shine')||'',
        scene:document.querySelector('[data-station-scene]')?.dataset.stationScene,
      }));
      observations.push({width,label,...state});
      await page.screenshot({path:resolve(destination,width+'-'+label+'.jpg'),quality:94});
    };
    await page.waitForSelector('body.home');
    for (const when of [460,810,1130,1430,1720,2010,2350,2920,3550]) {
      await page.evaluate(t=>new Promise(go=>setTimeout(go,Math.max(0,t-performance.now()))),when);
      await shot('frame'+when);
    }
    await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
    await page.goto(new URL('/monitoring/',origin).href);
    const top=await page.locator('[data-station-map]').evaluate(el=>el.getBoundingClientRect().top);
    await page.waitForTimeout(850);
    for(const fraction of [.8,.64,.51,.39,.21]) {
      await page.evaluate(y=>window.scrollTo(0,y),Math.max(0,top-fraction*height));
      await page.waitForTimeout(240);
      await shot('signal'+Math.round(fraction*100));
    }
    await context.close();
  }
} finally {
  await browser.close();
}
await writeFile(resolve(destination,'motion.json'),JSON.stringify(observations,null,2)+'\n');
