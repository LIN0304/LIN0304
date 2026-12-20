// Sector 05 — mission control. 980×316, HUD v6 chrome.
//
// Apple / Palantir pass, rebuilt from the hand-authored panel: no log lines,
// no percentages, no state words. Left, the fleet: four agents, each an icon,
// a name and a progress rail that charges and lands green. Right, the trace:
// one run as a waterfall of spans (plan → route → exec → crit → vrfy) that a
// playhead reveals, with the critic's flag and the retry it triggers.

import { HUD, MONO, r1, r3, notch, panelDefs, panelBack, panelFront } from './hud.mjs';
import { glyph } from './showcase.mjs';

const W = 980, H = 316, P = 'mc';
const T = 8; // trace replay cycle (s)

const FLEET = [
  ['planner', 'plan', 3.4, 0.0],
  ['executor', 'code', 4.6, 0.6],
  ['critic', 'eval', 2.8, 1.2],
  ['verifier', 'verify', 3.9, 0.3],
];
// lane, start, end (fractions of the run), emphasis
const SPANS = [
  [0, 0.0, 0.16],
  [1, 0.14, 0.26],
  [2, 0.24, 0.52],
  [3, 0.5, 0.62, 'flag'],
  [2, 0.62, 0.78, 'retry'],
  [3, 0.77, 0.86],
  [4, 0.85, 0.98],
];
const LANES = ['plan', 'route', 'exec', 'crit', 'vrfy'];

/** One fleet row: icon tile, name, charging rail, status dot that lands green. */
function agent(y, [name, icon, dur, delay]) {
  const x = 34, box = 36, rx = 196, rw = 214;
  const k = (s) => r3(s / dur);
  const fill = 0.78; // share of the cycle spent charging
  return `<rect x="${x}" y="${y - box / 2}" width="${box}" height="${box}" rx="9" fill="${HUD.line}" fill-opacity="0.1" stroke="${HUD.line}" stroke-opacity="0.4"/>
${glyph(icon, x + 7, y - 11, 22, HUD.warm)}
<text x="${x + box + 16}" y="${y + 5}" font-family="${MONO}" font-size="14" font-weight="800" letter-spacing="0.6" fill="#ffe2bd">${name}</text>
<rect x="${rx}" y="${y - 4}" width="${rw}" height="8" rx="4" fill="#2a1509"/>
<rect x="${rx}" y="${y - 4}" width="${r1(rw * 0.7)}" height="8" rx="4" fill="${HUD.glow}"><animate attributeName="width" values="0;${rw};${rw}" keyTimes="0;${k(dur * fill)};1" dur="${dur}s" begin="-${delay}s" repeatCount="indefinite"/><animate attributeName="fill" values="${HUD.glow};${HUD.glow};${HUD.ok};${HUD.ok}" keyTimes="0;${k(dur * fill - 0.01)};${k(dur * fill)};1" calcMode="discrete" dur="${dur}s" begin="-${delay}s" repeatCount="indefinite"/></rect>
<circle cx="${rx + rw + 18}" cy="${y}" r="4.5" fill="${HUD.ok}"><animate attributeName="fill" values="${HUD.warn};${HUD.warn};${HUD.ok};${HUD.ok}" keyTimes="0;${k(dur * fill - 0.01)};${k(dur * fill)};1" calcMode="discrete" dur="${dur}s" begin="-${delay}s" repeatCount="indefinite"/></circle>`;
}

