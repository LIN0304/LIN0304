// Information tiles for the clean-deck pass: the capability bento (mission
// brief), the tech-stack grid and the UniBench pipeline. Each replaces a block
// of README prose with one picture that carries the same content.

import { MONO, r1, r3 } from './hud.mjs';
import { ent } from './fx.mjs';
import { ICONS } from './icons.mjs';
import { DISPLAY, TEXT, INK, svgDoc, reveal, card, liveDot } from './deck.mjs';

// ------------------------------------------------------------ line icons --
// Drawn for this profile on a 24-unit grid, stroked at render time.
export const GLYPH = {
  plan: () => `<rect x="5" y="3.5" width="14" height="17" rx="2.4"/><path d="M8.8 9h6.4M8.8 12.8h6.4M8.8 16.6h3.6"/>`,
  verify: () => `<path d="M12 3.3 19 6v5.6c0 4.2-2.9 7.5-7 8.9-4.1-1.4-7-4.7-7-8.9V6z"/><path d="M8.7 12.1l2.3 2.3 4.3-4.5"/>`,
  skills: (c) => `<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8" fill="${c}" fill-opacity="0.35"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/>`,
  harness: () => `<rect x="3.5" y="4.5" width="17" height="15" rx="2.6"/><path d="M3.5 9h17M8.5 9v10.5"/>`,
  loop: () => `<g><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.8 3.8v3.6h-3.6"/><animateTransform attributeName="transform" type="rotate" values="0 12 12;360 12 12" dur="7s" repeatCount="indefinite"/></g>`,
  orchestrate: (c) => `<path d="M7.2 12h9.4M7 11l9.9-4.5M7 13l9.9 4.5"/><circle cx="5" cy="12" r="2.2" fill="${c}" fill-opacity="0.35"/>${[5.5, 12, 18.5].map((y, k) => `<circle cx="19" cy="${y}" r="2.2" fill="${c}" fill-opacity="0"><animate attributeName="fill-opacity" values="0;0;0.6;0;0" keyTimes="0;${r3(k * 0.25)};${r3(k * 0.25 + 0.1)};${r3(k * 0.25 + 0.25)};1" dur="2.4s" repeatCount="indefinite"/></circle>`).join('')}`,
  code: () => `<path d="M8.5 7.5 4 12l4.5 4.5M15.5 7.5 20 12l-4.5 4.5M13.4 5.5l-2.8 13"/>`,
  research: () => `<path d="M9.5 3.5h5M10.5 3.5v5.4L5 18.3a1.6 1.6 0 0 0 1.4 2.2h11.2a1.6 1.6 0 0 0 1.4-2.2L13.5 8.9V3.5"/><path d="M7.6 14.5h8.8"/>`,
  eval: (c) => `<path d="M4 18a8 8 0 1 1 16 0"/><path d="M6.2 12.3l1.4.8M12 7.4v1.6M17.8 12.3l-1.4.8"/><g><path d="M12 18l3.6-4.8"/><animateTransform attributeName="transform" type="rotate" values="-52 12 18;8 12 18;-18 12 18;-52 12 18" keyTimes="0;0.4;0.7;1" dur="3.6s" repeatCount="indefinite"/></g><circle cx="12" cy="18" r="1.4" fill="${c}"/>`,
  observe: () => `<path d="M3 12h4l2.5-5.5 4 11 2.5-5.5H21" stroke-dasharray="34" stroke-dashoffset="0"><animate attributeName="stroke-dashoffset" values="34;0;0" keyTimes="0;0.55;1" dur="2.6s" repeatCount="indefinite"/></path>`,
  memory: () => `<ellipse cx="12" cy="6" rx="7.5" ry="2.8"/><path d="M4.5 6v6c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V6M4.5 12v6c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-6"/>`,
  recover: () => `<path d="M9 14 4.5 9.5 9 5"/><path d="M4.5 9.5H15a5 5 0 0 1 0 10h-3"/>`,
  tools: () => `<path d="M15 4.5a4.5 4.5 0 0 0-4.3 5.8l-6.3 6.3a2 2 0 0 0 2.8 2.8l6.3-6.3A4.5 4.5 0 0 0 19.5 9l-2.7 2.7-2.6-.7-.7-2.6L16.2 5A4.5 4.5 0 0 0 15 4.5z"/>`,
  human: () => `<circle cx="12" cy="7.5" r="3.2"/><path d="M5 20c.8-3.6 3.6-5.8 7-5.8s6.2 2.2 7 5.8"/>`,
};

