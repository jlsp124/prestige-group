// Rendered, isolated art direction trials. No server or customer interaction.
import { chromium } from 'playwright';
import sharp from 'sharp';
import { mkdir, readFile } from 'node:fs/promises';

const dir = 'docs/optical/studies';
const stage = 'cook/checkpoints/local/studio';
const shield = await readFile('experiments/infrared/retired/review-mark.svg','utf8');
const style = await readFile('experiments/optical/directions.css','utf8');
const b = await chromium.launch({channel:'chrome'});
const page = await b.newPage({deviceScaleFactor:2});
await mkdir(dir,{recursive:true});
const src = async (file,mime='image/png') => 'data:'+mime+';base64,'+(await readFile(file)).toString('base64');
const arrow = (angle=0) => `<svg class="arrow" style="transform:rotate(${angle}deg)" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>`;
const down = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m3 6 5 5 5-5"/></svg>';
const phone = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"><path d="M15 14c-2 0-5-3-5-5l2-2-4-5-4 1c-4 6 8 20 16 17l2-4-5-4z"/></svg>';
const options = process.argv.slice(2);
const studies=options.length ? options.map(v=>v.split(',')) : [['a','onest','entrance'],['b','instrument-sans','night'],['c','hanken-grotesk','band']];
try {
 for (const [code,font,image,id=code,variant=''] of studies) {
  const face=await src('references/captures/faces/'+font+'/files/'+font+'-latin-wght-normal.woff2','font/woff2');
  for(const [w,h] of (id==='g'?[[390,844],[320,568],[430,932],[375,667]]:[[1440,900],[390,844]])){
   await page.setViewportSize({width:w,height:h});
   const art=code==='b'?await src('public/images/night-'+(w<700?'compact':'wide')+'.webp','image/webp'):await src(stage+'/'+image+'.png');
   await page.setContent(`<!doctype html><html lang="en-CA"><meta charset="utf-8"><title>Prestige Group</title>
    <style>@font-face{font-family:Trial;src:url('${face}') format('woff2');font-weight:100 900}${style}</style>
    <body class="${code} ${variant} proof-${id}">
     <figure><img src="${art}" alt=""></figure>
     <header>
      <div class="brand">${shield}Prestige Group</div>
      <nav><span>Services ${down}</span> <span>Our companies</span> <span>Contact</span></nav>
      <aside><span>Support</span><span class="phone">${phone} Call</span><span class="quote">Get a quote ${arrow(-45)}</span>
      <i><svg width="22" height="15" stroke="currentColor" stroke-width="1.6"><path d="M0 4h22M0 11h22"/></svg></i></aside>
     </header>
     <main><h1>${variant==='long'?'Security systems<br>and live answering':variant==='amp'?'Security systems<br>&amp; live answering':'Security and<br>live answering'}</h1>
     <div class="body"><p>${variant?'We install alarms and cameras, monitor your property, answer calls and check in on staff working alone.':'Get an alarm installed, connect to 24-hour monitoring or arrange for an operator to answer calls and check in on staff working alone.'}</p>
     <div class="cta">Explore services ${arrow(90)}</div></div></main>
     <footer>${(id==='g'?['Security systems','Monitoring','Live answering','Worker safety']:['Security systems','Alarm and video monitoring','Telephone answering','Workforce safety']).map(x=>'<span>'+x+arrow(-45)+'</span>').join('')}</footer>
    </body></html>`);
   await page.evaluate(async()=>{await document.fonts.ready;await document.querySelector('img').decode()});
   const pic = await page.screenshot();
   const filename=dir+'/direction-'+id+'-'+w+'.webp';
   await sharp(pic).resize(w).webp({quality:92}).toFile(filename);
   console.log(filename,await page.evaluate(()=>[document.body.scrollWidth,document.documentElement.scrollHeight]));
  }
 }
} finally { await b.close() }
