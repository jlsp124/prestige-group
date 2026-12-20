// Short visual study in a warmed browser, separate from the cold-load tours.
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const [url='http://127.0.0.1:4321/',out='cook/recordings/opening']=process.argv.slice(2);
const home=new URL(url);
if (!['127.0.0.1','localhost','[::1]'].includes(home.hostname)) throw Error('Loopback only');
const dir=resolve(out),viewport={width:1440,height:900};
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({
  channel:process.platform==='win32'&&!process.env.PRESTIGE_TEST_BROWSER?'chrome':undefined,
  executablePath:process.env.PRESTIGE_TEST_BROWSER,
});
try {
  // Initialise the browser graphics stack. A second context has fresh cookies,
  // HTTP cache and sessionStorage. Do not change the application's clock.
  const first=await browser.newPage({viewport});
  await first.goto(home.href);
  await first.waitForSelector('html:not([data-exposing])');
  for(const key of ['security','answering','safety','monitoring']) {
    await first.locator('[data-service='+key+']').hover();
    await first.waitForTimeout(360);
  }
  await first.mouse.move(1100,330);
  const context=await browser.newContext({viewport,recordVideo:{dir,size:viewport}});
  const page=await context.newPage();
  await first.close();
  const video=page.video(),timeline=[];
  await page.goto(home.href,{waitUntil:'domcontentloaded'});
  const mark=async name=>timeline.push(await page.evaluate(n=>({
    name:n,elapsed:Math.round(performance.now()),webGL:!!document.querySelector('[data-rendered]'),
  }),name));
  await mark('Home');
  await page.waitForSelector('html:not([data-exposing])');
  await mark('Title');
  await page.waitForTimeout(600);
  await page.mouse.move(1040,300,{steps:24});
  await page.mouse.move(582,346,{steps:26});
  await page.locator('.wordmark').hover();
  await page.waitForTimeout(800);
  for(const key of ['security','monitoring','answering','safety']){
    await page.locator('[data-service='+key+']').hover();
    await page.locator('.lens-preview.open').waitFor({timeout:4000});
    await mark(key);
    await page.waitForTimeout(key==='security'?1800:1090);
  }
  await page.mouse.move(1190,252,{steps:20});
  await page.waitForTimeout(920);
  await context.close();
  await video.saveAs(resolve(dir,'opening.webm'));
  await video.delete();
  await writeFile(resolve(dir,'opening.json'),JSON.stringify(timeline,null,2)+'\n');
  console.log(timeline);
} finally {await browser.close()}
