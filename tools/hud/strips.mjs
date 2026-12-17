// Strip artwork: live ticker, signal divider, sector rails, particle collider
// and the EOF footer. Same HUD v6 language as the panels: amber on near-black,
// notched frames, the loop-circuit comet, and nothing but SMIL for motion.

import { HUD, MONO, SANS, r1, r3, notch, panelDefs, panelFront, flashAt } from './hud.mjs';
import { ent, seg7, rng, chipPath } from './fx.mjs';

const svgDoc = (w, h, label, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${ent(label)}">
${body}
</svg>
`;

// ------------------------------------------------------------------ ticker --
const TICKER = [
  'AGENT SKILLS', 'AGENT HARNESSES', 'LOOP ENGINEERING', 'MODEL ORCHESTRATION',
  'BENCHMARK-DRIVEN EVALS', 'TRACES OVER VIBES', 'MEMORY BY DESIGN', 'FAILURE RECOVERY',
  'TOOL USE ON DEMAND', 'HITL GATES', 'UNIBENCH ROUTING',
];

export function buildTicker() {
  const W = 1200, H = 40, p = 'tk';
  const g = notch(6, 6, W - 12, H - 12, { big: 10, small: 4 });
  const size = 11, ls = 2.2, adv = size * 0.6 + ls;
  const gap = '     ';
  let chars = 0;
  const spans = TICKER.map((t) => {
    chars += 2 + t.length + gap.length;
    return `<tspan fill="${HUD.line}">&#9670;</tspan><tspan fill="#ffe2bd"> ${ent(t)}</tspan><tspan>${gap}</tspan>`;
  }).join('');
  const L = Math.round(chars * adv);
  const x0 = 112, xEnd = 1146, mid = H / 2;
  const copy = (x) => `<text x="${x}" y="${r1(mid + 4)}" font-family="${MONO}" font-size="${size}" font-weight="800" letter-spacing="${ls}" textLength="${L}" lengthAdjust="spacingAndGlyphs" xml:space="preserve">${spans}</text>`;
  const dur = r1(L / 55);
  const body = `<defs>
${panelDefs(p)}
<linearGradient id="${p}-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0d06"/><stop offset="1" stop-color="#0d0703"/></linearGradient>
<linearGradient id="${p}-live" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb057"/><stop offset="1" stop-color="#ff6a10"/></linearGradient>
<linearGradient id="${p}-edge" gradientUnits="userSpaceOnUse" x1="${x0}" y1="0" x2="${xEnd}" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.06" stop-color="#fff"/><stop offset="0.94" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="${p}-mask"><rect x="${x0}" y="0" width="${xEnd - x0}" height="${H}" fill="url(#${p}-edge)"/></mask>
<clipPath id="${p}-clip"><path d="${g.d}"/></clipPath>
</defs>
<path d="${g.d}" fill="url(#${p}-bg)"/>
<g clip-path="url(#${p}-clip)">
<rect x="0" y="0" width="100" height="${H}" fill="url(#${p}-live)"/>
<path d="M100 0L108 ${mid}L100 ${H}Z" fill="#ff8a22"/>
<circle cx="26" cy="${mid}" r="3.6" fill="#1a0c04"><animate attributeName="opacity" values="1;0.2;1" dur="1.2s" repeatCount="indefinite"/></circle>
<text x="36" y="${r1(mid + 4)}" font-family="${MONO}" font-size="11.5" font-weight="900" letter-spacing="3" fill="#1a0c04">LIVE</text>
<g mask="url(#${p}-mask)"><g>${copy(x0)}${copy(x0 + L)}<animateTransform attributeName="transform" type="translate" values="0 0;${-L} 0" dur="${dur}s" repeatCount="indefinite"/></g></g>
<rect x="0" y="-12" width="70" height="${H + 24}" fill="#fff" opacity="0.05" transform="skewX(-20)"><animate attributeName="x" values="${x0 - 80};${xEnd + 60}" dur="5.5s" repeatCount="indefinite"/></rect>
${[0, 1, 2, 3, 4].map((i) => `<rect x="${1156 + i * 6}" y="${mid - 6}" width="3.5" height="12" fill="${HUD.line}" opacity="0.85"><animate attributeName="height" values="3;12;6;10;3" dur="${r3(1.1 + i * 0.23)}s" repeatCount="indefinite"/><animate attributeName="y" values="${mid + 3};${mid - 6};${mid};${mid - 4};${mid + 3}" dur="${r3(1.1 + i * 0.23)}s" repeatCount="indefinite"/></rect>`).join('')}
</g>
${panelFront(p, g)}`;
  return svgDoc(W, H, 'Live ticker: ' + TICKER.join(' · ').toLowerCase(), body);
}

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

