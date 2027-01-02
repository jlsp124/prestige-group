import AxeBuilder from "@axe-core/playwright";
import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { expectedRoutes, sourceRoutes } from "./route-inventory.ts";

const directory = "/answering/locations/";
const divisions = ["/security/", "/monitoring/", "/answering/", "/worker-safety/"];
const viewportWidths = [320, 375, 390, 393, 402, 430, 768, 1024, 1280, 1440, 1920, 2560];

function localPath(pathname: string) {
  return pathname.endsWith("/") ? pathname : `${pathname}/`;
}

async function measureLayout(page: Page) {
  return page.evaluate(() => ({
    documentWidth: document.documentElement.scrollWidth,
    viewportWidth: window.innerWidth,
    scrollTargets: Array.from(document.querySelectorAll("body *")).filter((element) => {
      const box = element.getBoundingClientRect();
      const styles = window.getComputedStyle(element);
      return styles.position !== "fixed" && styles.visibility !== "hidden" &&
        box.width > 0 && box.right > innerWidth + 1;
    }).slice(0, 6).map((element) => `${element.tagName}.${element.className}`),
  }));
}

async function blockOffSite(context: BrowserContext, baseURL?: string) {
  const host = new URL(baseURL ?? "http://127.0.0.1").host;
  await context.route("**/*", async (route) => {
    if (new URL(route.request().url()).host === host) {
      await route.continue();
    } else {
      await route.abort();
    }
  });
}

test.beforeEach(async ({ context, baseURL }) => {
  await blockOffSite(context, baseURL);
});

test("all 30 pages render with descriptive metadata, one h1 and valid internal links", async ({ page }) => {
  test.setTimeout(75_000);
  const titleToPath = new Map<string, string>();
  const idsByPath = new Map<string, Set<string>>();
  const references: { from: string; pathname: string; hash: string }[] = [];
  const responsiveImages = new Set<string>();
  const pageErrors: string[] = [];
  const failedAssets: string[] = [];

  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400) failedAssets.push(`${response.status()} ${response.url()}`);
  });

  for (const path of expectedRoutes) {
    const response = await page.goto(path, { waitUntil: "load" });
    expect(response?.status(), path).toBe(200);

    const current = await page.evaluate(() => ({
      title: document.title.trim(),
      description: document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content.trim(),
      robots: document.querySelector<HTMLMetaElement>('meta[name="robots"]')?.content.toLowerCase().split(/\s*,\s*/),
      lang: document.documentElement.lang,
      ids: Array.from(document.querySelectorAll("[id]"), (element) => element.id),
      localLinks: Array.from(document.querySelectorAll<HTMLAnchorElement>("a[href]"), (element) => new URL(element.href))
        .filter((url) => url.origin === location.origin)
        .map((url) => ({ pathname: url.pathname, hash: url.hash })),
      imageMissingAlt: Array.from(document.images).filter((image) => !image.hasAttribute("alt")).length,
      responsiveImages: [document, ...Array.from(document.querySelectorAll("template")).map((template) => template.content)]
        .flatMap((area) => Array.from(area.querySelectorAll("img[src], picture > source[srcset]")))
        .flatMap((element) => {
          const src = element.getAttribute("src");
          return src ? [src] : (element.getAttribute("srcset") ?? "").split(",").map((entry) => entry.trim().split(/\s+/)[0]);
        })
        .filter((src) => src && !src.startsWith("data:"))
        .map((src) => new URL(src, location.href).href),
      failedEagerImages: Array.from(document.images).filter((image) =>
        image.loading !== "lazy" && (!image.complete || image.naturalWidth === 0)
      ).map((image) => image.currentSrc),
    }));

    expect(current.title.length, path).toBeGreaterThan(7);
    expect(titleToPath.has(current.title), `${path} shares ${current.title} with ${titleToPath.get(current.title)}`).toBe(false);
    titleToPath.set(current.title, path);
    expect(current.description?.length, path).toBeGreaterThan(28);
    expect(current.lang, path).toMatch(/^en(?:-[A-Z]{2})?$/);
    expect(current.robots, path).toContain("noindex");
    await expect(page.getByRole("heading", { level: 1 }), path).toHaveCount(1);
    await expect(page.getByRole("main"), path).toHaveCount(1);
    expect(new Set(current.ids).size, `Duplicate id at ${path}`).toBe(current.ids.length);
    expect(current.imageMissingAlt, path).toBe(0);
    expect(current.failedEagerImages, path).toEqual([]);
    idsByPath.set(path, new Set(current.ids));
    current.responsiveImages.forEach((url) => responsiveImages.add(url));
    references.push(...current.localLinks.map((link) => ({ from: path, ...link })));
  }

  for (const link of references) {
    const path = localPath(link.pathname);
    const target = idsByPath.get(path);
    expect(target, `Missing destination ${link.pathname} at ${link.from}`).toBeDefined();
    if (link.hash.length > 1) {
      expect(target?.has(decodeURIComponent(link.hash.slice(1))), `Missing fragment ${link.hash} at ${path} from ${link.from}`).toBe(true);
    }
  }
  const previewOrigin = new URL(page.url()).origin;
  for (const url of responsiveImages) {
    expect(new URL(url).origin, `Off-site image request ${url}`).toBe(previewOrigin);
    const image = await page.request.head(url);
    expect(image.ok(), url).toBe(true);
    expect(image.headers()["content-type"], url).toMatch(/^image\//);
  }
  expect(pageErrors).toEqual([]);
  expect(failedAssets).toEqual([]);
});

test("answering directory exposes every named regional market as a working route", async ({ page }) => {
  await page.goto(directory);
  const markets = sourceRoutes.filter((path) => path.startsWith(directory) && path !== directory);
  expect(markets).toHaveLength(12);
  for (const path of markets) {
    const link = page.getByRole("main").locator(`a[href="${path}"]`).first();
    await expect(link, path).toBeVisible();
    await expect(link, path).toHaveAccessibleName(/\p{L}+/u);
  }
  await page.getByRole("main").locator(`a[href="${directory}kamloops/"]`).first().click();
  await expect(page).toHaveURL(/\/answering\/locations\/kamloops\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/kamloops/i);
});

test("every primary choice is a first-screen tap target even with motion disabled", async ({ page }) => {
  await page.emulateMedia({ reducedMotion:"reduce" });
  for (const width of viewportWidths) {
    const height=width===320?568:width>=1024?768:844;
    await page.setViewportSize({width,height});
    await page.goto("/");
    await page.evaluate(()=>document.fonts.ready);
    for (const path of divisions) {
      const link=page.locator('.service-index a[href="'+path+'"]');
      await expect(link, path+" at "+width).toBeInViewport({ratio:.99});
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    expect((await measureLayout(page)).documentWidth).toBeLessThanOrEqual(width+1);
    await expect(page.locator('.opening__art canvas,[data-glass]')).toBeHidden();
  }
});

test('the borderless shortcuts and full service chooser fit below the header', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  for (const [width,height] of [[320,568],[375,667],[390,844],[768,1024],[1024,768],[1280,720],
    [1366,690],[1440,900],[1534,791],[1670,868],[1901,988],[2560,1080]]) {
    await page.setViewportSize({width,height});
    await page.evaluate(async () => { await document.fonts.ready; scrollTo(0,0); });
    const shortcuts = page.locator('.service-index');
    await expect(shortcuts).toHaveCSS('border-top-width','0px');
    await expect(shortcuts).toBeInViewport({ratio:.99});
    if (width >= 1024) {
      const bounds = await shortcuts.locator('a').evaluateAll(els => els.map(el => el.getBoundingClientRect()));
      expect(bounds.at(-1)!.right - bounds[0].left).toBeLessThan(width * .75);
      expect(Math.abs(width - bounds.at(-1)!.right - bounds[0].left)).toBeLessThan(2);
    }
    await page.locator('.opening .action').click();
    const top = await page.locator('.masthead').evaluate(el=>el.getBoundingClientRect().bottom);
    await expect(page.locator('.service-choice')).toHaveCount(4);
    const failed = await page.locator('.home-services :is(h2,a)').evaluateAll((els, inset) =>
      els.filter(el => {
        const r=el.getBoundingClientRect();
        return r.top < inset-1 || r.bottom > innerHeight+1 || r.height < 1;
      }).map(el=>el.textContent), top);
    expect(failed, width+' × '+height).toEqual([]);
  }
});

test('the service list stays text-only and the dropdown pairs each link with a photograph', async ({page})=>{
  await page.goto('/#services');
  for (const selector of ['.home-services', '.service-menu']) {
    const container = page.locator(selector);
    if (selector === '.service-menu') await container.locator('summary').click();
    for (const path of divisions) {
      const link = container.locator('a[href="'+path+'"]');
      await link.hover();
      await link.focus();
      await expect(link).toBeVisible();
      await expect(link).toHaveAccessibleName(/\w/);
    }
    await expect(container.locator('picture,img,canvas')).toHaveCount(0);
    await expect(container.locator('.menu-photo')).toHaveCount(selector === '.service-menu' ? 4 : 0);
  }
});

test('a fast wheel burst crosses sections gradually and still respects native input', async ({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/');
  await page.evaluate(()=>document.fonts.ready);
  const sample = (delayAt = 0) => page.evaluate(async delayAt=>{
    const area = document.querySelector('main')!;
    let time = performance.now();
    const wheel = (deltaY:number, extra:WheelEventInit = {}) => {
      const event = new WheelEvent('wheel',{deltaY,bubbles:true,cancelable:true,...extra});
      // Model a slow paint on either side of the peak without blocking the test host.
      time += deltaY === delayAt ? 380 : 12;
      Object.defineProperty(event,'timeStamp',{value:time});
      return area.dispatchEvent(event);
    };
    const native = [
      wheel(800,{ctrlKey:true}), wheel(800,{metaKey:true}), wheel(800,{deltaX:1000}),
      wheel(3,{deltaMode:WheelEvent.DOM_DELTA_LINE}), wheel(1,{deltaMode:WheelEvent.DOM_DELTA_PAGE}),
      wheel(120), wheel(-120),
    ];
    scrollTo(0,0);
    // Synthetic input does not have a default browser scroll. Apply only
    // deltas that the page explicitly left for the browser to consume.
    for (const delta of [38,125,226,345,450,480,432,391,340,277,195,132,80,60,42,20,9,4]) {
      if (wheel(delta)) scrollBy(0,delta);
    }
    const first = scrollY;
    const positions = [first];
    const start = performance.now();
    do {
      await new Promise(requestAnimationFrame);
      positions.push(scrollY);
    } while (positions.length < 6 || (positions.at(-6)! !== scrollY && performance.now()-start < 2500));
    const peak = Math.max(...positions.slice(1).map((y,i)=>y-positions[i]));
    return {native,reverse:wheel(-55),position:scrollY/innerHeight,first,peak,elapsed:performance.now()-start};
  },delayAt);
  const on=await sample();
  expect(on.native.every(Boolean) && on.reverse).toBe(true);
  expect(on.first).toBeLessThanOrEqual(120);
  expect(on.peak).toBeLessThan(90);
  expect(on.elapsed).toBeGreaterThan(350);
  expect(on.position).toBeGreaterThan(.72);
  expect(on.position).toBeLessThan(1.2);
  for(const delta of [480,432]) expect((await sample(delta)).position).toBeCloseTo(on.position, 2);
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.locator('html')).toHaveAttribute('data-effects','off');
  expect((await sample()).position).toBeGreaterThan(3);
});

