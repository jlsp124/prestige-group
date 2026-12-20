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

### Repeating a first visit

The three repetitions in the load test create fresh browser contexts. To include the cost of opening an entirely new browser process, run the load probe once from each build with separate report names. This example starts in Regina. Swap the entries to start at home. Close the PowerShell session afterward or clear these four variables before a complete audit.

```powershell
$env:PERF_MODES = 'mobile'
$env:PERF_ROUTES = '/answering/locations/regina/,/'
$env:PERF_REPORT = 'regina-first'
$env:PERF_RUNS = '1'
node scripts/profile-load.mjs
```

Each report in `cook/checkpoints/local` records the `input` entries of each visit. For Call, find the entry with `action` set to `call` and `event` set to `click`. The separate `INP` field covers the entire visit. The [paired test](../docs/optical/review.md#paired-mobile-launches) alternated order across eight fresh launches per version. The same command with a single path checks a direct arrival from an empty browser.

## Local design review

Use the preview at 4321 and start `node scripts/serve-review.mjs` in a separate terminal. Visit [the gallery](http://127.0.0.1:4322/) or [compare gestures](http://127.0.0.1:4322/docs/optical/motion.html#menu). Run `node scripts/check-review.mjs`. The check verifies the server boundary, media, gallery controls, study references, matching local URLs, timing and accessibility. The optional `node scripts/check-playback.mjs` plays both silent walkthroughs to the end in the gallery at normal speed. It checks chapter order, samples the visible frames about five times a second for blank images and records the decoder's dropped-frame count. Allow the combined duration of the two movies. Use the argument `desktop` or `phone` to run one film. On a fresh checkout, the player shows only the Prestige recording alongside instructions for visiting the live site. In the original workspace it also compares local source clips. These files stay under the ignored `references/captures/` directory.

### Repeat the captures

No recording, reference or design kit is needed to build the site. The full film export uses local FFmpeg with libx264 and a Chromium browser with H.264 support. Use the default installed Chrome on Windows. The recording helper opens a new context and prevents non-local requests. Mock worksheet values use a reserved test address. Capturing the two sessions as high-quality JPEGs needs several GB free. Run the following on an idle host. The optional comparison needs both named editions.

```powershell
node scripts/review-site.mjs candidate
node scripts/compare-pages.mjs previous candidate
node scripts/capture-site.mjs http://127.0.0.1:4321/ cook/checkpoints/local/states
$env:FILM_FORMAT = 'jpeg'
node scripts/walkthrough.mjs candidate
node scripts/encode-films.mjs candidate
```

Set `FFMPEG` to the local executable's absolute path if absent from PATH. Review the two reports, timings, stills and films in `cook/checkpoints/local/review/candidate/`. The encoder preserves real timing, removes blank white startup frames and resamples at 60 fps. It does not invent intermediate motion. The phone image is recorded at 2×. When replacing the **tracked** private review material deliberately, use `node scripts/prepare-review.mjs candidate candidate` and repeat the gallery test. The gallery exporter accepts complete captures, both films and an error-free state report. Take state screenshots at double density and use a tap for phone controls. Setting `REVIEW_STATES_ONLY=1` skips duplicate long JPEGs when `review-site.mjs` has already captured the pages. The before images are from the archived December 11 build at `017409c`. The original workstation has these in `cook/checkpoints/local/states-before`. A new clone keeps the selected JPEGs under `docs/optical/before/`. No checkout of an old version over the working directory is needed.
