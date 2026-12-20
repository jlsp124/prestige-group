# A critique of the private site

The first complete implementation was the draft at `e3d6d28`. Three independent agents examined the same local build in separate studio, technical and visitor reviews. These observations come from role-based reviews. Customer research remains a separate task. The studio reviewer also tested alternative line breaks, interrupted photographs and a menu cut in isolated browser contexts. The other two checked real local journeys independently, without making calls or editing the build.

I reviewed [all 31 pages](../../scripts/review-site.mjs) as full desktop and phone views and compared actual-size crops and [paired captures](../../scripts/compare-pages.mjs). Draft walkthroughs at 1440 × 900 and 390 × 844 ran for about 85 and 81 seconds. Local review used normal-rate FFmpeg decoding, one-second visual samples and consecutive frame strips at transitions. These are sampled observations, with no claim of watching every frame continuously. No reviewer received the original brief files, customer data or account access.

## Twelve separate perspectives

| Review | Defect and evidence on the first build | Decision |
| --- | --- | --- |
| Creative director | The brightest control at /quote/ demonstrated a local preview. The real path to a price looked like the support link. Removing the header action shifted Services about 100 px at 1440. A house symbol contradicted the shop in the alarm example. | Promote the real call action, keep the header steady and mark the shop. |
| Typography | All four service summaries ended with two words at 1440. At 390 “check in” straddled a line. Monitoring could separate a number from its unit. | Balance short introductory text and inspect every width before retaining it. |
| Motion | The desktop draft film shows a menu, Monitoring and Workforce safety sharing a frame around 49 s. A delayed business photo can show solid navy on both widths. The phone recording at 29 s shows a jump from the footer back to Services on closing Call. | Separate menu changes from page transitions, keep an image during decode and inspect history with a fragment. |
| Frontend | The Regina account page named Amtrak. Both the Call sheet and quote switched to Four Star. Replay was absent in the Prince George sheet. | Carry only a known market slug, share one contact inventory and check all twelve transitions. |
| Accessibility | At 390, Tab from directory search travelled past 12 results to sales and support and then back up. With scripts blocked, the menu covered the login destination. | Change document order and keep the native disclosure in flow until dismiss handlers work. WebKit also needed the primary result links included in the ordinary tab sequence. |
| Search | The test server concealed the real preview’s bare 404s at 29 valid slashless addresses. Four legacy-name titles omitted answering. | Keep slash canonicals and handle both inputs. Verify the built server separately, including recovery and query strings. Add the missing service words. |
| Business owner | “An operator’s view” in the camera guide left the reader with the installer. The station’s related page came after both questions and contact. | Link directly from the explanation of event-triggered review. Do the same for alarms. |
| Existing customer | “Hewberry Alarms Ltd.” and “Prestige Monitoring Station Inc.” returned an empty list. A dotted Replay phone number failed although hyphens worked. | Allow corporate endings and phone punctuation. Share provider aliases and avoid repeating the error twice. |
| First-time homeowner | The best time to call about wiring was in a closed answer and used “rough-in”. | Explain when to bring plans before the electrician starts. Prompt for town, stage and equipment in the price guide. |
| Commercial customer | An equipment enquiry opened a worker safety worksheet. No mention of shift or call volume beside an answering quote. | Give equipment its own service choice. Change the short preparation advice for each enquiry. |
| Older visitor | At 320 × 568 account help began below the visible phone sheet, after four numbers. Login put an external website before telephone assistance. | Place account help first and lead with answering numbers on the help page. |
| Sceptical shopper | The companies page repeated the homepage and the station region lacked a service qualifier. | Give each team a specific reason to call, link to first-party information and limit that regional statement to monitoring. Keep attributed local histories separate. |

## Revision one · structure and content

[Desktop quote comparison](revisions/01-quote.webp) and [the Regina journey on a phone](revisions/01-regina.webp), earlier view on the left. The original reviewer phone capture was at 1×, the follow-up at 2× reduced to CSS size. Compare the recipient, order and actions rather than font rasterisation.

Across 62 matched full-page pairs, 20 showed visible changes in the sampled rows. The phone quote grew by 123 CSS px. Keep that change because the phone and preparation advice are now ahead of optional fields. Other gains include the separate equipment route, name and number matching, the in-flow fallback menu and a steady header. The live demo must still be described as local.

