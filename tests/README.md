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
node scripts/check-lens.mjs $url cook/audits/local/contrast.json
node scripts/check-text-contrast.mjs $url
node scripts/profile-scroll.mjs $url cook/audits/local/scroll
node scripts/measure-preview.mjs $url cook/audits/local/performance.json
node scripts/capture-site.mjs $url cook/stills/local
node scripts/record-surfaces.mjs $url cook/recordings/local
node scripts/capture-motion.mjs $url cook/stills/response
```

These scripts use local, isolated browser contexts. Run timing separately from parallel builds or extra browsers. The response capture is now on Monitoring. The accessibility sweep checks 31 routes, zoom and every mobile-menu link in both motion preferences. The lens check samples the backgrounds under text while excluding the text ink and its underline. The profiling script logs animation frame intervals and Long Animation Frame observations across six passes with emulated touch. The walkthrough records an intentionally bandwidth-limited initial load.

Raw output stays under ignored folders. Curated Prestige-only visuals and a concise results file are included in the review. Keep reference captures, recordings of other sites, personal data, browser profiles and client material out of the build. The GitHub workflow is manual and has no deployment step. [Measured results](evidence.md)
