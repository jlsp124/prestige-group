"""Read the client's HTML review bundle as data and preserve its 23 documents locally."""

import hashlib
import json
import re
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit


BRIEF_FOLDER = Path(__file__).resolve().parent
REVIEW = BRIEF_FOLDER / "original" / "Prestige-Group-Website-REVIEW.html"
EXTRACTED = BRIEF_FOLDER / "extracted"
SOURCE_SHA256 = "3ac26e347916ed269593f8cfbd76bc41749b9bc3095b845f2ebb08763e82725c"
PAGE_COUNT = 23
HEADING_TAGS = {"h1", "h2", "h3", "h4", "h5", "h6"}
TEXT_BREAKS = HEADING_TAGS | {
    "address", "article", "aside", "blockquote", "br", "dd", "div", "dt",
    "footer", "header", "li", "main", "nav", "p", "section", "summary",
    "td", "th", "tr",
}


def read_review_constant(source, name):
    assignment = re.search(rf"^const {name}\s*=\s*", source, re.MULTILINE)
    if assignment is None:
        raise ValueError(f"Missing review constant {name}")
    value, _ = json.JSONDecoder().raw_decode(source, assignment.end())
    return value


def normalized_text(value):
    return " ".join(value.split())


class PageInventory(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.lang = None
        self.title = ""
        self.meta = []
        self.resources = []
        self.styles = []
        self.inline_style_count = 0
        self.nav = []
        self.links = []
        self.ids = []
        self.headings = []
        self.tag_counts = Counter()
        self.body_parts = []
        self.in_body = False
        self.nav_depth = 0
        self.text_targets = {}

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        self.tag_counts[tag] += 1
        if attrs.get("id"):
            self.ids.append(attrs["id"])
        if attrs.get("style"):
            self.inline_style_count += 1

        if tag == "html":
            self.lang = attrs.get("lang")
        elif tag == "body":
            self.in_body = True
        elif tag == "meta":
            self.meta.append(attrs)
        elif tag == "nav":
            self.nav_depth += 1

        if tag in {"link", "img", "source", "script", "iframe", "video", "image", "use"}:
            self.resources.append({"tag": tag, **attrs})
        if tag in {"title", "style", "script", "a"} | HEADING_TAGS:
            self.text_targets[tag] = (attrs, [])
        if tag in TEXT_BREAKS and self.in_body:
            self.body_parts.append("\n")

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        self.handle_endtag(tag)

    def handle_endtag(self, tag):
        target = self.text_targets.pop(tag, None)
        if target is not None:
            attrs, chunks = target
            text = normalized_text("".join(chunks))
            if tag in HEADING_TAGS:
                self.headings.append({"level": int(tag[1]), "text": text})
            elif tag == "title":
                self.title = text
            elif tag == "style":
                self.styles.append("".join(chunks))
            elif tag == "a":
                record = {"text": text, "href": attrs.get("href"), "label": attrs.get("aria-label")}
                self.links.append(record)
                if self.nav_depth:
                    self.nav.append(record)

        if tag in TEXT_BREAKS and self.in_body:
            self.body_parts.append("\n")
        if tag == "body":
            self.in_body = False
        if tag == "nav":
            self.nav_depth -= 1

    def handle_data(self, data):
        for _, chunks in self.text_targets.values():
            chunks.append(data)
        if self.in_body and not {"style", "script"} & self.text_targets.keys():
            self.body_parts.append(data)

    def record(self):
        return {
            "lang": self.lang,
            "title": self.title,
            "meta": self.meta,
            "resources": self.resources,
            "styles": {"blocks": len(self.styles), "inline_attributes": self.inline_style_count},
            "nav": self.nav,
            "links": self.links,
            "ids": self.ids,
            "headings": self.headings,
            "tag_counts": self.tag_counts,
        }


def check_embedded_links(inventories):
    unresolved = []
    for filename, page in inventories.items():
        for link in page["links"]:
            if not link["href"]:
                continue
            url = urlsplit(link["href"])
            if url.scheme or url.netloc or (not url.path and not url.fragment):
                continue
            target = unquote(url.path) or filename
            if target not in inventories:
                unresolved.append({"from": filename, **link, "reason": "page outside bundle"})
            elif url.fragment and unquote(url.fragment) not in inventories[target]["ids"]:
                unresolved.append({"from": filename, **link, "reason": "fragment missing"})
    return unresolved


def extract():
    source_bytes = REVIEW.read_bytes()
    if hashlib.sha256(source_bytes).hexdigest() != SOURCE_SHA256:
        raise ValueError("Source hash differs from the preserved 23-page review bundle")

    source = source_bytes.decode("utf-8-sig")
    pages = read_review_constant(source, "PAGES")
    order = read_review_constant(source, "ORDER")
    labels = read_review_constant(source, "LABELS")
    if len(order) != PAGE_COUNT or set(order) != pages.keys() or set(order) != labels.keys():
        raise ValueError("The embedded pages, order and labels disagree")
    if any(not re.fullmatch(r"prestige-[a-z-]+\.html", filename) for filename in order):
        raise ValueError("Unexpected page filename")

    for name in ("pages", "styles", "text"):
        (EXTRACTED / name).mkdir(parents=True, exist_ok=True)

    inventories = {}
    for filename in order:
        html = pages[filename]
        page = PageInventory()
        page.feed(html)
        page.close()

        stem = Path(filename).stem
        (EXTRACTED / "pages" / filename).write_bytes(html.encode("utf-8"))
        css = "\n".join(page.styles)
        (EXTRACTED / "styles" / f"{stem}.css").write_text(css, encoding="utf-8")
        lines = [normalized_text(line) for line in "".join(page.body_parts).splitlines()]
        (EXTRACTED / "text" / f"{stem}.txt").write_text(
            "\n".join(line for line in lines if line) + "\n", encoding="utf-8"
        )
        inventories[filename] = {"label": labels[filename], **page.record()}

    unresolved = check_embedded_links(inventories)
    inventory = {
        "source_sha256": SOURCE_SHA256,
        "page_order": order,
        "pages": inventories,
        "unresolved_links": unresolved,
    }
    (EXTRACTED / "inventory.json").write_text(
        json.dumps(inventory, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(f"Extracted {len(inventories)} pages with {len(unresolved)} unresolved internal link occurrences")


if __name__ == "__main__":
    extract()