test('reversing, grabbing the page and disabling motion cancel a pending glide',async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/');
  await page.evaluate(()=>document.fonts.ready);
  for (const action of ['reverse','pointer','preference']) {
    await page.evaluate(()=>scrollTo(0,0));
    await page.mouse.wheel(0,3200);
    await page.waitForFunction(()=>scrollY>100);
    const during=await page.evaluate(()=>scrollY);
    if(action==='reverse') {
      await page.mouse.wheel(0,-120);
      await expect.poll(()=>page.evaluate(()=>scrollY)).toBeLessThan(during);
    } else if(action==='pointer') {
      await page.mouse.down();
      await page.mouse.up();
    } else {
      await page.emulateMedia({reducedMotion:'reduce'});
      await expect(page.locator('html')).toHaveAttribute('data-effects','off');
    }
    const stopped=await page.evaluate(()=>scrollY);
    await page.waitForTimeout(400);
    expect(await page.evaluate(()=>scrollY)).toBe(stopped);
    expect(stopped).toBeLessThan(450);
  }
});

test('wheel input on a menu, a nested scroller or a native control never drives the page', async ({page})=>{
  await page.goto('/');
  await page.locator('.service-menu summary').click();
  const native = await page.evaluate(()=>{
    const box = document.createElement('div');
    box.style.cssText = 'overflow-y:auto;height:60px';
    box.innerHTML = '<div style="height:200px"></div>';
    document.body.append(box);
    const targets=[box.firstElementChild!,document.querySelector('.menu-list')!,document.querySelector('main input')!];
    const results=targets.map(el=>el.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:700})));
    box.remove();
    return results;
  });
  expect(native).toEqual([true,true,true]);
});

test('scrolling leaves only the masthead sticky and never changes a selection',async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/');
  await page.locator('#setting-1').check();
  await page.mouse.move(10,420);
  await page.mouse.wheel(0,-1000);
  await page.locator('#services').scrollIntoViewIfNeeded();
  await page.locator('#questions').scrollIntoViewIfNeeded();
  await expect(page.locator('#setting-1')).toBeChecked();
  await expect(page.locator('.masthead')).toHaveCSS('position','sticky');
  await expect(page.locator('main [data-pinned]')).toHaveCount(0);
  expect(await page.locator('main *').evaluateAll(nodes=>nodes.some(node=>
    ['sticky','fixed'].includes(getComputedStyle(node).position)))).toBe(false);
});

test("the entrance keeps core headings and actions available during early paint", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  for (const path of ["/", `${directory}kamloops/`]) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    const samples = await page.evaluate(async () => {
      const heading = document.querySelector("h1");
      const primary = document.querySelector('main .opening a.action, main .market-coverage a.primary-contact') ?? document.querySelector('header [data-call]');
      const observed = [];
      for (let frame = 0; frame < 14; frame++) {
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        observed.push([heading, primary].every((element) => {
          if (!element) return false;
          for (let current: Element | null = element; current; current = current.parentElement) {
            const styles = getComputedStyle(current);
            if (styles.display === "none" || styles.visibility === "hidden" || Number(styles.opacity) < 0.99) return false;
          }
          return true;
        }));
      }
      return observed;
    });
    expect(samples.every(Boolean), `Early paint at ${path}: ${samples.join(", ")}`).toBe(true);
  }
});

test("narrow layouts fit their content at normal and enlarged text sizes", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ["/", "/security/alarm-systems/", directory, directory + "regina/", "/support/", "/quote/"]) {
    await page.goto(path);
    const layout = await measureLayout(page);
    expect(layout.documentWidth, `${path}: ${layout.scrollTargets.join(", ")}`).toBeLessThanOrEqual(layout.viewportWidth + 1);
    await expect(page.getByRole("banner").getByRole("link", { name: "Support", exact: true })).toBeInViewport();
    await expect(page.getByRole("banner").getByRole("link", { name: "Call", exact: true })).toBeInViewport();
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await page.evaluate(() => document.fonts.ready);
    const enlarged = await measureLayout(page);
    expect(enlarged.documentWidth, `${path} enlarged: ${enlarged.scrollTargets.join(", ")}`).toBeLessThanOrEqual(enlarged.viewportWidth + 1);
  }
});

test("mobile navigation supports the skip link and Escape before opening a service", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: /skip to/i });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  const details = page.locator("details.mobile-menu");
  const menu = details.locator("summary");
  await expect(menu).toBeVisible();
  await expect(menu).toHaveAccessibleName(/menu/i);
  await menu.focus();
  await page.keyboard.press("Enter");
  await expect(details).toHaveJSProperty("open", true);
  await page.keyboard.press("Escape");
  await expect(details).toHaveJSProperty("open", false);
  await expect(menu).toBeFocused();

  await page.keyboard.press("Enter");
  await details.getByRole("link").last().focus();
  await page.keyboard.press("Tab");
  const serviceAction = page.locator('.opening__copy a[href="#services"]');
  await expect(serviceAction).toBeFocused();
  await expect(details).toHaveJSProperty("open", false);
  expect(await serviceAction.evaluate((link) => {
    const rect = link.getBoundingClientRect();
    return link.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
  })).toBe(true);

  await menu.focus();
  await page.keyboard.press("Enter");
  const serviceLink = page.getByRole("banner").locator('a[href="/security/"]').filter({ visible: true }).first();
  await expect(serviceLink).toBeVisible();
  await serviceLink.click();
  await expect(page).toHaveURL(/\/security\/$/);
});

test("the mobile menu opens by touch and closes on an outside press", async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: browser.browserType().name() !== "firefox",
  });
  try {
    await blockOffSite(context, baseURL);
    const page = await context.newPage();
    await page.goto("/");
    const menu = page.locator("details.mobile-menu");
    await menu.locator("summary").tap();
    await expect(menu).toHaveJSProperty("open", true);
    await page.touchscreen.tap(6, 820);
    await expect(menu).toHaveJSProperty("open", false);
    await menu.locator("summary").tap();
    await menu.locator('a[href="/worker-safety/"]').tap();
    await expect(page).toHaveURL(/\/worker-safety\/$/);
  } finally {
    await context.close();
  }
});

test("phone menu shares the motion setting with the footer and wide opening", async ({ page }) => {
  await page.setViewportSize({ width:390, height:844 });
  await page.emulateMedia({ reducedMotion:"no-preference" });
  await page.goto("/");
  const menu = page.locator(".mobile-menu");
  const opener = menu.locator("summary");
  const opening = page.locator(".opening [data-motion-toggle]");
  await expect(opening).toBeHidden();
  await expect(page.locator(".opening__commands .action")).toBeInViewport();
  await opener.click();
  const toggle = menu.locator("[data-motion-toggle]");
  await expect(toggle).toHaveAccessibleName("Motion on. Disable animations");
  await toggle.focus();
  await page.keyboard.press("Space");
  await expect(page.locator("html")).toHaveAttribute("data-effects","off");
  await expect(page.locator("footer [data-motion-toggle]")).toHaveAccessibleName("Motion off. Enable animations");
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
  await page.setViewportSize({ width:1440, height:900 });
  await expect(opening).toBeVisible();
  await expect(opening).toHaveAccessibleName("Motion off. Enable animations");
});

test("phone footer keeps each team reachable and protects focus on rotation", async ({ page }) => {
  const phone = { width:390, height:844 };
  const landscape = { width:844, height:390 };
  await page.setViewportSize(phone);
  await page.goto("/support/");
  const footer = page.locator("footer");
  const phones = footer.locator(".footer-phones");
  const numbers = phones.locator('a[href^="tel:"]');
  await expect(footer.locator("summary:visible")).toHaveCount(3);
  await expect(footer.locator("details[open]")).toHaveCount(0);
  await phones.locator("summary").press("Enter");
  await expect(phones.locator('a[href^="tel:"]:visible')).toHaveCount(4);
  await page.keyboard.press("Tab");
  await expect(numbers.first()).toBeFocused();
  await page.setViewportSize(landscape);
  await expect(footer.locator("summary:visible")).toHaveCount(0);
  await expect(footer.locator("details[open]")).toHaveCount(3);
  await page.setViewportSize(phone);
  await expect(footer.locator("details[open]")).toHaveCount(1);
  await expect(numbers.first()).toBeFocused();
  await phones.locator("summary").press("Space");
  await expect(numbers.first()).toBeHidden();
});

test("desktop menu and shared brand preserve service and quote navigation", async ({page})=>{
  await page.goto("/");
  const head=page.getByRole('banner');
  await expect(head.locator('a[href="/support/"]')).toBeVisible();
  await expect(head.getByRole('link',{name:'Get a quote',exact:true})).toBeVisible();
  await head.locator('.service-menu summary').click();
  await expect(head.getByRole('link',{name:"Get a quote",exact:true})).toHaveCount(1);
  await page.keyboard.press('Escape');
  await head.getByRole('link',{name:"Get a quote",exact:true}).click();
  await expect(page).toHaveURL(/\/quote\/$/);
  const brand=head.getByRole('link',{name:"Prestige Group",exact:true});
  await expect(brand).toHaveAttribute('href','/');
  await expect(brand.locator('.brand__text')).toHaveText('Prestige Group');
  await expect(brand.locator('img,svg,.brand__shield')).toHaveCount(0);
  await brand.click();
  await expect(page).toHaveURL(/\/$/);
});

test("call dialog has four named numbers, closes on Escape and restores history",async ({page})=>{
  await page.goto("/monitoring/");
  const open=page.locator('header [data-call]');
  const dlg=page.getByRole('dialog');
  await open.focus();await page.keyboard.press('Enter');
  await expect(dlg).toHaveAccessibleName('Call a service team');
  await expect(dlg.locator('a[href^="tel:"]')).toHaveCount(4);
  await expect(dlg.locator('li a').first()).toHaveAttribute("href","tel:+12503740916");
  await expect(dlg.locator('a[href="tel:+17784754320"]')).toContainText('Hewberry');
  await page.keyboard.press("Escape");
  await expect(dlg).toBeHidden();
  await expect(open).toBeFocused();
  await expect.poll(()=>page.evaluate(()=>!!history.state?.prestigeCall)).toBe(false);
  await open.click();
  await expect(dlg).toBeVisible();
  await page.goBack();
  await expect(dlg).toBeHidden();
  await expect(page).toHaveURL(/\/monitoring\/$/);
  await page.goForward();
  await expect(dlg).toBeVisible();
  await dlg.locator('a[href="/support/"]').click();
  await expect(page).toHaveURL(/\/support\/$/);
});

test("the text wordmark remains stationary on a fresh reduced-motion visit",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  const brand=page.locator('header .brand');
  await expect(brand).toHaveText('Prestige Group');
  await expect(page.locator('link[rel=icon]')).toHaveAttribute('href','/wordmark.svg');
  await expect(page.locator('h1')).toHaveCSS('opacity','1');
  await expect(page.locator('[data-entrance]')).toHaveCount(0);
  await brand.hover();
  await page.locator('[data-service=answering]').focus();
  await expect(page.locator('header .brand__text')).toHaveCSS('opacity','1');
  expect(await page.evaluate(()=>document.getAnimations().filter(animation=>animation.playState==="running").length)).toBe(0);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/answering\/$/);
});