export const glyph = (key, x, y, size, color) =>
  `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r3(size / 24)})" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${GLYPH[key](color)}</g>`;

// ---------------------------------------------------------------- bento --
const MODULES = [
  ['skills', 'Agent skills', 'Reusable capabilities'],
  ['harness', 'Agent harnesses', 'Execution scaffolding'],
  ['loop', 'Loop engineering', 'Iterate → converge'],
  ['orchestrate', 'Model orchestration', 'Multi-model routing'],
  ['code', 'Coding workflows', 'Autonomous dev agents'],
  ['research', 'Research automation', 'Self-driving studies'],
];
const CONTROLS = [
  ['eval', 'Evaluation', 'Benchmark-driven, always on'],
  ['observe', 'Observability', 'Traces over vibes'],
  ['memory', 'Memory & state', 'Designed, not accidental'],
  ['recover', 'Failure recovery', 'Retries with feedback'],
  ['tools', 'Tool use', 'Capabilities on demand'],
  ['human', 'Human-in-the-loop', 'Humans hold the gates'],
];
const ROLES = ['Planner', 'Executor', 'Critic', 'Verifier'];

function tileFrame(p, x, y, w, h, r) {
  return `<rect x="${r1(x + 0.5)}" y="${r1(y + 0.5)}" width="${r1(w - 1)}" height="${r1(h - 1)}" rx="${r}" fill="url(#${p}-tile)"/>
<rect x="${r1(x + 0.5)}" y="${r1(y + 0.5)}" width="${r1(w - 1)}" height="${r1(h - 1)}" rx="${r}" fill="none" stroke="${INK.hair}"/>
<path d="M${r1(x + r)} ${r1(y + 0.5)}H${r1(x + w - r)}" stroke="url(#${p}-tedge)"/>`;
}

const tileDefs = (p) => `<linearGradient id="${p}-tile" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${INK.tileHi}"/><stop offset="1" stop-color="${INK.tile}"/></linearGradient>
<linearGradient id="${p}-tedge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${INK.head2}" stop-opacity="0"/><stop offset="0.5" stop-color="${INK.head2}" stop-opacity="0.26"/><stop offset="1" stop-color="${INK.head2}" stop-opacity="0"/></linearGradient>`;

/** Icon tile: icon box, title, one-line subtitle. `stack` puts the text under the icon. */
function infoTile(p, [key, title, sub], { x, y, w, h, r, color, delay, stack = false, s = 1 }) {
  const box = 44 * s, ir = 12 * s, isz = 24 * s;
  const bx = x + 18 * s, by = stack ? y + 20 * s : y + (h - box) / 2;
  const tx = stack ? x + 20 * s : x + 18 * s + box + 16 * s;
  const ty = stack ? by + box + 27 * s : y + h / 2 - 3 * s;
  const sy = stack ? ty + 22 * s : y + h / 2 + 19 * s;
  return `<g>${reveal({ dy: 10, dur: 0.8, delay })}
${tileFrame(p, x, y, w, h, r)}
<rect x="${r1(bx)}" y="${r1(by)}" width="${r1(box)}" height="${r1(box)}" rx="${r1(ir)}" fill="${color}" fill-opacity="0.1" stroke="${color}" stroke-opacity="0.38"/>
${glyph(key, bx + (box - isz) / 2, by + (box - isz) / 2, isz, color)}
<text x="${r1(tx)}" y="${r1(ty)}" font-family="${DISPLAY}" font-size="${r1(17 * s)}" font-weight="600" letter-spacing="-0.2" fill="${INK.head}">${ent(title)}</text>
<text x="${r1(tx)}" y="${r1(sy)}" font-family="${TEXT}" font-size="${r1(13.5 * s)}" fill="${INK.mute}">${ent(sub)}</text>
</g>`;
}

