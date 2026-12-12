# Private site architecture

Astro builds static pages at the site root. Standard anchors preserve browser history and deep links. There is no client router, public API, authentication surface or deployed form processor.

| Area | Owner and behaviour |
| --- | --- |
| Shell | `src/layouts/BaseLayout.astro` owns metadata, skip link and common navigation. `src/styles/site.css` owns tokens, fonts, focus indicators and responsive controls. |
| Home | `src/pages/index.astro`, `Camera.astro` and `DivisionIndex.astro` form the opening and four anchors. `src/scripts/optics.ts` enhances rendering. No animation controls navigation. |
| Services | `src/content/services.ts` and `answering.ts` contain typed records. `[...path].astro` emits direct pages. `DetailLayout.astro` routes to a division, market or service article. `DivisionPage.astro` composes different imagery and tasks by division. |
| Existing accounts | `legacyContacts.ts` contains the four provider records. `/support/#client-login` offers telephone help and Amtrak’s official website pending repair of the portal certificate. The historic direct URL is retained in source. |
| Locations | `MarketFinder.astro` on Answering uses province disclosures. `AnsweringDirectory.astro` on Locations lists all cities and can filter by city, province or known provider. `MarketPage.astro` handles the directory and 12 city pages. |
| Quote | `/quote/?service=security`, `monitoring`, `answering` or `safety` preselects an option. Only an allowlisted service is read. Fields have no serializable names, start disabled and are enabled after local validation and preview listeners are installed. The Clear control removes inputs and the preview. There is no outbound submission. |
| Coverage | `src/content/site.ts` supplies the 30-page inventory and sitemap. `tests/route-inventory.ts` separately derives expected source coverage from the [client mapping](page-coverage.md). The 404 is a separate recovery page. |

The quote workflow does not depend on the home session marker. The working site loads only local assets and typefaces. Photos have dedicated narrow crops. The camera has four responsive sizes. Lens frames are opportunistic. [Asset manifest](../assets/production-manifest.md)

Preview robots disallow crawling, pages have noindex and nofollow, and the sitemap uses a loopback origin by default. These settings are crawler instructions only. Keep the repository private, bind previews to loopback and exclude client materials. No public build is approved. [Deployment requirements](deployment.md) · [Legacy route inventory](seo-migration.md)
