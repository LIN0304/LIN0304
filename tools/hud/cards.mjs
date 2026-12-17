// Telemetry cards (GitHub stats + top languages) and the HUD link/tech chips
// that replace the generic shields.io badges.
//
// Card numbers are the profile's existing snapshot values — they are shown,
// not invented. Update SNAPSHOT / LANGS below to refresh them.

import { HUD, MONO, SANS, r1, r3, notch, panelDefs, panelFront } from './hud.mjs';
import { ent, seg7Counter, chipPath } from './fx.mjs';
import { ICONS } from './icons.mjs';

const doc = (w, h, label, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${ent(label)}">
${body}
</svg>
`;

export const SNAPSHOT = {
  repos: 102, gists: 6, followers: 11, following: 18, stars: 24,
  since: 'Aug 2020', handle: 'github.com/LIN0304',
};
export const LANGS = [
  ['Python', 36.2, '#3572A5'], ['JavaScript', 18.8, '#f1e05a'], ['HTML', 18.8, '#e34c26'],
  ['TypeScript', 13.0, '#3178c6'], ['Solidity', 2.9, '#AA6746'], ['Other', 10.3, '#7a5c40'],
];
const TYPED_REPOS = 69;

/** Count-up frames 0 → n in `steps`, eased, for the LED counters. */
const ramp = (n, steps = 8) => Array.from({ length: steps + 1 }, (_, i) => Math.round(n * (1 - Math.pow(1 - i / steps, 2.2))));
const rampTimes = (steps = 8) => Array.from({ length: steps + 1 }, (_, i) => r3(i / steps));

function cardShell(p, w, h, header, right) {
  const g = notch(5, 5, w - 10, h - 10, { big: 14, small: 5 });
  const defs = `${panelDefs(p)}
<linearGradient id="${p}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#170c06"/><stop offset="0.6" stop-color="#0d0704"/><stop offset="1" stop-color="#1a0c05"/></linearGradient>
<radialGradient id="${p}-glow" cx="0.82" cy="0.5" r="0.55"><stop offset="0" stop-color="${HUD.line}" stop-opacity="0.2"/><stop offset="1" stop-color="${HUD.line}" stop-opacity="0"/></radialGradient>
<pattern id="${p}-grid" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="${HUD.line}" stroke-opacity="0.05"/></pattern>
<clipPath id="${p}-clip"><path d="${g.d}"/></clipPath>`;
  const back = `<path d="${g.d}" fill="url(#${p}-bg)"/>
<g clip-path="url(#${p}-clip)"><rect width="${w}" height="${h}" fill="url(#${p}-grid)"/><rect width="${w}" height="${h}" fill="url(#${p}-glow)"/>
<rect x="0" y="0" width="${w}" height="30" fill="#1d0f07"/><rect x="0" y="30" width="${w}" height="1" fill="url(#${p}-rule)"/></g>
<rect x="20" y="13" width="6" height="3" fill="${HUD.line}"/>
<text x="32" y="20" font-family="${MONO}" font-size="9.5" font-weight="800" letter-spacing="2.4" fill="${HUD.warm}">${ent(header)}</text>
${right}`;
  return { g, defs, back };
}

// ------------------------------------------------------------- stats card --
export function buildStats() {
  const W = 495, H = 195, p = 'gs';
  const S = SNAPSHOT;
  const right = `<circle cx="196" cy="17" r="3" fill="${HUD.ok}"><animate attributeName="opacity" values="1;0.3;1" dur="1.8s" repeatCount="indefinite"/></circle><text x="204" y="20" font-family="${MONO}" font-size="9" font-weight="800" letter-spacing="2" fill="${HUD.ok}">SYNCED</text>`;
  const { g, defs, back } = cardShell(p, W, H, 'RAY LIN // GITHUB', right);
  const cell = (x, y, label, n, digits, begin) =>
    `<text x="${x}" y="${y}" font-family="${MONO}" font-size="8.5" font-weight="700" letter-spacing="1.6" fill="${HUD.label}">&gt; ${label}</text>
${seg7Counter(ramp(n), rampTimes(), { x, y: y + 7, h: 22, digits, dur: 1.3, begin })}`;
  const cx = 412, cy = 104, R = 54;
  const segs = [];
  for (let i = 0; i < 40; i++) {
    const a0 = (i / 40) * Math.PI * 2 - Math.PI / 2 + 0.02, a1 = ((i + 1) / 40) * Math.PI * 2 - Math.PI / 2 - 0.035;
    const p1 = (r, a) => `${r1(cx + Math.cos(a) * r)} ${r1(cy + Math.sin(a) * r)}`;
    segs.push(`<path d="M${p1(R, a0)}A${R} ${R} 0 0 1 ${p1(R, a1)}L${p1(R - 7, a1)}A${R - 7} ${R - 7} 0 0 0 ${p1(R - 7, a0)}Z" fill="${HUD.line}" opacity="0.15"><animate attributeName="opacity" values="0.15;0.95;0.15" dur="2.4s" begin="${r3(1.4 + (i / 40) * 2.4)}s" repeatCount="indefinite"/></path>`);
  }
  const body = `<defs>${defs}</defs>
${back}
<text x="22" y="62" font-family="${SANS}" font-size="21" font-weight="800" fill="#fff2df">Profile snapshot</text>
${cell(22, 88, 'PUBLIC REPOS', S.repos, 3, 0.3)}
${cell(150, 88, 'FOLLOWERS', S.followers, 2, 0.45)}
${cell(22, 136, 'PUBLIC GISTS', S.gists, 1, 0.6)}
${cell(150, 136, 'FOLLOWING', S.following, 2, 0.75)}
<text x="250" y="88" font-family="${MONO}" font-size="8.5" font-weight="700" letter-spacing="1.6" fill="${HUD.label}">&gt; MEMBER SINCE</text>
<text x="250" y="112" font-family="${SANS}" font-size="18" font-weight="800" fill="#fff2df">${S.since}</text>
<text x="250" y="136" font-family="${MONO}" font-size="8.5" font-weight="700" letter-spacing="1.6" fill="${HUD.label}">&gt; HANDLE</text>
<text x="250" y="158" font-family="${MONO}" font-size="12" font-weight="800" fill="${HUD.glow}">${S.handle}</text>
<circle cx="${cx}" cy="${cy}" r="${R + 12}" fill="none" stroke="${HUD.border}" stroke-dasharray="2 5"><animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="30s" repeatCount="indefinite"/></circle>
${segs.join('')}
<circle cx="${cx}" cy="${cy}" r="${R - 14}" fill="#0c0603" stroke="${HUD.line}" stroke-opacity="0.6"/>
<text x="${cx}" y="${cy - 14}" font-family="${MONO}" font-size="8.5" font-weight="800" letter-spacing="2.4" fill="${HUD.warm}" text-anchor="middle">STARS</text>
${seg7Counter(ramp(S.stars), rampTimes(), { x: cx - 17, y: cy - 6, h: 24, digits: 2, gap: 5, dur: 1.3, begin: 0.9 })}
${panelFront(p, g)}`;
  return doc(W, H, `Ray's GitHub stats: ${S.repos} public repos, ${S.stars} stars earned, ${S.gists} gists, ${S.followers} followers, ${S.following} following, member since ${S.since}`, body);
}