/** The mission tile: statement, the four roles lit in turn, the feedback return. */
function missionTile(p, { x, y, w, h, s, lines, size, lh, yLine0, pill, yPill, yLegend }) {
  const pad = 32 * s;
  const T = 4.8;
  const n = ROLES.length;
  const gap = (w - 2 * pad - n * pill.w) / (n - 1);
  const px = (k) => x + pad + k * (pill.w + gap);
  const cyP = yPill;
  const pills = ROLES.map((role, k) => {
    const a = k * 0.2, b = a + 0.2;
    const vals = k === 0 ? '1;1;0;0' : '0;0;1;1;0;0';
    const kts = k === 0 ? `0;${r3(b - 0.02)};${r3(b)};1` : `0;${r3(a)};${r3(a + 0.02)};${r3(b - 0.02)};${r3(b)};1`;
    const X = px(k), Y = cyP - pill.h / 2;
    return `<rect x="${r1(X)}" y="${r1(Y)}" width="${r1(pill.w)}" height="${r1(pill.h)}" rx="${r1(pill.h / 2)}" fill="none" stroke="${INK.hair2}"/>
<rect x="${r1(X)}" y="${r1(Y)}" width="${r1(pill.w)}" height="${r1(pill.h)}" rx="${r1(pill.h / 2)}" fill="${INK.accent}" fill-opacity="0.16" stroke="${INK.accent}" opacity="0"><animate attributeName="opacity" values="${vals}" keyTimes="${kts}" dur="${T}s" repeatCount="indefinite"/></rect>
<text x="${r1(X + pill.w / 2)}" y="${r1(cyP + pill.fs * 0.36)}" font-family="${TEXT}" font-size="${r1(pill.fs)}" font-weight="600" text-anchor="middle" fill="${INK.body}">${role}</text>`;
  }).join('\n');
  const arrows = ROLES.slice(1).map((_, k) => {
    const x0 = px(k) + pill.w + 6 * s, x1 = px(k + 1) - 6 * s;
    return `<path d="M${r1(x0)} ${r1(cyP)}H${r1(x1)}M${r1(x1 - 5 * s)} ${r1(cyP - 4 * s)}L${r1(x1)} ${r1(cyP)}L${r1(x1 - 5 * s)} ${r1(cyP + 4 * s)}" fill="none" stroke="${INK.faint}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`;
  }).join('');
  const vx = px(n - 1) + pill.w / 2, plx = px(0) + pill.w / 2;
  const yb = cyP + pill.h / 2, yLow = yb + 26 * s, rr = 10 * s;
  const fb = `M${r1(vx)} ${r1(yb + 4 * s)}V${r1(yLow - rr)}Q${r1(vx)} ${r1(yLow)} ${r1(vx - rr)} ${r1(yLow)}H${r1(plx + rr)}Q${r1(plx)} ${r1(yLow)} ${r1(plx)} ${r1(yLow - rr)}V${r1(yb + 4 * s)}`;
  const statement = lines.map((l, k) => `<text x="${r1(x + pad)}" y="${r1(yLine0 + k * lh)}" font-family="${DISPLAY}" font-size="${r1(size)}" font-weight="700" letter-spacing="${r3(-size * 0.02)}" fill="url(#${p}-ink)">${ent(l)}</text>`).join('');
  const est = Math.max(...lines.map((l) => l.length)) * size * 0.58;
  return `<g>${reveal({ dy: 10, dur: 0.9 })}
${tileFrame(p, x, y, w, h, 22 * s)}
<rect x="${r1(x + 0.5)}" y="${r1(y + 0.5)}" width="${r1(w - 1)}" height="${r1(h - 1)}" rx="${r1(22 * s)}" fill="url(#${p}-key)"/>
${liveDot(r1(x + pad + 4 * s), r1(yLegend - 5 * s), { r: 4 * s })}
<text x="${r1(x + pad + 20 * s)}" y="${r1(yLegend)}" font-family="${MONO}" font-size="${r1(13 * s)}" font-weight="700" letter-spacing="${r1(4 * s)}" fill="${INK.accent}">MISSION</text>
<text x="${r1(x + w - pad)}" y="${r1(yLegend)}" font-family="${MONO}" font-size="${r1(11.5 * s)}" font-weight="700" letter-spacing="${r1(2 * s)}" text-anchor="end" fill="${INK.faint}"><tspan fill="${INK.accent}">&#9679;</tspan> BUILD   <tspan fill="${INK.ctrl}">&#9679;</tspan> CONTROL</text>
<linearGradient id="${p}-ink" gradientUnits="userSpaceOnUse" x1="${r1(x + pad)}" y1="0" x2="${r1(x + pad + est)}" y2="0"><stop offset="0" stop-color="${INK.head}"/><stop offset="0.6" stop-color="${INK.head}"/><stop offset="1" stop-color="${INK.head2}"/></linearGradient>
${statement}
${arrows}
<path d="${fb}" fill="none" stroke="${INK.faint}" stroke-width="1.2" stroke-dasharray="3 4"/>
<path d="M${r1(plx - 4 * s)} ${r1(yb + 9 * s)}L${r1(plx)} ${r1(yb + 4 * s)}L${r1(plx + 4 * s)} ${r1(yb + 9 * s)}" fill="none" stroke="${INK.faint}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
<text x="${r1((vx + plx) / 2)}" y="${r1(yLow + 22 * s)}" font-family="${MONO}" font-size="${r1(11 * s)}" font-weight="700" letter-spacing="${r1(2.5 * s)}" text-anchor="middle" fill="${INK.faint}">FEEDBACK · RETRY</text>
<circle r="${r1(3.2 * s)}" fill="${INK.warm}" opacity="0"><animateMotion path="${fb}" keyPoints="0;0;1" keyTimes="0;0.8;1" calcMode="linear" dur="${T}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.8;0.82;0.98;1" dur="${T}s" repeatCount="indefinite"/></circle>
${pills}
</g>`;
}

