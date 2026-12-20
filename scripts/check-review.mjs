// Local design review only. Never visit the external reference or award links.
// For a fresh checkout the comparison tool still plays the Prestige side alone.
import assert from 'node:assert/strict';
import AxeBuilder from '@axe-core/playwright';
import { lab, launch, save } from './preview-audit.mjs';
import { existsSync } from 'node:fs';
const base='http://127.0.0.1:4322';
const full='http://127.0.0.1:4321';
const book=base+'/docs/optical/index.html';
const studies=base+'/docs/optical/motion.html';
const browser=await launch();
const result={version:browser.version(),checks:[],errors:[],access:[],timings:[]};
const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
const p=await ctx.newPage();
p.setDefaultTimeout(9000);
const one=q=>p.locator(q).first();
const click=q=>one(q).click();
const key=k=>p.keyboard.press(k);
const active=()=>p.evaluate(()=>document.activeElement.id);
const expectImage=img=>img.evaluate(async el=>{el.loading='eager';await el.decode();return [el.naturalWidth,el.naturalHeight]});
const check=(name,ok=true)=>{assert.ok(ok,name);result.checks.push(name)};
const checkSize=async(desc)=>{
  const boxes=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open],.dialog-head,#pick,.intro,.theatre,.filters,header,main,.transport')].filter(n=>n.clientWidth && n.scrollWidth>n.clientWidth+2).map(n=>[n.tagName,n.className,n.scrollWidth,n.clientWidth]));
  if(boxes.length)result.errors.push({desc,boxes});
};
const access=async(label)=>{
  const {violations,incomplete}=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
  result.access.push({label,incomplete:incomplete.map(v=>v.id),violations:violations.map(v=>[v.id,v.nodes.map(n=>[n.target,n.failureSummary])])});
};
p.on('pageerror',e=>result.errors.push(e.message));
p.on('request',r=>{if(new URL(r.url()).origin!==base) result.errors.push('Outside request '+r.url())});
const localUrl=async(url,root=base,status=200)=>{
  assert.equal(new URL(url).origin,root);
  const resp=await ctx.request.head(url,{maxRedirects:0});
  assert.equal(resp.status(),status,url);
};
try {
  for(const res of ['/README.md','/package.json','/client-brief/','/references/captures/encore/','/docs/optical/review.md','/docs/optical/review.js.bak','/docs/optical/revisions/unknown.jpg'])
    await localUrl(base+res,base,404);
  check('Unlisted resources are blocked');
  await p.goto(book+'#desktop');
  await p.waitForFunction(()=>document.querySelector('video').readyState>=2);
  await access('desktop');
  const loaded=await p.evaluate(()=>reviewData);
  check('31 pages and nine controls',loaded.catalog.length===31&&loaded.actions.length===9);
  const transcriptLinks=[];
  for (const [device,w] of [['desktop',1440],['phone',390]]) {
    await click('#walkthrough [data-kind="'+device+'"]');
    await p.waitForFunction(()=>document.querySelector('video').readyState>=2);
    const info=await one('video').evaluate(v=>[v.videoWidth,v.videoHeight,v.duration]);
    const film=loaded.media[device];
    assert.deepEqual(info.slice(0,2),[film.width,film.height]);
    check(device+' chapter list',film.chapters.length===33 && film.chapters.at(-1).ms < film.milliseconds-1500 && Math.abs(info[2]*1000-film.milliseconds)<40);
    const transcript=await p.evaluate(()=>Array.from(document.querySelectorAll('#transcript li'),(item,index)=>{
      const link=item.querySelector('a');
      const cue=document.querySelectorAll('#chapters li')[index];
      return {name:link.textContent,study:link.hash.slice(1),time:item.querySelector('.moment').textContent===cue.querySelector('span').textContent};
    }));
    check(device+' transcript',transcript.length===33&&transcript.every((row,i)=>row.name===film.chapters[i].what&&row.time));
    assert.equal(transcript[1].study,device==='phone'?'phone':'menu');
    transcriptLinks.push(...transcript.map(r=>r.study));
    const chapters=p.locator('#chapters button');
    for(const index of [0,10,21,32]){
      await chapters.nth(index).click();
      const ms=film.chapters[index].ms;
      await p.waitForFunction(ms=>{const v=document.getElementById('film');return !v.paused&&!v.seeking&&v.currentTime*1000>ms+40},ms);
      assert.equal(await one('#chapters [aria-current]').textContent().then(s=>s.endsWith(film.chapters[index].what)),true);
      assert.equal(await one('#chapter-study').evaluate(a=>a.hash),'#'+transcript[index].study);
      if(index===10) {
        await click('#transcript summary');
        await p.waitForFunction(()=>document.getElementById('film').paused);
        await click('#transcript summary');
      }
      await one('video').evaluate(el=>el.pause());
    }
    check(device+' chapters play');
    for(const a of await p.locator('#posters a').evaluateAll(els=>els.map(e=>e.href))) await localUrl(a);
    for(const row of loaded.catalog){
      for(const which of ['screens','openings']) await localUrl(book.replace('index.html',which+'/'+device+'/'+row.id+'.webp'));
      if(device==='desktop')await localUrl(full+row.url,full,row.id==='missing'?404:200);
    }
    check(device+' stills and sheets');
    const ids=new Set();
    for(let i=0;i<22;i++){
      const pair=await p.evaluate(()=>{
        return {study:document.getElementById('related').hash,title:document.getElementById('picked').textContent,href:document.getElementById('try').href};
      });
      ids.add(pair.title);
      assert.match(pair.study,/^#[a-z]+$/);
      assert.equal(new URL(pair.href).origin,full);
      for(const which of ['#old','#after']) assert.deepEqual(await expectImage(one(which)),[w,w===390?844:900]);
      await click('#next');
    }
    check(device+' comparisons',ids.size===22);
  }
  await click('#chapters li:nth-child(6) button');
  await p.waitForFunction(()=>!document.getElementById('film').paused&&!document.getElementById('film').seeking);
  await click('#walkthrough [data-kind=desktop]');
  await p.waitForFunction(()=>!document.getElementById('film').paused&&!document.getElementById('film').seeking&&document.getElementById('film').readyState>=2);
  check('Match chapter across films',(await one('#chapters [aria-current]').textContent()).endsWith(loaded.media.desktop.chapters[5].what));
  await one('#film').evaluate(v=>v.pause());
  await click('#pick');
  await key('ArrowDown');await key('Enter');
  check('Comparison keys',await active()==='pick'&&await one('#picked').textContent()==='Call sheet');
  await click('#pick');await key('Escape');
  check('Close comparison',await active()==='pick'&&await one('#options').isHidden());
  await p.getByRole('button',{name:'Guides',exact:true}).click();
  assert.equal(await p.locator('#catalog li:visible').count(),8);
  await click('#catalog li:visible button');
  await one('#sheet[open]').waitFor();
  await access('capture');
  await key('ArrowLeft');
  assert.equal(await one('#selected-page').textContent(),'Industrial monitoring');
  await click('#sheet [data-kind=phone]');
  const size=await expectImage(one('#full'));
  assert.equal(size[0],390);
  await key('Escape');
  check('Cycle filtered pages, switch device and return focus',await p.evaluate(()=>!!document.activeElement.closest('#catalog')));
  const screens=[[320,568],[390,844],[568,320],[844,390],[768,1024],[820,1180],[1024,768],[1280,720],[1366,600],[1440,900],[1600,900],[1920,1080],[2560,1440]];
  for(const [w,h] of screens){
    await p.setViewportSize({width:w,height:h});
    await p.goto(book+'#desktop');
    await p.waitForFunction(()=>document.querySelector('video').readyState>=2);
    await p.evaluate(async()=>{await document.fonts.ready; window.scrollTo(0,0)});
    for(const device of ['desktop','phone']) {
      await click('#walkthrough [data-kind="'+device+'"]');
      const rect=await one('#film').boundingBox();
      assert.ok(rect&&rect.width>100&&rect.height<=h&&rect.x>=0&&rect.x+rect.width<=w,'Film fits '+device+' at '+w);
      if(h>=568)assert.ok(rect.y+rect.height<=h+1,'Controls in view '+device+' at '+w+' × '+h);
    }
    await p.goto(book+'#compare-menu');
    await p.waitForFunction(()=>document.querySelector('video').readyState>=2);
    await checkSize('Review '+w);
    await click('#transcript summary');
    await checkSize('Transcript '+w);
    if(w===320)await access('phone with transcript');
    await click('#transcript summary');
    for(const item of ['phone','desktop']){
      await click('#compare [data-kind='+item+']');
      await checkSize('Pairs '+w+' '+item);
      await click('#pick');
      await key('ArrowUp');await key('Enter');
      await click('#catalog li:visible button');
      await checkSize('Full image '+w+' '+item);
      await key('Escape');
    }
    await p.goto(studies+'#menu');
    await one('#study-heading').waitFor();
    await checkSize('Motion '+w);
    if(w===320||w===1440)await access('motion '+w);
  }
  check('Film controls, comparison, lightbox and studies at '+screens.length+' sizes');
  const ids=await p.evaluate(()=>studies.map(([id])=>id));
  const links=[...transcriptLinks,...loaded.actions.map(a=>a[3]),...loaded.catalog.filter(r=>r.before).map(r=>r.study)];
  check('Every chapter and comparison links to a study',ids.length===48&&links.every(id=>ids.includes(id)));
  const localPages=new Map();
  for (const id of ids){
    const paired=existsSync('references/captures/encore/clips/'+id+'.mp4');
    await p.evaluate(id=>{location.hash=id},id);
    await p.waitForFunction(([id,paired])=>{
      const ready=v=>v.src.endsWith('/'+id+'.mp4')&&v.readyState>=2;
      return ready(study)&&(paired?ready(reference):reference.hidden);
    },[id,paired]);
    await p.evaluate(()=>setTime(.21));
    await p.waitForFunction(()=>tracks().every(v=>!v.seeking));
    await click('#play');
    await p.waitForFunction(()=>tracks().every(v=>v.currentTime>=.46));
    await p.evaluate(()=>pause());
    const row=await p.evaluate(()=>({
      driftMs:reference.hidden?null:Math.round(Math.abs(reference.currentTime-study.currentTime)*1000),
      fallback:reference.hidden,source:node('source').href,award:node('award').href,path:node('local').href,
      duration:study.duration,seconds:study.currentTime,reference:reference.hidden?null:reference.duration
    }));
    assert.equal(row.fallback,!paired);
    assert.match(row.source,/^https:\/\//);
    assert.match(row.award,/^https:\/\//);
    const url=new URL(row.path);
    assert.equal(url.origin,full);
    if(!localPages.has(url.pathname)){
      const doc=await ctx.request.get(full+url.pathname,{maxRedirects:0});
      assert.equal(doc.status(),url.pathname==='/lost/'?404:200,id);
      localPages.set(url.pathname,await doc.text());
    }
    if(url.hash) {
      const anchor=' id="'+url.hash.slice(1)+'"';
      assert.equal(localPages.get(url.pathname).split(anchor).length,2,id+' anchor '+anchor);
    }
    if(paired && row.driftMs>105)result.errors.push({id,row});
    result.timings.push({id,...row});
  }
  await one('#filter').fill('menu');
  check('Find menu studies',await p.locator('#index a:visible').count()>=3);
  await key('Enter');
  await click('#rate');await click('#play');
  await p.waitForFunction(()=>study.currentTime>.11);
  check('Half speed',await p.evaluate(()=>tracks().every(v=>v.playbackRate===.5)));
  await key('Escape');
  await one('#scrub').focus();await key('End');await key('ArrowLeft');
  await p.waitForFunction(()=>tracks().every(v=>!v.seeking&&v.paused));
  check('Scrub and pause',await p.evaluate(()=>tracks().every(v=>v.currentTime>0)));
} catch(e){
  result.errors.push(e.stack);
} finally{
  await browser.close();
  await save(lab+'/review-check.json',result);
}
const axe=result.access.filter(r=>r.violations.length);
console.log(result.checks.length,'completed checks,',result.access.length,'axe runs,',result.timings.length,'studies,',result.timings.filter(r=>r.fallback).length,'without local comparison');
if(result.errors.length||axe.length) {
  console.error(JSON.stringify({errors:result.errors,axe}).slice(0,2600));
  process.exitCode=1;
}
