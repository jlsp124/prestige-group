# Browser verification

## November 27, 2026

The build from 22:31 Pacific passed 3 static checks and all 17 tests in Chrome 158 on Windows. The suite walked all 30 content routes, checked internal path and fragment targets and requested every local responsive image variant in the rendered markup. It verified the 12 regional links, desktop navigation, all nine requested homepage widths, and the service, answering-directory, support and quote layouts at 320px.

Keyboard and touch checks covered the mobile drawer, including leaving its final link with Tab and closing it on an outside pointer press. Before the fix, Tab focused the first homepage action under the open drawer and hit testing found a menu link instead. The regression now requires the action to be focused and uncovered. The homepage routes work with scripting disabled. The service photo test verified the reduced-motion change and retained the previous decoded image when the new request failed.

The quote workflow selected a known service from the URL, focused the first invalid field, and showed the no-send result after example input. The result left the URL unchanged and created no request, browser storage, databases or cookies. The form fields were disabled with scripting off. The support test checked the documented sign-in destination using its link target and followed the local answering directory. The portal was not opened or authenticated.

The six automated axe states were the desktop homepage, mobile homepage with its menu open, mobile support, mobile quote before and after validation, and the Kamloops market page at 768px. Chrome and Windows WebKit reported zero axe violations on the 22:31 build. The first Windows WebKit pass reported intermittent contrast on the 768px market heading during the kit entrance. An independent probe measured the title's starting opacity at zero and its settled opacity near one. The revised site keeps text and actions opaque and passed the new 14-frame early-paint check on the home and Kamloops pages in both engines.

Windows WebKit 27.2 passed all 16 selected tests on the 22:31 build. Chrome covered the dedicated Tab sequence from the skip link through the mobile menu and into the first action. The installed Windows WebKit build's default keyboard preferences skip some links, so that sequence was excluded there. Apple-device Safari and a screen reader were outside this test environment.

## Actual Astro preview checks

The direct Astro preview returned HTTP 404 with HTML, its “Page not found” heading, and a valid link to the service index for an unknown route. The header wordmark and review-mark image point back home. The logo request returned HTTP 200 and `image/svg+xml`. The approved study, public and built SVG files had matching SHA-256 `323c790c731e6afb18c6f1a9aae1e23581dd4949190b9b039d4f10a3d0eda3f8`.

## Local timing sample

Three cold browser contexts per scenario on the 22:21 build, measured with Chrome 158 against the local Astro preview through 850ms after load and font readiness. The phone scenario emulated a 390 × 844 handset at 2× device scale, with 4× CPU slowdown, 150ms latency and 200,000 B/s download throughput.

| Scenario | Median LCP | Observed LCP range | Largest sampled CLS | Bytes transferred |
| --- | ---: | ---: | ---: | ---: |
| 1440px desktop home | 176ms | 164–708ms | 0.00534 | 400,400 |
| Simulated mobile home | 1,032ms | 996–1,104ms | 0 | 250,722 |
| Simulated mobile quote | 744ms | 700–764ms | 0 | 86,954 |