const bentoDefs = (p) => `${tileDefs(p)}
<radialGradient id="${p}-key" cx="0.05" cy="0" r="0.9"><stop offset="0" stop-color="${INK.accent}" stop-opacity="0.14"/><stop offset="1" stop-color="${INK.accent}" stop-opacity="0"/></radialGradient>`;

const BENTO_ALT = `Capability map. Mission: from chat interfaces to executable, auditable, self-improving work systems, with planner, executor, critic and verifier roles and a feedback loop. Build: ${MODULES.map(([, t, s]) => `${t} (${s.toLowerCase()})`).join(', ')}. Control: ${CONTROLS.map(([, t, s]) => `${t} (${s.toLowerCase()})`).join(', ')}.`;

export function buildBento() {
  const W = 1200, g = 14, p = 'bt';
  const bigW = 593, rowH = 96, bigH = rowH * 3 + g * 2;
  const mW = (W - bigW - g * 2) / 2;
  const cW = (W - g * 2) / 3;
  const cY = bigH + g;
  const H = cY + rowH * 2 + g;
  const mods = MODULES.map((m, k) => infoTile(p, m, {
    x: bigW + g + (k % 2) * (mW + g), y: Math.floor(k / 2) * (rowH + g), w: mW, h: rowH, r: 20,
    color: INK.accent, delay: 0.1 + k * 0.06,
  })).join('\n');
  const ctrls = CONTROLS.map((m, k) => infoTile(p, m, {
    x: (k % 3) * (cW + g), y: cY + Math.floor(k / 3) * (rowH + g), w: cW, h: rowH, r: 20,
    color: INK.ctrl, delay: 0.45 + k * 0.06,
  })).join('\n');
  const body = `<defs>
${bentoDefs(p)}
</defs>
${missionTile(p, {
    x: 0, y: 0, w: bigW, h: bigH, s: 1,
    lines: ['From chat interfaces to', 'executable, auditable,', 'self-improving work systems.'],
    size: 32, lh: 40, yLine0: 104, yLegend: 52,
    pill: { w: 112, h: 36, fs: 15 }, yPill: 228,
  })}
${mods}
${ctrls}`;
  return svgDoc(W, H, BENTO_ALT, body);
}

export function buildBentoMobile() {
  const W = 640, g = 14, p = 'bm';
  const bigH = 404, tW = (W - g) / 2, tH = 164;
  const mY = bigH + g;
  const cY = mY + 3 * tH + 2 * g + g;
  const H = cY + 3 * tH + 2 * g;
  const tiles = (list, y0, color, d0) => list.map((m, k) => infoTile(p, m, {
    x: (k % 2) * (tW + g), y: y0 + Math.floor(k / 2) * (tH + g), w: tW, h: tH, r: 22,
    color, delay: d0 + k * 0.05, stack: true, s: 1.24,
  })).join('\n');
  const body = `<defs>
${bentoDefs(p)}
</defs>
${missionTile(p, {
    x: 0, y: 0, w: W, h: bigH, s: 1.15,
    lines: ['From chat interfaces to', 'executable, auditable,', 'self-improving work systems.'],
    size: 34, lh: 44, yLine0: 126, yLegend: 62,
    pill: { w: 124, h: 44, fs: 18 }, yPill: 286,
  })}
${tiles(MODULES, mY, INK.accent, 0.1)}
${tiles(CONTROLS, cY, INK.ctrl, 0.3)}`;
  return svgDoc(W, H, BENTO_ALT, body);
}

