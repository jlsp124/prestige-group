# Private build verification

December 20, 2026, Pacific time · [Reproduce the checks](README.md) · [Recorded results](results.json) · [Prior site](evidence-2026-12-11.md)

## What was tested

The final website source is `e2b4b870ebe7498b1c7e1605dc913d34bfe86e85` on `codex/optical-redesign`. The gallery stills are from `24fdd04`. The complete pre-adjustment run below used `e643ebff79e64c662cbd894b3b98c7f3abf0f564`. The last pass changed compact sizes, header colour and the controls that use rolling text. It also expanded the test for ordinary links. All URLs under test were on loopback. Browser contexts used test data and never placed a call. The copy-success case substitutes a local clipboard writer.

**After the final change.** The current build passed Astro checks with no findings, the static tests, all 89 Chrome scenarios, six affected scenarios each in WebKit and Firefox, the full route check and both search configurations. A separate three-browser [window review](../docs/optical/review.md#final-owner-pass--less-motion-on-everyday-links) covered 42 home layouts. I recaptured all 31 destinations at two sizes and reran the [direct-arrival measurements](../docs/performance.md). The full three-engine suite, clean installation, large accessibility sweeps and 279 timed visits refer to the preceding build.

### Full run before the tablet and motion pass

The build runs on Windows with Node 24.22.1 and npm 11.19.1.

A clean Git archive installed 275 packages from the local npm cache with `npm ci --offline`. No customer originals, ignored research material, generated proof folders or Blender installation are required. The ordinary working copy and archive each passed the Astro checks with zero errors, warnings or hints. Both produced the same 270 exported files, byte for byte. The offline install also passed three static tests and all 89 Chromium scenarios. A release still needs a fresh review of exactly what is being published.

The [static tests](static.mjs) match each of the 23 source paths to the independent [route inventory](../docs/page-coverage.md), check the seven additional destinations and 404, and look for restricted material and oversize assets. A separate scan found a reference to every shipped picture, font, video and data file in the site. No gallery, research-capture path or local filesystem address was present in the visitor export.

## Journeys and indexing

| Check | Coverage | Outcome |
| --- | --- | --- |
| [Navigation and interaction](site.spec.ts) | Installed Chrome 159, Playwright WebKit 27.2 and Firefox 159. Run one engine at a time. | 89 passed in each, 267 total |
| [HTTP responses](../scripts/check-preview.mjs) | Compare the static HTML with the Astro preview at 4321. Include missing pages, slashless addresses and query strings. | 66 responses matched |
| [Search and retrieval](../scripts/check-search.mjs) | Check the private export, browser text with scripts and styles blocked and a separate build with a reserved test origin. | Both sets passed for 30 pages, 12 service records, 21 trails, seven share cards and the 404. |
| [Access and reflow](../docs/accessibility.md) | 1,209 viewport cases, 124 browser zoom cases, 558 text changes, 54 mobile menu taps, 12,080 focus stops and 29 resilience checks. | No recorded failures in these runs. The audit covers targets needing manual review and the limits of emulation. |
| [Rendered contrast](../scripts/check-text-contrast.mjs) | 28,784 text regions across 403 pages and sizes, 4,362 regions in six lighting states, 40 surface checks, ten control transitions and 416 caption readings. | Lowest text 5.65 to 1, lighting 8.09, surfaces 5.89, controls 6.65 and film 7.25. |
| [Automated accessibility](../scripts/check-access.mjs) | 71 axe scans, including nine open states. | No violations reported. Colour and multiple-label results needed additional inspection. |

The suite opens, interrupts and reverses menus, radios, examples and chapter changes. It tests the camera comparison by drag, keys and taps. It follows a prior billing name to the provider, a city to its answering contact and each division to the correct worksheet. A rejected image, missing font, lost rendering context, reduced motion or absent JavaScript must leave a route to help. Quote checks use a fictional address, test invalid fields, edit and clear the review, and observe requests and local state.

The [timing, resource and frame measurements](../docs/performance.md) use 279 timed visits. In the separate [matched menu test](../docs/optical/review.md#measuring-the-opening), each of the eight visits per build had a new browser process. The mask shapes and contents of the entire header matched at 25 paused checkpoints per engine. The [script-delay test](../docs/optical/review.md#ninth-inspection--moving-numbers-on-a-slow-connection) left phone and city links in place while search became available. The [quote test](../docs/optical/review.md#seventh-inspection--a-slow-start-on-the-quote-page) followed a focused service choice into the worksheet.

The [first tap on Call](../docs/optical/review.md#paired-mobile-launches) had a median of 144 ms in eight fresh launches on the revised build. The slowest tap was 216 ms. I repeated the geometry check on 36 pairs of open panels and sampled 1,953 visible text rectangles across 135 panel states.

## Build dependency

The first dependency audit reported four moderate entries through Astro, SVGO, css-select and css-what. The underlying advisories concern [selector output](https://github.com/advisories/GHSA-4x64-245j-54h4), [parsing](https://github.com/advisories/GHSA-2xp8-p559-r942) and [serialisation](https://github.com/advisories/GHSA-9j36-46c5-8qff). All list 8.1.0 as patched. The [package override](../package.json) targets only the SVGO 4.1.0 tree and changed one installed package. The subsequent `npm audit` found zero vulnerabilities.

**Compatibility to recheck.** SVGO 4.1.0 and css-select 6.0.0 both declare ^7.0.0 for this parser. Version 8 [uses ES modules](https://github.com/fb55/css-what/releases/tag/v8.0.0). I tested both the CommonJS and ES module entry points of SVGO on the shield, the engraved pattern and a small vector test with stylesheet rules in an isolated install. Both trees produced identical output for each case. The entire pre-split site also matched byte for byte across all 267 files in that comparison. These tests cover the build used here. Recheck other Node versions, revisit the override when upstream dependencies move and run a fresh audit before publication.

## Review gallery

The two [walkthroughs](http://127.0.0.1:4322/) and [interaction studies](http://127.0.0.1:4322/docs/optical/motion.html) live outside the site export. The [gallery suite](../scripts/check-review.mjs) passed 21 checks. I checked matching chapter times and names in the text alternative, switching films, full-size captures, filtering, returning focus, keyboard comparisons, menu variants, links to real preview anchors, 13 screen sizes and playback of all 48 comparisons. Five separate axe scans reported no violations. They still requested manual review of colour, accessible names and video transcripts. The films are silent. Their written alternatives are under **Read the walkthrough**. The two sides of each shorter study have their own action and timing notes.

From the local gallery commit `7b58ec7` I exported the tracked review files to a separate folder. I used another loopback port and checked the gallery without any reference recordings. All 21 checks passed again, including all 48 standalone Prestige clips. A request for the missing menu research film returned 404 as expected. In the original workspace, all 48 studies passed with both recordings present. The final still update reuses that player and changes the screen captures and sheets. The recordings retain the previous header tone and link animation.

The [full playback check](../scripts/check-playback.mjs) advanced through all 33 chapters on each screen in order. No blank samples. The run recorded three waiting events in the first second of playback across both files. The [recording notes](../docs/optical/review.md#playback-check) give the observed frame losses, timing checks and limits of the automated playback. Film playback in the review tool is separate from loading the public-facing pages.

## Design review and remaining checks

**GATE: OPEN 65 (rounds used up)**. The [design review](../docs/optical/taste.md) records each open item, 18 warnings and the four waived flags for confirmed Canadian phone numbers. These include crops, timing and optical adjustments that were deliberately retained. The separate Impeccable detector raised two warnings. These are distinct from browser journey failures and accessibility measurements.

The [accessibility report](../docs/accessibility.md) lists physical phone, screen-reader, switch and magnification checks that remain. The original client HTML was unavailable for a fresh source comparison. Use [the route inventory](../docs/page-coverage.md) and [the provider evidence](../research/optical-business.md) alongside the client’s original when available. The [open decisions](../docs/client-review.md) and [release boundary](../docs/deployment.md) still apply. No production origin was contacted during these local tests.
