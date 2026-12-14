#!/usr/bin/env python3
"""Regenerate the footer QR code (assets/img/qr.svg).

Usage:  python3 tools/make_qr.py https://your-name.github.io/lux-clean/
Needs:  pip install segno
The QR is gold on transparent; the centre is left empty - the "M" monogram is
overlaid by CSS/HTML (error correction level H tolerates this).
"""
import os
import sys
import segno

url = sys.argv[1] if len(sys.argv) > 1 else "https://example.github.io/lux-clean/"
out = os.path.join(os.path.dirname(__file__), "..", "assets", "img", "qr.svg")
qr = segno.make(url, error="h", boost_error=False)
qr.save(out, kind="svg", scale=10, border=1, dark="#D4AC68", light=None, xmldecl=False, svgns=True, nl=False)
print("QR for", url, "->", os.path.normpath(out))
