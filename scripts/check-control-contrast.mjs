// Sample the actual transition curves on either side of the ink switch.
// The pictures behind the large footer lettering need a separate pixel probe.
import {context,lab,launch,local,save,visit} from './preview-audit.mjs';
const base=local(process.argv[2]);
const browser=await launch();
const report=[];
const targets=[
  ['/','.service-menu summary','menu'],
  ['/quote/','.quote-option','choice'],
  ['/security/video-surveillance/','.entrance button[value="100"]','exposure'],
  ['/','.opening .motion-glyph','hover'],
  ['/','.back-top','hover'],
];
try {
  const ctx=await context(browser,base,{viewport:{width:1440,height:900},reducedMotion:'no-preference'});
  const p=await ctx.newPage();
  for(const [path,q,kind] of targets) {
    await p.mouse.move(0,0);
    await visit(p,path);
    const target=p.locator(q).first();
    await target.scrollIntoViewIfNeeded();
    for (const phase of ['in','out']) {
      if(kind==='hover') {
        if(phase==='in')await target.hover();
        else await p.mouse.move(0,0);
      }
      const result=await target.evaluate((el,{kind,phase})=>{
        const inward=phase==='in';
        if(kind==='menu')el.parentElement.open=inward;
        if(kind==='choice')el.querySelector('input').checked=inward;
        if(kind==='exposure')el.click();
        const plate=kind==='choice'?el.querySelector('input'):el;
        const ink=kind==='choice'?el.querySelector('span'):el;
        const animations=[...new Set([plate,ink])]
          .flatMap(k=>k.getAnimations()).filter(a=>['color','background-color'].includes(a.transitionProperty));
        if(animations.length!==2)throw Error('Expected two transitions on '+el.outerHTML.slice(0,55));
        animations.forEach(a=>a.pause());
        const background=animations.find(a=>a.transitionProperty==='background-color');
        const {duration,easing}=background.effect.getTiming();
        const channels=colour=>colour.match(/[\d.]+/g).map(Number);
        const luminance=rgb=>rgb.slice(0,3).map(n=>n/255).reduce((sum,x,i)=>
          sum+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4),0);
        let worst=Infinity,at=0;
        // The sampled controls have a night background. Evaluate navy as
        // well, to bound small changes in the transparent control surface.
        for(let ms=0;ms<=duration;ms+=.5){
          animations.forEach(a=>a.currentTime=ms);
          const [r,g,b,a=1]=channels(getComputedStyle(plate).backgroundColor);
          const fg=channels(getComputedStyle(ink).color);
          for (const under of [[7,10,16],[16,22,33]]) {
            const bg=[r,g,b].map((n,i)=>n*a+under[i]*(1-a));
            const first=luminance(fg)+.05,second=luminance(bg)+.05;
            const ratio=Math.max(first,second)/Math.min(first,second);
            if (ratio<worst){worst=ratio;at=ms;}
          }
        }
        animations.forEach(a=>a.finish());
        return {worst,at,duration,easing};
      },{kind,phase});
      console.log(q,phase,result.worst.toFixed(2),'at',result.at);
      report.push({path,q,phase,...result});
      if(result.worst<4.5)process.exitCode=1;
    }
  }
  await ctx.close();
} finally {
  await browser.close();
  await save(lab+'/control-contrast.json',report);
}