All 66 [preview responses](../../scripts/check-preview.mjs) matched the intended pages after the slash fix. The 12 regional journeys retained their matching phone or provider profile. Confirmed that entering a fictional example initiated no requests. A first test counted a delayed favicon, so the test now begins that observation once initial loading is quiet. The early WebKit pass caught skipped native anchors. After explicitly including the key links in normal tab order, all six targeted cases passed.

## Revision two · type, colour and photography

See the [line breaks](revisions/02-lines.webp), [tablet crop](revisions/02-tablet.webp), [industrial guide](revisions/02-industrial.webp) and [closing image](revisions/02-glass.webp). The previous build is on the left. The right side of the tablet pair shows the in-browser square-height trial retained in the stylesheet.

- **Measure.** The service list read like four long lines with short tails. Balancing the summaries puts the final clauses back together. Applying the same rule to the opening paragraph broke “after-hours” in two, which I reversed. A 19.5 em desktop measure, protected short compounds and responsive widths preserve a sentence on the first line at 375, 390, 430, 1024, 1280, 1440, 1920 and 2560. There is room for four lines at 320. On the service pages the number stays with “hours” and the verb “check in” stays together. Team descriptions and questions now start on the same grid line. The shield’s ink aligns to the gutter. The menu icon keeps a wider invisible hit area.
- **Exposure.** A 1024 × 1366 portrait view exposed the bottom edge of the square glass. An ultrawide view placed a refracted edge through the end of “systems”. Repositioned the glass and softened the plate boundary. A trial at 896 × 800 removed an unintended 12 px strip of paper below the service links. The service links stay in natural flow with large text.
- **Material.** Of [24 further exposures](studies/return.webp), R11 draws the eye back toward the call options. R8 resembled the opening too closely. A 2400 × 1538 master supplies five widths in AVIF and WebP. Checked actual image selection against the covered rectangle at 11 sizes, including the cropped area. An abrupt jump on the largest screen briefly outran native lazy loading. Added a 988-byte local preview to the closing section.
- **Framing.** The technician’s face had been cut through at eye level. The fire alarm sat partly outside the frame. The site worker’s helmet needed headroom. The industrial guide showed the same worker for a second time. After [16 light and angle tests](studies/intercom.webp), a new, explicitly illustrative intercom makes the elevator connection clear. The desktop guide became 249 px shorter. Phone photos of the fire alarm and camera gained 98 px so the objects stay visible.
- **Touch and colour.** The company links are at least 44 px high. The support link changes colour as well as underline on interaction. The two radio groups use one set of native controls and a constant label weight, without a lateral shift on selection. In WebKit, Tab produced a ring but Right Arrow dropped it. Direct focus styling survives arrow selection. Rechecked the two groups on all three engines. The 404 numerals now have a brighter outline and the visible recovery heading remains plain text.

The full 62-view comparison includes a small wordmark alignment change on every page. Inspected the paired headers, the page silhouettes and actual-size regions. Re-ran the three focused tests on Chrome, Firefox and WebKit and the 29 resilience checks. The latter needed the header Call link identified explicitly once the quote page included a second way to call. One enlarged textarea still extended below the viewport on Tab. Its focus was visible. Carry that last detail into the interaction pass.

## Revision three · motion, input and recovery

[Frames from the menu](revisions/03-route.webp) show the problem in the top row. The old page, the incoming heading and the menu all painted in the same area. Compared four actual navigations at 390 and 1440. A vertical wipe sliced through headings. A light change kept the words legible but added a full-page composite. A cut preserved the header position and gave the fastest readable Support frame in this sample. Kept the cut. The second row includes a deliberate 230 ms network hold to check the menu stays readable during the request. The times label samples from the two runs. A press on an action or example now changes its own shape or ink without a rectangular tap flash.

[Business example](revisions/03-example.webp) shows the blank space, the new interim crop and the resolved photo. Held the warehouse image and failed the next image in the browser. A matching 64 px WebP sits behind each choice. Each crop comes from that example's existing licensed image at build time. The change cost 3,562 bytes in the uncompressed homepage at this point. The selection, link and text are immediate. A late arrival cannot repaint another selection. Verified the delayed and failed cases in all three engines.

