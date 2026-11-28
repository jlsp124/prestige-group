# Local verification

Run the checks from the project root after installing dependencies.

```sh
npm run check
npm run build
npm test
```

The static tests inspect `dist/`. Browser tests serve the same files from their own loopback server at `http://127.0.0.1:4395`, so the Astro review preview can stay open. The Windows configuration uses Chrome by default. On other platforms, install the Playwright browser with `npx playwright install chromium`. Set `PRESTIGE_TEST_ENGINE=webkit` to use WebKit, and set `PRESTIGE_TEST_BROWSER` to the path to a compatible installed executable if needed. Keep test traces local because they can show the contents of the private concept.

The quote test uses example data and checks the browser location, initiated requests, browser storage and cookies after submitting. The portal check inspects the href without opening the portal. The responsive and accessibility tests cover representative interactions and routes. Browser instrumentation comes from Playwright, and axe runs its WCAG A and AA rules in the tested render.

The manual GitHub Actions workflow runs the same static and Chrome checks. It has read-only repository access and no deployment step. A local pass is sufficient to review the private concept without consuming Actions minutes.

See [browser verification](evidence.md) for test scope, observed results and local timing measurements.
