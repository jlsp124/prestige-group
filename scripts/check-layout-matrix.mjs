import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { chromium, webkit } from '@playwright/test';

const [address = 'http://127.0.0.1:4321/', output = 'cook/audits/layout-matrix.json'] = process.argv.slice(2);
const origin = new URL(address);
if (!['127.0.0.1', 'localhost', '[::1]'].includes(origin.hostname)) {
  throw new Error('Use the local Prestige preview URL.');
}

const sitemap = await fetch(new URL('/sitemap.xml', origin));
if (!sitemap.ok) throw new Error('The local sitemap was unavailable.');
const paths = Array.from((await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g), ([, value]) => new URL(value).pathname);
if (paths.length !== 30 || new Set(paths).size !== 30) throw new Error('Expected 30 distinct content routes.');

const sizes = [[320, 730], [375, 812], [390, 844], [402, 874], [430, 932], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]];
const engines = [
  { name: 'Chromium', launcher: chromium, launch: {
    channel: process.platform === 'win32' && !process.env.PRESTIGE_TEST_BROWSER ? 'chrome' : undefined,
    executablePath: process.env.PRESTIGE_TEST_BROWSER,
  } },
  { name: 'WebKit', launcher: webkit, launch: { executablePath: process.env.PRESTIGE_TEST_WEBKIT } },
];
const results = [];
const failures = [];

for (const engine of engines) {
  const browser = await engine.launcher.launch(engine.launch);
  let checked = 0;
  try {
    const context = await browser.newContext({ reducedMotion: 'reduce', serviceWorkers: 'block' });
    await context.route('**/*', (route) => (
      new URL(route.request().url()).origin === origin.origin ? route.continue() : route.abort()
    ));
    const page = await context.newPage();
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      for (const path of paths) {
        const route = engine.name + ' ' + width + ' ' + path;
        try {
          const navigation = await page.goto(new URL(path, origin).href, { waitUntil: 'load' });
          if (navigation?.status() !== 200) failures.push({ route, issue: 'HTTP ' + navigation?.status() });

          const observations = await page.evaluate(async () => {
            await document.fonts.ready;
            const heading = document.querySelector('main h1');
            const rect = heading?.getBoundingClientRect();
            const photo = document.querySelector('main .hero img[fetchpriority="high"]');
            const actions = Array.from(document.querySelectorAll('[data-service]'));
            return {
              overflow: document.documentElement.scrollWidth - innerWidth,
              titleCount: document.querySelectorAll('main h1').length,
              titleLeft: rect?.left,
              titleRight: rect?.right,
              heroImage: photo ? photo.complete && photo.naturalWidth > 0 : true,
              homeAction: Math.max(0,...actions.map(action => action.getBoundingClientRect().bottom)),
            };
          });
          if (observations.overflow > 1 || observations.titleCount !== 1 || observations.titleLeft < -1 ||
              observations.titleRight > width + 1 || !observations.heroImage || observations.homeAction > height) {
            failures.push({ route, observations });
          }
          checked++;
        } catch (error) {
          failures.push({ route, issue: error.message });
        }
      }
    }
    results.push({ engine: engine.name, browser: browser.version(), checked });
    console.log(engine.name + ' checked ' + checked + ' route and viewport combinations');
  } finally {
    await browser.close();
  }
}

const target = resolve(output);
await mkdir(dirname(target), { recursive: true });
await writeFile(target, JSON.stringify({ sizes, results, failures }, null, 2) + '\n');
if (failures.length) {
  console.error(failures.length + ' observations need review. See ' + target);
  process.exitCode = 1;
}
