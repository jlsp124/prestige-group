# Prestige Group typography study

[Open the local comparison](../experiments/type/index.html) in Chrome, Edge or another modern browser. It reads the text, styles and six redistributable fonts from disk. Change the headline or weight and tracking to apply the same treatment to every face. Each specimen includes draft and public service vocabulary, a body paragraph, navigation labels, a dummy phone number, a field and an action. The form controls are a local display sample.

## Matched comparison

The fixed scenario uses the review headline, “We install it. We monitor it. We answer.” Body size and leading are 16 px and 1.52. Display size ranges from 30 to 60 px with 1.02 leading. The default uses 600 with −0.035 em tracking. The alternate treatments use 450 with natural tracking and 700 with −0.05 em. The long answering and installation labels test tighter heading measures. Every face shares the same content, font sizes, panel widths, spacing and palette. The body measure caps at 45ch, so its pixel width varies with each face’s zero glyph.

| Typeface | Draft headline at 768 / 1440 | Body lines at 768 | CTA at 1440 | Matched-study observation |
|---|---:|---:|---:|---|
| Archivo | 2 / 2 | 3 | 132 px | Leads the display comparison on fit. Compact forms leave room for the real service labels. Check small copy at 400 in the actual design if one family serves every role. |
| Manrope | 3 / 2 | 3 | 136 px | Rounded shapes make a softer study. A plausible display alternate when the measure gives it two lines. |
| Inter | 3 / 3 | 4 | 136 px | A legible UI baseline. At 768 and 1440 the same headline needs more height, which changes the relationship between text and photograph. |
| Public Sans | 3 / 2 | 3 | 134 px | Reads quietly in the paragraph and labels with a compact button. Compare against Archivo for body/UI beside Archivo display. |
| Space Grotesk | 3 / 3 | 4 | 138 px | Has more character in letters and numerals. It takes the most room in the test CTA and needs more headline height at this measure. |
| IBM Plex Sans | 3 / 2 | 3 | 132 px | A practical body/UI alternate. At natural display tracking it kept the answering headline to two lines at 1440. |
| General Sans | 3 / 3 | 3 | 136 px | A balanced additional study. At the common settings it offers less usable headline width than Archivo and carries narrower distribution rights. |

At 320 px every face gave the draft headline three lines and the 16 px body four lines. At 390 px every face gave the draft headline two lines and the body three lines. At 768 px, Archivo also gave the answering headline two lines at the default tracking. At natural tracking that label took three lines in every face at that width. Those results apply to the lab’s measures. Test actual line breaks once photography and the grid are in place.

Advance Archivo for the display composition. Compare the single-family Archivo system with Archivo plus Public Sans body/UI on the approved direction. Choose at one phone and one desktop width after examining the actual copy, small-text rendering and whether the second font improves reading enough to justify another request. Start with the default 600 weight and widen the heading measure before tightening tracking when a phrase breaks poorly. In customer-support and contact UI, test tabular figures with verified real numbers when routes are approved.

## Font sources and licence

The supplied six are unchanged Latin WOFF2 files served by Google Fonts. Each accompanies its own SIL Open Font License 1.1 text and notices. The lab totals 202,548 bytes of OFL font binaries for comparison. The main website should load only the selected face or pair. Exact official binary URLs, weight-request endpoints, file sizes and SHA-256 values are in [the font manifest](../experiments/type/fonts/sources.json).

| Typeface | Latin WOFF2 | Source and licence |
|---|---:|---|
| Archivo | 34,928 B | [Google Fonts source and OFL notice](https://github.com/google/fonts/tree/main/ofl/archivo) |
| Manrope | 24,532 B | [Google Fonts source and OFL notice](https://github.com/google/fonts/tree/main/ofl/manrope) |
| Inter | 48,256 B | [Google Fonts source and OFL notice](https://github.com/google/fonts/tree/main/ofl/inter) |
| Public Sans | 26,832 B | [Google Fonts source and OFL notice](https://github.com/google/fonts/tree/main/ofl/publicsans) |
| Space Grotesk | 22,288 B | [Google Fonts source and OFL notice](https://github.com/google/fonts/tree/main/ofl/spacegrotesk) |
| IBM Plex Sans | 45,712 B | [Google Fonts source and OFL notice](https://github.com/google/fonts/tree/main/ofl/ibmplexsans) |
| General Sans | 38,132 B | [Fontshare family](https://www.fontshare.com/fonts/general-sans) · [Official archive with ITF Free Font License v2.0](https://api.fontshare.com/v2/fonts/download/general-sans) |

General Sans was sourced directly from the foundry archive. Its August 2026 licence permits the licensee's own commercial self-hosting and restricts distribution through repositories and provision of font files to third parties. Its unmodified WOFF2 and bundled licence stay local and ignored. To include it in a local comparison, run `python experiments/type/download-fonts.py --with-general-sans` from the project root and open the lab with `?general-sans=1` appended to its URL. That optional step downloads from the foundry. The six OFL faces are included in the experiment.

## Verification

Chrome 158.0.8127.38 rendered all seven faces at 320, 375, 390, 402, 430, 768, 1024, 1440 and 1920 CSS pixels. Each width covered nine headline and tracking/weight combinations. The checks observed loaded fonts, text-container and page overflow, 44 px sample controls, skip-link behaviour, a no-send action and zero HTTP requests from the local page. Screenshot evidence from four viewports and machine-readable measurements live under `references/captures/type/` on this machine. The samples use a synthetic number and no data integration.

The installed Windows WebKit browser also passed all nine widths and nine headline/weight settings with all seven fonts loaded, no measured clipping, 44 px sample controls and zero HTTP requests. It used the existing Node Playwright Core runner with locally installed browser revision `webkit-2359`. Desktop and mobile WebKit screenshots and the measurement output are in the same captures directory. The keyboard and form interaction assertions ran in Chrome. Apple-device Safari checks remain open.

Re-run the Chrome measurements from the project root with `python experiments/type/measure.py --screenshots`. If the optional seventh face is installed, append `--general-sans`. This test uses the existing Python Playwright installation and Chrome. Run its WebKit comparison with `--browser webkit` and pass `--executable-path` when using a compatible browser already installed at a different location.
