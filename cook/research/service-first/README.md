# Prestige Group · Service-first design sprint

**Review only.** This plan is a response to the December 11 layout feedback. It supersedes the previous creative recommendation for discussion. The current website at `f2a05d82d822ac168db07f0eb0c08c571f408bcc` is still the baseline. No new build has been approved.

[Open the 16-page illustrated proposal](output/pdf/Prestige-Group-Design-Plan.pdf) · [All 31 routes and 70 draft questions](content-map.md) · [References, timings and results](evidence.md) · [Photography and permissions](asset-plan.md)

## Decision in one minute

The first screen should let someone make a choice. It currently names the group twice, offers a quote before the customer has chosen a service and makes a telephone answering customer scroll past a large security camera. At phone width the four service photographs disappear. The visual work and the actual choices are in different parts of the page.

**Use the four service names as the opening composition.** Pair them with a large, quiet portrait of someone answering. On a phone use one compact photo and all four names. Move the original infrared camera to Monitoring. There, its glass can become a globe that explains why a person in Kamloops can check an alert from elsewhere. Keep the verified story complete when sound, scripts and motion are off.

The signature moment is a **return journey**. An alert goes from a property to an operator. If Terry confirms that a live warning can be made, the arc reverses and traces the shape of a real recorded voice back to the property. This is a service demonstration with one beginning and one end. No simulated active incidents, customer camera feeds or tracking dots. If the feature is unavailable, the line finishes at the agreed contact. The simpler story still works.

## What would change

| Surface | Keep | Remove or move | Intended outcome |
| --- | --- | --- | --- |
| Header | Supplied shield and Prestige Group, Support, Call, Menu | Move company history, locations, login and quote to a compact list. Keep their full URLs and direct contextual links. | No more than three controls beside the home link. |
| Home | All four first-level destinations, company and customer access | Replace the separate slogan, service summary and “Find a service” jump with the four actual links. Remove the equipment-only intro here. | A single activation opens a category. Keep `/#services` landing on the list. |
| Phone | The provider name next to every number | Stop implying one installer is the main number for the entire group. Retain the Vernon phone directly on Security. | Call opens four labelled phone actions immediately. Two activations from home to the dialler, one from a service. |
| Divisions | Specific names, service facts, FAQs, contextual contact | Give the first screen one plain sentence, one image, one suitable contact and direct links to the work. Replace the repeated FAQ/related/footer stack with the two questions people actually ask there. | A visitor can explain the service and knows whom to call. |
| Cities | 12 URLs, provider names, phone and profile links | Remove the repeated stock portrait from the top of all 12. Put search in one directory, link there directly from Answering. | A familiar provider or city gets the customer to a number or official profile. |
| Utilities | Contact by task, Support by account, Our companies by name | One shared phone registry. No film on these pages. Keep the quote demonstration separate from a real call. | No extra interstitials, duplicate intake or false submission. |
| Footer | Contact, Support, Client login, Our companies, Answering locations | Replace the 14 current link instances with a short list and one route back to Services. Keep any required credits together. | Clear recovery without a second site map. |

## Customer journeys to build first

1. **“My alarm needs fixing.”** Open Support or Call → choose the provider shown on the bill. Show Hewberry’s named installation contact prominently in the Vernon context. Offer “I don’t recognise the name” with the service list. Never promise that all equipment can be repaired.
2. **“Who checks my video?”** Monitoring → contact the station straight away or explore the short example → Remote video monitoring → existing equipment, monitoring schedule and the right enquiry path.
3. **“We miss calls when everyone is on a job.”** Telephone answering → compare one routine message with one urgent transfer → ask about coverage. Include an always-visible link to the city directory.
4. **“A crew member works alone.”** Workforce safety → see what happens at a missed check-in → ask about the plan. Industrial and elevator work has its own direct link.
5. **“My bill says Replay.”** Support → type Replay or Prince George → the local provider profile. Never label the 12 markets as 12 public offices.
6. **“I need to sign in.”** Support → Client login. Show Four Star and Amtrak help, the official Amtrak site, and the provider phone numbers. The portal URL remains on hold pending normal TLS trust and a real owner-approved account check.

## Interaction specification

The below timings are prototype choices. Compare them with the [measured reference controls](evidence.md) before keeping them.

