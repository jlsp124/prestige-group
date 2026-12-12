import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { chromium } from '@playwright/test';

const [address = 'http://127.0.0.1:4321/', destination = 'cook/audits/local-performance.json'] = process.argv.slice(2);
const site = new URL(address);
if (!['127.0.0.1', 'localhost', '[::1]'].includes(site.hostname)) {
  throw new Error('Use a loopback preview for the local browser measurements.');
}

const cases = [
  { name: 'home-desktop', path: '/', viewport: { width: 1440, height: 900 }, mobile: false },
  { name: 'home-phone', path: '/', viewport: { width: 390, height: 844 }, mobile: true },
  { name: 'quote-phone', path: '/quote/', viewport: { width: 390, height: 844 }, mobile: true },
];
const browser = await chromium.launch({
  channel: process.platform === 'win32' && !process.env.PRESTIGE_TEST_BROWSER ? 'chrome' : undefined,
  executablePath: process.env.PRESTIGE_TEST_BROWSER,
});
const samples = [];

try {
  for (const scenario of cases) {
    for (let sample = 1; sample <= 3; sample++) {
      const context = await browser.newContext({
        viewport: scenario.viewport,
        isMobile: scenario.mobile,
        hasTouch: scenario.mobile,
        deviceScaleFactor: scenario.mobile ? 2 : 1,
        serviceWorkers: 'block',
      });

      try {
        const page = await context.newPage();
        const cdp = await context.newCDPSession(page);
        await cdp.send('Network.enable');
        await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
        if (scenario.mobile) {
          await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
          await cdp.send('Network.emulateNetworkConditions', {
            offline: false,
            latency: 150,
            downloadThroughput: 200_000,
            uploadThroughput: 100_000,
          });
        }

        await page.addInitScript(() => {
          window.prestigeTiming = { lcp: null, layoutShifts: [], events: [] };
          for (const type of ['largest-contentful-paint', 'layout-shift', 'event']) {
            const observer = new PerformanceObserver((list) => {
              for (const entry of list.getEntries()) {
                if (type === 'largest-contentful-paint') {
                  window.prestigeTiming.lcp = { time: entry.startTime, url: entry.url, tag: entry.element?.tagName };
                } else if (type === 'layout-shift' && !entry.hadRecentInput) {
                  window.prestigeTiming.layoutShifts.push({ time: entry.startTime, value: entry.value });
                } else if (type === 'event' && entry.interactionId) {
                  window.prestigeTiming.events.push({ event: entry.name, duration: entry.duration, id: entry.interactionId });
                }
              }
            });
            observer.observe({ type, buffered: true, ...(type === 'event' ? { durationThreshold: 16 } : {}) });
          }
        });

        await page.goto(new URL(scenario.path, site).href, { waitUntil: 'load' });
        // Include font layout and the early settling period in the load snapshot.
        await page.evaluate(() => new Promise((done) => setTimeout(done, 1650)));
        const load = await page.evaluate(() => {
          const resources = performance.getEntriesByType('resource');
          const hero = document.querySelector('[data-camera-image]');
          const selected = resources.find((resource) => resource.name === hero?.currentSrc);
          const navigation = performance.getEntriesByType('navigation')[0];
          let maximumShift = 0;
          let windowStart = -Infinity;
          let lastShift = -Infinity;
          let shiftWindow = 0;
          for (const shift of window.prestigeTiming.layoutShifts) {
            if (shift.time - lastShift >= 1000 || shift.time - windowStart >= 5000) {
              windowStart = shift.time;
              shiftWindow = 0;
            }
            shiftWindow += shift.value;
            maximumShift = Math.max(maximumShift, shiftWindow);
            lastShift = shift.time;
          }
          return {
            lcp: window.prestigeTiming.lcp,
            cls: maximumShift,
            hero: selected && {
              path: new URL(selected.name).pathname,
              encodedBytes: selected.encodedBodySize,
              transferBytes: selected.transferSize,
            },
            transferredBytes: resources.reduce((bytes, resource) => bytes + resource.transferSize, navigation.transferSize),
            resourceCount: resources.length,
          };
        });

        if (scenario.path === '/') {
          if (scenario.mobile) {
            const menu = page.locator('.mobile-menu summary');
            await menu.click();
            await menu.click();
          }
          await page.locator('.find-service').click();
          await page.waitForURL('**/#services');
        } else {
          await page.locator('main select').first().selectOption({ index: 1 });
          await page.getByRole('button', { name: /preview quote request/i }).click();
        }
        await page.evaluate(() => new Promise((done) => setTimeout(done, 120)));
        const interactions = await page.evaluate(() => window.prestigeTiming.events);
        samples.push({ name: scenario.name, sample, viewport: scenario.viewport, load, interactions });
      } finally {
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
}

const report = resolve(destination);
await mkdir(dirname(report), { recursive: true });
await writeFile(report, JSON.stringify({
  origin: site.origin,
  browser: browser.version(),
  method: 'Cold loopback loads. Mobile uses 4× CPU, 150ms latency and 200,000 bytes/s down. Event Timing entries are local samples at or above 16ms, not field INP.',
  samples,
}, null, 2) + '\n');
console.log(report);
