// A second measurement for the areas flagged by the design review.
// Read actual pixels in the interior of each letter, including artwork
// clipped to type. White and black text paints determine glyph coverage.
import sharp from 'sharp';
import {context,lab,launch,local,save,visit} from './preview-audit.mjs';

function luminance(bytes,i) {
  const rgb = [0,1,2].map(k=>{
    const c=bytes[i+k]/255;
    return c<=.04045 ? c/12.92 : ((c+.055)/1.055)**2.4;
  });
  return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
}
function sample({ink,empty,white,black},threshold) {
  const ratios=[];
  if (new Set([ink,empty,white,black].map(b=>b.length)).size!==1) throw Error('Surface moved');
  for (let i=0;i<ink.length;i+=3) {
    if (white[i]-black[i]<251 || white[i+1]-black[i+1]<251 || white[i+2]-black[i+2]<251) continue;
    const a=luminance(ink,i),b=luminance(empty,i);
    ratios.push((Math.max(a,b)+.05)/(Math.min(a,b)+.05));
  }
  if (ratios.length<8) throw Error('No solid ink pixels');
  ratios.sort((a,b)=>a-b);
  return {pixels:ratios.length,worst:ratios[0],decile:ratios[Math.floor(ratios.length*.1)],
    threshold,failures:ratios.filter(r=>r<threshold).length};
}

async function inspect(page,selector,view,width,threshold,times=[null]) {
  const target=page.locator(selector);
  await target.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  const box=await target.boundingBox();
  await page.mouse.move(box.x+box.width/2, box.y+box.height/2);
  if (view==='operator line') await page.locator('.teams [data-exposed]').waitFor({state:'hidden'});
  await page.evaluate(async()=>{
    await document.fonts.ready;
    await new Promise(ready=>requestAnimationFrame(()=>requestAnimationFrame(ready)));
  });
  const signature=view==='signature';
  if(signature) await target.evaluate(async el=>{
    const url = getComputedStyle(el).backgroundImage.match(/url\(["']?([^"')]+)["']?\)/)?.[1];
    if(!url) throw Error('The signature has no active film');
    const image=new Image();
    image.src=url;
    await image.decode();
  });
  const image=async()=>sharp(await target.screenshot()).removeAlpha().raw().toBuffer();
  const paints=[];
  for(const ms of times) {
    if(ms!==null) {
      const seen=await target.evaluate((el,ms)=>{
        const list=el.getAnimations();
        for(const animation of list) { animation.pause(); animation.currentTime=ms; }
        return list.map(a=>a.animationName);
      },ms);
      if(!seen.includes('project-frames')) throw Error('Missing footer exposure');
    }
    paints.push({ms,ink:await image()});
  }
  const masks={};
  for(const [name,colour] of [['empty','transparent'],['white','#fff'],['black','#000']]) {
    const style=await page.addStyleTag({content:selector+', '+selector+' * { background-image:none!important; background-color:transparent!important; -webkit-text-fill-color:'+colour+'!important; }'});
    masks[name]=await image();
    await style.evaluate(el=>el.remove());
  }
  return paints.map(({ms,ink})=>({view,width,ms,...sample({ink,...masks},threshold)}));
}

const browser=await launch();
const rows=[];
try {
  for(const width of [320,390,768,1440]) {
    const ctx=await context(browser,local(process.argv[2]),{
      viewport:{width,height:width===390?844:900},reducedMotion:'no-preference'
    });
    const page=await ctx.newPage();
    await visit(page,'/');
    await page.addStyleTag({content:'body * { transition:none!important }'});
    rows.push(...await inspect(page,'.teams li:nth-child(2)>p','operator line',width,4.5));
    rows.push(...await inspect(page,'#setting-0 + span','home choice',width,4.5));
    rows.push(...await inspect(page,'.signature .brand__text','signature',width,3,[0,290,410,620,800,925,1225]));
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.locator('html[data-effects=off]').waitFor();
    rows.push(...await inspect(page,'.signature .brand__text','signature still',width,3));
    await ctx.close();
  }
} finally { await browser.close(); }
await save(lab+'/surfaces.json',rows);
for(const r of rows) {
  console.log(r.width,r.view,r.ms??'active',r.pixels,r.worst.toFixed(2),r.decile.toFixed(2),r.failures);
  if (r.failures) process.exitCode=1;
}
