# if-loops.github.io

Personal site for Stefan Schöpf (https://stefanschoepf.com), served directly by GitHub Pages as a static site — no build step, no Jekyll.

## Structure

- `index.html` — the whole page: intro, research interests, selected publications, experience, awards, talks & service
- `assets/css/style.css` — all styles
- `assets/js/sketch.js` — redraws the headshot border as a hand-drawn pen stroke (falls back to a plain CSS border without it)
- `assets/js/vendor/perfect-freehand.mjs` — pen-stroke library used by `sketch.js` (MIT)
- `assets/img/` — headshot
- `images/` — favicons

## Editing

Just edit `index.html` (and `assets/css/style.css` as needed) and push to `main`. GitHub Pages picks up changes automatically within a minute or two.

Each publication is an `<li class="pub">` with title, authors (own name in `<b>`), venue and year, links, and a one-line summary. Experience entries are one `<li>` each, newest first.

`sketch.js` is an ES module, which browsers won't run from `file://`. To preview the hand-drawn outline locally, run `python3 -m http.server` in the repo and open http://localhost:8000.
