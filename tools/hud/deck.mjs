// Clean-deck layer of the HUD design system — the Apple / Palantir pass.
//
// The HUD panels stay as the "product shots"; everything that frames them is
// rebuilt with far less chrome: one headline per section, hairline rules,
// generous space and a single amber accent. Typography uses the platform's
// display face (SF Pro on Apple devices, Inter or Segoe UI elsewhere).
//
// Same rules as the rest of tools/hud: declarative SVG, SMIL only, no script,
// no CSS, deterministic output. Every animated attribute keeps its final value
// as the base value, so a renderer without SMIL still shows the finished card.

import { HUD, MONO, r1, r3 } from './hud.mjs';
import { ent } from './fx.mjs';

export const DISPLAY =
  "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter Display', Inter, 'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif";
export const TEXT =
  "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, 'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif";

export const INK = {
  bgTop: '#140c07',
  bgBottom: '#0a0604',
  tile: '#110a06',
  tileHi: '#1a110a',
  hair: '#2f1d11',
  hair2: '#4a2b16',
  head: '#fff4e6',
  head2: '#ffc690',
  body: '#e3cdb6',
  mute: '#a38670',
  faint: '#6f5442',
  accent: HUD.line,
  warm: HUD.warm,
  ctrl: HUD.ok,
};

