# Client review source

The byte-for-byte preserved file lives locally in `client-brief/original/Prestige-Group-Website-REVIEW.html`. Its SHA-256 is:

```
3ac26e347916ed269593f8cfbd76bc41749b9bc3095b845f2ebb08763e82725c
```

The file is a review wrapper containing 23 standalone HTML documents in a JSON object. The wrapper supplies the page order, a draft-review selector and a notes panel. Its iframe intercepts internal navigation and disables contact actions for review. The source, project brief and extracted material are ignored by Git and excluded from build inputs.

From the repository root, run `python client-brief/extract.py` after restoring the preserved source to its expected path. The extractor reads the JSON data without executing review scripts. It writes the exact page HTML, body text and inline CSS, along with structured metadata, navigation, headings and asset links, to the local `client-brief/extracted/` directory. See [the coverage plan](../docs/page-coverage.md) for the corresponding concept routes and editorial decisions.