// --------------------------------------------------------- languages card --
export function buildLangs() {
  const W = 495, H = 195, p = 'tl';
  const right = `<text x="473" y="20" font-family="${MONO}" font-size="9.5" font-weight="800" letter-spacing="2" fill="${HUD.label}" text-anchor="end">${TYPED_REPOS} TYPED REPOS</text>`;
  const { g, defs, back } = cardShell(p, W, H, 'MOST USED // BY REPO COUNT', right);
  const max = Math.max(...LANGS.map((l) => l[1]));
  // Percentage readout that counts up in three discrete steps, then holds.
  const readout = (y, begin, steps) =>
    `<g font-family="${MONO}" font-size="11" font-weight="800" fill="${HUD.warm}" text-anchor="end">${steps
      .map((v, k) => {
        const vis = ['1;0;0', '0;1;0', '0;0;1'][k];
        return `<text x="330" y="${r1(y + 4)}" opacity="${k === 0 ? 1 : 0}">${v}%<animate attributeName="opacity" values="${vis}" keyTimes="0;0.33;0.66" calcMode="discrete" dur="0.9s" begin="${begin}s" fill="freeze"/></text>`;
      })
      .join('')}</g>`;
  const rows = LANGS.map(([name, pct, color], i) => {
    const y = 84 + i * 17.5, bx = 128, bw = 150, fw = (bw * pct) / max, begin = r3(0.4 + i * 0.12);
    const mid = (pct * 0.4).toFixed(1), mid2 = (pct * 0.8).toFixed(1);
    return `<polygon points="28,${r1(y - 4)} 32,${r1(y)} 28,${r1(y + 4)} 24,${r1(y)}" fill="${color}"/>
<text x="40" y="${r1(y + 4)}" font-family="${MONO}" font-size="11" font-weight="700" fill="#f3dcc0">${name}</text>
<rect x="${bx}" y="${r1(y - 3)}" width="${bw}" height="6" fill="#2a160a"/>
<rect x="${bx}" y="${r1(y - 3)}" width="0" height="6" fill="${color}"><animate attributeName="width" values="0;${r1(fw)}" dur="1s" begin="${begin}s" fill="freeze" calcMode="spline" keySplines="0.2 0.8 0.2 1"/></rect>
<rect x="${bx}" y="${r1(y - 3)}" width="0" height="2" fill="#fff" opacity="0.35"><animate attributeName="width" values="0;${r1(fw)}" dur="1s" begin="${begin}s" fill="freeze" calcMode="spline" keySplines="0.2 0.8 0.2 1"/></rect>
${readout(y, begin, [mid, mid2, pct.toFixed(1)])}`;
  });
  // donut: one arc per language, drawn in sequence
  const cx = 418, cy = 110, R = 46, C = 2 * Math.PI * R;
  let acc = 0;
  const total = LANGS.reduce((a, l) => a + l[1], 0);
  const arcs = LANGS.map(([, pct, color], i) => {
    const len = (pct / total) * C, gapPx = 2.2;
    const dash = `${r1(Math.max(0.5, len - gapPx))} ${r1(C - Math.max(0.5, len - gapPx))}`;
    const off = r1(-acc);
    acc += len;
    const begin = r3(0.5 + i * 0.16);
    return `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${color}" stroke-width="12" stroke-dasharray="${dash}" stroke-dashoffset="${off}" transform="rotate(-90 ${cx} ${cy})" opacity="0"><animate attributeName="opacity" values="0;1" dur="0.35s" begin="${begin}s" fill="freeze"/></circle>`;
  });
  const body = `<defs>${defs}</defs>
${back}
<text x="22" y="62" font-family="${SANS}" font-size="21" font-weight="800" fill="#fff2df">Top languages</text>
${rows.join('\n')}
<circle cx="${cx}" cy="${cy}" r="${R + 13}" fill="none" stroke="${HUD.border}" stroke-dasharray="2 5"><animateTransform attributeName="transform" type="rotate" from="360 ${cx} ${cy}" to="0 ${cx} ${cy}" dur="34s" repeatCount="indefinite"/></circle>
<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#2a160a" stroke-width="12"/>
${arcs.join('\n')}
<circle cx="${cx}" cy="${cy}" r="${R - 9}" fill="#0c0603"/>
${seg7Counter(ramp(TYPED_REPOS), rampTimes(), { x: cx - 17, y: cy - 16, h: 24, digits: 2, gap: 5, dur: 1.3, begin: 0.5 })}
<text x="${cx}" y="${cy + 22}" font-family="${MONO}" font-size="8" font-weight="800" letter-spacing="2" fill="${HUD.label}" text-anchor="middle">REPOS</text>
${panelFront(p, g)}`;
  return doc(W, H, `Top languages by repository count: ${LANGS.map(([n, v]) => `${n} ${v.toFixed(1)}%`).join(', ')}`, body);
}

