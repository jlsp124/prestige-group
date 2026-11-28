"""Prepare local images for the private design studies from licensed source photos."""

import io
import re
from pathlib import Path
from urllib.request import Request, urlopen

from PIL import Image, ImageOps


EXPERIMENT = Path(__file__).resolve().parent
MEDIA = EXPERIMENT / "media"
SOURCE_HOME = (
    EXPERIMENT.parent.parent / "client-brief" / "extracted" / "pages"
    / "prestige-group-homepage.html"
)

# Image ID, desktop crop, phone crop, horizontal phone focal point.
PHOTOS = {
    "day": ("20021122", (1600, 660), (780, 840), 0.58),
    "person": ("8204403", (1120, 1200), (780, 820), 0.75),
    "night": ("9218594", (1440, 1080), (780, 840), 0.57),
    "equipment": ("37116690", (1050, 940), (780, 650), 0.59),
    "worksite": ("8961010", (1050, 940), (780, 700), 0.58),
}


def prepare_photo(name, number, wide, narrow, focal_x):
    targets = (MEDIA / f"{name}.webp", MEDIA / f"{name}-phone.webp")
    if all(path.exists() and path.stat().st_size for path in targets):
        return

    url = f"https://images.pexels.com/photos/{number}/pexels-photo-{number}.jpeg?auto=compress&cs=tinysrgb&w=1900"
    with urlopen(Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=25) as response:
        original = ImageOps.exif_transpose(Image.open(io.BytesIO(response.read()))).convert("RGB")
    for target, size, centre in zip(targets, (wide, narrow), (0.5 if name != "person" else 0.72, focal_x)):
        crop = ImageOps.fit(original, size, method=Image.Resampling.LANCZOS, centering=(centre, 0.48))
        crop.save(target, "WEBP", quality=81, method=6)


def prepare_mark():
    if not SOURCE_HOME.exists():
        fallback = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 42 46"></svg>'
        (MEDIA / "review-mark.svg").write_text(fallback + "\n", encoding="utf-8")
        return
    home = SOURCE_HOME.read_text(encoding="utf-8")
    brand = re.search(r'<a class="brand"[^>]*>.*?</a>', home, re.DOTALL)
    if not brand:
        raise ValueError("Review-file brand anchor is missing")
    mark = re.search(r"<svg\b.*?</svg>", brand[0], re.DOTALL)
    if not mark:
        raise ValueError("Review-file mark is missing")
    svg = mark[0].replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ', 1)
    (MEDIA / "review-mark.svg").write_text(svg + "\n", encoding="utf-8")


if __name__ == "__main__":
    MEDIA.mkdir(parents=True, exist_ok=True)
    for name, photo in PHOTOS.items():
        prepare_photo(name, *photo)
    prepare_mark()
