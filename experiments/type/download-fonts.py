"""Download unchanged i18n/webfont files for the isolated typography study."""

from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from io import BytesIO
import argparse
import json
from pathlib import Path
import re
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from zipfile import ZipFile


OUTPUT = Path(__file__).parent / "fonts"
FONT_REQUESTS = (
    ("archivo", "Archivo", 800),
    ("manrope", "Manrope", 800),
    ("inter", "Inter", 800),
    ("public-sans", "Public Sans", 800),
    ("space-grotesk", "Space Grotesk", 700),
    ("ibm-plex-sans", "IBM Plex Sans", 700),
)
USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36"
)
GENERAL_SANS_ARCHIVE = "https://api.fontshare.com/v2/fonts/download/general-sans"


def download(url):
    request = Request(url, headers={"User-Agent": USER_AGENT})
    with urlopen(request, timeout=35) as response:
        return response.read()


def save_woff2(path, font):
    if not font.startswith(b"wOF2"):
        raise ValueError(f"Expected WOFF2 from official source for {path.name}")
    path.write_bytes(font)


def fetch_ofl_font(specification):
    slug, family, max_weight = specification
    query = urlencode({"family": f"{family}:wght@300..{max_weight}", "display": "swap"})
    stylesheet_url = f"https://fonts.googleapis.com/css2?{query}"
    stylesheet = download(stylesheet_url).decode("utf-8")
    if "/* latin */" not in stylesheet:
        raise ValueError(f"Expected an official Latin webfont entry for {family}")
    local_subset = stylesheet.rsplit("/* latin */", 1)[1]
    font_url = re.search(r"url\((https://fonts\.gstatic\.com/[^)]+\.woff2)\)", local_subset)
    if font_url is None:
        raise ValueError(f"Expected an official Google Fonts WOFF2 URL for {family}")
    license_url = (
        "https://raw.githubusercontent.com/google/fonts/main/ofl/"
        f"{slug.replace('-', '')}/OFL.txt"
    )
    license_text = download(license_url)
    if b"SIL OPEN FONT LICENSE" not in license_text:
        raise ValueError(f"Expected the SIL OFL text for {family}")
    font = download(font_url[1])
    font_file = f"{slug}.woff2"
    license_file = f"{slug}-OFL.txt"
    save_woff2(OUTPUT / font_file, font)
    license_lines = [line.rstrip() for line in license_text.splitlines()]
    (OUTPUT / license_file).write_bytes(b"\n".join(license_lines) + b"\n")
    return {
        "family": family,
        "file": font_file,
        "stylesheet": stylesheet_url,
        "binary": font_url[1],
        "license": license_url,
        "licenseFile": license_file,
        "bytes": len(font),
        "sha256": sha256(font).hexdigest(),
    }


def fetch_general_sans():
    local = OUTPUT / "local"
    local.mkdir(exist_ok=True)
    with ZipFile(BytesIO(download(GENERAL_SANS_ARCHIVE))) as archive:
        font = archive.read("GeneralSans_Complete/Fonts/WEB/fonts/GeneralSans-Variable.woff2")
        license_text = archive.read("GeneralSans_Complete/License/FFL.txt")
    save_woff2(local / "general-sans.woff2", font)
    (local / "general-sans-FFL.txt").write_bytes(license_text)
    print(f"General Sans local only: {len(font):,} B, sha256 {sha256(font).hexdigest()}")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--with-general-sans", action="store_true", help="Download the separately licensed local-only face.")
    args = parser.parse_args()
    OUTPUT.mkdir(exist_ok=True)
    with ThreadPoolExecutor(6) as pool:
        fonts = list(pool.map(fetch_ofl_font, FONT_REQUESTS))
    (OUTPUT / "sources.json").write_text(json.dumps(fonts, indent=2) + "\n", encoding="utf-8")
    print(f"Downloaded {len(fonts)} OFL faces, {sum(font['bytes'] for font in fonts):,} B")
    if args.with_general_sans:
        fetch_general_sans()


if __name__ == "__main__":
    main()
