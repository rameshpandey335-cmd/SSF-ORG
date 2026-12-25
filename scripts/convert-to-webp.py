#!/usr/bin/env python3
"""Serve every referenced photo as WebP.

Scans the front-end source for literal image paths, writes a .webp sibling next
to each one and rewrites the code to point at it. Sources stay on disk, so a
picture can still be re-exported later.

--dry-run prints what would change without touching anything.
"""
import os
import re
import sys
import glob

from PIL import Image, ImageOps

Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DRY = "--dry-run" in sys.argv

# Gallery tiles are shown small and open in a lightbox, so they don't need the
# full 1600px master.
RULES = [
    ("/gallery/", 1000, 76),
    ("/Gallery_Images/", 1000, 76),
    ("/Teams_Images/", 900, 78),
    ("/members/", 700, 78),
    (None, 1600, 82),
]

SKIP_PATHS = set()  # social preview images stay JPEG for link unfurlers
for html in glob.glob(os.path.join(ROOT, "index.html")):
    SKIP_PATHS.update(re.findall(r'https://swastiksrijan\.org(/[^"\']+\.(?:jpe?g|png))', open(html).read()))

PATH_RE = re.compile(r'["\']((?:/|\.\./assets/)[A-Za-z0-9_\-./&%()+]+\.(?:jpe?g|png))["\']')

def source_files():
    for pat in ("src/**/*.js", "src/**/*.jsx", "src/**/*.json"):
        for f in glob.glob(os.path.join(ROOT, pat), recursive=True):
            yield f

def resolve(ref):
    if ref.startswith("/"):
        return os.path.join(ROOT, "public", ref.lstrip("/")), "/public"
    return os.path.join(ROOT, "src", "assets", ref[len("../assets/"):]), "assets"

def rule_for(ref):
    for prefix, side, quality in RULES:
        if prefix and ref.startswith(prefix):
            return side, quality
    return 1600, 82

def convert(src, dst, max_side, quality):
    im = Image.open(src)
    im = ImageOps.exif_transpose(im)
    if max(im.size) > max_side:
        scale = max_side / max(im.size)
        im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.LANCZOS)
    has_alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
    if has_alpha:
        # Lossless keeps logos and lettering crisp; PNG sources shrink anyway.
        im.convert("RGBA").save(dst, "WEBP", lossless=True, method=6)
    else:
        im.convert("RGB").save(dst, "WEBP", quality=quality, method=6)

refs = set()
files = {}
for f in source_files():
    text = open(f, encoding="utf-8", errors="ignore").read()
    files[f] = text
    refs.update(m.group(1) for m in PATH_RE.finditer(text))

before = after = 0
converted = 0
for ref in sorted(refs):
    if ref in SKIP_PATHS:
        continue
    src, _ = resolve(ref)
    if not os.path.exists(src) or os.path.getsize(src) < 60_000:
        continue
    dst = re.sub(r"\.(jpe?g|png)$", ".webp", src, flags=re.I)
    max_side, quality = rule_for(ref)
    if not DRY:
        convert(src, dst, max_side, quality)
    kept = os.path.getsize(dst) if os.path.exists(dst) else 0
    new_ref = re.sub(r"\.(jpe?g|png)$", ".webp", ref, flags=re.I)
    stem = ref if ref.startswith("/") else ref
    for f, text in files.items():
        if f'"\'{stem}\'"' in text:  # cheap guard, replaced below
            pass
        files[f] = text.replace(f'"{stem}"', f'"{new_ref}"').replace(f"'{stem}'", f"'{new_ref}'")
    before += os.path.getsize(src)
    after += kept
    converted += 1
    print(f"{os.path.getsize(src)//1024:>5}KB -> {kept//1024:>4}KB  {ref}")

if not DRY:
    for f, text in files.items():
        open(f, "w", encoding="utf-8").write(text)

print(f"\n{converted} images, {before//1024//1024} MB -> {after//1024//1024} MB")
