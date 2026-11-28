"""Measure the same isolated text specimens on fixed browser viewports."""

import argparse
import json
from pathlib import Path

from playwright.sync_api import sync_playwright


HERE = Path(__file__).resolve().parent
EVIDENCE = HERE.parent.parent / "references" / "captures" / "type"
WIDTHS = (320, 375, 390, 402, 430, 768, 1024, 1440, 1920)
HEADLINES = ("draft", "security", "answering")
TREATMENTS = ("baseline", "open", "strong")
MEASURE = r"""
() => {
  function textLines(element) {
    const text = element.firstChild;
    const lines = [];
    const range = document.createRange();
    for (const word of text.data.matchAll(/\S+/g)) {
      range.setStart(text, word.index);
      range.setEnd(text, word.index + word[0].length);
      const rects = range.getClientRects();
      for (const rect of rects) {
        const line = lines.find((item) => Math.abs(item.y - rect.y) < 2);
        if (line) line.words.push(word[0]);
        else lines.push({ y: rect.y, words: [word[0]] });
      }
    }
    return lines.map((line) => line.words.join(" "));
  }
  const n = (value) => Math.round(value * 10) / 10;
  const faces = Array.from(document.querySelectorAll(".specimen")).map((specimen) => {
    const name = specimen.querySelector(".face-name").textContent;
    const display = specimen.querySelector(".display");
    const body = specimen.querySelector(".body-copy");
    const button = specimen.querySelector("button");
    const controls = [...specimen.querySelectorAll("button, input")];
    return {
      name,
      loaded: [...document.fonts].some((font) => font.family.replaceAll('"', '') === name && font.status === "loaded"),
      panelWidth: n(specimen.getBoundingClientRect().width),
      headlineFont: getComputedStyle(display).fontSize,
      headlineLines: textLines(display),
      bodyLines: textLines(body).length,
      buttonWidth: n(button.getBoundingClientRect().width),
      clipped: [...specimen.querySelectorAll(".display, .body-copy, .service-sample, button, input")].some((element) => element.scrollWidth > element.clientWidth + 1),
      smallestControlHeight: Math.min(...controls.map((control) => n(control.getBoundingClientRect().height))),
    };
  });
  return {
    pageClipped: document.documentElement.scrollWidth > window.innerWidth,
    faces,
  };
}
"""


def ensure_interactions(page):
    page.keyboard.press("Tab")
    assert page.locator(".skip").evaluate("(element) => element === document.activeElement")
    assert page.locator(".skip").evaluate("(element) => element.getBoundingClientRect().top >= 0")
    page.keyboard.press("Enter")
    assert page.locator("#specimens").evaluate("(element) => element === document.activeElement")
    sample = page.locator("#archivo")
    sample.locator("input").fill("type-test@example.com")
    sample.locator("button").click()
    assert sample.locator(".feedback").text_content() == "Typeface sample only. No quote request was sent."


def measure_width(browser, width, args):
    height = 900 if width >= 768 else 844
    page = browser.new_page(viewport={"width": width, "height": height}, reduced_motion="reduce")
    page.set_default_timeout(8_000)
    network = []
    errors = []
    page.on("request", lambda request: network.append(request.url) if request.url.startswith(("http://", "https://")) else None)
    page.on("pageerror", lambda error: errors.append(str(error)))
    suffix = "?general-sans=1" if args.general_sans else ""
    page.goto((HERE / "index.html").as_uri() + suffix)
    if args.general_sans:
        page.locator("#general-sans").wait_for()
    page.evaluate("document.fonts.ready")
    comparison = {}

    if args.screenshots and width in (320, 390, 768, 1440):
        page.screenshot(path=EVIDENCE / f"{args.browser}-{width}.png", full_page=True)
    for headline in HEADLINES:
        page.locator("#headline").select_option(headline)
        for treatment in TREATMENTS:
            page.locator("#treatment").select_option(treatment)
            page.evaluate("document.fonts.ready")
            result = page.evaluate(MEASURE)
            comparison[f"{headline}/{treatment}"] = result
            assert not result["pageClipped"], (width, headline, treatment)
            assert len(result["faces"]) == 6 + args.general_sans
            for item in result["faces"]:
                assert item["loaded"] and not item["clipped"] and item["smallestControlHeight"] >= 44, (
                    width, headline, treatment, item,
                )

    if args.browser == "chrome":
        ensure_interactions(page)
        comparison["keyboardAndFormChecked"] = True
    assert not errors, errors
    assert not network, network
    page.close()
    return comparison


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--browser", choices=("chrome", "webkit"), default="chrome")
    parser.add_argument("--executable-path", type=Path, help="Use a browser already installed at this path.")
    parser.add_argument("--screenshots", action="store_true")
    parser.add_argument("--general-sans", action="store_true")
    args = parser.parse_args()
    EVIDENCE.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as playwright:
        options = {"channel": "chrome"} if args.browser == "chrome" else {}
        if args.executable_path:
            options = {"executable_path": args.executable_path}
        browser_engine = playwright.chromium if args.browser == "chrome" else playwright.webkit
        browser = browser_engine.launch(**options)
        data = {
            "engine": browser.version,
            "widths": {str(width): measure_width(browser, width, args) for width in WIDTHS},
        }
        browser.close()
    output_path = EVIDENCE / f"{args.browser}-measurements.json"
    output_path.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    print(f"{args.browser} {data['engine']}: {len(WIDTHS)} widths, {len(TREATMENTS) * len(HEADLINES)} states per width and {6 + args.general_sans} loaded faces")
    print(output_path)


if __name__ == "__main__":
    main()
