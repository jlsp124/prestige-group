# Website architecture

The site uses Astro static output and TypeScript. Static output suits a site with repeatable service, market and company information, including direct visits to deep legacy destinations. Astro shares the header, footer and page layouts across those routes. The browser receives ordinary pages. Small scripts handle the mobile disclosure, response scene and local quote preview.

```mermaid
flowchart LR
    H["Homepage"] --> S["Service index"]
    S --> D["Four division pages"]
    D --> T["Service details"]
    H --> A["Answering locations"]
    A --> C["12 city pages"]
    C --> P["Provider contacts"]
    H --> G["Our companies"]
    G --> P
    T --> Q["Editable quote demo"]
    C --> Q
    P --> L["Shared legacy client portal"]
```

## Content and rendering

- `src/content/services.ts` holds the service and division records. `src/content/answering.ts` holds the answering pages and published city records. Shared types describe related links, asset keys, and which draft identifier a page covers. The source identifiers are build evidence and stay out of the generated text.
- `src/content/site.ts` combines that data into the page inventory. The catch-all page emits the typed detail routes through static paths. Contact, quote, support, companies and the recovery page have dedicated templates.
- The same inventory generates `/sitemap.xml`. Canonical URLs are conditional on a supplied non-local origin. Preview metadata and the robots file discourage indexing until release.
- The photo component serves distinct wide and phone crops from `public/images/`. The main compact photo has a typed AVIF alternative and a WebP fallback. Image dimensions and factual descriptions live in `src/content/images.ts`.

## Inputs and verification

Quote validation and its request details live in the open page. The form omits serialized field names, remains inert without JavaScript and has no submission service. Regional contact information and the legacy portal are published links. The [deployment handoff](deployment.md) covers the separate decisions required for public hosting, authorizing a real form, and preparing the redirect rules.

The three static checks cover draft-page identity, output exclusions and hero photo budgets. The browser suite checks actual routes, anchors, image headers, metadata, mobile, keyboard, state changes and no-send behavior. The extended matrix checks every content route at every requested width in both browser engines. See [browser evidence](../tests/evidence.md).
