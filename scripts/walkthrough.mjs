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
        await el.hover(); await hold(228);
        await el.click({delay:90});
      }
      await hold(after);
    }
    async function service(href) {
      await hit(nav+' summary',951);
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
    const waitFor=path=>p.waitForURL(base+path);
    const guide=async (href,caption,selector='main',settle=1150)=>{
      const target=selector+' a[href="'+href+'"]:visible';
      await show(target,.51);
      await hold(422);
      mark(caption);
      await hit(target,settle);
      await waitFor(href);
    };
    async function secondary(href){
      if (phone) await hit(nav+' summary',871);
      await hit((phone?'.mobile-menu .menu-second':'.primary-nav >')+' a[href="'+href+'"]',1230);
      await waitFor(href);
    }
    try {
      mark('First light');
      await p.goto('/');
      await hold(2050);
      if (!phone) {
        await one('.masthead .brand').hover();
        await hold(840);
        await p.mouse.move(764,570);
        await p.mouse.move(1250,308,{steps:38});
        await p.mouse.move(1080,552,{steps:25});
        await hold(920);
      } else {
        await p.touchscreen.tap(223,193);
        await hold(1050);
      }
      mark('Motion and navigation');
      const motion='.opening [data-motion-toggle]';
      await hit(motion,536);
      await hit(motion,1640);
      await hit(nav+' summary',1180);
      if (!phone) for(const i of [1,3,4]) {
        await one(nav+' li:nth-child('+i+') a').hover();
        await hold(740);
      }
      await hit(nav+' summary',645);
      mark('Compare the four services');
      await hit('.opening__copy a',1120);
      await show('.service-list',.105);
      if(phone) await hold(1160);
      else {
        for (const id of ['station','operator','worksite','equipment']) {
          await one('.home-services [data-choice='+id+']').hover();
          await hold(730);
        }
        await p.mouse.move(85,115);
      }
      await next('.after-hours','A leak after hours',1150);
      if(phone) {await show('.after-hours a',.67);await hold(730);}
      await next('.applications','Home, business and job site');
      for(const id of [1,2]) await hit('#setting-'+id,1020);
      if(phone) {await show('.application:visible h3',.47);await hold(850);}
      await next('.teams','Who to call',1260);
      if(phone) {await show('.teams li:last-child',.46);await hold(880);}
      await next('.questions','Common questions',750);
      await hit('.questions summary',1370);
      await hit('.questions summary',440);
      await next('.closing','Contact choices',1060);
      await roll(await p.evaluate(()=>document.body.scrollHeight),1360);
      await hold(1400);
      if(!phone) {await one('.back-top').hover();await hold(1150);}
      await hit('.back-top',1450);
      mark('Choose a phone number');
      await hit('header [data-call]',1610);
      await hit('dialog .call-close',490);

      mark('Security installation');
      await service('/security/');
      if(!phone){
        for(const id of ['wiring','equipment']){
          await one('.installation-types [data-choice='+id+']').hover();
          await hold(816);
        }
      }
      await next('.shop-plan__layout','Plan the shop',960);
      if(phone) await show('.shop-plan__model',.028);
      await hit('.plan-camera summary',1330);
      await hit('.plan-door summary',1220);
      await guide('/security/video-surveillance/','Compare day and night','.installation-types');
      if(phone) await show('.entrance',.13);
      if (!phone) {
        const r=await one('.entrance input').boundingBox();
        const y=r.y+r.height*.5;
        await p.mouse.move(r.x+r.width*.5,y);
        await p.mouse.down();
        for (const x of [.755,.203,.5]) await p.mouse.move(r.x+r.width*x,y,{steps:36});
        await p.mouse.up();
        await hold(390);
      }
      await hit('.entrance button[value="0"]',1070);
      await hit('.entrance button[value="100"]',970);
      await next('main h2','Camera placement',860);
      await next('main details','Questions about cameras',530);
      await hit('main details summary',1380);
      await guide('/security/access-control/','Different access hours');
      await hit('#pass-contractor',1290);
      await hit('#pass-tenant',1290);
      await guide('/security/alarm-systems/','Wiring and renovation');
      await show('.side-plan',.06);
      await hit('.plan-switch input',1320);

      await guide('/monitoring/alarm-monitoring/','Who receives the alarm');
      await hit('input[value="wrench"]',1260);
      await hit('input[value="key"]',900);
      await guide('/monitoring/remote-video-monitoring/','Remote video');
      await hit('[data-video-control]',710);
      await hit('[data-video-control]',1720);
      mark('Alarm and video monitoring');
      await hit('.breadcrumb a[href="/monitoring/"]',1100);
      await waitFor('/monitoring/');
      await hit('main a[href="#response"]',1280);
      await hit('[data-station-nav] a[href="#alarm-review"]',1470);
      await hit('[data-station-nav] a[href="#alarm-plan"]',1460);
      await next('.monitoring-options','Monitoring choices',1160);
      await guide('/monitoring/fire-flood/','Water detection','.monitoring-options');
      if (phone) await hit('[data-impact]',2160);
      else {
        await one('[data-impact]').hover();
        await hold(2160);
      }

      mark('Workforce safety');
      await service('/worker-safety/');
      await hit('a[href="#check-ins"]',1190);
      await hit('.shift-example summary',1450);
      await guide('/worker-safety/industrial-monitoring/','The elevator phone');
      if(phone) await show('.building',.09);
      await roll((await p.evaluate(()=>scrollY))+(phone?300:367),2030);
      await hold(660);
      await show('#topic-1',.14);
      await hold(910);

      mark('Answering after hours');
      await service('/answering/');
      await hit('input[name="call-example"][value="urgent"]',1490);
      await guide('/answering/live-answering/','Booking and dispatch');
      await hit('[data-conversation] button',1690);
      await guide('/answering/locations/','Find a local provider');
      if(!phone) {
        await one('a[data-street="vernon"]').hover();
        await hold(1030);
      }
      await type('#answering-city-search','Regina');
      await hold(870);
      await hit('#answering-city-results a:visible',1490);
      await waitFor('/answering/locations/regina/');
      await hit('.market-plan > a',1210);
      mark('Example worksheet, stored only on this page');
      await type('#quote-name','Alex Example');
      await type('#quote-email','demo@example.test');
      await type('#quote-city','Regina');
      await type('#quote-details','Calls after 6 p.m.');
      await hit('.quote-submit-row button',590);
      await show('#quote-preview-title',.06);
      await hold(1630);
      await hit('[data-quote-clear]',610);

      mark('Find support by a previous name');
      await hit('.support-link',970);
      await hit('#provider-search',680);
      await hit('button[data-use=Monitoring]',990);
      await hit('button[data-provider-clear]',630);
      await type('#provider-search','Replay');
      await hold(853);
      await hit('#provider-results a:visible',1400);
      await waitFor('/answering/locations/prince-george/');
      await hit('header [data-call]',1510);
      await hit('.call-close',480);

      mark('Contact the teams');
      await secondary('/contact/');
      if(phone) await show('#four-star',.27);
      else for (const row of ['prestige-monitoring','four-star','amtrak']) {
        await one('#'+row+' h3').hover();
        await hold(768);
      }
      await hold(710);
      mark('Our companies');
      await secondary('/our-companies/');
      await roll(phone?496:329,1910);
      await hold(817);
      await show('.company-list li:last-child',.58);
      await hold(720);
      await next('#history-title','Previous company names',310);
      await p.waitForFunction(()=>{
        const dates=[...document.querySelectorAll('[data-year]')];
        const bottom=document.querySelector('.masthead').getBoundingClientRect().bottom;
        return dates.length===2 && dates.every(el=>{
          const box=el.getBoundingClientRect();
          return box.top>=bottom && box.bottom<=innerHeight && box.height>0 &&
            !el.hasAttribute('data-count') && getComputedStyle(el,'::after').content==='none';
        });
      });
      // The compositor can omit its last unchanged frame during a screencast.
      // Sample the settled surface explicitly before the reading pause.
      if(hq) {
        await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
        const capture=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:95,fromSurface:true});
        const name=String(frames.length).padStart(5,'0')+'.jpg';
        frames.push({name,t:Date.now()-start});
        await writeFile(resolve(folder,name),Buffer.from(capture.data,'base64'));
      }
      await hold(1350);
      // Exercise a mistyped address without adding a broken link to the site.
      mark('A missing page');
      const missing=await p.goto('/lost/');
      if(missing?.status()!==404) throw Error('Unknown address must return 404');
      await hold(841);
      await hit('[data-fob] button',2505);
      await hit('main a[href="/#services"]',1210);
      await waitFor('/#services');
      await hit('header .brand',1410);
      mark('Return to Prestige Group');
      await waitFor('/');
    } catch (error) {
      errors.push(error.message);
      console.error(error.message);
      await p.screenshot({path:resolve(dir,label+'-error.png')});
    } finally {
      const end=Date.now()-start;
      if(hq){
        await cdp.send('Page.stopScreencast');
        await Promise.all(jobs);
        if (!frames.length) throw Error('The browser returned no frames.');
        await save(resolve(folder,'times.json'),frames);
      }
      await ctx.close();
      if(video) {await video.saveAs(resolve(dir,label+'.webm')); await video.delete();}
      await save(resolve(dir,label+'.json'),{width,height,end,events,errors});
    }
    if(errors.length) process.exitCode=1;
  } finally {await browser.close();}
}