// ---------------------------------------------------------------- stack --
const STACK = [
  ['LANGUAGES', [['python', 'Python', '#5a9fd4'], ['typescript', 'TypeScript', '#4a93e0'], ['nodejs', 'Node.js', '#6cc24a'], ['solidity', 'Solidity', '#c8c8c8']]],
  ['AI & AGENTS', [['openai', 'OpenAI', '#f2f2f2'], ['codex', 'Codex', '#f2f2f2'], ['anthropic', 'Claude', '#e08a6b'], ['claude-code', 'Claude Code', '#e08a6b']]],
  ['PLATFORMS', [['farcaster', 'Farcaster', '#a585ec']]],
];
const STACK_GROUP = { LANGUAGES: 'Languages', 'AI & AGENTS': 'AI & agents', PLATFORMS: 'Platforms' };
const STACK_ALT = `Tech stack — ${STACK.map(([g, items]) => `${STACK_GROUP[g]}: ${items.map(([, n]) => n).join(', ')}`).join('; ')}.`;

function appIcon(p, id, [key, name, color], { x, y, size, labelSize, delay, k }) {
  const ic = ICONS[key];
  const gs = size * 0.46;
  const rr = size * 0.24;
  const cx = x + size / 2;
  return `<radialGradient id="${p}-g${id}" cx="0.5" cy="0.45" r="0.62"><stop offset="0" stop-color="${color}" stop-opacity="0.3"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>
<g>${reveal({ dy: 10, dur: 0.8, delay })}
<rect x="${r1(x + 0.5)}" y="${r1(y + 0.5)}" width="${r1(size - 1)}" height="${r1(size - 1)}" rx="${r1(rr)}" fill="url(#${p}-tile)"/>
<rect x="${r1(x + 0.5)}" y="${r1(y + 0.5)}" width="${r1(size - 1)}" height="${r1(size - 1)}" rx="${r1(rr)}" fill="url(#${p}-g${id})"><animate attributeName="opacity" values="0.75;1;0.75" dur="${r3(5 + (k % 3) * 0.7)}s" repeatCount="indefinite"/></rect>
<rect x="${r1(x + 0.5)}" y="${r1(y + 0.5)}" width="${r1(size - 1)}" height="${r1(size - 1)}" rx="${r1(rr)}" fill="none" stroke="${INK.hair2}" stroke-opacity="0.8"/>
<path d="M${r1(x + rr)} ${r1(y + 0.5)}H${r1(x + size - rr)}" stroke="url(#${p}-tedge)"/>
<path transform="translate(${r1(cx - gs / 2)} ${r1(y + (size - gs) / 2)}) scale(${r3(gs / 24)})" d="${ic.d}" fill="${color}"${ic.rule ? ` fill-rule="${ic.rule}"` : ''}/>
<text x="${r1(cx)}" y="${r1(y + size + labelSize * 1.9)}" font-family="${TEXT}" font-size="${r1(labelSize)}" font-weight="500" text-anchor="middle" fill="${INK.body}">${ent(name)}</text>
</g>`;
}

export function buildStack() {
  const W = 1200, H = 236, p = 'sk';
  const slot = 106, size = 84, sep = 40;
  const widths = STACK.map(([, items]) => items.length * slot);
  const total = widths.reduce((a, b) => a + b, 0) + (STACK.length - 1) * (sep * 2 + 1);
  let gx = (W - total) / 2;
  const { defs, body: bg } = card(p, W, H);
  const parts = [];
  let id = 0;
  STACK.forEach(([label, items], gi) => {
    parts.push(`<text x="${r1(gx + (slot - size) / 2)}" y="56" font-family="${MONO}" font-size="12.5" font-weight="700" letter-spacing="3" fill="${INK.faint}">${ent(label)}</text>`);
    items.forEach((it, k) => {
      parts.push(appIcon(p, id, it, { x: gx + k * slot + (slot - size) / 2, y: 78, size, labelSize: 15, delay: 0.08 + id * 0.06, k: id }));
      id += 1;
    });
    gx += widths[gi];
    if (gi < STACK.length - 1) {
      parts.push(`<rect x="${r1(gx + sep)}" y="44" width="1" height="${H - 88}" fill="${INK.hair}"/>`);
      gx += sep * 2 + 1;
    }
  });
  const body = `<defs>
${defs}
${tileDefs(p)}
</defs>
${bg}
${parts.join('\n')}`;
  return svgDoc(W, H, STACK_ALT, body);
}

