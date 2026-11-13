"""Generate the favicon/icon set and og-image for ProtechSavvy.

Two different marks, because they solve different problems:

  * Icons (favicon, apple-touch, PWA) come from public/icon-source.png, a
    512x512 raster of public/favicon.svg -- the purple arrow centered on a
    rounded navy square. The full wordmark is illegible below ~24px, so
    the square arrow mark is used at icon sizes instead.
  * og-image.png uses the FULL wordmark (public/logo.svg) on the cream
    header background, where there is room to read it.

Regenerate icon-source.png from favicon.svg with scripts/rasterise-icon.mjs
(Playwright) if favicon.svg changes. Run once from the repo root:
    python scripts/gen-icons.py
"""
from PIL import Image, ImageDraw, ImageFont
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")

NAVY = (4, 10, 34)        # #040A22, the logo's navy
PURPLE = (103, 18, 235)   # #6712EB, the logo's arrow
CREAM = (250, 248, 245)   # the site header background
WHITE = (255, 255, 255)

# The icon source already carries its own navy rounded-square background
# and internal padding (see favicon.svg), so icons are a straight resize --
# no second background or padding is applied on top.
src = Image.open(os.path.join(PUBLIC, "icon-source.png")).convert("RGBA")


def square_icon(size, rounded=True):
    """Resize the prepared square arrow mark to `size`.

    icon-source.png is rendered with a transparent outside-the-corners area,
    so compositing it straight onto an opaque navy square would square off
    the rounded corners. Keeping RGBA preserves them; `rounded=False`
    flattens onto navy instead, for formats that cannot carry alpha
    (favicon.ico) or that apply their own mask (apple-touch-icon, which iOS
    rounds itself -- a pre-rounded icon there shows dark corner fringes).
    """
    glyph = src.resize((size, size), Image.LANCZOS)
    if rounded:
        return glyph
    canvas = Image.new("RGB", (size, size), NAVY)
    canvas.paste(glyph, (0, 0), glyph)
    return canvas


# --- Standard icon sizes (the square arrow mark on rounded navy) ---
# apple-touch-icon is deliberately NOT rounded: iOS applies its own corner
# mask, and a pre-rounded icon leaves dark fringes outside it.
sizes = {
    "favicon-32.png": (32, True),
    "favicon-96x96.png": (96, True),
    "apple-touch-icon.png": (180, False),
    "icon-192.png": (192, True),
    "icon-512.png": (512, True),
}
for name, (size, rounded) in sizes.items():
    square_icon(size, rounded=rounded).save(os.path.join(PUBLIC, name))
    print("wrote", name, size, "rounded" if rounded else "flat")

# --- favicon.ico containing 16, 32, 48 ---
# .ico has no usable alpha here, so this one is flattened onto navy.
ico_sizes = [16, 32, 48]
ico_base = square_icon(48, rounded=False)
ico_base.save(
    os.path.join(PUBLIC, "favicon.ico"),
    sizes=[(s, s) for s in ico_sizes],
)
print("wrote favicon.ico with sizes", ico_sizes)

# --- og-image.png (1200x630) ---
# The FULL wordmark on the cream header background, with generous padding.
# wordmark-source.png is a wide transparent raster of logo.svg produced by
# scripts/rasterise-icon.mjs alongside icon-source.png.
W, H = 1200, 630
og = Image.new("RGB", (W, H), CREAM)

wordmark = Image.open(os.path.join(PUBLIC, "wordmark-source.png")).convert("RGBA")

# Fit the wordmark into the middle ~62% of the canvas, preserving aspect.
max_w = int(W * 0.62)
max_h = int(H * 0.42)
scale = min(max_w / wordmark.width, max_h / wordmark.height)
new_size = (int(wordmark.width * scale), int(wordmark.height * scale))
wordmark = wordmark.resize(new_size, Image.LANCZOS)

wx = (W - wordmark.width) // 2
wy = (H - wordmark.height) // 2
og.paste(wordmark, (wx, wy), wordmark)

# Purple accent rule beneath the wordmark, centered.
draw = ImageDraw.Draw(og)
rule_w, rule_h = 120, 6
rule_x = (W - rule_w) // 2
rule_y = wy + wordmark.height + 54
draw.rounded_rectangle(
    [rule_x, rule_y, rule_x + rule_w, rule_y + rule_h],
    radius=rule_h // 2,
    fill=PURPLE,
)

og.save(os.path.join(PUBLIC, "og-image.png"))
print("wrote og-image.png", (W, H))
