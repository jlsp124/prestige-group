import {context, engines, lab, launch, local, routes, save, sizes, visit} from './preview-audit.mjs';

const [address, output = lab + '/layout-matrix.json'] = process.argv.slice(2);
const base = local(address);
const results = [], failures = [], attention = new Set();

function inspect() {
  const heading = document.querySelector('main h1');
  const title = heading?.getBoundingClientRect();
  const shortcuts = Array.from(document.querySelectorAll('.service-index a'));
  const headers = document.querySelectorAll('header a.support-link, header a[data-call]');
  const outside = [], small = [];
  for (const control of document.querySelectorAll('h1,h2,h3,h4,p,li,label,a,button,summary,input,textarea,select')) {
    const rect = control.getBoundingClientRect();
    // A decorative carousel can park hidden, non-interactive plates outside
    // its crop. Check the ones that paint. Page width still covers all boxes.
    const style = getComputedStyle(control);
    if (style.visibility !== 'visible' || !rect.width || !rect.height || control.closest('.sr-only,.skip,[hidden],dialog:not([open]),details:not([open]) > :not(summary)') ||
      style.clipPath === 'inset(50%)') continue;
    const id = control.tagName + ' ' + (control.innerText || control.ariaLabel || control.className || control.id).trim().slice(0,39);
    if (rect.left < -1 || rect.right > innerWidth+1) outside.push([id, Math.round(rect.left), Math.round(rect.right)]);
    if (control.matches('a,button,summary,input,textarea,select') && Math.min(rect.width,rect.height) < 24) {
      small.push([id, Math.round(rect.width), Math.round(rect.height)]);
    }
  }
  const end = Math.max(0,...shortcuts.map(a => Math.ceil(a.getBoundingClientRect().bottom)));
  return {
    overflow:document.documentElement.scrollWidth-innerWidth,
    title:document.querySelectorAll('main h1').length === 1 && title?.width > 0 && title.left >= -1 && title.right <= innerWidth+1,
    images:[...document.querySelectorAll('img[fetchpriority="high"]')].every(i => i.complete && i.naturalWidth > 0),
    help:headers.length === 2 && Array.from(headers).every(a => a.getBoundingClientRect().height >= 44 && a.getBoundingClientRect().bottom <= innerHeight),
    links: !shortcuts.length || (shortcuts.length === 4 && shortcuts.every(a => a.getBoundingClientRect().height >= 44)),
    end, outside, small,
  };
}
for (const name of engines) {
  const browser = await launch(name);
  try {
    const ctx = await context(browser,base);
    const page = await ctx.newPage();
    const row = {name,version:browser.version(),checked:0,opening:[]};
    results.push(row);
    page.on('pageerror',error => failures.push([name,page.url(),error.message]));
    for (const [width,height] of sizes) {
      await page.setViewportSize({width,height});
      for (const path of routes) {
        try {
          await visit(page,path);
          const {overflow,title,images,help,links,end,outside,small} = await page.evaluate(inspect);
          for (const entry of small) attention.add(JSON.stringify(entry));
          if (path === '/') row.opening.push([width,height,end]);
          if (overflow>1 || !title || !images || !help || !links || outside.length || (end>height+1)) {
            failures.push({name,width,height,path,overflow,title,images,help,links,end,outside});
          }
          row.checked++;
        } catch (error) { failures.push({name,width,height,path,error:error.message}); }
      }
      console.log(name,width,row.checked,failures.length+' flagged');
      await save(output,{sizes,results,failures,under24:[...attention].map(s=>JSON.parse(s))});
    }
  } finally { await browser.close(); }
}
if (failures.length) process.exitCode = 1;