export const svgDoc = (w, h, label, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${ent(label)}">
${body}
</svg>
`;

/** Ease-out reveal on load. Base values are the final state. */
export const reveal = ({ dy = 12, dur = 0.9, delay = 0 } = {}) => {
  const total = r3(dur + delay);
  const k = r3(delay / (dur + delay));
  const kt = delay > 0 ? `0;${k};1` : '0;1';
  const op = delay > 0 ? '0;0;1' : '0;1';
  const tr = delay > 0 ? `0 ${dy};0 ${dy};0 0` : `0 ${dy};0 0`;
  const ks = delay > 0 ? '0 0 1 1;0.2 0.8 0.2 1' : '0.2 0.8 0.2 1';
  return `<animate attributeName="opacity" values="${op}" keyTimes="${kt}" dur="${total}s" fill="freeze"/>` +
    (dy ? `<animateTransform attributeName="transform" type="translate" values="${tr}" keyTimes="${kt}" calcMode="spline" keySplines="${ks}" dur="${total}s" fill="freeze"/>` : '');
};

/** Rounded dark card with a faint warm key light and a lit top edge. */
export function card(p, w, h, { r = 24, light = [0.1, 0], x = 0, y = 0 } = {}) {
  const defs = `<linearGradient id="${p}-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${INK.bgTop}"/><stop offset="1" stop-color="${INK.bgBottom}"/></linearGradient>
<radialGradient id="${p}-key" cx="${light[0]}" cy="${light[1]}" r="0.85"><stop offset="0" stop-color="${INK.accent}" stop-opacity="0.13"/><stop offset="1" stop-color="${INK.accent}" stop-opacity="0"/></radialGradient>
<linearGradient id="${p}-edge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${INK.head2}" stop-opacity="0"/><stop offset="0.5" stop-color="${INK.head2}" stop-opacity="0.32"/><stop offset="1" stop-color="${INK.head2}" stop-opacity="0"/></linearGradient>`;
  const body = `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="${r}" fill="url(#${p}-bg)"/>
<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="${r}" fill="url(#${p}-key)"/>
<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="${r}" fill="none" stroke="${INK.hair}"/>
<path d="M${x + r} ${y + 0.5}H${x + w - r}" stroke="url(#${p}-edge)"/>`;
  return { defs, body };
}

/** Slow glint that crosses a block of text once per cycle (never at rest on it). */
export const sheen = (id, { x0 = 0, x1 = 1200, band = 260, dur = 9, hold = 0.55, alpha = 0.42 } = {}) =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${band}" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="${alpha}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/><animateTransform attributeName="gradientTransform" type="translate" values="${x0 - band - 40} 0;${x0 - band - 40} 0;${x1 + 40} 0" keyTimes="0;${hold};1" dur="${dur}s" repeatCount="indefinite"/></linearGradient>`;

/** "Live" dot: a steady core with a ring that pings outward. */
export const liveDot = (cx, cy, { r = 4, color = INK.accent, dur = 2.4 } = {}) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="1.2" opacity="0"><animate attributeName="r" values="${r};${r * 3.4}" dur="${dur}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.7;0" dur="${dur}s" repeatCount="indefinite"/></circle><circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"/>`;

// --------------------------------------------------------------- titles --
// One headline per section. `m` / `ms` are the hand-set line breaks for the
// phone layout so no line ever has to be squeezed.
export const TITLES = [
  { code: '00', label: 'BOOT SEQUENCE', head: 'Booted. Routed. Shipped.', m: ['Booted. Routed.', 'Shipped.'] },
  {
    code: '01', label: 'MISSION BRIEF', head: 'Beyond chat. Into execution.',
    sub: 'Infrastructure that lets frontier models finish complex work, reliably.',
    m: ['Beyond chat.', 'Into execution.'], ms: ['Infrastructure that lets frontier models', 'finish complex work, reliably.'],
  },
  {
    code: '02', label: 'AGENT RUNTIME', head: 'Plan. Route. Execute. Verify.',
    sub: 'Every task runs the loop until every gate is green.',
    m: ['Plan. Route.', 'Execute. Verify.'], ms: ['Every task runs the loop until', 'every gate is green.'],
  },
  {
    code: '03', label: 'CORE PROJECT · UNIBENCH', head: 'The right model for every task.',
    sub: 'A benchmark-aware layer that routes on measured performance.',
    m: ['The right model', 'for every task.'], ms: ['A benchmark-aware layer that routes', 'on measured performance.'],
  },
  { code: '04', label: 'TECH STACK', head: 'Tools of the trade.', m: ['Tools of the trade.'] },
  {
    code: '05', label: 'MISSION CONTROL', head: 'Every agent reports in.',
    sub: 'Every event leaves a trace.',
    m: ['Every agent', 'reports in.'], ms: ['Every event leaves a trace.'],
  },
  {
    code: '06', label: 'COMMS CHANNEL', head: "Let's build.",
    sub: 'Open to collaboration — agent infrastructure, evals, model orchestration.',
    m: ["Let's build."], ms: ['Open to collaboration — agent', 'infrastructure, evals, orchestration.'],
  },
  { code: '07', label: 'TELEMETRY', head: 'By the numbers.', m: ['By the numbers.'] },
  {
    code: '08', label: 'REACTOR CORE', head: 'A real 3D atom. Zero JavaScript.',
    sub: 'Depth-sorted on the host, baked into SMIL keyframes.',
    m: ['A real 3D atom.', 'Zero JavaScript.'], ms: ['Depth-sorted on the host,', 'baked into SMIL keyframes.'],
  },
  {
    code: '09', label: 'GEOMETRY BAY', head: '4D, solids and knots. Pure SVG.',
    sub: 'Tesseract · icosahedron · torus knot',
    m: ['4D, solids and knots.', 'Pure SVG.'], ms: ['Tesseract · icosahedron · torus knot'],
  },
  {
    code: '10', label: 'ASCII BAY', head: '3D, rendered as text.',
    sub: 'A z-buffered torus and a glyph sphere, at 11 fps.',
    m: ['3D, rendered', 'as text.'], ms: ['A z-buffered torus and a glyph', 'sphere, at 11 fps.'],
  },
  {
    code: '11', label: 'AGENT INTERFACE', head: 'Readable by agents, too.',
    sub: 'A structured profile and a raw feed, one click away.',
    m: ['Readable by', 'agents, too.'], ms: ['A structured profile and a raw feed,', 'one click away.'],
  },
];

const LAST = String(TITLES.length - 1).padStart(2, '0');
const titleAlt = (t) => `${t.code} of ${LAST} — ${t.label.toLowerCase()}: ${t.head}${t.sub ? ` ${t.sub}` : ''}`;

// Whitespace is part of the layout: each title card carries transparent room
// above it (the section break) and a little below it (the gap to its panel),
// because a GitHub README gives no other control over vertical rhythm.
const PAD_TOP = 40, PAD_BOTTOM = 12;
const PAD_TOP_M = 28, PAD_BOTTOM_M = 10;

// rough advance of the display face (bold) per em, kept on the wide side so
// fallback fonts still fit
const ADV = 0.6;

function headline(p, lines, { x, y0, lh, size, est, delay = 0.12, sheenDur }) {
  const tspans = (fill) =>
    lines.map((l, k) => `<text x="${x}" y="${r1(y0 + k * lh)}" font-family="${DISPLAY}" font-size="${size}" font-weight="700" letter-spacing="${r3(-size * 0.022)}" fill="${fill}">${ent(l)}</text>`).join('');
  return `<linearGradient id="${p}-ink" gradientUnits="userSpaceOnUse" x1="${x}" y1="0" x2="${r1(x + est)}" y2="0"><stop offset="0" stop-color="${INK.head}"/><stop offset="0.62" stop-color="${INK.head}"/><stop offset="1" stop-color="${INK.head2}"/></linearGradient>
${sheen(`${p}-sh`, { x0: x, x1: x + est, dur: sheenDur, band: 220 })}
<g>${reveal({ dy: 14, dur: 0.95, delay })}${tspans(`url(#${p}-ink)`)}${tspans(`url(#${p}-sh)`)}</g>`;
}

function titleDesktop(t, i) {
  const W = 1200, p = `td${t.code}`;
  const hasSub = Boolean(t.sub);
  const H = hasSub ? 204 : 176;
  const x = 64, yEye = 62;
  const size = 52;
  const est = t.head.length * (size * ADV - 1.1);
  const yHead = hasSub ? 130 : 132;
  const ySub = 168;
  const { defs, body } = card(p, W, H);
  // page trace: twelve hairline ticks, the current one lit
  const n = TITLES.length, tw = 14, tg = 6;
  const tx1 = W - 64 - 74;
  const tx0 = tx1 - (n * tw + (n - 1) * tg);
  const ticks = Array.from({ length: n }, (_, k) => {
    const tx = tx0 + k * (tw + tg);
    if (k === i) return `<rect x="${tx}" y="${yEye - 6}" width="${tw}" height="3" rx="1.5" fill="${INK.accent}"><animate attributeName="opacity" values="1;0.35;1" dur="2.4s" repeatCount="indefinite"/></rect>`;
    return `<rect x="${tx}" y="${yEye - 6}" width="${tw}" height="3" rx="1.5" fill="${k < i ? INK.accent : INK.hair2}" opacity="${k < i ? 0.45 : 1}"/>`;
  }).join('');
  // oversized outline numeral, cropped by the card edge — an editorial cue
  const numeral = `<text x="${W - 40}" y="${H + 46}" font-family="${DISPLAY}" font-size="220" font-weight="800" letter-spacing="-8" text-anchor="end" fill="none" stroke="${INK.accent}" stroke-width="1" opacity="0.1">${t.code}</text>`;
  const sheenDur = r3(8.5 + (i % 4) * 0.6);
  const out = `<defs>
${defs}
<clipPath id="${p}-clip"><rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="24"/></clipPath>
</defs>
${body}
<g clip-path="url(#${p}-clip)">${numeral}</g>
<g>${reveal({ dy: 0, dur: 0.6 })}
${liveDot(x + 4, yEye - 5)}
<text x="${x + 22}" y="${yEye}" font-family="${MONO}" font-size="14" font-weight="700" letter-spacing="4" fill="${INK.accent}">${ent(t.label)}</text>
${ticks}
<text x="${W - 64}" y="${yEye}" font-family="${MONO}" font-size="14" font-weight="700" letter-spacing="1.5" text-anchor="end" fill="${INK.faint}"><tspan fill="${INK.head}">${t.code}</tspan> / ${LAST}</text>
</g>
${headline(p, [t.head], { x, y0: yHead, lh: 0, size, est, sheenDur })}
${hasSub ? `<g>${reveal({ dy: 8, dur: 0.9, delay: 0.32 })}<text x="${x}" y="${ySub}" font-family="${TEXT}" font-size="20" font-weight="400" fill="${INK.mute}">${ent(t.sub)}</text></g>` : ''}`;
  return svgDoc(W, H + PAD_TOP + PAD_BOTTOM, titleAlt(t), `<g transform="translate(0 ${PAD_TOP})">\n${out}\n</g>`);
}

function titleMobile(t, i) {
  const W = 640, p = `tm${t.code}`, pad = 40;
  const yEye = 66;
  const size = 46, lh = 54;
  const subSize = 23, subLh = 32;
  const yHead0 = yEye + 74;
  const yHeadN = yHead0 + (t.m.length - 1) * lh;
  const subs = t.ms ?? [];
  const ySub0 = yHeadN + 48;
  const H = (subs.length ? ySub0 + (subs.length - 1) * subLh : yHeadN) + 50;
  const est = Math.max(...t.m.map((l) => l.length)) * (size * ADV - 1);
  const { defs, body } = card(p, W, H, { r: 26, light: [0.12, 0] });
  const numeral = `<text x="${W - 26}" y="${H + 34}" font-family="${DISPLAY}" font-size="170" font-weight="800" letter-spacing="-6" text-anchor="end" fill="none" stroke="${INK.accent}" stroke-width="1" opacity="0.1">${t.code}</text>`;
  const out = `<defs>
${defs}
<clipPath id="${p}-clip"><rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="26"/></clipPath>
</defs>
${body}
<g clip-path="url(#${p}-clip)">${numeral}</g>
<g>${reveal({ dy: 0, dur: 0.6 })}
${liveDot(pad + 5, yEye - 7, { r: 5 })}
<text x="${pad + 26}" y="${yEye}" font-family="${MONO}" font-size="18" font-weight="700" letter-spacing="3" fill="${INK.accent}">${ent(t.label.replace('CORE PROJECT · ', ''))}</text>
<text x="${W - pad}" y="${yEye}" font-family="${MONO}" font-size="18" font-weight="700" letter-spacing="1" text-anchor="end" fill="${INK.faint}"><tspan fill="${INK.head}">${t.code}</tspan>/${LAST}</text>
</g>
${headline(p, t.m, { x: pad, y0: yHead0, lh, size, est, sheenDur: r3(8.5 + (i % 4) * 0.6) })}
${subs.length ? `<g>${reveal({ dy: 8, dur: 0.9, delay: 0.32 })}${subs.map((s, k) => `<text x="${pad}" y="${ySub0 + k * subLh}" font-family="${TEXT}" font-size="${subSize}" font-weight="400" fill="${INK.mute}">${ent(s)}</text>`).join('')}</g>` : ''}`;
  return svgDoc(W, H + PAD_TOP_M + PAD_BOTTOM_M, titleAlt(t), `<g transform="translate(0 ${PAD_TOP_M})">\n${out}\n</g>`);
}

export function buildTitles() {
  const out = {};
  TITLES.forEach((t, i) => {
    out[`titles/title-${t.code}.svg`] = titleDesktop(t, i);
    out[`titles/title-${t.code}-mobile.svg`] = titleMobile(t, i);
  });
  return out;
}
