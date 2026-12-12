// Supplemental sample for image-backed text. Compare a still at rest with
// the same layout minus text ink, so the photo underneath can be measured.
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const base = new URL(process.argv[2] || 'http://127.0.0.1:4321/');
if (!['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname)) throw Error('Loopback only');
const browser = await chromium.launch({
  channel: process.platform === 'win32' && !process.env.PRESTIGE_TEST_BROWSER ? 'chrome' : undefined,
  executablePath: process.env.PRESTIGE_TEST_BROWSER,
});
function luminance(r,g,b) {
  const v=[r,g,b].map(x=>x/255<=.04045 ? x/3294.6 : ((x/255+.055)/1.055)**2.4);
  return v[0]*.2126+v[1]*.7152+v[2]*.0722;
}
try {
  for (const path of ['/','/monitoring/','/support/','/security/','/answering/','/worker-safety/']) {
    for (const width of [320,390,768,1024,1440,1920]) {
      const page=await browser.newPage({
        viewport:{width,height:width===768?1024:width>900?900:844},
        reducedMotion:'reduce',
      });
      await page.goto(new URL(path,base).href);
      await page.evaluate(()=>document.fonts.ready);
      const boxes=await page.evaluate(()=>{
        const targets='main h1,main .division-lead,main .division-phone__provider,main .service-index__detail,main .service-index__title,.division-intro .text-link,main .utility-intro,main .utility-phone';
        return Array.from(document.querySelectorAll(targets)).flatMap(el=>{
          const range=document.createRange();
          range.selectNodeContents(el);
          return Array.from(range.getClientRects()).map(r=>({
            tag:el.tagName, x:r.x, y:r.y, w:r.width, h:r.height,
            c:el.classList.contains("wordmark") ? [195,194,192] : getComputedStyle(el).color.match(/\d+/g).map(Number),
          }));
        });
      });
      const view=async()=>sharp(await page.screenshot({fullPage:true})).removeAlpha().raw().toBuffer();
      const ink=await view();
      await page.addStyleTag({content:'main *{-webkit-text-fill-color:transparent!important;text-decoration-color:transparent!important}.wordmark span,.wordmark::after{background:none!important;filter:none!important}'});
      const bg=await view();
      let min=Infinity, failures=0;
      for (const box of boxes) {
        const foreground=luminance(...box.c);
        const threshold=box.tag==='H1'?3:4.5;
        for(let y=Math.floor(box.y);y<box.y+box.h;y++){
          for(let x=Math.floor(box.x);x<box.x+box.w;x++){
            const i=(y*width+x)*3;
            if(ink[i]-bg[i]<40) continue;
            const ratio=(foreground+.05)/(luminance(bg[i],bg[i+1],bg[i+2])+.05);
            if(ratio<threshold) failures++;
            min=Math.min(min,ratio);
          }
        }
      }
      console.log(path,width,min.toFixed(2),failures);
      if(failures || !Number.isFinite(min)) process.exitCode=1;
      await page.close();
    }
  }
} finally {
  await browser.close();
}