// ------------------------------------------------------------------ chips --
const CHIPS = [
  // key, icon, brand, label            (header + tech stack, 28 px)
  ['linkedin', 'linkedin', '#0A66C2', 'LinkedIn · Hsu-Jui Lin'],
  ['x', 'x', '#000000', 'X · @RayLin_AI'],
  ['github', 'github', '#181717', 'GitHub · LIN0304'],
  ['python', 'python', '#3776AB', 'Python'],
  ['typescript', 'typescript', '#3178C6', 'TypeScript'],
  ['nodejs', 'nodejs', '#339933', 'Node.js'],
  ['solidity', 'solidity', '#363636', 'Solidity'],
  ['openai', 'openai', '#412991', 'OpenAI'],
  ['codex', 'codex', '#000000', 'Codex'],
  ['claude', 'anthropic', '#D97757', 'Claude'],
  ['claude-code', 'claude-code', '#D97757', 'Claude Code'],
  ['farcaster', 'farcaster', '#855DCD', 'Farcaster'],
];
const XL = [
  ['linkedin', 'linkedin', '#0A66C2', 'LINKEDIN', 'hsu-jui-lin'],
  ['x', 'x', '#000000', 'X', '@RayLin_AI'],
  ['github', 'github', '#181717', 'GITHUB', 'LIN0304'],
];

