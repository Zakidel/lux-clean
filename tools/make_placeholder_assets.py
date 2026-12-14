#!/usr/bin/env python3
"""Generate PLACEHOLDER images (procedural black marble).

* assets/img/hero-placeholder.jpg  - stand-in for the hero photo
* assets/img/marble.webp           - subtle marble texture for the footer

Replace the hero with the real photo:  see tools/optimize_hero.py
Usage: python3 tools/make_placeholder_assets.py
"""
import os
import numpy as np
from PIL import Image, ImageFilter

OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "img")
rng = np.random.default_rng(7)


def noise(w, h, cells):
    """Smooth value noise: random grid upscaled with bicubic interpolation."""
    g = rng.random((cells, max(2, int(cells * h / w))))
    im = Image.fromarray((g * 255).astype("uint8")).resize((w, h), Image.BICUBIC)
    return np.asarray(im, dtype=np.float32) / 255.0


def fbm(w, h, base=4, octaves=5):
    out = np.zeros((h, w), np.float32)
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        out += amp * noise(w, h, base * 2 ** o)
        tot += amp
        amp *= 0.5
    return out / tot


def marble(w, h):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    turb = fbm(w, h, 3, 6)
    v = np.abs(np.sin((x / w * 5.0 + y / h * 3.2 + turb * 4.5) * np.pi))
    veins = np.clip(1 - v * 14, 0, 1) ** 1.6            # thin bright veins
    veins2 = np.clip(1 - np.abs(np.sin((x / w * 9 - y / h * 4 + turb * 6) * np.pi)) * 22, 0, 1) ** 2
    base = 0.035 + 0.05 * fbm(w, h, 2, 5)
    rgb = np.stack([base, base, base], -1)
    gold = np.array([0.83, 0.67, 0.41]); copper = np.array([0.65, 0.43, 0.27])
    mix = fbm(w, h, 2, 2)[..., None]
    vein_col = gold * mix + copper * (1 - mix)
    rgb += veins[..., None] * vein_col * 0.55 + veins2[..., None] * vein_col * 0.25
    return rgb


def save(arr, name, **kw):
    img = Image.fromarray((np.clip(arr, 0, 1) * 255).astype("uint8"))
    img.save(os.path.join(OUT, name), **kw)
    print("wrote", name)


# footer marble (kept very dark - the CSS adds an extra overlay)
m = marble(1600, 700)
save(m * 0.8, "marble.webp", quality=72)

# hero placeholder: marble + window light on the right + chandelier glow
W, H = 1920, 1000
hero = marble(W, H)
y, x = np.mgrid[0:H, 0:W].astype(np.float32)
glow = np.exp(-(((x - W * 0.62) / 260) ** 2 + ((y - H * 0.2) / 170) ** 2))
win = np.zeros((H, W), np.float32)
for i in range(4):
    x0 = int(W * (0.72 + i * 0.065))
    win[int(H * 0.14):int(H * 0.62), x0:x0 + int(W * 0.05)] = 1
win = np.asarray(Image.fromarray((win * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(14)), dtype=np.float32) / 255
warm = np.array([0.95, 0.78, 0.5])
hero = hero * 0.9 + glow[..., None] * warm * 0.55 + win[..., None] * np.array([0.55, 0.5, 0.42]) * 0.45
floor = np.clip((y - H * 0.72) / (H * 0.28), 0, 1)[..., None] * 0.08
hero += floor * np.array([0.9, 0.6, 0.4])
save(hero, "hero-placeholder.jpg", quality=86)
