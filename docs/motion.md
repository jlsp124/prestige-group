# Light, movement and input

20 December 2026 · Optical direction · Private build

The first movement comes from the object. The rest comes from a visitor's choice. Navigation, telephone numbers, copy and primary actions are available on the first paint. The service descriptions and support routes survive failed media and disabled scripts.

## Opening study

![The physical camera move above the first two-light experiment at five samples per second](optical/studies/entrance-options.webp)

Rendered [45 frames](../experiments/optical/render.py) at 1152 square in Cycles at 30 fps. The lens moves relative to the model and an off-camera strip passes overhead. H.264 at CRF 18 and 21 produced 1,135,815 and 735,481 bytes. At 864 px with light denoising, H.264 CRF 22 was 407,331 bytes, AV1 CRF 31 was 280,906 and VP9 CRF 30 was 568,611. There is no audio.

Compare browser recordings at 1360 × 810 and 390 × 844. The film has convincing changes of perspective. Compression breaks the thin red edges in the H.264 crop. The smaller AV1 test had a wait and three dropped frames on desktop. Playback also has to transfer cleanly to a different resolution still. The simpler treatment uses one responsive photograph of the sculpture and two matching renders. Of eight further reflection positions, choose the one at +.55. It follows the long curve on the right. The earlier bright squares were distracting on the front face. Screen blending costs 25,054 and 32,584 bytes of extra WebP. A separate alpha-channel experiment cost 175,022 bytes and did not remove the first cold browser frame gaps. Keep the screen blend.

![Phone exposure and the first frames of the menu](optical/studies/entrance-phone.webp)

## How the exposure works

1. [Opening](../src/components/home/Opening.astro) places the responsive AVIF and WebP image in the document with high priority. While it decodes, only the artwork can start dark. The separate filament can arrive first. The exposure starts after image decode and a paint check. If the browser reports timing support but supplies no paint entries, the check expires after three frames. A compositing hint applies only while the plate is waiting. There is no percentage, timed hold, splash view, scroll lock or compulsory playback.
2. The camera settles through 2° and 7.1% of scale. The filament recedes by 65% of the move. One reflection rises and recedes. The heading and supporting line travel 0.34 rem horizontally, 44 ms apart, at full opacity. The wordmark stays put while the shield settles from 93% scale. The landing image remains a single still after the exposure.
3. The per-tab session flag `prestige:light` is one bit of presentation state. No account or worksheet values enter it. The complete exposure skips fragments, document restores, hidden tabs, returns in the same tab, reduced motion, unavailable session storage, data saving, reported 2G or 3G, and reported memory or core counts of two or less. A failed script leaves the lit plate. If the selected source fails to decode, the reading order and links are unchanged.
4. [Pointer and scroll](../src/scripts/glass.ts) use a fine pointer only for an up to 7 × 4 px reflection response. The artwork moves by up to 68 px over one viewport of native scroll. It returns on reversal. Changes share one requested frame. There is no idle animation loop. The observer tears down listeners when the object leaves the viewport. Visibility, page history and live changes to motion preference also cancel work. Touch uses the same object above the heading and requires no hover.

## Timing reference

[Tokens](../src/styles/site.css), [shared movements](../src/styles/motion.css), [landing](../src/styles/home.css) and [division examples](../src/styles/divisions.css). The short settling curve is cubic-bezier(.2,.68,.22,1), the longer exposure uses (.28,.02,.16,1), and the dolly uses (.18,.58,.24,1). The reference [recordings and measurements](../research/optical-interactions.md) informed the hierarchy. Avoid a continuous ambient loop.

| Token | Time | Intended use |
|---|---:|---|
| press | 95 ms | Small scale change at the original hit target |
| feedback | 120 ms | Immediate colour and stable header |
| quick | 185 ms | Hover, border and text decoration |
| change | 320 ms | Choice of image, arrow, disclosure or example |
| navigation | 275 ms | Menu and call sheet arrival |
| exit | 145 ms | Dismissal |
| Page change | 0 ms added | Native navigation. The incoming document replaces the old one in a single cut. |
| text | 480 ms | Small entrance details and pointer easing |
| reveal | 680 ms | Grouped heading and picture changes |
| section | 730 ms | Key light and view-relative photography |
| cinema | 1,340 ms | Single first exposure |
| stagger | 44 ms | Two lines of copy, half-interval for menu rows |

