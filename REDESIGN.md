# Prestige Group redesign

Service business · private local review · 20 December 2026

[Preview](http://127.0.0.1:4321/) · [Walkthroughs and full pages](http://127.0.0.1:4322/) · [Before and after](http://127.0.0.1:4322/docs/optical/index.html#compare-menu) · [Motion studies](http://127.0.0.1:4322/docs/optical/motion.html#menu) · [How to restart both previews](README.md)

## Project objectives and authority

Give a homeowner, an office manager or someone looking at an old bill a short, reliable way to find a service or get help. Make the opening unmistakably Prestige. Give the rest of the site the same care as the opening.

The current written commission authorizes a dark, architectural, optical direction with restrained infrared light, three rendered alternatives and autonomous selection. It explicitly calls for complete implementation, reversible local commits, independent reviews and at least three revisions. Work to the current session deadline, using the ten planning budgets in the brief as guides. No new spend. No deployment, publication, account changes, DNS, live redirects or customer submissions. This records the project owner's direction for the private build. The end client has not approved a new identity or a public launch.

This branch starts from the December installation at `017409c` (the descendant of `main` at `fb98dbc`). Preserve the December and November Creative Engine records unchanged. Record this run here and in [the new ledger](cook/optical/ROUNDS.md). The global Creative Engine executable was unavailable on this Windows account. Follow the repository's recorded brief, direction checkpoint, evidence, independent review and revision workflow here. The [Taste Skill version](experiments/infrared/december/public/taste/README.txt) matches the earlier motion kit. The new build uses original styles. Apply the customer brief where generic defaults conflict, especially on phone contacts, artwork and section length.

## Research findings and business facts

The original HTML and local extracts were absent on this checkout. Use [the 23-source inventory](docs/page-coverage.md), [prior parity review](docs/content-parity-review.md) and [provider research](research/infrared-providers.md) as leads. Keep provider facts separate from the proposed group identity.

[New provider and claim register](research/optical-business.md) and [visitor journeys with route decisions](docs/visitor-journeys.md). Hewberry's direct contact and catalogue now load. Use the official contact in place of the challenged directory. Keep the login fallback because the published portal fails normal TLS verification. All twelve source answering profiles returned 200 and were read. Support a direct, separately corroborated Replay phone path for Prince George.

## Outstanding client questions

See [client decisions](docs/client-review.md). Hold legal group membership, scope and date of a merger, general geographic guarantees, certification badges, customer counts, the final signage vector and all unapproved account and quote integrations.

## Information architecture and content inventory

Retain all 23 source destinations, seven additional routes and an actual HTTP 404. Map the four choices to installation, monitoring, answering and worker check-ins. Existing customers need a separate fast path to a verified phone number or provider listing.

The [editorial guide](docs/editorial.md) sets the voice and control language. [Home copy](src/content/home.ts) uses an after-hours maintenance call as an example. [Service guides](src/content/services.ts) and [answering entries](src/content/answering.ts) distinguish planning, available options, account support and price enquiries. Utility pages state the contact or local-only outcome before the form. The [content review](docs/optical/review.md) records corrections made in context.

## Creative direction and typography decisions

[Live reference study](research/optical-interactions.md) covers thirty destinations, direct control timings, four consecutive-frame comparisons, developer footage and motion technique notes. The motion should carry information between states without holding a visitor in the introduction.

Selected [the optical opening and Onest](DESIGN.md) after three concepts, three refinements and eleven type proofs at two sizes. The original navy shield is preserved in the direction studies. [Wide](docs/optical/studies/direction-e-1440.webp) and [narrow](docs/optical/studies/direction-e-390.webp) studies set the direction for production. Keep the curved glass, headline in two lines where space allows, service shortcuts and immediate support. See [product context](PRODUCT.md).

### Live design review · 08:24 UTC

The project owner approved the overall direction and length for continued local work. Reopen motion, spacing, identity and components. Give the site more breathing room, draw a web mark to suit the glass, improve dropdowns, stage different moments on the service pages and guide the eye across the page as the visitor reads. Show precisely which live interactions informed the revision and verify their studios' awards. Preserve the signage study, the private boundaries, the no-spend limit and the same deadline. A public identity change still needs separate client approval.

### Second live review · 08:32 UTC

Carry the chosen material, spacing, lettering and behaviour through every state. For lists, dropdowns, buttons and the opening of the menu, show the exact gesture that informed the change. Use a reference from a recognised site or its studio and record where individual timings, colours and behaviour diverge.

## Visual assets

[Studio decisions](research/optical-production.md), [lighting contact sheet](docs/optical/studies/light.webp) and [rights register](assets/production-manifest.md). Four original glass guides, a close view for the end of the page and a rendering trial at 30 fps. Separate stills, an infrared pass and a moving light leave static access intact. The [glass shield](assets/identity/optical/README.md) uses the same edge lighting at three scales in the header, company profile and missing-page fob. One [generated apartment](assets/illustration.md) belongs only to the invented after-hours example. All other property and people photography is licensed illustrative stock. Hold final usage and identity clearance.

## Motion specifications and component inventory

[Motion decisions and controls](docs/motion.md) retain the physical camera test as a [comparison](docs/optical/studies/entrance-options.webp). One still with independently exposed reflections was sharper and needed fewer bytes. The image itself triggers the opening. The supporting interactions use a connected timing scale and ordinary links. See the [phone study](docs/optical/studies/entrance-phone.webp).

The [opening](src/components/home/Opening.astro) is complete static HTML. A native menu, call dialog and shared directory lead to ordinary links, the account finder and the editable local worksheet. Four independent links work on the opening view. [Full service descriptions](src/components/home/Services.astro) follow, with a separate picture on each phone link. The desktop image follows focus or pointer entry. An example call, three settings, team directory, native disclosures and a separate view of the arches connect the rest of the page.

The [component inventory](design-system/production.md) connects those decisions to the rendered site. The reading order alternates the opening artwork on the right, service photograph on the left and example scene on the right. The [service list](http://127.0.0.1:4322/docs/optical/motion.html#compare) and [response steps](http://127.0.0.1:4322/docs/optical/motion.html#path) pair each movement with its meaning. Small screens preserve that sequence in one column.

## Interaction inventory

[Four service openings](src/components/divisions) and [eight guides](src/layouts/DetailLayout.astro) use direct contacts, examples and native disclosures. Installation includes all three planning entries. The monitoring sequence retains its individual step URLs and static image. Answering has a choice of call type. The safety example can switch between a completed and missed check-in. Guide chapter links follow the reading position. The [browser tests](tests/site.spec.ts) exercise pointer, keyboard, touch, reduced motion, interruption, history, bad input, empty results, script failure and slow media.

The [regional directory](src/components/AnsweringDirectory.astro) is a complete list by province before scripting. [City pages](src/components/MarketPage.astro) separate account service and new enquiries. [Support](src/pages/support.astro) accepts billing names, phone numbers and cities. No direct link to the untrusted sign-in. The [quote worksheet](src/pages/quote.astro) states its local status and includes an explanation of privacy. Inspected the desktop and 320 px city layouts after correcting line breaks.

## Search strategy

The [search intent and crawl audit](docs/search.md) maps service, location and existing-account questions. The [provider record](research/optical-business.md) and [proposed routes](docs/seo-migration.md) remain separate. Thirty content paths, 12 provider-backed service graphs, 21 breadcrumb lists, seven original share cards and a real 404 passed in both preview and isolated configuration checks. No inferred local branches. Preview remains on loopback with indexing disabled. No external submissions or account changes.

## Performance measurements, accessibility and visual review

Baseline build restored after repairing missing optional nested WASI records under npm 11.19.1. [Accessibility and responsive audit](docs/accessibility.md) covers 31 destinations across 13 viewports and three engines, 558 text changes, 124 zoom checks, individual keyboard stops and mobile journeys. Fixed reverse focus under the sticky header, menu reflow, short landscape openings, high contrast choices, call sheet insets and caption legibility. Keep physical devices and assistive technology on the acceptance list.

[Performance measurements](docs/performance.md) include 279 lab visits before the last layout pass, two sets of 31 independent browser launches and [individual results](tests/results.json). Before the last adjustment, cold phone LCP at the 75th percentile in a shared process was 1,544 ms and INP was 120 ms. A fresh process per destination exposed more expensive first interactions. In the final independent run the corresponding figures were 2,208 ms and 296 ms, with no measured layout shift. The first-interaction target is still open, particularly on Menu and Call. No field data are available.

[Independent critique and revisions](docs/optical/review.md) includes three separate reviewers covering twelve perspectives. The first comparison retained the new phone-first pricing path, service-specific preparation, matching provider in the menu and worksheet, scoped guidance and fallback navigation. 62 desktop and phone pairs reviewed. The actual preview accepts canonical and slashless inputs.

The second pass refined optical alignment, type measure, contact targets and photo framing. It introduced [another angle of the glass](docs/optical/revisions/02-glass.webp) and an [original elevator intercom](docs/optical/revisions/02-industrial.webp). Compared all 62 views again and checked the new radio focus and hit areas on three engines.

The third pass covered the [phone example](docs/optical/revisions/03-example.webp), [navigation frames](docs/optical/revisions/03-route.webp) and [alarm sequence](docs/optical/revisions/03-monitoring.webp). Checked all 62 pairs again. Fixed a stale fragment on Call dismissal, missed keyboard links, image readiness on a cold browser, mixed scenes and the desktop reading layout with motion disabled. Added regression tests for these cases.

## Review at interaction scale

The [local motion player](docs/optical/motion.html) pairs Prestige recordings with production gestures in the original workspace. Links, observed timings, adaptations and award records are in the [gesture inventory](research/optical-gestures.md). The [second design review](cook/optical/ROUNDS.md) records work on spacing, glass, controls, the menu and the service illustrations. Reference films stay out of the repository. The private comparison is distinct from the visitor-facing site.

### Find a specific gesture

Open a study and choose **Play together**. Both recordings keep their own timing. Use **½ speed** or scrub to compare the first sign of a press, the travelling shape and the resting state. The link above the reference opens the live page. The award link identifies the winning site or studio. Some gestures share a principle while using different artwork, colours and timings. Each study explains what changed for Prestige.

| Where to look | Paired recordings |
| --- | --- |
| Opening and identity | [First light](http://127.0.0.1:4322/docs/optical/motion.html#opening) · [Glass logo](http://127.0.0.1:4322/docs/optical/motion.html#brand) · [Glass response](http://127.0.0.1:4322/docs/optical/motion.html#glass) · [Motion switch](http://127.0.0.1:4322/docs/optical/motion.html#motion) · [Service headings](http://127.0.0.1:4322/docs/optical/motion.html#title) |
| Desktop menu | [Opening](http://127.0.0.1:4322/docs/optical/motion.html#menu) · [Choosing a service](http://127.0.0.1:4322/docs/optical/motion.html#pair) · [Page blur](http://127.0.0.1:4322/docs/optical/motion.html#mist) · [Lower edge](http://127.0.0.1:4322/docs/optical/motion.html#edge) · [Closing](http://127.0.0.1:4322/docs/optical/motion.html#close) |
| Phone menu | [Opening](http://127.0.0.1:4322/docs/optical/motion.html#phone) · [Closing](http://127.0.0.1:4322/docs/optical/motion.html#fold) |
| Links and actions | [Navigation letters](http://127.0.0.1:4322/docs/optical/motion.html#link) · [Button lettering](http://127.0.0.1:4322/docs/optical/motion.html#action) · [Travelling arrow](http://127.0.0.1:4322/docs/optical/motion.html#arrow) · [Call panel](http://127.0.0.1:4322/docs/optical/motion.html#call) |
| On the home page | [Service list](http://127.0.0.1:4322/docs/optical/motion.html#compare) · [A leak after hours](http://127.0.0.1:4322/docs/optical/motion.html#path) · [Picture selector](http://127.0.0.1:4322/docs/optical/motion.html#selector) · [Phone directory](http://127.0.0.1:4322/docs/optical/motion.html#table) · [Questions](http://127.0.0.1:4322/docs/optical/motion.html#question) |
| Four services | [Installation plan](http://127.0.0.1:4322/docs/optical/motion.html#plan) · [Alarm route](http://127.0.0.1:4322/docs/optical/motion.html#earth) · [Caller and operator](http://127.0.0.1:4322/docs/optical/motion.html#voice) · [Worker check-in](http://127.0.0.1:4322/docs/optical/motion.html#shift) |
| Installation guides | [Day and night](http://127.0.0.1:4322/docs/optical/motion.html#exposure) · [Access cards](http://127.0.0.1:4322/docs/optical/motion.html#passes) · [Door switch](http://127.0.0.1:4322/docs/optical/motion.html#lever) · [Door drawing](http://127.0.0.1:4322/docs/optical/motion.html#wall) |
| Monitoring guides | [Video playback](http://127.0.0.1:4322/docs/optical/motion.html#film) · [Flood sensor](http://127.0.0.1:4322/docs/optical/motion.html#water) · [Who to call first](http://127.0.0.1:4322/docs/optical/motion.html#roster) |
| Answering and industrial guides | [Conversation](http://127.0.0.1:4322/docs/optical/motion.html#speech) · [Intercom](http://127.0.0.1:4322/docs/optical/motion.html#turn) |
| Finding service | [Filter suggestions](http://127.0.0.1:4322/docs/optical/motion.html#support) · [Choosing a city](http://127.0.0.1:4322/docs/optical/motion.html#cities) · [Entering a city](http://127.0.0.1:4322/docs/optical/motion.html#city) |
| People and companies | [Team directory](http://127.0.0.1:4322/docs/optical/motion.html#places) · [Copying a number](http://127.0.0.1:4322/docs/optical/motion.html#copy) · [Turning the shield](http://127.0.0.1:4322/docs/optical/motion.html#emblem) · [Dates](http://127.0.0.1:4322/docs/optical/motion.html#dates) |
| Quote worksheet | [Choosing a service](http://127.0.0.1:4322/docs/optical/motion.html#quote) · [Field highlight](http://127.0.0.1:4322/docs/optical/motion.html#fields) · [Moving between fields](http://127.0.0.1:4322/docs/optical/motion.html#typing) |
| End of a page | [Signature](http://127.0.0.1:4322/docs/optical/motion.html#signature) · [Return arrow](http://127.0.0.1:4322/docs/optical/motion.html#backtop) · [Back to top](http://127.0.0.1:4322/docs/optical/motion.html#ascent) · [404](http://127.0.0.1:4322/docs/optical/motion.html#fob) |

### Final window and motion adjustment

The project owner asked to fit more of each example into the preview and reserve shimmering text for a few choices. [At 759 px](docs/optical/revisions/13-tablet.webp) the after-hours story now occupies 688 px in place of 1,098 px. A shorter header, side-by-side illustration and reversed following example keep more of the story in view. The primary action and featured service names retain their roll. Utility and repeated text links stay still. The [live site](http://127.0.0.1:4321/) and [updated gallery stills](http://127.0.0.1:4322/#pages) show the final state. The films retain the previous link treatment.

## Remaining defects

The [revised phone proof](docs/optical/studies/direction-g-390.webp) restored four visible shortcuts. In the build the artwork uses the height left by the title, action and direct links. A second inspection at 320 × 568 and 768 × 844 confirmed the picture no longer intersects the words. The interruption tests caught translucent menu copy, a delayed focusable state and displaced scroll positions. The [updated controls](src/styles/motion.css) and scroll targets now preserve legibility and keyboard operation.

The [design check](docs/optical/taste.md) finished with **GATE: OPEN 65 (rounds used up)**. It flags intentional crops and overlap, motion, type and layout choices among other findings. Each is recorded with its disposition. The four waived matches are Canadian service numbers confirmed with the providers. Keep the remaining findings visible when assessing the design. The [test record](tests/evidence.md) separates those judgements from automated failures.

A source-by-source comparison against the original ignored HTML requires the original file. The [remaining decisions](docs/client-review.md) include provider authority, the portal certificate, rights and the final public identity. Keep the worksheet local and indexing off. Verify real devices, screen readers, live-origin behaviour and field performance separately. Revisit the scoped build dependency override when SVGO updates.

### Follow-up on the location pages

The directory and account finder now share an accessible list of suggested filters. Each location uses a different [street engraving](assets/production-manifest.md#street-engravings), with licence credit visible in the footer. Street data determines the decorative linework alone. Verified numbers still come from the contact register. Tested old responses, missing images, zero results and touch interaction. The [comparison player](docs/optical/motion.html#cities) shows the linked selection and travel into the local page.

## Completion checklist

- [x] 1. Recheck business evidence, map every route and visitor journey
- [x] 2. Write and edit the entire site and its task states
- [x] 3. Study live references, timings, licences and interaction patterns
- [x] 4. Compare rendered openings and type and choose a system
- [x] 5. Produce and verify original assets and fallbacks
- [x] 6. Implement the full private site and preserve functionality
- [x] 7. Refine motion and interaction, including interruption
- [x] 8. Verify intent, metadata, text extraction and indexing boundaries
- [x] 9. Test responsive, accessible and performant use
- [x] 10. Independent review, three revisions, final comparisons, recordings and build