| Trigger | Visual result | Recovery and alternative |
| --- | --- | --- |
| First arrival | Render the header, service names and first still immediately. One pin of red light lines up with the headset indicator after image decode. Resolve within roughly 650 ms. | No fake progress, countdown, sound or full-screen loader. Skip repeat visits and direct task links. If the photo fails, keep all the words and links in place. |
| Pointer entering a service | Wait 90 ms for intent. The associated image opens through a curved edge over 260 ms. The next choice can interrupt it. | Use focus-visible as the keyboard equivalent. A tap goes straight to the service. Do not require a preview tap. No interactive text lives in the image. |
| Fine pointer motion | Move a reflection a maximum of 6 px inside the glass. Settle over about 180 ms on exit. | No custom cursor or magnetic buttons. No tracking on touch. Freeze on reduced motion, loss of focus or a hidden document. |
| Service link | A drawn arrow travels 4 px over 160 ms. Press darkens the surface for about 90 ms without changing layout. Keep the photograph’s focal point across navigation where supported. | Use real anchors. No custom router. If a view transition interrupts hit testing, use a cut. Never delay navigation to finish an effect. |
| Monitoring | Offer a visible “See how monitoring works” link beside “Call the station”. As the example enters, the circular lens matches a North America view. A line runs from the off-map example to the station. “Kamloops” catches a single 420 ms moving reflection. Transition to an operator without moving the text. | The static image and the same three written beats are primary. Keep the demonstration within about one viewport of native scroll. No scroll snapping, pinned wait or next-step requirement. If performance suffers, use three art-directed stills and one SVG path. |
| Optional audio | Only when approved. A clearly labelled “Play a sample warning” starts a short staged voice recording with exact transcript. The drawn line reflects the actual amplitude envelope. | Stop and pause are real controls. No autoplay, microphone, location or camera access. If audio is unapproved, omit this whole state. The default ending is a named next contact. |
| Call sheet | A solid panel with named providers appears immediately. Shade and edge ease over 180–240 ms. Within a division, put its relevant team first. | Base link goes to Contact. Enhancement uses a labelled native dialog, initial focus, Escape, a visible close action and focus return. If history reflects the sheet, Back closes it once. No menu over a sheet. |
| Task details | Expand answers in place. One line opens at a time only where the content is mutually exclusive. Keep already-visible labels still. | Use native details or buttons with accurate expanded state. Closed content stays out of the tab order. A slow animation must never delay a second selection. |

**Original motion study to test.** On a still of the real site, an existing circle on a device becomes a single dot of light. On the monitoring route, the same dot travels along a subtle curved map to Kamloops. As the operator appears, the dot lands on a real headset. On Answering it becomes the marker on an example call, on Workforce safety the check-in marker. Use one instance at a time. The effect should show a change of place or responsibility. Reject continuous shimmers, twitching status lights and automatic pop-ups.

## Build order after approval

| Pass | Owning files | Evidence needed to continue |
| --- | --- | --- |
| Navigation and facts | `src/content/site.ts`, `src/components/utility/legacyContacts.ts`, `Header.astro`, `Footer.astro`, `support.astro`, `contact.astro` | Four names and three utility controls fit at the default 390px size. 320px and enlarged text can reflow. Test customer recognition of installer versus station. |
| Home study | `src/pages/index.astro`, `DivisionIndex.astro`, `src/styles/home.css`, `site.css` | Compare a real person and a real property as the initial image. Same service copy for both. Test no script, blocked images and instant touch. |
| One complete service | `DivisionPage.astro`, `Camera.astro`, `src/scripts/optics.ts`, `ResponseSequence.astro` | Move the existing render to Monitoring. Test still versus moving example with the same copy. Avoid two successive demos. Remove reliance on page-top initial scroll position. |
| Remaining services | `src/content/services.ts`, `answering.ts`, `DetailLayout.astro`, `MarketPage.astro`, `AnsweringDirectory.astro`, `MarketFinder.astro` | Preserve all existing routes. Confirm unique leads and correct provider exits. Review the 70 draft-question decisions against the client checklist. |
| Local verification | `tests/site.spec.ts`, `tests/static.mjs` and `scripts/` | Update the moved camera assertions, viewport captures and quote tests. Rerun the clean build, two-engine suite, enlarged text, contrast and timing checks. Compare desktop, phone, fast reversal and reduced-motion recordings. |

## How to decide if it works

- **Before implementation**, review pages 3–6 and 10 in the illustrated proposal. The three editable decisions are the first photograph, the amount of map travel and whether to pursue a recorded sample. The rest follows the service-first structure.
- **Before a public release**, arrange a small uncoached task test with five people including older and existing customers. Rotate the order of current and proposed layouts. Ask for an installer, an operator’s role, after-hours answering, a worker check-in and help with a familiar provider. Record first click, wrong team, backtracking, time to a useful number and whether any link was mistaken for a live feed. A practical go/no-go target is at least four of five completing each task without help and no wrong-provider calls or mistaken submission. These are proposed criteria. No customer test has been run.
- Compare the short globe to a static three-step explanation. Keep the motion when people can explain who acts and what happens next at least as well as with the still, without slowing the path to help. Ask whether they thought a map represented live activity or global coverage. Any such misunderstanding calls for a clearer label or the direct cut.
- Keep the home opening at or below the current measured local transfer budget of about 340 KB desktop and 311 KB simulated phone. Fetch no camera or atlas data on a support, quote or city link. Keep LCP ≤2.5 s, CLS ≤0.1 and field INP ≤200 ms as goals. Verify real Safari and Android behaviour in addition to automated Chrome and WebKit.
- **After separate analytics and launch approval**, count visits that actually produce a verified new enquiry, by service and device, with duplicate contacts removed. Keep taps, completed calls, valid forms and qualified opportunities as separate events. Never count a quote preview. Keep raw customer entries and site coordinates out of analytics. No visitor or recording data collection is proposed for the current preview.

The [existing approvals register](../../../docs/client-review.md) stays in force. The next step is creative review. This sprint does not change the website, portal, forms, accounts or hosting.