test("the homepage gives direct access to all four divisions without client scripting", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    await blockOffSite(context, baseURL);
    const page = await context.newPage();
    await page.goto("/");
    for (const path of divisions) {
      const link = page.getByRole("main").locator(`a[href="${path}"]`).first();
      await expect(link, path).toBeVisible();
    }
    await page.setViewportSize({width:390,height:844});
    await page.locator(".mobile-menu summary").click();
    await expect(page.locator(".mobile-menu [data-motion-toggle]")).toBeHidden();
    await expect(page.locator('footer .footer-phones a[href^="tel:"]:visible')).toHaveCount(4);
  } finally {
    await context.close();
  }
});

test("existing alarm links still reach the example and support native history", async ({page}) => {
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:390,height:844});
  for (const key of ["alert","review","plan"]) {
    await page.goto("/monitoring/#alarm-"+key);
    await expect(page.locator('#alarm-'+key)).toBeInViewport();
  }
  await page.goBack();
  await expect(page).toHaveURL(/#alarm-review$/);
  await expect(page.locator('#alarm-review')).toBeInViewport();
  await page.goForward();
  await expect(page).toHaveURL(/#alarm-plan$/);
  await expect(page.locator('#alarm-plan')).toBeInViewport();
});

test("section headings stay in the accessibility tree at 200% and quote returns to the worksheet",async({page})=>{
  await page.setViewportSize({width:320,height:700});
  for (const [path,heading] of [["/our-companies/","Service teams by location"],["/contact/","Service phone numbers"],["/support/","Service teams"]]) {
    await page.goto(path);
    await page.addStyleTag({content:"html{font-size:200%!important}"});
    await expect(page.getByRole("heading",{level:2,name:heading,exact:true})).toHaveCount(1);
    expect(await page.getByRole("main").ariaSnapshot()).toContain('heading "' + heading + '" [level=2]');
  }
  await page.goto("/quote/");
  await page.locator("#quote-city").fill("Vernon");
  await page.locator(".site-footer").scrollIntoViewIfNeeded();
  await page.getByRole("link",{name:"Back to worksheet"}).click();
  await expect(page.locator("#quote-city")).toHaveValue("Vernon");
  await expect(page.locator("#project-worksheet")).toBeInViewport();
});

test("the alarm response is readable without a map, scroll controls or media", async ({page})=>{
  const stationFiles:string[]=[];
  page.on('request',r=>{if (r.url().includes('/station/')) stationFiles.push(r.url())});
  await page.route("**/images/**",r=>r.abort());
  await page.goto("/monitoring/");
  await page.locator('main a[href="#response"]').click();
  const response=page.locator('#response');
  await expect(response).toContainText('Prestige Monitoring Station in Kamloops');
  await expect(response).toContainText('keyholder');
  await expect(response.locator('canvas, img, nav, button, [data-station-pin]')).toHaveCount(0);
  await expect(response.getByRole('link')).toHaveCount(3);
  await expect(response.locator('a[href="/support/#prestige-monitoring"]')).toBeVisible();
  expect(stationFiles).toEqual([]);
  await response.getByRole('link',{name:'video verification'}).click();
  await expect(page).toHaveURL(/\/monitoring\/remote-video-monitoring\/$/);
  await page.getByRole('link',{name:'See an example alarm'}).click();
  await expect(response).toBeInViewport();
});

test("ordinary links and examples work with touch and no scripting", async ({browser,baseURL})=>{
 const c=await browser.newContext({baseURL,viewport:{width:390,height:844},isMobile: browser.browserType().name() !== "firefox",hasTouch:true,javaScriptEnabled:false});
 try{
  await blockOffSite(c,baseURL);
  const page=await c.newPage();
  await page.goto('/');
  await page.locator('header [data-call]').tap();
  await expect(page).toHaveURL(/\/contact\/$/);
  await page.goto('/answering/');
  await page.locator('#locations').tap();
  await expect(page).toHaveURL(/\/answering\/locations\/$/);
  await page.locator('main a[href="/answering/locations/regina/"]').first().tap();
  await expect(page).toHaveURL(/\/regina\/$/);
  await page.goto('/worker-safety/');
  await page.locator('a[href="#check-ins"]').tap();
  await expect(page.locator('#check-ins .lead')).toBeInViewport();
  await expect(page.locator('#check-ins .lead')).toContainText('calls your shift contacts');
  await page.goto('/monitoring/#response');
  await expect(page.locator('#alarm-plan')).toBeInViewport();
 }finally{await c.close()}
});

test("customer support offers verified login help and a local market directory", async ({ page }) => {
  await page.goto("/support/");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1 })).toContainText(/customer support/i);
  const login = main.locator('#client-login');
  await expect(login.locator('a[href="https://amtrak365.com/"]')).toBeVisible();
  await expect(login.locator('a[href="tel:+12503744584"]')).toBeVisible();
  await expect(login.locator('a[href="tel:+13067817111"]')).toBeVisible();
  await expect(page.locator('a[href*="login.fourstarcommunications.com"]')).toHaveCount(0);
  await page.locator("#amtrak").getByRole("link", { name: "Client login help", exact: true }).click();
  await expect(page).toHaveURL(/#client-login$/);
  const directoryLink = main.locator(`a[href="${directory}"]`).first();
  await expect(directoryLink).toBeVisible();
  await directoryLink.click();
  await expect(page).toHaveURL(/\/answering\/locations\/$/);
});

test("quote demonstration validates fields and makes no request or persistence", async ({ page }) => {
  await page.goto("/worker-safety/");
  await page.getByRole("main").getByRole("link", { name: "Get a quote", exact: true }).first().click();
  await page.evaluate(() => document.fonts.ready);
  const form = page.locator("form[data-quote-demo]");
  const submit = form.getByRole("button", { name: /preview quote request/i });
  const name = form.getByLabel("Full name");
  await expect(submit).toBeEnabled();
  await expect(form.getByRole("radio", { name: "Worker safety",exact:true })).toBeChecked();
  await submit.click();
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute("aria-invalid", "true");

  const requests: string[] = [];
  page.on("request", (request) => requests.push(`${request.method()} ${request.url()}`));
  const urlBefore = page.url();
  await name.fill("QA Visitor");
  await form.getByLabel("Email address").fill("visitor@example.test");
  await form.getByRole("radio",{ name:"Security systems",exact:true }).check();
  await form.getByLabel("Town or city", { exact: true }).fill("Kamloops");
  await form.getByLabel(/project details/i).fill("Local evaluation only.");
  await submit.click();

  await expect(page.getByRole("status")).toContainText(/no request was sent/i);
  await expect(name).toHaveValue("QA Visitor");
  await expect(form.locator('[data-quote-value="quote-service"]')).toHaveText("Security systems and installation");
  await expect(form.locator('[data-quote-value="quote-city"]')).toHaveText("Kamloops");
  await expect(form.locator('[data-quote-value="quote-email"]')).toHaveText("visitor@example.test");
  await expect(form.locator('[data-quote-value="quote-details"]')).toHaveText("Local evaluation only.");
  await expect(page).toHaveURL(urlBefore);
  const state = await page.evaluate(async () => ({
    localStorage: localStorage.length,
    sessionStorage: sessionStorage.length,
    databases: (await indexedDB.databases()).length,
  }));
  expect(state).toEqual({ localStorage: 0, sessionStorage: 0, databases: 0 });
  expect(await page.context().cookies()).toEqual([]);
  expect(requests).toEqual([]);
  expect(await form.evaluate((el:HTMLFormElement)=>[...new FormData(el).keys()])).toEqual([]);
  await form.getByLabel("Town or city", { exact: true }).fill("Vernon");
  await expect(form.getByRole("region", { name: "Request details" })).toBeHidden();
  await submit.click();
  await expect(form.getByRole("region", { name: "Request details" })).toContainText(/Vernon/i);
  expect(requests).toEqual([]);
  await form.getByRole("button", { name: "Clear the form" }).click();
  await expect(name).toBeFocused();
  await expect(name).toHaveValue("");
  await expect(form.getByRole("radio", { name: "Worker safety",exact:true })).toBeChecked();
  await expect(form.getByRole("region", { name: "Request details" })).toBeHidden();
});

test("slow startup keeps the service choices and the Call link in place",async ({page})=>{
  test.setTimeout(50_000);
  for (const [width,height] of [[320,568],[390,844],[768,1024],[1024,768],[1440,900]] as const) {
    await page.setViewportSize({width,height});
    // Astro can inline every module on this page. Queue a pending module
    // before them so the real worksheet enhances the focused fallback link.
    let release!:()=>void;
    const ready = new Promise<void>(resolve=>{release=resolve});
    await page.route('**/quote/', async route=>{
      const response = await route.fetch();
      const body = (await response.text()).replace('</head>',
        '<script type="module" src="/slow-start.js"></script></head>');
      await route.fulfill({response,body});
    }, {times:1});
    await page.route('**/slow-start.js', async route=>{
      await ready;
      await route.fulfill({contentType:'application/javascript', body:'export {}'});
    }, {times:1});
    const positions=async()=>page.evaluate(()=>{
      const selectors=['.quote-team-links a','#quote-service label','.quote-call','.quote-request__support'];
      return Array.from(document.querySelectorAll(selectors.join(','))).filter(el=>el.getClientRects().length).map(el=>{
        const r=el.getBoundingClientRect();
        return [r.left,r.top+scrollY,r.width,r.height].map(Math.round);
      });
    });
    try {
      await page.goto('/quote/',{waitUntil:'commit'});
      const links=page.locator('.quote-team-links a');
      await expect(links).toHaveCount(6);
      await expect(links.first()).toBeVisible();
      // WebKit can defer FontFaceSet.ready until the page load finishes.
      await page.evaluate(async()=>{await document.fonts.load("500 16px Geist")});
      await links.nth(3).focus();
      await expect(links.nth(3)).toBeFocused();
      const before=await positions();
      expect(before).toHaveLength(8);
      release();
      await expect(page.locator('#quote-service input[value=safety]')).toBeFocused();
      await expect(links.first()).toBeHidden();
      expect(await positions()).toEqual(before);
      await page.keyboard.press("Space");
      await expect(page.locator('[data-quote-provider=safety]')).toBeVisible();
    } finally { release() }
  }
});

test("quote fields cannot submit without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    await blockOffSite(context, baseURL);
    const page = await context.newPage();
    await page.goto("/quote/");
    const form = page.locator("form[data-quote-demo]");
    for (const field of await form.locator("input, select, textarea, button").all()) {
      await expect(field).toBeDisabled();
    }
    await expect(page).toHaveURL(/\/quote\/$/);
    const paths=["#hewberry","#prestige-monitoring","#four-star","#amtrak","#amtrak",""];
    const links=form.locator(".quote-team-links a");
    await expect(links).toHaveCount(paths.length);
    for (const [i,hash] of paths.entries()) {
      await expect(links.nth(i)).toBeVisible();
      await expect(links.nth(i)).toHaveAttribute("href","/contact/"+hash);
    }
    await links.nth(1).click();
    await expect(page).toHaveURL(/\/contact\/#prestige-monitoring$/);
    await expect(page.locator('#prestige-monitoring a[href^="tel:"]')).toBeVisible();
  } finally {
    await context.close();
  }
});

