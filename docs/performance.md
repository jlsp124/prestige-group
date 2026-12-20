# Loading, motion and resource use

20 December 2026 · Windows · [What was tested](../tests/evidence.md) · [How to rerun](../tests/README.md)

## How to read the measurements

The [load probe](../scripts/profile-load.mjs) opened the built Astro preview on loopback. It injected [web-vitals 6.2.3](https://github.com/GoogleChrome/web-vitals) into the test browser. The site ships without this code or a reporting endpoint. Results describe a lab setup on one computer. There is no customer population, production origin, CDN or field INP measurement.

I used three visits per route and condition, including 30 content pages and a deliberately missing address. Each condition has 93 observed visits. The 1440 × 900 desktop used native speed and 1× pixels. Both 390 × 844 phone conditions used touch, 2× pixels, a 4× CPU slowdown, 150 ms request latency, 1.6 Mbit/s down and 0.75 Mbit/s up. A repeat is a second navigation in the same tab with ordinary cache revalidation. Its unscored first visit warms the cache. The browser allowed motion.

Each visit waited for the opening and its high priority image, opened and closed Call, opened the menu, pressed Escape and tried a page control. These include changing an access pass, tapping the camera comparison, sending a ripple, searching by a provider name and validating the worksheet. Clipboard success uses a local test double. Text and paint candidates can differ across visits. Interaction to Next Paint covers only the inputs exercised. Transfer counts browser-reported bytes of completed resources up to the first input. It excludes late downloads and any images fetched during the rest of the visit.

The [Core Web Vitals](https://web.dev/articles/vitals) goals are LCP ≤ 2,500 ms, INP ≤ 200 ms and CLS ≤ 0.1. The table gives nearest-rank lab percentiles across an equally weighted set of routes. A real distribution depends on traffic, access networks and devices.

## Measurement scope

The 279-visit sweep, bundle figures and graphics measurements below describe `e643ebf`. The owner then requested less text motion and a more open composition at the size of the preview window. The last build `e2b4b87` reserves the letter effect for selected controls and gives the compact header a graduated edge. See the separate direct-arrival run on that build below.

## Chrome 159.0.8154.108 · 279 measured visits

| Condition | LCP p75 / max, ms | INP p75 / max, ms | CLS p75 / max | Over target, LCP / INP / CLS |
| --- | ---: | ---: | ---: | ---: |
| Desktop cold | 140 / 828 | 48 / 112 | 0 / 0 | 0 / 0 / 0 |
| Phone cold | 1,544 / 1,936 | 120 / 192 | 0 / 0 | 0 / 0 / 0 |
| Phone repeat | 580 / 620 | 120 / 184 | 0 / 0 | 0 / 0 / 0 |

All 279 visits in this sweep stayed within all three targets. Browser contexts were separate but the browser process was shared. In 31 additional fresh processes the first interaction was slower. Both sets are included here.

## What affected the first interaction

I replayed three problems separately from the route sweep. [Individual trials](../tests/results.json) include paired click timings, traces of how many elements were restyled, the longest menu-frame gaps and the test conditions.

| Action | Before | After | How it changed |
| --- | ---: | ---: | --- |
| Open Services on a fresh desktop process | 256 ms | 112 ms | Eight launches per version. Each photograph now becomes visible as its own mask starts to open. [Timing study](optical/review.md#measuring-the-opening) |
| Jump and tap Business on a throttled phone | 220 ms | 144 ms | Four taps per version. Two focus and entrance rules now start at the banner. [Trace study](optical/review.md#eighth-inspection--tapping-just-after-closing-menu) |
| Tap Business at the end of an ordinary scroll | 180 ms | 104 ms | Same test with a 965 ms scroll |
| Tap after pausing for another 600 ms | 128 ms | 76 ms | Same test after the screen settled |

The table compares median Event Timing durations for the individual clicks. The [75 matched frames](optical/review.md#matching-the-frames) check that changing the time of the paint did not change the appearance. A first opening still had an animation callback gap as long as 133 ms in these tests. It is possible for the click to respond promptly and for the movement to miss later frames.

In separate [deferred-script tests](optical/review.md#ninth-inspection--moving-numbers-on-a-slow-connection), a 390 px phone could show the first support number 153.5 px above its final position and the first city 160 px above its final position. The [quote action](optical/review.md#seventh-inspection--a-slow-start-on-the-quote-page) could move 309 px. The revised pages keep their controls in place across the changeover. Holding modules for all 31 destinations at 390 and 1440 px produced no measured shift in that test.

I also checked the [phone list at its first opening](optical/review.md#eleventh-inspection--first-tap-on-call). One visit in a previous 279-visit run had crossed 200 ms. Reordering the cities helped isolate the cost of drawing the panel. In eight new browser launches per build, the first tap had a median of 312 ms before and 144 ms after the lighting change. The slowest revised tap was 216 ms. The [measurements](../tests/results.json) include the initial tap, the following visit and the separate whole-visit result.

## A new browser process on every page

I repeated the phone journey with a separate Chrome launch for each destination. This adds 31 visits to a different test. The main sweep above separates the browsing contexts within a shared process. Browser and graphics resources can carry over in that process. Neither test clears the entire computer's caches. Each route contributes a single sample here.

| New process | p75 / max | Over target |
| --- | ---: | ---: |
| LCP, ms | 1,648 / 2,120 | 0 |
| INP, ms | 232 / 312 | 12 |
| CLS | 0 / 0 | 0 |
| Click on Call, ms | 216 / 264 | Measured within INP |

Before the final change, 12 of these visits exceeded 200 ms of INP. On eight, the slowest interaction was Call. A test using a tiny pre-rendered colour field for the dialog alone transferred some of the delay to Menu. I kept the original panel. The compact header now starts with a cool edge like the glass and ends in the same navy as its menu. This brings the shared gradient into the first paint. The tradeoff is possible extra cost on arrival, which matters as much as click timing.

See `lab.independent` in the [full readings](../tests/results.json) for the individual visits, slowest action, click timing and presentation delay. The [run instructions](../tests/README.md#repeating-a-first-visit) describe the one-route command.

### Direct arrivals on the final build

After the [owner's last revision](optical/review.md#final-owner-pass--less-motion-on-everyday-links) I repeated the separate-process test on all 31 destinations. The following results describe `e2b4b87` and are stored under `finalPass.newProcess` in the [readings](../tests/results.json). The computer was in use during this sweep. The two sweeps were at different times, without controlling system activity or power state. The results cannot isolate the effect of the visual changes.

| Metric | p75 | Max | Over target |
| --- | ---: | ---: | ---: |
| LCP | 2,208 ms | 2,740 ms | 3 of 31 |
| INP | 296 ms | 456 ms | 20 of 31 |
| CLS | 0 | 0 | 0 of 31 |
| First click on Call | 216 ms | 304 ms | Part of the visit |

The interaction target was missed in this test. Opening Menu on Contact produced the 456 ms result. The slowest large paint was on Workforce safety. The earlier gradient test helped with presentation on Call, but whole-visit input latency is still sensitive to initialisation, the next control and load on the test computer. Keep direct landings and immediate menu use on the device acceptance list. The final home page had 65,236 bytes of CSS, 21,695 bytes of initial JavaScript and a deferred 6,431-byte light module. See `finalPass.bundles` for all final files. The main sweep above and the bundle table below retain the measurements of the preceding build.

### Per-page medians

Each cell pairs LCP and INP in milliseconds. The last column is median cold phone transfer in KiB at the first interaction. The [test data](../tests/results.json) include unrounded bytes for each condition and the individual visits above target. The last address receives an actual 404.

| Path | Desktop | Phone | Repeat phone | KiB |
| --- | ---: | ---: | ---: | ---: |
| `/` | 168 / 40 | 1,760 / 120 | 504 / 136 | 287 |
| `/monitoring/remote-video-monitoring/` | 140 / 32 | 1,460 / 136 | 588 / 152 | 117 |
| `/monitoring/alarm-monitoring/` | 120 / 40 | 1,452 / 120 | 496 / 120 | 209 |
| `/security/alarm-systems/` | 136 / 32 | 1,588 / 120 | 588 / 120 | 172 |
| `/security/video-surveillance/` | 124 / 32 | 1,500 / 120 | 580 / 120 | 231 |
| `/security/access-control/` | 136 / 64 | 1,684 / 120 | 608 / 120 | 153 |
| `/monitoring/fire-flood/` | 128 / 32 | 1,452 / 120 | 580 / 120 | 153 |
| `/worker-safety/industrial-monitoring/` | 144 / 32 | 1,492 / 120 | 588 / 120 | 115 |
| `/answering/` | 120 / 64 | 1,528 / 152 | 500 / 152 | 131 |
| `/answering/live-answering/` | 144 / 48 | 1,580 / 120 | 584 / 120 | 116 |
| `/answering/locations/` | 160 / 32 | 1,456 / 120 | 492 / 128 | 130 |
| `/answering/locations/cobourg/` | 112 / 32 | 1,388 / 120 | 508 / 120 | 136 |
| `/answering/locations/edmonton/` | 108 / 32 | 1,440 / 120 | 500 / 104 | 192 |
| `/answering/locations/estevan/` | 88 / 32 | 1,436 / 120 | 476 / 120 | 151 |
| `/answering/locations/fort-st-john/` | 92 / 32 | 1,440 / 120 | 504 / 104 | 170 |
| `/answering/locations/kamloops/` | 88 / 32 | 1,424 / 120 | 492 / 120 | 165 |
| `/answering/locations/kindersley/` | 104 / 32 | 1,420 / 120 | 504 / 120 | 148 |
| `/answering/locations/lloydminster/` | 108 / 32 | 1,428 / 120 | 500 / 120 | 164 |
| `/answering/locations/prince-george/` | 108 / 32 | 1,440 / 120 | 504 / 120 | 168 |
| `/answering/locations/regina/` | 112 / 32 | 1,424 / 104 | 504 / 120 | 189 |
| `/answering/locations/saskatoon/` | 92 / 32 | 1,472 / 120 | 496 / 120 | 188 |
| `/answering/locations/swift-current/` | 92 / 32 | 1,392 / 120 | 508 / 120 | 157 |
| `/answering/locations/vernon/` | 112 / 32 | 1,456 / 104 | 500 / 104 | 167 |
| `/security/` | 128 / 32 | 1,492 / 120 | 576 / 120 | 106 |
| `/monitoring/` | 168 / 32 | 1,660 / 120 | 588 / 120 | 130 |
| `/worker-safety/` | 128 / 64 | 1,556 / 120 | 600 / 120 | 132 |
| `/our-companies/` | 104 / 48 | 1,484 / 136 | 504 / 120 | 156 |
| `/contact/` | 128 / 40 | 1,344 / 120 | 480 / 120 | 99 |
| `/support/` | 88 / 32 | 1,476 / 120 | 492 / 120 | 81 |
| `/quote/` | 120 / 48 | 1,508 / 152 | 608 / 168 | 117 |
| `/invalid-location/` | 124 / 32 | 1,204 / 120 | 492 / 104 | 246 |

## What each route downloads

The [inventory](../scripts/profile-bundles.mjs) follows static imports, dynamic imports and inline modules. Each cell below shows raw bytes followed by an estimate with gzip applied to each resource separately. The JavaScript totals include inline scripts. They count towards the HTML payload on the wire. Deferred code is separate. The largest initial script total was 25,116 bytes at `/monitoring/`. The largest style total was 78,393 bytes on service guides.

| Example | CSS | Initial JS | Deferred JS |
| --- | ---: | ---: | ---: |
| `/` | 63,082 / 16,218 | 21,986 / 9,016 | 6,431 / 3,099 |
| `/monitoring/remote-video-monitoring/` | 78,393 / 18,584 | 13,205 / 5,305 | — |
| `/answering/locations/` | 56,559 / 14,006 | 18,188 / 7,317 | — |
| `/answering/locations/vernon/` | 56,559 / 14,006 | 13,381 / 5,106 | — |
| `/monitoring/` | 77,635 / 18,236 | 25,116 / 10,028 | — |
| `/support/` | 51,731 / 13,421 | 14,462 / 5,851 | — |
| `/quote/` | 56,129 / 13,732 | 15,158 / 5,745 | — |
| `/404.html` | 44,900 / 11,870 | 15,524 / 6,585 | 6,441 / 2,984 |

The service, guide and location families previously shared 128,474 bytes of CSS, an estimated 27,377 bytes gzipped. Separating the three reduced the gzip estimate by 49% on the directory. Corrected two differences in [the rendered styles](optical/review.md#sixth-inspection--keeping-the-guides-distinct). The home page uses three local stylesheets for first paint. No external resources loaded during the test. The 6,431-byte home module handles reflection and the 6,441-byte missing-page module renders the fob.

## First paint and optional media

- The Latin subset of Onest is one local 33,760-byte variable WOFF2 with a preload and font swap. The opening image has high fetch priority and a responsive choice of five AVIF widths with WebP alternatives. The 2× phone selected a 52,365-byte, 960 px AVIF. The desktop used the 83,558-byte, 1440 px version. The largest image is 2400 px. An embedded preview supplies the silhouette on failure. The light uses separate registered exposures. The [photograph comparison](optical/review.md#fourth-inspection--what-gets-downloaded) covers the portrait crops, deferred images and enlarged selection.
- [Opening light](../src/scripts/relight.ts) starts from a sharp still. A qualifying interaction requests the WebGL 2 code. If the renderer is available, it loads a low priority 43,800-byte AVIF reflection map. The 1080² map and the already loaded opening image become RGBA textures. Their combined uncompressed payload at 1440 px is about 12.4 MiB, excluding browser copies, rendering surfaces and driver overhead. The 84² pressure field takes 14,112 bytes in RG8. There are no mipmaps or additional GPU texture compression codecs. A lost context leaves the photograph and a masked sweep. A separate manual probe used the browser's actual context-loss extension during a stroke.
- The canvas is square, between 480 and 1280 pixels, at most 1.25× device scale. Slow frames can limit the light layer to 680 px. The renderer stops requesting frames 1.42 s after input ceases. Offscreen and hidden states release the layer. See [the interaction rules](motion.md) for reduced motion, lower memory, data saving and interrupted inputs.
- The property camera is a 487,677-byte silent H.264 sequence, 1088 × 612 for 4.33 s. It waits for the example to be visible. The water demonstration uses 417,715 bytes. The 712,263-byte shield and 538,479-byte industrial intercom use paused seeks to turn an object. Each experience can be read from a still. The [asset register](../assets/production-manifest.md) includes their provenance.

## Scrolling and frame delivery

The [scroll trace](../scripts/profile-scroll.mjs) sent three swipes through the monitoring sequence in each run. All intervals below are browser animation callback gaps in ms. A median of 16.7 ms is about 60 callbacks a second. The last column counts long animation frame entries. These callbacks do not establish what reached a physical display. The maximums capture isolated stalls and should be read alongside the percentile and cold-load results.

| CPU slowdown | Run | Median | p95 | Longest | Long frames |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1× | 1 | 16.7 | 33.4 | 183.4 | 3 |
| 1× | 2 | 16.7 | 33.4 | 33.8 | 0 |
| 1× | 3 | 16.7 | 33.4 | 33.5 | 0 |
| 4× | 1 | 16.7 | 33.4 | 33.5 | 0 |
| 4× | 2 | 16.7 | 33.4 | 33.5 | 0 |
| 4× | 3 | 16.7 | 33.4 | 33.5 | 0 |

## Background behaviour and memory

The [lifecycle probe](../scripts/profile-lifecycle.mjs) used a separate Chromium 159.0.8154.6 in a disposable profile with actual tab visibility. It exercised normal rendering, reduced motion, data saving and the unavailable-context fallback. All 26 observations passed. The home test used a 1007 × 1007 WebGL2 layer. Its effects stopped on backgrounding and at the end of the page. The property and water films paused offscreen and in the background. The property sample reported 4 dropped of 104 total frames. The two turntables remained paused, changed position by seeking and returned to their first stills.

Chrome reported compositing and rasterisation enabled on AMD Radeon 840M through ANGLE and Direct3D 11. GPU-process CPU time grew by 0.504 s during 3.33 s of pointer movement and by 0.262 s over 1.67 s of settling and idle. These are process counters. GPU occupancy, VRAM, battery draw and thermal throttling were not measured.

The memory test collected garbage before each reading. A circuit visits monitoring, answering, support and home. The browser can retain documents between navigations.

| After | Documents | Nodes | Event listeners | Used JS heap, MB |
| --- | ---: | ---: | ---: | ---: |
| Home, loop 0 | 1 | 817 | 227 | 2.50 |
| Home, loop 5 | 2 | 854 | 224 | 2.62 |
| Home, loop 15 | 2 | 837 | 222 | 2.64 |
| Home, loop 30 | 2 | 837 | 222 | 2.67 |
| Circuit 1 | 4 | 2,634 | 588 | 2.75 |
| Circuit 4 | 4 | 2,634 | 588 | 2.80 |
| Circuit 8 | 4 | 2,634 | 588 | 2.80 |

After 15 and 30 home loops the document, node and listener counts were the same. The heap changed from 2.64 to 2.67 MB. The four- and eight-circuit readings each showed four documents, 2,634 nodes and 588 listeners. I saw no continuing growth in those counts over this interval. This is a limited test. Three long frames in the first scroll run, including a 183.4 ms gap between callbacks, are still worth checking on physical phones.

## Before release

Repeat the [checks](../tests/README.md) without concurrent recording. Test a low-memory Android phone and a cold start on iOS Safari. Check server compression and caching on the approved host. Reassess the slowest interactions with real devices, and evaluate field data by form factor when a real origin and adequate volume exist.
