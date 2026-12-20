# Light, movement and input

20 December 2026 · Optical direction · Private build

The first movement comes from the object. The rest comes from a visitor's choice. Navigation, telephone numbers, copy and primary actions are available on the first paint. The service descriptions and support routes survive failed media and disabled scripts.

## Try the controls

[Open the comparison player](http://127.0.0.1:4322/docs/optical/motion.html#menu) or the [local file](optical/motion.html). Its 48 pairs show the live reference and the Prestige implementation on independent timelines. One scrubber sets both clocks. Each pair includes the exact action, the originating page, the award or studio record, the interpretation, interface colours and timings. See the [field notes](../research/optical-gestures.md) for distinctions between the award-winning project and a later example from its maker. Recordings of other sites stay in the original ignored research directory. A fresh checkout still plays the local work and links to the public examples.

### Composition and reading order

* **Home.** Begin with the title at left, light in the right-hand arches, then the four shortcuts across the base. The next photograph moves to the left. Its link list on the right draws the eye back to a call path at left and a lit kitchen on the right. In the next comparison the picture is left, its consequence right. The list, questions and contact each start with a short heading on the left. The glass reappears along the opposite edge. On phones the order is vertical with images beside tasks or kept in their own row.
* **Menu.** Keep the logo, navigation baseline, labels, arrow shape and dark ground in place. [Two bars](optical/motion.html#menu) meet in 160 ms, then rotate 45° in opposite directions over 275 ms after a 100 ms delay. The pill changes to ivory over 185 ms. The text and surface change together, crossing the midtones at 30% (55.5 ms). Both reverse from the same point on an interrupted click. The curved edge opens in 500 ms. The photos begin at 92, 152, 212 and 272 ms. Each becomes paintable when its curved edge starts to open. The names start at 115 ms with 44 ms between rows. Tab brings all four photos and labels up immediately. See the [matched frame study](optical/review.md#matching-the-frames). [Rounding only the outside corners](optical/revisions/04-menu.webp) makes the four pictures one choice group. [A glass arc](optical/motion.html#edge) enters below the links. [Close](optical/motion.html#close) starts at the bottom, removes interaction immediately and finishes at 400 ms. A second press can reverse the transition. [Phones](optical/motion.html#phone) keep the same button, two ordered link groups and no duplicate photo links.
* **Service arrival.** Ordinary links keep the previous document until the destination is ready. Only the four division titles get a [short downward wave](optical/motion.html#title) on an internal visit, opposite in direction to the upward roll of the selected link. Their glyphs fall by 31% of a line in 465 ms. If the typeface is late or the page has already painted, use the static title. Back, reload and deep links skip this. The browser retains the original line breaks and accessible heading.
* **Reading.** A new section title clears from the side nearest the previous focal point. Paragraphs stay together. The visitor supplies the clock for the three-step leak, the station story, the [intercom](optical/motion.html#turn) and the [company shield](optical/motion.html#emblem). For the latter two, a short local video acts as an indexed sequence of views. A seek replaces another only when the browser is ready. The object never spins by itself.

* **Telephone answering.** On a touch screen the [21-line signal](optical/motion.html#voice) draws in 920 ms. Choosing a call sends a light along the wave over 1,180 ms. The operator and destination respond at 450 and 957 ms. Desktop visitors also see the transfer on arrival. Each choice brings up its own written example and destination immediately.

### Preference and input

The [command](optical/motion.html#motion) by Explore services and in every footer reads “Motion on” or “Motion off”. Its icon and accessible name specify what the next press does. The copy matches the [W3C changing-name button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/). Below the small-screen threshold the opening uses the icon alone and retains the full accessible name.

The operating system supplies the default. One deliberate override, `prestige:motion`, lasts in session storage for this tab. A later system change removes the override. With unavailable storage the control still changes the current document. Re-enabling motion at the opening replays the light on capable devices. Turning it off cancels the sequences, removes smooth scrolling and applies the final state. The property clip remains available by pressing Play. With no script, navigation, service explanations, telephone links and native disclosures stay available.

Keyboard entry clears a mask before a link can receive a hidden focus outline. The [letter roll](optical/motion.html#action) keeps one accessible name and the original target. Primary actions, the two main desktop text links and featured service names use this movement. Shortcuts, account help, phone numbers, secondary links, filters, directories and the footer keep their lettering still. Wrapped, complex-script or unavailable type skips it. The separate [arrow](optical/motion.html#arrow) returns through its slot at 41% of a 435 ms cycle. The [logo](optical/motion.html#brand) catches a second exposure for 665 ms and a wider ring travels behind the name for 875 ms. The [footer](optical/motion.html#signature) cuts between five glass views within the letters, then stops. Its [return button](optical/motion.html#backtop) lifts two strokes by 10 and 5 px before the browser handles the link.

## Opening study

![The physical camera move above the first two-light experiment at five samples per second](optical/studies/entrance-options.webp)

Rendered [45 frames](../experiments/optical/render.py) at 1152 square in Cycles at 30 fps. The lens moves relative to the model and an off-camera strip passes overhead. H.264 at CRF 18 and 21 produced 1,135,815 and 735,481 bytes. At 864 px with light denoising, H.264 CRF 22 was 407,331 bytes, AV1 CRF 31 was 280,906 and VP9 CRF 30 was 568,611. There is no audio.

Compare browser recordings at 1360 × 810 and 390 × 844. The film has convincing changes of perspective. Compression breaks the thin red edges in the H.264 crop. The smaller AV1 test had a wait and three dropped frames on desktop. Playback also has to transfer cleanly to a different resolution still. The simpler treatment uses one responsive photograph of the sculpture and two matching renders. Of eight further reflection positions, choose the one at +.55. It follows the long curve on the right. The earlier bright squares were distracting on the front face. Screen blending costs 25,054 and 32,584 bytes of extra WebP. A separate alpha-channel experiment cost 175,022 bytes and did not remove the first cold browser frame gaps. Keep the screen blend.

![Phone exposure and the first frames of the menu](optical/studies/entrance-phone.webp)

## How the exposure works

1. [Opening](../src/components/home/Opening.astro) places the responsive AVIF and WebP image in the document with high priority. While it decodes, only the artwork can start dark. The separate filament can arrive first. The exposure starts after image decode and a paint check. If the browser reports timing support but supplies no paint entries, the check expires after three frames. A compositing hint applies only while the plate is waiting. There is no percentage, timed hold, splash view, scroll lock or compulsory playback.
2. The camera settles through 2° and 7.1% of scale. The filament recedes by 65% of the move. One reflection rises and recedes. The heading and supporting line travel 0.34 rem horizontally, 44 ms apart, at full opacity. The wordmark stays put while the shield settles from 93% scale. The landing image remains a single still after the exposure.
3. The per-tab session flag `prestige:light` is one bit of presentation state. No account or worksheet values enter it. The complete exposure skips fragments, document restores, hidden tabs, returns in the same tab, reduced motion, unavailable session storage, data saving, reported 2G or 3G, and reported memory or core counts of two or less. A failed script leaves the lit plate. If the selected source fails to decode, the reading order and links are unchanged.
4. [Pointer, press and scroll](../src/scripts/glass.ts) load the [specular renderer](../src/scripts/relight.ts) only on interaction. The first contact checks for WebGL 2 before requesting a vector map. A local 84 × 84 wave simulation perturbs the surface normals. A narrow highlight separates and settles, with the red reflection just behind. The render stops by 1.42 s after the last input. A tap, pointer movement and keyboard entry on the four shortcuts reach different points on the sculpture. A registered 980 ms light sweep covers devices without the shader. If the context drops during a visit, the next stroke uses the same sweep.
5. Native scroll moves the piece by up to 68 px, fading it towards the next section. The effect reverses with the reader. Leaving the viewport cancels work and releases the renderer. Hidden documents and motion changes cancel it too.

## Timing reference

[Tokens](../src/styles/site.css), [shared movements](../src/styles/motion.css), [landing](../src/styles/home.css) and [division examples](../src/styles/divisions.css). The short settling curve is cubic-bezier(.2,.68,.22,1), the longer exposure uses (.28,.02,.16,1), and the dolly uses (.18,.58,.24,1). The reference [recordings and measurements](../research/optical-interactions.md) informed the hierarchy. Avoid a continuous ambient loop.

| Token | Time | Intended use |
|---|---:|---|
| press | 95 ms | Small scale change at the original hit target |
| feedback | 120 ms | Immediate colour and stable header |
| quick | 185 ms | Hover, border and text decoration |
| change | 320 ms | Call sheet, suggested searches and disclosures |
| navigation | 275 ms | Small state changes and search suggestions |
| exit | 145 ms | Dismissal |
| Page change | 0 ms added | Native navigation. A supported city link can share the new page’s illustration for 610 ms. |
| text | 480 ms | Small entrance details and pointer easing |
| reveal | 680 ms | Grouped heading and picture changes |
| section | 730 ms | Key light and view-relative photography |
| cinema | 1,340 ms | Single first exposure |
| stagger | 44 ms | Two lines of copy and menu rows |

## States and recovery

| Surface | Normal operation | Interruption, keyboard and fallback |
|---|---|---|
| Link, pill and phone number | Label and arrow or underline identify the action. Hover changes the rule or colour and shifts directional arrows 2–3 px. A primary press scales to .978. Touch selects in one tap. | Focus has a 3 px outline. A selection also has a word, check, shape or line. Disabled controls use the disabled property. Standard links retain copy, modifier-click, middle-click and Back. |
| Header and menu | Sticky with a boundary rule after 8 px. On short views the header scrolls away. A current location is underlined. The menu reveals an opaque surface under the header. On a slow navigation the open menu remains readable until the destination takes its place. | Tab proceeds in source order, including the skip link. Native details works without scripts. With scripts, Escape returns focus, outside press and focus departure close, links and history clear stale menus. No opening delay on focusable content. |
| Call | A native dialog names the four service teams. Regional pages put the known local phone or provider profile first and remove any duplicate. The close control takes focus. The [inner panel](optical/review.md#eleventh-inspection--first-tap-on-call) carries the navy gradient and highlight. From 49 rem up the panel casts a shadow. On smaller screens a darker backdrop separates it from the page. | Escape, backdrop, close and Back dismiss. Forward reopens. The opener regains focus. The dialog entry stores its button index and scroll offset for the return from Support. Automatic scroll restoration resumes after the same-document traversal, so a stale fragment cannot take the reader back to the top of the service list. The underlying contact link remains a regular link when scripts or dialog support are absent. |
| Service choices | Wide layout shows a single illustration. Selection keeps the previous photograph underneath until the new one has decoded. The latest request wins. Phone layout gives each homepage link its own photograph. | Keyboard focus or actual pointer movement can select. Switching rapidly or a failed image leaves a working link. |
| Settings, call and shift examples | Native radios change a whole example and photograph. Small previews made from each exact crop fill the space from selection until the browser paints the new photograph. A routine message reaches an operator. The urgent example extends the route to the on-call team. A disclosure shows a different check-in result. | The explanation carries the outcome in words. Arrow keys select radios. The controls have focus rings, immediate selected states, static alternatives and source-order fallbacks. |
| Questions and forms | The chevron turns through 180° and a red rule marks the open row. Supporting engines interpolate content height. Search results filter immediately, including an empty state and reset. The worksheet validates locally. | Opening does not delay focus. Rapid input and invalid fields preserve typed content. An inline error explains what to fix. Preview and Clear keep all data in this document. There is no sending state. |
| Monitoring | Three ordinary anchor links and native scroll control the alarm illustration, operator image and response plan. Named steps can be revisited. The map renders only while needed near the section. | Static poster and all three articles survive failed data, reduced motion and canvas loss. A pinned phone picture leaves at least 212 px for reading. Tab brings each link below both sticky elements. The previous photo stays behind the incoming photo for its 650 ms reveal. Only returning to Alarm uncovers the map. |
| Guides, sections and footer | The active chapter follows reading position. The 4.33 s example property video in the remote monitoring guide is silent and plays once in view. Selected full photographs gently settle under a viewport timeline. The closing glass and footer shield pick up light. | Property poster survives a blocked movie, data saving and reduced motion. Hidden documents and offscreen footage pause. Text never depends on scroll progress. |
| Route and anchor | The header stays in a consistent place across page changes. A direct cut keeps both documents legible. Explore services uses native smooth scrolling. | Reduced motion removes transitions and leaves the full sequence available through ordinary anchors. Content offsets account for the sticky header. A WebKit fragment replay is reconciled only if it overrides the restored position. |

## Eight guides and three ways to find a team

| Where to try it | Gesture and response | Static or interrupted state |
|---|---|---|
| [Alarm systems](optical/motion.html#wall) | Switch on the side door. The 300 ms handle precedes a 724 ms rotation about the hinge. | Native checkbox and fully drawn open or closed wall |
| [Cameras](optical/motion.html#exposure) | Drag across one entrance. Direct movement is immediate. A button reaches its chosen view in 680 ms. | Arrow keys, two buttons, and a single good exposure if the other fails |
| [Access control](optical/motion.html#passes) | Choose a tenant, staff member or contractor. The badge fan rotates over 900 ms and the corresponding hours replace the previous rule. | A fixed selector keeps focus. The schedule is readable without artwork. |
| [Alarm monitoring](optical/motion.html#roster) | Change the signal. The same key and wrench swap places between first and backup contacts in 645 ms. | The written order changes immediately and remains available without animation. |
| [Remote video](optical/motion.html#film) | Play, pause and replay the example property. The control stays in reach while the video plays automatically. | A still with an unavailable caption on failure. Hidden pages pause. |
| [Fire and flood](optical/motion.html#water) | Press or enter the pool. Tab to the number. One drop travels through the red reflection for 1.77 s. | Still on low bandwidth, loading failure, loss of visibility and motion off |
| [Answering](optical/motion.html#speech) | Switch a booking to a repair call. A reply emerges from the opposite side over 995 ms. | The two written messages change as one unit. Typing dots are decorative. |
| [Industrial monitoring](optical/motion.html#turn) | Follow the elevator phone through 47 angles as the first article comes into view. | Poster on constrained connections. If seeking fails the page does not keep retrying. |
| [Support](optical/motion.html#support) | Click the search or press Down. Suggested filters open over 320 ms with 34 ms between choices. | Enter selects, Escape dismisses and Clear restores the full list. Both directories work as lists without JavaScript. |
| [Locations](optical/motion.html#city) | A town changes the engraving on focus or hover. Opening a city carries its street pattern into the new page. | The transition needs both a decoded illustration and browser support. History uses ordinary documents. |
| [Contact](optical/motion.html#places) | A photo answers the active row across the page. [Copy](optical/motion.html#copy) turns the clipboard into a check after a successful write. | On phones photos sit with the numbers. Failed copy leaves the number available to select. No clipboard data is read. |

The [browser suite](../tests/site.spec.ts) includes blocked media, early paint, fresh and repeat visits, no scripts, history, rapid inputs, focus and constrained devices. A clean Chrome run must also check intermediate visual states. The automated contrast scan previously caught translucent menu text over the page. That surface now reveals at full opacity. The [third visual review](optical/review.md) compared a direct cut, a dissolve, a wipe and a change of exposure during navigation.