test("robots and sitemap handle the private preview with the implemented URLs", async ({ page, request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toMatch(/User-agent:\s*\*\s*\r?\nDisallow:\s*\/\s*(?:\r?\n|$)/i);

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  expect(sitemap.headers()["content-type"]).toMatch(/xml/);
  await page.goto("/");
  const sitemapInfo = await page.evaluate((xml) => {
    const content = new DOMParser().parseFromString(xml, "application/xml");
    const urls = Array.from(content.querySelectorAll("url > loc"), (node) => new URL(node.textContent?.trim() ?? ""));
    return {
      valid: !content.querySelector("parsererror"),
      pathname: urls.map((url) => url.pathname),
      origins: [...new Set(urls.map((url) => url.origin))],
      params: urls.filter((url) => url.search || url.hash).map((url) => url.href),
    };
  }, await sitemap.text());

  expect(sitemapInfo.valid).toBe(true);
  expect(sitemapInfo.origins).toHaveLength(1);
  expect(sitemapInfo.params).toEqual([]);
  expect(sitemapInfo.pathname.sort()).toEqual([...expectedRoutes].sort());
});

test("representative layouts pass automated WCAG A and AA rules", async ({ page }) => {
  test.setTimeout(70_000);
  const cases: { path: string; width: number; state?: "open menu" | "quote errors" }[] = [
    { path: "/", width: 1440 },
    { path: "/", width: 390, state: "open menu" },
    { path: "/support/", width: 390 },
    { path: "/quote/", width: 390 },
    { path: "/quote/", width: 390, state: "quote errors" },
    { path: `${directory}kamloops/`, width: 768 },
  ];
  const findings = [];
  for (const { path, width, state } of cases) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(path);
    if (state === "open menu") {
      await page.locator("details.mobile-menu > summary").click();
    } else if (state === "quote errors") {
      await page.getByRole("button", { name: /preview quote request/i }).click();
    }
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    findings.push(...violations.map(({ id, nodes }) => ({
      path,
      width,
      state,
      id,
      targets: nodes.map(({ target }) => target),
    })));
  }
  expect(findings).toEqual([]);
});

test("unknown routes return a recoverable 404 with a link to the service index", async ({ page, baseURL }) => {
  const response = await page.goto("/page-that-is-not-in-prestige/");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/not found|missing/i);
  const services = page.getByRole("main").getByRole("link", { name: /find a service/i });
  await expect(services).toBeVisible();
  await services.click();
  await expect(page).toHaveURL(new URL("/#services", baseURL).href);
});

test("the entrance resolves once and reverse navigation preserves the home choices",async ({page})=>{
  await page.goto('/');
  await expect.poll(()=>page.evaluate(()=>sessionStorage.getItem('prestige:light'))).toBe('1');
  await expect(page.locator('.opening')).not.toHaveAttribute('data-entrance',/.+/);
  await expect(page.locator('header .brand__text')).toHaveCSS('opacity','1');
  await page.locator('[data-service=security]').click();
  await expect(page).toHaveURL(/\/security\/$/);
  await page.goBack();
  await expect(page.locator('[data-service=security]')).toBeInViewport();
  await page.goForward();
  await expect(page).toHaveURL(/\/security\/$/);
  await page.locator('header .brand').click();
  await expect(page.locator('.opening')).not.toHaveAttribute('data-entrance',/.+/);
  await expect(page.locator('[data-service=monitoring]')).toBeInViewport();
});

test("without WebGL, the night photograph remains visible and the directory works",async ({page})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(HTMLCanvasElement.prototype,'getContext',{value:()=>null});
  });
  await page.goto('/#services');
  await expect(page.locator('.opening__art img')).toBeVisible();
  expect(await page.locator('.opening__art img').evaluate((el: HTMLImageElement)=>el.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('.opening__art canvas,[data-glass]')).toBeHidden();
  await page.locator('.service-list a[href="/answering/"]').click();
  await expect(page).toHaveURL(/\/answering\/$/);
});

test("a loading or blocked image never gates support, skip or service links",async({page})=>{
  let release!:()=>void;
  const delayed=new Promise<void>(resolve=>{release=resolve});
  await page.route('**/images/valley-*',async r=>{await delayed;await r.abort().catch(()=>{})});
  try{
    await page.goto('/',{waitUntil:'domcontentloaded'});
    await expect(page.locator('header a[href="/support/"]')).toBeInViewport();
    await expect(page.locator('[data-service=security]')).toBeInViewport();
    await page.keyboard.press('Tab');
    await expect(page.locator('.skip')).toBeFocused();
    await expect(page.locator('.opening__copy h1')).toHaveCSS('opacity','1');
  }finally{release()}
  await page.waitForLoadState('load');
  await page.locator('[data-service=security]').click();
  await expect(page.locator('main a[href="tel:+17784754320"]').first()).toBeVisible();
});

test("navigation stays open when the image finishes loading after a tap", async ({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,viewport:{width:390,height:844},hasTouch:true,isMobile: browser.browserType().name() !== "firefox"});
  let release!:()=>void;
  const delayed=new Promise<void>(go=>{release=go});
  try {
    await blockOffSite(context,baseURL);
    const page=await context.newPage();
    await page.route("**/images/valley-*",async route=>{await delayed;await route.continue().catch(()=>{})});
    await page.goto("/",{waitUntil:"domcontentloaded"});
    await page.evaluate(()=>window.addEventListener("pageshow",()=>document.body.setAttribute("data-shown",""),{once:true}));
    const menu=page.locator(".mobile-menu");
    await menu.locator("summary").tap();
    await expect(menu).toHaveJSProperty("open",true);
    release();
    await expect(page.locator("body")).toHaveAttribute("data-shown","");
    await expect(menu).toHaveJSProperty("open",true);
    await menu.locator('a[href="/security/"]').tap();
    await expect(page).toHaveURL(/\/security\/$/);
  } finally {release();await context.close()}
});

test("reduced motion skips studio lighting resources and reveals all words",async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  const requests:string[]=[];
  page.on('request',r=>{if(/\/glass\/(glint|infrared|arches-reflect|turn-reflect)/.test(r.url()))requests.push(r.url())});
  await page.goto('/');
  await expect(page.locator('.opening__art canvas,[data-glass]')).toBeHidden();
  await expect(page.locator('header .brand__text')).toHaveCSS('opacity','1');
  expect(requests).toEqual([]);
});

test("support search accepts billing names, cities and phone numbers",async ({page})=>{
  await page.goto('/support/');
  const search=page.locator('[data-provider-input]');
  await search.fill('Replay');
  await expect(page.locator('main a[href="/answering/locations/prince-george/"]')).toBeVisible();
  await search.fill('No such city');
  await expect(page.locator('[data-provider-empty]')).toBeVisible();
  await page.locator('[data-provider-clear]').click();
  await expect(search).toBeFocused();
  await search.fill('778-475-4320');
  await expect(page.locator('#hewberry')).toBeVisible();
  await expect(page.locator('#amtrak')).toBeHidden();
  await search.fill('Fort Saint John');
  await expect(page.locator('main a[href="/answering/locations/fort-st-john/"]')).toBeVisible();
});

test("city search recognises legacy providers and recovers from empty results", async ({page}) => {
  await page.goto(directory);
  const filter = page.locator("#answering-city-search");
  const matches = page.locator("#answering-city-results a:visible");
  await filter.fill("Re");
  await expect(page.locator('a[href="/answering/locations/regina/"]').first()).toBeVisible();
  await expect(page.locator('[data-location-empty]')).toBeHidden();
  await filter.fill("BC");
  await expect(matches).toHaveCount(4);
  await filter.fill("FSJ");
  await expect(matches).toHaveCount(1);
  await filter.fill("cph");
  await expect(matches).toHaveCount(1);
  await expect(matches).toHaveAttribute("href", directory+"cobourg/");
  await filter.fill("No city like this");
  await expect(matches).toHaveCount(0);
  await page.locator("[data-location-reset]").click();
  await expect(filter).toBeFocused();
  await expect(matches).toHaveCount(12);
  await filter.fill("kamloops");
  await matches.first().click();
  await expect(page.locator("main h1")).toContainText("Kamloops");
});

test("sticky controls preserve the reading position through keyboard focus and history", async ({ page }) => {
  for (const width of [390,1440]) {
    await page.setViewportSize({width,height:844});
    await page.goto("/#services");
    await page.evaluate(()=>document.fonts.ready);
    await page.locator("#questions").evaluate(el=>el.scrollIntoView());
    const y=await page.evaluate(()=>scrollY);
    const menu=page.locator(width<600?".mobile-menu":".service-menu");
    await menu.locator("summary").focus();
    await page.keyboard.press("Enter");
    const destination = menu.locator('a[href="/answering/"]');
    await destination.focus();
    await expect(destination).toBeFocused();
    expect(Math.abs(await page.evaluate(()=>scrollY)-y)).toBeLessThan(2);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/answering\/$/);
    await page.goBack();
    await page.evaluate(()=>document.fonts.ready);
    await expect.poll(async()=>Math.abs(await page.evaluate(()=>scrollY)-y)).toBeLessThan(2);
    await expect(menu).toHaveJSProperty("open",false);
  }
});

test("the opening skips its camera move on a constrained device", async ({page})=>{
  await page.addInitScript(()=>{Object.defineProperty(navigator,'hardwareConcurrency',{value:2})});
  await page.goto('/');
  await expect(page.locator('.opening[data-entrance]')).toHaveCount(0);
  expect(await page.evaluate(()=>performance.getEntriesByType('resource').some(x=>/glass\/(infrared|glint|arches-reflect|turn-reflect)/.test(x.name)))).toBe(false);
  await expect(page.locator('.opening__art img')).toHaveCSS('opacity','1');
});

test("an interrupted entrance and repeated disclosure changes leave their final state usable", async ({page})=>{
  await page.goto('/');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.locator('.opening')).not.toHaveAttribute('data-entrance',/.+/);
  await expect(page.locator('.opening__art img')).toHaveCSS('opacity','1');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await expect(page.locator('.opening')).not.toHaveAttribute('data-entrance',/.+/);
  await page.locator('#questions').evaluate(el=>el.scrollIntoView());
  const first=page.locator('.questions summary').first();
  await first.focus();
  for(let i=0;i<5;i++) await page.keyboard.press('Enter');
  const link=page.locator('.questions details[open] a');
  await expect(link).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(link).toBeFocused();
  await expect(link).toBeInViewport();
});

test("the menu adapts when labels double in size and keeps the final link reachable", async ({page})=>{
  await page.emulateMedia({ reducedMotion:'reduce' });
  await page.goto('/');
  await page.addStyleTag({content:'html{font-size:200% !important}'});
  for (const [width,height] of [[1440,900],[768,1024],[320,568]]) {
    await page.setViewportSize({width,height});
    const menu=page.locator('[data-menu]:visible');
    const toggle=menu.locator('summary');
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(menu.locator('.menu-list')).toBeVisible();
    const last=menu.locator('a:visible').last();
    await last.focus();
    await expect(last).toBeInViewport({ratio:.98});
    expect((await measureLayout(page)).documentWidth).toBeLessThanOrEqual(width+1);
    await page.keyboard.press('Escape');
    await expect(toggle).toBeFocused();
  }
});

test("reverse keyboard focus clears the full height of the sticky banner", async ({page})=>{
  await page.goto('/quote/');
  await page.evaluate(()=>document.fonts.ready);
  const details=page.locator('#quote-details');
  await page.locator('.quote-submit-row button').focus();
  await details.evaluate(el=>scrollBy(0,Math.floor(el.getBoundingClientRect().top)));
  await page.keyboard.press('Shift+Tab');
  await expect(details).toBeFocused();
  await expect.poll(()=>details.evaluate(el => el.getBoundingClientRect().top -
    document.querySelector('.masthead')!.getBoundingClientRect().bottom)).toBeGreaterThan(0);
});

