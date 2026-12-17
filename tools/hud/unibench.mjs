// Sector 03 — UniBench, the model intelligence layer. 980×380, HUD v6.
//
// Left: a capability radar whose polygon grows from the core to the scores.
// Right: segmented 20-block bars that charge block by block, the routing
// objective, and a route console that types its three calls on a loop.
// Scores and calls are the profile's existing UniBench matrix values.

import { HUD, MONO, r1, r3, notch, panelDefs, panelBack, panelFront, hudLabel } from './hud.mjs';
import { ent, chipPath } from './fx.mjs';

const W = 980, H = 380, P = 'ub';
const CAPS = [
  ['coding', 14, 'swe-bench · lcb'],
  ['reasoning', 12, 'gpqa · arc'],
  ['agentic', 15, 'tau-bench · terminal'],
  ['long-context', 13, 'ruler · longbench'],
];
const ROUTES = [
  ['monorepo-refactor', 'coding-agent', '0.93'],
  ['survey: agent memory', 'research-agent', '0.91'],
  ['ui-prototype sprint', 'codex-agent', '0.89'],
];
const SPIN = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];

function radar() {
  const cx = 214, cy = 212, R = 100;
  const out = [];
  const ang = (i) => -Math.PI / 2 + (i * Math.PI * 2) / CAPS.length;
  const pt = (i, r) => [cx + Math.cos(ang(i)) * r, cy + Math.sin(ang(i)) * r];
  // rings + axes
  [0.25, 0.5, 0.75, 1].forEach((f) => {
    const pts = CAPS.map((_, i) => pt(i, R * f).map(r1).join(',')).join(' ');
    out.push(`<polygon points="${pts}" fill="${f === 1 ? '#120904' : 'none'}" stroke="${HUD.line}" stroke-opacity="${f === 1 ? 0.55 : 0.22}" stroke-width="1"/>`);
  });
  CAPS.forEach((_, i) => {
    const [x, y] = pt(i, R);
    out.push(`<line x1="${cx}" y1="${cy}" x2="${r1(x)}" y2="${r1(y)}" stroke="${HUD.line}" stroke-opacity="0.3" stroke-dasharray="2 4"/>`);
  });
  // rotating scan beam
  out.push(`<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - R}" stroke="${HUD.warm}" stroke-width="1.4" stroke-opacity="0.55"><animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="5s" repeatCount="indefinite"/></line>`);
  // capability polygon grows from the core
  const zero = CAPS.map(() => `${cx},${cy}`).join(' ');
  const full = CAPS.map(([, v], i) => pt(i, (R * v) / 20).map(r1).join(',')).join(' ');
  const grow = `<animate attributeName="points" values="${zero};${full}" dur="1.4s" begin="0.4s" fill="freeze" calcMode="spline" keySplines="0.2 0.8 0.2 1"/>`;
  out.push(`<polygon points="${zero}" fill="${HUD.line}" fill-opacity="0.22" stroke="${HUD.warm}" stroke-width="2" stroke-linejoin="round">${grow}<animate attributeName="fill-opacity" values="0.16;0.3;0.16" dur="3s" begin="1.8s" repeatCount="indefinite"/></polygon>`);
  CAPS.forEach(([name, v, bench], i) => {
    const [x, y] = pt(i, (R * v) / 20);
    out.push(`<circle cx="${r1(x)}" cy="${r1(y)}" r="4" fill="${HUD.cream}" opacity="0"><animate attributeName="opacity" values="0;1" dur="0.3s" begin="1.6s" fill="freeze"/></circle>`);
    out.push(`<circle cx="${r1(x)}" cy="${r1(y)}" r="4" fill="none" stroke="${HUD.warm}" opacity="0"><animate attributeName="r" values="4;12" dur="2.2s" begin="${r3(1.8 + i * 0.4)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.8;0" dur="2.2s" begin="${r3(1.8 + i * 0.4)}s" repeatCount="indefinite"/></circle>`);
    // top/bottom labels sit beyond the vertex; side labels ride above their axis
    const side = i % 2 === 1;
    const [vx] = pt(i, R);
    const [lx0, ly0] = pt(i, R + 18);
    const lx = side ? (vx > cx ? 384 : 30) : lx0;
    const ly = side ? cy - 34 : ly0;
    const anchor = side ? (vx > cx ? 'end' : 'start') : 'middle';
    const dy = side ? 0 : ly < cy ? -6 : 12;
    out.push(`<text x="${r1(lx)}" y="${r1(ly + dy)}" font-family="${MONO}" font-size="11.5" font-weight="900" letter-spacing="1" fill="#ffe2bd" text-anchor="${anchor}">${name} <tspan fill="${HUD.warm}">${v}</tspan></text>`);
    out.push(`<text x="${r1(lx)}" y="${r1(ly + dy + 13)}" font-family="${MONO}" font-size="9" font-weight="600" fill="${HUD.dim}" text-anchor="${anchor}">${ent(bench)}</text>`);
  });
  out.push(`<circle cx="${cx}" cy="${cy}" r="5" fill="${HUD.glow}"><animate attributeName="r" values="4;6;4" dur="2s" repeatCount="indefinite"/></circle>`);
  return out.join('\n');
}

