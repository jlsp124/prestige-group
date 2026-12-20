// Follow the actual private player through each film at 1×. The callback is
// a sample of presented frames, not a guarantee about a physical display.
import assert from 'node:assert/strict';
import {lab,launch,save} from './preview-audit.mjs';
const root='http://127.0.0.1:4322';
const browser=await launch();
const report={version:browser.version(),films:[],errors:[]};
const devices=process.argv.slice(2);
try {
  for(const kind of devices.length?devices:['desktop','phone']){
    assert(['desktop','phone'].includes(kind));
    const phone=kind==='phone';
    const ctx=await browser.newContext({isMobile:phone,hasTouch:phone,deviceScaleFactor:phone?2:1,
      viewport:phone?{width:390,height:844}:{width:1440,height:900}});
    await ctx.route('**/*',route=>new URL(route.request().url()).origin===root?route.continue():route.abort());
    const p=await ctx.newPage();
    p.on('pageerror',err=>report.errors.push(err.message));
    p.on('console',m=>{if(m.type()==='log')console.log(kind,m.text().slice(0,95))});
    await p.goto(root+'/docs/optical/index.html'+(phone?'#phone':''));
    await p.waitForFunction(k=>{
      const v=document.querySelector('#film');
      return v?.readyState>=1&&v.currentSrc.endsWith('/'+k+'.mp4');
    },kind,{timeout:8500});
    const movie=await p.evaluate(async()=>{
      const video=document.querySelector('#film');
      const list=document.querySelector('#chapters');
      const seen=new Set();
      const clock=()=>Math.round(1000*video.currentTime);
      const row={durationMs:Math.round(1000*video.duration),chapters:list.children.length,
        blankSamples:[],waiting:[],errors:[],sampleCount:0,frames:0,longestGapMs:0,mediaGapMs:0};
      const canvas=document.createElement('canvas');
      canvas.width=64;
      canvas.height=Math.round(64*video.videoHeight/video.videoWidth);
      const pen=canvas.getContext('2d',{willReadFrequently:true});
      let last=0,media=0,lastSample=-Infinity,request=0;
      const watch=(_time,m)=>{
        if(last){
          row.longestGapMs=Math.max(row.longestGapMs,Math.round(m.presentationTime-last));
          row.mediaGapMs=Math.max(row.mediaGapMs,Math.round(1000*(m.mediaTime-media)));
        }
        last=m.presentationTime;
        media=m.mediaTime;
        row.frames++;
        if(media-lastSample>=.2){
          lastSample=media;
          row.sampleCount++;
          pen.drawImage(video,0,0,canvas.width,canvas.height);
          const data=pen.getImageData(0,0,canvas.width,canvas.height).data;
          let min=255,max=0;
          for(let i=0;i<data.length;i+=4){
            const y=(data[i]+2*data[i+1]+data[i+2])/4;
            min=Math.min(min,y);
            max=Math.max(max,y);
          }
          if(max<26||min>243) row.blankSamples.push(clock());
        }
        request=video.requestVideoFrameCallback(watch);
      };
      const checkChapter=()=>{
        const active=list.querySelector('[aria-current="step"]')?.parentElement;
        if(!active)return;
        const n=Array.from(list.children).indexOf(active);
        if(!seen.has(n)) {
          if(n!==seen.size)row.errors.push('Jump to '+(n+1)+' after '+seen.size);
          seen.add(n);
          console.log((clock()/1000).toFixed(1)+' s · '+(n+1)+' · '+active.lastElementChild?.lastElementChild?.textContent);
        }
      };
      const chapters=new MutationObserver(checkChapter);
      chapters.observe(list,{subtree:true,attributes:true,attributeFilter:['aria-current']});
      checkChapter();
      video.addEventListener('waiting',()=>row.waiting.push(clock()));
      video.addEventListener('ratechange',()=>row.errors.push('Playback speed changed'));
      video.addEventListener('seeking',()=>{if(clock()>100)row.errors.push('Seek at '+clock())});
      document.addEventListener('visibilitychange',()=>{if(document.hidden)row.errors.push('Hidden during playback')});
      if(video.currentTime>.1||video.playbackRate!==1||document.hidden)throw Error('Film did not start at the beginning');
      request=video.requestVideoFrameCallback(watch);
      const start=performance.now();
      await new Promise((done,fail)=>{
        const timer=setTimeout(()=>fail(Error('Playback timeout')),row.durationMs+20000);
        video.addEventListener('ended',()=>{clearTimeout(timer);done()},{once:true});
        video.addEventListener('error',()=>fail(Error('Decode error at '+clock())),{once:true});
        video.play().catch(fail);
      });
      row.elapsedMs=Math.round(performance.now()-start);
      checkChapter();
      chapters.disconnect();
      video.cancelVideoFrameCallback(request);
      const quality=video.getVideoPlaybackQuality();
      return {...row,total:quality.totalVideoFrames,dropped:quality.droppedVideoFrames,seen:seen.size,finished:video.ended};
    });
    report.films.push({kind,...movie});
    if(!movie.finished || movie.chapters!==movie.seen || movie.errors.length || movie.blankSamples.length ||
       movie.frames===0 || movie.elapsedMs<movie.durationMs-300 || movie.elapsedMs>movie.durationMs+5000) report.errors.push(kind);
    await save(lab+'/player-'+(devices.join('-')||'both')+'.json',report);
    console.log(kind,JSON.stringify(movie));
    await ctx.close();
  }
}finally{await browser.close()}
assert.deepEqual(report.errors,[]);
