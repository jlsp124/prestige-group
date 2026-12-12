# Verification

Use Node.js 24, npm and a local checkout. On Windows the default tests use installed Chrome. Set `PRESTIGE_TEST_BROWSER` to a Chromium executable if desired. On Linux install the Playwright browser for the project, including required OS packages. The second engine requires Playwright WebKit.

```powershell
npm ci
npx playwright install webkit
npm run check
npm run build
npm test
$env:PRESTIGE_TEST_ENGINE = 'webkit'
npm test
Remove-Item Env:PRESTIGE_TEST_ENGINE
```

The normal suite serves its own copy of dist on loopback port 4395. It blocks external navigation. The quote checks use dummy entries and inspect requests, URL, cookies and storage in an isolated context. The support check verifies the two phone fallbacks and the Amtrak public site without visiting the sign-in endpoint.

## Extended checks

Keep the Astro preview from [the README](../README.md) running on 4321. In another PowerShell session, run the following at the project root. Type stripping in Node 24 allows the accessibility sweep to use the TypeScript inventory directly.

```powershell
$url = 'http://127.0.0.1:4321/'
node scripts/check-layout-matrix.mjs $url cook/audits/local/matrix.json
node scripts/check-access.mjs $url cook/audits/local/access.json
node scripts/check-lens.mjs $url cook/audits/local/lens.json
node scripts/check-lens.mjs $url cook/audits/local/visible.json --after-paint
node scripts/profile-entrance.mjs $url cook/audits/local
node scripts/check-text-contrast.mjs $url
node scripts/profile-scroll.mjs $url cook/audits/local/scroll
node scripts/measure-preview.mjs $url cook/audits/local/performance.json
node scripts/capture-site.mjs $url cook/stills/local
node scripts/record-opening.mjs $url cook/recordings/opening
node scripts/record-surfaces.mjs $url cook/recordings/local
node scripts/capture-motion.mjs $url cook/stills/response
```

These scripts use local, isolated browser contexts. Run timing without parallel builds or extra browser sessions. The accessibility sweep checks 31 routes, doubled text and every mobile-menu link in both motion preferences. The lens test holds the image requests, checks the position of Skip intro and exercises the menu. It also checks the diagram labels at normal and doubled text size. Run the default as an early input stress case and --after-paint for a tap after Chrome reports first contentful paint. Entries below the browser threshold can be absent.

The contrast test samples selected text over its actual background. The two scroll probes measure animation frame gaps during the opening and the station story. The cold-load test reports transferred bytes, the selected image, LCP, CLS, time to the end of the name reveal and Event Timing samples. These are lab diagnostics. Test real phones, keyboard-only users and assistive technology with the target audience as well.

The short opening uses a warmed graphics stack and a fresh browser context. The two walkthroughs record a bandwidth-limited first load, then ordinary navigation. Use the timeline beside the WebM files to check each stop. The review MP4s were encoded at native size with H.264 and the initial blank or partially sized browser frames removed. The capture-motion script also emits stills and a JSON file with actual observation times. Its nominal frame labels may differ from the elapsed time on a slow host.

Raw output stays under ignored folders. Curated Prestige-only visuals and a concise results file are included in the review. Keep reference captures, recordings of other sites, personal data, browser profiles and client material out of the build. The GitHub workflow is manual and has no deployment step. [Measured results](evidence.md)
