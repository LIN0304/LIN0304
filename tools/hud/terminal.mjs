// Sector 00 — boot terminal. 980×522, HUD v6 chrome.
//
// The transcript is the profile's own boot sequence (whoami → mission →
// unibench route → the plan/exec/critic/verify loop). It types out with
// powerline prompts, then a neofetch-style system card shows real profile
// facts. The whole session replays on a 30 s cycle so it is always alive.

import { HUD, MONO, r1, r3, notch, panelDefs, panelBack, panelFront } from './hud.mjs';
import { ent, chipPath } from './fx.mjs';

const W = 980, H = 522, P = 'tm';
const T = 30; // replay cycle (s)
const FADE = 28.6; // everything clears here, then the loop restarts
const ADV = 8.1; // monospace advance at 13.5 px

const kt = (s) => r3(Math.min(1, Math.max(0, s / T)));
/** Appear at `t`, hold, clear at FADE — as a looping opacity animation. */
const appear = (t) =>
  `<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;${kt(t)};${kt(t + 0.12)};${kt(FADE)};${kt(FADE + 0.5)};1" dur="${T}s" repeatCount="indefinite"/>`;

// RL in ANSI Shadow — the "distro logo" of the system card.
const EMBLEM = [
  '██████╗ ██╗     ',
  '██╔══██╗██║     ',
  '██████╔╝██║     ',
  '██╔══██╗██║     ',
  '██║  ██║███████╗',
  '╚═╝  ╚═╝╚══════╝',
];
const FACTS = [
  ['role', 'agentic systems engineer'],
  ['base', 'taipei · utc+8'],
  ['focus', 'harnesses · loops · evals'],
  ['project', 'unibench — llm routing'],
  ['stack', 'python · typescript · mcp'],
  ['agents', 'claude code · codex'],
  ['links', 'github · x · linkedin'],
];

let uid = 0;
/** Powerline prompt + a command typed char by char, with a riding caret. */
function command(x, y, cmd, t0, typeDur) {
  const id = `${P}-c${uid++}`;
  const segA = 'ray', segB = '~/agentic';
  const aw = segA.length * 7 + 16, bw = segB.length * 7 + 18;
  const h = 18, top = y - 13.5;
  const cx0 = x + aw + bw + 18;
  const n = cmd.length;
  const vals = ['0', '0'], kts = ['0', kt(t0 + 0.15)];
  for (let i = 1; i <= n; i++) {
    vals.push(r1(i * ADV));
    kts.push(kt(t0 + 0.15 + (typeDur * i) / n));
  }
  vals.push(r1(n * ADV), '0');
  kts.push(kt(FADE), kt(FADE + 0.5));
  const caretX = vals.map((v) => r1(cx0 + Number(v) + 1));
  return `<g opacity="0">${appear(t0)}
<path d="M${x} ${r1(top)}H${x + aw}l7 ${h / 2}l-7 ${h / 2}H${x}Z" fill="${HUD.glow}"/>
<text x="${x + 8}" y="${r1(y - 1)}" font-family="${MONO}" font-size="11.5" font-weight="900" fill="#1a0c04">${segA}</text>
<path d="M${x + aw + 1} ${r1(top)}H${x + aw + bw}l7 ${h / 2}l-7 ${h / 2}H${x + aw + 1}l7 ${-h / 2}Z" fill="#3a1d0c"/>
<text x="${x + aw + 13}" y="${r1(y - 1)}" font-family="${MONO}" font-size="11.5" font-weight="800" fill="${HUD.warm}">${segB}</text>
</g>
<clipPath id="${id}"><rect x="${r1(cx0)}" y="${r1(y - 14)}" width="0" height="19"><animate attributeName="width" values="${vals.join(';')}" keyTimes="${kts.join(';')}" calcMode="discrete" dur="${T}s" repeatCount="indefinite"/></rect></clipPath>
<text x="${r1(cx0)}" y="${y}" font-family="${MONO}" font-size="13.5" font-weight="700" fill="#ffe2bd" clip-path="url(#${id})" xml:space="preserve">${ent(cmd)}</text>
<rect x="${r1(cx0)}" y="${r1(y - 12.5)}" width="7.3" height="14.5" fill="${HUD.pale}" opacity="0"><animate attributeName="x" values="${caretX.join(';')}" keyTimes="${kts.join(';')}" calcMode="discrete" dur="${T}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0;0" keyTimes="0;${kt(t0 + 0.15)};${kt(t0 + typeDur + 0.45)};1" calcMode="discrete" dur="${T}s" repeatCount="indefinite"/></rect>`;
}

