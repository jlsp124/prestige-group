# Deployment boundary and handoff

## Current preview

The site builds to ordinary HTML, CSS, JavaScript and media in `dist`. The Astro preview binds to [127.0.0.1:4321](http://127.0.0.1:4321/). The preview has no public canonicals, disallows crawlers and adds noindex and nofollow to every page. Its sitemap and metadata use the local origin. Restrict access to the machine. Never rely on a crawler rule for confidentiality.

## Local configuration check

Run `npm run build` and then `npm run audit:search` from the project root. The second command tests both modes, using the reserved `https://prestige.example.invalid` for the publication example. The private preview is compared byte for byte before and after the test on its homepage. No live search engine or domain is contacted.

[Target selection](../config/target.mjs) reads process environment at Astro configuration time. Unset variables or `PRESTIGE_INDEXING=preview` always select loopback, including when a hostname is present. Only `PRESTIGE_INDEXING=production` and a plain, explicit HTTPS `PRESTIGE_SITE_URL` together select release metadata at build time. The output goes to the ignored `cook/checkpoints/local/release/`. The smoke test overrides that directory with the equally private `cook/checkpoints/local/metadata-test/`. Exclude both from any default deployment job.

This is a testable publication configuration, with no authority to release. The 404 page remains excluded. Approve the domain, all entity and location claims, share artwork, crawler policy, quote workflow and contact routes first. The [search report](search.md) records the content and metadata gates.

Versioned inputs are `config/`, `src/`, `public/`, the lockfile and Astro configuration. Raw client materials, production studies, test records and reference captures have no role in the static export.

## Hosting and CI

The private GitHub repository contains a manually dispatched, read-only Actions workflow for dependency installation, Astro check/build and Chromium tests. It can be run after confirming available hosted runner usage. Local test evidence is available now.

Private Pages publication requires an eligible GitHub Enterprise Cloud organization. The current private user repository is used for collaboration. The review site stays on loopback. A later, sanitized public export would require an approved name, content, asset list, and explicit publication decision. [GitHub Pages access control](https://docs.github.com/en/organizations/managing-organization-settings/managing-the-publication-of-github-pages-sites-for-your-organization)

This build assumes origin-root hosting for simple route and asset paths. A GitHub Pages project-subpath export would need a base-path adaptation and a repeat of the route, asset and sitemap checks. Prefer approved root-domain hosting for eventual redirects. [Astro GitHub Pages guide](https://docs.astro.build/en/guides/deploy/github/)

## Before launch

- Terry confirms the production mark, legacy identity wording, legal entity, genuine photos, regional offices and service claims.
- The service team verifies support routing, emergency wording where relevant, and continued access to the legacy client portal. Keep direct sign-in off until the hostname and certificate are verified.
- Select the final domain, approve privacy and inquiry policies, and connect a quote endpoint with final consent language and verified delivery. Only then remove demonstration behavior and private indexing settings.
- Confirm final URLs and structured data, review the [proposed SEO migration](seo-migration.md), test rollback and verify ownership before altering old domains.
- Complete the release pass on iOS Safari and other agreed devices, review the test results and collect field performance after launch.