**Returning to the reader.** After Explore services and a scroll to the footer, dismissing Call took the phone from about 5,990 px back to 756 px. Chrome resolved the fragment after the history event. WebKit could do so before it. Temporarily let the dialog control restoration for its two entries and remember just the opener and offset. A fresh document on Back from Support also has enough information to restore the view. Close, Escape, backdrop, Back, Forward and a return via Support all kept the phone in place in Chrome, Firefox and WebKit. The regression test also checks that normal browser restoration resumes and the control regains focus.

**Following an alarm.** In the phone draft around 43 s, the recording script tried to scroll a pinned link into view. Direct taps, with measured changes of the step, did not replay the alert. Fixed the recorder. Separate consecutive frames revealed genuine bleed from the map in the change between the two photos. Keeping an opaque photograph behind the arriving one fixed that. The final step links also crossed under the sticky header by 19 px at 1440 × 900 and 101 px at 2560 × 1440. Both now clear it by 16 px. Short devices reserve enough room for the story or let the picture scroll away. At 500 to 510 px tall the marker could trail by one step. It now uses the actual landing margin when determining the active step.

In the [static comparison](revisions/03-monitoring.webp), the first layout left a large empty patch below the map. Of three new arrangements, the one on the right gave the steps the best reading width and kept each anchor separate. The picture aligns with the shorter reading column. The desktop page is 388 px shorter. At 390 the fine rule above the active article changed, with no height change. These were the two differences found in the 62 paired, reduced-motion page captures. The comparison samples rows after scaling. Separate motion and keyboard checks cover changes that a still cannot show.

**Keyboard travel.** The enlarged worksheet field now scrolls fully into view. A second check found 23 of 110 monitoring stops covered by the pinned phone picture in Chrome. The old test checked the banner and ran only with reduced motion. The new one tests the centre of every visible line of the focused element and both preferences. Regular Tab initially skipped implicit links in WebKit. Explicit keyboard inclusion then exposed five targets behind the illustration. Measured the order of focus and scroll and corrected both forward and reverse travel. Repeated the focused 110-stop check in each engine with zero covered links.

**Cold start.** The first recorded desktop exposure lost 666 ms between two frames. Isolated the browser process, recording, the lighting layers, the masks and first paint in new local contexts. A plain text control also stalled on a new Chrome process. Dropping both overlays still left a 600 ms interval. A decode can complete while the browser is still preparing its first screen. The opening now looks for that screen before running the exposure. It gives up after three frame checks when timing is unavailable. A short compositing hint lasts only while the glass is waiting. Five additional process starts placed the longest initial stall before the main light change. The cost of initializing a browser is still there. The controls never wait for the effect. Re-tested withheld timing, blocked media, menu input during loading and same-tab return in all three engines.

## Owner review · room to read and continuity

