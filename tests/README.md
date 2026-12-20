# Verifying the private build

Use Node.js 24 and npm. Run in the root with the default preview configuration. Leave both `PRESTIGE_INDEXING` and `PRESTIGE_SITE_URL` unset. Commands below use PowerShell. Keep browser downloads, screenshots of tests and raw reports inside the ignored local workspace.

```powershell
$lab = New-Item -ItemType Directory -Force -Path cook/checkpoints/local
$env:PLAYWRIGHT_BROWSERS_PATH = Join-Path $lab.FullName 'browsers'
$env:ASTRO_TELEMETRY_DISABLED = '1'
npm ci
npx playwright install chromium webkit firefox
npm run check
npm run build
npm test
$env:PRESTIGE_TEST_ENGINE = 'webkit'
npm test
$env:PRESTIGE_TEST_ENGINE = 'firefox'
npm test
Remove-Item Env:PRESTIGE_TEST_ENGINE
```

The first pass uses the installed Chrome channel on Windows outside CI. Set `PRESTIGE_TEST_BROWSER` to the full path of a Chromium executable to override that. Other systems need the Playwright browsers and OS dependencies. The scenarios use one isolated server on 127.0.0.1 port 4395 and must run sequentially. The static tests check the 23 source routes, seven extra routes, 404, export boundaries and representative asset sizes. The browser checks use synthetic data, block external requests, inspect history and verify the absence of quote requests and saved contact details.

## Inspect the built pages

Keep `npm run preview -- --host 127.0.0.1 --port 4321` running in a second terminal. Use the first terminal for the checks. Rebuild after source edits. Do not rebuild while a scan is running.

```powershell
npm run audit:routes
npm run audit:search
npm run audit:layout
npm run audit:access
npm run audit:contrast
npm run audit:performance
```

- [Preview checks](../scripts/check-preview.mjs) inspect the actual built server with and without trailing slashes, intact service choices and branded errors.
- [Search](../docs/search.md) reads the HTML and browser text with styling, scripts and media blocked. A separate build uses a reserved invalid domain in the ignored test folder to exercise the production switch. No submissions.
- [Layout and accessibility](../docs/accessibility.md) cover three engines, phone and wide layouts, text changes, real browser zoom, keyboard traversals, menu taps, axe, contrast and device or network fallbacks. The zoom probe creates a temporary Chromium profile with a local extension for tab zoom. It does not install an extension in a personal browser. On both sweeps `AUDIT_BROWSERS` accepts a comma-separated subset of `chromium,webkit,firefox` for debugging the matrix or reflow. Zoom, axe, contrast, focus and resilience use Chromium.
- [Performance](../docs/performance.md) uses separate static bundle, load, background activity and scroll probes. Run this alone. The lifecycle probe starts an isolated local testing browser so it can observe real hidden-tab behaviour. Browser downloads and raw outputs remain in `cook/checkpoints/local/` with the setup above.

Read the cases and the manual-review items. Automated results alone never approve a launch. Use physical phones, screen readers and representative customers before release. Keep genuine customer data, any client originals, reference site material and browser profiles out of commits. There is no deployment step.
