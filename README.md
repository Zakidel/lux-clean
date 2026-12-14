# LUX CLEAN — static site (GitHub Pages ready)

Plain HTML + CSS + vanilla JS, no build step.

## Structure
- `index.html` — all sections (header, hero, services, about, advantages, process, contacts/footer, order modal)
- `privacy.html`, `offer.html` — placeholder legal pages
- `css/style.css` — tokens (palette) at the top, then sections in order
- `js/main.js` — config (WhatsApp phone, **example price rates**) at the top; nav, scroll-spy, reveal, modal
- `assets/img/` — hero.jpg/hero.webp, marble.webp, qr.svg, favicon.svg
- `tools/` — python helpers

## Hero photo
`python3 tools/optimize_hero.py path/to/photo.jpg`  → writes assets/img/hero.jpg + hero.webp
(the repo currently ships a procedurally generated PLACEHOLDER; see tools/make_placeholder_assets.py)

## QR code
`pip install segno && python3 tools/make_qr.py https://zakidel.github.io/lux-clean/`

## Local preview
`python3 -m http.server 8000` → http://localhost:8000
