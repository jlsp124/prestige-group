# Production assets and licences

## Original digital work

The optical assembly, metalwork, mount, fasteners, lamp materials, light sources and lens travel are original to this private project. The [Blender procedure and encoder](../experiments/infrared/README.md) rebuild the responsive camera and detail frames. The real-time optical composition is in [optics.ts](../src/scripts/optics.ts). No downloaded 3D model, HDRI, shader library, third-party still, recording or design-study capture is used in the camera. The old [Poly Haven experiment](../experiments/blender/README.md) is separate.

| Files in public/images | Use | Encoded bytes |
| --- | --- | --- |
| `infrared-{640,960,1280,1920}.webp` | Responsive opening, 1280px social fallback | 46,876 / 86,598 / 138,172 / 252,886 |
| `glass-800.webp`, `pupil-800.webp` | Enhanced close-ups | 59,352 / 23,546 |
| `{equipment,station,operator,field}-index.webp` | 384 × 200 service images, same licences and authors as their parent photographs below | 2,828 / 9,764 / 6,358 / 9,142 |

## Typography and code

- Instrument Sans Latin variable, Fontsource 5.3.1 [source package](https://www.npmjs.com/package/@fontsource-variable/instrument-sans/v/5.3.1) and [OFL 1.1 notice](../public/font-licenses/instrument-sans-OFL.txt). DM Sans Latin variable, Fontsource 5.3.1 [source package](https://www.npmjs.com/package/@fontsource-variable/dm-sans/v/5.3.1) and [OFL 1.1 notice](../public/font-licenses/dm-sans-OFL.txt). The standard normal WOFF2 files in `experiments/type/fonts` are self-hosted via Astro. Trials used [Newsreader](https://fonts.google.com/specimen/Newsreader), Manrope and earlier [comparison fonts](../experiments/type/fonts/sources.json). They remain study material.
- The local [Taste motion layer](../public/taste/README.txt) provides press and hover behaviour under its [included licence](../public/taste/LICENSE.txt). Other motion, controls, arrow paths, layout and website code are maintained locally.
- Direct packages and transitive records are pinned in the [lockfile](../package-lock.json). Astro 7.4.13 and @astrojs/check 0.9.12 use MIT. TypeScript 5.9.3, Playwright Test 1.65.1 and sharp 0.35.5 use Apache-2.0. @axe-core/playwright 4.14.1 uses MPL-2.0. Test and build tooling stays outside the client bundle. Blender and FFmpeg are external production tools.
- Reference sites, recordings and open-source project pages informed decisions. Their content and third-party artwork remain outside the deliverable.

## Illustrative photography

The assets in `public/images` are locally served, art-directed WebP stills. Each pair has a landscape `-wide.webp` and a separately cropped `-compact.webp`. The setup, verification and manual alarm photographs use the standard Unsplash License. Remaining photographs use the Pexels License. The people, equipment and workplaces illustrate the tasks on the site. Visitor-facing copy should avoid linking them to Prestige employees, operating sites or actual installations. [Pexels license](https://www.pexels.com/license/) · [Unsplash license](https://unsplash.com/license)

| Image key | Wide / compact size | Wide / compact weight | Crop and subject | Photographer and original |
| --- | --- | --- | --- | --- |
| `station` | 1600 × 1067 / 780 × 780 | 69 / 34 KiB | The Monitoring opening and index. An operator among live screen views. | AMORIE SAM, [Security Control Room with Diverse Team Monitoring](https://www.pexels.com/photo/security-control-room-with-diverse-team-monitoring-30481728/) |
| `voice` | 1024 × 1536 / 780 × 900 | 99 / 53 KiB | The wider headset portrait for Telephone answering. | Ron Lach, [A Call Center Agent Wearing a Headset](https://www.pexels.com/photo/a-call-center-agent-wearing-a-headset-8681878/) |
| `day` | 1440 × 612 / 720 × 900 | 56 / 41 KiB | Sunlit loading bays with a central concrete pillar. The phone crop holds the column and red bollards. | Thomas balabaud. [Exterior of an Industrial Building in Sunlight](https://www.pexels.com/photo/exterior-of-an-industrial-building-in-sunlight-20021122/) |
| `equipment` | 1440 × 980 / 720 × 780 | 159 / 60 KiB | A surveillance camera and its shadow on a concrete wall. The compact crop puts more emphasis on the camera and its mount. | Leandro Henrique. [Minimalist Surveillance Camera on Concrete Wall](https://www.pexels.com/photo/minimalist-surveillance-camera-on-concrete-wall-37116690/) |
| `night` | 1440 × 840 / 720 × 750 | 171 / 74 KiB | The amber-lit side of a warehouse at night. The compact crop follows the convergence of the roof and wall. | Erik Mclean. [Warehouse at Night](https://www.pexels.com/photo/warehouse-at-night-9218594/) |
| `answering` | 1440 × 900 / 720 × 790 | 65 / 30 KiB | A person at a desk taking a call. Both crops keep the visible handset and working posture. | Kampus Production. [Woman Taking a Phone Call](https://www.pexels.com/photo/woman-taking-a-phone-call-8204403/) |
| `field` | 1440 × 920 / 720 × 800 | 74 / 30 KiB | A person in a hard hat using a handheld radio. The compact crop keeps the face and safety equipment together. | Mikael Blomkvist. [A Woman with a Hard Hat Talking on a Walkie Talkie Radio](https://www.pexels.com/photo/a-woman-with-a-hard-hat-talking-on-a-walkie-talkie-radio-8961010/) |
| `worksite` | 1440 × 875 / 720 × 800 | 109 / 47 KiB | A worker looking into an industrial building, photographed from behind. | Bence Szemerey. [A Man in Green Collared Shirt Wearing Hard Hat](https://www.pexels.com/photo/a-man-in-green-collared-shirt-wearing-hard-hat-6804255/) |
| `operator` | 1440 × 940 / 720 × 820 | 76 / 42 KiB | A person wearing a telephone headset, seen in profile. The wide crop isolates the headset and microphone. | Ron Lach. [A Call Center Agent Wearing a Headset](https://www.pexels.com/photo/a-call-center-agent-wearing-a-headset-8681878/) |
| `region` | 1440 × 780 / 720 × 760 | 180 / 89 KiB | Vancouver’s Harbour Centre in front of the mountains. Use for British Columbia context. Coverage and locations come from the directory data. | Kobe. [Vancouver Skyline with Harbour Centre and Mountains](https://www.pexels.com/photo/vancouver-skyline-with-harbour-centre-and-mountains-30245140/) |
| `setup` | 1440 × 640 / 720 × 560 | 40 / 19 KiB | A technician working on a surveillance camera with a screwdriver. Both crops show the visible unit and hands. | Bermix Studio. [Technician working with a surveillance camera](https://unsplash.com/photos/a-man-working-on-a-wall-with-a-screwdriver-bAGo7O4prtY) |
| `verification` | 1440 × 640 / 720 × 560 | 66 / 34 KiB | The tighter crop keeps the operators’ silhouettes and monitoring screens while reducing the foreground partition. This stands in for the work of reviewing camera images. | Adhitya Sibikumar. [People working at desks behind a wooden partition](https://unsplash.com/photos/people-working-at-desks-behind-a-wooden-partition-ShqcKtEveZQ) |
| `access` | 1440 × 980 / 720 × 780 | 38 / 20 KiB | A hand pressing a keypad attached to a wooden door. The frame directly supports the access-control service. | Andrei Kotovikov. [A Person Holding Brown Door](https://www.pexels.com/photo/a-person-holding-brown-door-9593267/) |
| `wiring` | 1440 × 980 / 720 × 780 | 166 / 86 KiB | A helmeted electrician working on an open cabinet. The subject illustrates installation planning generally. | Shameer Vayalakkad Hydrose. [Electrician Working with Cables](https://www.pexels.com/photo/electrician-working-with-cables-21812143/) |
| `fire` | 1440 × 980 / 720 × 780 | 30 / 19 KiB | A red manual fire alarm on grey concrete. The image shows the fire side of the page's combined detection scope. | Jakub Żerdzicki. [Fire alarm system, ready to be triggered](https://unsplash.com/photos/fire-alarm-system-ready-to-be-triggered-v2WdGv6n_mc) |

The new station and portrait variants were encoded from the licensed 1600px and 1350px Pexels downloads. Existing WebP and compact AVIF derivatives remain available for detail pages and historical studies. Confirm the current photo approvals before publication. The private preview uses stock illustrations and makes no endorsement or employment claim.

## Brand mark

`public/review-mark.svg` is the approved direction study’s supplied mark, copied byte-for-byte from the isolated SVG recovered from the client review. The review artwork is used in this private concept. Confirm the current master file, usage and signage colours before the public site.
