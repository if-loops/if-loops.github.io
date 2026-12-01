// Redraws box outlines as hand-drawn pen strokes: one stroke per side, slightly bowed,
// overshooting the corners, with pressure-varying width from perfect-freehand.
// Boxes keep their CSS border until this runs, so the page still works without it.
import { getStroke } from './vendor/perfect-freehand.mjs';

const SVG_NS = 'http://www.w3.org/2000/svg';
const TARGETS = '.hero-photo, .contact-row a, .tl-card, .pub-row, .pub-org-pill';
// section dividers: only the top edge is drawn
const RULES = 'section, footer';

// small seeded RNG so each box keeps the same wobble across redraws
function rng(seed) {
  return function () {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

function pathFromStroke(pts) {
  if (!pts.length) return '';
  const d = pts.reduce((acc, [x0, y0], i, arr) => {
    const [x1, y1] = arr[(i + 1) % arr.length];
    acc.push(x0.toFixed(2), y0.toFixed(2), ((x0 + x1) / 2).toFixed(2), ((y0 + y1) / 2).toFixed(2));
    return acc;
  }, ['M', ...pts[0].map(n => n.toFixed(2)), 'Q']);
  return d.join(' ') + ' Z';
}

// one side of the box, from (x0,y0) to (x1,y1), as a list of [x, y, pressure] points
function edge(x0, y0, x1, y1, rand, size) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const ux = (x1 - x0) / len, uy = (y1 - y0) / len;
  const nx = -uy, ny = ux;
  const overStart = 1 + rand() * (size * 1.6);
  const overEnd = 2 + rand() * (size * 2.2);
  const bow = (rand() - 0.5) * Math.min(3.2, len * 0.025);
  const drift = (rand() - 0.5) * 1.6;
  const steps = Math.max(6, Math.round(len / 14));
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const along = -overStart + t * (len + overStart + overEnd);
    const off = bow * Math.sin(Math.PI * t) + drift * t + (rand() - 0.5) * 0.5;
    const pressure = 0.45 + 0.45 * Math.sin(Math.PI * Math.min(1, t * 1.15)) + (rand() - 0.5) * 0.1;
    pts.push([x0 + ux * along + nx * off, y0 + uy * along + ny * off, pressure]);
  }
  return pts;
}

function draw(el, svg, seed, host) {
  const w = el.offsetWidth, h = el.offsetHeight;
  if (!w || !h) return;
  const rule = el.matches(RULES);
  const small = el.classList.contains('pub-org-pill');
  const size = rule ? 2.2 : small ? 2 : el.closest('.contact-row') ? 2.6 : 3.2;
  const rand = rng(seed);
  const inset = small ? 0.5 : 1;
  const sides = rule ? [[0, 1, w, 1]] : [
    [inset, inset, w - inset, inset],
    [w - inset, inset, w - inset, h - inset],
    [w - inset, h - inset, inset, h - inset],
    [inset, h - inset, inset, inset],
  ];
  svg.setAttribute('width', w);
  svg.setAttribute('height', h);
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  // inline size beats the icon-sizing rules (.contact-row svg, .pub-row-meta svg)
  svg.style.width = w + 'px';
  svg.style.height = h + 'px';
  // outlines hosted in a wrapper sit over the box; otherwise they sit at the box's own origin
  svg.style.left = (host === el ? 0 : el.offsetLeft) + 'px';
  svg.style.top = (host === el ? 0 : el.offsetTop) + 'px';
  svg.replaceChildren(...sides.map(([x0, y0, x1, y1]) => {
    const p = document.createElementNS(SVG_NS, 'path');
    // taper scales with the side's length so short sides don't turn into blobs
    const len = Math.hypot(x1 - x0, y1 - y0);
    p.setAttribute('d', pathFromStroke(getStroke(edge(x0, y0, x1, y1, rand, size), {
      size, thinning: 0.55, smoothing: 0.6, streamline: 0.35, simulatePressure: false,
      start: { taper: Math.min(size * 3, len * 0.18) }, end: { taper: Math.min(size * 4, len * 0.22) },
    })));
    return p;
  }));
}

const boxes = [...document.querySelectorAll(TARGETS + ', ' + RULES)];
const observer = new ResizeObserver(entries => {
  for (const { target } of entries) target._sketch && draw(target, target._sketch.svg, target._sketch.seed, target._sketch.host);
});

boxes.forEach((el, i) => {
  // .tl-card clips its overflow (for the logo) and an <img> can't hold children,
  // so their outlines live in the parent instead
  const host = el.matches('.tl-card, img') ? el.parentElement : el;
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', el.matches(RULES) ? 'sketch-border rule' : 'sketch-border');
  svg.setAttribute('aria-hidden', 'true');
  host.appendChild(svg);
  el._sketch = { svg, host, seed: 7919 * (i + 1) };
  draw(el, svg, el._sketch.seed, host);
  el.classList.add(el.matches(RULES) ? 'sketched-rule' : 'sketched');
  observer.observe(el);
});

// outlines hosted in a parent are positioned by offset, which can shift without the box itself
// resizing (text rewrapping beside the headshot, web fonts loading), so redraw on those too
let pending = false;
function redrawAll() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => {
    pending = false;
    boxes.forEach(el => draw(el, el._sketch.svg, el._sketch.seed, el._sketch.host));
  });
}
window.addEventListener('resize', redrawAll);
document.fonts && document.fonts.ready.then(redrawAll);
