// Browser checks run on an isolated, locally built copy. Never follow sales links.
import { chromium, firefox, webkit } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { expectedRoutes } from '../tests/route-inventory.ts';

export const missing = '/invalid-location/';
export const routes = [...expectedRoutes, missing];
export const sizes = [
  [320,568],[375,812],[390,844],[393,852],[430,932],[768,1024],[1024,768],[1280,720],
  [1440,900],[1920,1080],[2560,1440],[568,320],[844,390],[1366,600],
];
export const engines = (process.env.AUDIT_BROWSERS || 'chromium,webkit,firefox').split(',');
export const lab = 'cook/checkpoints/local';
export function local(address = 'http://127.0.0.1:4321/') {
  const url = new URL(address);
  if (!['127.0.0.1','localhost','[::1]'].includes(url.hostname)) throw Error('Use a loopback preview');
  return url.origin;
}
export function launch(name = 'chromium', options = {}) {
  const launcher = {chromium, webkit, firefox}[name];
  if (!launcher) throw Error('Unknown browser ' + name);
  const executablePath = name === 'chromium' ? process.env.PRESTIGE_TEST_BROWSER :
    name === 'webkit' ? process.env.PRESTIGE_TEST_WEBKIT : undefined;
  const channel = name === 'chromium' && process.platform === 'win32' && !executablePath ? 'chrome' : undefined;
  return launcher.launch({executablePath,channel,...options});
}
export async function context(browser, baseURL, options = {}) {
  const ctx = await browser.newContext({baseURL,serviceWorkers:'block',reducedMotion:'reduce',...options});
  await ctx.route('**/*',r => new URL(r.request().url()).origin === baseURL ? r.continue() : r.abort());
  return ctx;
}
export async function save(file, result) {
  await mkdir(dirname(file), {recursive:true});
  await writeFile(file, JSON.stringify(result,null,2)+'\n');
}
export async function visit(page, path) {
  const response = await page.goto(path,{waitUntil:'load'});
  if (response?.status() !== (path === missing ? 404 : 200)) throw Error(path + ' HTTP ' + response?.status());
  await page.evaluate(async () => { await document.fonts.ready; });
}
