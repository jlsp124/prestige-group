# Photo-only route motion experiment

## Decision

Keep the immediate native page cut for Prestige service navigation. The tested cross-document wipe gave the service photography a continuous edge, but the phone quote action temporarily stopped receiving hits while the transition ran in both tested browser engines. The prototype stayed isolated and the production source stayed untouched.

## Reference and setup

Lando Norris’s 2025 Awwwards Site of the Year recording reached the public On Track route and showed a full-viewport transition. That treatment gave the route an identifiable visual handoff. The ATMOS Lamp reference preserves its reading plane while moving the photographed subject. The Prestige trial borrowed the idea of a shared photographic plane, with an immediate new title and ordinary links. It did not use reference footage in the prototype or treat reference timings as implementation values. [Annual winner motion evidence](award-winner-motion.md)

The localhost fixture served a snapshot of the actual built **Security systems and installation** and **Access control** pages and their real styles and images. Both test routes stayed on the same origin. The experiment opted both documents in using CSS `@view-transition`, suppressed the root crossfade and wiped the new photo over the old one in 280 ms. It kept the first browser Tab in the observation. A second pass applied `pointer-events: none` to the snapshot overlay and group. The image-stall cases delayed only the Access control photograph by 550 ms. Browser recording and per-frame DOM probes were collected independently. [MDN cross-document view transitions](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@view-transition) · [MDN pagereveal timing](https://developer.mozilla.org/en-US/docs/Web/API/Window/pagereveal_event)

## Evidence

Times are selected observations after the destination document's navigation start, in milliseconds. A hit means the body quote action was in view and owned the browser hit at its centre. These are individual local trials, so use the relative differences as behavior probes. They are not traffic performance estimates.

| Browser and case | Full-opacity destination H1 | New photo ready | Body quote action |
| --- | ---: | ---: | --- |
| Chrome, 1440 × 900, native cut | 52 | 52 | Hit at 52 and throughout |
| Chrome, 1440 × 900, photo wipe | 47 | 47 | Hit at 47, missed 52–343, and recovered at 345 |
| Chrome, 390 × 844, native cut | 40 | 40 | Hit at 40 and throughout |
| Chrome, 390 × 844, photo wipe | 46 | 46 | Missed 46–331, then hit at 334 |
| Chrome, 390 × 844, photo wipe + reduced motion | 47 | 47 | Hit at 47, with no active transition |
| Chrome, 390 × 844, native cut + image stall | 43 | 597 | Hit at 43 while the photo loaded |
| Chrome, 390 × 844, photo wipe + image stall | 44 | 597 | Hit at 52. This run had no active transition |
| Windows WebKit, 390 × 844, photo wipe | 80 | 80 | Missed 80–357, then hit at 371 |
| Windows WebKit, 390 × 844, photo wipe + reduced motion | 76 | 76 | Hit at 76, with no active transition |
| Windows WebKit, 390 × 844, photo wipe + image stall | 76 | 594 | Hit at 383. Transition completed at 383 before the photo was ready |

The pointer-transparent variant still missed the 390px quote action until 334 ms in Chrome and 383 ms in WebKit. Desktop Chrome also lost the hit during the transition. The first Chrome Tab reached and visibly focused **Skip to content** in all sampled cases. The WebKit keyboard sequence differed in this environment. With desktop WebKit, Tab scrolled the CTA out of the probe’s view, so that case does not establish when the action recovered.

The Chrome phone contact sheet shows the destination title and button while the previous camera image still occupies part of the frame at 0.2–0.3 s of the recorded clip. One frame places the old photo edge slightly lower than the button as it moves up toward the final bounds. WebKit’s 0.4–0.5 s frames show the new title above the retained camera image before the keypad appears. During the image stall, WebKit completed the visual effect before the new photo was available. The plain cut leaves the destination text and action available independently of that photo. [Chrome phone cut](../cook/mockups/rendered/recut/route-transition/chrome-390-static-normal-no-preference/contact-sheet.jpg) · [Chrome phone wipe](../cook/mockups/rendered/recut/route-transition/chrome-390-native-normal-no-preference/contact-sheet.jpg) · [WebKit phone wipe](../cook/mockups/rendered/recut/route-transition/webkit-390-native-normal-no-preference/contact-sheet.jpg)

## Evidence and reproduction

Local evidence is under `cook/mockups/rendered/recut/route-transition`. It contains the isolated runner, before and settled captures, browser videos and raw probe results. Run `node cook/mockups/rendered/recut/route-transition/run-experiment.mjs` from the project root with an existing build, Node 24 and the installed Playwright browsers. Append `--transparent` to replay the pointer-transparent variant. The reproduction uses only the local static build and does not alter it.
The pinned Windows Reanimate wrapper also extracted 12 frames per Chrome phone variant at 25 fps. In the trim, the plain cut changes heading and photograph in the same sampled frame at 0.08 s. The wipe has the full new heading at 0.12 s while the photographs share the moving frame. A sliver of the old image remains at 0.36 s. By 0.40 s, the new photograph is settled. These are elapsed points within each independently trimmed video. The DOM probe above records timing separately. [Native-cut Reanimate sheet](../references/captures/reanimate/prestige-route-static-phone/sheets/sheet-01.png) · [Photo-wipe Reanimate sheet](../references/captures/reanimate/prestige-route-native-phone/sheets/sheet-01.png)