test("all regional quote and phone paths retain the named market contact",async ({page})=>{
  test.setTimeout(75000);
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:390,height:844});
  const cities = sourceRoutes.filter(p=>p.startsWith(directory) && p!==directory);
  expect(cities).toHaveLength(12);
  for(const path of cities) {
    await page.goto(path);
    const slug = path.split("/").at(-2)!;
    const title = await page.title();
    expect(title).toMatch(/answering/i);
    const contact=await page.locator(".market-provider .primary-contact").getAttribute("href");
    const name=await page.locator(".provider-name").innerText();
    expect(contact).toMatch(/^(?:tel:\+1\d{10}|https:\/\/(?:amtrak365|fourstarcommunications)\.com\/)/);
    const quote="/quote/?service=answering&market="+slug;
    for (const target of [".quote-direct",".market-plan > a",".foot-quote"])
      await expect(page.locator(target)).toHaveAttribute("href",quote);
    await page.locator("header [data-call]").click();
    const first=page.locator("dialog li:visible a").first();
    await expect(first).toContainText(name);
    await expect(first).toHaveAttribute("href",contact!);
    await page.keyboard.press("Escape");
    await expect.poll(()=>page.evaluate(()=>!!history.state?.prestigeCall)).toBe(false);
    await page.locator(".market-plan > a").click();
    await expect(page.getByRole("radio",{name:"Call answering"})).toBeChecked();
    await expect(page.locator(".quote-call a.action:visible")).toHaveAttribute("href",contact!);
    await expect(page.locator(".quote-provider:visible")).toContainText(name);
    await page.locator("header [data-call]").click();
    await expect(first).toHaveAttribute("href",contact!);
    const targets=await page.locator("dialog li:visible a").evaluateAll(rows=>rows.map(a=>a.getAttribute("href")));
    expect(new Set(targets).size).toBe(targets.length);
    await page.keyboard.press("Escape");
    await expect.poll(()=>page.evaluate(()=>!!history.state?.prestigeCall)).toBe(false);
    await page.getByRole("radio",{name:"Security systems"}).check();
    await expect(page.locator(".quote-call a.action:visible")).toHaveAttribute("href","tel:+17784754320");
  }
});

test("equipment enquiries, unknown markets and regional worksheet previews keep the correct action",async ({page})=>{
  await page.goto("/worker-safety/industrial-monitoring/");
  await page.locator(".service-intro a[href^='/quote/']").click();
  await expect(page.getByRole("radio",{name:"Equipment alerts"})).toBeChecked();
  await expect(page.locator(".quote-call a.action:visible")).toHaveAttribute("href","tel:+13067817111");
  await page.goto("/quote/?service=answering&market=unknown-town");
  await expect(page.locator(".quote-call a:visible")).toHaveCount(3);
  await expect(page.locator("main")).not.toContainText("unknown-town");
  // Let the browser finish requesting its favicon before measuring form input.
  await page.goto("/quote/?service=answering&market=prince-george",{waitUntil:"networkidle"});
  const data:string[]=[];
  page.on("request",r=>data.push(r.url()));
  await page.locator("#quote-name").fill("Example");
  await page.locator("#quote-email").fill("sample@example.test");
  await page.locator("#quote-city").fill("Prince George");
  await page.locator(".quote-submit-row button").click();
  await expect(page.locator("[data-quote-next]")).toHaveAttribute("href","tel:+12505647711");
  await expect(page.locator("[data-quote-preview]")).toContainText("Nothing was sent");
  expect(data).toEqual([]);
});

test("people can focus a phone number or city before search loads without losing their place", async ({page})=>{
  for (const [path,selector,minimum] of [
    ['/support/','.provider-row a[href^="tel:"], .provider-directory-link',5],
    [directory,'#answering-city-results a',12],
  ] as const) {
    for (const width of [320,390,1440]) {
      await page.setViewportSize({width,height:844});
      let resume!:()=>void;
      const waiting=new Promise<void>(resolve=>{resume=resolve});
      await page.route("**/_astro/*.js",async route=>{await waiting;await route.continue()},{times:1});
      const field=page.locator('main input[type=search]');
      const links=page.locator(selector);
      const positions=()=>links.evaluateAll(items=>items.map(item=>{
        const r=item.getBoundingClientRect();
        return [r.left,r.top+scrollY,r.width,r.height].map(Math.round);
      }));
      try {
        await page.goto(path,{waitUntil:'commit'});
        await expect(links).toHaveCount(minimum);
        await expect(field).toBeDisabled();
        await expect(field).toBeHidden();
        await page.evaluate(async()=>{await document.fonts.load('500 16px Geist')});
        await links.first().focus();
        const before=await positions();
        resume();
        await expect(field).toBeEnabled();
        await expect(field).toBeVisible();
        await expect(links.first()).toBeFocused();
        expect(await positions()).toEqual(before);
      } finally { resume() }
    }
  }
});

test("support recognises full billing names and both search tools match public regional aliases",async ({page})=>{
  await page.setViewportSize({ width:320,height:568 });
  await page.goto("/support/");
  for(const [term,id] of [["Hewberry Alarms Ltd.","hewberry"],["Prestige Monitoring Station Inc.","prestige-monitoring"],["Workforce safety","amtrak"]]) {
    await page.locator("#provider-search").fill(term);
    await expect(page.locator("#"+id)).toBeVisible();
  }
  for(const [path,selector] of [["/support/","#provider-search"],[directory,"#answering-city-search"]]) {
    await page.goto(path);
    for(const [term,city] of [
      ["Replay Message Center","prince-george"],["250.564.7711","prince-george"],["+1 (250) 564 7711","prince-george"],
      ["Amtrak Saskatoon","saskatoon"],["306-373-7275","saskatoon"],["CPH Port Hope","cobourg"],["4 Star Vernon","vernon"]
    ]) {
      await page.locator(selector).fill(term);
      await expect(page.locator('main a[href="'+directory+city+'/"]')).toBeVisible();
    }
  }
  const query=page.locator("#answering-city-search");
  await query.fill("");
  await page.keyboard.press("Tab");
  await expect(page.locator("#answering-city-results a").first()).toBeFocused();
  await query.fill("Replay");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button",{name:"Clear search"})).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator("#answering-city-results a:visible")).toBeFocused();
});

test("without scripts an open menu cannot cover the next focus target or login fragment",async ({browser,baseURL})=>{
  const ctx=await browser.newContext({baseURL,javaScriptEnabled:false,reducedMotion:'reduce',viewport:{width:390,height:844}});
  try {
    await blockOffSite(ctx,baseURL);
    const page=await ctx.newPage();
    await page.goto("/support/");
    const menu=page.locator("details.mobile-menu");
    await menu.locator("summary").click();
    await menu.locator(".menu-quote").focus();
    await page.keyboard.press("Tab");
    const login=page.locator("main a[href='#client-login']").first();
    await expect(login).toBeFocused();
    const topmost=async (sel:string)=>page.locator(sel).first().evaluate(el=>{
      const r=el.getBoundingClientRect();
      const target=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
      return !!target && el.contains(target);
    });
    expect(await topmost("main a[href='#client-login']")).toBe(true);
    await menu.locator("a[href$='#client-login']").click();
    await expect(page.locator("#portal-title")).toBeInViewport();
    expect(await topmost("#portal-title")).toBe(true);
  } finally {await ctx.close();}
});

test("the visible radio keeps its focus ring and size when the arrow keys change examples", async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const options = page.locator('.applications').getByRole('radio');
  const controls = async () => options.evaluateAll(items => items.map(item => {
    const {x, width, height} = item.getBoundingClientRect();
    return [x,width,height].map(Math.round);
  }));
  const first = await controls();
  expect(first.length).toBeGreaterThan(1);
  await options.first().focus();
  for (const [index,key] of [[1,'ArrowRight'],[0,'ArrowLeft']] as const) {
    await page.keyboard.press(key);
    const current = options.nth(index);
    await expect(current).toBeFocused();
    await expect(current).toBeChecked();
    await expect(current).toHaveCSS('outline-style','solid');
    await expect(current).toHaveCSS('opacity','1');
    expect(await controls()).toEqual(first);
  }
});

test("closing and revisiting phone numbers keeps the reading position below a fragment", async ({page}) => {
  const trigger=page.locator("header [data-call]");
  const dialog=page.getByRole("dialog");
  // Let the browser finish its own fragment and focus restoration after popstate.
  const settled=async()=>page.evaluate(async()=>{
    await document.fonts.ready;
    await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
    return {y:scrollY, restore:history.scrollRestoration};
  });
  for (const width of [390,1440]) {
    await page.setViewportSize({width,height:844});
    await page.goto("/#services");
    await settled();
    await page.locator("#questions").evaluate(el=>el.scrollIntoView());
    const {y}=await settled();
    const checkPosition=async()=>{
      await expect(dialog).toBeHidden();
      await expect.poll(()=>page.evaluate(()=>!!history.state?.prestigeCall)).toBe(false);
      const current=await settled();
      expect(Math.abs(current.y-y)).toBeLessThan(2);
      expect(current.restore).toBe('auto');
      await expect(trigger).toBeFocused();
    };
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await checkPosition();
    await trigger.click();
    await page.goBack();
    await checkPosition();
    await page.goForward();
    await expect(dialog).toBeVisible();
    expect(Math.abs((await settled()).y-y)).toBeLessThan(2);
    await dialog.locator('a[href="/support/"]').click();
    await expect(page).toHaveURL(/\/support\/$/);
    await page.goBack();
    await expect(dialog).toBeVisible();
    await dialog.locator('.call-close').click();
    await checkPosition();
    await page.locator('.support-link').click();
    await expect(page).toHaveURL(/\/support\/$/);
    await page.goBack();
    await expect(dialog).toBeHidden();
    expect(Math.abs((await settled()).y-y)).toBeLessThan(2);
  }
});

test("each example has a matching picture while its source loads or fails", async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  let release!: () => void;
  const held=new Promise<void>(resolve=>release=resolve);
  await page.route("**/images/day-*.webp",async route=>{await held; await route.continue();});
  await page.route("**/images/field-*.webp",route=>route.abort());
  await page.goto("/",{waitUntil:"domcontentloaded"});
  const ready=page.locator("#example-1 img");
  const visible=page.locator(".application:visible");
  const image=()=>visible.locator("picture").evaluate(el=>getComputedStyle(el).backgroundImage);
  await page.locator("#setting-1").click();
  await expect(visible.getByRole("link")).toHaveAttribute("href","/security/video-surveillance/");
  const loading=await image();
  expect(loading).toContain("data:image/webp");
  expect(await ready.evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBe(0);
  await page.locator("#setting-2").click();
  const job=await image();
  expect(job).toContain("data:image/webp");
  expect(job).not.toBe(loading);
  release();
  await ready.evaluate((img:HTMLImageElement)=>img.decode());
  await expect(visible.locator("img")).toHaveAttribute("data-unavailable","");
  await expect(visible.locator("img")).toHaveAccessibleName(/worker with a hard hat/i);
  await expect(visible.getByRole("link")).toHaveAttribute("href","/worker-safety/");
  expect(await image()).toBe(job);
  await page.locator("#setting-1").click();
  await expect(ready).toBeVisible();
  await expect(ready).not.toHaveAttribute("data-unavailable","");
});

