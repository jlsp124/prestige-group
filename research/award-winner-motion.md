# Annual winners and motion observations

This log records live-site behavior for the next Prestige composition pass. The browser recordings stay in the ignored `references/captures/winners/` directory. The figures and original interactions in those recordings are third-party reference material.

## Verified annual references

| Site and annual result | Primary credit and evidence |
| --- | --- |
| Lando Norris, Awwwards 2025 Site of the Year and Users’ Choice | OFF+BRAND built the official driver's site. [Live site](https://landonorris.com/) · [Awards announcement](https://www.linkedin.com/posts/awwwards_not-just-one-but-two-congratulations-to-activity-7434631417231282176-yTeC) · [Studio case study](https://www.itsoffbrand.com/our-work/lando-norris) |
| Igloo Inc, Awwwards 2024 Site of the Year and Developer Site of the Year | The organizer names abeto and Bureaux. Abeto’s case study explains how the team tested the user journey through previsualizations, and gave related projects different silhouettes after a repeated container looked too similar in scroll tests. [Live site](https://www.igloo.inc/) · [Awards announcement](https://www.linkedin.com/posts/awwwards_we-are-thrilled-to-announce-that-the-winners-activity-7307431367728861187-ED07) · [Abeto case study published by Awwwards](https://www.awwwards.com/igloo-inc-case-study.html) |
| Lusion v3, CSS Design Awards 2023 Website of the Year | The studio's awards history additionally lists an Awwwards Site of the Year award. CSSDA explicitly names Lusion v3 as its 2023 winner. [Live site](https://lusion.co/) · [CSSDA winner](https://www.cssdesignawards.com/woty/lusion-v3/44311/) · [Studio awards history](https://lusion.co/about/) |
| Dropbox Brand, CSS Design Awards 2025 Website of the Year and Best UX Site | Daybreak Studio’s entry scored 9.03 in the annual winner announcement. The corporate reference is especially useful for studying how a simple base grid can support distinct visual beats. [Live site](https://brand.dropbox.com/) · [CSSDA awards announcement](https://www.cssdesignawards.com/blog/2025-website-of-the-year-winners/430/) |
| KPR, Awwwards 2022 Site of the Year | Resn built the illustrated story site. [Live site](https://kprverse.com/) · [Awwwards winner announcement](https://www.linkedin.com/posts/awwwards_site-of-the-year-2022%E3%80%A1kpr-by-resn-kprverse-activity-7037405561855913984-i8aN) |
| Pioneer Corn Revolutionized, Awwwards 2020 Site of the Year | Resn and Bader Rutter made the real-time 3D product-science story. [Live site](https://cornrevolution.resn.global/) · [Awwwards listing](https://www.awwwards.com/sites/pioneer-corn-revolutionized) · [Creator's account](https://baderrutter.com/news/signaling-a-new-era-corn-seed-in-3d) · [Resn confirmation of award year](https://www.linkedin.com/posts/resnglobal_day-15-of-our-20th-anniversary-countdown-activity-7254653854087012352-JAYM) |

## Capture method

Live Chrome with a clean context per site and per surface. Desktop viewport 1280 × 800 and touch phone viewport 390 × 844. Browser video, viewport stills, and a timestamp log record entry, control attempts, two scroll positions, and route attempts where the site offers a route. Desktop wheel and emulated touch gestures exercised separate input paths. Browser video cadence and tracker clocks can diverge slightly. Times describe our recorded observations and should be refined against the frame sequence before treating any number as an interaction duration. A scroll-driven scene has no single elapsed duration or easing curve independent of the input gesture.

## Dropbox Brand — a recurrent grid with changing geometry

In the desktop recording, at the top of the page one dominant square holds the introduction. At scroll Y 584, the central area has become a smaller intense-blue square and the orange and cyan edges develop. At scroll Y 1,336, asymmetrical brand fields overlap the visible viewport around a clear central point. The underlying grid survives all three compositions and gives the editorial scenes a shared coordinate system. In this context the consent window appeared after the first dismissal attempt, stayed on screen, and intercepted the menu. The successful observations are the spatial progression and the underlying homepage scroll. [Live site](https://brand.dropbox.com/)

| Desktop clip time (approximate) | Observed beat |
| --- | --- |
| 7.9 s | Introductory square, large type, just one clear visual focus |
| 15.2–16.8 s | Input sequence to Y 584 and change to the centered brand panel |
| 17.8–19.1 s | Second input sequence to Y 1,336 and opening of uneven, adjacent brand fields |
| 20.3 s | Settled brand fields on the persistent grid |

An original Prestige application would establish a single datum with a vertical edge or restrained rule, then carry it across at most two connected editorial beats. Give the service finder a different content geometry from the three-step response chapter and the geographic handoff. Keep its four destination links still and move the shape or mask that establishes focus on a selected image. The geographic story could then break the module into a full-width map-like field or a landscape without underneath cards. Use the reference for alignment, timing and sequencing and use Prestige’s photos, red accent, words, and proportions for the scenes.

## Lando Norris — one moving mark carries the page through different compositions

The desktop capture moves from a light map-like field with a quiet race card, into a dark field with a large illustrated accent at Y584, then into a strongly typeset statement at Y1336. The contour lines, logo, bright store action and small menu control provide continuity as the central scale and hierarchy change. The capture did reach the public `/on-track` route via a visible site link. The last still shows its bright full-viewport transition field. Desktop navigation arrived at approximately 80.44 s on this recording and the transition still was taken at 84.04 s on the browser clock. Those offsets bound the sampling sequence and do not measure the expected route animation duration. [Live site](https://landonorris.com/) · [Studio case study](https://www.itsoffbrand.com/our-work/lando-norris)

The phone run also reached `/on-track` through a visible link and captured its route transition. The home entry button and menu attempts timed out in the emulated touch session. Both home swipes reported Y0. No mobile home scroll transition or menu motion is inferred from that run. The evidence is in `lando-desktop.webm`, `lando-phone.webm`, their timeline JSON files and the `*-route.jpg` stills.

For Prestige, carry the scene through the photo edge or one restrained rule while the navigation and copy remain in place. The reference’s oversized signature, bright route cover and coordinate motif belong to its own racing identity. A national service site can give each chapter its own typographic or photographic emphasis with a quicker motion boundary and clear native links.

## Lusion v3 — visible loading sequence

The public home document returned HTTP 200. Both clean recordings show a black field with a centred horizontal progress track and animated numerals at the lower left. The last successfully sampled desktop still at 7.20 s and phone still at 7.68 s showed the counter at 006. The desktop browser returned no hittable controls at its sampled locations, and the phone remained at Y0 after the first emulated touch gesture. Later screenshots hit the capture timeout. The observed interval supports using a stable focal position during a skin or geometry change. It leaves the post-load hero, menu and route animation unverified. The reference’s blocking cover is a poor fit for immediate service navigation. See `lusion-*-follow.webm` and the matching timeline JSON files. [Live site](https://lusion.co/) · [CSS Design Awards result](https://www.cssdesignawards.com/woty/lusion-v3/44311/)

## Igloo Inc — one subject resolves through successive layers

The public home document returned HTTP 200. Early stills show a grey field and a small central indicator. Later stills reveal the recognizable wireframe igloo and surrounding construction geometry at roughly 31.17 s on phone and 57.45 s on desktop. Those times are bounds from the sampled recording under two concurrent software-rendered contexts. The home document height stayed at one viewport, both gesture runs reported Y0, and no hittable navigation appeared in the samples. The evolving fixed object and its surrounding lines are visible in the captures. Subsequent navigation and the studio’s full scroll composition are outside the evidence. See `igloo-*-follow.webm` and the matching stills and timelines. [Live site](https://www.igloo.inc/) · [Awwwards case study](https://www.awwwards.com/igloo-inc-case-study.html)

This gives Prestige a useful decision about staging, where a recognizable camera or architectural joint arrives first and another layer appears around it only if it adds context. The site can protect a stable axis without depending on the long WebGL loading path seen in the recording.

## ATMOS Lamp — CSS Design Awards 2024 Best UX Site

Obys’s live product site supplies a complete alternative interaction sample. The desktop opening places the lamp across the oversized title and the lower content plane, with quiet horizontal rules through both. The phone uses the same lamp but moves the feature labels above the product and the benefit copy below it. Both settle into complete views before the regional signup appears. A second signed-out recording dismisses that signup using its own public control. [Live site](https://ayocin.com/) · [Official annual award](https://www.cssdesignawards.com/blog/2024-website-of-the-year-winners/414/) · [Studio case study](https://www.behance.net/gallery/221249245/ATMOS-Lamp-by-AYOCIN)

| Capture | Observed step |
| --- | --- |
| Desktop, ~15.61 s | Pointer feedback on the Features link is a visible underline. The rest of the header and its reading positions hold. |
| Desktop, ~26.00–30.27 s | The lamp scene gives way to a full-field forest image. Large copy is initially clipped by its own line masks, then settles in readable lines. A supporting insight sits off-axis. The nav remains in the same row. The browser reports Y0 before and after the wheel inputs even though the image and text have visibly moved. These are screenshots of the rendered scene, and the timeline avoids interpreting Y0 as its visual translation. |
| Phone, ~14.32–15.64 s | The top-right menu tap opens an opaque panel with one strong reading column. Its size and contrast communicate a new interaction context. |
| Phone, ~15.67–18.21 s | Selecting Features closes that panel and seats the visitor in the product chapter. A larger close-up of the same lamp is paired with short explanatory copy. The top shell returns in the same location. |

Prestige can borrow the relative image depth and the plain transition from an open menu back to a task. Place the photographed subject across its own boundaries while preserving the first-paint text plane. Before moving to the response example, let each distinct section take focus with a short boundary change. Essential words and controls can remain fully opaque throughout. Recorded files are `atmos-desktop-usable.webm` and `atmos-phone-usable.webm`, with the matching timeline JSON files and stills.

### Frame study

The pinned local Reanimate wrapper produced 82 desktop frames at 25 fps from 22.50–25.80 s and 97 phone frames from 14.30–18.20 s. I inspected all four desktop sheets and all five phone sheets in `references/captures/reanimate/atmos-desktop-field/sheets/` and `references/captures/reanimate/atmos-phone-menu/sheets/`. [Windows Reanimate method](reanimate-workflow.md)

| Source window and frame | Geometry, text and trigger |
| --- | --- |
| Desktop frames 0–23 | The new forest field is already rising into frame under a persistent top row. At this point the product remains visible above the horizontal boundary. |
| Desktop frames 24–47 | The boundary moves farther up as the centred text starts to appear line by line. The opening image remains visible as a shrinking upper strip. |
| Desktop frames 48–81 | The boundary and the partial text largely hold across sampled frames. The later settled screenshot after the next wheel input contains the full statement. The reveal therefore cannot be treated as a fixed-duration animation from these clips. |
| Phone frames 0–8 | The menu is already visible at the start of the slice. Its opaque field extends down to cover the last part of the home while the top-right close icon and main links retain their positions. |
| Phone frames 50–56 | After selection, the circle returns to its menu icon as the product’s amber edge first shows beneath the menu around frame 50. The menu clears to the close-up product state at frame 56. This visible last handoff spans approximately 0.24 s in the recording. |
| Phone frames 56–96 | The stable header, product close-up and explanatory content hold through the end. |

The clear pattern is a moving plane with stable navigation and one focal subject. The Prestige comparison should test that logic alongside first-paint readability and usable links, with its own aperture and imagery. The source frames do not establish the original easing curve.

## Earlier even-year winners

The follow-up recorded 1280 × 800 desktop and 390 × 844 touch contexts for KPR, Pioneer and Chartogne-Taillet. Full clips, numbered stills and separate input timelines are under `references/captures/winners/even-years/`. These are signed-out visits. The captured runtime of a site and its ink, pointer and loading states depend on the device and network.

### KPR · the hero illustration holds its identity as the scene changes

The first clear desktop opening and three wheel inputs reached Y600, Y1,335 and Y2,135. The hair, face and green shoulder retained a familiar shape as the illustration moved into a smaller frame. The main top row and crosshair stayed in familiar positions through the first two states. At 390px the public site exposed a resize notice. The mobile visit did not advance the story, and no route or menu transition was established there. [Live site](https://kprverse.com/) · [Award announcement](https://www.linkedin.com/posts/awwwards_site-of-the-year-2022%E3%80%A1kpr-by-resn-kprverse-activity-7037405561855913984-i8aN)

A separate desktop run opened the wide black menu panel with the active item picked out in green. Selecting its Journal entry reached `/journal`. At the 1.53-second sample, the thin left rail and new top navigation were already visible around an otherwise empty content field. At 3.38 seconds it showed the custom display word and a new full-width illustration. The shared frame made the different content compositions legible as one site. Prestige repeats the shared header and stable links across differently arranged utility pages. [Public Journal](https://kprverse.com/journal)

Reanimate extracted 84 frames at 25 fps from clip time 14.10–17.50 seconds. All four sheets were inspected. Frames #0–13 retain the clear opening title while a white margin encroaches. In #14–23, the original title leaves and the portrait resolves into a recognizable foreground cut with a tall second scene behind it. In #24–41, the next title enters the clear upper left. By #48, three image sizes sit in the new composition, and the group holds through #78. These are observed frames across wheel inputs, with a steady nav rail. The existing Prestige crop uses the related single-anchor principle in a smaller local stage, with photos and labels as optional interaction rather than a condition of page access. [Prestige implementation](../src/components/ResponseSequence.astro)

### Pioneer · one object before the outline and settled title

A second visit used the public decline control for non-required cookies. The desktop and phone clips then show the close product first, followed by outlined type and the steady shell. At 390px the title and supporting sentence extend beyond the visible edges in the last sampled state. During these captures the reported page scroll stayed at Y0, so the footage cannot assign the visual progress to the wheel event or determine physical-device support. [Live experience](https://cornrevolution.resn.global/) · [Creator case study](https://baderrutter.com/news/signaling-a-new-era-corn-seed-in-3d)

A desktop follow-through opened a full-width menu with narrative destinations on the left and business actions on the right. Selecting Science reached `#science`. The 1.51-second sample showed the illuminated subject and retained top-left shell. At 3.37 seconds its explanatory text and one circular action were visible. The clear separation of story choices and practical exits also applies to Prestige's mobile menu and provider support. Its end actions are present without a transition hold.

Reanimate extracted 89 frames at 25 fps from desktop clip time 7.50–11.10 seconds. All four sheets were inspected. In #0–12 the small logo dissolves over the first readable product shape. The corn becomes recognizable by #18. The outline begins to appear at the left around #37, spans the scene by #64, and gains its filled weight and support line by #86. The subject holds through all three steps. Prestige retains the fixed product subject and brief opening edge. Its headline, service and support actions are readable throughout. [Prestige motion ledger](../docs/motion.md)

### Chartogne-Taillet · entry art direction

The 2020 CSS Design Awards Best UI Site from Immersive Garden rendered an illustrated entry with a centered heading and a finely spaced confirmation. Both recorded views reached its age declaration. The shots stop at that requirement. The deeper animated map and vineyard interactions came from the studio's account. [Live site](https://chartogne-taillet.com/) · [Official annual award](https://cssdesignawards.com/blog/2020-website-of-the-year-winners/346/) · [Studio case study](https://immersive-g.com/projects/chartogne-taillet-1)
