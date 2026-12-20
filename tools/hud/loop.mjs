// Sector 02 — agent runtime. The execution loop as a live circuit.
// Desktop 1200×276, mobile 420×560. A packet of light runs the main path and
// dwells at every stage; each node lights up the moment the packet arrives
// (timing derived from the motion path), the router pulls from both model
// families, and a feedback packet closes the loop.
//
// Apple / Palantir pass: an icon per stage instead of sub-labels, no edge
// labels and no support rail (those capabilities are the bento in sector 01).

import { HUD, MONO, r1, r3, notch, panelDefs, panelBack, panelFront } from './hud.mjs';
import { ent, chipPath } from './fx.mjs';
import { ICONS } from './icons.mjs';
import { glyph } from './showcase.mjs';

const CYCLE = 9; // seconds per loop pass
const STAGES = [['PLANNER', 'plan'], ['ROUTER', 'orchestrate'], ['EXECUTOR', 'code'], ['CRITIC', 'eval'], ['VERIFIER', 'verify']];
const MODELS = ['openai', 'anthropic'];

/** Plan a dwell-at-each-stop journey along a 1-D track (0..1 positions). */
function journey(stops, { travel, dwell, start = 0.3 }) {
  const kp = [], kt = [], windows = [];
  let t = start;
  kp.push(stops[0]); kt.push(0);
  if (start > 0) { kp.push(stops[0]); kt.push(start); }
  stops.forEach((s, i) => {
    if (i > 0) { t += travel; kp.push(s); kt.push(t); }
    windows.push([t, t + dwell]);
    t += dwell;
    kp.push(s); kt.push(t);
  });
  kp.push(stops[stops.length - 1]); kt.push(CYCLE);
  const k = (v) => r3(v / CYCLE);
  return { keyPoints: kp.map(r3).join(';'), keyTimes: kt.map(k).join(';'), windows, end: t };
}
const pulse = (a, b, lo, hi) => {
  const k = (v) => r3(Math.min(1, Math.max(0, v / CYCLE)));
  return `values="${lo};${lo};${hi};${hi};${lo};${lo}" keyTimes="0;${k(a - 0.08)};${k(a)};${k(b)};${k(b + 0.35)};1"`;
};

/** Stage node: icon + one word. `row` puts the icon left of the word (mobile). */
function node(x, y, w, h, [title, icon], win, { row = false, size = 13.5 } = {}) {
  const d = chipPath(x, y, w, h, 9);
  const act = pulse(win[0], win[1], 0, 1);
  const out = [`<path d="${d}" fill="#140a05" stroke="#7a3a12" stroke-width="1.2"/>`,
    `<path d="${d}" fill="${HUD.line}" fill-opacity="0.16" stroke="${HUD.warm}" stroke-width="1.6" opacity="0"><animate attributeName="opacity" ${act} dur="${CYCLE}s" repeatCount="indefinite"/></path>`];
  if (row) {
    out.push(glyph(icon, x + 18, y + h / 2 - 12, 24, HUD.warm));
    out.push(`<text x="${r1(x + 58)}" y="${r1(y + h / 2 + size * 0.36)}" font-family="${MONO}" font-size="${size}" font-weight="900" letter-spacing="1.8" fill="#ffe2bd">${ent(title)}</text>`);
  } else {
    out.push(glyph(icon, x + w / 2 - 14, y + 14, 28, HUD.warm));
    out.push(`<text x="${r1(x + w / 2)}" y="${r1(y + h - 17)}" font-family="${MONO}" font-size="${size}" font-weight="900" letter-spacing="1.8" fill="#ffe2bd" text-anchor="middle">${ent(title)}</text>`);
  }
  return out.join('\n');
}

const pill = (cx, cy, w, h, text, { fill = '#140a05', stroke = '#7a3a12', color = HUD.pale, size = 10, extra = '' } = {}) =>
  `<path d="${chipPath(cx - w / 2, cy - h / 2, w, h, 6)}" fill="${fill}" stroke="${stroke}"/>${extra}<text x="${r1(cx)}" y="${r1(cy + size * 0.36)}" font-family="${MONO}" font-size="${size}" font-weight="800" letter-spacing="1.2" fill="${color}" text-anchor="middle">${ent(text)}</text>`;

