// Test device insets, rotation during interaction, forced colours, script/network
// failures and unbroken maximum-length worksheet values on a private preview.
import {context,lab,launch,local,save,visit} from './preview-audit.mjs';
import {resolve} from 'node:path';
import {mkdir} from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';

const base = local(process.argv[2]);
const out = resolve(lab,'resilience');
await mkdir(out,{recursive:true});
const browser = await launch();
const checks = [], errors = [], manual = [];
function test(name,ok,info) {
  (ok?checks:errors).push({name,info});
  if (!ok) console.error(name,info);
}
const portrait = {width:390,height:844};
const landscape = {width:844,height:390};
const mobile = {viewport:portrait,isMobile:true,hasTouch:true,deviceScaleFactor:2};
const shot = (page,name) => page.screenshot({path:resolve(out,name+'.png'),scale:'css'});
const fits = page => page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
try {
  const ctx = await context(browser,base,mobile);
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  p.on('pageerror',e=>errors.push(e.message));
  async function rotate(viewport) {
    const insets = viewport === portrait ? {top:48,bottom:34,left:0,right:0} : {top:0,bottom:21,left:54,right:54};
    await p.setViewportSize(viewport);
    await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets});
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const bounds = await p.evaluate(()=>{
      const banner=document.querySelector('header');
      const r=document.querySelector('.masthead__inner').getBoundingClientRect();
      return [parseFloat(getComputedStyle(banner).paddingTop),r.left,innerWidth-r.right];
    });
    test('Display insets',bounds[0]>=insets.top && bounds[1]>=insets.left-1 && bounds[2]>=insets.right-1 && await fits(p),bounds);
  }
  await visit(p,'/');
  await rotate(portrait);
  await shot(p,'inset');
  const menu = p.locator('.mobile-menu');
  await menu.locator('summary').tap();
  await rotate(landscape);
  await shot(p,'turn');
  test('Open menu survived rotation',await menu.locator('.menu-list').isVisible());
  await p.locator('.quote-direct').tap();
  await p.waitForURL('**/quote/');
  await rotate(portrait);
  await p.locator('header [data-call]').tap();
  await rotate(landscape);
  await shot(p,'landscape-call');
  const dialog = await p.locator('dialog').boundingBox();
  test('Phone sheet safe area',dialog.x>=54 && dialog.x+dialog.width<=791 && dialog.y+dialog.height<=370,dialog);
  await rotate(portrait);
  await shot(p,'portrait-call');
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>!history.state?.prestigeCall);
  let requests=0;
  p.on('request',()=>requests++);
  await p.locator('#quote-name').fill('A'.repeat(100));
  await p.locator('#quote-email').fill('t'.repeat(62)+'@example.test');
  await p.locator('#quote-service [value=security]').check();
  await p.locator('#quote-city').fill('B'.repeat(100));
  await p.locator('#quote-details').fill('x'.repeat(1200));
  await p.locator('.quote-submit-row button').tap();
  for (const viewport of [portrait,landscape,{width:320,height:568}]) {
    await p.setViewportSize(viewport);
    await p.locator('#quote-preview-title').scrollIntoViewIfNeeded();
    const visible = await p.locator('[data-quote-value="quote-details"]').innerText();
    test('Long preview '+viewport.width,await fits(p) && visible.length===1200);
    await shot(p,'worksheet-'+viewport.width);
  }
  await p.locator('[data-quote-clear]').tap();
  test('Local only',requests===0 && await p.locator('#quote-details').inputValue()==='',requests);
  await ctx.close();
  const failed = await context(browser,base,mobile);
  const f = await failed.newPage();
  await f.route('**/*',async r => {
    const type = r.request().resourceType();
    if (type === 'document' && new URL(r.request().url()).origin===base) {
      const response = await r.fetch();
      return r.fulfill({response,headers:{...response.headers(),'content-security-policy':"script-src 'none'"}});
    }
    return ['script','image','media','font'].includes(type)?r.abort():r.fallback();
  });
  for (const path of ['/','/monitoring/','/quote/','/support/','/answering/locations/']) {
    await visit(f,path);
    const id = path.split('/').filter(Boolean).at(-1)||'home';
    test('Blocked assets '+path,await fits(f) && await f.locator('h1').isVisible() && await f.locator('header .support-link').isVisible());
    await shot(f,'failed-'+id);
    if (path==='/') {
      await f.locator('.mobile-menu summary').tap();
      test('Native menu links',await f.locator('.mobile-menu a').first().isVisible());
    }
    if (path==='/quote/') test('Form unavailable',await f.locator('#quote-email').isDisabled() && await f.locator('.quote-noscript').isVisible());
    if (path==='/support/') test('Contact directory',await f.locator('main a[href^="tel:"]:visible').count()>=4 && !await f.locator('#provider-search').isVisible());
    if (path==='/answering/locations/') test('Location list',await f.locator('.directory-results li a:visible').count()===12 && !await f.locator('#answering-city-search').isVisible());
  }
  await failed.close();
  const forced = await context(browser,base,{viewport:portrait,forcedColors:'active'});
  const fc = await forced.newPage();
  for (const [path,target,label] of [
    ['/','.mobile-menu summary','menu'],['/','input[name="setting"]:checked','choices'],
    ['/answering/','input[name="call-example"]:checked','urgent'],['/quote/','#quote-city','field'],
  ]) {
    await visit(fc,path);
    await fc.keyboard.press('Tab');
    await fc.locator(target).focus();
    if (label==='menu') await fc.keyboard.press('Enter');
    if (['urgent','choices'].includes(label)) await fc.keyboard.press('ArrowRight');
    await shot(fc,'forced-'+label);
    test('High contrast '+label,await fits(fc) && await fc.evaluate(()=>document.activeElement.matches(':focus-visible')));
  }
  await forced.close();
  const c = await context(browser,base,{viewport:portrait});
  const ax = await c.newPage();
  for(const path of ['/','/monitoring/','/worker-safety/','/quote/','/answering/locations/']) {
    await visit(ax,path);
    const result = await new AxeBuilder({page:ax}).withRules(['aria-prohibited-attr']).analyze();
    for (const r of result.incomplete) manual.push({path,targets:r.nodes.map(n=>n.target)});
    test('ARIA usage '+path,!result.violations.length);
  }
  await c.close();
} finally {
  await browser.close();
  await save(resolve(out,'results.json'),{checks,errors,manual});
}
console.log(checks.length,'passed',errors.length,'need review');
if (errors.length) process.exitCode=1;
