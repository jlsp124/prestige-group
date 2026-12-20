// Exercise a fresh browser process. Report coarse resource counters only.
// The GPU process CPU time is not GPU utilisation or dedicated VRAM.
import {chromium} from '@playwright/test';
import {spawn} from 'node:child_process';
import {mkdir,mkdtemp} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createInterface} from 'node:readline';
import {lab,local,save,visit} from './preview-audit.mjs';
const base = local(process.argv[2]);
// Playwright forces all pages to appear visible. Attach without focus
// overrides to a disposable test process we own. Never open a personal profile.
await mkdir(lab,{recursive:true});
const home=await mkdtemp(resolve(lab,'lab-profile-'));
const exe=chromium.executablePath();
const proc=spawn(exe,['--headless','--no-first-run','--disable-sync','--disable-background-networking','--no-default-browser-check','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--user-data-dir='+home,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe']});

async function attach() {
  try {
    const lines=createInterface({input:proc.stderr});
    let addr;
    for await(const line of lines) {
      addr=line.match(/DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/devtools\/browser\/[a-f0-9-]+)/i)?.[1];
      if(addr)break;
    }
    if(!addr)throw Error('No local test instance');
    return await chromium.connectOverCDP(addr,{noDefaults:true});
  } catch (error) {
    proc.kill();
    throw error;
  }
}
const browser = await attach();
const report = {versions:browser.version(),heap:[],tabs:[],devices:[],checks:[]};
const dev = await browser.newBrowserCDPSession();
const pageContext = {baseURL:base,serviceWorkers:'block',viewport:{width:1440,height:900}};
function assert(name,ok) {
  report.checks.push({name,ok});
  if (!ok) {console.error('Inspect:',name); process.exitCode=1;}
}
async function info(cdp,label) {
  await cdp.send('HeapProfiler.collectGarbage');
  const {usedSize,embedderHeapUsedSize,backingStorageSize} = await cdp.send('Runtime.getHeapUsage');
  const dom = await cdp.send('Memory.getDOMCounters');
  const row = {label,usedSize,embedderHeapUsedSize,backingStorageSize,...dom};
  report.heap.push(row);
  return row;
}
async function frames(page,n=3) {
  await page.evaluate(n => new Promise(resolve=>{
    function step() { if (--n<=0) resolve(); else requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }),n);
}
async function processes() {
  const {processInfo} = await dev.send('SystemInfo.getProcessInfo');
  return Object.fromEntries(['GPU','renderer','browser'].map(key=>[key,processInfo.filter(r=>r.type.toLowerCase()===key.toLowerCase()).reduce((a,b)=>a+b.cpuTime,0)]));
}
async function switchTabs(ctx,page,label) {
  const other = await ctx.newPage();
  await other.bringToFront();
  // Chrome's focus emulation normally keeps multiple test tabs visible.
  const state=await page.evaluate(()=>({
    hidden:document.hidden,
    video:document.querySelector('video')?.paused,
    glass:document.querySelector('.glass-piece')?.style.cssText,
    canvas:document.querySelectorAll('.reflected-light').length,
    drawing:!!document.querySelector('[data-lit],[data-sweep]'),
  }));
  report.tabs.push({label,...state});
  await page.bringToFront();
  await other.close();
  await frames(page);
  assert('Browser actually hid '+label,state.hidden);
  if (state.hidden) {
    if (label==='video' || label==='water') assert('Paused hidden '+label,state.video);
    if (label==='home') assert('Released hidden effects',state.glass==='' && !state.canvas && !state.drawing);
  }
}
try {
  const ctx=browser.contexts()[0];
  const page=ctx.pages()[0]??await ctx.newPage();
  await page.setViewportSize(pageContext.viewport);
  report.originalReduced=await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
  await page.emulateMedia({reducedMotion:'no-preference'});
  const cdp=await ctx.newCDPSession(page);
  await visit(page,base+'/');
  await page.waitForFunction(()=>!document.querySelector('[data-entrance]'));
  const light = async()=>{
    await page.mouse.move(1020,440);
    await page.waitForSelector('.glass-piece[data-lit],.glass-piece[data-sweep]');
  };
  await light();
  await frames(page,20);
  assert('Started glass effect',!!(await page.locator('.glass-piece').getAttribute('style')));
  report.glass=await page.evaluate(()=>{
    const c=document.querySelector('.reflected-light');
    return {renderer:c?'WebGL2':'image sweep',side:c?.width,source:document.querySelector('.glass-piece img')?.currentSrc.split('/').pop()};
  });
  await switchTabs(ctx,page,'home');
  const active=await page.locator('.glass-piece').getAttribute('style');
  assert('Restored the opening on return',!!active);
  await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));
  await frames(page);
  assert('No glass effect at page end',!(await page.locator('.glass-piece').getAttribute('style')));
  await page.evaluate(()=>scrollTo(0,0));
  await frames(page);
  await page.mouse.move(950,430);
  await light();
  const before=await processes();
  const start=performance.now();
  for (let n=1;n<=100;n++) {
    await page.mouse.move(80+n*12,300+Math.sin(n*.09)*230);
    await frames(page,1);
  }
  const motion=performance.now();
  const middle=await processes();
  await frames(page,100);
  const after=await processes();
  report.processes={before,middle,after,movementMs:motion-start,settleAndIdleMs:performance.now()-motion};
  await page.waitForFunction(()=>!document.querySelector('[data-lit],[data-sweep]'),null,{timeout:2500});
  assert('Reflection settled after pointer release',await page.locator('.reflected-light:visible').count()===0);
  for (let i=0;i<=30;i++) {
    if ([0,5,15,30].includes(i)) {
      await frames(page,23);
      await info(cdp,'home-'+i);
    }
    if (i===30) break;
    await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));
    await frames(page,2);
    await page.evaluate(()=>scrollTo(0,0));
    await frames(page,2);
    await page.locator('header [data-call]').click();
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>!history.state?.prestigeCall);
    await page.locator('.service-menu summary').click();
    await page.keyboard.press('Escape');
  }
  for (let i=1;i<=8;i++) {
    for (const path of ['/monitoring/#response','/answering/','/support/','/']) await visit(page,base+path);
    if (i===1 || i===4 || i===8) { await frames(page,15); await info(cdp,'routes-'+i); }
  }
  await visit(page,base+'/monitoring/remote-video-monitoring/');
  await page.locator('.guide-visual').scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>document.querySelector('video')?.paused===false);
  await switchTabs(ctx,page,'video');
  await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));
  await frames(page);
  assert('Offscreen video paused',await page.locator('video').evaluate(v=>v.paused&&!v.ended));
  await page.locator('.guide-visual').scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>document.querySelector('video')?.ended);
  report.video=await page.locator('video').evaluate(v=>({
    duration:v.duration,width:v.videoWidth,height:v.videoHeight,
    dropped:v.getVideoPlaybackQuality()?.droppedVideoFrames,frames:v.getVideoPlaybackQuality()?.totalVideoFrames,
  }));
  await visit(page,base+'/monitoring/fire-flood/');
  await page.locator('[data-impact]').hover();
  await page.waitForFunction(()=>document.querySelector('[data-impact] video')?.paused===false);
  await switchTabs(ctx,page,'water');
  await page.locator('[data-impact]').click();
  await page.waitForFunction(()=>document.querySelector('[data-impact] video')?.paused===false);
  await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));
  await frames(page,5);
  assert('Water stops out of view',await page.locator('[data-impact] video').evaluate(v=>v.paused&&v.hidden));
  report.turns=[];
  for (const path of ['/our-companies/','/worker-safety/industrial-monitoring/']) {
    await visit(page,base+path);
    await frames(page,4);
    await page.evaluate(()=>scrollTo(0,160));
    const turn=page.locator('main video').first();
    await turn.waitFor({state:'visible',timeout:7000});
    const state=await turn.evaluate(v=>({paused:v.paused,stamp:v.currentTime,length:v.duration,w:v.videoWidth,h:v.videoHeight}));
    report.turns.push({path,...state});
    assert('Manual seeks only '+path,state.paused && state.stamp>0);
    await page.evaluate(()=>scrollTo(0,0));
    await turn.waitFor({state:'hidden'});
    await frames(page);
    assert('Return to first still '+path,await turn.evaluate(v=>v.paused && v.hidden));
  }
  await page.goto('about:blank');
  for (const mode of ['default','reduce','save','loss']) {
    const ctx=await browser.newContext({...pageContext,reducedMotion:mode==='reduce'?'reduce':'no-preference'});
    const p=await ctx.newPage();
    if (mode==='save') await p.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:{saveData:true}}));
    if (mode==='loss') await p.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null;});
    const files=[];
    p.on('request',r=>{const path=new URL(r.url()).pathname; if (path.endsWith('.bin')||path.includes('/glass-')||path.endsWith('arches-reflect.avif')||path.endsWith('.mp4')) files.push(path);});
    await visit(p,'/');
    await frames(p,4);
    await p.mouse.move(1020,440);
    if(mode==='default'||mode==='loss') {
      await p.waitForSelector('.glass-piece[data-lit],.glass-piece[data-sweep]',{timeout:5500});
      if(mode==='loss') assert('No context uses light plate',await p.locator('.glass-piece[data-sweep]').count()===1);
    } else {
      await frames(p,6);
      assert(mode+' no glass renderer',await p.locator('[data-lit],[data-sweep],.reflected-light').count()===0);
    }
    const glassFiles=files.splice(0);
    if (mode==='loss') assert('No context skips reflection map',glassFiles.length===0);
    await visit(p,'/monitoring/#response');
    if (mode==='default') await p.waitForSelector('[data-station-live]');
    await frames(p,6);
    const stage=await p.locator('[data-station-map]').evaluate(map=>{
      const canvas=map.querySelector('canvas');
      return {live:map.hasAttribute('data-station-live'),width:canvas.width,height:canvas.height,poster:map.querySelector('img').naturalWidth};
    });
    await p.locator('a[href="#alarm-review"]').click();
    await p.waitForSelector('[data-station-active=review]');
    if (mode==='reduce'||mode==='save') {
      await visit(p,'/monitoring/remote-video-monitoring/');
      await frames(p,6);
      assert(mode+' no movie',await p.locator('video').evaluate(v=>v.paused && !v.currentSrc));
    }
    assert('Static and live '+mode,stage.poster>0 && (mode==='default' ? stage.live : !stage.live && files.length===0));
    report.devices.push({mode,stage,files,glassFiles});
    await ctx.close();
  }
} finally {
  await save(lab+'/lifecycle.json',report);
  await dev.send('Browser.close').catch(()=>proc.kill());
}
console.log(JSON.stringify(report.checks));