// ------------------------------------------------------------ sector rails --
export const SECTORS = [
  ['00', 'SYSTEM BOOT'],
  ['01', 'OPERATOR PROFILE'],
  ['02', 'EXECUTION LOOP'],
  ['03', 'MODEL INTELLIGENCE LAYER'],
  ['04', 'TOOLCHAIN'],
  ['05', 'FLEET OPERATIONS'],
  ['06', 'OPEN CHANNELS'],
  ['07', 'SIGNAL METRICS'],
  ['08', 'POWER PLANT'],
  ['09', 'RENDER TESTS'],
  ['10', 'TEXT RENDERER'],
  ['11', 'MACHINE-READABLE PROFILE'],
];

function buildRail(index) {
  const [code, label] = SECTORS[index];
  const W = 1200, H = 60, p = `rl${code}`;
  const g = notch(6, 6, W - 12, H - 12, { big: 12, small: 5 });
  const n = SECTORS.length;
  const segW = 22, segGap = 5, trackW = n * segW + (n - 1) * segGap;
  const tx = 1110 - trackW, ty = 24, th = 12;
  const seg = (i) => {
    const x = tx + i * (segW + segGap);
    const d = `M${r1(x + 4)} ${ty}H${r1(x + segW)}L${r1(x + segW - 4)} ${ty + th}H${r1(x)}Z`;
    if (i < index) return `<path d="${d}" fill="${HUD.line}" opacity="0.8"/>`;
    if (i === index) return `<path d="${d}" fill="${HUD.hot}"><animate attributeName="opacity" values="1;0.45;1" dur="1.4s" repeatCount="indefinite"/></path><path d="${d}" fill="none" stroke="${HUD.cream}" stroke-width="1" opacity="0.6"/>`;
    return `<path d="${d}" fill="none" stroke="#5a2c0f" stroke-width="1"/>`;
  };
  const digits = code.split('').map((ch, i) => seg7(ch, 30 + i * 21, 16, 28, { on: HUD.hot, off: '#2c170a' })).join('');
  const body = `<defs>
${panelDefs(p)}
<linearGradient id="${p}-bg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1c0e06"/><stop offset="0.45" stop-color="#100804"/><stop offset="1" stop-color="#150a05"/></linearGradient>
<filter id="${p}-bloom" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.2"/></filter>
<pattern id="${p}-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1" height="6" fill="${HUD.line}" fill-opacity="0.07"/></pattern>
<clipPath id="${p}-clip"><path d="${g.d}"/></clipPath>
</defs>
<path d="${g.d}" fill="url(#${p}-bg)"/>
<g clip-path="url(#${p}-clip)">
<rect x="0" y="0" width="86" height="${H}" fill="url(#${p}-hatch)"/>
<rect x="86" y="10" width="1" height="${H - 20}" fill="${HUD.border}"/>
<g opacity="0.85" filter="url(#${p}-bloom)">${code.split('').map((ch, i) => seg7(ch, 30 + i * 21, 16, 28, { on: HUD.line, off: 'none' })).join('')}</g>
${digits}
<text x="102" y="27" font-family="${MONO}" font-size="9" font-weight="700" letter-spacing="3.5" fill="${HUD.dim}">SECTOR ${code} // ${String(n - 1).padStart(2, '0')}</text>
<text x="102" y="45" font-family="${MONO}" font-size="15" font-weight="800" letter-spacing="3.2" fill="#ffe2bd">${ent(label)}</text>
<rect x="0" y="0" width="90" height="${H}" fill="#fff" opacity="0.045" transform="skewX(-22)"><animate attributeName="x" values="-120;${W + 60}" dur="6.5s" begin="${r3(index * 0.37)}s" repeatCount="indefinite"/></rect>
<text x="${r1(tx)}" y="${ty - 6}" font-family="${MONO}" font-size="8" font-weight="700" letter-spacing="2" fill="${HUD.dim}">PAGE TRACE</text>
${Array.from({ length: n }, (_, i) => seg(i)).join('')}
<text x="1176" y="${ty + 10}" font-family="${MONO}" font-size="12.5" font-weight="800" letter-spacing="1.5" fill="${HUD.warm}" text-anchor="end">${code}<tspan fill="${HUD.dim}">/${String(n - 1).padStart(2, '0')}</tspan></text>
</g>
${panelFront(p, g)}`;
  return svgDoc(W, H, `Sector ${code} — ${label.toLowerCase()}`, body);
}