export function buildStackMobile() {
  const W = 640, p = 'sm', pad = 40;
  const slot = (W - pad * 2) / 4, size = 96;
  const block = 204;
  const top = 58;
  const H = top + STACK.length * block - 6;
  const { defs, body: bg } = card(p, W, H, { r: 26 });
  const parts = [];
  let id = 0;
  STACK.forEach(([label, items], gi) => {
    const y0 = top + gi * block;
    parts.push(`<text x="${r1(pad + (slot - size) / 2)}" y="${y0}" font-family="${MONO}" font-size="16" font-weight="700" letter-spacing="3" fill="${INK.faint}">${ent(label)}</text>`);
    items.forEach((it, k) => {
      parts.push(appIcon(p, id, it, { x: pad + k * slot + (slot - size) / 2, y: y0 + 22, size, labelSize: 18, delay: 0.08 + id * 0.05, k: id }));
      id += 1;
    });
  });
  const body = `<defs>
${defs}
${tileDefs(p)}
</defs>
${bg}
${parts.join('\n')}`;
  return svgDoc(W, H, STACK_ALT, body);
}

// ----------------------------------------------------------- UniBench flow --
const FLOW = [
  ['MEASURE', 'Benchmark data', ['8 public benchmarks,', 'tracked as new scores land'], '8 public benchmarks, tracked live'],
  ['MAP', 'Task ontology', ['coding · reasoning', 'agentic · long-context'], 'coding · reasoning · agentic · long-context'],
  ['PROFILE', 'Capability profiles', ['every model, scored on', 'every task class'], 'every model, scored on every task class'],
  ['ROUTE', 'Automated workflows', ['each task goes to the', 'model that wins it'], 'each task goes to the model that wins it'],
];
const FLOW_ALT = `How UniBench works: ${FLOW.map(([v, t, s]) => `${v.toLowerCase()} — ${t} (${s.join(' ')})`).join('; ')}. route(task) = argmax(capability − λ·cost − μ·latency).`;

const formula = (x, y, size, anchor = 'middle') =>
  `<text x="${x}" y="${y}" font-family="${MONO}" font-size="${size}" font-weight="600" text-anchor="${anchor}" fill="${INK.body}"><tspan fill="${INK.accent}">route(task)</tspan> = argmax( capability ${ent('−')} ${ent('λ·cost')} ${ent('−')} ${ent('μ·latency')} )</text>`;

/** A packet that dwells at each node in turn; nodes flash as it arrives. */
function flowPacket(points, T, axis) {
  const n = points.length;
  const seg = 1 / n; // dwell + travel per node, last slot fades out
  const kt = [], vals = [];
  points.forEach((v, k) => {
    kt.push(r3(k * seg), r3(k * seg + seg * 0.55));
    vals.push(v, v);
  });
  kt.push(1);
  vals.push(points[n - 1]);
  const op = `<animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.03;${r3(1 - seg * 0.45)};${r3(1 - seg * 0.2)};1" dur="${T}s" repeatCount="indefinite"/>`;
  return { anim: `<animate attributeName="${axis}" values="${vals.join(';')}" keyTimes="${kt.join(';')}" dur="${T}s" repeatCount="indefinite"/>${op}`, at: (k) => k * seg };
}

const nodeFlash = (cx, cy, r, f, T) =>
  `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="${INK.accent}" fill-opacity="0.14" stroke="${INK.accent}" stroke-width="1.4" opacity="0"><animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;${r3(Math.max(0.001, f - 0.001))};${r3(f + 0.02)};${r3(f + 0.2)};1" dur="${T}s" repeatCount="indefinite"/></circle>`;

