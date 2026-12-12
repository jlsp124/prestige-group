import AxeBuilder from "@axe-core/playwright";
import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { expectedRoutes, sourceRoutes } from "./route-inventory.ts";

const directory = "/answering/locations/";
const divisions = ["/security/", "/monitoring/", "/answering/", "/worker-safety/"];
const viewportWidths = [320, 375, 390, 402, 430, 768, 1024, 1440, 1920];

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

test("home preserves a clear service action at every requested width in reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of viewportWidths) {
    await page.setViewportSize({ width, height: width >= 1024 ? 900 : 844 });
    await page.goto("/");
    const action = page.getByRole("link", { name: /find a service/i }).first();
    await expect(action, `CTA at ${width}px`).toBeInViewport();
    const box = await action.boundingBox();
    expect(box?.height ?? 0, `CTA height at ${width}px`).toBeGreaterThanOrEqual(44);
    const layout = await measureLayout(page);
    expect(layout.documentWidth, `${width}px: ${layout.scrollTargets.join(", ")}`).toBeLessThanOrEqual(layout.viewportWidth + 1);
  }
});

test("the entrance keeps core headings and actions available during early paint", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  for (const path of ["/", `${directory}kamloops/`]) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    const samples = await page.evaluate(async () => {
      const heading = document.querySelector("h1");
      const primary = document.querySelector('main .hero a.action') ?? document.querySelector('header a[href="/quote/"]');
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
    await expect(page.getByRole("banner").getByRole("link", { name: "Get a quote", exact: true })).toBeInViewport();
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
  const serviceAction = page.getByRole("main").getByRole("link", { name: /find a service/i }).first();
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
    isMobile: true,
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

test("desktop navigation reaches the service index and quote directly", async ({ page }) => {
  await page.goto("/");
  const banner = page.getByRole("banner");
  const services = banner.getByRole("link", { name: "Services", exact: true });
  await expect(services).toBeVisible();
  await services.click();
  await expect(page).toHaveURL(/#services$/);
  await expect(page.getByRole("main").locator("#services")).toBeVisible();
  await banner.getByRole("link", { name: "Get a quote", exact: true }).click();
  await expect(page).toHaveURL(/\/quote\/$/);

  const brand = page.getByRole("banner").getByRole("link", { name: "Prestige Group", exact: true });
  await expect(brand).toHaveAttribute("href", "/");
  await expect(brand.locator('img[src="/review-mark.svg"]')).toHaveAttribute("alt", "");
  await brand.click();
  await expect(page).toHaveURL(/\/$/);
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
  } finally {
    await context.close();
  }
});

test("response chapters update through the keyboard with reduced motion enabled", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/monitoring/");
  const stage = page.locator("[data-response-stage]");
  await expect(stage).toHaveAttribute("data-response-active", "contact");
  await expect(page.locator('[data-response-step="contact"]')).toHaveAttribute("aria-pressed", "true");
  const openSignals = page.locator('[data-response-step="signals"]');
  const backToSetup = page.locator('[data-response-step="setup"]');
  await openSignals.focus();
  await page.keyboard.press("Enter");
  await expect(stage).toHaveAttribute("data-response-active", "signals");
  await expect(openSignals).toHaveAttribute("aria-pressed", "true");
  await expect(backToSetup).toHaveAttribute("aria-pressed", "false");
  await expect(openSignals).toBeFocused();
  expect(await stage.evaluate((element) =>
    element.getAnimations({ subtree: true }).filter((animation) => animation.playState === "running").length
  )).toBe(0);
  await backToSetup.focus();
  await page.keyboard.press("Space");
  await expect(stage).toHaveAttribute("data-response-active", "setup");
});

test("the normal-motion response crop opens around a stationary frame", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/monitoring/");
  const supported = await page.evaluate(() => CSS.supports("animation-timeline", "view()") &&
    CSS.supports("animation-range", "entry 5% entry 70%"));
  test.skip(!supported, "This browser uses the complete still crop.");
  const stage = page.locator("[data-response-stage]");
  const peek = async (fraction: number) => stage.evaluate(async (element, entered) => {
    const first = element.getBoundingClientRect();
    scrollTo(0, scrollY + first.top - innerHeight + first.height * entered);
    await new Promise<void>((complete) => requestAnimationFrame(() => requestAnimationFrame(() => complete())));
    const after = element.getBoundingClientRect();
    const clip = getComputedStyle(element).clipPath;
    const percent = Number(clip.match(/([\d.]+)%/)?.[1]);
    return { x: after.x, width: after.width, percent };
  }, fraction);
  const arriving = await peek(.12);
  const settled = await peek(.85);
  expect(arriving.percent).toBeGreaterThan(8);
  expect(settled.percent).toBe(0);
  expect([arriving.x, arriving.width]).toEqual([settled.x, settled.width]);

  const [handoff] = await Promise.all([
    stage.evaluate((element) => new Promise<{ remaining: number; caption: boolean }>((resolve) => {
      const track = new MutationObserver(() => {
        if (element.getAttribute("data-response-active") !== "signals") return;
        track.disconnect();
        const photo = element.querySelector("picture:last-of-type");
        const clip = photo ? getComputedStyle(photo).clipPath : "";
        resolve({
          remaining: Number(clip.match(/([\d.]+)%/)?.[1] ?? 0),
          caption: Boolean(element.closest("[data-response]")?.querySelector('[data-response-panel="signals"]:not([hidden])')),
        });
      });
      track.observe(element, { attributes: true, attributeFilter: ["data-response-active"] });
    })),
    page.locator('[data-response-step="signals"]').click(),
  ]);
  expect(handoff.caption).toBe(true);
  expect(handoff.remaining).toBeLessThanOrEqual(40);
});

test("a failed response photograph leaves the prior image and service links usable", async ({ page }) => {
  await page.route(/\/images\/verification-(?:wide|compact)\.webp$/, (route) => route.abort());
  await page.goto("/monitoring/");
  const stage = page.locator("[data-response-stage]");
  await page.locator('[data-response-step="signals"]').click();
  const feedback = page.locator("[data-response-status]");
  await expect(feedback).toContainText(/unavailable|could not load|couldn.t load/i);
  await expect(feedback).toHaveAttribute("data-error", "");
  await expect(feedback).toBeVisible();
  await expect(stage).toHaveAttribute("data-response-active", "contact");
  await expect(stage.locator("img")).toHaveCount(1);
  await expect(stage.locator("img")).toHaveJSProperty("complete", true);
  expect(await stage.locator("img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await page.getByRole("main").locator('a[href="/monitoring/alarm-monitoring/"]').first().click();
  await expect(page).toHaveURL(/\/monitoring\/alarm-monitoring\/$/);
});

test("the latest phone chapter wins when an earlier photo is still loading", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  let releaseVerification = () => {};
  let markTransferStarted = () => {};
  let markTransferFinished = () => {};
  const blocked = new Promise<void>((release) => { releaseVerification = release; });
  const transferStarted = new Promise<void>((release) => { markTransferStarted = release; });
  const transferFinished = new Promise<void>((release) => { markTransferFinished = release; });

  try {
    const page = await context.newPage();
    await page.route(/\/images\/verification-(?:wide|compact)\.webp$/, async (route) => {
      markTransferStarted();
      await blocked;
      await route.continue().catch(() => {});
      markTransferFinished();
    });
    await page.goto("/monitoring/");
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const stage = page.locator("[data-response-stage]");
    const industry = page.locator(".detail-faq");
    const industryTop = () => industry.evaluate((section) => section.getBoundingClientRect().top + scrollY);
    const startingTop = await industryTop();
    await page.locator('[data-response-step="setup"]').tap();
    await expect(stage).toHaveAttribute("data-response-active", "setup");
    await expect(page.getByRole("link", { name: "See alarm monitoring", exact: true })).toHaveCount(0);
    expect(await industryTop()).toBeCloseTo(startingTop, 1);
    const verify = page.locator('[data-response-step="signals"]');
    const respond = page.locator('[data-response-step="contact"]');
    await verify.tap();
    await transferStarted;
    await expect(verify).toHaveAttribute("data-loading", "");
    await expect(verify).toHaveAttribute("aria-busy", "true");
    await expect(stage).toHaveAttribute("data-response-active", "setup");
    await respond.tap();
    await expect(stage).toHaveAttribute("data-response-active", "contact");
    await expect(verify).not.toHaveAttribute("aria-busy");
    await expect(respond).toHaveAttribute("aria-pressed", "true");
    releaseVerification();
    await transferFinished;
    await expect(stage.locator("picture")).toHaveCount(1);
    await expect(stage).toHaveAttribute("data-response-active", "contact");
    await expect(page.getByRole("link", { name: "See alarm monitoring", exact: true })).toBeVisible();
    expect(await industryTop()).toBeCloseTo(startingTop, 1);
  } finally {
    releaseVerification();
    await context.close();
  }
});

test("the answering province finder exposes city and provider routes without scripting", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto("/answering/");
    const finder = page.locator(".market-finder");
    await expect(finder.getByRole("link", { name: /Kamloops.*Four Star/i })).toBeVisible();
    await finder.locator("summary").filter({ hasText: "Saskatchewan" }).click();
    await expect(finder.getByRole("link", { name: /Kamloops.*Four Star/i })).toBeHidden();
    await finder.getByRole("link", { name: /Regina.*Amtrak/i }).click();
    await expect(page).toHaveURL(/\/answering\/locations\/regina\/$/);
  } finally {
    await context.close();
  }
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
  await page.locator("#amtrak").getByRole("link", { name: "Shared client login", exact: true }).click();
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
  await expect(form.getByLabel("Service", { exact: true })).toHaveValue("safety");
  await submit.click();
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute("aria-invalid", "true");

  const requests: string[] = [];
  page.on("request", (request) => requests.push(`${request.method()} ${request.url()}`));
  const urlBefore = page.url();
  await name.fill("QA Visitor");
  await form.getByLabel("Email address").fill("visitor@example.test");
  await form.getByLabel("Service", { exact: true }).selectOption({ index: 1 });
  await form.getByLabel("City", { exact: true }).fill("Kamloops");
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
  await form.getByLabel("City", { exact: true }).fill("Vernon");
  await expect(form.getByRole("region", { name: "Request details" })).toBeHidden();
  await submit.click();
  await expect(form.getByRole("region", { name: "Request details" })).toContainText(/Vernon/i);
  expect(requests).toEqual([]);
  await form.getByRole("button", { name: "Clear the form" }).click();
  await expect(name).toBeFocused();
  await expect(name).toHaveValue("");
  await expect(form.getByLabel("Service", { exact: true })).toHaveValue("safety");
  await expect(form.getByRole("region", { name: "Request details" })).toBeHidden();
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

test("the camera develops once and native scrolling travels into the lens", async ({page}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const stage = page.locator("[data-optics]");
  await expect(stage).toHaveAttribute("data-ready", "");
  const light = stage.locator("[data-camera]");
  await page.mouse.move(300, 400);
  await expect.poll(() => light.evaluate(el => el.style.getPropertyValue("--light-x"))).not.toBe("");
  await page.evaluate(() => scrollTo(0, innerHeight * .58));
  await expect(stage.locator("canvas")).toBeVisible();
  expect(await stage.locator("canvas").evaluate((el: HTMLCanvasElement) => el.width <= 1728)).toBe(true);
  await page.evaluate(() => scrollTo(0,0));
  await expect(stage.locator("canvas")).toBeHidden();
  await page.locator(".find-service").click();
  await expect(page.locator("#services")).toBeFocused();
  await page.locator('#services a[href="/monitoring/"]').click();
  await expect(page).toHaveURL(/\/monitoring\/$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/#services$/);
  await expect(page.locator('#services a[href="/monitoring/"]')).toBeInViewport();
  await page.goForward();
  await expect(page).toHaveURL(/\/monitoring\/$/);
  await page.locator("header .brand").click();
  await expect(stage).not.toHaveAttribute("data-ready", "");
  await expect(page.locator('.find-service')).toBeInViewport();
});

test("blocked camera media and an unavailable renderer leave the four direct choices", async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {value: () => null});
  });
  await page.route(/\/images\/(?:infrared|glass|pupil)-/, route => route.abort());
  await page.setViewportSize({width:390,height:844});
  await page.goto("/");
  await expect(page.locator("[data-optics]")).toHaveAttribute("data-failed", "");
  await expect(page.locator('.install-call')).toHaveAttribute('href','tel:+17784754320');
  await page.locator(".find-service").click();
  await expect(page.locator("#services nav a")).toHaveCount(4);
  await page.locator('#services a[href="/security/"]').click();
  await expect(page.locator('main a[href="tel:+17784754320"]')).toBeVisible();
});

test("slow camera loading cannot block support and reduced motion uses just the still", async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  let release!: () => void;
  const gate = new Promise<void>(resolve => {release=resolve});
  await page.route(/\/images\/infrared-/,async route => {
    await gate;
    await route.continue().catch(() => {});
  });
  const crops: string[] = [];
  page.on('request',r=>{ if (/\/(glass|pupil)-/.test(r.url())) crops.push(r.url()); });
  try {
    await page.goto("/", {waitUntil:"domcontentloaded"});
    await expect(page.locator(".find-service")).toBeInViewport();
    await expect(page.locator("header .desktop-nav a[href='/support/']")).toBeInViewport();
    await page.locator(".find-service").click({noWaitAfter:true});
    await expect(page.locator("#services nav a").first()).toBeInViewport();
  } finally { release(); }
  await page.waitForLoadState('load');
  await expect(page.locator("[data-optics] canvas")).toBeHidden();
  expect(crops).toEqual([]);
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
