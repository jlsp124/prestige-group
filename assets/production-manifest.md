# Private optical build · asset register

Checked 20 December 2026. These are **review assets**. Confirm identity, releases, applicable terms and intended placement with the client before any public export. No person, building, client event, monitoring room, installed unit or customer project in these pictures is evidence of work by an operating company. Do not use the illustrations as staff portraits, project case studies or reviews. Prefer cleared company material when available.

## Identity and typography

- The [signage study](../experiments/infrared/retired/review-mark.svg) retains the client's navy shield, both arcs and the small point intact. Keep it for comparison with the physical sign. The owner requested an original web mark during review. The new [open P](identity/optical/README.md) has a [Blender source](../experiments/optical/identity.py), two digital light exposures and an inline [vector](../public/shield.svg) for the tab and blocked images. No stock or third-party model, font outlines or borrowed path geometry in the new symbol. Confirm the approved vector and digital use with the end client. Earlier variations are in the [previous manifest](infrared-manifest.md).
- [Onest](../public/fonts/onest.woff2) by the Onest Project Authors. [Fontsource Variable 5.3.2](https://www.npmjs.com/package/@fontsource-variable/onest/v/5.3.2), normal Latin weight axis 100–900, 33,760 bytes, no local changes. SHA-256 `052df74533250c2e0ca0c4bdd32de594e107d99c1648e63820ef9c6142067828`. Distribute the [SIL OFL 1.1 and attribution](../public/font-licenses/onest-OFL.txt) alongside the font. The [other type proofs](../DESIGN.md) are screenshots. Trial package versions and handling are listed in [the studio README](../experiments/optical/README.md).

## Original work and generated material

| File or family | Origin and appropriate use |
| --- | --- |
| `public/glass/arches-*`, `infrared.webp`, `glint.webp` and `return-*` | Project-specific, computer-generated optical sculpture and studio illumination in [Blender Python](../experiments/optical/studio.py). No external model, HDRI, texture or reference image. The homepage also embeds a soft 144 px, 2,724 byte WebP copy of the same render for image failure. Its closing exposure has five sizes from 720 to 2400 px in both AVIF and WebP, with a 112 px, 988-byte preview on home for fast scrolls. Decorative on the group site. Never describe the sculpture as a product. [Process and tool review](../research/optical-production.md). |
| `public/images/apartment-{wide,compact}.{avif,webp}` | Original AI-generated scene. [Prompt, source hash and applicable OpenAI terms](illustration.md). Label it as an illustration of an invented after-hours call beside the example. The 1536 × 1024 AVIF and WebP weigh 130,052 and 247,950 bytes, the 852 × 568 pair 44,108 and 84,378 bytes. |
| `public/glass/arches-reflect.avif`, `turn-reflect.avif` | Original per-surface Blender vector plates [from the same two cameras](../experiments/optical/reflect.py), 1080 px wide, encoded with 4:4:4 chroma. The [opening fragment shader](../src/scripts/specular.glsl) uses the first to project moving light and separate the four arches. The second isolates the last bend above the footer. The wave equation and all GLSL are project code. No live camera, external services or third-party shader library. |
| `public/glass/engraving.svg` | Thin linework directly derived from the original proposed P shield. A decorative mark set into the menu. The four menu photographs are the same licensed crops recorded below. |
| `public/station/*`, `images/glass-800.webp` | [Natural Earth 1:110m land](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/) in the [public domain](https://www.naturalearthdata.com/about/terms-of-use/). The [project builder](../scripts/build-station-assets.mjs) samples the polygons. Approximate point, diagrammatic path and a fictional property. This demonstrates an example signal to Kamloops. It cannot establish territorial coverage. Original reflected-glass study. |
| `public/images/intercom-{wide,compact}.{avif,webp}` | Computer-generated macro illustration of a generic elevator call button. Original [Blender model and lighting](../experiments/optical/intercom.py), with a drawn telephone glyph. No models, textures or branding from third parties. Captioned in the industrial guide. At 1584 × 1656 the AVIF and WebP files weigh 32,545 and 70,826 bytes. At 792 × 828 they weigh 14,624 and 30,370 bytes. The same original scene supplies all 47 frames of the silent 538,479 byte `public/optics/intercom.mp4` rotation. |
| Call traces, arrows and interface symbols | Drawn in the project. [Sample call paths](../src/components/divisions/CallWave.astro) illustrate routing choices and contain no voice data. |
| Direction and test evidence | Browser captures of this private build and its authored design studies. The third-party pages and videos reviewed to inform decisions are excluded. |

## Video and photography

A silent, 4.33-second local H.264 view of a home and the [poster](../public/optics/property.webp) come from Alef Morais, [Luxurious modern home exterior at sunset](https://www.pexels.com/video/luxurious-modern-home-exterior-at-sunset-40807486/), via the earlier local library. The 800 × 450 compact still uses the same source. See [the archived register](infrared-manifest.md) for the earlier door crop.

All entries below are **illustrative stock**. The retained WebP originals use `public/images/{key}-{wide,compact}.webp`. The equipment photo had a compact AVIF as well. Additional review derivatives are listed below. Setup, verification and fire are standard [Unsplash](https://unsplash.com/license) images. Others use the [Pexels licence](https://www.pexels.com/license/). Both permit commercial illustration and modification without mandatory photographer credit. [Pexels explains commercial use](https://help.pexels.com/hc/en-us/articles/360042295214-Can-I-use-the-photos-and-videos-for-a-commercial-project). Other rights in depicted people, marks and property require separate consideration. No licence to imply endorsement.

| Image key | Wide / compact size | Wide / compact weight | Crop and subject | Photographer and original |
| --- | --- | --- | --- | --- |
| `station` | 1600 × 1067 / 780 × 780 | 69 / 34 KiB | A person at a desk surrounded by monitors. | AMORIE SAM, [Security Control Room with Diverse Team Monitoring](https://www.pexels.com/photo/security-control-room-with-diverse-team-monitoring-30481728/) |
| `day` | 1440 × 612 / 720 × 900 | 56 / 41 KiB | Sunlit loading bays with a central concrete pillar. The phone crop holds the column and red bollards. | Thomas balabaud. [Exterior of an Industrial Building in Sunlight](https://www.pexels.com/photo/exterior-of-an-industrial-building-in-sunlight-20021122/) |
| `equipment` | 1440 × 980 / 720 × 780 | 159 / 60 KiB | A surveillance camera and its shadow on a concrete wall. The compact crop puts more emphasis on the camera and its mount. | Leandro Henrique. [Minimalist Surveillance Camera on Concrete Wall](https://www.pexels.com/photo/minimalist-surveillance-camera-on-concrete-wall-37116690/) |
| `night` | 1440 × 840 / 720 × 750 | 171 / 74 KiB | The amber-lit side of a warehouse at night. The compact crop follows the convergence of the roof and wall. | Erik Mclean. [Warehouse at Night](https://www.pexels.com/photo/warehouse-at-night-9218594/) |
| `answering` | 1440 × 900 / 720 × 790 | 65 / 30 KiB | A person at a desk taking a call. Both crops keep the visible handset and working posture. | Kampus Production. [Woman Taking a Phone Call](https://www.pexels.com/photo/woman-taking-a-phone-call-8204403/) |
| `field` | 1440 × 920 / 720 × 800 | 74 / 30 KiB | A person in a hard hat using a handheld radio. The compact crop keeps the face and safety equipment together. | Mikael Blomkvist. [A Woman with a Hard Hat Talking on a Walkie Talkie Radio](https://www.pexels.com/photo/a-woman-with-a-hard-hat-talking-on-a-walkie-talkie-radio-8961010/) |
| `worksite` | 1440 × 875 / 720 × 800 | 109 / 47 KiB | A worker looking into an industrial building, photographed from behind. | Bence Szemerey. [A Man in Green Collared Shirt Wearing Hard Hat](https://www.pexels.com/photo/a-man-in-green-collared-shirt-wearing-hard-hat-6804255/) |
| `operator` | 1440 × 940 / 720 × 820 | 76 / 42 KiB | A person wearing a telephone headset, seen in profile. The wide crop isolates the headset and microphone. | Ron Lach. [A Call Center Agent Wearing a Headset](https://www.pexels.com/photo/a-call-center-agent-wearing-a-headset-8681878/) |
| `setup` | 1440 × 640 / 720 × 560 | 40 / 19 KiB | A technician working on a surveillance camera with a screwdriver. Both crops show the visible unit and hands. | Bermix Studio. [Technician working with a surveillance camera](https://unsplash.com/photos/a-man-working-on-a-wall-with-a-screwdriver-bAGo7O4prtY) |
| `verification` | 1440 × 640 / 720 × 560 | 66 / 34 KiB | The tighter crop keeps the operators’ silhouettes and monitoring screens while reducing the foreground partition. This stands in for the work of reviewing camera images. | Adhitya Sibikumar. [People working at desks behind a wooden partition](https://unsplash.com/photos/people-working-at-desks-behind-a-wooden-partition-ShqcKtEveZQ) |
| `access` | 1440 × 980 / 720 × 780 | 38 / 20 KiB | A hand pressing a keypad attached to a wooden door. The frame directly supports the access-control service. | Andrei Kotovikov. [A Person Holding Brown Door](https://www.pexels.com/photo/a-person-holding-brown-door-9593267/) |
| `wiring` | 1440 × 980 / 720 × 780 | 166 / 86 KiB | A helmeted electrician working on an open cabinet. The subject illustrates installation planning generally. | Shameer Vayalakkad Hydrose. [Electrician Working with Cables](https://www.pexels.com/photo/electrician-working-with-cables-21812143/) |
| `fire` | 1440 × 980 / 720 × 780 | 30 / 19 KiB | A red manual fire alarm on grey concrete. The image shows the fire side of the page's combined detection scope. | Jakub Żerdzicki. [Fire alarm system, ready to be triggered](https://unsplash.com/photos/fire-alarm-system-ready-to-be-triggered-v2WdGv6n_mc) |


### Responsive copies

[Build the service sizes](../experiments/optical/service-sizes.mjs) from the licensed crops above. The 366 px WebP copies serve the menu and dense screens. The two smaller sizes keep the same crop and credit for phones. The camera window removes 180 px from each side of the wide image, preserving the complete vertical resolution in a tall panel. A desktop alternate loads on selection. Both equipment and the warehouse retain WebP fallbacks.

| Derivative in public/images | Dimensions | Bytes |
| --- | --- | ---: |
| equipment-thumb.webp | 366 × 396 | 5,254 |
| station-thumb.webp | 366 × 366 | 11,450 |
| operator-thumb.webp | 366 × 417 | 12,982 |
| worksite-thumb.webp | 366 × 407 | 15,372 |
| equipment-224.webp | 224 × 243 | 1,922 |
| equipment-288.webp | 288 × 312 | 4,388 |
| station-224.webp | 224 × 224 | 6,282 |
| station-288.webp | 288 × 288 | 9,952 |
| operator-224.webp | 224 × 255 | 6,528 |
| operator-288.webp | 288 × 328 | 10,954 |
| worksite-224.webp | 224 × 249 | 7,998 |
| worksite-288.webp | 288 × 320 | 13,046 |
| equipment-window.avif | 1080 × 980 | 85,425 |
| equipment-wide.avif | 1440 × 980 | 111,182 |
| night-wide.avif | 1440 × 840 | 87,237 |
| night-compact.avif | 720 × 750 | 40,641 |

## Dependencies

Astro and its checker use MIT. TypeScript, Playwright, sharp and the [web-vitals test library](https://github.com/GoogleChrome/web-vitals) use Apache-2.0. Version 6.2.3 of that library has no runtime dependencies. It is injected by the local test alone. Browser checks use installed Chrome or isolated Playwright browsers, including [Chromium](https://chromium.googlesource.com/chromium/src/+/main/LICENSE). The Playwright axe integration uses MPL-2.0. The build uses SVGO 4.1.0 under MIT and css-select 6.0.0 and css-what 8.1.0 under BSD-2-Clause. A [build-only override](../package.json) keeps the selector parser on 8.1.0. See the [verification record](../tests/evidence.md) before changing Astro or SVGO. Pinned sources are listed in the [lockfile](../package-lock.json). See [the technique review](../research/optical-production.md) for Blender, FFmpeg, the browser platform and considered alternatives. No runtime calls to a hosted font service, stock library, rendering service or model API. The project does not distribute the research libraries or binary production tools.

## Social cards

The seven JPEGs in `public/share/` use only the original studio views, Onest and the new glass P. Each is 1200 × 630 px. The transparent 420 × 460 PNG is a raster copy of the proposed glass P for organization metadata. [Render script](../experiments/optical/share.mjs) and [title lines](../src/content/shares.ts). No network calls or stock imagery. The proposed mark and operating name still need release approval.

## Security installation example

`public/plan/{cable,camera,door,base}-{750,1400}.webp`. Original computer-generated studio illustration, 20 December 2026. The [model](../experiments/optical/plan.py), materials and lighting are procedural Blender work created for this project. No stock, vendor product or third-party texture. [Reproduction](../experiments/optical/README.md#shop-cutaway). The example shop is fictional. It illustrates points to discuss with the installer and makes no representation about camera coverage, cable specifications or an actual installation.

## Street engravings

`public/streets/*.webp`. Twelve original Blender studies rendered in four sizes on 20 December 2026. Street linework derived from the Government of Canada [National Road Network](https://open.canada.ca/data/en/dataset/3d282116-e556-400c-9306-ca1a3cada77f). Contains information licensed under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada/). Source credit appears on the directory and each local page. [Procedure and modifications](../experiments/optical/README.md#engraved-streets). The designs are decorative. The red roads carry no claims about service areas, branch addresses or customers. There are no pins, third-party tiles or logos.

| Statistics Canada GeoPackage ZIP | Edition | SHA-256 of source archive |
| --- | --- | --- |
| [BC](https://geo.statcan.gc.ca/nrn_rrn/bc/nrn_rrn_bc_GPKG.zip) | NRN_BC_14_0 | `9AE6FB8069A46C4A745571871BF068BDD9D978DA745001FD0F8462BFB3B82842` |
| [SK](https://geo.statcan.gc.ca/nrn_rrn/sk/nrn_rrn_sk_GPKG.zip) | NRN_SK_15_0 | `F0A2BC98341DB02ED55AF6A79B4A437BC68C6243A7963824FDCCD1C66857018A` |
| [AB](https://geo.statcan.gc.ca/nrn_rrn/ab/nrn_rrn_ab_GPKG.zip) | NRN_AB_17_0 | `0DFD3AFC922F12B870A231BDDD359D3430A5B66E04E283131C614F0B38AACF9A` |
| [ON](https://geo.statcan.gc.ca/nrn_rrn/on/nrn_rrn_on_GPKG.zip) | NRN_ON_18_0 | `A9F4E1F418D31C3A682D5D9224C8994CEFD4C33E9C7B5E453AF9D86BB77760D7` |

## Entrance by day and night

`public/entrance/{day,night}-{560,1000,1760}.webp`. Two original computer-generated illustrations of a fictional building, 20 December 2026. Both exposures have the same geometry and composition. A procedural tree casts the daytime shadow. The night exposure uses a wall lamp, porch light and cool sky. No brand names, identifiable people, camera output, third-party models or third-party textures. These are examples of changing light. They do not demonstrate a product specification or an installation. The separate technician image in the guide uses the `setup` stock credit above. [Model](../experiments/optical/entrance.py) and [procedure](../experiments/optical/README.md#day-and-night).

## Access cards

`public/passes/*.webp`. Three blank studio models, original Blender geometry, 20 December 2026. Anodised blue, light aluminium and charcoal studies with a hanging slot, clear coat and foil curves. Each blade of the curve is a different bevelled spline. No vendor device, personal data, identifier or encoded access information. The schedules are fictional examples and the lettering is HTML. [Reproduction](../experiments/optical/README.md#access-cards).

## Shop plan

The [original line drawing](../src/components/guides/SidePlan.astro) uses inline SVG geometry and a CSS hinge. The layout is fictional. It contains no property plan, security specification, customer or manufacturer information.

## Water

`public/water/impact-*.webp` and `impact.mp4`. Original Blender illustration for Fire and water detection made on 20 December 2026. Analytical surface of revolution with one periodic impact, a glass interface, red and blue studio lights. [Scene and reproducible settings](../experiments/optical/README.md#water). No camera footage, brand, stock textures, audio or third-party animation frames. The wall-mounted fire alarm below uses the separate credited photograph above.

## Alarm call list

`public/dials/*.webp`. Original illustrations of a key and wrench, each in two lighting conditions, created on 20 December 2026 for this design using the local [Blender scene](../experiments/optical/README.md#the-call-list). No third-party artwork or real key pattern. Fictional roles demonstrate an example order. The guidance text and actual monitoring team remain separate.

## Outdoor equipment

`public/images/well-{compact,wide}.webp` are licensed stock views of a pumpjack in silhouette. Zbynek Burival, [oil pump jack silhouette against red sunset](https://unsplash.com/photos/oil-pump-jack-silhouette-against-red-sunset-GrmwVnVSSdU), 17 January 2018. The photographer’s page identifies a standard image, [free under the Unsplash License](https://unsplash.com/license), checked on 20 December 2026. The licence allows commercial illustration, distribution and modification. No endorsement, installation or location is implied. No identifiable people. The viewpoint was chosen for its red horizon and space on the left of the machinery.

The [1900 px source](https://images.unsplash.com/photo-1516199423456-1f1e91b06f25?auto=format&fit=max&w=1900&q=90) remains ignored, with SHA-256 `43d24689ac5a0c5ef41ce06f0d3fa9d28c2a920f7bede09c7cd6271ebb523eb2`. [WebP export](../experiments/optical/well.mjs) at 820 and 1900 px, 15,582 and 46,368 bytes. Darkening at the text boundary is in CSS.

## Contact directory

Four stock landscape and street views under the [Unsplash License](https://unsplash.com/license). Photo pages checked for a standard free download and photographer location on 20 December 2026. The licence allows modification, commercial use and distribution. Photographer locations inform the captions only. The first view has its own lake caption because the office is listed in Vernon. No photo identifies a Prestige building, customer property or worker, or implies a service area or endorsement.

| Name in `public/places/` | Photo page and photographer | Location from page | Publication and original image |
|---|---|---|---|
| `kalamalka` | [Gurdaas Malik](https://unsplash.com/photos/streetlights-illuminate-a-snowy-road-at-night-EsMcpaPLDNE) | Kalamalka Lake, B.C. | [12 March 2026](https://images.unsplash.com/photo-1773334517789-833d032c8217?auto=format&fit=max&w=1200&q=90) |
| `river` | [Adam Patterson](https://unsplash.com/photos/a-river-running-through-a-lush-green-hillside-fVGUfTbOOGM) | Kamloops, B.C. | [23 January 2022](https://images.unsplash.com/photo-1642975476472-cb8f5e1fd404?auto=format&fit=max&w=1200&q=90) |
| `street` | [Peter Robbins](https://unsplash.com/photos/a-city-street-filled-with-lots-of-traffic-under-a-traffic-light-JJg_1g4B0GY) | Kamloops, B.C. | [18 July 2024](https://images.unsplash.com/photo-1721268606075-f28f1e84f3e8?auto=format&fit=max&w=1200&q=90) |
| `regina` | [Tandem X Visuals](https://unsplash.com/photos/sun-sets-behind-a-dome-shaped-building-XHriw9Q1Z90) | Regina, Sask. | [2 June 2025](https://images.unsplash.com/photo-1748837479528-1b85bc22fd47?auto=format&fit=max&w=1200&q=90) |

[Local export script and SHA-256 checks](../experiments/optical/places.mjs). Each scene uses a 912 × 575 AVIF on larger screens and a 208 × 131 WebP on small ones. The four phone crops total 20,886 bytes. Only those crops and the four wide views are in the site. No remote downloads at runtime.

## Our companies

The large shield uses the same original vector paths, larger rounded rim, clear optical material and lens as the current header and social previews. [Material studies](identity/optical/material.webp) and [Blender plus export commands](../experiments/optical/README.md#digital-identity). `public/optics/shield-{588,840,1260}.webp` and `shield.mp4` show a turn through 41 angles, encoded from original rendered frames at 672 × 736. The turn has no audio. No use of provider logos or footage. The [four equipment illustrations](../src/components/utility/ProviderDrawing.astro) are original hand-authored inline paths. They illustrate types of work, without describing a specific model offered for sale.

## Missing key

Original decorative access fob modelled in [parametric geometry](../src/scripts/fob-geometry.ts) on 20 December 2026. The front uses the site’s proposed shield paths. The reverse carries the error code in Onest and three hand-drawn arcs. The side strip, two steel rings and material lighting are calculated in [the renderer](../src/scripts/fob-render.ts). The model and shaders use no external textures, libraries or product assets. The commissioned services do not imply supply of this model. Both 880 px transparent WebP stills in `public/optics/key*.webp` come from the same two resting poses.

## Worksheet glass

The bevel behind the worksheet is an original Blender render from 20 December 2026. Eight framings of three solids were tested. The chosen clear vault has one red thread and a soft blue reflection. See the [render settings](../experiments/optical/README.md#worksheet). Decorative background at 740 × 644 (36 KiB) and 1520 × 1322 (87 KiB) in `public/glass/worksheet-*.webp`. No borrowed scene, lighting map, product or third-party assets.

## Footer

[Signature exporter](../experiments/optical/signature.mjs), 20 December 2026. `public/glass/signature.avif` stores five 1176 × 216 detail crops in a vertical strip. `signature-small.avif` uses five 480 × 88 crops on small displays. In order they are the arch, its reverse, the water plate, worksheet glass and the shield. Each is original to this redesign. Only the sequence with motion enabled requests a strip. Larger versions of both shield exposures at 336 × 368 are `shield-large.webp` and `shield-lit-large.webp` in the same folder. The fallback remains the three-path inline mark. The two chevrons are new stroke geometry.

## Menu

The 425 × 189 WebP `public/glass/menu-arc.webp` comes from the top of original Blender direction A2. It is a separate camera study, with a thin red reflection along the circular rim. The four photographs are the same licensed menu thumbnails registered above. Corners, fine keylines and the fold are local CSS.
