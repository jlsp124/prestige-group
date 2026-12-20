// Private, real-time review films. Stop before any external request or phone
// call. Only the sample worksheet has input. Capture never changes the site.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {context,lab,launch,local,save} from './preview-audit.mjs';
const [edition='sample',address] = process.argv.slice(2);
if (!/^[a-z0-9-]+$/.test(edition)) throw Error('Expected simple local name');
const base=local(address);
const dir=resolve(lab,'review',edition,'films');
const hq=process.env.FILM_FORMAT==='jpeg';
await mkdir(dir,{recursive:true});
for (const width of (process.env.FILM_WIDTHS||'1440,390').split(',').map(Number)) {
  const phone=width<600, height=phone?844:900;
  const browser=await launch('chromium',hq && phone?{args:['--force-device-scale-factor=2']}:{});
  try {
    const viewport={width,height}, label=phone?'phone':'desktop';
    const folder=resolve(dir,label);
    const opts={viewport,deviceScaleFactor:phone?2:1,hasTouch:phone,isMobile:phone,reducedMotion:'no-preference'};
    if(!hq) opts.recordVideo={dir,size:viewport};
    if (hq) {
      // Let Chrome create the display surface in an empty tab. The recording
      // starts in its own fresh context, with no access to the site's cache.
      const blank=await browser.newPage({viewport,deviceScaleFactor:opts.deviceScaleFactor});
      await blank.screenshot();
      await blank.close();
    }
    const ctx=await context(browser,base,opts);
    const p=await ctx.newPage();
    p.setDefaultTimeout(5500);
    const errors=[],events=[],frames=[],jobs=new Set();
    const video=p.video(), cdp=await ctx.newCDPSession(p);
    const start=Date.now();
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if (new URL(r.url()).origin!==base)errors.push('Unexpected request');});
    if (hq) {
      await mkdir(folder,{recursive:true});
      cdp.on('Page.screencastFrame',({data,metadata,sessionId})=>{
        void cdp.send('Page.screencastFrameAck',{sessionId}).catch(()=>{});
        const name=String(frames.length).padStart(5,'0')+'.jpg';
        frames.push({name,t:Math.round(metadata.timestamp*1000)-start});
        const job=writeFile(resolve(folder,name),Buffer.from(data,'base64'));
        jobs.add(job);
        job.then(()=>jobs.delete(job));
      });
      await cdp.send('Page.startScreencast',{format:'jpeg',quality:95,everyNthFrame:1,maxWidth:width*(phone?2:1),maxHeight:height*(phone?2:1)});
    }
    function mark(what) {
      const t=Date.now()-start;
      events.push({t,what,page:new URL(p.url()).pathname});
      console.log(label,(t/1000).toFixed(1),what);
    }
    const hold=ms=>p.waitForTimeout(ms); // Reading time and animation settling in the recording.
    const one=q=>p.locator(q).first();
    const nav=phone?'.mobile-menu':'.service-menu';
    const view=async q=>one(q).evaluate(el=>{
      const rect=el.getBoundingClientRect();
      const header=document.querySelector('.masthead').getBoundingClientRect();
      return {top:rect.top,bottom:rect.bottom,edge:Math.max(0,header.bottom),inMenu:!!el.closest('header.masthead,dialog,[data-station-nav]')};
    });
    async function roll(y,ms) {
      await p.evaluate(({y,ms})=>new Promise(done=>{
        const from=scrollY,dist=Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,y))-from;
        if(Math.abs(dist)<3) return done();
        const t=performance.now();
        const draw=now=>{
          const f=Math.min(1,Math.max(0,(now-t)/ms));
          scrollTo({top:from+dist*(.5-.5*Math.cos(Math.PI*f)),behavior:'instant'});
          if(f<1)requestAnimationFrame(draw);else done();
        };
        requestAnimationFrame(draw);
      }),{y,ms});
    }
    async function show(q,offset=.12,pace=1) {
      const {top,edge}=await view(q);
      const from=await p.evaluate(()=>scrollY);
      const delta=top-edge-offset*(height-edge);
      await roll(from+delta,pace*Math.min(3200,Math.max(350,Math.abs(delta)/(phone?.59:.78)+300)));
      await hold(150);
    }
    async function hit(q,after=550) {
      const el=one(q);
      const {top,edge,bottom,inMenu}=await view(q);
      if(!inMenu && (top<edge+8 || bottom>height-10)) await show(q,.32);
      const direct=await el.evaluate(e=>e.matches('input[type=radio]')?'radio':e.closest('[data-station-nav]')?'step':'');
      if(direct) {
        const box=await el.boundingBox();
        const x=box.x+box.width/2,y=box.y+box.height/2;
        if(phone) await p.touchscreen.tap(x,y);
        else { await p.mouse.move(x,y); await hold(135); await p.mouse.click(x,y,{delay:90}); }
        if(direct==='radio' && !(await el.isChecked())) throw Error('Choice did not change '+q);
        if(direct==='step') await p.waitForURL(base+'/monitoring/'+await el.getAttribute('href'));
      } else if(phone)await el.tap();else{
        await el.hover(); await hold(120);
        await el.click({delay:90});
      }
      await hold(after);
    }
    async function service(href) {
      await hit(nav+' summary',540);
      await hit(nav+' a[href="'+href+'"]',920);
      await p.waitForURL(base+href);
    }
    async function type(q,value) {
      await hit(q,90);
      await one(q).pressSequentially(value,{delay:54});
    }
    async function next(q,description,delay=900) {
      mark(description);
      await show(q,.04);
      await hold(delay);
    }
    try {
      mark('First visit');
      await p.goto('/');
      await hold(1690);
      if (!phone) {
        await p.mouse.move(650,590,{steps:10});
        await p.mouse.move(1240,415,{steps:27});
        await hold(540);
      }
      mark('Opening and four services');
      await hit('.opening__copy a',1030);
      await show('.service-list',.105);
      if(phone) await hold(1050);
      else {
        for (const id of ['station','operator','worksite','equipment']) {
          await one('.home-services [data-choice='+id+']').hover();
          await hold(740);
        }
        await p.mouse.move(85,115);
      }
      await next('.after-hours','A tenant calls');
      if(phone) {await show('.after-hours a',.67);await hold(730);}
      await next('.applications','Home, business and job site');
      for(const id of [1,2]) await hit('#setting-'+id,980);
      if(phone) {await show('.application:visible h3',.47);await hold(650);}
      await next('.teams','Companies and coverage');
      if(phone) {await show('.teams li:last-child',.46);await hold(880);}
      await next('.questions','Questions',550);
      await hit('.questions summary',1150);
      await hit('.questions summary',340);
      await next('.closing','Contact choices',820);
      await roll(await p.evaluate(()=>document.body.scrollHeight),1320);
      await hold(970);
      mark('Choose a provider');
      await hit('header [data-call]',1310);
      await hit('dialog .call-close',470);
      mark('Installation');
      await service('/security/');
      if(!phone){
        for(const id of ['wiring','equipment']){
          await one('.installation-types [data-choice='+id+']').hover();
          await hold(750);
        }
      }
      await hit('.installation-types [data-choice=equipment]',1070);
      await next('main h2','Camera planning',980);
      await next('main details','Questions about cameras',360);
      await hit('main details summary',1150);
      mark('Alarm monitoring');
      await service('/monitoring/');
      await hit('main a[href="#response"]',1120);
      await hit('[data-station-nav] a[href="#alarm-review"]',1260);
      await hit('[data-station-nav] a[href="#alarm-plan"]',1290);
      await next('.monitoring-options','Monitoring choices',970);
      mark('Worker safety');
      await service('/worker-safety/');
      await hit('a[href="#check-ins"]',970);
      await hit('.shift-example summary',1080);
      await next('.questions','Review a shift',770);
      mark('After-hours answering');
      await service('/answering/');
      await hit('input[name="call-example"][value="urgent"]',1430);
      mark('Find the local provider');
      await hit('#locations',1060);
      await type('#answering-city-search','Regina');
      await hold(690);
      await hit('#answering-city-results a:visible',1120);
      await hit('.market-plan > a',1010);
      mark('Example only, stays in this tab');
      await type('#quote-name','Alex Example');
      await type('#quote-email','demo@example.test');
      await type('#quote-city','Regina');
      await type('#quote-details','Calls after 6 p.m.');
      await hit('.quote-submit-row button',510);
      await show('#quote-preview-title',.06);
      await hold(1350);
      await hit('[data-quote-clear]',610);
      mark('Existing customer');
      await hit('.support-link',1050);
      await type('#provider-search','Replay');
      await hold(760);
      await hit('#provider-results a:visible',1400);
      await hit('header [data-call]',1160);
      await hit('.call-close',420);
      await hit('header .brand',1410);
      mark('Return to Prestige Group');
      await p.waitForURL(base+'/');
    } catch (error) {
      errors.push(error.message);
      console.error(error.message);
      await p.screenshot({path:resolve(dir,label+'-error.png')});
    } finally {
      const end=Date.now()-start;
      if(hq){
        await cdp.send('Page.stopScreencast');
        await Promise.all(jobs);
        // Match Chrome's millisecond clock. The default image time base
        // quantizes the supplied durations to 40 ms at each scene change.
        if (!frames.length) throw Error('The browser returned no frames.');
        const entry=name=>"file '"+name+"'\noption framerate 1000";
        const lines=frames.map(({name,t},i)=>entry(name)+"\nduration "+Math.max(.001,((frames[i+1]?.t??end)-t)*.001).toFixed(3));
        await writeFile(resolve(folder,'frames.txt'),lines.join('\n')+"\n"+entry(frames.at(-1).name)+"\n");
        await save(resolve(folder,'times.json'),frames);
      }
      await ctx.close();
      if(video) {await video.saveAs(resolve(dir,label+'.webm')); await video.delete();}
      await save(resolve(dir,label+'.json'),{width,height,end,events,errors});
    }
    if(errors.length) process.exitCode=1;
  } finally {await browser.close();}
}
