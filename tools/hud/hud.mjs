// HUD v6 — the design system every artwork on this profile wears.
//
// Pure string builders: each function returns declarative SVG (SMIL only — no
// script, no CSS) so the output keeps working as a plain <img> on GitHub.
//
// Signature motif: the LOOP CIRCUIT. Every panel is a notched frame with a
// comet of light running its perimeter forever — the agent loop, literally —
// and each corner guard flashes as the comet passes through it. The flash
// timing is computed from the frame geometry, so it stays in sync on any size.

export const MONO =
  "ui-monospace, SFMono-Regular, Menlo, Consolas, 'DejaVu Sans Mono', 'Liberation Mono', monospace";
export const SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";

// Reactor amber on near-black. Green is reserved for OK states and cyan for
// the rare chromatic accents, so the amber never has to fight for attention.
export const HUD = {
  bgTop: '#140b06',
  bgBottom: '#0e0804',
  chrome: '#1b0e07',
  chromeHi: '#27140a',
  border: '#673110',
  rim: '#b85d1d',
  rule: '#3b2111',
  dim: '#7a4a24',
  label: '#cc6b2c',
  title: '#d7a679',
  line: '#ff7a1a',
  glow: '#ff8a22',
  warm: '#ffb057',
  hot: '#ffd08a',
  pale: '#ffca88',
  cream: '#fff1de',
  ok: '#62e6a8',
  warn: '#ffbd5a',
  err: '#ff6b5a',
  cyan: '#5ad7ff',
};

// Comet speed in px/s — one calm pace shared by every frame on the page.
export const COMET_SPEED = 300;
const DRAW_IN = 1.6; // seconds for a frame to trace itself on load

export const r1 = (n) => {
  const v = Math.round(n * 10) / 10;
  return Object.is(v, -0) ? '0' : String(v);
};
export const r3 = (n) => {
  const v = Math.round(n * 1000) / 1000;
  return Object.is(v, -0) ? '0' : String(v);
};
export const escXml = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const TAN_22_5 = Math.tan(Math.PI / 8);

/**
 * Geometry of a notched panel: big cuts top-left + bottom-right, small cuts on
 * the other two corners. Returns the outline path, a comet path that starts at
 * the top-middle (so no corner sits on the loop's seam), its length, and where
 * along the loop (0..1) the comet crosses each corner.
 */
export function notch(x, y, w, h, { big = 16, small = 6 } = {}) {
  const pts = [
    [x + big, y], [x + w - small, y], [x + w, y + small], [x + w, y + h - big],
    [x + w - big, y + h], [x + small, y + h], [x, y + h - small], [x, y + big],
  ];
  const d = `M${pts.map(([px, py]) => `${r1(px)} ${r1(py)}`).join('L')}Z`;
  const top = [x + w / 2, y];
  const loopPts = [top, ...pts.slice(1), pts[0], top];
  const seg = [];
  for (let i = 1; i < loopPts.length; i++) {
    seg.push(Math.hypot(loopPts[i][0] - loopPts[i - 1][0], loopPts[i][1] - loopPts[i - 1][1]));
  }
  const perimeter = seg.reduce((a, b) => a + b, 0);
  const at = (segIndex) => (seg.slice(0, segIndex).reduce((a, b) => a + b, 0) + seg[segIndex] / 2) / perimeter;
  // loop segments: 0 top-right half, 1 TR cut, 2 right, 3 BR cut, 4 bottom, 5 BL cut, 6 left, 7 TL cut, 8 top-left half
  const corners = {
    tr: { f: at(1), P: [x + w, y], A: [-1, 0], B: [0, 1], c: small },
    br: { f: at(3), P: [x + w, y + h], A: [0, -1], B: [-1, 0], c: big },
    bl: { f: at(5), P: [x, y + h], A: [1, 0], B: [0, -1], c: small },
    tl: { f: at(7), P: [x, y], A: [0, 1], B: [1, 0], c: big },
  };
  const loop = `M${loopPts.map(([px, py]) => `${r1(px)} ${r1(py)}`).join('L')}`;
  return { x, y, w, h, big, small, d, loop, perimeter, corners };
}

/** Header strip clipped to the notched top edge. */
export function headerPath(g, hh = 36) {
  const { x, y, w, big, small } = g;
  return `M${r1(x + big)} ${r1(y)}H${r1(x + w - small)}L${r1(x + w)} ${r1(y + small)}V${r1(y + hh)}H${r1(x)}V${r1(y + big)}Z`;
}

