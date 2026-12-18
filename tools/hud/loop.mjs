// Sector 02 — agent runtime. The execution loop as a live circuit.
// Desktop 1200×380, mobile 420×580. A packet of light runs the main path and
// dwells at every stage; each node lights up the moment the packet arrives
// (timing derived from the motion path), the router fires its model links,
// support pulses drop into the rail, and a feedback packet closes the loop.

import { HUD, MONO, SANS, r1, r3, notch, panelDefs, panelBack, panelFront } from './hud.mjs';
import { ent, chipPath } from './fx.mjs';

const CYCLE = 9; // seconds per loop pass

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

function node(x, y, w, h, title, sub, win, { size = 14 } = {}) {
  const d = chipPath(x, y, w, h, 9);
  const act = pulse(win[0], win[1], 0, 1);
  return `<path d="${d}" fill="#140a05" stroke="#7a3a12" stroke-width="1.2"/>
<path d="${d}" fill="${HUD.line}" fill-opacity="0.16" stroke="${HUD.warm}" stroke-width="1.6" opacity="0"><animate attributeName="opacity" ${act} dur="${CYCLE}s" repeatCount="indefinite"/></path>
<circle cx="${x + w - 12}" cy="${y + 11}" r="3" fill="${HUD.line}" opacity="0.35"><animate attributeName="opacity" ${pulse(win[0], win[1], 0.35, 1)} dur="${CYCLE}s" repeatCount="indefinite"/></circle>
<text x="${r1(x + w / 2)}" y="${r1(y + h / 2 - 1)}" font-family="${MONO}" font-size="${size}" font-weight="900" letter-spacing="1.8" fill="#ffe2bd" text-anchor="middle">${ent(title)}</text>
<text x="${r1(x + w / 2)}" y="${r1(y + h / 2 + 15)}" font-family="${MONO}" font-size="9.5" font-weight="600" fill="${HUD.label}" text-anchor="middle">${ent(sub)}</text>`;
}

const pill = (cx, cy, w, h, text, { fill = '#140a05', stroke = '#7a3a12', color = HUD.pale, size = 10, extra = '' } = {}) =>
  `<path d="${chipPath(cx - w / 2, cy - h / 2, w, h, 6)}" fill="${fill}" stroke="${stroke}"/>${extra}<text x="${r1(cx)}" y="${r1(cy + size * 0.36)}" font-family="${MONO}" font-size="${size}" font-weight="800" letter-spacing="1.2" fill="${color}" text-anchor="middle">${ent(text)}</text>`;

/** Flowing dashed connector (direction by sign of `speed`). */
const flow = (d, { dash = '6 6', speed = 1, op = 0.55, color = HUD.line, width = 1.2 } = {}) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}" stroke-opacity="${op}"><animate attributeName="stroke-dashoffset" values="0;${speed > 0 ? -24 : 24}" dur="${r3(1.2 / Math.abs(speed))}s" repeatCount="indefinite"/></path>`;

/** Bright packet riding `path` with keyPoints/keyTimes; halo + core. */
const packet = (path, j, { begin = 0 } = {}) =>
  [10, 4.2].map((r, i) => `<circle r="${r}" fill="${i ? HUD.cream : HUD.glow}" opacity="${i ? 1 : 0.28}"><animateMotion path="${path}" keyPoints="${j.keyPoints}" keyTimes="${j.keyTimes}" calcMode="linear" dur="${CYCLE}s" begin="${begin}s" repeatCount="indefinite"/></circle>`).join('');

