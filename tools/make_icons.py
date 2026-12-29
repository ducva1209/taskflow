"""Generate TaskFlow PNG icons. Run: python tools/make_icons.py"""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "icons"
OUT.mkdir(exist_ok=True)
S = 1024  # supersample


def gradient(size):
    img = Image.new("RGB", (size, size))
    top, bot = (99, 102, 241), (67, 56, 202)
    px = img.load()
    for y in range(size):
        for x in range(size):
            t = (x + y) / (2 * size)
            px[x, y] = tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3))
    return img


def glyph(draw, cx, cy, scale, color=(255, 255, 255)):
    # rounded "check inside a card" mark
    w = int(26 * scale)
    pts = [(cx - 150 * scale, cy + 5 * scale), (cx - 45 * scale, cy + 110 * scale), (cx + 165 * scale, cy - 115 * scale)]
    draw.line(pts, fill=color, width=w, joint="curve")
    for p in (pts[0], pts[-1]):
        r = w / 2
        draw.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=color)


def make(full_bleed, radius_ratio, glyph_scale):
    base = gradient(S).convert("RGBA")
    mask = Image.new("L", (S, S), 0)
    md = ImageDraw.Draw(mask)
    if full_bleed:
        md.rectangle([0, 0, S, S], fill=255)
    else:
        md.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * radius_ratio), fill=255)
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    img.paste(base, (0, 0), mask)
    glyph(ImageDraw.Draw(img), S / 2, S / 2, glyph_scale * S / 512)
    return img


any_icon = make(False, 0.225, 1.0)
maskable = make(True, 0, 0.72)
apple = make(True, 0, 0.9)

any_icon.resize((512, 512), Image.LANCZOS).save(OUT / "icon-512.png")
any_icon.resize((192, 192), Image.LANCZOS).save(OUT / "icon-192.png")
maskable.resize((512, 512), Image.LANCZOS).save(OUT / "maskable-512.png")
apple.convert("RGB").resize((180, 180), Image.LANCZOS).save(OUT / "apple-touch-icon.png")

# monochrome badge for Android notification bar
badge = Image.new("RGBA", (S, S), (0, 0, 0, 0))
glyph(ImageDraw.Draw(badge), S / 2, S / 2, 1.25 * S / 512)
badge.resize((96, 96), Image.LANCZOS).save(OUT / "badge-96.png")
print("icons written to", OUT)
