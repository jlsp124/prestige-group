# Deployment boundary and handoff

## Current preview

The concept builds to ordinary HTML, CSS, JavaScript and images in `dist`. Run the local Astro preview bound to `127.0.0.1` using the instructions in the README. The build's preview pages carry `noindex, nofollow` and its robots file disallows crawling. The sitemap only contains the 30 intentional routes and uses the preview origin by default. Canonical tags appear for routes built against an explicitly configured non-local `PRESTIGE_SITE_URL` origin.

Versioned site inputs are `src/` and `public/`, plus the approved font binaries imported by the global stylesheet. The raw client HTML, extracts, comparison captures and review artifacts are independent of the website build.

## Hosting and CI

The private GitHub repository contains a manually dispatched, read-only Actions workflow for dependency installation, Astro check/build and Chromium tests. It can be run after confirming available hosted runner usage. Local test evidence is available now.

Private Pages publication requires an eligible GitHub Enterprise Cloud organization. The current private user repository is used for collaboration. The review site stays on loopback. A later, sanitized public export would require an approved name, content, asset list, and explicit publication decision. [GitHub Pages access control](https://docs.github.com/en/organizations/managing-organization-settings/managing-the-publication-of-github-pages-sites-for-your-organization)

This build assumes origin-root hosting for simple route and asset paths. A GitHub Pages project-subpath export would need a base-path adaptation and a repeat of the route, asset and sitemap checks. Prefer approved root-domain hosting for eventual redirects. [Astro GitHub Pages guide](https://docs.astro.build/en/guides/deploy/github/)

## Before launch

- Terry confirms the production mark, legacy identity wording, legal entity, genuine photos, regional offices and service claims.
- The service team verifies support routing, emergency wording where relevant, and continued access to the legacy client portal.
- Select the final domain, approve privacy and inquiry policies, and connect a quote endpoint with final consent language and verified delivery. Only then remove demonstration behavior and local indexing settings.
- Confirm final URLs and structured data, review the [proposed SEO migration](seo-migration.md), test rollback and verify ownership before altering old domains.
- Complete the release pass on iOS Safari and other agreed devices, review the test results and collect field performance after launch.
