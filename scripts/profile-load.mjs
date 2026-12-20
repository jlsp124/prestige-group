// Lab observations only. Never load the measurement code in the shipped site.
import {readFile} from 'node:fs/promises';
import {lab,launch,local,save,visit} from './preview-audit.mjs';
const base = local(process.argv[2]);
const runs = Number(process.env.PERF_RUNS || 3);
const paths = (process.env.PERF_ROUTES || '/,/security/,/monitoring/,/answering/,/worker-safety/,/support/,/quote/,/answering/locations/').split(',');
const tests = process.env.PERF_MODES?.split(',') || ['desktop','mobile','repeat'];
const file = lab+'/'+(process.env.PERF_REPORT || 'load')+'.json';
const metrics = await readFile('node_modules/web-vitals/dist/web-vitals.iife.js','utf8');
const browser = await launch();
const report = {version:browser.version(),results:[]};
const cdp = await browser.newBrowserCDPSession();
const {gpu} = await cdp.send('SystemInfo.getInfo');
report.renderer = {name:gpu.auxAttributes?.glRenderer,composite:gpu.featureStatus?.gpu_compositing,
  raster:gpu.featureStatus?.rasterization,canvas:gpu.featureStatus?.['2d_canvas']};
console.log(report.renderer);

function instrument() {
  const data = window.labData = {events:[],frames:[],tasks:[],shifts:[]};
  for (const metric of ['FCP','LCP','CLS','INP','TTFB']) {
    webVitals['on'+metric](value=>{
      data[metric] = value.value;
      if (metric==='LCP') {
        const entry = value.entries.at(-1);
        data.element = entry?.url?.split('/').pop() || entry?.element?.tagName;
      }
      if (metric==='INP') data.events.push([value.entries.at(-1)?.name,value.value]);
    },{reportAllChanges:true,durationThreshold:16});
  }
  for (const type of ['layout-shift','longtask']) {
    new PerformanceObserver(list=>{
      for (const e of list.getEntries()) {
        if (type==='longtask') data.tasks.push([Math.round(e.startTime),Math.round(e.duration)]);
        else if (!e.hadRecentInput) data.shifts.push([Math.round(e.startTime),e.value,e.sources.map(s=>s.node?.className?.toString().slice(0,45))]);
      }
    }).observe({type,buffered:true});
  }
  function sample(t) {
    data.frames.push(Math.round(t*10)/10);
    if (t<3500) requestAnimationFrame(sample);
  }
  requestAnimationFrame(sample);
}
const init = metrics+'\n;('+instrument.toString()+')();';
async function observe(ctx,mode,path,run) {
  const phone = mode!=='desktop';
  const p = await ctx.newPage();
  p.setDefaultTimeout(12500);
  const dev = await ctx.newCDPSession(p);
  await dev.send('Network.enable');
  // Avoid request routing (it disables the browser cache). The built site
  // contains no third-party subresources. Keep an assertion for regressions.
  const external = [];
  const served = [];
  p.on('request',request=>{if (new URL(request.url()).origin!==base) external.push(request.url())});
  p.on('response',res=>served.push([res.status(),new URL(res.url()).pathname]));
  if (phone) {
    await dev.send('Emulation.setCPUThrottlingRate',{rate:4});
    await dev.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750,connectionType:'cellular4g'});
  }
  await p.addInitScript({content:init});
  if (mode==='repeat') {
    await visit(p,path);
    // Same-tab return retains session preferences and normal HTTP revalidation.
    await p.waitForFunction(()=>!document.querySelector('[data-entrance]'));
    await p.goto('about:blank');
    served.length=0;
  }
  await visit(p,path);
  await p.waitForFunction(()=>!document.querySelector('[data-entrance]') && window.labData.FCP!==undefined);
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const before = await p.evaluate(()=>{
    const resources = [...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')];
    return {
      resources:resources.map(r=>({path:new URL(r.name).pathname,transfer:r.transferSize,bytes:r.encodedBodySize,
        start:Math.round(r.startTime),end:Math.round(r.responseEnd),blocking:r.renderBlockingStatus})),
      effective:navigator.connection?.effectiveType,hero:document.querySelector('[fetchpriority=high]')?.currentSrc.split('/').pop(),
    };
  });
  const press = async selector => {
    const l = p.locator(selector).first();
    await (phone ? l.tap() : l.click());
  };
  await press('header [data-call]');
  await press('dialog .call-close');
  await p.waitForFunction(()=>!history.state?.prestigeCall);
  await press('[data-menu] summary:visible');
  await p.keyboard.press('Escape');
  if (path==='/') {
    await press('.applications label:nth-of-type(2)');
  } else if (path==='/answering/') {
    await press('.call-option:last-child');
  } else if (path==='/support/' || path==='/answering/locations/') {
    await press('main input[type=search]');
    await p.keyboard.type('Replay');
    await p.keyboard.press('Escape');
  } else if (path==='/quote/') {
    await press('.quote-submit-row button');
    await p.keyboard.type('Test');
  } else if (path==='/monitoring/') {
    await press('[data-station-nav] a:nth-of-type(2)');
  } else if (await p.locator('main summary').count()) await press('main summary');
  // Allow the Event Timing observer to deliver events in its next batch.
  await p.waitForFunction(()=>window.labData.INP!==undefined && window.labData.LCP!==undefined);
  await p.evaluate(()=>new Promise(r=>requestIdleCallback(()=>requestAnimationFrame(()=>requestAnimationFrame(r)),{timeout:500})));
  const summary = await p.evaluate(()=>{
    const {frames,...data} = window.labData;
    const delta = frames.slice(1).map((x,i)=>x-frames[i]).sort((a,b)=>a-b);
    const max = delta.at(-1);
    return {...data,frameP50:delta[Math.floor(delta.length*.50)],frameP95:delta[Math.floor(delta.length*.95)],frameMax:max,
      calls:performance.interactionCount,total:performance.getEntriesByType('resource').reduce((a,b)=>a+b.transferSize,0)};
  });
  if (external.length || served.some(([s])=>s>=400)) throw Error(JSON.stringify({external,served}));
  if (summary.CLS===undefined) throw Error('No CLS result');
  await p.close();
  const transfer=before.resources.reduce((sum,r)=>sum+r.transfer,0);
  return {mode,path,run,transfer,...before,...summary};
}
try {
  for (const mode of tests) for(let run=1;run<=runs;run++) for (const path of paths) {
    const mobile=mode!=='desktop';
    const ctx=await browser.newContext({baseURL:base,serviceWorkers:'block',isMobile:mobile,hasTouch:mobile,
      deviceScaleFactor:mobile?2:1,viewport:mobile?{width:390,height:844}:{width:1440,height:900}});
    try {
      const row=await observe(ctx,mode,path,run);
      report.results.push(row);
      await save(file,report);
      console.log([mode,run,path,row.effective,row.element,row.FCP,row.LCP,row.INP,row.CLS.toFixed(4),row.transfer].join(' '));
    } finally { await ctx.close(); }
  }
} finally { await browser.close(); }
