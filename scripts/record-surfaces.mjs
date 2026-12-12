import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';

const [address = 'http://127.0.0.1:4321/', folder = 'cook/recordings/surfaces'] = process.argv.slice(2);
const origin = new URL(address);
if (!['127.0.0.1', 'localhost', '[::1]'].includes(origin.hostname)) {
  throw new Error('Record only the local Prestige website.');
}

const directory = resolve(folder);
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({
  channel: process.platform === 'win32' && !process.env.PRESTIGE_TEST_BROWSER ? 'chrome' : undefined,
  executablePath: process.env.PRESTIGE_TEST_BROWSER,
});
const report = [];

try {
  for (const profile of [
    { name: 'desktop', viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false },
    { name: 'phone', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  ]) {
    const { name, ...options } = profile;
    const context = await browser.newContext({ ...options, recordVideo: { dir: directory, size: profile.viewport } });
    await context.route('**/*', (route) => (
      new URL(route.request().url()).origin === origin.origin ? route.continue() : route.abort()
    ));
    const page = await context.newPage();
    const video = page.video();
    const started = Date.now();
    const events = [];
    const addMarker = (event) => events.push({ ms: Date.now() - started, event, path: new URL(page.url()).pathname });
    const settle = (ms=1300) => new Promise((done) => setTimeout(done, ms));
    page.setDefaultTimeout(8000);
    const activate = (control) => profile.isMobile ? control.tap() : control.click();
    const navigate = async (control, path) => {
      await Promise.all([
        page.waitForURL(new URL(path, origin).href, { waitUntil: 'domcontentloaded' }),
        activate(control),
      ]);
    };
    const home = () => navigate(page.getByRole('banner').getByRole('link', { name: 'Prestige Group', exact: true }), '/');

    // Record a real cold response at a controlled bandwidth, including image decode.
    const network = await context.newCDPSession(page);
    await network.send('Network.enable');
    await network.send('Network.emulateNetworkConditions', {
      offline: false, latency: 120, downloadThroughput: 360000, uploadThroughput: 140000,
    });
    await page.goto(origin.href, { waitUntil: 'domcontentloaded' });
    addMarker('Home DOM available, 120ms latency and 360 kB/s down');
    await page.locator('[data-optics][data-ready]').waitFor({state:'attached'});
    addMarker('Camera decoded');
    await network.send('Network.emulateNetworkConditions', {
      offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1,
    });
    await network.detach();
    await settle(1550);
    if (profile.isMobile) {
      await page.locator('.mobile-menu summary').tap();
      addMarker('Mobile menu opened');
      await settle();
      await page.keyboard.press('Escape');
      addMarker('Mobile menu closed');
    } else {
      await page.locator('.desktop-nav a[href="/quote/"]').hover();
      addMarker('Quote action pointer feedback');
      await settle();
    }

    addMarker('Native scroll into the lens');
    await page.evaluate(async () => {
      const end = document.querySelector('#services').getBoundingClientRect().top + scrollY;
      await new Promise(done => {
        const start = performance.now();
        function advance(time) {
          const step = Math.min(1, Math.max(0,(time-start)/3200));
          scrollTo(0,end * (.5-.5*Math.cos(Math.PI*step)));
          if (step < 1) requestAnimationFrame(advance);
          else done();
        }
        requestAnimationFrame(advance);
      });
    });
    addMarker('Homepage service index reached');
    if (!profile.isMobile) await page.locator('.service-index li a').first().hover();
    await settle();
    await navigate(page.locator('.service-index a[href="/security/"]'), '/security/');
    addMarker('Security overview opened');
    await settle();
    await navigate(page.getByRole('main').locator('a[href="/security/alarm-systems/"]').first(), '/security/alarm-systems/');
    addMarker('Alarm systems detail opened');
    await activate(page.locator('.detail-faq summary').first());
    addMarker('Service question opened');
    await settle();
    await home();
    const service = (path) => navigate(page.locator('#services a[href="' + path + '"]'), path);
    const jump = () => navigate(page.locator('.find-service'), '/#services');
    await jump();
    await service('/monitoring/');
    addMarker('Monitoring overview reached');
    await settle();

    await activate(page.locator('[data-response-step="setup"]'));
    await page.locator('[data-response-stage][data-response-active="setup"]').waitFor();
    addMarker('Installation chapter selected');
    await settle();

    await activate(page.locator('[data-response-step="signals"]'));
    await page.locator('[data-response-stage][data-response-active="signals"]').waitFor();
    addMarker('Signal verification chapter selected');
    await settle();
    await activate(page.locator('[data-response-step="contact"]'));
    await page.locator('[data-response-stage][data-response-active="contact"]').waitFor();
    addMarker('Designated contact chapter selected');
    await settle();

    await home();
    await jump();
    await service('/worker-safety/');
    addMarker('Workforce safety overview reached');
    await settle();
    await home();
    await jump();
    await service('/answering/');
    addMarker('Telephone answering overview reached');
    await settle();
    const finder = page.locator('.market-finder');
    await activate(finder.locator('summary').filter({ hasText: 'Saskatchewan' }));
    addMarker('Saskatchewan market list opened');
    await settle();
    await navigate(finder.getByRole('link', { name: 'See all answering locations' }), '/answering/locations/');
    addMarker('Answering directory opened');
    await page.locator('#answering-city-search').pressSequentially('Regina',{delay:110});
    addMarker('Regina result located');
    await settle();
    await navigate(page.getByRole('main').locator('a[href="/answering/locations/regina/"]').first(), '/answering/locations/regina/');
    addMarker('Regina detail opened');
    await settle();

    await navigate(page.locator('header a[href="/support/"]:visible'), '/support/');
    addMarker('Customer support opened');
    await navigate(page.getByRole('link', { name: 'Find your provider', exact: true }), '/support/#provider-contacts');
    addMarker('Provider contact directory reached');
    await settle();
    await navigate(page.locator('header a[href="/quote/"]:visible'), '/quote/');
    addMarker('Quote demonstration opened');
    await settle();
    const form = page.locator('form[data-quote-demo]');
    const preview = form.getByRole('button', { name: 'Preview quote request' });
    await activate(preview);
    addMarker('Quote validation shown');
    await settle();
    await form.getByLabel('Full name').fill('Preview Visitor');
    await form.getByLabel('Email address').fill('visitor@example.test');
    await form.getByLabel('Service', { exact: true }).selectOption('security');
    await form.getByLabel('City', { exact: true }).fill('Kamloops');
    await form.getByLabel('Project details').fill('Monitoring for a second site.');
    await activate(preview);
    addMarker('Quote demonstration result shown');
    await form.getByRole('heading', { name: 'Request details' }).scrollIntoViewIfNeeded();
    await settle();
    await form.locator('[data-quote-clear]').click();
    await settle(550);
    await page.goto(new URL('/missing-preview-route/', origin).href);
    addMarker('Custom 404 shown');
    await settle();
    await navigate(page.getByRole('main').getByRole('link', { name: 'Find a service' }), '/#services');
    addMarker('Service index reached from 404');
    await settle();

    await context.close();
    const file = resolve(directory, name + '.webm');
    await video?.saveAs(file);
    await video?.delete();
    report.push({ profile, file: name + '.webm', events });
  }
} finally {
  await browser.close();
}

await writeFile(resolve(directory, 'timeline.json'), JSON.stringify(report, null, 2) + '\n');
