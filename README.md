# Prestige Group

Private Astro website for security systems, monitoring, telephone answering and workforce safety. The current design opens with an original Blender camera and four direct service choices. The site includes 30 content pages and a custom 404.

[Desktop and phone review](docs/preview/README.md) · [Delivery report](cook/final-report.md) · [Client approvals](docs/client-review.md)

![Prestige Group desktop opening](docs/preview/1440-home.jpg)

## Local preview

Use Node 24 and npm. Run the following in the project root.

```powershell
npm ci
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
```

Open [the website](http://127.0.0.1:4321/), [the four service links](http://127.0.0.1:4321/#services), [customer support](http://127.0.0.1:4321/support/) or [the quote preview](http://127.0.0.1:4321/quote/). A fresh browser tab shows the first entrance. A return to home in that tab skips it. The form is a local exercise. It cannot contact a service team. Customers can use the provider phone numbers.

For development use `npm run dev`. Build inputs include all required media, fonts and licence notices. The original client review, working files and third-party captures are excluded. Blender is only needed to change the camera.

## Verification

```powershell
npm run check
npm run build
npm test
```

[Browser setup and extended checks](tests/README.md) · [Measured evidence](tests/evidence.md) · [Existing review coverage](docs/page-coverage.md)

## Development and handoff

- [Architecture](docs/architecture.md), [active visual system](design-system/production.md), [motion behaviour](docs/motion.md) and [camera generation](experiments/infrared/README.md)
- [Original and licensed assets](assets/production-manifest.md), [business verification](research/infrared-providers.md) and [design research](research/infrared-direction.md)
- [Approved brief](cook/BRIEF.md), [comparison frames](cook/SHOTS.md) and [review decisions](cook/ROUNDS.md)
- [Legacy URL mapping](docs/seo-migration.md), [launch review](docs/client-review.md) and [deployment boundary](docs/deployment.md)

The published Four Star portal address failed HTTPS trust checks during review. The private site routes client login enquiries to the two providers’ phone numbers and Amtrak’s official site. The portal owner needs to verify access before direct sign-in is restored.

This branch is for private review. The original daylight implementation remains available at [fb98dbc](https://github.com/jlsp124/prestige-group/tree/fb98dbc32d9625747d6342e20bc940d039c6aa41). Its prior experiments and audit notes are historical material.