Compare the [opening](revisions/04-home.webp), [first service](revisions/04-security.webp), [safety](revisions/04-safety.webp), [access control](revisions/04-access.webp), [menu](revisions/04-menu.webp) and [signature](revisions/04-footer.webp). The opening artwork was worth keeping. The original small crest got lost against it, and a generic panel appeared when the owner pressed Menu. The redesigned [shield](../../assets/identity/optical/README.md) has a curved glass edge and a red inner lens. The header carries through the open state. The button changes fill and the two lines become the close control. A split list and four linked pictures on desktop give way to four full-width actions on the phone. The [production recordings](motion.html#menu) show the timing and the differences.

At 1440 the outer margin moved from 75 px to 94 px. The homepage grew from 6,638 to 7,341 px, including a wider interval around provider names, a larger service selector and more room for the signature. It keeps four tasks visible in the opening. The eye moves from the words to the glass, across the camera to the service list, back to the leak and the lit apartment, then through a choice and its consequences. The [guide openings](sheets/openings-desktop.jpg) show how the same proportions can carry a set of rotating access cards, a movable boundary between day and night, a hinge drawing or a switchboard. Controls and support names keep the same meaning.

The phone directory gives every choice its own picture. The right side of the menu becomes the main list on this screen. Dates leave the full year in the text, including during the temporary change in the large numerals. A missing address has a key fob between two fours and real recovery links. The animation has a still alternative. The menu, support finder, worksheet and Call sheet were tested at their busy states as well as at rest.

## Second inspection · reading during input

The [tap detail sheet](revisions/05-touch.webp) records seven actual touch releases in Chrome's emulated phone viewport. The browser's default rectangular flash cut across glass, text links, individual speakers, the circular motion command and a rounded exposure button. A 130 ms hold alone had missed it. Pointer and frame timing showed the rectangle in the first frames after release. Changed the control surface, keeping focus rings and native links. The light now catches the fob as the scene becomes ready. Blue remains available as a strong focus colour.

A time-based colour delay placed the menu ink ahead of the fill on a quick reversal. The two transitions now have one duration and easing. Observed the menu reversing at 35, 70, 95, 145 and 255 ms, then sampled five controls in both directions in a separate [contrast check](../../scripts/check-control-contrast.mjs). The selector test changes roles and checks all three visible passes at ten widths in each engine. Two hidden copies complete the arc as it turns. Their transformed rectangles had triggered 33 alerts despite zero document overflow. The layout scan still measures total page width and now distinguishes visible controls from hidden ones.

The 200% enlargement check found that the rotated corner of a topic chevron could sit beyond its hit area. A small allowance inside the link fixed it without changing the page height. In the paired full-page captures, only rows around 1,108–1,124 on the desktop alarm guide changed. The record uses all 31 paths, each at 1440 × 900 and 390 × 844.


## Third inspection · caption contrast and phone framing

The first expanded read through the service guides found a small patch of bright sky at 320 px just inside the film caption. Compare the [two phone crops](revisions/06-caption.webp). The darkest part of the new gradient follows the lower 3.5 rem of the picture. Seeking the entire property film at 24 samples a second measured all 104 frames for each of four widths. The lowest reading beneath the whole caption was 7.25:1. The [tablet comparison](revisions/06-station.webp) shows why the monitoring caption needed its own local backing as well. The globe's edge passed under the last letters. The [access report](../accessibility.md) includes readings before and after the change.

At 1440 and 390 the full-page comparison found a single changed area at y 645 to 729 in the phone film guide. There was no change in the height of any page. Check tablet corrections separately from the contact sheet.

## Fourth inspection · what gets downloaded

The four 72 px-wide phone pictures were using WebP files sized for a two-by-two desktop menu. They also need enough resolution to fill the *height* of their slots. Tested widths of 160, 224, 288 and 366 px from the same stock files at different pixel densities. The smallest copy lost definition around the headset. Kept [the 224 px version at 1×](revisions/07-crops.webp), with two larger options. On the desktop, none of the three unselected photographs has to download for the visible camera.

A first attempt to scale down the full landscape camera picture softened the housing edge and the texture of the wall. Trimmed 180 pixels from each side for the tall window instead. Compare the [actual pixels](revisions/07-camera.webp). The full-width source is still available for a wide window. A phone at 390 and 2× downloads the 288 px photographs. At 844 and 2×, a taller slot still gets the 366 px ones. The footer crops are a smaller five-frame strip on narrow screens. File sizes and sources are in the [asset register](../../assets/production-manifest.md#responsive-copies).

A browser check changes a narrow list to the large illustration while the station is selected and shrinks the camera back into the list. A second part confirms that the letter pictures have not been fetched while reading. Focus on the footer then brings in the smaller strip. No sequence is requested with motion off. Checked all three engines.

## Fifth inspection · the first tap and what changes after it

The two versions of the [open phone menu](revisions/08-menu.webp) come from the December 11 source at `017409c` and the new build. Both use real browser taps at 390 CSS pixels and double density. I recaptured all of the controls on each side because mouse clicks had left a spurious hover on *Equipment alerts* after an empty quote attempt. A touch in Chromium, Firefox and WebKit instead leaves the first field focused and all six choices unchecked.

A visitor who opens a phone list immediately has to share that first frame with the service animation. On Telephone answering, tried removing blur, reducing the number of curves, revealing a precomposed picture and isolating the line, light and pulse animations. Kept all 21 curves. A touch device now draws the first wave on arrival. Choosing an example adds the travelling light and the operator and destination responses. [The two sequences](revisions/08-calls.webp) show 215, 743 and 1,380 ms. The upper row shows a routine call on first arrival. The lower row shows an urgent call on selection.

The individual paths now draw directly. In a five-run comparison under 4× CPU slowdown the median Call tap on this page went from 168 to 136 ms. Adding 357 bytes to the gzip estimate for this page saved work while the lines were moving. In a separate eight-visit test with network throttling, two cold interactions took 328 and 208 ms. One repeat interaction took 208 ms. See the [whole build](../performance.md) for the distribution across all pages.

For the drawing change alone I froze seven instants of each of three states at two widths in three engines, 126 frame pairs. The two Chromium and WebKit sets matched byte for byte. In Firefox 24 images changed by up to four levels on a 255-level channel. The operator, light, labels and destination stayed aligned.

## Sixth inspection · keeping the guides distinct

The first split of the page styles dimmed [the provider name](revisions/08-ink.webp) on the film, and the day and night camera introduction on a tablet could stretch from 468 to 533 px. Component rules had ended up in a different order. The film now sets a local ink colour and the camera guide supplies its own 36ch line length. Both have regression checks. I compared 36,531 visible element instances on the built pages with scripts disabled at eight sizes. At the end of the comparison all measured colours, text styles, sizes and positions matched the earlier design. Chromium returned different computed auto margins for 14 wrappers, with no change in their actual coordinates.

## Review of the final recordings

[Open the gallery](http://127.0.0.1:4322/) with [the private server](../../README.md#review-the-work). The gallery includes the opening and the full page at desktop and phone widths for every address. Its [eight contact sheets](http://127.0.0.1:4322/docs/optical/index.html#sheets) include all 31 openings, the five long main pages and 22 pairs at each width. I checked the pairs against the names and visible controls, including the five old capture names that differed from their URL slugs.

Both recordings follow the same 33 chapters. The screen, input and pacing change. The desktop film moves a pointer between linked names and pictures and drags the day and night comparison. The phone film taps and scrolls to the comparable control. A separate account journey uses Replay, Prince George and the phone sheet. No number is dialled. The worksheet clears the fictional enquiry. The final navigation deliberately requests a missing page, turns the key fob and finds the main services again.

| Recording | Duration | Captured browser updates | Kept | File size |
| --- | ---: | ---: | ---: | ---: |
| [1440 × 900 desktop](films/desktop.mp4) | 3 min 17 s | 6,873 | 6,873 | 32,509,049 bytes |
| [390 × 844 phone at 2×](films/phone.mp4) | 3 min | 6,115 | 6,114 | 32,877,206 bytes |

The [recorder](../../scripts/walkthrough.mjs) stores browser updates and their timestamps. It cannot guarantee that a browser sends every animation frame. In a first export the second history date in Our companies remained partway through its count even after the page itself had settled. I checked the page at that position, then added a check for both dates and a final captured still before the next click. The revised desktop and phone sequences hold the complete **1981** and **2012** before leaving the page. On the phone one entirely white browser surface preceded first paint. The [encoder](../../scripts/encode-films.mjs) skips that frame and restores timestamp order for 12 out-of-order desktop deliveries and 16 phone deliveries. It preserves elapsed time from first paint at 60 frames per second by holding the available images. There is no interpolation or speed ramp.

I reviewed samples at one-second intervals across both final exports, looked more closely at the date reveal, checked all 66 chapter positions and compared the controls with their written descriptions. That last step caught a mismatch in the first homepage question. The recording opens **Can I keep my existing alarm?** Select **Read the walkthrough** for a text alternative. The jump times change with the screen selected. **Related motion study** takes the viewer from the current chapter to a paired example. Longer examples can include several interactions. The [complete inventory](../../research/optical-gestures.md) distinguishes the motion observed at the source from original Prestige decisions.

### Playback check

I also [played both films from start to finish](../../scripts/check-playback.mjs) at normal speed in a Chrome gallery session. Both advanced through all 33 chapters in order. No sample was entirely white or dark. The desktop playback delivered 934 image samples, the phone 854. These checks sample the picture and browser state. They cannot certify every presented frame.

The immediate-start run reported 36 dropped frames out of 11,813 on desktop and eight out of 10,806 on the phone. Desktop reported waiting at 0.592 s and 0.616 s, phone at 0.172 s. Neither reported another wait. A separate decode of the first 180 frames on each side found consecutive timestamps. All 30 desktop images in frames 22 to 51 were distinct. Chrome could still report waiting on first use when several seconds were buffered.

I compared immediate playback with native Play, the first chapter, two preload settings and a standalone film in the same local viewer. Removed an unnecessary seek on the first chapter when the playhead was already at zero. In the following six starts the new browser process reported one wait at 0.397 s. The remaining five starts reported none. Brief stalls remain possible on a cold browser.

At 1366 × 600 the controls initially sat below the fold. Both films now fit above it at this size and on the 320 × 568 portrait phone. Landscape phones can scroll the film into the centre. The [gallery check](../../scripts/check-review.mjs) includes screen sizes, study links for both menus and the written walkthrough.

## Seventh inspection · a slow start on the quote page

One desktop load showed an unexpected shift of 0.02255 at the Call button and the account help link. I held back the script that precedes the worksheet to look at the two states. At 390 px the original Call button moved 309 px during start-up. The [two versions while waiting](revisions/09-before-scripts.webp) show how the second version fills that space with instructions and choices. Each choice already works as a direct link to its contact. All free-text controls stay disabled until the worksheet can protect their local state.

The first trial still moved the button by 12 px. The margin below the grid collapsed through its navigation wrapper. Giving that wrapper its own formatting context made the changeover stable. In a comparison at ten widths from 320 to 2560 in Chromium, WebKit and Firefox, all six choices, the call block, the support link and the first entry field kept their measured positions. A [regression test](../../tests/site.spec.ts) holds back the first module and checks that focus on Worker safety reaches the corresponding radio. Space still selects it. A separate script-free path follows Alarm monitoring to the phone list.

I also compared the loaded pages at the same 30 sizes and engines. Twenty-eight full-page images matched byte for byte. On the two widest Chromium captures the lower signature differed by at most one level on a 255-level channel. The worksheet itself was identical. Outside the quote document and its page-specific stylesheet the two exports matched across the other 268 files.

## Eighth inspection · tapping just after closing Menu

A visitor can close Menu and immediately switch from Home to Business. On a throttled phone, the [ivory selection](motion.html#selector) sometimes took longer to react than to travel half the distance. I repeated the same input with an instant menu exit, the blur turned off and the incoming section reveals stopped. All three variations still had at least one tap above 200 ms. Kept the [curved exit](motion.html#menu) and the photography.

The Chrome trace showed four large style updates in the first 145 ms of one input. Three affected 443 elements each and one affected 448. Two rules on the entire page were listening for changes. One brings in the small glass shield on a first visit. The other takes down the closing menu immediately when keyboard focus reaches the content. I changed the subject of both rules to the banner. No extra script or timer. The repeat trace had at most 127 elements in a single update.

I tested the [Business choice](http://127.0.0.1:4321/#applications-title) four times in each condition on both builds. These are median click durations reported by Event Timing with touch, 390 × 844, double-density pixels and a fourfold CPU slowdown. The one-off traces were separate from the timed runs.

| After closing Menu | Before | After |
| --- | ---: | ---: |
| Go directly to the control and tap | 220 ms | 144 ms |
| Scroll for 965 ms and tap | 180 ms | 104 ms |
| Scroll for 965 ms, pause for 600 ms and tap | 128 ms | 76 ms |

The [individual readings](../../tests/results.json) are under `lab.switchComparison`. These samples describe one interaction on this computer. The [whole-site measurements](../performance.md) include Call, opening Menu, page choices and the other routes. In Chrome, Firefox and WebKit, the shield still animated on arrival and stayed still with reduced motion. On a phone viewport, Escape followed by Tab still exposed Explore services immediately.

## Ninth inspection · moving numbers on a slow connection

An ordinary desktop visit to Support reported a small movement at the directory link. I intercepted the first script requests and compared the same links before and after starting the application at 390 and 1440 px on every page. On the phone the first number on Support moved down by 153.5 px, and the first city on Answering locations moved by 160 px. Someone trying to tap Vernon could end up on the wrong row. Other pages kept their existing controls in place.

The [directory comparison](revisions/10-directories.webp) shows Support across the top and Answering locations below. Read from left to right. The previous page while waiting, the revised page while waiting, then the working field. The names and phone numbers are ordinary links from the start. A short tip about Find in the browser occupies the space for the filter. If scripting is fully disabled, the complete list takes priority and the space is not needed.

I tested the two directories from 320 to 2560 px at 11 widths across three engines. All 66 comparisons kept the existing links in place. A small movement in the search icon remained in the first trial. Keeping the left inset constant removed the shift in all 22 Chrome runs. The [focus regression](../../tests/site.spec.ts) starts with the first telephone number or city already focused. It checks position, width, height and focus when search becomes available.

The same test exposed a smaller movement at two captions. Play moved “Example property” to the left on startup. The daylight comparison prompt grew as the second picture decoded. The camera pages now reserve the final measures. I repeated the two caption checks at 11 widths in Chrome. No movements were measured. All ten full-page screenshots taken after startup matched the previous version exactly.

## Tenth inspection · cold desktop menu

The first visit in a fresh Chrome process was slower than later visits. On one launch the interaction took 224 ms. Event Timing assigned about 220 ms of that to presentation. A separate trace showed the GPU raster worker spending 105 ms on one task. Opening the menu without opening Call first reproduced the delay. Turning off the blur, hiding the glass arc or pausing before the click did not remove it.

The four pictures all started to draw even though their masks were still closed. Removing the pictures reduced the delay. Changing the outer corners reduced it too. Kept the photographs, colour treatment, outer corners, glass arc, header and timing. The [photo rule](../../src/styles/motion.css) now reveals each plate at the instant its mask starts to open. The browser can skip the covered pictures. The names and hit areas remain in place. Arriving by keyboard releases all four pictures immediately.

### Measuring the opening

I used a new browser process for every observation, switched the order of the builds between rounds and used both Astro previews on loopback. Each visit opened and closed Call, pressed Services, pressed Escape and chose Business. The first condition held the menu for 725 ms. The second pressed Escape as soon as the open state was detected. These are the reported durations for the Services click, in ms.

| Condition | Prior build | Revised build |
| --- | --- | --- |
| Let the pictures open | 280, 232, 248, 264 | 112, 128, 128, 112 |
| Interrupt the opening | 208, 232, 264, 280 | 112, 112, 112, 144 |

Across the eight launches per build the median fell from 256 to 112 ms. The longest animation callback gap in the four uninterrupted openings fell from a median 208 ms to 108.5 ms. The largest gap in the new series was 133 ms. A cold graphics driver can still miss frames. These are local observations from one machine. See `lab.menuComparison` in the [readings](../../tests/results.json) for the input and timing data.

### Matching the frames

The [sample sheet](revisions/11-menu-timing.webp) shows four frames on the way in at 115, 186, 279 and 500 ms and two on the way out at 182 and 238 ms. I paused the same animations at 16 opening times and nine closing times in Chrome, WebKit and Firefox on each build. A browser's private disclosure slot can disappear on wall time while its contents are paused. The controlled captures kept that slot paintable on both sides during the exit. The site still closes in 400 ms.

The first comparison with the slot held had four differences at time zero. Three covered just the 1 px shadow under the banner, which was running on its own clock. One Chrome capture differed by one colour level in a patch of eight by six pixels. Pausing the full header together fixed the timing mismatch. All 75 final pairs matched pixel for pixel within each browser. Separate [journey tests](../../tests/site.spec.ts) used the normal clock for repeated opening, Escape, touch, image links and immediate keyboard focus.

After these changes I repeated the delayed-script check on all 31 destinations at both widths. Chrome reported no movements of existing controls or layout shifts on those 62 visits. For the two camera guides and two search lists the eight ready-state images matched the earlier ones exactly.

## Eleventh inspection · first tap on Call

In the previous 279-visit sweep, the first cold phone visit to Regina took 224 ms to respond. The two later visits took 104 ms each. The directory deduplicates the local number. Different locations therefore have different lists and heights. Moving Regina to second or fourth in a phone-only run reproduced the delay. A trace of a slow opening showed a 138 ms raster operation in Chrome's GPU process. A second opening in the same browser lacked that pause. Tracing adds overhead and the trace alone cannot establish the exact graphics operation responsible.

I tested the lighting separately from layout, scroll, blur and scale. Removing the blur made little difference. Square corners loaded quickly and lost the shape shared by the controls. The version I kept puts the gradient and one-pixel highlight on the inner rectangle. Its parent clips the corners. At narrow widths the surrounding page darkens a little more. A 125 px shadow returns once the sheet reaches its width limit. The radius, 97% starting scale, 320 ms opening, X and escape routes are unchanged. [Compare the movement with the Mac mini sheet](http://127.0.0.1:4322/docs/optical/motion.html#call).

### Paired mobile launches

Alternated which of `98520f2` and `e643ebf` opened first over eight rounds, with a fresh Chrome process per build in each round. Each process made two visits with separate caches and the [same phone settings](../performance.md). Four rounds started at home and four in Regina. The numbers below are Event Timing durations for the first click on Call in ms. The [readings](../../tests/results.json) retain both clicks and whole-visit INP separately under `lab.callComparison`.

| First visit | Before | After | Median before / after |
| --- | --- | --- | --- |
| Home | 304, 288, 328, 304 | 104, 120, 120, 104 | 304 / 112 |
| Regina | 320, 288, 384, 320 | 216, 168, 200, 184 | 320 / 192 |
| Combined | Eight over 200 ms | One over 200 ms | 312 / 144 |

The median wait from processing to presentation fell from 216 to 69 ms. The second visits had medians of 176 and 112 ms. When home came second it went from 120 to 128 ms. The evidence is strongest for the first visit. A direct arrival at Regina can still be slower than a visit within a session.

### Matching the list and the light

The [four portrait and two landscape views](revisions/12-call.webp) show home before and after, Regina before and after, then the start and end of the new Cobourg list in landscape. The comparison covered 12 page and viewport combinations in each of Chrome, WebKit and Firefox. Sizes and positions of the panel and its links matched in all 36 pairs. Each of the 12 scrollable panels reached the final number. Across the interior, inset 12 px from the edges, the largest difference in one eight-bit channel was five levels. The visible difference is mainly behind the sheet.

I refreshed the phone and desktop Call images and both related contact sheets. The walkthroughs and gesture clip show the same movement with the earlier shadow. Use the updated images for the final light. The [contrast check](../accessibility.md#contrast) includes focus and the lower edge of the list.

## Checking the pages against the gallery before the tablet revision

I recaptured all 31 destinations at desktop and phone sizes after the script-delay, menu and Call changes. The originals used by the gallery matched its 62 full pages and 62 openings byte for byte. Compared the new 124 files with those originals. The [page comparison](../../scripts/compare-pages.mjs) reported matching heights throughout and no rows over its visual-change threshold.

Every phone image matched the corresponding gallery file exactly. Desktop had 20 differing full pages and 12 differing openings. I decoded the images and examined crops around the largest changes on the 20 full pages at actual size. The largest observed difference was 13 levels in an eight-bit colour channel. One pixel across the full-page comparisons differed by more than 12 levels in any channel. The largest page mean, computed from the maximum channel difference of each pixel, was under 0.008 levels. The most visible differences affected letter edges and the footer mark. I found no change to the layout or a missing element. Retained the gallery images of the pages and refreshed the open Call state separately.

## Final owner pass · less motion on everyday links

At 759 × 728 the opening previously filled the entire viewport, followed by three stacked sections over 800 px each. The [comparison](revisions/13-tablet.webp) shows the after-hours example at the same width on each side. The earlier photo and story were 1,098 px tall. The revision places the picture and title beside the conversation in 688 px. The next panel reverses the alignment and takes 495 px. The header takes 66 px instead of 80. The examples keep their full text and the body uses the same font size. On narrower phones the text and scene stay in reading order.

Removed the letter roll from repeated directories, utility links, telephone links, service shortcuts, secondary controls and the footer. Retained it on primary actions, the two desktop editorial links and principal service names. The large title, glass and shield keep their own movement. See [the component study](http://127.0.0.1:4322/docs/optical/motion.html#action).

Chrome, WebKit and Firefox showed no horizontal overflow in 42 final home views. The same position and size checks include 759 × 728 and 774 × 728. At each of five intermediate widths in each browser, I opened and dismissed Menu, changed the illustrated example twice and returned to Home. The 14 Chrome pixel comparisons sampled 2,095 text regions. The lowest normal-text contrast was 8.09 to 1.

I recaptured 62 full pages and 62 first screens at 390 and 1440 px and refreshed the [gallery](http://127.0.0.1:4322/#pages) and its control stills. All the full-page heights matched in this last comparison. The films predate the tablet layout and the quieter links. They show the earlier header tone and more letter movement. The gallery stills and live preview take precedence for these details.
