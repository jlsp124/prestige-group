# Local browser evidence

December 11, 2026, Pacific. [Measured results](results.json) · [Reproduction commands](README.md) · [Review screens and videos](../docs/preview/README.md)

## Build, routing and interactions

The release source is `0834b546dd9e564e50eb0825ac157cffdaae1680`. Documentation and review media are recorded separately. Clean verification used a Git archive, Node 24.11.1, npm ci, Astro 7.4.13, installed Chrome and Playwright WebKit on Windows. The build is independent of the original review HTML, private extracts, research captures and raw Blender output.

| Check | Observed result |
| --- | --- |
| Astro check and export | 32 files checked with no errors, warnings or hints. 30 content routes plus 404. |
| Static assertions | 3 of 3. All 23 original intents accounted for, private source excluded, image sizes within budget. |
| Chrome and WebKit | 24 tests per engine. Includes link, hash and asset checks, early paint, keyboard, touch, no script, motion preference, blocked media, unavailable canvas, slow loading, first visit, history, code and name search, form validation, missing routes and sitemap. |
| Layout | 540 combinations, 30 routes × nine widths × two engines. No horizontal overflow or clipped primary heading. 320, 375, 390, 402, 430, 768, 1024, 1440 and 1920px. |
| Enlarged text | 124 inspections across 31 routes, both engines, 320 and 390px with the root text size doubled. No detected horizontal spill or clipped tested text. |
| Menu | 32 rapid selections across eight destinations, two engines and both motion preferences. A WebKit miss in the first pass was reproduced and fixed by moving the reveal off the link panel. Keyboard testing explicitly includes the bypass link, Escape, restored focus, menu exit and the service anchor. |
| Local quote | An empty submission shows errors. The selected service carries through. Dummy values were previewed, edited and cleared. The check recorded no new network request, URL change or preview data in storage. No form endpoint exists. |
| Directory | All 12 routes work with a baseline list. The filter recognises city prefixes, province codes, provider names and aliases. It recovers from an empty result. |
| Recovery | A missing address returns an HTTP 404 and a route back to the service index. The public provider login was not tested with credentials. |

The nine-width matrix was run after the city-prefix change at `156224c`. The subsequent website delta is a colour change to the monitoring overlay. The final six-width contrast checks, interaction tests and enlarged text checks cover that change.

## Accessibility and visual review

Axe A/AA rules for WCAG 2.0, 2.1 and 2.2 ran across 31 routes in Chrome at 390px with no reported violations. Each engine also ran the six representative pre-interaction and post-interaction states, including the open menu and quote errors. Axe could not settle all background contrast for the homepage, monitoring and support. Separate screenshot-based checks compared selected live text colours with the same page without glyph ink. These are sampled text regions, not a certification.

On the original monitoring image treatment, small areas at 1440 and 1920px fell below the intended thresholds. The final treatment measured minimum sampled contrast of 8.60 and 8.05 respectively. The lowest of the 24 page/width samples was 5.13 at the 320px monitoring title. The moving home contact strip was also sampled over 192 regions, three text ranges at sixteen positions and four widths. Its minimum was 9.22. The sampling method excludes the underline itself so it measures the background beneath the text.

The separate [Taste check](../cook/audits/r03/taste-gate.md) remains open. Its fixed layout and motion expectations differ from the customer brief. The full list is preserved for review.

## Performance

Cold local Chromium loads with the browser cache disabled. Three samples per case, phone at 390 × 844, 2× device scale, 4× CPU slowdown, 150 ms latency, 200,000 B/s down and 100,000 B/s up. The observer waited 1.65 seconds after load before exercise so the completed reveal was included. These measurements preceded the directory-only search refinement and the monitoring-only gradient correction.

| Scenario | LCP samples, ms | Median | Highest CLS | Highest observed event |
| --- | --- | --- | --- | --- |
| Home desktop | 1448, 120, 136 | 136 ms | 0.00737 | 40 ms |
| Home phone | 1520, 1432, 1424 | 1432 ms | 0.00133 | 72 ms |
| Quote phone | 768, 788, 748 | 768 ms | 0.00083 | 80 ms |

Event Timing recorded qualifying events of at least 16 ms during the service jump, menu exercise and quote validation. The largest observation was 80 ms. A missing entry means none was reported in that sample. Real-world INP and field Core Web Vitals remain unmeasured. The desktop home transfer fell from 691,087 to 340,513 bytes in the local samples after smaller index photographs replaced oversized ones.

The emulated touch trace exercised two swipes in each of three passes per CPU rate. The 95th percentile interval between animation callbacks was 13.4 ms in each pass. First-pass peaks were 53.3 ms at normal speed and 26.6 ms at 4× slowdown. The earlier 93.4 ms normal-speed peak prompted pre-drawing the decoded cover and simplifying the contact backing. A longer first frame remains possible. These are callback intervals, not proof of presented frame rate. A separate scroll-driven contrast run saw one 66.7 ms interval on the phone viewport.

## Remaining checks

Physical iOS Safari and Android devices, manual screen readers, older-customer observation, field measurements, real phone routing, an authorised portal account, an approved backend and production-host behaviour remain outside this local evidence. See [Terry’s checklist](../docs/client-review.md).
