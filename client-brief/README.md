# Client review source

The original review file belongs in the ignored path `client-brief/original/Prestige-Group-Website-REVIEW.html`. It was absent from the December 20 checkout. The redesign used the [23-page inventory](../docs/page-coverage.md), the [earlier comparison](../docs/content-parity-review.md) and the [updated public evidence](../research/optical-business.md). A new comparison with the original is still outstanding.

The extractor expects the following previously recorded SHA-256.

```
3ac26e347916ed269593f8cfbd76bc41749b9bc3095b845f2ebb08763e82725c
```

The file is a review wrapper containing 23 standalone HTML documents in a JSON object. The wrapper supplies the page order, a draft-review selector and a notes panel. Its iframe intercepts internal navigation and disables contact actions for review. The source, project brief and extracted material are ignored by Git and excluded from build inputs.

From the repository root, run `python client-brief/extract.py` after restoring the preserved source to its expected path. The extractor reads the JSON data without executing review scripts. It writes the exact page HTML, body text and inline CSS, along with structured metadata, navigation, headings and asset links, to the local `client-brief/extracted/` directory. See [the coverage plan](../docs/page-coverage.md) for the corresponding concept routes and editorial decisions.
