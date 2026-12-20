// Capture the built private website. No published reference images or remote calls.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {chromium} from '@playwright/test';
import sharp from 'sharp';

const [address='http://127.0.0.1:4321/',folder='cook/stills/glass'] = process.argv.slice(2);
const base = new URL(address);
if (!['127.0.0.1','localhost','[::1]'].includes(base.hostname)) throw Error('Loopback only');
const out=resolve(folder);
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:process.platform==='win32' && !process.env.PRESTIGE_TEST_BROWSER ? 'chrome':undefined,executablePath:process.env.PRESTIGE_TEST_BROWSER});
const report = {url:base.href,deviceScaleFactor:2,status:'pass',critical:[],major:[],viewport:[]};
const names = {home:'/',security:'/security/',monitoring:'/monitoring/',answering:'/answering/',safety:'/worker-safety/',support:'/support/',quote:'/quote/',contact:'/contact/',companies:'/our-companies/',directory:'/answering/locations/',market:'/answering/locations/vernon/',detail:'/security/video-surveillance/',missing:'/not-on-site/'};
try {
  for(const [width,height] of [[1440,900],[390,844],[768,1024],[320,730]]) {
    const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:2,reducedMotion:'no-preference',hasTouch:width<600,isMobile:width<600});
    const page=await context.newPage();
    const press=locator=>width<600?locator.tap():locator.click();
    await context.route('**/*',r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
    page.on('pageerror',err=>report.critical.push(err.message));
    page.on('response',r=>{if(r.status()>=400&&new URL(r.url()).pathname!==names.missing)report.major.push(r.url()+' '+r.status())});
    const shot=async (name,fullPage=false)=>{
      if(fullPage && process.env.REVIEW_STATES_ONLY==='1') return;
      const frame=await page.screenshot({fullPage});
      await sharp(frame).resize(width).jpeg({quality:95,chromaSubsampling:'4:4:4'}).toFile(resolve(out,width+'-'+name+'.jpg'));
    };
    for(const [id,path] of Object.entries(names)) {
      if([768,320].includes(width)&&id!=='home') continue;
      const r=await page.goto(new URL(path,base).href,{waitUntil:'load'});
      await page.evaluate(async()=>{await document.fonts.ready; await Promise.all(Array.from(document.images,i=>{i.loading='eager';return i.decode().catch(()=>{});}));});
      await page.waitForTimeout(170);
      await page.evaluate(()=>document.getAnimations().forEach(a=>{if(a.timeline===document.timeline && Number.isFinite(a.effect?.getComputedTiming().endTime))a.finish()}));
      const state=await page.evaluate(()=>({h1:document.querySelector('h1')?.innerText,overflow:document.documentElement.scrollWidth-innerWidth,missing:Array.from(document.images).filter(i=>!i.naturalWidth).map(i=>i.currentSrc)}));
      report.viewport.push({width,id,status:r.status(),...state});
      if(state.overflow || !state.h1 || state.missing.length || r.status()!==(id==='missing'?404:200)) report.major.push(width+' '+path);
      await shot(id);
      if(width>320)await shot(id+'-page',true);
      if(id==='home') {
        if(width===1440 || width===390) {
          if(width===1440) {
            await page.mouse.move(848,225,{steps:16});
            await page.locator('#services').evaluate(el=>el.scrollIntoView());
            for(const key of ['equipment','station','operator','worksite']){
              await page.locator('[data-choice='+key+']').hover();
              await page.waitForTimeout(760);
              await shot('over-'+key);
            }
            await page.mouse.move(670,115);
            await page.waitForTimeout(470);
          }
          await page.evaluate(()=>window.scrollTo(0,0));
          await press(page.locator('[data-menu] summary:visible').first());
          await page.waitForTimeout(1080);await shot('menu'); await page.keyboard.press('Escape');
          await page.waitForTimeout(465);
          await press(page.locator('header [data-call]'));
          await page.waitForTimeout(490);await shot('phones'); await page.keyboard.press('Escape');
          await page.waitForTimeout(180);
        }
      }
      if(id==='monitoring') {
        await press(page.locator('a[href="#response"]').first());
        await page.waitForTimeout(640);
        for(const key of ['alert','review','plan']) {
          const step=page.locator('[data-station-nav] a[href="#alarm-'+key+'"]');
          const rect=await step.boundingBox();
          if (!rect || rect.y<0 || rect.y+rect.height>height) throw Error('Alarm step not visible');
          const x=rect.x+rect.width/2, y=rect.y+rect.height/2;
          if (width<600) await page.touchscreen.tap(x,y); else await page.mouse.click(x,y);
          await page.waitForURL(base.origin+'/monitoring/#alarm-'+key);
          await page.waitForTimeout(990);
          await shot('station-'+key);
        }
      }
      if(id==='support') {
        await page.locator('[data-provider-input]').fill('Replay');await page.waitForTimeout(460);await shot('provider-result');
      }
      if(id==='answering'){
        await press(page.locator('input[name="call-example"][value="urgent"]'));
        await page.waitForTimeout(1480);await shot('urgent');
      }
      if(id==='safety'){
        await press(page.locator('.shift-example summary'));
        await page.waitForTimeout(940);
        await page.locator(width===390?'.shift-example':'#safety-checks-title').evaluate(el=>{
          const top=document.querySelector('.masthead').getBoundingClientRect().height;
          scrollBy({top:el.getBoundingClientRect().top-top-28,behavior:'instant'});
        });
        await shot('missed');
      }
      if(id==='quote'){
        await press(page.locator('main button[type=submit]')); await page.waitForTimeout(450); await shot('quote-errors');
      }
    }
    console.log(width,'complete'); await context.close();
  }
} finally { await browser.close() }
if(report.critical.length||report.major.length) report.status='fail';
await writeFile(resolve(out,'qa.json'),JSON.stringify(report,null,2)+'\n');
console.log(report.status,report.critical,report.major);