Transfer counts cover the document and resources the browser loaded during the observation window. These lab measurements are specific to the tested machine, build and viewport simulation. The deployed origin and field metrics remain unmeasured. [Core Web Vitals methodology](https://web.dev/articles/vitals) · [CLS session window](https://web.dev/articles/cls)

## Award-reference recut

The recut at 23:07 Pacific passed all 18 Chromium scenarios and three static checks, including the native homepage city finder, reduced-motion response chapters, a blocked transition photo and a quote opened with a selected division.

The first full matrix found the long answering heading running about one pixel past the right edge at 320px in both engines. The next build revised the mobile heading measure. It passed all 540 route-and-width combinations, 270 each in Chromium 158 and Windows WebKit 27.2. The matrix checks HTTP status, exactly one heading, its bounds, horizontal overflow, eager hero images and the home action's availability within the viewport. These are automated measurements of the supported layout, separate from interaction and screen-reader tests.

The recut timing sample used three cold contexts per case, against native Astro preview. The phone profile simulates 4× CPU slowdown, 150ms latency and 200 kB/s down. Event Timing measured the chosen preview control's actual labelled interaction and a quote validation action. Field INP remains unmeasured.

| Scenario | Median LCP | Maximum observed CLS | Median bytes transferred | Local interaction duration |
| --- | ---: | ---: | ---: | ---: |
| Desktop homepage | 192ms | 0.000234 | 341,402 | 24–32ms |
| Simulated 390px homepage | 1,124ms | 0 | 217,694 | 32ms |
| Simulated 390px quote | 784ms | 0 | 78,288 | 32–40ms |

Chrome selected the 162,374-byte wide camera photograph on desktop and the 61,784-byte compact photograph on phone. The frame audit measured the automatic crop entering from 11.08% side inset to 4.61% and then 0 with its overall width held. A reduced-motion phone rendered the whole photograph at every sampled position. The triggered photo and seam use separate animations, which settle with a single photo and leave focus on the chosen control.

## Final interactions and checks

The final asset trial added the 43,216-byte mobile AVIF. Chrome 158 decoded that source in the true-site build. Windows WebKit 27.2 selected the 61,784-byte WebP alternative when offered both with the correct media types. The 162,374-byte wide WebP is retained for desktop. The controlled 100 kB/s laboratory subset measured a 2,124ms median LCP with AVIF and 2,880ms with WebP. [Format trial](../research/asset-options.md)

A clean tracked-file archive installed the locked packages, type-checked 27 files, built all 31 generated HTML files and passed the three static tests without the private client bundle. A separate SEO check found all 21 distinct local path candidates in 34 migration rows. Those paths remain planning records.

The 280ms chapter reveal was observed at normal speed, on touch, in reverse, and in reduced motion. An emulated cold phone request took about 1,070ms from input to decoding the new photo. The outgoing photo stayed present. The subsequent swap settled in about 293ms. The browser reported 20 sampled frame callbacks and its longest interval was 40ms under the profile. A portrait-to-landscape probe left a single complete photo in the new aperture with no horizontal spill. The effect is not a server or network delay.

A Chrome accessibility-tree probe exposed the menu's expanded state and returned its focus on Escape. It exposed the default Respond pressed state, focus held on Verify after a keyboard choice, and Saskatchewan expanded with the named Regina provider link. An invalid quote described its focused field and the validated case exposed the no-send result. Keyboard activation of the home, market and support jump links started the next Tab inside the destination content. These are browser semantics and focus checks. Apple-device Safari, a hardware assistive-technology session and live field metrics remain unmeasured.

## Delivery verification

The final build type-checked 27 Astro files and generated 31 HTML files. The three static tests passed, as did 20 Chrome scenarios and 19 selected Windows WebKit scenarios. The dedicated mobile skip-link and full Tab-order test ran in Chrome. The final build passed the 540-case route and viewport matrix in both engines. Another 120 cases checked all 30 routes in both engines at 320 and 390px with the root text size set to 200%. An initial WebKit probe sampled too soon and saw the original font size. The repeated run waited for the computed 32px font and confirmed the viewport and heading bounds. The new homepage company notice reached the internal Four Star and Amtrak client-login section. The live third-party portal stayed unopened during this check.

At 390 × 844, an earlier full-page screenshot skipped three unloaded pictures below the fold. A fresh Chromium context with 4× CPU slowdown and simulated 100,000 B/s download scrolled down in 175 CSS-pixel increments. The operator, keypad and worker photos were all decoded before their first sampled intersection. The worker photo, the last ready, was decoded at about 2.09 seconds and first observed in view at about 3.44 seconds. The delivery stills scroll to and decode all four homepage photos before capturing. [Desktop full-page](../cook/stills/delivery/desktop.png) · [Phone full-page](../cook/stills/delivery/mobile.png)

The synchronized chapter check watches the actual browser clip at the first caption change. A separate phone check found a stable next-section position across loaded, pending and settled photo states. It also asserted that the past chapter's link is absent from the accessible role query. The quote result shows service, city, name, email and optional details as text, keeps inputs editable, and clears the form and result when requested. The automated check verified no submission or browser storage and the disabled no-script fallback. A clean archive of `accbc42` independently installed, type-checked, built and passed the static and Chrome suites.

### Delivery lab sample

Chrome 158 ran three clean loads per case against the Astro preview. The simulated phone used 4× CPU slowdown, 150ms latency and 200 kB/s download. The case timings describe this machine and the sampled interactions. Field metrics are still unknown.

| Scenario | Median LCP | LCP range | Maximum recorded CLS | Median transferred bytes | Sampled interaction duration |
| --- | ---: | ---: | ---: | ---: | ---: |
| Desktop homepage | 204ms | 204–616ms | 0.000331 | 324,359 | 24ms |
| Simulated phone homepage | 1,204ms | 1,192–1,208ms | 0 | 170,943 | 32ms |
| Simulated phone quote | 780ms | 780–820ms | 0 | 79,033 | 32–48ms |
