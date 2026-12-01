# if-loops.github.io

Personal site for Stefan Schöpf, served directly by GitHub Pages as a static site — no build step, no Jekyll.

## Structure

- `index.html` — the whole page
- `assets/css/style.css` — all styles
- `assets/js/main.js` — click-to-expand for career cards and publications
- `assets/js/sketch.js` — redraws box outlines as hand-drawn pen strokes (boxes fall back to plain CSS borders without it)
- `assets/js/vendor/perfect-freehand.mjs` — pen-stroke library used by `sketch.js` (MIT)
- `assets/img/` — headshot and company/university logos
- `images/` — favicons

## Editing

Just edit `index.html` (and `assets/css/style.css` / `assets/js/main.js` as needed) and push to `main`. GitHub Pages picks up changes automatically within a minute or two.

`sketch.js` is an ES module, which browsers won't run from `file://`. To preview the hand-drawn outlines locally, run `python3 -m http.server` in the repo and open http://localhost:8000.

Career entries alternate `left` (top row) and `right` (bottom row) in the timeline; when adding a new role at the top, flip the side of every existing entry.
