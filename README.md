# Prestige Group

An Astro preview for security installation, alarm monitoring, telephone answering and workforce safety. There are 30 content routes and a custom 404. Each page gives people a way to reach a service team. A project worksheet lets them prepare for a call without sending their details.

[Local preview](http://127.0.0.1:4321/) · [Current design](DESIGN.md) · [Project record](REDESIGN.md) · [Client decisions](docs/client-review.md)

The [original review gallery](http://127.0.0.1:4322/), [menu study](http://127.0.0.1:4322/docs/optical/motion.html#menu), [desktop film](docs/optical/films/desktop.mp4), [phone film](docs/optical/films/phone.mp4) show the 20 December design.


## Run the local preview

Use Node 24 with npm in the project root. For a fresh checkout, install the locked dependencies, build and serve over loopback.

```powershell
npm ci
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
```

Open [the website](http://127.0.0.1:4321/), [all services](http://127.0.0.1:4321/#services), [customer support](http://127.0.0.1:4321/support/) or the [project worksheet](http://127.0.0.1:4321/quote/). On an eligible device the city photograph settles once per tab. For a motion preview, select **Motion off** in the opening or footer. The control changes to **Motion on**. Select it again to switch off. The page respects the system preference on a fresh visit. Slow connections and low-power devices can still get the static version.

## Review the earlier motion studies

In another terminal, start the local gallery.

```powershell
node scripts/serve-review.mjs
```

[Review the desktop walkthrough](http://127.0.0.1:4322/docs/optical/index.html#desktop) or the [phone walkthrough](http://127.0.0.1:4322/docs/optical/index.html#phone). Each has 33 chapters. Switching screens keeps your place in the current chapter. **Related motion study** opens the comparison for that moment. **Read the walkthrough** gives a written description and study link for every chapter.

The [motion library](http://127.0.0.1:4322/docs/optical/motion.html) gives the production URL, gesture, timing, award evidence and Prestige adaptation. In the original workspace, **Play together** compares both sides. Another checkout retains the Prestige footage, source links and observations. Reference footage stays in the original ignored research folder. No gallery files go into the site build.

### Interactions retained from the studies

| On the site | What to watch in the studies |
| --- | --- |
| Open Services and move from a name to its photograph. Close it before the last row settles. | [The cross and curved edge](http://127.0.0.1:4322/docs/optical/motion.html#menu) · [Paired names and photographs](http://127.0.0.1:4322/docs/optical/motion.html#pair) · [Reversing the motion](http://127.0.0.1:4322/docs/optical/motion.html#close) |
| Move down through the four services, follow a call and open a question. | [Photo list](http://127.0.0.1:4322/docs/optical/motion.html#compare) · [After hours](http://127.0.0.1:4322/docs/optical/motion.html#path) · [Question and answer](http://127.0.0.1:4322/docs/optical/motion.html#question) |
| Change an access card, open a city and choose an urgent call. | [Access cards](http://127.0.0.1:4322/docs/optical/motion.html#passes) · [Street engraving](http://127.0.0.1:4322/docs/optical/motion.html#city) · [Two call paths](http://127.0.0.1:4322/docs/optical/motion.html#voice) |

Use `npm run dev` for changes. The production assets, self-hosted type and licence notices are checked in. The original client file, third-party research captures and render workspaces are excluded. Blender is only needed to re-render artwork.

## Verify

```powershell
npm run check
npm run build
npm test
```

[Browser prerequisites and extended checks](tests/README.md) · [Results and limits](tests/evidence.md) · [Source page coverage](docs/page-coverage.md)

## Handoff

- [Architecture](docs/architecture.md), [visual system](DESIGN.md), [component rules](design-system/production.md), [motion](docs/motion.md) and [retired mark](assets/identity/optical/README.md)
- [Research and disputed facts](research/optical-business.md), [writing](docs/editorial.md), [journeys](docs/visitor-journeys.md), [asset sources](assets/production-manifest.md) and [rendering](experiments/optical/README.md)
- [Reference studies](research/optical-production.md), [gestures](research/optical-gestures.md), [revision evidence](docs/optical/review.md) and [design checker](docs/optical/taste.md)
- [Search](docs/search.md), [migration](docs/seo-migration.md), [accessibility](docs/accessibility.md), [performance](docs/performance.md) and [deployment boundary](docs/deployment.md)

The portal certificate check failed during review. Account help leads to the providers while the owner verifies sign-in. The existing [Pages preview](https://jlsp124.github.io/prestige-group/) is public and asks search engines to keep it out of results. Keep source briefs and review captures out of the export. A production launch, live redirects, collection of customer data and changes to physical signage require separate decisions.

[Earlier camera version](docs/preview/README.md) · [Daylight version](https://github.com/jlsp124/prestige-group/tree/fb98dbc32d9625747d6342e20bc940d039c6aa41)
