# Prestige motion ledger

The viewport recordings, step data and frame sheets are local review evidence. The running site uses CSS, the Web Animations API and native disclosures. No runtime shader, WebGL, scroll library, external service or loader is required.

| Surface | Trigger and movement | Timing and settled behavior | Evidence |
| --- | --- | --- | --- |
| Homepage opening | A horizontal clip moves off the right photograph while its image scales from 1.055 to 1 about the fixed right edge. The paper cut, title, location fact and all actions stand from first paint. | Mask 740ms and settle 860ms, both using `cubic-bezier(.19,1,.22,1)`. The final state fills the designed photo area. Reduced motion starts at the final crop. | Rendered desktop and phone comparison. ATMOS provides evidence of persistent type with a moving image plane. [Annual reference detail](../research/award-winner-motion.md) |
| Header and small controls | Standard pointer and focus feedback on named links and buttons. Photo and navigation never trap focus. | Typically 150ms. Hover is an enhancement. The app omits the kit's wording entrance because it produced a transient H1 contrast failure in Windows WebKit. | Chrome and WebKit early-paint opacity tests. [Browser verification](../tests/evidence.md) |
| Mobile menu | Native disclosure reveals full route labels. A red rule extends along the lower edge. Escape, focus exit and outside press close it. | Rule 220ms on supported motion preference. The active routes appear immediately. Inputs, tab order and no-script operation retain the native disclosure. | Menu recordings, hit test and touch tests. ATMOS's observed heading and menu handoff informed the stable reading plane. |
| Service index | Hover draws the active row's rule from left and shifts the arrow. Keyboard focus shows an explicit ring and accent. | Rule 300ms and arrow 180ms. Each row has one route and zero photo controls. | Native link and no-script tests. [Studio Freight precedent](../research/design-intelligence-application.md) |
| Response frame entering view | A symmetrical mask opens from 12% inset on each side about the image centre. The box stays in document flow. | Entry range 5% to 70% of the frame's viewport entry where scroll timelines are supported. The still state is complete with reduced motion or unsupported CSS. | Dropbox's centred axis was measured across actual annual-winner frames. [Reanimate frame study](../research/reanimate-workflow.md) |
| Response chapter change | Respond shows the operator first. Install, Verify or Respond requests a local photo and shows a pending state. The decoded photo and a thin seam travel in the requested direction inside the fixed frame. The pressed state, caption, link and announcement change when the incoming image has visibly taken over. The tallest caption reserves enough space to keep the following section still. | 280ms `cubic-bezier(.22,1,.36,1)` after trials at 640ms and 420ms. The selected state changes on a frame at or after the first 60ms of the wipe once the photo covers most of the stage. Failed decode keeps the current frame. Reduced motion switches to the full decoded chapter. | Reanimate found the stable midpoint in the Dropbox clip. A follow-up probe tested photo coverage at the caption change, slow decoding, quick reversal and synchronous reduced-motion feedback. [Frame and timing evidence](../research/reanimate-workflow.md) |
| Industries, company links and customer exits | A short directional response indicates which link the pointer is on. Photos appear as real stills. | 150ms link feedback plus immediate focus. The customer exits use different surfaces so the meaning also reads on paper. | Actual desktop and phone stills, task tests. [Design provenance](../research/implementation-provenance.md) |
| Province finder and FAQ | Native disclosure moves its chevron and shows the text or links. | 170ms summary cue in the market finder. Focus and underlying text are immediate. The same content is available without script. | No-script city default and subsequent province selection. |
| Support, quote and 404 | Links and form controls answer the input. Validation focuses the relevant field. The no-send result announces the changed status. | Labels and feedback appear immediately. No transition keeps someone from contacting their provider or returning to the site. | Keyboard, touch, contrast and form isolation tests. |

## Reproduce the captures

Run the preview and use these local commands:

```powershell
node scripts/capture-motion.mjs http://127.0.0.1:4321/ cook/stills/motion
node scripts/record-surfaces.mjs http://127.0.0.1:4321/ cook/recordings/surfaces
```

The first command observes viewport entry and samples actual browser animations at fixed points. The second records the real interaction sequence on desktop and phone, including the no-send quote demonstration. The [pinned Reanimate wrapper](../experiments/reanimate/study-clip.ps1) extracts matching-cadence sheets from local screen recordings. The [Blender test](../experiments/blender/README.md) compares an offline camera render with the photograph chosen for the hero.
