# Loading, motion and resource use

Private local measurements on Windows, 20 December 2026. These numbers describe this build and this host. There is no customer population, production origin, CDN or field INP measurement. Do not treat a local result as a field percentile or a promise about a phone.

## How to read the numbers

The [performance probe](../scripts/profile-load.mjs) injected [Google's web-vitals 6.2.3](https://github.com/GoogleChrome/web-vitals) into an isolated browser for testing. No analytics code or reporting endpoint ships. It exercised real pointer or touch input on Call, Close, Menu, Escape and a page-specific action. These include an alarm step, a situation switch, an urgent call, typing into both searches, worksheet validation and questions.

Chrome 159.0.8154.108 ran against the built Astro preview on loopback. Three visits per route per condition, 72 measured documents in total. The 1440 × 900 desktop used native speed at 1×. The 390 × 844 touch viewport used 2× pixel density, 4× CPU slowdown, 150 ms request latency, 1.6 Mbit/s down and 0.75 Mbit/s up. A repeat is a second navigation in the same tab with normal cache revalidation. The first visit in each pair is unscored. LCP includes image decoding and browser paint. INP covers the tested interactions only. Transfer includes completed resource entries just before interaction, not a full scroll of the page.

[Core Web Vitals](https://web.dev/articles/vitals) targets are LCP ≤ 2500 ms, INP ≤ 200 ms and CLS ≤ 0.1. During implementation all 72 runs were inside those limits. These are nearest-rank 75th percentiles over 24 lab trials in each group. They are useful for regression review. The maximum exposes variation including initial browser startup.

| Condition | LCP p75 / max (ms) | INP p75 / max (ms) | Maximum CLS |
| --- | ---: | ---: | ---: |
| Desktop cold | 192 / 744 | 32 / 160 | 0 |
| Throttled phone cold | 1488 / 1824 | 120 / 152 | 0 |
| Throttled phone repeat | 508 / 516 | 120 / 136 | 0 |

### Median of three visits per route

| Page | Desktop LCP / INP (ms) | Phone LCP / INP (ms) | Repeat phone LCP / INP (ms) | Phone transfer (KB) |
| --- | ---: | ---: | ---: | ---: |
| Home | 144 / 32 | 1756 / 136 | 460 / 128 | 263 |
| Security | 108 / 32 | 1276 / 120 | 508 / 104 | 98 |
| Monitoring | 144 / 32 | 1492 / 104 | 512 / 104 | 102 |
| Answering | 216 / 48 | 1292 / 120 | 488 / 104 | 57 |
| Workforce safety | 124 / 32 | 1336 / 120 | 512 / 120 | 105 |
| Support | 188 / 32 | 1284 / 120 | 480 / 120 | 50 |
| Quote | 176 / 32 | 1240 / 104 | 476 / 112 | 50 |
| Answering locations | 172 / 32 | 1268 / 120 | 488 / 120 | 56 |

## What changed

- Chrome's native lazy-load distance fetched four large overlapping illustrations below the opening. The [service list](../src/components/home/Services.astro) now uses four 366 px thumbnails and requests large alternates on selection. The selected wide camera photo and night building have AVIF sources. Compared 1:1 details before accepting the smaller files. Initial homepage transfer fell from 756,499 to 486,189 bytes on desktop and from 386,732 to 263,124 on phone in this test. Which lazy images have completed at the observation point varies.
- One 33,760 byte Latin Onest variable WOFF2 is preloaded locally with swap. No extra weights, icon font or hosted font CSS. The high-priority picture selects a 52,365 byte 960 px AVIF on the 2× phone, 83,558 byte 1440 px on the desktop, and up to 2400 px on large/dense displays. WebP alternatives remain. A small embedded copy can stand in if requests fail. Lighting adds 57,638 bytes on capable devices. Text and actions don't wait for the light.
- [Bundle inventory](../scripts/profile-bundles.mjs) follows script imports and includes inline JavaScript. The home used 8,721 raw JS bytes (3,352 gzipped estimate) and 39,087 CSS bytes (10,696 gzipped estimate). The heaviest route used 15,343 JS bytes and 60,525 CSS bytes. Inline code is included in HTML transfer. Do not add it twice. Three local stylesheets block first paint on the homepage to keep the page readable from the first frame. No third-party resources were requested.
- The [property movie](../public/optics/property.mp4) is a 487,677 byte silent 1088 × 612 H.264 clip, 104 frames over 4.33 seconds. A poster stands on its own. The movie is assigned only in view and skips reduced motion, data saving and slow connections. Observed zero dropped frames during the background and offscreen repeat. An earlier full-speed standalone run dropped one.
- The glass uses decoded stills and registered light exposures. There is no WebGL context, 3D library or texture pipeline to download. The optional 2D station map caps its backing width at 1440 px, with lower scale on touch. Reduced motion, limited memory, data saving, failed drawing and failed data preserve the static explanation.

## Frame and memory checks

The [touch trace](../scripts/profile-scroll.mjs) sent three swipes through the station story in each of six runs. The median animation-frame gap was 16.7 ms, equivalent to about 60 updates/s. The 95th percentile was 33.3–33.4 ms. The first two baseline runs had isolated 150 and 117 ms gaps. The third and all three CPU-throttled repeats peaked near 33.5 ms. This does not show throttling improves frame rate. First loads and cold graphics initialization were visibly more variable. A 4× cold homepage load also showed a 300 ms startup frame gap. The trace measures browser callbacks, not every presented display frame.

The [lifecycle test](../scripts/profile-lifecycle.mjs) uses a separate Chromium 159.0.8154.6 process and disposable profile with real tab visibility. It saw reduced motion enabled by default. It explicitly enabled motion inside that test, verified the effect was running, backgrounded and returned to the page, and tested pause on both hidden and offscreen video. No OS setting changed.

- Glass effects released offscreen and in the background. The desktop test canvas measured 659 × 557. An uninitialised canvas kept its 300 × 150 browser default in the static cases.
- Chrome reported hardware compositing and rasterisation on AMD Radeon 840M via ANGLE/D3D11. GPU-process CPU time increased by 0.552 s over 3.33 s of pointer motion and 0.094 s over 1.67 s of settling and idle. These are process counters. GPU occupancy, device VRAM, battery draw and thermal behaviour remain unmeasured.
- After forced collection, the 5th and 30th home interaction loops both showed 738 DOM nodes and 69 listeners. Used JS heap went from 2.27 to 2.31 MB. After four and eight circuits of monitoring, answering, support and home there were seven retained documents, 4,312 nodes, 199 listeners and about 3.93 MB used JS heap in each sample. No growing count in the latter samples. Short runs cannot rule out every leak.

## Verify again before release

Repeat the [project checks](../tests/README.md) without simultaneous captures. Recheck real networks, server compression and caching, cold iOS Safari, low-memory Android, background recovery and slower CPUs after deployment approval. Evaluate mobile and desktop field distributions separately when a real origin and suitable data exist.