/** An output line: list of [text, fill, weight?] runs starting at x. */
function line(x, y, runs, t) {
  let cx = x;
  const parts = runs.map(([text, fill, weight = 600, gap = 0]) => {
    cx += gap;
    const el = `<text x="${r1(cx)}" y="${y}" font-family="${MONO}" font-size="13.5" font-weight="${weight}" fill="${fill}" xml:space="preserve">${ent(text)}</text>`;
    cx += [...text].length * ADV;
    return el;
  });
  return `<g opacity="0">${appear(t)}${parts.join('')}</g>`;
}

/** Stage tag chip ([ PLAN ] etc.) followed by its message and a status word. */
function stage(y, tag, msg, status, statusFill, t) {
  const x = 50;
  return `<g opacity="0">${appear(t)}
<path d="${chipPath(x, y - 13, 62, 17, 4)}" fill="${HUD.line}" fill-opacity="0.16" stroke="${HUD.line}" stroke-opacity="0.85"/>
<text x="${x + 31}" y="${y - 0.5}" font-family="${MONO}" font-size="11" font-weight="900" letter-spacing="1.5" fill="${HUD.warm}" text-anchor="middle">${tag}</text>
<text x="${x + 74}" y="${y}" font-family="${MONO}" font-size="13.5" font-weight="600" fill="#c89a72" xml:space="preserve">${ent(msg)}</text>
${status ? `<text x="${x + 395}" y="${y}" font-family="${MONO}" font-size="13.5" font-weight="800" fill="${statusFill}">${status}</text>` : ''}
</g>`;
}