/** Model-family badge (brand mark in a ring) that flashes when the router pulls from it. */
const badge = (cx, cy, key, w) => {
  const s = 16, sc = r3(s / 24);
  return `<circle cx="${cx}" cy="${cy}" r="15" fill="#140a05" stroke="#7a3a12"/>
<circle cx="${cx}" cy="${cy}" r="15" fill="none" stroke="${HUD.warm}" stroke-width="1.4" opacity="0"><animate attributeName="opacity" ${pulse(w[0], w[1], 0, 1)} dur="${CYCLE}s" repeatCount="indefinite"/></circle>
<path transform="translate(${r1(cx - s / 2)} ${r1(cy - s / 2)}) scale(${sc})" d="${ICONS[key].d}" fill="${HUD.pale}"/>`;
};

/** Flowing dashed connector (direction by sign of `speed`). */
const flow = (d, { dash = '6 6', speed = 1, op = 0.55, color = HUD.line, width = 1.2 } = {}) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}" stroke-opacity="${op}"><animate attributeName="stroke-dashoffset" values="0;${speed > 0 ? -24 : 24}" dur="${r3(1.2 / Math.abs(speed))}s" repeatCount="indefinite"/></path>`;

/** Bright packet riding `path` with keyPoints/keyTimes; halo + core. */
const packet = (path, j, { begin = 0 } = {}) =>
  [10, 4.2].map((r, i) => `<circle r="${r}" fill="${i ? HUD.cream : HUD.glow}" opacity="${i ? 1 : 0.28}"><animateMotion path="${path}" keyPoints="${j.keyPoints}" keyTimes="${j.keyTimes}" calcMode="linear" dur="${CYCLE}s" begin="${begin}s" repeatCount="indefinite"/></circle>`).join('');

/** Feedback packet: leaves as the verifier fires and runs back to the planner. */
function feedback(path, start, dur) {
  const k = (v) => r3(v / CYCLE);
  return `<circle r="3.6" fill="${HUD.hot}" opacity="0"><animateMotion path="${path}" keyPoints="0;0;1;1" keyTimes="0;${k(start)};${k(start + dur)};1" calcMode="linear" dur="${CYCLE}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;${k(start)};${k(start + 0.1)};${k(start + dur - 0.1)};${k(start + dur)};1" dur="${CYCLE}s" repeatCount="indefinite"/></circle>`;
}

/** Retry mark on the feedback arc: the loop glyph on a dark disc. */
const retryMark = (cx, cy) =>
  `<circle cx="${cx}" cy="${cy}" r="15" fill="#0d0704" stroke="${HUD.line}" stroke-opacity="0.55"/>${glyph('loop', cx - 10, cy - 10, 20, HUD.warm)}`;

