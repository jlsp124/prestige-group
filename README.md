# Prestige Group website concept

A working private concept for Prestige Group. It covers security installation, alarm and video monitoring, live telephone answering, and workforce safety, with dedicated quote and support routes.

## Open the local preview

Use Node.js 24 from the project root.

```powershell
npm ci
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
```

Open [the homepage](http://127.0.0.1:4321/). The server serves the built files from `dist`. The quote page demonstrates validation and an editable local preview. It does not contact a provider or persist the input.

## Verify the build

```powershell
npm run check
npm run build
npm test
```

See [test setup and evidence](tests/README.md) for the Windows Chrome and WebKit options. GitHub Actions is configured for manual verification. The public website and customer-facing integrations have a separate readiness checklist in [deployment](docs/deployment.md).

[Architecture and route model](docs/architecture.md)

## Review the design

- [Final screenshots, walkthroughs and independent review](cook/final-report.md)
- [Client source handling](client-brief/README.md) and [23-page coverage plan](docs/page-coverage.md)
- [Creative direction and approval checkpoint](cook/BRIEF.md)
- [Open the direction studies](experiments/direction/index.html) and [compare the typefaces](experiments/type/index.html)
- [Website design system](design-system/production.md), [motion](docs/motion.md), and [production assets](assets/production-manifest.md)
- [Research index](references/README.md) and [decision log](docs/decisions.md)
- [Section and control provenance](research/implementation-provenance.md) and [Reanimate frame evidence](research/reanimate-workflow.md)
- [Discovery checkpoint](docs/checkpoint.md)
- [Provisional SEO migration](docs/seo-migration.md)
- [Items for client review](docs/client-review.md)

The original client review, raw extracts, and third-party browser captures are kept locally outside Git. The app build uses typed editorial content and a fixed public asset directory. The HTML studies have separate local asset setup instructions.
