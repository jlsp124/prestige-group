# Working on Prestige Group

Astro generates 30 ordinary pages and a custom 404. The build serves local fonts, photographs, a day and night comparison and a short video. There is no account, analytics tag, live map service, microphone, camera or quote endpoint. Start with [local setup](../README.md) and [verification](../tests/README.md).

## Editing map

Paths in this table start under `src/` unless specified.

| Task | Files and constraints |
| --- | --- |
| Layout and identity | `layouts/BaseLayout.astro`, `components/Brand.astro`, `styles/site.css` and `styles/navigation.css`. Keep the text wordmark, sticky header and labelled controls. |
| Header, menu and Call | `components/Header.astro`, `Footer.astro` and `scripts/navigation.ts`. Ordinary links and disclosure controls work first. Call can open a dialog with a Back entry and restore the original scroll position. Keep all four provider routes in step with the contact page. |
| Motion | `components/MotionSwitch.astro`, `scripts/motion.ts` and `styles/motion.css` respect the visitor’s motion preference. `chapters.ts` and `switch.ts` handle explicit choices on the homepage. `momentum.ts` eases large desktop wheel gestures on the homepage when motion is enabled. Scrolling does not select examples or hold content in place. |
| Opening and return | `components/home/Opening.astro` and `styles/home.css` handle the city photograph and its one-time entrance. The four service shortcuts and the list below them are ordinary links. |
| Services | `content/services.ts` and `content/answering.ts` supply `pages/[service]/index.astro` and `pages/[service]/[guide].astro` through `content/site.ts`. The two routes share `layouts/DetailLayout.astro` for questions and next steps. See `components/DivisionPage.astro`, `components/divisions/` and `components/guides/`. Keep the provider, ongoing support, example and preparation for a call consistent with the source register. |
| Service examples | `components/divisions/MonitoringDivision.astro` keeps `#response` and the three `#alarm-*` fragments in the written shop example. `SafetyDivision.astro` uses the check-in instructions in `content/services.ts`. `AnsweringDivision.astro` pairs the service title with the provider phone number and city directory link. |
| Photo previews | `components/Header.astro` pairs the desktop links with four local photographs. `scripts/choices.ts` handles hover and focus on the Security systems page. All links navigate directly on touch. |
| Missing page | `pages/404.astro` uses `scripts/fob.ts` with the original WebGL renderer and still images for reduced motion or unavailable WebGL. |
| Camera controls | `components/guides/Entrance.astro` supports a slider, arrow keys and two exposure buttons. `scripts/property.ts` handles play, pause, replay and recovery on the remote video page. |
| Existing customers | `components/utility/legacyContacts.ts`, `ProviderFinder.astro`, `Lookup.astro` and `scripts/lookup.ts`. Check city, provider, aliases and phone digits. Keep the direct login address out until the owner verifies the portal. |
| Locations | `pages/answering/locations/[...market].astro` shares the inventory and loads the directory and city styles separately from the guides. See `components/AnsweringDirectory.astro`, `MarketPage.astro`, and `content/market-contacts.ts`. Keep an existing customer's team ahead of new enquiries. |
| Contact | `pages/contact.astro` and `scripts/directory.ts`. Direct phone links remain available when copying is unsupported or fails. Provider IDs support direct links to each number. |
| Quote | `pages/quote.astro` and `content/site.ts`. The six service keys are `security`, `monitoring`, `answering`, `safety`, `equipment` and `unsure`. A recognised `market` can select the local answering contact. Fields start disabled. Only the service radio has a name. Submission stays in memory, including validation, preview, editing and Clear. Never put personal details in the URL. |
| Routes and search | `content/site.ts`, `search.ts`, `shares.ts` and `layouts/BaseLayout.astro`. Root `tests/route-inventory.ts` independently checks [page coverage](page-coverage.md). Follow [search testing](search.md) for the isolated proposed-origin build. |

## Local state and boundaries

Two optional session keys are used. `prestige:light` remembers the opening exposure. `prestige:motion` records a per-tab motion override. The Call dialog stores an index, scroll offset and flag in browser history. Quote details stay on the page. Calls and copying are deliberate user actions. No personal data belongs in the review media.

Keep both the site and the [allowlisted gallery server](../scripts/serve-review.mjs) bound to loopback. The review player has access only to selected files and the named local comparison clips. Keep `docs/` and `references/` out of `public/`. Robots and per-page metadata discourage indexing. See [client decisions](client-review.md), [migration](seo-migration.md) and [asset rights](../assets/production-manifest.md) before any release.