function frame(p, W, H) {
  const g = notch(10, 8, W - 20, H - 16);
  return {
    g,
    defs: `${panelDefs(p)}
<linearGradient id="${p}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#150b06"/><stop offset="0.6" stop-color="#0d0704"/><stop offset="1" stop-color="#170b05"/></linearGradient>
<pattern id="${p}-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="${HUD.line}" stroke-opacity="0.045"/></pattern>
<linearGradient id="${p}-band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a1a" stop-opacity="0"/><stop offset="0.5" stop-color="#ff7a1a" stop-opacity="0.06"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></linearGradient>
<clipPath id="${p}-clip"><path d="${g.d}"/></clipPath>`,
    back: `${panelBack(p, g, { bg: `url(#${p}-bg)` })}
<g clip-path="url(#${p}-clip)"><rect width="${W}" height="${H}" fill="url(#${p}-grid)"/><rect x="11" y="-64" width="${W - 22}" height="64" fill="url(#${p}-band)"><animate attributeName="y" values="-64;${H}" dur="9s" repeatCount="indefinite"/></rect></g>`,
  };
}

function shipPill(cx, cy, w, win) {
  return pill(cx, cy, w, 30, 'SHIP ✓', { size: 11, fill: '#0d1f17', stroke: '#2c7a58', color: HUD.ok, extra: `<path d="${chipPath(cx - w / 2, cy - 15, w, 30, 6)}" fill="${HUD.ok}" fill-opacity="0.22" stroke="${HUD.ok}" opacity="0"><animate attributeName="opacity" ${pulse(win[0], win[1] + 0.6, 0, 1)} dur="${CYCLE}s" repeatCount="indefinite"/></path>` });
}

// ----------------------------------------------------------------- desktop --
export function buildLoop() {
  const W = 1200, H = 276, p = 'al';
  const { g, defs, back } = frame(p, W, H);
  const yc = 182, nh = 88, nw = 148;
  const xs = [228, 406, 584, 762, 940]; // node centres
  const xTask = 76, xShip = 1104;
  const span = xShip - xTask;
  const j = journey([xTask, ...xs, xShip].map((x) => (x - xTask) / span), { travel: 0.55, dwell: 0.45 });
  const main = `M${xTask} ${yc}H${xShip}`;
  const win = (i) => j.windows[i + 1];
  const top = yc - nh / 2, arcY = 82;
  const fbPath = `M${xs[4]} ${top}V${arcY}H${xs[0]}V${top}`;
  const out = [];
  out.push(flow(fbPath, { dash: '5 6', speed: -1, op: 0.55 }));
  out.push(feedback(fbPath, win(4)[0] + 0.1, 1.9));
  out.push(retryMark((xs[0] + xs[4]) / 2, arcY));
  MODELS.forEach((key, i) => {
    const x = xs[1] + (i ? 30 : -30), w = [win(1)[0] + i * 0.12, win(1)[1]];
    out.push(`<path d="M${x} 126V${top}" stroke="${HUD.line}" stroke-dasharray="3 4" stroke-opacity="0.45"/>`);
    out.push(`<path d="M${x} 126V${top}" stroke="${HUD.hot}" stroke-width="2" opacity="0"><animate attributeName="opacity" ${pulse(w[0], w[1], 0, 1)} dur="${CYCLE}s" repeatCount="indefinite"/></path>`);
    out.push(badge(x, 111, key, w));
  });
  out.push(`<path d="${main}" stroke="${HUD.rule}" stroke-width="3"/>`);
  out.push(flow(main, { dash: '10 8', speed: 1.4, op: 0.6, width: 1.4 }));
  out.push(pill(xTask, yc, 76, 28, 'TASK', { size: 10.5 }));
  out.push(shipPill(xShip, yc, 96, win(5)));
  out.push(packet(main, j));
  STAGES.forEach((s, i) => out.push(node(xs[i] - nw / 2, top, nw, nh, s, win(i))));
  const body = `<defs>${defs}</defs>
${back}
${out.join('\n')}
${panelFront(p, g)}`;
  return doc(W, H, 'agent-loop', body);
}

// ------------------------------------------------------------------ mobile --
export function buildLoopMobile() {
  const W = 420, H = 560, p = 'alm';
  const { g, defs, back } = frame(p, W, H);
  const xc = 206, nw = 196, nh = 56;
  const ys = [150, 224, 298, 372, 446];
  const yTask = 86, yShip = 512;
  const span = yShip - yTask;
  const j = journey([yTask, ...ys, yShip].map((y) => (y - yTask) / span), { travel: 0.5, dwell: 0.5 });
  const main = `M${xc} ${yTask}V${yShip}`;
  const win = (i) => j.windows[i + 1];
  const fbX = 46, left = xc - nw / 2;
  const fbPath = `M${left} ${ys[4]}H${fbX}V${ys[0]}H${left}`;
  const out = [];
  out.push(flow(fbPath, { dash: '5 6', speed: -1, op: 0.55 }));
  out.push(feedback(fbPath, win(4)[0] + 0.1, 1.8));
  out.push(retryMark(fbX, (ys[0] + ys[4]) / 2));
  MODELS.forEach((key, i) => {
    const x = 350 + i * 36, w = [win(1)[0] + i * 0.12, win(1)[1]];
    if (!i) out.push(`<path d="M${xc + nw / 2} ${ys[1]}H${x - 15}" stroke="${HUD.line}" stroke-dasharray="2 4" stroke-opacity="0.45"/>`);
    out.push(badge(x, ys[1], key, w));
  });
  out.push(`<path d="${main}" stroke="${HUD.rule}" stroke-width="3"/>`);
  out.push(flow(main, { dash: '10 8', speed: 1.4, op: 0.6, width: 1.4 }));
  out.push(pill(xc, yTask, 84, 26, 'TASK', { size: 10.5 }));
  out.push(shipPill(xc, yShip, 104, win(5)));
  out.push(packet(main, j));
  STAGES.forEach((s, i) => out.push(node(left, ys[i] - nh / 2, nw, nh, s, win(i), { row: true, size: 13 })));
  const body = `<defs>${defs}</defs>
${back}
${out.join('\n')}
${panelFront(p, g)}`;
  return doc(W, H, 'agent-loop-mobile', body);
}

const DESC = 'Animated diagram of the agent execution loop: a task flows through planner, a benchmark-aware router that draws on OpenAI and Claude models, executor, critic and verifier, then ships — with a feedback loop that sends failures back to the planner for a retry.';
function doc(w, h, id, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet" role="img" aria-labelledby="${id}-title ${id}-desc">
<title id="${id}-title">Agent runtime — execution loop</title>
<desc id="${id}-desc">${ent(DESC)}</desc>
${body}
</svg>
`;
}
