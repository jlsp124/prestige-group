# Working on Prestige Group

Astro generates 30 ordinary pages and a custom 404. The app has no account, API, tracking script, live feed, microphone, map service or quote endpoint. It serves its own media and typefaces. Use the [root setup](../README.md) and [browser instructions](../tests/README.md).

| Change | Start here |
| --- | --- |
| Header, contact sheet, footer and logo | `src/components/Header.astro`, `Brand.astro`, `Footer.astro`, `src/styles/site.css`, `src/layouts/BaseLayout.astro`. Keep the phone sheet destinations and dialog fallback consistent with the page routes. |
| Home | `src/pages/index.astro`, `Camera.astro`, `DivisionIndex.astro`, `src/styles/home.css`, `src/scripts/optics.ts`, `optical-light.ts` and `glass.frag`. Server HTML owns links and the title. |
| Services | `src/content/services.ts` and `answering.ts` feed the dynamic route and `DetailLayout.astro`. `DivisionPage.astro` selects an overview in `components/divisions`. The stylesheet for each family lives in `src/styles`. |
| Station | `StationStory.astro` holds all articles, links and fallback art. `station-story.ts` handles loading, pointer, visibility, fragments and restoration. `station-render.ts` projects land and draws a single arc. `scripts/build-station-assets.mjs` shares that projection for static art. |
| Existing customers | `src/components/utility/legacyContacts.ts` supplies four providers. `ProviderFinder.astro` matches city, provider, account aliases and phone digits. The login section links to provider help while the direct address fails trust checks. |
| Locations | `AnsweringDirectory.astro` provides search and the complete list. `MarketPage.astro` serves the directory and twelve regional pages. Preserve the existing customer route before new service on a city page. |
| Quote | `src/pages/quote.astro` accepts only service keys `security`, `monitoring`, `answering` or `safety` in the query. The preview has no submitted field names. Fields start disabled. The local listener validates and displays a summary, and Clear removes it. Never place visitor data in the URL. |
| Inventory | `src/content/site.ts` supplies the site inventory. `tests/route-inventory.ts` independently checks [source coverage](page-coverage.md). The sitemap is loopback by default. |

The only first-party session marker is `prestige:glass` for the opening. It contains no form values. Robots and per-page metadata discourage indexing. Keep the repository private and bind the preview to loopback. A separate hosting, privacy and domain decision is needed before any release. See [client review](client-review.md), [migration](seo-migration.md), [motion](motion.md) and [assets](../assets/production-manifest.md).
