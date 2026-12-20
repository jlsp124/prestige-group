// Supplement with manual review of the reported cases, names and interactions.
import AxeBuilder from '@axe-core/playwright';
import {context, engines, lab, launch, local, routes, save, visit} from './preview-audit.mjs';

const [address, output = lab + '/access.json'] = process.argv.slice(2);
const base = local(address);
const report = {url:base,engines:[],errors:[],checks:[],axe:[],touch:[]};
const variants = {
  resize:'html { font-size:200% !important; }',
  spacing:'* { line-height:1.5 !important; letter-spacing:.12em !important; word-spacing:.16em !important; } p { margin-bottom:2em !important; }',
};
const axeTags = ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'];
function inspect() {
  const problems = [];
  // Include text ink boxes, even if an ancestor masks an overlong line.
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const el = node.parentElement;
    if (!node.textContent.trim() || el.closest('script,style,svg,template,.skip,.sr-only,.utility-sr,[hidden],details:not([open]) > :not(summary)')) continue;
    if (!el.getClientRects().length || getComputedStyle(el).visibility === 'hidden') continue;
    range.selectNodeContents(node);
    for (const rect of range.getClientRects()) {
      if (rect.left < -1 || rect.right > innerWidth+1) {
        problems.push([node.textContent.trim().slice(0,34),Math.round(rect.left),Math.round(rect.right)]);
        break;
      }
    }
  }
  const clipped = [...document.querySelectorAll('h1,h2,h3,p,summary,a,button,select,textarea,label')].filter(e =>
    e.clientWidth > 2 && e.scrollWidth > e.clientWidth+3 && !e.closest('.skip,details:not([open]) > :not(summary)') &&
    !e.matches('textarea,select')).map(e => [e.tagName,e.textContent.trim().slice(0,32),e.scrollWidth-e.clientWidth]);
  return {spill:document.documentElement.scrollWidth-innerWidth,problems,clipped};
}
async function axe(page,path,width,state='rest') {
  const {violations,incomplete} = await new AxeBuilder({page}).withTags(axeTags).analyze();
  report.axe.push({path,width,state,
    violations:violations.map(v => [v.id,v.nodes.map(n=>[n.target,n.failureSummary])]),
    manual:incomplete.map(i => [i.id,i.nodes.length])});
}
for (const name of engines) {
  const browser = await launch(name);
  report.engines.push({name,version:browser.version()});
  try {
    const ctx = await context(browser,base);
    const p = await ctx.newPage();
    p.on('pageerror',err => report.errors.push({name,url:p.url(),error:err.message}));
    for (const width of [320,390,1440]) {
      await p.setViewportSize({width,height:width===320?568:width===390?844:900});
      for (const path of routes) {
        await visit(p,path);
        if (name === 'chromium' && width!==320) await axe(p,path,width);
        for (const [mode,content] of Object.entries(variants)) {
          const sheet = await p.addStyleTag({content});
          await p.evaluate(async () => {
            document.querySelectorAll('main details').forEach(d => d.open=true);
            await document.fonts.ready;
          });
          const result = await p.evaluate(inspect);
          report.checks.push({name,width,path,mode,...result});
          await sheet.evaluate(s => s.remove());
        }
      }
      if (name === 'chromium') {
        for (const selector of ['[data-menu] summary:visible','header [data-call]','main details summary']) {
          const state = await ctx.newPage();
          await state.setViewportSize(p.viewportSize());
          await visit(state,'/');
          await state.locator(selector).first().click();
          await axe(state,'/',width,selector);
          await state.close();
        }
      }
      await save(output,report);
      console.log(name,width,'done');
    }
    await ctx.close();
    for (const reducedMotion of ['reduce','no-preference']) {
      const mobile = await context(browser,base,{viewport:{width:390,height:844},isMobile:name!=='firefox',hasTouch:true,reducedMotion});
      const phone = await mobile.newPage();
      await visit(phone,'/');
      const menu = phone.locator('details.mobile-menu');
      const paths = await menu.locator('.menu-list a').evaluateAll(links => links.map(a => a.getAttribute('href')));
      if (paths.length !== 9) throw Error('Expected nine mobile destinations');
      for (const path of paths) {
        await visit(phone,'/');
        await menu.locator('summary').tap();
        await menu.locator('a[href="'+path+'"]').tap({timeout:4000});
        const ok = await phone.waitForURL(new URL(path,base).href,{timeout:3500}).then(()=>true,()=>false);
        report.touch.push({name,reducedMotion,path,ok});
      }
      await mobile.close();
      await save(output,report);
    }
  } finally { await browser.close(); }
}
const issues = [
  ...report.errors,...report.checks.filter(x=>x.spill>1||x.problems.length||x.clipped.length),
  ...report.axe.filter(x=>x.violations.length),...report.touch.filter(x=>!x.ok),
];
console.log('Cases for inspection',issues.length);
if (issues.length) process.exitCode=1;