/** Bracket that hugs a notched corner from the outside, offset `gap` px. */
function guardPoints({ P, A, B, c }, arm, gap) {
  const k = c - TAN_22_5 * gap;
  const p = (a, b) => [P[0] + A[0] * a + B[0] * b, P[1] + A[1] * a + B[1] * b];
  // A runs along edge one, B along edge two; outward = −B for edge one, −A for edge two
  const pts = [p(c + arm, -gap), p(k, -gap), p(-gap, k), p(-gap, c + arm)];
  return pts.map(([px, py]) => `${r1(px)},${r1(py)}`).join(' ');
}

/** Opacity pulse that peaks at loop fraction f and decays over `w`. */
export function flashAt(f, lo, hi, w = 0.06) {
  const a = Math.max(0.001, f - 0.004);
  const b = Math.min(0.999, f + w);
  return { values: `${lo};${lo};${hi};${lo};${lo}`, keyTimes: `0;${r3(a)};${r3(f)};${r3(b)};1` };
}

/** Defs the panel builders reference. Prefix keeps ids unique per document. */
export function panelDefs(id) {
  return `<linearGradient id="${id}-hdr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HUD.chromeHi}"/><stop offset="1" stop-color="${HUD.chrome}"/></linearGradient>
<linearGradient id="${id}-rule" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${HUD.line}" stop-opacity="0"/><stop offset="0.5" stop-color="${HUD.warm}" stop-opacity="0.9"/><stop offset="1" stop-color="${HUD.line}" stop-opacity="0"/></linearGradient>
<linearGradient id="${id}-rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HUD.rim}"/><stop offset="0.45" stop-color="${HUD.border}"/><stop offset="1" stop-color="#4f260d"/></linearGradient>
<linearGradient id="${id}-lite" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HUD.line}" stop-opacity="0.07"/><stop offset="0.3" stop-color="${HUD.line}" stop-opacity="0"/></linearGradient>
<radialGradient id="${id}-vig" cx="0.5" cy="0.42" r="0.78"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.34"/></radialGradient>`;
}

export const panelClip = (id, g) => `<clipPath id="${id}-clip"><path d="${g.d}"/></clipPath>`;

/**
 * Panel back layer: notched body + header strip + status pips + sector chip.
 * `bg` is the body fill. Callers place the title / right-hand readouts.
 */
export function panelBack(id, g, { bg, code, hh = 36, pips = true } = {}) {
  const { x, y, w } = g;
  const cy = y + hh / 2;
  const out = [
    `<path d="${g.d}" fill="${bg}"/>`,
    `<path d="${headerPath(g, hh)}" fill="url(#${id}-hdr)"/>`,
    `<rect x="${r1(x)}" y="${r1(y + hh)}" width="${r1(w)}" height="1" fill="${HUD.border}"/>`,
    `<rect x="${r1(x)}" y="${r1(y + hh)}" width="${r1(w)}" height="1" fill="url(#${id}-rule)" opacity="0.85"/>`,
  ];
  if (pips) {
    // The old traffic lights, re-cut as HUD status diamonds.
    [[HUD.err, 0], [HUD.warn, 0], [HUD.ok, 1]].forEach(([fill, live], i) => {
      const px = x + 24 + i * 18;
      const shape = `${r1(px)},${r1(cy - 5)} ${r1(px + 5)},${r1(cy)} ${r1(px)},${r1(cy + 5)} ${r1(px - 5)},${r1(cy)}`;
      out.push(live
        ? `<polygon points="${shape}" fill="${fill}"><animate attributeName="opacity" values="1;0.55;1" dur="2.4s" repeatCount="indefinite"/></polygon>`
        : `<polygon points="${shape}" fill="${fill}" opacity="0.85"/>`);
    });
  }
  if (code) {
    const cx0 = x + (pips ? 84 : 20);
    const label = `SEC·${code}`;
    const cw = 9 + label.length * 6.4;
    out.push(`<path d="M${r1(cx0 + 4)} ${r1(cy - 8)}H${r1(cx0 + cw)}V${r1(cy + 4)}L${r1(cx0 + cw - 4)} ${r1(cy + 8)}H${r1(cx0)}V${r1(cy - 4)}Z" fill="${HUD.line}" fill-opacity="0.12" stroke="${HUD.line}" stroke-opacity="0.75" stroke-width="1"/>`,
      `<text x="${r1(cx0 + cw / 2)}" y="${r1(cy + 3.4)}" font-family="${MONO}" font-size="9.5" font-weight="800" fill="${HUD.warm}" text-anchor="middle" letter-spacing="1">${label}</text>`);
  }
  return out.join('\n');
}

