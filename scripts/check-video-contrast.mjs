// Inspect the changing camera clip with the caption removed. Check even
// the pixels between letters. Seeking covers consecutive frames on a slow host.
import { context, lab, launch, local, save, visit } from './preview-audit.mjs';
import sharp from 'sharp';
const root=local(process.argv[2]);
const browser=await launch();
const report=[];
const luminance=rgb=>rgb.map(n=>n/255).reduce((sum,x,i)=>
  sum+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4),0);
try {
  const ctx=await context(browser,root,{deviceScaleFactor:1});
  const p=await ctx.newPage();
  for(const [width,height] of [[320,568],[390,844],[844,390],[1440,900]]) {
    await p.setViewportSize({width,height});
    await visit(p,'/monitoring/remote-video-monitoring/');
    const inks=await p.locator('.guide-film :is(.interior-lead,.division-phone__provider)').evaluateAll(
      list=>list.map(el=>getComputedStyle(el).color));
    if (inks.length!==2 || inks.some(colour=>colour!=='rgb(238, 239, 242)')) {
      throw Error('Check the lead and provider colour over the video at '+width);
    }
    const button=p.locator('[data-video-control]');
    const label=p.locator('[data-film-caption]');
    const film=p.locator('[data-property-motion]');
    await button.evaluate(el=>el.scrollIntoView({block:'center'}));
    await button.click();
    await p.waitForFunction(()=>document.querySelector('video').readyState>=2);
    await button.click();
    await p.mouse.move(0,0);
    await p.waitForFunction(()=>document.querySelector('video').paused);
    const count=await film.evaluate(el=>Math.round(el.duration*24));
    if (count!==104) throw Error('Unexpected frame count '+count);
    const clip=await label.boundingBox();
    const colour=await label.evaluate(el=>{
      const fg=getComputedStyle(el).color.match(/\d+/g).map(Number);
      el.style.visibility='hidden';
      return fg;
    });
    if (clip.y<0||clip.y+clip.height>height) throw Error('Caption out of view');
    const fg=luminance(colour);
    const samples=[];
    for(let i=0;i<count;i++) {
      await film.evaluate(async (v,idx)=>{
        const t=(idx+.5)/24;
        await new Promise(ok=>{v.addEventListener('seeked',ok,{once:true});v.currentTime=t});
        if(v.hidden||!v.paused||Math.abs(v.currentTime-t)>.02)throw Error('Unexpected playback state');
        await new Promise(ok=>requestAnimationFrame(ok));
      },i);
      const background=await sharp(await p.screenshot({clip})).removeAlpha().raw().toBuffer();
      let worst=Infinity;
      for(let px=0;px<background.length;px+=3){
        const bg=luminance([background[px],background[px+1],background[px+2]]);
        worst=Math.min(worst,(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05));
      }
      samples.push(worst);
    }
    const lowest=Math.min(...samples);
    console.log(width,height,count,'minimum',lowest.toFixed(2),'frame',samples.indexOf(lowest));
    report.push({width,height,count,clip,colour,lowest,samples});
    if(lowest<4.5)process.exitCode=1;
    await save(lab+'/video-caption.json',report);
  }
  await ctx.close();
} finally {await browser.close()}