export function buildFlow() {
  const W = 1200, H = 292, p = 'uf';
  const step = 300, cy = 78, R = 24, T = 6.4;
  const cxs = FLOW.map((_, k) => 150 + k * step);
  const { defs, body: bg } = card(p, W, H);
  const pk = flowPacket(cxs, T, 'cx');
  const nodes = FLOW.map(([verb, title, sub], k) => {
    const cx = cxs[k];
    return `<g>${reveal({ dy: 10, dur: 0.85, delay: 0.1 + k * 0.12 })}
<circle cx="${cx}" cy="${cy}" r="${R}" fill="${INK.tile}" stroke="${INK.hair2}"/>
${nodeFlash(cx, cy, R, pk.at(k), T)}
<text x="${cx}" y="${cy + 5}" font-family="${MONO}" font-size="14" font-weight="700" text-anchor="middle" fill="${INK.head}">${String(k + 1).padStart(2, '0')}</text>
<text x="${cx}" y="140" font-family="${MONO}" font-size="12.5" font-weight="700" letter-spacing="3" text-anchor="middle" fill="${INK.accent}">${verb}</text>
<text x="${cx}" y="172" font-family="${DISPLAY}" font-size="22" font-weight="600" letter-spacing="-0.3" text-anchor="middle" fill="${INK.head}">${ent(title)}</text>
${sub.map((s, j) => `<text x="${cx}" y="${198 + j * 20}" font-family="${TEXT}" font-size="14.5" text-anchor="middle" fill="${INK.mute}">${ent(s)}</text>`).join('')}
</g>`;
  }).join('\n');
  const rails = cxs.slice(1).map((cx, k) => `<path d="M${cxs[k] + R + 8} ${cy}H${cx - R - 8}" stroke="${INK.hair2}" stroke-width="1.2"/><path d="M${cx - R - 14} ${cy - 4}L${cx - R - 8} ${cy}L${cx - R - 14} ${cy + 4}" fill="none" stroke="${INK.faint}" stroke-width="1.2" stroke-linecap="round"/>`).join('');
  const body = `<defs>
${defs}
</defs>
${bg}
${rails}
<circle cx="${cxs[0]}" cy="${cy}" r="4" fill="${INK.warm}" opacity="0">${pk.anim}</circle>
${nodes}
<rect x="64" y="236" width="${W - 128}" height="1" fill="${INK.hair}"/>
${formula(W / 2, 266, 15)}`;
  return svgDoc(W, H, FLOW_ALT, body);
}

export function buildFlowMobile() {
  const W = 640, p = 'ufm';
  const x0 = 76, R = 26, gapY = 156, y0 = 92, T = 6.4;
  const cys = FLOW.map((_, k) => y0 + k * gapY);
  const yRule = cys[cys.length - 1] + 104;
  const H = yRule + 76;
  const { defs, body: bg } = card(p, W, H, { r: 26 });
  const pk = flowPacket(cys, T, 'cy');
  const nodes = FLOW.map(([verb, title, , msub], k) => {
    const cy = cys[k];
    return `<g>${reveal({ dy: 10, dur: 0.85, delay: 0.1 + k * 0.12 })}
<circle cx="${x0}" cy="${cy}" r="${R}" fill="${INK.tile}" stroke="${INK.hair2}"/>
${nodeFlash(x0, cy, R, pk.at(k), T)}
<text x="${x0}" y="${cy + 6}" font-family="${MONO}" font-size="16" font-weight="700" text-anchor="middle" fill="${INK.head}">${String(k + 1).padStart(2, '0')}</text>
<text x="130" y="${cy - 14}" font-family="${MONO}" font-size="16" font-weight="700" letter-spacing="3" fill="${INK.accent}">${verb}</text>
<text x="130" y="${cy + 20}" font-family="${DISPLAY}" font-size="28" font-weight="700" letter-spacing="-0.5" fill="${INK.head}">${ent(title)}</text>
<text x="130" y="${cy + 50}" font-family="${TEXT}" font-size="19" fill="${INK.mute}">${ent(msub)}</text>
</g>`;
  }).join('\n');
  const rails = cys.slice(1).map((cy, k) => `<path d="M${x0} ${cys[k] + R + 8}V${cy - R - 8}" stroke="${INK.hair2}" stroke-width="1.2"/><path d="M${x0 - 4} ${cy - R - 14}L${x0} ${cy - R - 8}L${x0 + 4} ${cy - R - 14}" fill="none" stroke="${INK.faint}" stroke-width="1.2" stroke-linecap="round"/>`).join('');
  const body = `<defs>
${defs}
</defs>
${bg}
${rails}
<circle cx="${x0}" cy="${cys[0]}" r="5" fill="${INK.warm}" opacity="0">${pk.anim}</circle>
${nodes}
<rect x="40" y="${yRule}" width="${W - 80}" height="1" fill="${INK.hair}"/>
${formula(W / 2, yRule + 42, 16.5)}`;
  return svgDoc(W, H, FLOW_ALT, body);
}