function frame(p, W, H, code, title, right, sub, { titleX = null } = {}) {
  const g = notch(10, 8, W - 20, H - 16);
  return {
    g,
    defs: `${panelDefs(p)}
<linearGradient id="${p}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#150b06"/><stop offset="0.6" stop-color="#0d0704"/><stop offset="1" stop-color="#170b05"/></linearGradient>
<pattern id="${p}-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="${HUD.line}" stroke-opacity="0.045"/></pattern>
<linearGradient id="${p}-band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a1a" stop-opacity="0"/><stop offset="0.5" stop-color="#ff7a1a" stop-opacity="0.06"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></linearGradient>
<clipPath id="${p}-clip"><path d="${g.d}"/></clipPath>`,
    back: `${panelBack(p, g, { bg: `url(#${p}-bg)`, code })}
<text x="${titleX ?? W / 2}" y="30" font-family="${MONO}" font-size="11.5" font-weight="800" letter-spacing="${titleX ? 1.1 : 1.6}" fill="${HUD.title}" text-anchor="${titleX ? 'start' : 'middle'}">${ent(title)}</text>
<circle cx="${r1(W - 34 - right.length * 7.5 - 9)}" cy="26" r="3" fill="${HUD.ok}"><animate attributeName="opacity" values="1;0.3;1" dur="1.6s" repeatCount="indefinite"/></circle>
<text x="${W - 34}" y="30" font-family="${MONO}" font-size="10" font-weight="800" letter-spacing="1.5" fill="${HUD.warm}" text-anchor="end">${ent(right)}</text>
<g clip-path="url(#${p}-clip)"><rect width="${W}" height="${H}" fill="url(#${p}-grid)"/></g>
<text x="34" y="64" font-family="${MONO}" font-size="10" font-weight="600" fill="${HUD.label}">${ent(sub)}</text>`,
  };
}

// ----------------------------------------------------------------- desktop --
export function buildLoop() {
  const W = 1200, H = 352, p = 'al';
  const { g, defs, back } = frame(p, W, H, '02', '◤ AGENT RUNTIME // EXECUTION LOOP', 'LOOP ACTIVE',
    'decompose → route → act → critique → verify — feedback loops close the system');
  const yc = 193, nh = 58, nw = 144;
  const xs = [220, 400, 580, 760, 940]; // node centres
  const xTask = 70, xShip = 1110;
  const span = xShip - xTask;
  const stopsX = [xTask, ...xs, xShip];
  const j = journey(stopsX.map((x) => (x - xTask) / span), { travel: 0.55, dwell: 0.45 });
  const main = `M${xTask} ${yc}H${xShip}`;
  const names = [['PLANNER', 'decompose → steps'], ['ROUTER', 'benchmark-aware'], ['EXECUTOR', 'codex · claude code'], ['CRITIC', 'review · score · flag'], ['VERIFIER', 'tests · evals · gates']];
  const edgeLabels = ['steps', 'route', 'act', 'score'];
  const rail = [['MEMORY / STATE', 150], ['EVALS :: UNIBENCH', 178], ['TOOLS', 96], ['TRACES / OBSERVABILITY', 214], ['HITL CONTROL', 140]];
  const railY = 311;
  const win = (i) => j.windows[i + 1];
  const fbStart = win(4)[0] + 0.1; // feedback leaves as the verifier fires
  const fbPath = `M${xs[4]} ${yc - nh / 2}V92H${xs[0]}V${yc - nh / 2}`;
  const fbLen = (yc - nh / 2 - 92) * 2 + (xs[4] - xs[0]);
  const fbDur = 1.9;
  const fbJ = {
    keyPoints: `0;0;1;1`,
    keyTimes: `0;${r3(fbStart / CYCLE)};${r3((fbStart + fbDur) / CYCLE)};1`,
  };
  const out = [];
  out.push(`<g clip-path="url(#${p}-clip)"><rect x="11" y="-64" width="${W - 22}" height="64" fill="url(#${p}-band)"><animate attributeName="y" values="-64;${H}" dur="9s" repeatCount="indefinite"/></rect></g>`);
  // feedback arc
  out.push(flow(fbPath, { dash: '5 6', speed: -1, op: 0.55 }));
  out.push(`<rect x="${(xs[0] + xs[4]) / 2 - 118}" y="84" width="236" height="16" fill="#0d0704"/>`);
  out.push(`<text x="${(xs[0] + xs[4]) / 2}" y="96" font-family="${MONO}" font-size="10" font-weight="800" letter-spacing="3" fill="${HUD.warm}" text-anchor="middle">FEEDBACK · RETRY · IMPROVE</text>`);
  out.push(`<circle r="3.6" fill="${HUD.hot}" opacity="0"><animateMotion path="${fbPath}" keyPoints="${fbJ.keyPoints}" keyTimes="${fbJ.keyTimes}" calcMode="linear" dur="${CYCLE}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;${r3(fbStart / CYCLE)};${r3((fbStart + 0.1) / CYCLE)};${r3((fbStart + fbDur - 0.1) / CYCLE)};${r3((fbStart + fbDur) / CYCLE)};1" dur="${CYCLE}s" repeatCount="indefinite"/></circle>`);
  // model links into the router
  const mx = [[xs[1] - 52, 'OPENAI'], [xs[1] + 52, 'CLAUDE']];
  mx.forEach(([x, name], i) => {
    const w = win(1);
    out.push(`<path d="M${x} 141V${yc - nh / 2}" stroke="${HUD.line}" stroke-dasharray="3 4" stroke-opacity="0.45"/>`);
    out.push(`<path d="M${x} 141V${yc - nh / 2}" stroke="${HUD.hot}" stroke-width="2" opacity="0"><animate attributeName="opacity" ${pulse(w[0] + i * 0.12, w[1], 0, 1)} dur="${CYCLE}s" repeatCount="indefinite"/></path>`);
    out.push(pill(x, 129, 84, 24, name, { extra: `<path d="${chipPath(x - 42, 117, 84, 24, 6)}" fill="none" stroke="${HUD.warm}" opacity="0"><animate attributeName="opacity" ${pulse(w[0] + i * 0.12, w[1], 0, 1)} dur="${CYCLE}s" repeatCount="indefinite"/></path>` }));
  });
  // support rail
  out.push(`<rect x="110" y="${railY}" width="980" height="1" fill="url(#${p}-rule)"/>`);
  xs.forEach((x, i) => {
    const w = win(i);
    out.push(`<path d="M${x} ${yc + nh / 2}V${railY - 13}" stroke="${HUD.line}" stroke-dasharray="2 4" stroke-opacity="0.4"/>`);
    out.push(`<circle cx="${x}" cy="${yc + nh / 2}" r="2.6" fill="${HUD.hot}" opacity="0"><animate attributeName="cy" values="${yc + nh / 2};${yc + nh / 2};${railY - 13};${railY - 13}" keyTimes="0;${r3(w[0] / CYCLE)};${r3((w[0] + 0.6) / CYCLE)};1" dur="${CYCLE}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;${r3(w[0] / CYCLE)};${r3((w[0] + 0.1) / CYCLE)};${r3((w[0] + 0.6) / CYCLE)};1" dur="${CYCLE}s" repeatCount="indefinite"/></circle>`);
    const [name, pw] = rail[i];
    out.push(pill(x, railY, pw, 26, name, { size: 9.5, color: i === 1 ? HUD.warm : HUD.pale, stroke: i === 1 ? HUD.line : '#7a3a12' }));
  });
  // main path: flowing track + edge labels
  out.push(`<path d="${main}" stroke="${HUD.rule}" stroke-width="3"/>`);
  out.push(flow(main, { dash: '10 8', speed: 1.4, op: 0.6, width: 1.4 }));
  edgeLabels.forEach((t, i) => out.push(`<text x="${(xs[i] + xs[i + 1]) / 2}" y="${yc + 18}" font-family="${MONO}" font-size="9" font-weight="700" fill="${HUD.dim}" text-anchor="middle">${t}</text>`));
  // endpoints + nodes
  out.push(pill(xTask, yc, 90, 28, 'TASK IN', { size: 10.5 }));
  const ship = win(5);
  out.push(pill(xShip, yc, 98, 30, 'SHIP ✓', { size: 11, fill: '#0d1f17', stroke: '#2c7a58', color: HUD.ok, extra: `<path d="${chipPath(xShip - 49, yc - 15, 98, 30, 6)}" fill="${HUD.ok}" fill-opacity="0.22" stroke="${HUD.ok}" opacity="0"><animate attributeName="opacity" ${pulse(ship[0], ship[1] + 0.6, 0, 1)} dur="${CYCLE}s" repeatCount="indefinite"/></path>` }));
  out.push(packet(main, j));
  names.forEach(([t, s], i) => out.push(node(xs[i] - nw / 2, yc - nh / 2, nw, nh, t, s, win(i))));
  const body = `<defs>${defs}</defs>
${back}
${out.join('\n')}
${panelFront(p, g)}`;
  return doc(W, H, 'agent-loop', body);
}

// ------------------------------------------------------------------ mobile --
export function buildLoopMobile() {
  const W = 420, H = 600, p = 'alm';
  const { g, defs, back } = frame(p, W, H, '02', '◤ AGENT RUNTIME // LOOP', 'ACTIVE', 'plan → route → act → critique → verify', { titleX: 154 });
  const xc = 200, nw = 190, nh = 50;
  const ys = [146, 226, 306, 386, 466];
  const yTask = 92, yShip = 540;
  const span = yShip - yTask;
  const j = journey([yTask, ...ys, yShip].map((y) => (y - yTask) / span), { travel: 0.5, dwell: 0.5 });
  const main = `M${xc} ${yTask}V${yShip}`;
  const names = [['PLANNER', 'decompose → steps'], ['ROUTER', 'benchmark-aware'], ['EXECUTOR', 'codex · claude code'], ['CRITIC', 'review / score'], ['VERIFIER', 'gates green?']];
  const win = (i) => j.windows[i + 1];
  const side = [[ys[0], 'MEMORY', 0], [ys[1] - 13, 'OPENAI', 1], [ys[1] + 15, 'CLAUDE', 1], [ys[2], 'TOOLS', 2], [ys[4], 'UNIBENCH', 4]];
  const fbX = 44;
  const fbPath = `M${xc - nw / 2} ${ys[4]}H${fbX}V${ys[0]}H${xc - nw / 2}`;
  const fbStart = win(4)[0] + 0.1, fbDur = 1.8;
  const out = [];
  out.push(`<g clip-path="url(#${p}-clip)"><rect x="11" y="-64" width="${W - 22}" height="64" fill="url(#${p}-band)"><animate attributeName="y" values="-64;${H}" dur="9s" repeatCount="indefinite"/></rect></g>`);
  out.push(flow(fbPath, { dash: '5 6', speed: -1, op: 0.55 }));
  out.push(`<text x="${fbX - 8}" y="${(ys[0] + ys[4]) / 2}" font-family="${MONO}" font-size="9.5" font-weight="800" letter-spacing="3" fill="${HUD.warm}" text-anchor="middle" transform="rotate(-90 ${fbX - 8} ${(ys[0] + ys[4]) / 2})">FEEDBACK · RETRY</text>`);
  out.push(`<circle r="3.4" fill="${HUD.hot}" opacity="0"><animateMotion path="${fbPath}" keyPoints="0;0;1;1" keyTimes="0;${r3(fbStart / CYCLE)};${r3((fbStart + fbDur) / CYCLE)};1" calcMode="linear" dur="${CYCLE}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;${r3(fbStart / CYCLE)};${r3((fbStart + 0.1) / CYCLE)};${r3((fbStart + fbDur - 0.1) / CYCLE)};${r3((fbStart + fbDur) / CYCLE)};1" dur="${CYCLE}s" repeatCount="indefinite"/></circle>`);
  side.forEach(([y, name, ni]) => {
    const w = win(ni);
    out.push(`<path d="M${xc + nw / 2} ${y}H${352 - 40}" stroke="${HUD.line}" stroke-dasharray="2 4" stroke-opacity="0.45"/>`);
    out.push(pill(358, y, 84, 22, name, { size: 9, extra: `<path d="${chipPath(316, y - 11, 84, 22, 6)}" fill="none" stroke="${HUD.warm}" opacity="0"><animate attributeName="opacity" ${pulse(w[0], w[1], 0, 1)} dur="${CYCLE}s" repeatCount="indefinite"/></path>` }));
  });
  out.push(`<path d="${main}" stroke="${HUD.rule}" stroke-width="3"/>`);
  out.push(flow(main, { dash: '10 8', speed: 1.4, op: 0.6, width: 1.4 }));
  out.push(pill(xc, yTask, 96, 26, 'TASK IN', { size: 10.5 }));
  const ship = win(5);
  out.push(pill(xc, yShip, 104, 30, 'SHIP ✓', { size: 11, fill: '#0d1f17', stroke: '#2c7a58', color: HUD.ok, extra: `<path d="${chipPath(xc - 52, yShip - 15, 104, 30, 6)}" fill="${HUD.ok}" fill-opacity="0.22" stroke="${HUD.ok}" opacity="0"><animate attributeName="opacity" ${pulse(ship[0], ship[1] + 0.6, 0, 1)} dur="${CYCLE}s" repeatCount="indefinite"/></path>` }));
  out.push(packet(main, j));
  names.forEach(([t, s], i) => out.push(node(xc - nw / 2, ys[i] - nh / 2, nw, nh, t, s, win(i), { size: 13 })));
  const body = `<defs>${defs}</defs>
${back}
${out.join('\n')}
${panelFront(p, g)}`;
  return doc(W, H, 'agent-loop-mobile', body);
}

const DESC = 'Animated diagram of the agent execution loop: a task flows through planner, benchmark-aware router across OpenAI and Claude models, executor with tools, critic, and verifier, then ships — with feedback loops back to the planner and a support rail of memory, evals, tools, traces and human-in-the-loop control.';
function doc(w, h, id, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet" role="img" aria-labelledby="${id}-title ${id}-desc">
<title id="${id}-title">Agent runtime — execution loop</title>
<desc id="${id}-desc">${ent(DESC)}</desc>
${body}
</svg>
`;
}