/** The run as a trace waterfall revealed by a playhead. */
function trace() {
  const x0 = 504, lx = 560, tw = 384, y0 = 84, step = 40, bh = 14;
  const run = T * 0.82; // playhead travel time; then hold and reset
  const k = (s) => r3(s / T);
  const out = [];
  // lanes + ticks
  LANES.forEach((name, i) => {
    const y = y0 + i * step;
    out.push(`<text x="${x0}" y="${y + 4.5}" font-family="${MONO}" font-size="12" font-weight="700" fill="${HUD.title}">${name}</text>`);
    out.push(`<rect x="${lx}" y="${y}" width="${tw}" height="1" fill="${HUD.rule}"/>`);
  });
  const axisY = y0 + LANES.length * step - 12;
  for (let t = 0; t <= 8; t++) out.push(`<rect x="${r1(lx + (tw * t) / 8)}" y="${axisY}" width="1" height="${t % 4 ? 4 : 7}" fill="${HUD.dim}"/>`);
  out.push(`<rect x="${lx}" y="${axisY}" width="${tw}" height="1" fill="${HUD.dim}"/>`);
  // spans, clipped by the playhead
  out.push(`<clipPath id="${P}-reveal"><rect x="${lx - 2}" y="${y0 - 20}" width="${tw + 30}" height="${LANES.length * step + 8}"><animate attributeName="width" values="0;${tw + 30};${tw + 30}" keyTimes="0;${k(run)};1" dur="${T}s" repeatCount="indefinite"/></rect></clipPath>`);
  const spans = SPANS.map(([lane, a, b, tag]) => {
    const y = y0 + lane * step;
    const x = lx + a * tw, w = (b - a) * tw;
    const fill = tag === 'flag' ? HUD.err : tag === 'retry' ? HUD.warm : HUD.glow;
    const op = tag ? 0.95 : 0.85;
    return `<rect x="${r1(x)}" y="${y - bh / 2}" width="${r1(w)}" height="${bh}" rx="3" fill="${fill}" fill-opacity="${op}"/>`;
  });
  // retry link: the critic's flag sends exec around again
  const fx = lx + 0.62 * tw;
  spans.push(`<path d="M${r1(fx)} ${y0 + 3 * step - bh / 2}V${y0 + 2 * step + bh / 2}" stroke="${HUD.err}" stroke-width="1.4" stroke-dasharray="2 3"/>`);
  // ship mark at the end of verify
  const sx = lx + 0.98 * tw + 10, sy = y0 + 4 * step;
  spans.push(`<circle cx="${r1(sx)}" cy="${sy}" r="7" fill="${HUD.ok}" fill-opacity="0.18" stroke="${HUD.ok}"/><path d="M${r1(sx - 3.2)} ${sy}l2.2 2.3 4.2-4.6" fill="none" stroke="${HUD.ok}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`);
  out.push(`<g clip-path="url(#${P}-reveal)">${spans.join('\n')}</g>`);
  // playhead
  out.push(`<g><rect x="${lx}" y="${y0 - 18}" width="1.5" height="${LANES.length * step + 2}" fill="${HUD.cream}" opacity="0.8"/><circle cx="${lx + 0.75}" cy="${y0 - 18}" r="3" fill="${HUD.cream}"/><animateTransform attributeName="transform" type="translate" values="0 0;${tw} 0;${tw} 0" keyTimes="0;${k(run)};1" dur="${T}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;0;0" keyTimes="0;${k(run)};${k(run + 0.3)};1" dur="${T}s" repeatCount="indefinite"/></g>`);
  return out.join('\n');
}

export function buildControl() {
  const g = notch(10, 8, W - 20, H - 16);
  const rows = FLEET.map((a, i) => agent(96 + i * 52, a)).join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-labelledby="mc-title mc-desc">
<title id="mc-title">Mission control — live agent fleet</title>
<desc id="mc-desc">Animated mission-control panel: four agents — planner, executor, critic and verifier — charge their progress rails and land green, beside a trace of one run drawn as a waterfall of spans: plan, route, execute, critique and verify, where the critic flags the first execution, a retry follows, and the run ships.</desc>
<defs>
<linearGradient id="${P}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#150b06"/><stop offset="0.6" stop-color="#0d0704"/><stop offset="1" stop-color="#170b05"/></linearGradient>
<pattern id="${P}-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="${HUD.line}" stroke-opacity="0.04"/></pattern>
<pattern id="${P}-scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#000" fill-opacity="0.08"/><rect y="2" width="4" height="2" fill="#fff" fill-opacity="0.012"/></pattern>
${panelDefs(P)}
<clipPath id="${P}-clip"><path d="${g.d}"/></clipPath>
</defs>
${panelBack(P, g, { bg: `url(#${P}-bg)` })}
<g clip-path="url(#${P}-clip)">
<rect width="${W}" height="${H}" fill="url(#${P}-grid)"/>
<rect x="472" y="56" width="1" height="${H - 80}" fill="${HUD.rule}"/>
${rows}
${trace()}
<path d="${g.d}" fill="url(#${P}-scan)"/>
</g>
${panelFront(P, g)}
</svg>
`;
}
