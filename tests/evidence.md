# Local browser evidence

December 11, 2026, Pacific. [Results JSON](results.json) · [How to repeat the checks](README.md) · [Screens and films](../docs/preview/README.md)

## Build and interactions

The final application source is `11f3ad94081c95731f66d099ed181bc87b6c65b2`. The handoff commit contains documentation and review media. The app builds from a Git archive without the client review, third-party snapshots, working media folder or raw Blender scenes. Versions were Node 24.11.1, Astro 7.4.13, Chrome 158.0.8127.109 and Playwright WebKit 27.2 on Windows.

| Check | Result |
| --- | --- |
| Clean install and export | npm ci, Astro check and Astro build. 41 files checked with zero errors, warnings and hints. 30 ordinary pages and one recovery page. |
| Static assertions | Three passed. Source inventory, isolation of private material and file-size budgets. |
| Chrome and WebKit | 30 browser tests per engine. Coverage includes navigation, service links, provider search, a cold delayed image, menu and dialog focus, Back and Forward, failed media, no scripting, reduced motion, unknown paths and a quote preview without external traffic. |
| Layout | 270 route and viewport combinations per engine. Widths 320, 375, 390, 402, 430, 768, 1024, 1440 and 1920. No reported page overflow. |
| Accessibility | 31 phone pages checked with the selected axe WCAG tags in Chromium. Zero automatic violations. Both engines tested 31 pages at two narrow widths with root text at 200%. All 124 checks passed. Three deliberately clipped section names were also checked directly in the accessibility tree. |
| Contrast | Selected headings, service names, lead copy and telephone text sampled against rendered backgrounds at 36 route and width combinations. No sampled failures. |
| Fast taps | One WebKit timeout on Security in a concurrent sweep. A further 32 targeted WebKit taps had no misses. The isolated menu sweep passed all 36 activations. A separate delayed-image probe found that the first pageshow could dismiss an already open menu. That was fixed and tested with a new cross-browser regression. |

The full layout and accessibility sweeps preceded the final loader, menu restoration and backdrop refinements. The final browser suite covers the new delayed-image case and the reduced-motion identity. The sample-based checks do not establish WCAG conformance. Physical devices, screen readers operated by people and customer comprehension still need testing.

## Timing and transfer

Three cold loopback samples per page. The phone simulation is 390 × 844 at 2× density with CPU throttled fourfold, 150 ms latency and 200,000 bytes/second downstream. Chrome’s Event Timing entries use a 16 ms reporting threshold. A maximum across selected interactions is a diagnostic, not field INP.

| Page | Median LCP | Largest LCP | Largest CLS | Transfer | Largest sampled event |
| --- | ---: | ---: | ---: | ---: | ---: |
| Home, desktop | 232 ms | 1,876 ms | 0.0013 | 172,137 B | 248 ms |
| Home, phone | 1,128 ms | 1,288 ms | 0 | 151,043 B | 248 ms |
| Monitoring, phone | 1,428 ms | 1,432 ms | 0 | 451,804 B | 64 ms |
| Quote, phone | 820 ms | 912 ms | 0 | 82,367 B | 72 ms |

- The full name appeared at 2,313, 2,488 and 2,569 ms on the phone. Desktop took 3,354 ms on first graphics startup, then 1,631 and 1,648 ms. The optical intro has a safety timeout and input bypass. All four destination links work during loading.
- The phone sheet’s opening clicks measured 152, 112 and 112 ms on mobile after limiting backdrop blur. A first desktop Call click and the first phone-profile Escape each reached 248 ms, above the 200 ms goal. Other samples varied with load.
- Eight optical asset-stall cases passed the placement, menu and caption checks. A second run waiting for first paint sampled a 72 ms tap at 320px and 208 ms at 768px. Earlier stress runs could queue input before the browser painted at all, including a 2,176 ms menu event. First-frame cost on this host was variable.
- A swipe dispatched while media was still downloading had a maximum 667 ms frame gap. Swiping during illumination reached 13.4 ms maximum and reduced motion 80.1 ms. Six Monitoring scroll runs reached the response plan. The slowest single frame gap was 374 ms. These probes preceded the phone sheet backdrop adjustment.
- These are observed local browser results. The LCP and layout stability samples met the local aims. Some interaction and startup samples missed them. There is no field or conversion dataset.

## Other checks

The separate [Taste gate](../cook/audits/r04/taste-gate.md) retained 29 findings with no waivers, including template layout expectations, the requested WebGL treatment and the verified telephone numbers. The copy scan had zero flagged pages. The performance helper flagged a busy machine and three font families.

npm audit returned four moderate entries in the Astro → SVGO → css-select / css-what dependency chain. The direct consumers currently require css-what 7.x. The reviewed 8.1.0 release falls outside that range. npm suggested an Astro downgrade from 7.4.13 to 5.15.9. No forced downgrade or untested transitive override was applied. Recheck dependencies before a public build. Support uses provider assistance because the direct sign-in page failed normal HTTPS verification. [Launch decisions](../docs/client-review.md).
