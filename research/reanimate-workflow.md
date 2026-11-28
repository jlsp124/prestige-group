# Reanimate and reference motion evidence

## Local workflow

The verified tool is Niaz Morshed’s MIT Reanimate skill at pinned commit `3f7a55a2986a84ca2173e86ee9127eefe31d046d`. Upstream documents a loop of recording reference motion, writing a property-level spec, rebuilding in the local stack, and comparing an identically captured second clip. The upstream site lists macOS and Linux with Bun. On this Windows machine, I ran the audited frame extraction and sheet scripts through Node 24.11.1 with the existing FFmpeg, Chrome and Playwright. The local adaptation changes the FFmpeg path resolver, the Playwright module resolution and the Chrome launcher. The frame extraction and sheet code is upstream. No installer or dependency changes were needed. [Pinned upstream skill and source](https://github.com/NiazMorshed2007/reanimate/tree/3f7a55a2986a84ca2173e86ee9127eefe31d046d/skills/reanimate) · [Author’s documented workflow and platform support](https://reanimate.niazmorshed.dev/#how-it-works)

The scope is motion-faithful study and original interpretation. The deliverable records visual state order, relative cadence, available control and what we adapted with Prestige’s content and layouts. Reference sites’ footage stays in ignored local capture folders, and no source, footage or assets from them are part of Prestige. Upstream also identifies screen recordings as the input for YouTube, Loom and logged-in sites. Public video notes in this project use ordinary playback and official captions where available. [Upstream scope and limits](https://reanimate.niazmorshed.dev/)

For a local clip, run the [Windows study wrapper](../experiments/reanimate/study-clip.ps1) from the project directory. It checks the SHA-256 of each pinned upstream script, applies the three path adaptations inside an ignored study folder and calls the actual Reanimate extraction and filmstrip scripts. `-Name` reserves a new output folder and protects earlier studies. Choose `-Fps` to match the source and read filmstrip timestamps from the `-Start` offset.

```powershell
& './experiments/reanimate/study-clip.ps1' -Clip 'references/captures/winners/dropbox-desktop.webm' -Name 'dropbox-detail-two' -Start 17.3 -End 20.3 -Fps 25
```

### United Carriers · desktop opening through operations

Reanimate converted all 131 frames of the 5.24-second, 1008 × 630 desktop reference clip at its source rate of 25 fps, with 800px-wide extracts. I inspected all six numbered filmstrips under `references/captures/reanimate/united-scroll/sheets/`. The source was a 1440 × 900 live browser study, encoded smaller for review. It advances through deliberate scroll positions at 1×, 1.65×, 2.3×, 3×, and 3.6× viewport height. Those input steps define the beat boundaries. They do not establish a natural scroll velocity or a CSS easing curve. The earlier research verifies an Awwwards Site of the Day for this reference separately from the annual winners. [Live site](https://unitedcarriers.com/) · [Official Awwwards listing](https://www.awwwards.com/sites/united-carriers) · [Local reference setup](editorial-references.md)

| Clip time and frame, 0-based | What changes | Transfer to Prestige |
| --- | --- | --- |
| 0.00–0.36 s, #0–9 | Fully legible hero text, CTA and alignment sit against the globe. | Seat the first meaningful content and action before any movement. |
| 0.40–0.72 s, #10–18 | The next field rises into view, overlaps the image, and progressively overtakes the old copy. | Treat a transition as a handoff at one edge. Keep any shared CTA outside the moving boundary. |
| 0.72–1.52 s, #18–38 | The old headline is gone by ~0.72 s. The mostly white next ground comes into view at #33. | Preserve legibility and skip the reference’s empty interval. On an explicit action, update the new label immediately and carry the visual across beneath it. |
| 1.56–2.60 s, #39–65 | Copy and a small picture return first. The large editorial statement fills in afterwards, while the same left rail holds through the next scroll input. | Keep one focal alignment across state changes and let the subject take focus before a supporting detail. The badge, blue field, copy and reveal treatment are signature elements of the reference. |
| 2.64–3.72 s, #66–93 | Proof figures take focus. An equipment silhouette enters from the low edge at #77. | Hand attention from the explanation to visible work. Prestige’s service story can use equipment and operator photos with verified language. |
| 3.76–5.20 s, #94–130 | Equipment and containers become the primary full scene. It retains a long ready-to-read hold in this capture. | Give the final state a stable resting composition and avoid keeping content in perpetual motion. |

### Dropbox Brand · annual winner, desktop grid handoff

Daybreak Studio’s Dropbox Brand won CSS Design Awards Website of the Year 2025. Reanimate produced 74 source-cadence frames across the requested 17.30–20.30 s window of the 1280 × 800 capture. I viewed all four filmstrips in `references/captures/reanimate/dropbox-scroll/sheets/`. The capture logs a 752 px scroll and the subsequent return toward the header. A consent overlay stayed over the lower left. Its position and persistence are separate from the reference motion. [Dropbox Brand live site](https://brand.dropbox.com/) · [Official annual award](https://www.cssdesignawards.com/blog/2025-website-of-the-year-winners/430/)

| Video time and sample | Read of the motion |
| --- | --- |
| 17.30 s, #0 | A central panel carries copy, while neighbouring fields are partly visible at the edge. Its internal content sits on a shared spatial lattice. |
| 17.54–17.86 s, #6–14 | The central panel shrinks about its middle. Copy fades in place before the surrounding panels become the focal content. |
| 18.14–19.22 s, #21–48 | A smaller panel and surrounding fields hold in a readable staging position. The surrounding shapes do most of the explanatory work. |
| 19.26–20.22 s, #49–73 | The surrounding fields briefly move farther into view. The centre grows and recovers its copy as the operation reverses. |

Colour-threshold measurements on the 800px-wide frame extracts locate the dominant blue field’s left and right edges at x=244–555 (312px wide) in #0, x=284–515 (232px) in #21–48, x=304–495 (192px) in #49, and x=244–555 in #57. The midpoint is x=399.5 in each cited sample. The local `geometry-track.json` records the row measurements.

The transferable detail is a stable axis through a change of visual subject. Prestige’s proposed response transition uses one fixed photograph crop and a travelling edge plus an unchanged control rail. The Dropbox reference moves the panel boundaries and neighbours. Prestige’s image edge travels inside a fixed aperture. User input drives the reference scroll sample, so its time labels describe the capture and do not define an intrinsic animation duration or easing for the production effect.

### Lando Norris · Awwwards annual winner, desktop route handoff

I ran the Windows Reanimate wrapper on the local desktop capture of the visible route to On Track. It produced 67 source-rate frames across 79.50–82.20 s. I read all three sheets at `references/captures/reanimate/lando-route/sheets/`. The first eight frames show an accent-colour field and a moving mark. The mark is clear by #8. At #62 (81.98 s) the On Track hero enters and carries some of the transition accent forward. By #64–66 the details and headline resolve. Software GPU load affected the desktop capture, so the authored delay remains unmeasured. The transferable approach is a brief shared accent across a route change, followed by an immediately readable hierarchy. The full-screen loader and signature mark stay with the reference. [Lando Norris live site](https://landonorris.com/) · [Awwwards annual award announcement](https://www.linkedin.com/posts/awwwards_not-just-one-but-two-congratulations-to-activity-7434631417231282176-yTeC)

### Prestige response chapter · local recut versus the recorded reference principle

I recorded a real mouse click and a touch-emulated tap on Verify after approaching the response controls in Chrome. The 1280 × 800 desktop and 390 × 844 phone captures are under the ignored `references/captures/reanimate/prestige-response/` with the browser’s `requestAnimationFrame` samples in `track.json`. I viewed all 68 desktop frames in `desktop/full-sheets/` and all 45 frames of the targeted phone window in `phone/sheets/`, both at 25 fps. The page heading appears briefly before the recording scrolls to the rail. The comparison uses the aperture, the selected state, the old image’s persistence and the rail. The controls are a three-step selection with links outside the moving image.

| State or measured property | Desktop | Phone |
| --- | --- | --- |
| Stage x, y and size in CSS pixels | 59.52, 153.06, 1160.95 × 473.84 | 20, 148.33, 350 × 259.25 |
| Maximum change in stage x, y, width and height across samples | 0 px on all four | 0 px on all four |
| First sampled selected state with animation and two photos | 53.6 ms after click | 31.3 ms after tap |
| Travelling edge about 160 ms into the animation | 888.3 px, 76.51% of the aperture | 267.7 px, 76.49% of the aperture |
| Travelling edge about 320 ms into the animation | 1116.2 px, 96.14% | 336.5 px, 96.15% |
| First sampled settled state with one photo and hidden seam | 693.9 ms after click | 684.9 ms after tap |

Each sample measures the browser’s actual clip and seam geometry. The selection, heading and link switch as soon as the selected photo decodes. The outgoing photo remains under the moving edge until the new photo fills the aperture. The desktop sheet shows the label changing in #27 at 1.08 s, the left-to-right image change across #28–40, and a stable resting state from about #41. The phone sheet shows the label change at #22 in the trimmed extract, and the sweep at #24–37. It also catches the browser’s blue tap highlight before the selected underline settles. The declared 640 ms duration and `cubic-bezier(.22,1,.36,1)` curve are authored for Prestige. The browser timings include input, photo readiness and display sampling. This pass covers one normal-motion forward change per viewport.

The comparison criterion is an unbroken spatial anchor through a content change. In the annual winner the field unfolds around a visually stable centre. On Prestige the stage holds exact coordinates while its image edge moves. The trigger, layout, subject and timing choices remain specific to each work, so a whole-frame pixel score would answer the wrong design question. [Prestige response source](../src/components/ResponseSequence.astro)
## Final response sequence and menu

The last passes compared longer wipes against an authored 280ms wipe in the same aperture. The earlier 640ms pass and the 420ms revision brought the new image almost completely in while a thin strip of the old image remained. The current sequence retains both valid frames until the seam clears. A new request can retire an older request during decoding, and a failed image keeps the prior photograph and exposes its error.

The final 25 fps screen recordings were extracted with Reanimate and inspected as numbered image sheets. The desktop crop has 61 frames and the phone crop has 79. In the desktop crop, Install begins the Verify handoff at frame 10, the result is stable by frame 17, and Respond starts at frame 27. On phone the default Respond photograph is visible before selection, Install enters from the opposite side around frames 23–29, and the Verify and Respond controls preserve the same page position through their changes. The same component's reduced-motion probe switched to one complete image while retaining focus. The full local evidence is in `references/captures/reanimate/prestige-r04-desktop/` and `prestige-r04-phone/`.

A separate phone capture shows the menu's solid reading plane at the same trigger position, then its immediate close during the service-navigation path. The quote and support actions are visible in the ordinary header throughout that recording. The procedure and restrained motion differ from an entry mask that covers a route. See `references/captures/reanimate/prestige-r04-phone-menu-full/`. The look and measured effect are original Prestige work. [Annual winner comparison evidence](award-winner-motion.md)

The broader action walkthroughs cover services, one detail, the response controls, industries, companies, the city finder, the directory and a market, existing-customer support, quote validation and local review, and HTTP 404 recovery. The isolated page-to-page trial identified a transient quote-action hit-test failure during the native transition, so the production URLs use an immediate cut. [Desktop walkthrough](../cook/recordings/delivery/surfaces/desktop.webm) · [Phone walkthrough](../cook/recordings/delivery/surfaces/phone.webm) · [Route transition evidence](route-motion-experiment.md)

## Delivery phone comparison

The first paired frame study showed the captured Verify caption and destination changing at phone frame #16 when the new image held most of the aperture. Respond repeated the behavior at frame #38. It also exposed a shift in the next section's heading when the explanation used a shorter caption. The delivered layout stacks the three captions in a common grid area and reserves the tallest one. Its inactive captions and actions are visually hidden and unavailable to keyboard and assistive technology.

The new paired recordings keep the opening and three selectable chapters in view. Reanimate produced 67 normal-motion and 47 reduced-motion frames at 25 fps. At a 390px viewport the next section's location held at 2,182.23 CSS pixels throughout all selected chapters, with and without motion. The touch sequence settled in 304–332ms after the recorded input, including local photo decode and the 280ms transition. The reduced-motion keyboard sequence settled in 18–36ms and shows successful focus. The separate browser test asserts stable geometry and one reachable contextual link. [Normal-motion proof](../cook/recordings/delivery/response-final/motion.webm) · [Reduced-motion proof](../cook/recordings/delivery/response-final/reduced.webm) · [Browser verification](../tests/evidence.md)

The added 2020 and 2022 annual-winner captures use the same Reanimate wrapper. The KPR and Pioneer clips contributed 84 and 89 inspected frames at 25 fps. The case notes retain their separate input and loading context. [Earlier even-year references](award-winner-motion.md#earlier-even-year-winners)
