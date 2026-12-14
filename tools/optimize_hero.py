#!/usr/bin/env python3
"""Make the optimized hero images from the real photo.

Usage:  python3 tools/optimize_hero.py path/to/photo.jpg
Writes: assets/img/hero.jpg  (fallback, max 2400px wide, q=84)
        assets/img/hero.webp (modern format, q=80)
"""
import os
import sys
from PIL import Image

if len(sys.argv) != 2:
    sys.exit(__doc__)
out = os.path.join(os.path.dirname(__file__), "..", "assets", "img")
im = Image.open(sys.argv[1]).convert("RGB")
if im.width > 2400:
    im = im.resize((2400, round(im.height * 2400 / im.width)), Image.LANCZOS)
im.save(os.path.join(out, "hero.jpg"), quality=84, optimize=True, progressive=True)
im.save(os.path.join(out, "hero.webp"), quality=80, method=6)
print("hero.jpg / hero.webp written", im.size)
