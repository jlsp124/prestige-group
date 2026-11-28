# Private direction studies

Open `index.html` from this directory on the working machine. The gallery links to three standalone studies with responsive layouts and native service disclosures. The quote and support affordances land at explanatory study anchors. The implementation phase will replace these with dedicated routes.

On a fresh clone, first run `python experiments/direction/prepare_media.py` from the root with Pillow installed. It downloads the listed rights-verified photographs in [the asset manifest](../../assets/README.md), writes local WebP crops and optionally recovers the original small client mark if the source inventory is present. Restore the ignored client file and run `python client-brief/extract.py` first to see that mark. Browser previews load local files only.

The concept typography uses the candidate Archivo and Public Sans fonts from the [typography lab](../type/). The full site will be checked separately with real route content, keyboard support, mobile navigation, reduced motion and the Taste finish gate.