test("service explanations scroll normally below the sticky contact header", async ({page}) => {
  await page.emulateMedia({reducedMotion:'no-preference'});
  for(const [width,height] of [[320,700],[390,844],[820,500],[1440,900]]) {
    await page.setViewportSize({width,height});
    for(const [path,id] of [['/monitoring/','response'],['/worker-safety/','check-ins']]){
      await page.goto(path);
      await page.evaluate(()=>document.fonts.ready);
      await page.locator('main a[href="#'+id+'"]').click();
      const section=page.locator('#'+id);
      await expect(section.getByRole('heading',{level:2})).toBeInViewport();
      expect(await section.evaluate(el=>[el,...el.querySelectorAll('*')].some(node=>
        ['fixed','sticky'].includes(getComputedStyle(node).position)))).toBe(false);
      if (width===390) await expect(section).toBeInViewport({ratio:.99});
      await page.evaluate(()=>scrollBy({top:240,behavior:'instant'}));
      await expect(page.locator('.masthead')).toHaveCSS('position','sticky');
      await expect(page.locator('header [data-call]')).toBeInViewport({ratio:1});
    }
  }
});

test("the opening finishes when a browser withholds paint timing", async ({page}) => {
  await page.addInitScript(()=>{
    const entries=performance.getEntriesByType.bind(performance);
    performance.getEntriesByType = type=>type==="paint"?[]:entries(type);
    document.addEventListener('animationstart',event=>{
      if (event.animationName==='set-brand' && event.target instanceof HTMLElement) {
        event.target.dataset.arrived='';
      }
    });
  });
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/");
  await expect.poll(()=>page.evaluate(()=>sessionStorage.getItem("prestige:light"))).toBe("1");
  await expect.poll(()=>page.evaluate(()=>sessionStorage.getItem('prestige:light'))).toBe('1');
  await expect(page.locator(".opening")).not.toHaveAttribute("data-entrance",/.+/);
  await expect(page.locator(".opening__art img")).toHaveCSS("opacity","1");
  await expect(page.locator(".opening__art picture")).toHaveCSS("will-change","auto");
});

test("motion is an explicit tab choice and a system change cancels it", async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  const toggle=page.locator('.opening [data-motion-toggle]');
  await expect(toggle).toHaveAccessibleName('Motion off. Enable animations');
  await expect(toggle.locator('.motion-status')).toHaveText('Motion off',{useInnerText:true});
  const root=page.locator('html');
  await expect(root).toHaveAttribute('data-effects','off');
  await toggle.focus();
  await page.keyboard.press('Space');
  await expect(toggle).toHaveAccessibleName('Motion on. Disable animations');
  await expect(toggle.locator('.motion-status')).toHaveText('Motion on',{useInnerText:true});
  await expect.poll(()=>page.evaluate(()=>sessionStorage.getItem('prestige:light'))).toBe('1');
  await page.locator('.support-link').click();
  await expect(root).toHaveAttribute('data-effects','on');
  const end=page.locator('footer [data-motion-toggle]');
  await expect(end).toHaveAccessibleName('Motion on. Disable animations');
  await end.click();
  await expect(root).toHaveAttribute('data-effects','off');
  await page.goBack();
  await expect(toggle).toHaveAccessibleName('Motion off. Enable animations');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await expect(toggle).toHaveAccessibleName('Motion on. Disable animations');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(toggle).toHaveAccessibleName('Motion off. Enable animations');
  await expect.poll(()=>page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length)).toBe(0);
});

test("only the arrow travels and the action keeps one name and a fixed hit target", async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/');
  await page.evaluate(()=>document.fonts.ready.then(()=>true));
  const control=page.getByRole('link',{name:'Explore services',exact:true});
  const before=await control.boundingBox();
  await page.keyboard.press('Tab');
  await control.focus();
  const wave=control.locator('.letter-roll');
  await expect(wave).toHaveCount(0);
  await expect(control.locator('.arrow path')).toHaveCSS('animation-name','carry-arrow');
  await expect(control).toHaveAccessibleName('Explore services');
  const after=await control.boundingBox();
  expect(after).toEqual(before);
  await expect(wave).toHaveCount(0);
  await expect(control).toHaveText('Explore services');
  // The same motion preference should keep routine navigation quiet.
  for (const selector of ['.support-link', '.service-index a', '.teams .direct', '.foot-link']) {
    const utility = page.locator(selector).first();
    await utility.focus();
    await expect(utility.locator('.letter-roll')).toHaveCount(0);
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('.nav-link.support-link').hover();
  await expect(page.locator('[data-rolling]')).toHaveCount(0);
});

