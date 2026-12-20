// Drive real Tab and Shift+Tab. Hidden radio inputs delegate their ring to the
// visible label. Report controls entirely obscured, missing rings or loops.
import {context,lab,launch,local,save,visit} from './preview-audit.mjs';
const base = local(process.argv[2]);
const browser = await launch();
const paths = ['/','/security/','/monitoring/','/answering/','/worker-safety/',
  '/security/video-surveillance/','/answering/locations/','/answering/locations/regina/',
  '/support/','/quote/','/our-companies/','/contact/'];
const rows = [], errors = [], partial = [];
function focusInfo(index) {
  const el = document.activeElement;
  if (!el || el===document.body) return;
  // Some headless contexts cycle through the document again before yielding
  // focus to the browser. Count just one traversal in each direction.
  if (!index) window.firstTarget = el;
  else if (window.firstTarget === el) return;
  const target = el.matches('input[type="radio"]') ? el.nextElementSibling :
    el.matches('#answering-city-search') ? el.closest('.directory-field') : el;
  const rect = target.getBoundingClientRect();
  const css = getComputedStyle(target);
  const header = document.querySelector('.masthead');
  const edge = header.contains(target) || target.matches('.skip') ? 0 : Math.max(0,header.getBoundingClientRect().bottom);
  const clipped = rect.top < edge-1 || rect.bottom > innerHeight+1;
  const line = Math.min(rect.bottom,innerHeight) - Math.max(rect.top,edge);
  const ring = parseFloat(css.outlineWidth)>0 && css.outlineStyle!=='none';
  const name = (el.getAttribute('aria-label') || el.innerText?.trim() || el.id || el.name || el.tagName).slice(0,42);
  return {name,edge,top:rect.top,bottom:rect.bottom,clipped,line,ring,controlHeight:rect.height};
}
try {
  const ctx = await context(browser,base);
  const p = await ctx.newPage();
  for (const [width,height,resize] of [[320,568,false],[390,844,false],[1440,900,false],[390,844,true]]) {
    await p.setViewportSize({width,height});
    for (const path of paths) {
      await visit(p,path);
      if (resize) await p.addStyleTag({content:'html{font-size:200% !important}'});
      await p.evaluate(async () => {
        document.querySelectorAll('main details').forEach(d=>d.open=true);
        await document.fonts.ready;
      });
      for (const key of ['Tab','Shift+Tab']) {
        const state = {width,height,resize,path,key};
        let count = 0;
        for (let i=0;i<150;i++) {
          await p.keyboard.press(key);
          const focused = await p.evaluate(focusInfo,i);
          if (!focused) break;
          if (!focused.ring || focused.line < 1) errors.push({...state,...focused});
          else if (focused.clipped && focused.controlHeight < height-focused.edge) partial.push({...state,...focused});
          count++;
        }
        if (!count || count>=150) errors.push({...state,count});
        rows.push({...state,count});
      }
    }
    console.log(width,resize,rows.reduce((sum,x)=>sum+x.count,0),errors.length,partial.length);
    await save(lab+'/focus.json',{rows,errors,partial});
  }
} finally { await browser.close(); }
if (errors.length || partial.length) process.exitCode=1;
