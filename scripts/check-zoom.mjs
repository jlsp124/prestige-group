// Real tab zoom, not a CSS transform or a change in pageScaleFactor.
// Isolated Playwright Chromium runs a temporary MV3 test extension, without
// host permissions or access to the user's browser profile.
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { lab, local, routes, save, visit } from './preview-audit.mjs';

const base = local(process.argv[2]);
const out = resolve(lab,'zoom');
const extension = resolve(out,'extension');
await mkdir(extension,{recursive:true});
await save(resolve(extension,'manifest.json'),{
  manifest_version:3, name:'Loopback zoom test', version:'1.0',
  background:{service_worker:'worker.js'},
});
await writeFile(resolve(extension,'worker.js'),'chrome.runtime.onInstalled.addListener(() => {});');
const ctx = await chromium.launchPersistentContext('',{
  channel:'chromium',headless:true,viewport:null,
  args:['--window-size=1280,960','--disable-extensions-except='+extension,'--load-extension='+extension],
  reducedMotion:'reduce',baseURL:base,
});
const checks = [], errors = [];
try {
  const worker = ctx.serviceWorkers()[0] ?? await ctx.waitForEvent('serviceworker',{timeout:12000});
  const page = ctx.pages()[0] ?? await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  async function screenshot(name) {
    const {data} = await cdp.send('Page.captureScreenshot');
    await writeFile(resolve(out,name+'.png'),Buffer.from(data,'base64'));
  }
  await page.route('**/*',r => new URL(r.request().url()).origin === base ? r.continue() : r.abort());
  const factors = [1,1.5,2,4];
  for (const factor of factors) {
    await visit(page,'/');
    const zoom = await worker.evaluate(async factor => {
      const [tab] = await chrome.tabs.query({active:true,currentWindow:true});
      await chrome.tabs.setZoom(tab.id,factor);
      return chrome.tabs.getZoom(tab.id);
    },factor);
    await page.waitForFunction(factor => Math.abs(window.devicePixelRatio/factor - 1)<.02,factor,{timeout:5000});
    if (Math.abs(zoom-factor)>.01) throw Error('Unexpected browser zoom '+zoom);
    for (const path of routes) {
      await visit(page,path);
      const result = await page.evaluate(() => {
        const sticky = document.querySelector('header');
        const v = sticky.getBoundingClientRect();
        const links = Array.from(sticky.querySelectorAll('a.support-link,a[data-call]'));
        return {
          width:innerWidth,height:innerHeight,dpr:devicePixelRatio,
          overflow:document.documentElement.scrollWidth-innerWidth,
          banner:Math.ceil(v.height),position:getComputedStyle(sticky).position,
          help:links.length===2 && links.every(el=>el.getBoundingClientRect().bottom<innerHeight),
        };
      });
      const row = {factor,path,...result};
      if (!row.help || row.overflow > 1 || Math.abs(row.dpr-factor)>.02) errors.push(row);
      checks.push(row);
      if (path === '/') {
        console.log(row);
        await screenshot('home-'+factor);
        await page.locator('[data-menu] summary:visible').click();
        const panel = page.locator('[data-menu][open] .menu-list');
        const rect = await panel.boundingBox();
        if (!rect || rect.x < -1 || rect.x + rect.width > row.width+1) errors.push({factor,menu:rect});
        const end = panel.locator('a:visible').last();
        await end.focus();
        if (!(await end.evaluate(el => {
          const r = el.getBoundingClientRect();
          return r.top >= -1 && r.bottom <= innerHeight+1;
        }))) errors.push({factor,menu:'last link obscured'});
        await screenshot('menu-'+factor);
        await page.keyboard.press('Escape');
      }
    }
    await save(resolve(out,'results.json'),{checks,errors});
  }
} finally { await ctx.close(); }
console.log('Zoom cases',checks.length,'issues',errors.length);
if (errors.length) process.exitCode=1;
