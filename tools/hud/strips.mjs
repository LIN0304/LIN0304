// Strip artwork: signal divider, particle collider and the EOF footer. Same
// HUD v6 language as the panels: amber on near-black, notched frames, the
// loop-circuit comet, and nothing but SMIL for motion. The Apple / Palantir
// pass keeps them as pure motion: no captions, no corner labels.

import { HUD, MONO, r1, r3, notch, panelDefs, panelFront, flashAt } from './hud.mjs';
import { ent, rng, chipPath } from './fx.mjs';

const svgDoc = (w, h, label, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${ent(label)}">
${body}
</svg>
`;

// ----------------------------------------------------------------- divider --
export function buildDivider() {
  const W = 1200, H = 30, y = 15, p = 'dv';
  const nodes = [150, 375, 600, 825, 1050];
  const T = 4.2;
  const ticks = [];
  for (let x = 24; x < W; x += 24) {
    const major = x % 120 === 0;
    ticks.push(`<line x1="${x}" y1="${y - (major ? 5 : 2.5)}" x2="${x}" y2="${y + (major ? 5 : 2.5)}" stroke-opacity="${major ? 0.55 : 0.28}"/>`);
  }
  const pulse = (len, width, color, op, dur, rev = false) =>
    `<path d="M0 ${y}H${W}" pathLength="1000" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-opacity="${op}" stroke-dasharray="${len} ${1000 - len}"${rev ? ` transform="matrix(-1 0 0 1 ${W} 0)"` : ''}><animate attributeName="stroke-dashoffset" values="${len};${len - 1000}" dur="${dur}s" repeatCount="indefinite"/></path>`;
  const body = `<defs>
<linearGradient id="${p}-line" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${HUD.line}" stop-opacity="0"/><stop offset="0.5" stop-color="${HUD.line}" stop-opacity="0.75"/><stop offset="1" stop-color="${HUD.line}" stop-opacity="0"/></linearGradient>
</defs>
<rect x="0" y="${y - 0.5}" width="${W}" height="1" fill="url(#${p}-line)"/>
<g stroke="${HUD.line}" stroke-width="1">${ticks.join('')}</g>
${pulse(120, 1.6, HUD.line, 0.35, T)}${pulse(46, 2, HUD.glow, 0.7, T)}${pulse(18, 6, HUD.glow, 0.18, T)}${pulse(10, 2.2, HUD.cream, 1, T)}
${pulse(60, 1.2, HUD.warm, 0.35, 6.4, true)}
${nodes.map((x) => {
    const fl = flashAt(x / W, 0.45, 1, 0.08);
    const big = x === 600;
    const d = big ? 6 : 4;
    return `<polygon points="${x},${y - d} ${x + d},${y} ${x},${y + d} ${x - d},${y}" fill="${big ? '#1a0d06' : HUD.line}" stroke="${big ? HUD.warm : 'none'}" stroke-width="1.4" opacity="0.45"><animate attributeName="opacity" values="${fl.values}" keyTimes="${fl.keyTimes}" dur="${T}s" repeatCount="indefinite"/></polygon>`;
  }).join('\n')}
<circle cx="600" cy="${y}" r="2" fill="${HUD.hot}"><animate attributeName="r" values="1.6;2.6;1.6" dur="2s" repeatCount="indefinite"/></circle>`;
  return svgDoc(W, H, 'divider', body).replace('role="img" aria-label="divider"', 'aria-hidden="true"');
}

// --------------------------------------------------------------- collider --
export function buildCollider() {
  const W = 1200, H = 96, cy = 48, cx = 600, p = 'pc';
  const T = 3.2, hit = 0.4; // collision at 40% of the cycle
  const R = rng(5);
  const cav = [140, 250, 360, 470, 730, 840, 950, 1060];
  const ease = 'keySplines="0.5 0 1 1" calcMode="spline"';
  // bunch arrival at x along each half: position follows the ease curve; flash cavities at approx crossings
  const cavFlash = (x) => {
    const u = x < cx ? (x - 40) / (cx - 40) : (1160 - x) / (1160 - cx);
    const f = hit * Math.sqrt(Math.max(0, Math.min(1, u))); // inverse of ease-in ~ t^2
    return flashAt(Math.max(0.01, f), 0.25, 1, 0.05);
  };
  const sparks = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2 + R() * 0.3;
    const r0 = 6, r2 = 22 + R() * 22;
    return `<line x1="${r1(cx + Math.cos(a) * r0)}" y1="${r1(cy + Math.sin(a) * r0)}" x2="${r1(cx + Math.cos(a) * r0)}" y2="${r1(cy + Math.sin(a) * r0)}" stroke="${HUD.hot}" stroke-width="1.4" stroke-linecap="round" opacity="0"><animate attributeName="x2" values="${r1(cx + Math.cos(a) * r0)};${r1(cx + Math.cos(a) * r0)};${r1(cx + Math.cos(a) * r2)};${r1(cx + Math.cos(a) * r2)}" keyTimes="0;${hit};${r3(hit + 0.12)};1" dur="${T}s" repeatCount="indefinite"/><animate attributeName="y2" values="${r1(cy + Math.sin(a) * r0)};${r1(cy + Math.sin(a) * r0)};${r1(cy + Math.sin(a) * r2)};${r1(cy + Math.sin(a) * r2)}" keyTimes="0;${hit};${r3(hit + 0.12)};1" dur="${T}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;${hit};${r3(hit + 0.02)};${r3(hit + 0.16)};1" dur="${T}s" repeatCount="indefinite"/></line>`;
  });
  const debris = Array.from({ length: 10 }, (_, i) => {
    const a = R() * Math.PI * 2, d = 50 + R() * 90;
    const x2 = cx + Math.cos(a) * d, y2 = cy + Math.sin(a) * d * 0.4;
    return `<circle cx="${cx}" cy="${cy}" r="${r3(1 + R() * 0.8)}" fill="${HUD.warm}" opacity="0"><animate attributeName="cx" values="${cx};${cx};${r1(x2)}" keyTimes="0;${hit};1" dur="${T}s" repeatCount="indefinite"/><animate attributeName="cy" values="${cy};${cy};${r1(y2)}" keyTimes="0;${hit};1" dur="${T}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0;1;0" keyTimes="0;${hit};${r3(hit + 0.05)};1" dur="${T}s" repeatCount="indefinite"/></circle>`;
  });
  const hex = (r, rot, dur, op) => {
    const pts = Array.from({ length: 6 }, (_, i) => `${r1(cx + Math.cos(rot + (i * Math.PI) / 3) * r)},${r1(cy + Math.sin(rot + (i * Math.PI) / 3) * r)}`).join(' ');
    return `<polygon points="${pts}" fill="none" stroke="${HUD.line}" stroke-width="1" opacity="${op}"><animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="${dur > 0 ? 360 : -360} ${cx} ${cy}" dur="${Math.abs(dur)}s" repeatCount="indefinite"/></polygon>`;
  };
  const towers = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    const r0 = 30, r2 = 30 + 6 + (i % 3) * 3;
    return `<line x1="${r1(cx + Math.cos(a) * r0)}" y1="${r1(cy + Math.sin(a) * r0)}" x2="${r1(cx + Math.cos(a) * r2)}" y2="${r1(cy + Math.sin(a) * r2)}" stroke="${HUD.warm}" stroke-width="2.4" opacity="0.18"><animate attributeName="opacity" values="0.18;0.18;1;0.18" keyTimes="0;${r3(hit + 0.01)};${r3(hit + 0.03 + (i % 4) * 0.012)};1" dur="${T}s" repeatCount="indefinite"/></line>`;
  });
  const bunch = (fromX, toX, mirror) =>
    [0, 1, 2].map((k) => `<ellipse cx="${fromX}" cy="${cy}" rx="${7 - k * 2}" ry="${r1(2.2 - k * 0.5)}" fill="${k === 0 ? HUD.cream : HUD.hot}" opacity="${r3(1 - k * 0.3)}"><animate attributeName="cx" values="${fromX + (mirror ? 1 : -1) * k * 14};${toX};${toX}" keyTimes="0;${hit};1" ${ease.replace('keySplines="0.5 0 1 1"', 'keySplines="0.5 0 1 1;0 0 1 1"')} dur="${T}s" repeatCount="indefinite"/><animate attributeName="opacity" values="${r3(1 - k * 0.3)};${r3(1 - k * 0.3)};0;0" keyTimes="0;${r3(hit - 0.01)};${hit};1" dur="${T}s" repeatCount="indefinite"/></ellipse>`).join('');
  const body = `<defs>
<linearGradient id="${p}-tube" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${HUD.line}" stop-opacity="0"/><stop offset="0.12" stop-color="${HUD.line}" stop-opacity="0.6"/><stop offset="0.88" stop-color="${HUD.line}" stop-opacity="0.6"/><stop offset="1" stop-color="${HUD.line}" stop-opacity="0"/></linearGradient>
<radialGradient id="${p}-flash" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff7ea"/><stop offset="0.3" stop-color="${HUD.hot}" stop-opacity="0.8"/><stop offset="1" stop-color="${HUD.line}" stop-opacity="0"/></radialGradient>
<radialGradient id="${p}-core" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${HUD.line}" stop-opacity="0.22"/><stop offset="1" stop-color="${HUD.line}" stop-opacity="0"/></radialGradient>
</defs>
<ellipse cx="${cx}" cy="${cy}" rx="220" ry="44" fill="url(#${p}-core)"/>
<rect x="40" y="${cy - 7}" width="1120" height="1" fill="url(#${p}-tube)"/>
<rect x="40" y="${cy + 6}" width="1120" height="1" fill="url(#${p}-tube)"/>
<rect x="40" y="${cy - 0.5}" width="1120" height="1" fill="url(#${p}-tube)" opacity="0.5"/>
${cav.map((x) => { const fl = cavFlash(x); return `<rect x="${x - 7}" y="${cy - 11}" width="14" height="22" rx="2" fill="#1a0d06" stroke="${HUD.line}" stroke-width="1.2" opacity="0.25"><animate attributeName="opacity" values="${fl.values}" keyTimes="${fl.keyTimes}" dur="${T}s" repeatCount="indefinite"/></rect>`; }).join('\n')}
${hex(42, 0, 40, 0.35)}${hex(30, 0.3, -26, 0.45)}${hex(18, 0.1, 18, 0.6)}
${towers.join('')}
${bunch(40, cx - 4, false)}${bunch(1160, cx + 4, true)}
<circle cx="${cx}" cy="${cy}" r="3" fill="url(#${p}-flash)" opacity="0"><animate attributeName="r" values="3;3;34;40" keyTimes="0;${hit};${r3(hit + 0.1)};1" dur="${T}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;${hit};${r3(hit + 0.02)};${r3(hit + 0.2)};1" dur="${T}s" repeatCount="indefinite"/></circle>
${[0, 0.06].map((dl) => `<circle cx="${cx}" cy="${cy}" r="4" fill="none" stroke="${HUD.warm}" stroke-width="1.5" opacity="0"><animate attributeName="r" values="4;4;80" keyTimes="0;${r3(hit + dl)};1" dur="${T}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0;0.9;0" keyTimes="0;${r3(hit + dl)};${r3(hit + dl + 0.02)};1" dur="${T}s" repeatCount="indefinite"/></circle>`).join('')}
${sparks.join('\n')}
${debris.join('\n')}
<g fill="none" stroke="${HUD.line}" stroke-width="1.2" opacity="0.7"><circle cx="20" cy="${cy}" r="9"/><path d="M14 ${cy}h12M20 ${cy - 6}v12"/><circle cx="1180" cy="${cy}" r="9"/><path d="M1174 ${cy}h12M1180 ${cy - 6}v12"/></g>`;
  return svgDoc(W, H, 'Particle collider — counter-propagating beams race through RF cavities and collide at the interaction point in a flash of shockwave rings, sparks and debris; pure SVG SMIL, no JavaScript', body);
}

// ----------------------------------------------------------------- footer --
const EOF_ROWS = [
  '███████╗ ██████╗ ███████╗',
  '██╔════╝██╔═══██╗██╔════╝',
  '█████╗  ██║   ██║█████╗  ',
  '██╔══╝  ██║   ██║██╔══╝  ',
  '███████╗╚██████╔╝██║     ',
  '╚══════╝ ╚═════╝ ╚═╝     ',
];

export function buildFooter() {
  const W = 1200, H = 140, p = 'eof';
  const g = notch(6, 6, W - 12, H - 12, { big: 16, small: 6 });
  const size = 14, len = 25 * size * 0.6 + 6, ex = 600 - len / 2, ey = 44;
  // heartbeat trace: flat → spike → flat, repeated, drawn as a polyline
  const ecg = [];
  const base = 76;
  for (let x = 14; x <= 1186; x += 4) {
    const k = ((x - 14) % 196);
    let y = base;
    if (k >= 84 && k < 92) y = base - (k - 84) * 1.2;
    else if (k >= 92 && k < 96) y = base + 16;
    else if (k >= 96 && k < 100) y = base - 30;
    else if (k >= 100 && k < 106) y = base + 6;
    ecg.push(`${x},${r1(y)}`);
  }
  const ecgPath = `M${ecg.join('L')}`;
  const T = 3.8;
  const trace = (len2, width, color, op) =>
    `<path d="${ecgPath}" pathLength="1000" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" stroke-opacity="${op}" stroke-dasharray="${len2} ${1000 - len2}"><animate attributeName="stroke-dashoffset" values="${len2};${len2 - 1000}" dur="${T}s" repeatCount="indefinite"/></path>`;
  const rows = (fill) => `<g font-family="${MONO}" font-size="${size}" fill="${fill}">${EOF_ROWS.map((r, i) => `<text x="${r1(ex)}" y="${r1(ey + i * size)}" xml:space="preserve" textLength="${r1(len)}" lengthAdjust="spacingAndGlyphs">${ent(r)}</text>`).join('')}</g>`;
  const body = `<defs>
${panelDefs(p)}
<linearGradient id="${p}-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140a05"/><stop offset="1" stop-color="#0a0503"/></linearGradient>
<linearGradient id="${p}-name" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff7ea"/><stop offset="1" stop-color="#ffb057"/></linearGradient>
<filter id="${p}-bloom" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
<radialGradient id="${p}-pool" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${HUD.line}" stop-opacity="0.2"/><stop offset="1" stop-color="${HUD.line}" stop-opacity="0"/></radialGradient>
<clipPath id="${p}-clip"><path d="${g.d}"/></clipPath>
</defs>
<path d="${g.d}" fill="url(#${p}-bg)"/>
<g clip-path="url(#${p}-clip)">
<ellipse cx="600" cy="${H / 2}" rx="320" ry="70" fill="url(#${p}-pool)"/>
<path d="${ecgPath}" fill="none" stroke="${HUD.border}" stroke-width="1"/>
${trace(220, 1.4, HUD.line, 0.35)}${trace(80, 2, HUD.glow, 0.8)}${trace(30, 7, HUD.glow, 0.15)}${trace(12, 2.4, HUD.cream, 1)}
<path d="${chipPath(ex - 22, 20, len + 44, 100, 12)}" fill="#0b0503" stroke="${HUD.border}"/>
<g opacity="0.6" filter="url(#${p}-bloom)">${rows(HUD.line)}</g>
${rows(`url(#${p}-name)`)}
</g>
${panelFront(p, g)}`;
  return svgDoc(W, H, 'EOF — end of profile, over a running heartbeat trace', body);
}