export function buildRails() {
  const out = {};
  SECTORS.forEach(([code], i) => { out[`sector/sector-${code}.svg`] = buildRail(i); });
  return out;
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
<g font-family="${MONO}" font-size="9" font-weight="800" letter-spacing="2" fill="${HUD.dim}"><text x="40" y="${cy - 18}">BEAM A &#9656;</text><text x="1160" y="${cy - 18}" text-anchor="end">&#9666; BEAM B</text><text x="${cx}" y="${H - 6}" text-anchor="middle">IP&#183;01</text></g>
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
  const W = 1200, H = 156, p = 'eof';
  const g = notch(6, 6, W - 12, H - 12, { big: 16, small: 6 });
  const size = 14, len = 25 * size * 0.6 + 6, ex = 600 - len / 2, ey = 40;
  // heartbeat trace: flat → spike → flat, repeated, drawn as a polyline
  const ecg = [];
  const base = 82;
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
  const tag = '└──▶ EOF · transmission ends — the loop continues';
  const body = `<defs>
${panelDefs(p)}
<linearGradient id="${p}-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140a05"/><stop offset="1" stop-color="#0a0503"/></linearGradient>
<linearGradient id="${p}-name" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff7ea"/><stop offset="1" stop-color="#ffb057"/></linearGradient>
<filter id="${p}-bloom" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
<radialGradient id="${p}-pool" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${HUD.line}" stop-opacity="0.2"/><stop offset="1" stop-color="${HUD.line}" stop-opacity="0"/></radialGradient>
<clipPath id="${p}-clip"><path d="${g.d}"/></clipPath>
<clipPath id="${p}-type"><rect x="414" y="120" width="0" height="22"><animate attributeName="width" values="0;374" dur="1.8s" begin="0.8s" fill="freeze"/></rect></clipPath>
</defs>
<path d="${g.d}" fill="url(#${p}-bg)"/>
<g clip-path="url(#${p}-clip)">
<ellipse cx="600" cy="74" rx="320" ry="70" fill="url(#${p}-pool)"/>
<path d="${ecgPath}" fill="none" stroke="${HUD.border}" stroke-width="1"/>
${trace(220, 1.4, HUD.line, 0.35)}${trace(80, 2, HUD.glow, 0.8)}${trace(30, 7, HUD.glow, 0.15)}${trace(12, 2.4, HUD.cream, 1)}
<path d="${chipPath(ex - 22, 26, len + 44, 100, 12)}" fill="#0b0503" stroke="${HUD.border}"/>
<g opacity="0.6" filter="url(#${p}-bloom)">${rows(HUD.line)}</g>
${rows(`url(#${p}-name)`)}
<g font-family="${MONO}" font-size="9" font-weight="800" letter-spacing="2.5" fill="${HUD.dim}"><text x="40" y="36">TX COMPLETE</text><text x="40" y="52" fill="${HUD.label}">SESSION // LIN0304</text><text x="1160" y="36" text-anchor="end">LINK HOLD</text><text x="1160" y="52" text-anchor="end" fill="${HUD.label}">AWAITING NEXT INPUT</text></g>
<circle cx="1062" cy="33" r="3" fill="${HUD.ok}"><animate attributeName="opacity" values="1;0.25;1" dur="1.6s" repeatCount="indefinite"/></circle>
<text x="600" y="137" font-family="${MONO}" font-size="12.5" font-weight="700" fill="${HUD.pale}" text-anchor="middle" clip-path="url(#${p}-type)" xml:space="preserve">${ent(tag).replace('EOF', `<tspan fill="${HUD.warm}" font-weight="900">EOF</tspan>`).replace('the loop continues', `<tspan fill="#fff1de" font-weight="800">the loop continues</tspan>`)}</text>
<rect x="788" y="126" width="7" height="13" fill="${HUD.warm}"><animate attributeName="opacity" values="1;1;0;0" dur="1.1s" repeatCount="indefinite"/></rect>
</g>
${panelFront(p, g)}`;
  return svgDoc(W, H, '└──▶ EOF · transmission ends — the loop continues', body);
}
