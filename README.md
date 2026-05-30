# Two Portfolios

Two static, framework-free single-page portfolios built side-by-side.
Open `index.html` for an index, or jump straight in:

- `fashion-portfolio/` — Editorial monochrome with a brush-paint colour reveal on the hero portrait.
- `music-portfolio/` — Cinematic artist landing with a centred splash reveal and slow parallax.

## Stack

- Vanilla HTML / CSS / JS
- No build step, no dependencies
- Works from `file://` or any static server

## Run locally

```bash
# anything that serves static files works:
python3 -m http.server 8000
# then open http://localhost:8000/
```

## Replacing images

Each demo has an `images/` folder with a small `README.md` listing the
exact filenames the HTML/CSS expects. Drop your photos in with those
names — no code changes required. If an image is missing, a moody
SVG placeholder is rendered in its place so the layout never breaks.

## Project layout

```
.
├── index.html                 # picker page linking to both demos
├── fashion-portfolio/
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   └── images/README.md
└── music-portfolio/
    ├── index.html
    ├── style.css
    ├── script.js
    └── images/README.md
```