export function buildTerminal() {
  uid = 0;
  const g = notch(10, 8, W - 20, H - 16);
  const L = 92, S = 23; // first baseline, line step
  const y = (i) => L + i * S;
  const body = [];
  body.push(command(34, y(0), 'whoami', 0.4, 0.5));
  body.push(line(34, y(1), [['ray-lin :: agentic systems engineer — taipei · utc+8', '#c89a72']], 1.1));
  body.push(command(34, y(2), 'cat mission.txt', 1.6, 0.7));
  body.push(line(34, y(3), [['build the infrastructure that lets frontier models execute', '#c89a72']], 2.5));
  body.push(line(34, y(4), [['complex work — ', '#c89a72'], ['reliably', HUD.warm, 800], ['.', '#c89a72']], 2.7));
  body.push(command(34, y(5), 'unibench route --task "monorepo-refactor"', 3.3, 1.2));
  body.push(line(50, y(6), [['▸ loading model capability profiles ........ ', '#c89a72'], ['ok', HUD.ok, 800]], 4.7));
  body.push(line(50, y(7), [['▸ benchmark deltas: swe · gpqa · τ-bench ... ', '#c89a72'], ['ok', HUD.ok, 800]], 5.4));
  body.push(line(50, y(8), [['▸ routed → ', HUD.pale], ['coding-agent', '#fff1de', 800], ['  [ confidence 0.93 ]', HUD.glow, 800]], 6.1));
  body.push(command(34, y(9), 'agent run --loop plan.exec.critic.verify', 6.8, 1.1));
  body.push(stage(y(10), 'PLAN', 'decompose task → 5 verifiable steps', 'ok', HUD.ok, 8.1));
  body.push(stage(y(11), 'EXEC', 'tools: git · tests · browser · sandbox', 'ok', HUD.ok, 8.8));
  body.push(stage(y(12), 'CRIT', 'reviewing diff → 2 issues flagged', 'retry', HUD.err, 9.5));
  body.push(stage(y(13), 'EXEC', 'patch applied → re-running checks', 'ok', HUD.ok, 10.2));
  body.push(stage(y(14), 'VRFY', 'all gates green ✓ shipping', '', HUD.ok, 10.9).replace('fill="#c89a72" xml:space="preserve">all gates', `fill="${HUD.ok}" xml:space="preserve">all gates`));
  // verifier progress bar: dim track, bright fill wiping across, then the verdict
  const by = y(15), bx = 50, bw = 30 * ADV;
  body.push(`<g opacity="0">${appear(11.4)}
<text x="${bx}" y="${by}" font-family="${MONO}" font-size="13.5" fill="#673110">${'░'.repeat(30).replace(/░/g, '&#9617;')}</text>
<clipPath id="${P}-bar"><rect x="${bx}" y="${by - 13}" width="0" height="18"><animate attributeName="width" values="0;0;${r1(bw)};${r1(bw)};0" keyTimes="0;${kt(11.5)};${kt(12.4)};${kt(FADE)};1" dur="${T}s" repeatCount="indefinite"/></rect></clipPath>
<text x="${bx}" y="${by}" font-family="${MONO}" font-size="13.5" fill="${HUD.glow}" clip-path="url(#${P}-bar)">${'&#9608;'.repeat(30)}</text>
</g>`);
  body.push(line(bx + bw + 16, by, [['iter 4/4 · verifier = ', HUD.ok], ['green', HUD.ok, 900]], 12.5));
  // final prompt with idle caret
  const fy = y(16);
  body.push(`<g opacity="0">${appear(12.9)}
<path d="M34 ${fy - 13.5}H66l7 9l-7 9H34Z" fill="${HUD.glow}"/><text x="42" y="${fy - 1}" font-family="${MONO}" font-size="11.5" font-weight="900" fill="#1a0c04">ray</text>
<path d="M67 ${fy - 13.5}H148l7 9l-7 9H67l7 -9Z" fill="#3a1d0c"/><text x="79" y="${fy - 1}" font-family="${MONO}" font-size="11.5" font-weight="800" fill="${HUD.warm}">~/agentic</text>
<rect x="168" y="${fy - 12.5}" width="7.3" height="14.5" fill="${HUD.pale}"><animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.5;0.5;1" dur="1.1s" repeatCount="indefinite"/></rect>
</g>`);

  // system card (neofetch-style) — real profile facts only
  const cx = 652, cyTop = 60, cw = 304, ch = 432;
  const card = [`<path d="${chipPath(cx, cyTop, cw, ch, 12)}" fill="#0b0503" fill-opacity="0.92" stroke="#5a2c0f"/>`,
    `<rect x="${cx + 14}" y="${cyTop + 16}" width="6" height="3" fill="${HUD.line}"/><text x="${cx + 26}" y="${cyTop + 22}" font-family="${MONO}" font-size="9.5" font-weight="800" letter-spacing="2.4" fill="${HUD.warm}">SYSTEM CARD</text>`,
    `<circle cx="${cx + cw - 20}" cy="${cyTop + 18}" r="3" fill="${HUD.ok}"><animate attributeName="opacity" values="1;0.3;1" dur="1.8s" repeatCount="indefinite"/></circle>`];
  const es = 13, elen = 16 * es * 0.6 + 2, ex = cx + cw / 2 - elen / 2, ey = cyTop + 88;
  const emblemRows = (fill) => EMBLEM.map((r, i) => `<text x="${r1(ex)}" y="${r1(ey + i * es)}" textLength="${r1(elen)}" lengthAdjust="spacingAndGlyphs" xml:space="preserve">${ent(r)}</text>`).join('').replace(/^/, `<g font-family="${MONO}" font-size="${es}" fill="${fill}">`) + '</g>';
  card.push(`<g opacity="0.55" filter="url(#${P}-bloom)">${emblemRows(HUD.line)}</g>${emblemRows(`url(#${P}-emb)`)}`);
  const iy = ey + 6 * es + 26;
  card.push(`<text x="${cx + cw / 2}" y="${iy}" font-family="${MONO}" font-size="14" font-weight="900" fill="${HUD.hot}" text-anchor="middle">ray<tspan fill="${HUD.dim}">@</tspan>LIN0304</text>`);
  card.push(`<rect x="${cx + 24}" y="${iy + 10}" width="${cw - 48}" height="1" fill="url(#${P}-rule)"/>`);
  FACTS.forEach(([k, v], i) => {
    const fy2 = iy + 34 + i * 22;
    card.push(`<g opacity="0">${appear(0.5 + i * 0.18)}<text x="${cx + 24}" y="${fy2}" font-family="${MONO}" font-size="11.5" font-weight="800" fill="${HUD.label}">${k}</text><text x="${cx + 92}" y="${fy2}" font-family="${MONO}" font-size="11.5" font-weight="600" fill="${HUD.pale}">${ent(v)}</text></g>`);
  });
  const sw = ['#ff7a1a', '#ff8a22', '#ffb057', '#ffd08a', '#fff1de', '#62e6a8', '#5ad7ff', '#ff6b5a'];
  const sy = iy + 34 + FACTS.length * 22 + 2;
  card.push(sw.map((c, i) => `<rect x="${cx + 24 + i * 32}" y="${sy}" width="28" height="12" fill="${c}"/>`).join(''));

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-labelledby="term-title term-desc">
<title id="term-title">Boot sequence — agent loop demo terminal</title>
<desc id="term-desc">An animated terminal session: whoami returns agentic systems engineer; unibench routes a task using benchmark data; an agent loop runs plan, execute, critique and verify with a retry before all gates go green — beside a system card with Ray Lin's role, base, focus, project, stack, agents and links.</desc>
<defs>
<linearGradient id="${P}-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140b06"/><stop offset="1" stop-color="#0e0804"/></linearGradient>
<linearGradient id="${P}-emb" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff7ea"/><stop offset="1" stop-color="#ffb057"/></linearGradient>
<linearGradient id="${P}-band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a1a" stop-opacity="0"/><stop offset="0.5" stop-color="#ff7a1a" stop-opacity="0.06"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></linearGradient>
<pattern id="${P}-scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#000" fill-opacity="0.08"/><rect y="2" width="4" height="2" fill="#fff" fill-opacity="0.012"/></pattern>
<filter id="${P}-bloom" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
${panelDefs(P)}
<clipPath id="${P}-clip"><path d="${g.d}"/></clipPath>
</defs>
${panelBack(P, g, { bg: `url(#${P}-bg)`, code: '00' })}
<text x="490" y="30" font-family="${MONO}" font-size="11.5" font-weight="700" fill="${HUD.title}" text-anchor="middle">${ent('ray@LIN0304 : ~/agentic — loop.log')}</text>
<text x="952" y="30" font-family="${MONO}" font-size="10" font-weight="700" fill="${HUD.label}" text-anchor="end">${ent('tty1 · 80×24')}</text>
<g clip-path="url(#${P}-clip)">
<rect x="${cx - 12}" y="52" width="1" height="${H - 80}" fill="${HUD.rule}"/>
${card.join('\n')}
${body.join('\n')}
<rect x="11" y="-64" width="958" height="64" fill="url(#${P}-band)"><animate attributeName="y" values="-64;${H}" dur="8s" repeatCount="indefinite"/></rect>
<path d="${g.d}" fill="url(#${P}-scan)"/>
</g>
${panelFront(P, g)}
</svg>
`;
  return svg;
}