const icon = (key, x, y, size) => {
  const ic = ICONS[key];
  return `<path transform="translate(${r1(x)} ${r1(y)}) scale(${r3(size / 24)})" d="${ic.d}" fill="#ffffff"${ic.rule ? ` fill-rule="${ic.rule}"` : ''}/>`;
};

function chipSvg(p, { iconKey, brand, h, key, value, size, seed }) {
  const adv = size * 0.6 + 0.9;
  const keyW = key ? key.length * (size * 0.6 + 2.4) : 0;
  const textW = value.length * adv;
  const w = Math.round(h + 12 + (key ? keyW + 40 : 0) + textW + 26);
  const c = h >= 36 ? 10 : 7;
  const tile = `M${c} 0H${h}V${h}H0V${c}Z`;
  const ty = r1(h / 2 + size * 0.36);
  const isz = Math.round(h * 0.5);
  let x = h + 12;
  let label = '';
  if (key) {
    label += `<text x="${x}" y="${ty}" font-family="${MONO}" font-size="${size}" font-weight="900" letter-spacing="2.4" fill="${HUD.warm}">${ent(key)}</text>`;
    x += keyW + 10;
    label += `<text x="${r1(x)}" y="${ty}" font-family="${MONO}" font-size="${size}" font-weight="700" fill="${HUD.dim}">//</text>`;
    x += 30;
  }
  label += `<text x="${r1(x)}" y="${ty}" font-family="${MONO}" font-size="${size}" font-weight="700" fill="#ffe2bd" textLength="${r1(textW)}" lengthAdjust="spacingAndGlyphs">${ent(value)}</text>`;
  const begin = r3((seed * 1.37) % 6);
  const body = `<defs><clipPath id="${p}-c"><path d="${chipPath(0.5, 0.5, w - 1, h - 1, c)}"/></clipPath>
<linearGradient id="${p}-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c0e07"/><stop offset="1" stop-color="#0f0804"/></linearGradient></defs>
<g clip-path="url(#${p}-c)">
<rect width="${w}" height="${h}" fill="url(#${p}-bg)"/>
<path d="${tile}" fill="${brand}"/>
<rect x="0" y="0" width="${h}" height="${h}" fill="#fff" opacity="0.06"/>
${icon(iconKey, (h - isz) / 2, (h - isz) / 2, isz)}
<rect x="${h}" y="0" width="1" height="${h}" fill="${HUD.line}" opacity="0.7"/>
${label}
<rect x="0" y="-6" width="26" height="${h + 12}" fill="#fff" opacity="0.07" transform="skewX(-20)"><animate attributeName="x" values="-40;${w + 30};${w + 30}" keyTimes="0;0.35;1" dur="7s" begin="${begin}s" repeatCount="indefinite"/></rect>
</g>
<path d="${chipPath(0.5, 0.5, w - 1, h - 1, c)}" fill="none" stroke="#8a4317" stroke-width="1"/>
<polygon points="${w - 12},${h / 2 - 3} ${w - 9},${h / 2} ${w - 12},${h / 2 + 3} ${w - 15},${h / 2}" fill="${HUD.line}"><animate attributeName="opacity" values="1;0.3;1" dur="${r3(2 + (seed % 5) * 0.3)}s" repeatCount="indefinite"/></polygon>`;
  return { w, svg: doc(w, h, key ? `${key} ${value}` : value, body) };
}

export function buildChips() {
  const out = {};
  CHIPS.forEach(([file, iconKey, brand, label], i) => {
    out[`chips/${file}.svg`] = chipSvg(`ch${i}`, { iconKey, brand, h: 28, value: label, size: 11, seed: i + 1 }).svg;
  });
  XL.forEach(([file, iconKey, brand, key, value], i) => {
    out[`chips/xl-${file}.svg`] = chipSvg(`cx${i}`, { iconKey, brand, h: 40, key, value, size: 12.5, seed: i + 3 }).svg;
  });
  return out;
}
