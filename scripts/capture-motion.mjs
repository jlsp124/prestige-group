import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';

const [site = 'http://127.0.0.1:4321/', folder = 'cook/stills/motion'] = process.argv.slice(2);
const origin = new URL(site);
if (!['127.0.0.1', 'localhost', '[::1]'].includes(origin.hostname)) {
  throw new Error('Use the local Prestige preview URL.');
}

const destination = resolve(folder);
await mkdir(destination, { recursive: true });
const browser = await chromium.launch({
  channel: process.platform === 'win32' && !process.env.PRESTIGE_TEST_BROWSER ? 'chrome' : undefined,
  executablePath: process.env.PRESTIGE_TEST_BROWSER,
});

const observations = [];
try {
  for (const state of [
    { name: 'desktop', viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' },
    { name: 'phone-reduced', viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' },
  ]) {
    const { name, ...contextOptions } = state;
    const context = await browser.newContext(contextOptions);
    const page = await context.newPage();
    await page.goto(new URL('/monitoring/', origin).href, { waitUntil: 'load' });

    const stage = page.locator('[data-response-stage]');
    const choice = page.locator('[data-response-step="signals"]');
    for (const visible of [0.1, 0.45, 0.85]) {
      const entry = await stage.evaluate(async (frame, entered) => {
        const rect = frame.getBoundingClientRect();
        scrollTo(0, scrollY + rect.top - innerHeight + rect.height * entered);
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        return {
          entered,
          clipPath: getComputedStyle(frame).clipPath,
          width: frame.getBoundingClientRect().width,
          supported: CSS.supports('animation-timeline', 'view()'),
        };
      }, visible);
      observations.push({ state: name, entry });
    }
    await stage.scrollIntoViewIfNeeded();
    const setup = page.locator('[data-response-step="setup"]');
    await setup.focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => {
      const frame = document.querySelector('[data-response-stage]');
      return frame?.dataset.responseActive === 'setup' && frame.querySelectorAll('picture').length === 1;
    });
    await stage.locator('img').evaluate((image) => image.decode());
    await stage.screenshot({ path: resolve(destination, name + '-initial.png') });
    await choice.focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.querySelector('[data-response-stage]')?.dataset.responseActive === 'signals');

    if (state.reducedMotion === 'no-preference') {
      for (const time of [30, 70, 140, 245]) {
        const frame = await stage.evaluate((section, progress) => {
          const animations = section.getAnimations({ subtree: true }).filter(({ effect }) => (
            effect instanceof KeyframeEffect && effect.target?.matches('picture, [data-response-seam]')
          ));
          const animation = animations.find(({ effect }) => (
            effect instanceof KeyframeEffect && effect.target?.matches('picture')
          ));
          if (!animation) throw new Error('The response transition was not active.');
          for (const item of animations) {
            item.pause();
            item.currentTime = progress;
          }
          return {
            time: progress,
            duration: animation.effect.getTiming().duration,
            easing: animation.effect.getTiming().easing,
            opacity: Array.from(section.querySelectorAll('picture'), (picture) => getComputedStyle(picture).opacity),
            clipPath: Array.from(section.querySelectorAll('picture'), (picture) => getComputedStyle(picture).clipPath),
            seam: getComputedStyle(section.querySelector('[data-response-seam]')).transform,
          };
        }, time);
        observations.push({ state: name, ...frame });
        await stage.screenshot({ path: resolve(destination, name + '-' + time + 'ms.png') });
      }
      await stage.evaluate((section) => {
        for (const animation of section.getAnimations({ subtree: true })) {
          const effect = animation.effect;
          if (effect instanceof KeyframeEffect && effect.target?.matches('picture, [data-response-seam]')) animation.finish();
        }
      });
      await page.waitForFunction(() => document.querySelector('[data-response-stage]')?.querySelectorAll('picture').length === 1);
    }

    const end = await stage.evaluate((section) => ({
      key: section.getAttribute('data-response-active'),
      animationCount: section.getAnimations({ subtree: true }).filter(({ effect }) => (
        effect instanceof KeyframeEffect && effect.target?.matches('picture, [data-response-seam]')
      )).length,
      imageCount: section.querySelectorAll('img').length,
    }));
    observations.push({ state: name, end, focus: await choice.evaluate((button) => button === document.activeElement) });
    await stage.screenshot({ path: resolve(destination, name + '-final.png') });

    const back = page.locator('[data-response-step="setup"]');
    await back.focus();
    await page.keyboard.press('Space');
    await page.waitForFunction(() => document.querySelector('[data-response-stage]')?.dataset.responseActive === 'setup');
    const reversal = await stage.evaluate((section, still) => {
      const frames = section.getAnimations({ subtree: true }).filter(({ effect }) => (
        effect instanceof KeyframeEffect && effect.target?.matches('picture, [data-response-seam]')
      ));
      for (const frame of frames) {
        frame.pause();
        frame.currentTime = 115;
      }
      const movingPhoto = frames.find(({ effect }) => effect.target.matches('picture'));
      return {
        still,
        image: section.querySelector('picture:last-of-type img')?.currentSrc,
        images: section.querySelectorAll('picture').length,
        startClip: movingPhoto?.effect.getKeyframes()[0].clipPath ?? null,
      };
    }, state.reducedMotion === 'reduce');
    observations.push({ state: name, reversal, focus: await back.evaluate((button) => button === document.activeElement) });
    await stage.screenshot({ path: resolve(destination, name + '-return.png') });
    await context.close();
  }
  await writeFile(resolve(destination, 'motion.json'), JSON.stringify(observations, null, 2) + '\n');
} finally {
  await browser.close();
}
