// Measure the rendered background behind live contact text, including bright
// specular highlights. Sampling the entire text rectangle is conservative.
import sharp from 'sharp';
import {chromium} from '@playwright/test';
import {writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';

const [address='http://127.0.0.1:4321/',filename='cook/audits/lens.json'] = process.argv.slice(2);
const base=new URL(address);
if(!['127.0.0.1','localhost','[::1]'].includes(base.hostname))throw Error('Loopback only');
const browser=await chromium.launch({channel:process.platform==='win32'&&!process.env.PRESTIGE_TEST_BROWSER?'chrome':undefined,executablePath:process.env.PRESTIGE_TEST_BROWSER});
const report={contacts:[],scroll:[]};
function luminance(r,g,b){
  const lin=[r,g,b].map(v=>v/255<=.04045?v/3294.6:((v/255+.055)/1.055)**2.4);
  return .2126*lin[0]+.7152*lin[1]+.0722*lin[2];
}
try{
  for(const [width,height] of [[390,844],[320,730],[768,1024],[1440,900]]){
    const p=await browser.newPage({viewport:{width,height},isMobile:width<=390,hasTouch:width<=390});
    await p.goto(base.href);
    await p.evaluate(()=>document.fonts.ready);
    await p.waitForTimeout(1000);
    const profile=await p.evaluate(async()=>{
      const deltas=[];
      const end=document.querySelector('#services').getBoundingClientRect().top;
      const start=performance.now();
      let last;
      await new Promise(resolve=>{
        function frame(t){
          if(last)deltas.push(t-last);
          last=t;
          const progress=Math.max(0,Math.min(1,(t-start)/2100));
          scrollTo(0,progress*end);
          if(progress<1)requestAnimationFrame(frame);else resolve();
        }
        requestAnimationFrame(frame);
      });
      deltas.sort((a,b)=>a-b);
      return {frames:deltas.length,medianMs:deltas[Math.floor(.5*deltas.length)],p95ms:deltas[Math.floor(.95*deltas.length)],maxMs:deltas.at(-1)};
    });
    report.scroll.push({width,...profile});
    // Omit both text ink and its underline when sampling the pixels beneath it.
    await p.addStyleTag({content:'.home-hero__help *{-webkit-text-fill-color:transparent!important;text-decoration-color:transparent!important}'});
    for(const pos of [.90,.84,.80,.77,.73,.69,.64,.58,.50,.44,.39,.33,.26,.19,.11,0]){
      const rows=await p.evaluate(async pos=>{
        scrollTo(0,innerHeight*pos);
        await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(done))));
        return ['.install-call strong','.provider','.login-link'].map(selector=>{
          const el=document.querySelector(selector);
          const range=document.createRange();
          range.selectNodeContents(el.firstChild);
          const b=range.getBoundingClientRect();
          return {selector,x:b.left,y:b.top,w:b.width,h:b.height,colour:getComputedStyle(el).color.match(/\d+/g).map(Number)};
        });
      },pos);
      const {data,info}=await sharp(await p.screenshot()).removeAlpha().raw().toBuffer({resolveWithObject:true});
      for(const {selector,x,y,w,h,colour} of rows){
        if(y+h<0)continue;
        let max=0;
        for(let i=Math.max(0,Math.floor(y));i<Math.min(info.height,y+h);i++)for(let j=Math.floor(x);j<Math.min(info.width,x+w);j++){
          const idx=(i*info.width+j)*3;
          max=Math.max(max,luminance(data[idx],data[idx+1],data[idx+2]));
        }
        report.contacts.push({width,pos,selector,ratio:(luminance(...colour)+.05)/(max+.05)});
      }
    }
    await p.close();
  }
}finally{await browser.close()}
const out=resolve(filename);
await mkdir(dirname(out),{recursive:true});
await writeFile(out,JSON.stringify(report,null,2)+'\n');
console.log(report.scroll);
const worst=report.contacts.sort((a,b)=>a.ratio-b.ratio)[0];
console.log('Minimum contact contrast',worst);
if(worst.ratio<4.5)process.exitCode=1;