## States and recovery

| Surface | Normal operation | Interruption, keyboard and fallback |
|---|---|---|
| Link, pill and phone number | Label and arrow or underline identify the action. Hover changes the rule or colour and shifts directional arrows 2–3 px. A primary press scales to .978. Touch selects in one tap. | Focus has a 3 px outline. A selection also has a word, check, shape or line. Disabled controls use the disabled property. Standard links retain copy, modifier-click, middle-click and Back. |
| Header and menu | Sticky with a boundary rule after 8 px. On short views the header scrolls away. A current location is underlined. The menu reveals an opaque surface under the header. On a slow navigation the open menu remains readable until the destination takes its place. | Tab proceeds in source order, including the skip link. Native details works without scripts. With scripts, Escape returns focus, outside press and focus departure close, links and history clear stale menus. No opening delay on focusable content. |
| Call | A native dialog names the four service teams. Regional pages put the known local phone or provider profile first and remove any duplicate. The close control takes focus. | Escape, backdrop, close and Back dismiss. Forward reopens. The opener regains focus. The dialog entry stores its button index and scroll offset for the return from Support. Automatic scroll restoration resumes after the same-document traversal, so a stale fragment cannot take the reader back to the top of the service list. The underlying contact link remains a regular link when scripts or dialog support are absent. |
| Service choices | Wide layout shows a single illustration. Selection keeps the previous photograph underneath until the new one has decoded. The latest request wins. Phone layout gives each homepage link its own photograph. | Keyboard focus or actual pointer movement can select. Switching rapidly or a failed image leaves a working link. |
| Settings, call and shift examples | Native radios change a whole example and photograph. Small previews made from each exact crop fill the space from selection until the browser paints the new photograph. A routine message reaches an operator. The urgent example extends the route to the on-call team. A disclosure shows a different check-in result. | The explanation carries the outcome in words. Arrow keys select radios. The controls have focus rings, immediate selected states, static alternatives and source-order fallbacks. |
| Questions and forms | The plus folds to a minus. Supporting engines interpolate content height. Search results filter immediately, including an empty state and reset. The worksheet validates locally. | Opening does not delay focus. Rapid input and invalid fields preserve typed content. An inline error explains what to fix. Preview and Clear keep all data in this document. There is no sending state. |
| Monitoring | Three ordinary anchor links and native scroll control the alarm illustration, operator image and response plan. Named steps can be revisited. The map renders only while needed near the section. | Static poster and all three articles survive failed data, reduced motion and canvas loss. A pinned phone picture leaves at least 212 px for reading. Tab brings each link below both sticky elements. The previous photo stays behind the incoming photo for its 650 ms reveal. Only returning to Alarm uncovers the map. |
| Guides, sections and footer | The active chapter follows reading position. The four-second home video is silent and plays once in view. Selected full photographs gently settle under a viewport timeline. The closing glass and footer shield pick up light. | Property poster survives a blocked movie, data saving and reduced motion. Hidden documents and offscreen footage pause. Text never depends on scroll progress. |
| Route and anchor | The header stays in a consistent place across page changes. A direct cut keeps both documents legible. Explore services uses native smooth scrolling. | Reduced motion removes transitions and leaves the full sequence available through ordinary anchors. Content offsets account for the sticky header. A WebKit fragment replay is reconciled only if it overrides the restored position. |

The [browser suite](../tests/site.spec.ts) includes blocked media, early paint, fresh and repeat visits, no scripts, history, rapid inputs, focus and constrained devices. A clean Chrome run must also check intermediate visual states. The automated contrast scan previously caught translucent menu text over the page. That surface now reveals at full opacity. The [third visual review](optical/review.md) compared a direct cut, a dissolve, a wipe and a change of exposure during navigation.
