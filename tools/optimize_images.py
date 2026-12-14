"""
Builds web-ready images for the Yashwika Events website from the original
photographs in /mephotos. Originals are never modified.

    python tools/optimize_images.py

Output:
    assets/img/work/<slug>-<width>.webp   responsive portfolio images
    assets/img/og-image.jpg               social sharing preview (1200x630)
    assets/icons/                         favicon PNGs

To add a new photo: append an entry to PHOTOS below, run the script, and add
a matching <li> to the gallery in index.html (copy an existing one).
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "mephotos"
OUT = ROOT / "assets" / "img" / "work"
ICONS = ROOT / "assets" / "icons"
PREFIX = "WhatsApp Image 2026-12-11 at "

# (source time-stamp, slug, rotation in degrees counter-clockwise)
# Left out on purpose:
#   3.10.35 PM (2), 3.10.39 PM (1)   exact duplicates of other photos
#   3.12.09 PM, 3.12.09 PM (1),
#   3.12.10 PM (1), 3.12.10 PM (2)   carry a "Marushika Events" watermark
#   3.12.12 PM                       carries a "MAD T DECOR" watermark
#   3.12.13 PM (1)                   carries a third-party Instagram tag
PHOTOS = [
    ("3.10.34 PM (1)", "space-astronaut-stage-01", 0),
    ("3.10.34 PM", "krishna-first-birthday-01", 90),  # shot sideways
    ("3.10.35 PM (1)", "space-astronaut-stage-02", 0),
    ("3.10.35 PM", "space-astronaut-stage-03", 0),
    ("3.10.36 PM (1)", "superhero-birthday-01", 0),
    ("3.10.36 PM", "race-car-birthday-01", 0),
    ("3.10.37 PM (1)", "golden-birthday-outdoor-01", 0),
    ("3.10.37 PM (2)", "jungle-first-birthday-01", 0),
    ("3.10.37 PM", "bunny-first-birthday-01", 0),
    ("3.10.38 PM (1)", "teddy-first-birthday-01", 0),
    ("3.10.38 PM (2)", "rainbow-first-birthday-01", 0),
    ("3.10.38 PM", "race-car-birthday-02", 0),
    ("3.10.39 PM", "jungle-first-birthday-02", 0),
    ("3.10.40 PM", "boss-baby-first-birthday-01", 0),
    ("3.12.05 PM (1)", "unicorn-butterfly-birthday-01", 0),
    ("3.12.05 PM (2)", "mermaid-birthday-01", 0),
    ("3.12.05 PM", "pink-garden-second-birthday-01", 0),
    ("3.12.06 PM", "butterfly-fairy-first-birthday-01", 0),
    ("3.12.07 PM (1)", "butterfly-first-birthday-02", 0),
    ("3.12.07 PM", "jungle-birthday-01", 0),
    ("3.12.08 PM (1)", "elephant-second-birthday-01", 0),
    ("3.12.08 PM", "elephant-first-birthday-01", 0),
    ("3.12.10 PM", "safari-birthday-01", 0),
    ("3.12.11 PM (1)", "mermaid-first-birthday-01", 0),
    ("3.12.11 PM", "princess-first-birthday-01", 0),
    ("3.12.13 PM", "mermaid-birthday-02", 0),
    ("3.12.14 PM", "safari-birthday-02", 0),
    ("3.12.15 PM (1)", "safari-first-birthday-01", 0),
    ("3.12.15 PM (2)", "island-birthday-01", 0),
    ("3.12.15 PM", "elephant-first-birthday-02", 0),
    ("3.12.16 PM", "butterfly-first-birthday-03", 0),
    ("3.12.17 PM (1)", "butterfly-birthday-04", 0),
    ("3.12.17 PM", "butterfly-first-birthday-05", 0),
]

STEPS = (480, 960, 1600)


def widths_for(w):
    return sorted({s for s in STEPS if s < w} | {w})


def save_webp(img, path):
    img.save(path, "WEBP", quality=82, method=6)


def build_photos():
    OUT.mkdir(parents=True, exist_ok=True)
    report = []
    for stamp, slug, rot in PHOTOS:
        src = SRC / f"{PREFIX}{stamp}.jpeg"
        img = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
        if rot:
            img = img.rotate(rot, expand=True)
        w, h = img.size
        for tw in widths_for(w):
            th = round(h * tw / w)
            out = img if tw == w else img.resize((tw, th), Image.LANCZOS)
            save_webp(out, OUT / f"{slug}-{tw}.webp")
        report.append((slug, w, h, widths_for(w)))
    return report


def build_og():
    src = SRC / f"{PREFIX}3.10.37 PM (1).jpeg"
    img = Image.open(src).convert("RGB")
    w, h = img.size
    cw = round(h * 1200 / 630)
    cx = round(w * 0.475)
    x0 = max(0, min(w - cw, cx - cw // 2))
    img.crop((x0, 0, x0 + cw, h)).resize((1200, 630), Image.LANCZOS).save(
        ROOT / "assets" / "img" / "og-image.jpg", "JPEG", quality=86, optimize=True
    )


def build_icons():
    ICONS.mkdir(parents=True, exist_ok=True)
    font_path = Path("C:/Windows/Fonts/georgia.ttf")
    for size, name in ((180, "apple-touch-icon.png"), (32, "favicon-32.png"), (512, "icon-512.png")):
        scale = 4
        s = size * scale
        im = Image.new("RGB", (s, s), "#2A2622")
        d = ImageDraw.Draw(im)
        font = ImageFont.truetype(str(font_path), int(s * 0.62)) if font_path.exists() else ImageFont.load_default()
        box = d.textbbox((0, 0), "Y", font=font)
        tw, th = box[2] - box[0], box[3] - box[1]
        d.text(((s - tw) / 2 - box[0], (s - th) / 2 - box[1] - s * 0.02), "Y", font=font, fill="#D9C29A")
        if size >= 180:
            y = int(s * 0.78)
            d.line((s * 0.38, y, s * 0.62, y), fill="#B8995F", width=max(2, s // 120))
        im.resize((size, size), Image.LANCZOS).save(ICONS / name, "PNG", optimize=True)


if __name__ == "__main__":
    for row in build_photos():
        print(*row)
    build_og()
    build_icons()
    print("done")
