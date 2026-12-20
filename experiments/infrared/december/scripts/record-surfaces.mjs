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
    addMarker('Intro finished');
    await network.send('Network.emulateNetworkConditions', {
      offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1,
    });
    await network.detach();
    await settle(800);
    const menu = async (path) => {
      if(path==='/quote/'&&await page.locator('.quote-direct').isVisible()){
        await navigate(page.locator('.quote-direct'),path);
        addMarker('Quick quote');
        await settle(1250);
        return;
      }
      await activate(page.locator('summary[aria-label=Menu]'));
      addMarker('Navigation');
      await settle(940);
      await navigate(page.locator('.menu-list a[href="'+path+'"]'),path);
      addMarker('Navigation destination');
      await settle(1260);
    };
    if (!profile.isMobile) {
      await page.mouse.move(1035,380,{steps:20});
      await page.mouse.move(421,590,{steps:28});
      await settle(520);
      for (const service of ['security','answering','safety','monitoring']) {
        await page.locator('[data-service='+service+']').hover();
        addMarker('Lens preview of '+service);
        await settle(service==='security'?1720:1250);
      }
    }
    await navigate(page.locator('[data-service=monitoring]'),'/monitoring/');
    addMarker('Monitoring');
    await settle(1350);
    const target = page.locator('#response');
    await target.evaluate(node=>node.scrollIntoView({behavior:'smooth',block:'start'}));
    await settle(1800);
    addMarker('Example alarm');
    for (const key of ['alert','review','plan']) {
      await activate(page.locator('[data-station-nav] a[href="#alarm-'+key+'"]'));
      addMarker(key);
      await settle(1250);
    }
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'smooth'}));
    await settle(1050);
    await activate(page.locator('header [data-call]'));
    addMarker('Direct contact numbers');
    await settle(1720);
    await activate(page.locator('.call-close'));
    await settle(580);
    await menu('/answering/');
    await activate(page.locator('.call-option').last());
    addMarker('Urgent call example');
    await settle(1600);
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'smooth'}));
    await settle(750);
    await home();
    await settle(870);
    await navigate(page.locator('[data-service=security]'),'/security/');
    addMarker('Security');
    await settle(1200);
    if (!profile.isMobile) {
      for (const key of ['wiring','equipment']) {
        await page.locator('[data-security-choice='+key+']').hover();
        await settle(1150);
      }
      await page.mouse.move(740,148);
    }
    await menu('/worker-safety/');
    await page.locator('.shift-example summary').evaluate(node=>node.scrollIntoView({behavior:'smooth',block:'center'}));
    await settle(1000);
    await activate(page.locator('.shift-example summary'));
    addMarker('Missed check-in');
    await settle(1400);
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'smooth'}));
    await settle(870);
    await navigate(page.locator('header a[href="/support/"]').first(),'/support/');
    addMarker('Support');
    await settle(880);
    await page.locator('[data-provider-input]').pressSequentially('Replay',{delay:125});
    addMarker('Provider match');
    await settle(1550);
    await menu('/quote/');
    const form=page.locator('[data-quote-demo]');
    await form.locator('#quote-service').selectOption('security');
    await settle(920);
    await activate(form.locator('button[type=submit]'));
    addMarker('Local validation');
    await settle(1500);
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'smooth'}));
    await settle(950);
    await home();
    addMarker('Return visit');
    await settle(1600);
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
