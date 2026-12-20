// Compare the visible text with a second, ink-free screenshot. This measures
// painted backgrounds (pictures, gradients, masks) which a DOM scan can miss.
import sharp from 'sharp';
import {context,lab,launch,local,routes,save,sizes,visit} from './preview-audit.mjs';

const base = local(process.argv.slice(2).find(a=>!a.startsWith('--')));
const report = [];
const lighting = process.argv.includes('--lighting');
const fullSweep = new Set(['/','/monitoring/','/support/','/security/','/answering/','/worker-safety/',
  '/security/alarm-systems/','/answering/locations/kamloops/','/invalid-location/','/quote/']);

function luminance(r,g,b) {
  const v = [r,g,b].map(x=>x/255<=.04045 ? x/3294.6 : ((x/255+.055)/1.055)**2.4);
  return v[0]*.2126+v[1]*.7152+v[2]*.0722;
}
function textBoxes() {
  const boxes = [];
  const walker = document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const el = node.parentElement;
    // The decorative glass "404" has image fill. The adjacent H1 names the error.
    if (el.matches('.missing-page__code[aria-hidden="true"]')) continue;
    // This link uses a picture clipped to type, so the CSS colour alone
    // cannot measure it. check-surface-contrast samples the rendered ink.
    if (el.closest('.signature .brand__text')) continue;
    if (!node.textContent.trim() || el.closest('script,style,svg,template,.skip,.sr-only,.utility-sr,[hidden],details:not([open]) > :not(summary)')) continue;
    if (!el.getClientRects().length) continue;
    const css = getComputedStyle(el);
    if (css.visibility === 'hidden' || css.opacity === '0') continue;
    const size = parseFloat(css.fontSize);
    const large = size>=24 || (Number(css.fontWeight)>=700 && size>=18.67);
    const color = css.color.match(/[\d.]+/g).map(Number);
    if (!css.color.startsWith('rgb(')) throw Error(css.color+' needs manual review');
    range.selectNodeContents(node);
    for (const r of range.getClientRects()) {
      boxes.push({text:node.textContent.trim().slice(0,46),x:r.x,y:r.y,w:r.width,h:r.height,color,large});
    }
  }
  return boxes;
}
async function inspect(page,path,width,height,time) {
  await page.setViewportSize({width,height});
  await visit(page,path);
  if (lighting) {
    await page.waitForSelector('.opening[data-entrance="lit"]',{timeout:4500});
    await page.evaluate(time=>{
      const active=document.getAnimations().filter(a=>a.effect?.target?.closest('.opening'));
      if (!active.some(a=>a.animationName==='develop-glass')) throw Error('No light exposure');
      for (const animation of active) {
        animation.pause();
        animation.currentTime=time;
      }
    },time);
  }
  await page.evaluate(async () => {
    await Promise.all(Array.from(document.images,img => {
      img.loading='eager';
      return img.decode();
    }));
    await new Promise(done => requestAnimationFrame(()=>requestAnimationFrame(done)));
  });
  // Disable colour interpolation BEFORE removing the ink. Otherwise a
  // partially transparent underline can be mistaken for the background.
  await page.addStyleTag({content:'body * { transition:none !important }'});
  const boxes = await page.evaluate(textBoxes);
  const view = async () => sharp(await page.screenshot({fullPage:true})).removeAlpha().raw().toBuffer();
  const ink = await view();
  await page.addStyleTag({content:'body,body *{-webkit-text-fill-color:transparent!important;text-decoration-color:transparent!important}'});
  const bg = await view();
  if (ink.length !== bg.length) throw Error('Layout moved on '+path);
  let normal=Infinity,large=Infinity,count=0,limiting;
  const failures = [];
  for (const box of boxes) {
    const foreground = luminance(...box.color);
    const threshold = box.large?3:4.5;
    let worst = Infinity, bad=0, sample;
    for (let y=Math.max(0,Math.floor(box.y));y<box.y+box.h;y++) {
      for (let x=Math.max(0,Math.floor(box.x));x<Math.min(width,box.x+box.w);x++) {
        const i = (y*width+x)*3;
        if (i+2>=bg.length || Math.max(Math.abs(ink[i]-bg[i]),Math.abs(ink[i+1]-bg[i+1]),Math.abs(ink[i+2]-bg[i+2])) < 30) continue;
        const background = luminance(bg[i],bg[i+1],bg[i+2]);
        const ratio = (Math.max(foreground,background)+.05)/(Math.min(foreground,background)+.05);
        if (ratio < worst) { worst=ratio; sample=[x,y]; }
        if (ratio < threshold) bad++;
      }
    }
    if (bad) failures.push({text:box.text,threshold,bad,sample,worst});
    if (Number.isFinite(worst)) count++;
    if (box.large) large=Math.min(large,worst);
    else if (worst < normal) { normal=worst; limiting=[box.text,sample]; }
  }
  if (!count || !Number.isFinite(large) || !Number.isFinite(normal)) throw Error('No sample '+path);
  return {path,width,height,time,normal,large,limiting,count,failures};
}
const browser = await launch();
try {
  const ctx = await context(browser,base,{reducedMotion:lighting?'no-preference':'reduce'});
  const page = await ctx.newPage();
  if (lighting) await page.addInitScript(()=>{
    sessionStorage.removeItem('prestige:light');
    document.addEventListener('DOMContentLoaded',()=>{
      const style=document.createElement('style');
      style.textContent='.opening *, .opening *::after { animation-play-state:paused!important }';
      document.head.appendChild(style);
    });
  });
  const samples = lighting ? [[1024,768],[844,390],[1366,600],[1440,900],[2560,1440]] : sizes;
  for (const path of lighting ? ['/'] : routes) {
    const views = fullSweep.has(path) ? samples : samples.filter(([width])=>width===390||width===1440);
    for (const [width,height] of views) for (const time of lighting ? [0,250,520,750,1000,1300] : [null]) {
      const row = await inspect(page,path,width,height,time);
      report.push(row);
      if (row.failures.length) process.exitCode=1;
      console.log(path,width,row.normal.toFixed(2),row.large.toFixed(2),row.failures.length);
    }
    await save(lab+(lighting?'/lighting.json':'/contrast.json'),report);
  }
} finally { await browser.close(); }