/**
 * Panel front layer, drawn last: lighting, vignette, inner hairline, the frame
 * tracing itself in, the loop-circuit comet and the corner guards that flash
 * as it passes.
 */
export function panelFront(id, g, { comet = true, guards = true, speed = COMET_SPEED, delay = 0 } = {}) {
  const { x, y, w, h } = g;
  const T = Math.max(4, Math.round((g.perimeter / speed) * 10) / 10);
  const inner = notch(x + 3, y + 3, w - 6, h - 6, { big: g.big - 1.2, small: Math.max(2, g.small - 1.2) });
  const b = (s) => `${r3(s + delay)}s`;
  const out = [
    `<path d="${g.d}" fill="url(#${id}-lite)" pointer-events="none"/>`,
    `<path d="${g.d}" fill="url(#${id}-vig)" pointer-events="none"/>`,
    `<path d="${inner.d}" fill="none" stroke="${HUD.rule}" stroke-width="1" opacity="0.7"/>`,
    `<path d="${g.loop}" pathLength="1000" fill="none" stroke="url(#${id}-rim)" stroke-width="1.5" stroke-dasharray="1000" stroke-dashoffset="1000"><animate attributeName="stroke-dashoffset" values="1000;0" dur="${DRAW_IN}s" begin="${b(0)}" fill="freeze"/></path>`,
  ];
  if (comet) {
    // Stacked strokes instead of a blur filter: a filter on a frame-sized path
    // would re-rasterize the whole panel every frame. The wide faint stroke
    // under the head reads as bloom at a fraction of the cost.
    const layer = (len, width, color, opacity) =>
      `<path d="${g.loop}" pathLength="1000" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-opacity="${opacity}" stroke-dasharray="${len} ${1000 - len}"><animate attributeName="stroke-dashoffset" values="${len};${len - 1000}" dur="${T}s" begin="${b(0)}" repeatCount="indefinite"/></path>`;
    out.push(`<g opacity="0"><animate attributeName="opacity" values="0;1" dur="0.8s" begin="${b(DRAW_IN - 0.4)}" fill="freeze"/>`,
      layer(150, 2, HUD.line, 0.22),
      layer(64, 2.2, HUD.glow, 0.5),
      layer(24, 8, HUD.glow, 0.16),
      layer(13, 2.6, HUD.cream, 1),
      '</g>');
  }
  if (guards) {
    for (const k of ['tl', 'tr', 'br', 'bl']) {
      const cn = g.corners[k];
      const big = cn.c >= 10;
      const pts = guardPoints(cn, big ? 12 : 9, 4.5);
      const fl = flashAt(cn.f, big ? 0.62 : 0.45, 1);
      const anim = comet
        ? `<animate attributeName="opacity" values="${fl.values}" keyTimes="${fl.keyTimes}" dur="${T}s" begin="${b(0)}" repeatCount="indefinite"/>`
        : '';
      out.push(`<polyline points="${pts}" fill="none" stroke="${big ? HUD.glow : HUD.line}" stroke-width="${big ? 2.2 : 1.6}" stroke-linecap="square" stroke-linejoin="miter" opacity="${big ? 0.62 : 0.45}">${anim}</polyline>`);
    }
  }
  return out.join('\n');
}

/** Small caps section label with the amber tick, shared across the HUDs. */
export const hudLabel = (x, y, text, { anchor = 'start', color = HUD.label } = {}) =>
  `<rect x="${r1(anchor === 'end' ? x - 6 : x)}" y="${r1(anchor === 'end' ? y - 16 : y - 8)}" width="6" height="3" fill="${HUD.line}"/>
<text x="${r1(anchor === 'end' ? x : x + 12)}" y="${r1(y)}" font-family="${MONO}" font-size="10" font-weight="700" fill="${color}" letter-spacing="2" text-anchor="${anchor}">${escXml(text)}</text>`;