test('call steps respond to controls and keep the selected step while scrolling', async ({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/');
  const story=page.locator('.after-hours');
  await story.scrollIntoViewIfNeeded();
  const titles=['A tenant calls','An operator answers','Maintenance takes the call'];
  const photos=['residence','operator','window'];
  for (const step of [0,1,2,1,0]) {
    await story.getByRole('button',{name:titles[step]}).click();
    await expect(story.locator('li:visible h3')).toHaveText(titles[step]);
    await expect(story.locator('picture[data-current] img')).toHaveAttribute('src',new RegExp(photos[step]));
    await page.locator('.teams').scrollIntoViewIfNeeded();
    await story.scrollIntoViewIfNeeded();
    await expect(story.locator('[aria-current=true]')).toHaveAccessibleName(titles[step]);
  }
});

test('short screens and reduced motion have unpinned touch and keyboard controls',async({browser,baseURL})=>{
  const ctx=await browser.newContext({baseURL,viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
  try {
    await blockOffSite(ctx,baseURL);
    const page=await ctx.newPage();
    await page.goto('/');
    const story=page.locator('.after-hours');
    await expect(story).not.toHaveAttribute('data-pinned','');
    const next=story.getByRole('button',{name:'Next stage'});
    const active=story.locator('[data-journey] [data-current] h3');
    await next.tap();
    await expect(active).toHaveText('An operator answers');
    await next.press('ArrowRight');
    await expect(active).toHaveText('Maintenance takes the call');
    await expect(next).toHaveAttribute('aria-disabled','true');
    await next.press('ArrowLeft');
    await expect(active).toHaveText('An operator answers');
    expect(await story.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
    await page.setViewportSize({width:844,height:390});
    await page.emulateMedia({reducedMotion:'no-preference'});
    await expect(story).not.toHaveAttribute('data-pinned','');
    await story.getByRole('button',{name:'Previous stage'}).tap();
    await expect(active).toHaveText('A tenant calls');
  } finally {await ctx.close()}
});

test('the whole call remains readable when scripts are unavailable',async({browser,baseURL})=>{
  const ctx=await browser.newContext({baseURL,javaScriptEnabled:false});
  try {
    await blockOffSite(ctx,baseURL);
    const page=await ctx.newPage();
    await page.goto('/');
    await expect(page.locator('[data-journey] li:visible')).toHaveCount(3);
    await expect(page.locator('.story-controls')).toBeHidden();
    await expect(page.locator('.after-steps a')).toHaveAttribute('href','/answering/live-answering/');
  } finally {await ctx.close()}
});

test("a stale preview cannot replace the most recent service choice",async({page})=>{
  let release!:()=>void;
  const gate=new Promise<void>(go=>{release=go;});
  const requested = page.waitForRequest('**/images/wiring-wide.webp');
  await page.route("**/images/wiring-wide.webp",async r=>{await gate;await r.continue().catch(()=>{})});
  // Firefox may speculatively fetch template images before window.load.
  // The controls are ready when the module executes.
  await page.goto('/security/', { waitUntil:'domcontentloaded' });
  const selected=page.locator('[data-picture][data-selected]');
  try {
    await page.locator('[data-choice=wiring]').focus();
    await requested;
    await page.locator('[data-choice=equipment]').focus();
    await expect(selected).toHaveAttribute('data-picture','equipment');
  } finally {release()}
  await expect(page.locator('[data-picture=wiring]')).toHaveAttribute('data-state','ready');
  await expect(selected).toHaveAttribute('data-picture','equipment');
});

test('one service link covers both the photograph and its unbroken menu title',async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/');
  const menu=page.locator('.service-menu');
  const button=menu.locator('summary');
  for(const w of [1024,1152,1440]) {
    await page.setViewportSize({width:w,height:850});
    await button.click();
    await expect(button).toHaveAccessibleName('Services');
    expect(await button.evaluate(el=>{
      const label=el.querySelector('[data-label]')!;
      return label.clientHeight/parseFloat(getComputedStyle(label).lineHeight);
    })).toBeLessThan(1.1);
    const item=menu.getByRole('link',{name:'Alarm and video monitoring'});
    const photo=item.locator('.menu-photo');
    await photo.hover();
    await expect(item).toHaveAccessibleName('Alarm and video monitoring');
    await expect.poll(()=>photo.evaluate(el=>getComputedStyle(el,'::before').opacity)).toBe("1");
    if(w===1440) {
      await photo.click();
      await expect(page).toHaveURL(/\/monitoring\/$/);
    } else await page.keyboard.press('Escape');
  }
});

test('security previews follow hover and focus without changing touch navigation', async ({page,browser,baseURL})=>{
  await page.goto('/security/');
  const selected = page.locator('.security-view [data-selected]');
  await expect(selected).toHaveAttribute('data-picture','access');
  for (const image of ['wiring','equipment','access']) {
    await page.locator('[data-choice='+image+']').hover();
    await expect(selected).toHaveAttribute('data-picture',image);
    await expect(selected.locator('img')).toBeVisible();
  }
  await page.locator('[data-choice=equipment]').focus();
  await expect(selected).toHaveAttribute('data-picture','equipment');
  const phone=await browser.newContext({baseURL,hasTouch:true,viewport:{width:393,height:852}});
  try {
    await blockOffSite(phone,baseURL);
    const mobile=await phone.newPage();
    await mobile.goto('/security/');
    await mobile.locator('[data-choice=wiring]').tap();
    await expect(mobile).toHaveURL(/\/security\/alarm-systems\/$/);
  } finally { await phone.close(); }
});

test("the installation guide exposes all advice alongside the service links",async({page})=>{
  await page.goto('/security/');
  const advice=page.locator('.installation-advice');
  await expect(advice.locator('h3')).toHaveText(['Before the walls close','After dark','Who needs a key?']);
  await expect(advice.locator('p:visible')).toHaveCount(4);
  await expect(advice.locator('figure,img,details')).toHaveCount(0);
  await expect(advice.getByRole('link')).toHaveAttribute('href','/support/#hewberry');
  await expect(page.locator('.installation-types a')).toHaveCount(3);
});

test("telephone answering leads straight to contact options without a call selector", async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/answering/');
  const intro=page.locator('.answering-hero');
  await expect(intro.getByRole('heading',{name:'Telephone answering'})).toBeVisible();
  await expect(intro.locator('a[href^="tel:"]')).toBeInViewport();
  await expect(intro.getByRole('link',{name:'Find your city'})).toHaveAttribute('href','/answering/locations/');
  await expect(page.locator('main input[type="radio"]')).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText('Example calls');
  await expect(page.getByRole('heading',{name:'After hours or all day'})).toBeInViewport();
});

test("worker check-ins and missed calls are explained without opening a diagram",async({page})=>{
  await page.goto('/worker-safety/#check-ins');
  const section=page.locator('#check-ins');
  await expect(section.locator('details, svg, button')).toHaveCount(0);
  await expect(section.locator('.lead')).toContainText('tries to reach the worker');
  await expect(section.locator('.lead')).toContainText('calls your shift contacts');
  await expect(section.getByRole('heading',{name:'Crews away from cell service'})).toBeVisible();
});

test("quick searches accept keyboard and touch choices and clear without reopening", async ({page,browser,baseURL})=>{
  const touch=await browser.newContext({baseURL,hasTouch:true,viewport:{width:390,height:844}});
  try {
    await blockOffSite(touch,baseURL);
    const phone=await touch.newPage();
    for(const p of [page,phone]) {
      for (const [url,option,expected] of [
        [directory,'Ontario','1 location'],
        ['/support/','Worker safety','2 matches.']
      ]) {
        await p.goto(url);
        const lookup=p.locator('[data-lookup]');
        const input=lookup.locator('input');
        const choices=lookup.getByRole('group');
        const clear=lookup.getByRole('button',{name:'Clear search'});
        if(p===phone) await input.tap();
        else await input.focus();
        await expect(choices).toBeVisible();
        if(p===phone) await choices.getByText(option).tap();
        else {
          await p.keyboard.press('ArrowUp');
          await expect(choices.getByRole('button',{name:option})).toBeFocused();
          await p.keyboard.press('Escape');
          await expect(input).toBeFocused();
          await expect(choices).toHaveCount(0);
          await p.keyboard.press('ArrowDown');
          await expect(choices.locator('button').first()).toBeFocused();
          for(let i=0;i<3;i++) await p.keyboard.press('ArrowDown');
          await p.keyboard.press('Enter');
        }
        await expect(input).toHaveValue(option);
        await expect(choices).toHaveCount(0);
        await expect(p.getByRole('search').getByRole('status')).toHaveText(expected);
        if(p===phone) await clear.tap();
        else await clear.click();
        await expect(input).toHaveValue('');
        await expect(choices).toHaveCount(0);
        await expect(input).toBeFocused();
        await input.fill('Vernon');
        await expect(choices).toHaveCount(0);
        await input.press('Escape');
        await expect(input).toHaveValue('');
      }
    }
  }finally {await touch.close();}
});

test("city search and city headings stay text-only at every breakpoint",async ({page})=>{
  for (const width of [375,393,430,768,1440,1920]) {
    await page.setViewportSize({width,height:900});
    await page.goto(directory);
    await page.getByRole('searchbox').fill('Vernon');
    await expect(page.locator('[data-location-count]')).toHaveText('1 location');
    await expect(page.locator('main :is(img,canvas,figure)')).toHaveCount(0);
    await page.locator('[data-market]:visible a').click();
    await expect(page.locator('main h1')).toContainText('Vernon');
    await expect(page.locator('main :is(img,canvas,figure)')).toHaveCount(0);
    await expect(page.locator('.primary-contact')).toBeInViewport();
  }
});

test("entrance comparison supports dragging, keys and two non-drag alternatives",async({page,browser,baseURL})=>{
  const path='/security/video-surveillance/';
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto(path);
  const slider=page.getByRole('slider');
  await expect(slider).toHaveValue("50");
  const box=(await slider.boundingBox())!;
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
  await page.mouse.down();
  await page.mouse.move(box.x+box.width*.8,box.y+box.height/2,{steps:7});
  await page.mouse.up();
  expect(Number(await slider.inputValue())).toBeGreaterThan(75);
  await slider.press('Home');
  await expect(slider).toHaveAttribute('aria-valuetext','After dark');
  await slider.press('ArrowRight');
  await expect(slider).toHaveValue("1");
  await slider.press('End');
  await expect(slider).toHaveAttribute('aria-valuetext','Daylight');
  const full=page.getByRole('button',{name:'Show daylight'});
  await expect(full).toHaveAttribute('aria-pressed','true');
  await full.click();
  await expect(slider).toHaveValue("50");
  // At tablet width there is room for the general 41ch measure to replace
  // the intended camera introduction if stylesheet order changes.
  await page.setViewportSize({width:768,height:1024});
  expect(await page.locator('.guide-camera .interior-lead').evaluate(async el=>{
    await document.fonts.ready;
    const ruler=document.createElement('span');
    ruler.style.cssText='position:absolute;visibility:hidden;width:36ch';
    el.append(ruler);
    const error=Math.abs(parseFloat(getComputedStyle(el).maxWidth)-ruler.getBoundingClientRect().width);
    ruler.remove();
    return error;
  })).toBeLessThan(1);
  const touch=await browser.newContext({baseURL,hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
  try {
    await blockOffSite(touch,baseURL);
    const phone=await touch.newPage();
    await phone.goto(path);
    for(const [name,value] of [['Show after dark','0'],['Show daylight','100'],['Show daylight','50']]) {
      await phone.getByRole('button',{name}).tap();
      await expect(phone.getByRole('slider')).toHaveValue(value);
      expect(await phone.locator('[data-exposure]').evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
    }
  }finally {await touch.close();}
});

test("the camera guide keeps one exposure and the reading text after an image error",async({page})=>{
  await page.route("**/entrance/day-*.webp",route=>route.abort());
  await page.goto('/security/video-surveillance/');
  await expect(page.getByRole('slider')).toHaveCount(0);
  await expect(page.locator('.entrance img.after')).toBeVisible();
  await expect(page.locator('#topic-1')).toContainText('wall light');
  await expect(page.locator('[data-exposure] button').first()).toBeDisabled();
});

test("alarm response, entry schedules and renovation advice work without JavaScript", async ({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:375,height:812}});
  try {
    await blockOffSite(context,baseURL);
    const page=await context.newPage();
    for (const [path,terms] of [
      ['/monitoring/alarm-monitoring/', ['keyholder first','caretaker','backup','no answer']],
      ['/security/access-control/', ['Employees','tenants','contractors','scheduled visits']],
      ['/security/alarm-systems/', ['side door','another sensor','wiring','panel']],
    ] as const) {
      await page.goto(path);
      for (const term of terms) await expect(page.locator('main')).toContainText(term, {useInnerText:true});
      await expect(page.locator('main :is(fieldset,input,canvas,video)')).toHaveCount(0);
    }
  } finally { await context.close(); }
});

test("the example film honours manual pause, plays once and can be replayed",async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.setViewportSize({width:1280,height:720});
  await page.goto('/monitoring/remote-video-monitoring/');
  const control=page.locator('[data-video-control]');
  const video=page.locator('video');
  const stopped=()=>video.evaluate((v:HTMLVideoElement)=>v.paused);
  await expect(control).toBeInViewport({ratio:.98});
  await expect(control).toHaveAccessibleName('Pause example video');
  await control.click();
  await expect(control).toHaveAccessibleName('Play example video');
  await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));
  await expect(control).not.toBeInViewport();
  await page.evaluate(()=>scrollTo(0,0));
  await expect(control).toBeInViewport();
  await expect.poll(stopped).toBe(true);
  await control.press("Space");
  await expect.poll(stopped).toBe(false);
  await expect(control).toHaveAccessibleName('Replay example video',{timeout:10000});
  await control.press("Enter");
  await expect(control).toHaveAccessibleName('Pause example video');
  await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));
  await expect.poll(stopped).toBe(true);
});

test("reduced motion and data saving require deliberate play and preserve the still if unavailable",async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  const route="/monitoring/remote-video-monitoring/";
  await page.goto(route);
  const video=page.locator('video');
  await expect(video).not.toHaveAttribute("src",/.+/);
  await page.getByRole("button",{name:"Play example video"}).click();
  await expect(video).toBeVisible();
  await page.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:{saveData:true}}));
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto(route);
  await expect(video).not.toHaveAttribute("src",/.+/);
  // Some native players load outside the browser route interceptor. Give
  // the player a real missing local source and let it report the failure.
  // WebKit may load even with preload="none". Start both in one task.
  await video.evaluate((v:HTMLVideoElement)=>{
    v.src='/optics/missing-film.mp4';
    v.parentElement!.querySelector('button')!.click();
  });
  await expect(page.getByText(/Video unavailable/)).toBeVisible({timeout:10000});
  await expect(video).toBeHidden();
  await expect(page.locator('[data-film] img')).toBeVisible();
  await expect(page.locator('.division-phone__link')).toBeVisible();
});

test("service guides retain photos, advice, FAQ and contact paths without animated examples",async ({page})=>{
  for (const path of ['/monitoring/fire-flood/', '/monitoring/alarm-monitoring/', '/security/access-control/',
    '/security/alarm-systems/', '/worker-safety/industrial-monitoring/', '/answering/live-answering/']) {
    await page.goto(path);
    await expect(page.locator('.guide img')).toBeVisible();
    await expect(page.locator('.guide a[href^="tel:"]')).toBeVisible();
    await expect(page.locator('.guide a[href*="/quote/"]')).toBeVisible();
    await expect(page.locator('.guide :is(video, canvas, input, button), .guide-answers input')).toHaveCount(0);
    const links = page.locator('.guide-topics a');
    await expect(links.first()).toBeVisible();
    await links.first().click();
    await expect(page.locator('#topic-1 h2')).toBeInViewport();
    expect(await page.locator('#topic-1 h2').evaluate(el=>el.getBoundingClientRect().top >=
      document.querySelector('.masthead')!.getBoundingClientRect().bottom)).toBe(true);
    await links.last().click();
    const faq = page.locator('#questions details').first();
    await faq.locator('summary').click();
    await expect(faq.locator('p')).toBeVisible();
  }
});

test("contact opens at the selected provider and copies only a public phone number", async({page}) => {
  await page.setViewportSize({width:1440, height:900});
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,"clipboard",{configurable:true, value:{
      writeText:async (number:string) => {
        document.title=number;
        if (number==="306-781-7111") throw new DOMException("Blocked","NotAllowedError");
      }
    }});
  });
  await page.goto("/contact/#four-star");
  await expect(page.locator('#four-star')).toBeInViewport();
  await expect(page.locator('main :is(figure,img,.thumb)')).toHaveCount(0);
  const success=page.getByRole("button",{name:"Copy Prestige Monitoring Station phone number"});
  await success.focus();
  await success.press("Enter");
  await expect(page).toHaveTitle("250-374-0916");
  await expect(success).toHaveText("Copied");
  await expect(page.locator("#prestige-monitoring [role=status]")).toContainText("Copied 250-374-0916");
  await expect(success).toHaveText("Copy");
  const blocked=page.getByRole("button",{name:"Copy Amtrak Communications phone number"});
  await blocked.focus();
  await blocked.press("Enter");
  await expect(blocked).toHaveText("Copy");
  await expect(page.locator("#amtrak [role=status]")).toContainText("Select and copy");
  expect(await page.evaluate(()=>window.getSelection()?.toString())).toBe("306-781-7111");
  await page.setViewportSize({width:320,height:650});
  await expect(page.locator("main a[href^='tel:']:visible")).toHaveCount(4);
});

test("contact numbers remain usable without clipboard support", async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(navigator,"clipboard",{value:undefined}));
  await page.goto("/contact/");
  await expect(page.locator("button[data-copy]:visible")).toHaveCount(0);
  await expect(page.locator("main a[href^='tel:']:visible")).toHaveCount(4);
});