function bars() {
  const x0 = 420, y0 = 98, step = 30, bx = 516, bw = 11, gap = 2;
  const out = [hudLabel(x0, 72, 'UNIBENCH · MODEL CAPABILITY MATRIX')];
  CAPS.forEach(([name, v, bench], r) => {
    const y = y0 + r * step;
    out.push(`<text x="${x0}" y="${y + 4}" font-family="${MONO}" font-size="12.5" font-weight="800" fill="#ffe2bd">${name}</text>`);
    for (let k = 0; k < 20; k++) {
      const x = bx + k * (bw + gap);
      const lit = k < v;
      const begin = r3(0.5 + r * 0.15 + k * 0.045);
      out.push(lit
        ? `<rect x="${x}" y="${y - 7}" width="${bw}" height="13" fill="${k === v - 1 ? HUD.hot : HUD.glow}" opacity="0.12"><animate attributeName="opacity" values="0.12;1" dur="0.12s" begin="${begin}s" fill="freeze"/></rect>`
        : `<rect x="${x}" y="${y - 7}" width="${bw}" height="13" fill="none" stroke="#4a240c"/>`);
    }
    out.push(`<text x="${bx + 20 * (bw + gap) + 8}" y="${y + 4}" font-family="${MONO}" font-size="11" font-weight="800" fill="${HUD.warm}">${v}<tspan fill="${HUD.dim}">/20</tspan></text>`);
    out.push(`<text x="${bx + 20 * (bw + gap) + 50}" y="${y + 4}" font-family="${MONO}" font-size="10" font-weight="600" fill="${HUD.label}">${ent(bench)}</text>`);
  });
  // sheen across the bar block
  out.push(`<rect x="${bx}" y="${y0 - 12}" width="40" height="${CAPS.length * step}" fill="#fff" opacity="0.06" transform="skewX(-18)"><animate attributeName="x" values="${bx - 80};${bx + 330}" dur="4.5s" begin="2s" repeatCount="indefinite"/></rect>`);
  return out.join('\n');
}

function objective() {
  const y = 232;
  return `<path d="${chipPath(420, y - 18, 530, 30, 8)}" fill="${HUD.line}" fill-opacity="0.08" stroke="${HUD.line}" stroke-opacity="0.6"/>
<text x="436" y="${y + 2}" font-family="${MONO}" font-size="12.5" font-weight="800" fill="#ffe2bd" xml:space="preserve">route(task) <tspan fill="${HUD.glow}">&#9472;&#9654;</tspan>  <tspan fill="${HUD.hot}">argmax</tspan>( capability <tspan fill="${HUD.warm}">&#8722; &#955;&#183;cost &#8722; &#956;&#183;latency</tspan> )</text>`;
}

