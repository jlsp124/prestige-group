# Working on Prestige Group

Astro generates 30 ordinary pages and a custom 404. The build serves local fonts, illustrations, video and shaders. There is no account, analytics tag, live map service, microphone, camera or quote endpoint. Start with [local setup](../README.md) and [verification](../tests/README.md).

## Editing map

Paths in this table start under `src/` unless specified.

| Task | Files and constraints |
| --- | --- |
| Layout and identity | `layouts/BaseLayout.astro`, `components/Brand.astro`, `styles/site.css` and `styles/navigation.css`. Reuse the same two shield exposures and underlying vector. Keep real label text. |
| Header, menu and Call | `components/Header.astro`, `Footer.astro` and `scripts/navigation.ts`. Ordinary links and disclosure controls work first. Call can open a dialog with a Back entry and restore the original scroll position. Keep all four provider routes in step with the contact page. |
| Motion | `components/MotionSwitch.astro`, `scripts/motion.ts`, `letter-roll.ts`, `chapters.ts`, `choices.ts`, `switch.ts` and `styles/motion.css`. Respect the current preference on every activation. Reset temporary attributes and renderers on interruption. The [interaction guide](motion.md) records timing and fallbacks. |
| Opening and return | `pages/index.astro`, `components/home/` and `styles/home.css`. `scripts/glass.ts` waits for input before loading `relight.ts`, `pressure.ts` and `specular.glsl`. The fallback uses a registered reflection image. Real links and the opening image exist in HTML. |
| Services | `content/services.ts` and `content/answering.ts` supply `pages/[service]/index.astro` and `pages/[service]/[guide].astro` through `content/site.ts`. The two routes share `layouts/DetailLayout.astro` for questions and next steps. See `components/DivisionPage.astro`, `components/divisions/` and `components/guides/`. Keep the provider, ongoing support, example and preparation for a call consistent with the source register. |
| Service examples | `components/divisions/MonitoringDivision.astro` keeps `#response` and the three `#alarm-*` fragments in the written shop example. `SafetyDivision.astro` uses the check-in instructions in `content/services.ts`. `AnsweringDivision.astro` uses native radios and `styles/divisions.css` to switch between two written examples without JavaScript. |
| Moving objects | `scripts/property.ts` handles play, pause, replay and recovery. `turn.ts` seeks frames for `companies.ts` and `intercom.ts`. `fob.ts` loads the missing-page renderer on demand. Retain a labelled static view if a resource or graphics context fails. |
| Existing customers | `components/utility/legacyContacts.ts`, `ProviderFinder.astro`, `Lookup.astro` and `scripts/lookup.ts`. Check city, provider, aliases and phone digits. Keep the direct login address out until the owner verifies the portal. |
| Locations | `pages/answering/locations/[...market].astro` shares the inventory and loads the directory and city styles separately from the guides. See `components/AnsweringDirectory.astro`, `MarketPage.astro`, `CityLens.astro`, `StreetTransition.astro`, `scripts/streets.ts` and `content/market-contacts.ts`. Keep an existing customer's team ahead of new enquiries. Preserve the road licence notice. |
| Contact | `pages/contact.astro` and `scripts/directory.ts`. Direct phone links remain available when copying is unsupported or fails. Check the number and active photo on hash arrival, focus and pointer input. |
| Quote | `pages/quote.astro` and `content/site.ts`. The six service keys are `security`, `monitoring`, `answering`, `safety`, `equipment` and `unsure`. A recognised `market` can select the local answering contact. Fields start disabled. Only the service radio has a name. Submission stays in memory, including validation, preview, editing and Clear. Never put personal details in the URL. |
| Routes and search | `content/site.ts`, `search.ts`, `shares.ts` and `layouts/BaseLayout.astro`. Root `tests/route-inventory.ts` independently checks [page coverage](page-coverage.md). Follow [search testing](search.md) for the isolated proposed-origin build. |

## Local state and boundaries

Two optional session keys are used. `prestige:light` remembers the opening exposure. `prestige:motion` records a per-tab motion override. The Call dialog stores an index, scroll offset and flag in browser history. Quote details stay on the page. Calls and copying are deliberate user actions. No personal data belongs in the review media.

Keep both the site and the [allowlisted gallery server](../scripts/serve-review.mjs) bound to loopback. The review player has access only to selected files and the named local comparison clips. Keep `docs/` and `references/` out of `public/`. Robots and per-page metadata discourage indexing. See [client decisions](client-review.md), [migration](seo-migration.md) and [asset rights](../assets/production-manifest.md) before any release.