test("the companies photo replaces the shield and keeps the team links usable",async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/our-companies/');
  await expect(page.locator('[data-shield], .company-studio video')).toHaveCount(0);
  const photo=page.locator('.company-studio img');
  await expect(photo).toBeVisible();
  await expect.poll(()=>photo.evaluate((i:HTMLImageElement)=>i.naturalWidth)).toBeGreaterThan(0);
  await page.evaluate(()=>scrollTo(0,231));
  await expect(page.locator('.company-list .utility-phone').first()).toBeInViewport();
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.reload();
  await page.locator('[data-year]').last().scrollIntoViewIfNeeded();
  await expect(page.locator('[data-year][data-count]')).toHaveCount(0);
  await expect(page.locator('[data-year]')).toHaveText(['1981','2012']);
});

test("company names, direct contacts and service links are readable without illustrations", async ({page}) => {
  await page.goto('/our-companies/');
  const rows = page.locator('.company-list li');
  await expect(rows).toHaveCount(4);
  await expect(rows.locator('img, svg:not(.arrow), canvas')).toHaveCount(0);
  for (const row of await rows.all()) {
    await expect(row.getByRole('heading')).toBeVisible();
    await expect(row.locator('a[href^="tel:"]')).toBeVisible();
    await expect(row.locator('.company-list__links a')).toHaveCount(2);
  }
});

test("the lost key fob has a keyboard reverse and rests without a GPU",async({page})=>{
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.addInitScript(()=>{
    const old=HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype,"getContext",{value:function(id:string,...args:unknown[]){
      if (id==="webgl2") return null;
      return Reflect.apply(old,this,[id,...args]);
    }});
  });
  const res=await page.goto('/lost/');
  expect(res?.status()).toBe(404);
  const turn=page.getByRole("button",{name:"Turn the key fob over"});
  const key=page.locator('[data-fob] img');
  await turn.focus();
  await turn.press('Enter');
  await expect(key).toHaveAttribute('src',/key-back\.webp$/);
  await expect(page.locator('[data-fob] canvas')).toBeHidden();
  await expect(page.locator('[data-fob] [role=status]')).toContainText('404');
  await turn.press('Space');
  await expect(key).toHaveAttribute('src',/key\.webp$/);
  await expect(turn).toBeFocused();
  await page.locator('main [href="/support/"]').click();
  await expect(page).toHaveURL(/\/support\/$/);
});

test("the key fob gives motion an end and switches to its still under reduced motion",async({page})=>{
  await page.setViewportSize({width:1280,height:780});
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto('/lost/');
  const turn=page.locator('[data-fob] button');
  const key=page.locator('[data-fob] img');
  await turn.focus();
  await turn.press('Enter');
  const ready=page.locator('[data-fob] canvas:visible,[data-fob] img[src$="key-back.webp"]:visible');
  await expect(ready).toHaveCount(1);
  await expect(key).toHaveAttribute('src',/key-back\.webp$/,{timeout:5500});
  await expect(key).toBeVisible();
  await turn.press('Space');
  await page.emulateMedia({reducedMotion:"reduce"});
  await expect(page.locator('[data-fob] canvas')).toBeHidden();
  await expect(key).toHaveAttribute('src',/key\.webp$/);
  await turn.click();
  await expect(key).toHaveAttribute('src',/key-back\.webp$/);
  await expect(page.locator('[data-fob] canvas')).toBeHidden();
});

test("failed token art leaves the full error code and both routes",async({page})=>{
  await page.route('**/optics/key*.webp',route=>route.abort());
  await page.goto('/lost/');
  await expect(page.locator('[data-fob] button')).toBeHidden();
  await expect(page.locator('[data-fob] .digit-zero')).toBeVisible();
  await expect(page.locator('.missing-page__copy nav a:visible')).toHaveCount(2);
});

test("footer keeps each number paired with its team and has a finite keyboard return",async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/quote/');
  await page.evaluate(()=>document.fonts.ready);
  const footer=page.getByRole('contentinfo');
  const signature=footer.getByRole('link',{name:'Prestige Group',exact:true});
  const plate=signature.locator('.brand__text');
  const top=footer.getByRole('link',{name:'Back to top'});
  const numbers=footer.locator('.footer-phones a[href^="tel:"]');
  await expect(numbers).toHaveCount(4);
  const start=await plate.evaluate(el=>el.getBoundingClientRect().width);
  await signature.focus();
  await expect(signature).toBeFocused();
  await expect(signature).toHaveCSS('color','rgb(198, 208, 221)');
  await signature.hover();
  await expect(plate).toHaveCSS('background-image','none');
  expect(await plate.evaluate(el=>el.getAnimations({subtree:true}).some(a=>a instanceof CSSAnimation))).toBe(false);
  expect(await plate.evaluate(el=>el.getBoundingClientRect().width)).toBeCloseTo(start,1);
  await page.keyboard.press('Tab');
  await expect(top).toBeFocused();
  const distances=await top.evaluate(el=>[...el.querySelectorAll('path')].map(path=>{
    const anim=path.getAnimations().find(a=>a instanceof CSSAnimation && a.animationName==='lift-mark');
    return anim?.effect?.getComputedTiming().endTime;
  }));
  expect(distances).toEqual([1600,1600]);
  await page.keyboard.press('Enter');
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(0);
  await expect(page).toHaveURL(/#top$/);
  await page.setViewportSize({width:1024,height:768});
  const heights=await numbers.evaluateAll(links=>links.map(link=>link.clientHeight));
  expect(Math.max(...heights)-Math.min(...heights)).toBeLessThan(3);
});

test("reduced motion leaves a readable footer with no sequence request",async({page})=>{
  const frames:string[]=[];
  page.on('request',r=>{if(/\/glass\/signature(?:-small)?\.avif/.test(r.url()))frames.push(r.url());});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width:390,height:844});
  await page.goto('/contact/');
  const name=page.locator('.signature .brand');
  await name.focus();
  await expect(name).toHaveAccessibleName("Prestige Group");
  await expect(name.locator('.brand__text')).toBeVisible();
  await expect(name.locator('svg,img')).toHaveCount(0);
  await page.locator('.back-top').focus();
  expect(await page.locator('.signature').evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
  await page.keyboard.press('Enter');
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(0);
  expect(frames).toEqual([]);
});

test("reopening a menu during its exit and tabbing after Escape skip hidden links",async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/');
  for(const [width,selector,after] of [
    [1440,'.service-menu','.primary-nav a[href="/our-companies/"]'],
    [390,'.mobile-menu','.opening__copy a[href="#services"]'],
  ] as const){
    await page.setViewportSize({width,height:874});
    const disclosure=page.locator(selector);
    const button=disclosure.locator('summary');
    await button.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(130);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(75);
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await expect(disclosure.locator('a').first()).toBeFocused();
    await expect(disclosure.locator('.menu-list')).toHaveCSS('clip-path','none');
    await expect(disclosure.locator('.menu-services a:visible')).toHaveCount(4);
    if (width===1440) {
      // Focus releases every picture, including the last delayed one.
      const revealed=await disclosure.locator('.menu-photo').evaluateAll(photos=>photos.map(photo=>{
        const style=getComputedStyle(photo);
        return style.visibility==='visible' && style.clipPath==='none';
      }));
      expect(revealed).toEqual([true,true,true,true]);
    }
    await page.keyboard.press('Escape');
    await expect(button).toBeFocused();
    await expect(disclosure.locator('.menu-panel')).toHaveJSProperty('inert',true);
    await page.keyboard.press('Tab');
    await expect(page.locator(after)).toBeFocused();
    await expect(disclosure).toHaveJSProperty('open',false);
    if (width===390) {
      // Leaving the banner for the first link on the page should interrupt
      // the curtain, even if the browser can animate native disclosure exits.
      expect(await disclosure.evaluate(el=>!CSS.supports('selector(details::details-content)') ||
        getComputedStyle(el,'::details-content').transitionProperty==='none')).toBe(true);
    }
  }
});

test("entering a service keeps a single readable title without animating the letters", async ({ page }) => {
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.addInitScript(()=>{
    new MutationObserver(records=>{
      for (const record of records) for (const el of record.addedNodes) {
        if (el instanceof HTMLElement && el.matches('.title-wave')) {
          document.documentElement.dataset.wave = [
            el.getAttribute('aria-hidden'),
            el.parentElement?.textContent?.trim(),
            Array.from(el.children, item=>item.getAttribute('data-glyph')).join(''),
          ].join('|');
        }
      }
    }).observe(document,{childList:true,subtree:true});
  });
  const title = page.locator("h1");
  const arrived = () => page.locator('html').getAttribute('data-wave');
  await page.goto('/answering/');
  await page.evaluate(()=>document.fonts.ready);
  expect(await arrived()).toBeNull();
  await page.locator('.service-menu summary').click();
  await page.locator('.service-menu a[href="/security/"]').click();
  await page.waitForURL('**/security/');
  await expect(title).toHaveAccessibleName('Security systems');
  await expect(title).toHaveText('Security systems');
  expect(await arrived()).toBeNull();
  await expect(title).toHaveCSS('animation-name','none');
  await page.keyboard.press('Tab');
  await expect(title.locator('.title-wave')).toHaveCount(0);
  await expect(title).toHaveAccessibleName('Security systems');
  await page.reload();
  expect(await arrived()).toBeNull();
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('.service-menu summary').click();
  await page.locator('.service-menu a[href="/monitoring/"]').click();
  await expect(title).toHaveAccessibleName('Alarm and video monitoring');
  expect(await arrived()).toBeNull();
});

for (const font of ['geist','manrope']) {
  test(`a failed font keeps the static heading during service navigation (${font})`, async ({page,baseURL}) => {
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.addInitScript(()=>{
      new MutationObserver(records=>{
        if (records.some(record=>Array.from(record.addedNodes).some(
          node=>node instanceof Element && node.matches('.title-wave'))))
          document.documentElement.dataset.wave='added';
      }).observe(document,{childList:true,subtree:true});
    });
    let blocked = false;
    await page.route(`**/fonts/${font}.woff2`, route=>{ blocked=true; return route.abort(); });
    await page.goto('/worker-safety/', {referer:baseURL+'/'});
    await expect(page.locator('h1')).toHaveAccessibleName('Workforce safety');
    await page.evaluate(()=>document.fonts.ready);
    expect(blocked).toBe(true);
    expect(await page.locator('html').getAttribute('data-wave')).toBeNull();
  });
}

test("phone controls respond within their own edges",async ({browser,baseURL})=>{
  const ctx=await browser.newContext({baseURL,viewport:{width:390,height:844},hasTouch:true});
  try {
    await blockOffSite(ctx,baseURL);
    const p=await ctx.newPage();
    for (const [path,selector] of [
      ["/","[data-motion-toggle],.action,[data-disclosure] summary,.back-top"],
      ["/security/video-surveillance/","[data-exposure] button"],
      ["/answering/locations/","[data-market] a"],
      ["/contact/",".dial button"],
      ["/lost/","[data-fob] button"],
      ["/quote/",".quote-option,.quote-option input"],
    ]) {
      await p.goto(path);
      const states=await p.locator(selector).evaluateAll(els=>els.map(el=>getComputedStyle(el).getPropertyValue("-webkit-tap-highlight-color")));
      expect(states.length).toBeGreaterThan(0);
      for(const state of states) {
        // Gecko lacks this property. The ordinary keyboard ring is checked separately.
        if(state) expect(state,path).toBe("rgba(0, 0, 0, 0)");
      }
    }
  }finally{await ctx.close()}
});