function console_() {
  const T = 12, x = 420, y0 = 278, step = 24;
  const out = [`<path d="${chipPath(x, y0 - 22, 530, 3 * step + 18, 8)}" fill="#0b0503" stroke="#4a240c"/>`];
  ROUTES.forEach(([task, agent, conf], i) => {
    const y = y0 + i * step;
    const t0 = 0.6 + i * 1.6;
    const k = (s) => r3(Math.min(1, s / T));
    const text = `▸ route("${task}") → ${agent} [${conf}] ✓`;
    const n = text.length, adv = 7.2;
    const id = `${P}-rt${i}`;
    const vals = ['0', '0'], kts = ['0', k(t0)];
    const typeDur = 0.9;
    for (let c = 4; c <= n; c += 4) { vals.push(r1(Math.min(n, c) * adv)); kts.push(k(t0 + (typeDur * c) / n)); }
    vals.push(r1(n * adv + 40), '0');
    kts.push(k(t0 + typeDur + 0.05), k(T - 0.4));
    out.push(`<clipPath id="${id}"><rect x="${x + 12}" y="${y - 13}" width="0" height="18"><animate attributeName="width" values="${vals.join(';')}" keyTimes="${kts.join(';')}" calcMode="discrete" dur="${T}s" repeatCount="indefinite"/></rect></clipPath>`);
    out.push(`<text x="${x + 12}" y="${y}" font-family="${MONO}" font-size="12" font-weight="700" fill="#c89a72" clip-path="url(#${id})" xml:space="preserve">${ent('▸ route(')}<tspan fill="${HUD.pale}">${ent(`"${task}"`)}</tspan>${ent(') → ')}<tspan fill="#fff1de" font-weight="900">${ent(agent)}</tspan> <tspan fill="${HUD.glow}" font-weight="900">[${conf}]</tspan> <tspan fill="${HUD.ok}">&#10003;</tspan></text>`);
  });
  return out.join('\n');
}

export function buildUnibench() {
  const g = notch(10, 8, W - 20, H - 16);
  const spin = SPIN.map((c, i) => `<text x="874" y="30" font-family="${MONO}" font-size="12" fill="${HUD.warm}" opacity="${i ? 0 : 1}">${ent(c)}<animate attributeName="opacity" values="${SPIN.map((_, j) => (j === i ? 1 : 0)).join(';')}" calcMode="discrete" dur="1s" repeatCount="indefinite"/></text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-labelledby="ub-title ub-desc">
<title id="ub-title">UniBench — live model capability matrix</title>
<desc id="ub-desc">Animated UniBench capability matrix: a radar and segmented bars fill from benchmark data — coding 14/20 (swe-bench, lcb), reasoning 12/20 (gpqa, arc), agentic 15/20 (tau-bench, terminal), long-context 13/20 (ruler, longbench) — then live route() calls assign tasks: monorepo-refactor to coding-agent 0.93, survey: agent memory to research-agent 0.91, ui-prototype sprint to codex-agent 0.89, via argmax(capability − λ·cost − μ·latency).</desc>
<defs>
<linearGradient id="${P}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#150b06"/><stop offset="0.6" stop-color="#0d0704"/><stop offset="1" stop-color="#170b05"/></linearGradient>
<radialGradient id="${P}-core" cx="0.22" cy="0.58" r="0.4"><stop offset="0" stop-color="${HUD.line}" stop-opacity="0.16"/><stop offset="1" stop-color="${HUD.line}" stop-opacity="0"/></radialGradient>
<pattern id="${P}-scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#000" fill-opacity="0.08"/><rect y="2" width="4" height="2" fill="#fff" fill-opacity="0.012"/></pattern>
${panelDefs(P)}
<clipPath id="${P}-clip"><path d="${g.d}"/></clipPath>
</defs>
${panelBack(P, g, { bg: `url(#${P}-bg)`, code: '03' })}
<text x="490" y="30" font-family="${MONO}" font-size="11.5" font-weight="700" fill="${HUD.title}" text-anchor="middle">${ent('unibench --matrix --live · benchmark-aware routing')}</text>
${spin}
<circle cx="900" cy="26" r="3" fill="${HUD.line}"><animate attributeName="opacity" values="0.4;1;0.4" dur="1.4s" repeatCount="indefinite"/></circle>
<text x="952" y="30" font-family="${MONO}" font-size="10" font-weight="800" letter-spacing="1.6" fill="${HUD.warm}" text-anchor="end">LIVE</text>
<g clip-path="url(#${P}-clip)">
<rect width="${W}" height="${H}" fill="url(#${P}-core)"/>
<rect x="392" y="56" width="1" height="${H - 80}" fill="${HUD.rule}"/>
${radar()}
${bars()}
${objective()}
${console_()}
<path d="${g.d}" fill="url(#${P}-scan)"/>
</g>
${panelFront(P, g)}
</svg>
`;
}
