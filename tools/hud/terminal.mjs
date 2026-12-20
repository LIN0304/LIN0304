// Sector 00 — boot terminal. 980×404, HUD v6 chrome.
//
// Apple / Palantir pass: three commands at a readable size tell the whole
// story (who → route → ship), and the agent loop's stages show as status
// lights instead of log lines. The system card keeps only the RL emblem and
// the handle. The session replays on a 20 s cycle so it is always alive.

import { HUD, MONO, r1, r3, notch, panelDefs, panelBack, panelFront } from './hud.mjs';
import { ent, chipPath } from './fx.mjs';

const W = 980, H = 404, P = 'tm';
const T = 20; // replay cycle (s)
const FADE = 18.6; // everything clears here, then the loop restarts
const FS = 17, ADV = FS * 0.6; // monospace advance at 17 px
const OUT = '#d9b48f'; // output text tone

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

let uid = 0;
/** Powerline prompt segments (ray ▸ ~/agentic) ending at the returned x. */
function prompt(x, y) {
  const sz = 13, adv = sz * 0.6, h = 22, top = y - 16;
  const aw = 3 * adv + 18, bw = 9 * adv + 20;
  const svg = `<path d="M${x} ${r1(top)}H${r1(x + aw)}l8 ${h / 2}l-8 ${h / 2}H${x}Z" fill="${HUD.glow}"/>
<text x="${x + 9}" y="${r1(y - 1)}" font-family="${MONO}" font-size="${sz}" font-weight="900" fill="#1a0c04">ray</text>
<path d="M${r1(x + aw + 1)} ${r1(top)}H${r1(x + aw + bw)}l8 ${h / 2}l-8 ${h / 2}H${r1(x + aw + 1)}l8 ${-h / 2}Z" fill="#3a1d0c"/>
<text x="${r1(x + aw + 15)}" y="${r1(y - 1)}" font-family="${MONO}" font-size="${sz}" font-weight="800" fill="${HUD.warm}">~/agentic</text>`;
  return { svg, end: x + aw + bw + 22 };
}

/** Prompt + a command typed char by char, with a riding caret. */
function command(x, y, cmd, t0, typeDur) {
  const id = `${P}-c${uid++}`;
  const pr = prompt(x, y);
  const cx0 = pr.end;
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
${pr.svg}
</g>
<clipPath id="${id}"><rect x="${r1(cx0)}" y="${r1(y - FS)}" width="0" height="${FS + 6}"><animate attributeName="width" values="${vals.join(';')}" keyTimes="${kts.join(';')}" calcMode="discrete" dur="${T}s" repeatCount="indefinite"/></rect></clipPath>
<text x="${r1(cx0)}" y="${y}" font-family="${MONO}" font-size="${FS}" font-weight="700" fill="#ffe2bd" clip-path="url(#${id})" xml:space="preserve">${ent(cmd)}</text>
<rect x="${r1(cx0)}" y="${r1(y - FS + 2)}" width="${r1(ADV * 0.9)}" height="${FS + 1}" fill="${HUD.pale}" opacity="0"><animate attributeName="x" values="${caretX.join(';')}" keyTimes="${kts.join(';')}" calcMode="discrete" dur="${T}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0;0" keyTimes="0;${kt(t0 + 0.15)};${kt(t0 + typeDur + 0.45)};1" calcMode="discrete" dur="${T}s" repeatCount="indefinite"/></rect>`;
}

/** An output line: list of [text, fill, weight?] runs starting at x. */
function line(x, y, runs, t) {
  let cx = x;
  const parts = runs.map(([text, fill, weight = 600]) => {
    const el = `<text x="${r1(cx)}" y="${y}" font-family="${MONO}" font-size="${FS}" font-weight="${weight}" fill="${fill}" xml:space="preserve">${ent(text)}</text>`;
    cx += [...text].length * ADV;
    return el;
  });
  return `<g opacity="0">${appear(t)}${parts.join('')}</g>`;
}

/**
 * The loop as four status lights: each stage lights in turn; the critic
 * flags (red) and turns green once the retry lands. A bar then fills and the
 * run ships.
 */
function stageLights(x, y, t0) {
  const out = [];
  const pw = 106, ph = 30, gap = 14;
  const fixAt = t0 + 3 * 0.55 + 0.5; // critic retry resolves after VRFY lights
  ['PLAN', 'EXEC', 'CRIT', 'VRFY'].forEach((name, i) => {
    const px = x + i * (pw + gap), ta = t0 + i * 0.55;
    const dot = i === 2
      ? `<circle cx="${px + 18}" cy="${y}" r="5" fill="${HUD.ok}"><animate attributeName="fill" values="${HUD.ok};${HUD.err};${HUD.ok}" keyTimes="0;${kt(ta)};${kt(fixAt)}" calcMode="discrete" dur="${T}s" repeatCount="indefinite"/></circle>`
      : `<circle cx="${px + 18}" cy="${y}" r="5" fill="${HUD.ok}"/>`;
    out.push(`<g opacity="0">${appear(ta)}
<path d="${chipPath(px, y - ph / 2, pw, ph, 6)}" fill="${HUD.line}" fill-opacity="0.1" stroke="${HUD.line}" stroke-opacity="0.7"/>
${dot}
<text x="${px + 32}" y="${r1(y + 5)}" font-family="${MONO}" font-size="14" font-weight="800" letter-spacing="1.6" fill="${HUD.pale}">${name}</text>
</g>`);
  });
  // progress bar, then the verdict
  const by = y + 44, bw = 4 * pw + 3 * gap - 130;
  const tb = fixAt + 0.2;
  out.push(`<g opacity="0">${appear(tb)}
<rect x="${x}" y="${by - 6}" width="${bw}" height="8" rx="4" fill="#3a1d0c"/>
<clipPath id="${P}-bar"><rect x="${x}" y="${by - 8}" width="0" height="12"><animate attributeName="width" values="0;0;${bw};${bw};0" keyTimes="0;${kt(tb)};${kt(tb + 1)};${kt(FADE)};1" dur="${T}s" repeatCount="indefinite"/></rect></clipPath>
<rect x="${x}" y="${by - 6}" width="${bw}" height="8" rx="4" fill="${HUD.glow}" clip-path="url(#${P}-bar)"/>
</g>`);
  out.push(line(x + bw + 18, by + 4, [['shipped ✓', HUD.ok, 800]], tb + 1.1));
  return { svg: out.join('\n'), end: tb + 1.5 };
}

export function buildTerminal() {
  uid = 0;
  const g = notch(10, 8, W - 20, H - 16);
  const X = 34;
  const body = [];
  body.push(command(X, 96, 'whoami', 0.4, 0.5));
  body.push(line(X, 126, [['agentic systems engineer · taipei', OUT]], 1.2));
  body.push(command(X, 174, 'unibench route "monorepo-refactor"', 2.0, 1.0));
  body.push(line(X, 204, [['→ ', HUD.pale], ['coding-agent', '#fff1de', 800], ['   0.93', HUD.glow, 800]], 3.4));
  body.push(command(X, 252, 'agent run --loop', 4.1, 0.6));
  const st = stageLights(X, 290, 5.1);
  body.push(st.svg);
  const fy = 372, pr = prompt(X, fy);
  body.push(`<g opacity="0">${appear(st.end + 0.4)}
${pr.svg}
<rect x="${r1(pr.end)}" y="${fy - FS + 2}" width="${r1(ADV * 0.9)}" height="${FS + 1}" fill="${HUD.pale}"><animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.5;0.5;1" dur="1.1s" repeatCount="indefinite"/></rect>
</g>`);

  // system card: the RL emblem and the handle, nothing else
  const cx = 640, cyTop = 60, cw = 306, ch = H - cyTop - 38;
  const card = [`<path d="${chipPath(cx, cyTop, cw, ch, 12)}" fill="#0b0503" fill-opacity="0.92" stroke="#5a2c0f"/>`];
  const es = 20, elen = 16 * es * 0.6 + 2, ex = cx + cw / 2 - elen / 2, ey = cyTop + 74;
  const emblemRows = (fill) => EMBLEM.map((r, i) => `<text x="${r1(ex)}" y="${r1(ey + i * es)}" textLength="${r1(elen)}" lengthAdjust="spacingAndGlyphs" xml:space="preserve">${ent(r)}</text>`).join('').replace(/^/, `<g font-family="${MONO}" font-size="${es}" fill="${fill}">`) + '</g>';
  card.push(`<g opacity="0.55" filter="url(#${P}-bloom)">${emblemRows(HUD.line)}</g>${emblemRows(`url(#${P}-emb)`)}`);
  const iy = ey + 5 * es + 46;
  card.push(`<text x="${cx + cw / 2}" y="${iy}" font-family="${MONO}" font-size="16" font-weight="900" fill="${HUD.hot}" text-anchor="middle">ray<tspan fill="${HUD.dim}">@</tspan>LIN0304</text>`);
  const sw = ['#ff7a1a', '#ff8a22', '#ffb057', '#ffd08a', '#fff1de', '#62e6a8', '#5ad7ff', '#ff6b5a'];
  const swW = sw.length * 30 - 4, sx = cx + (cw - swW) / 2;
  card.push(sw.map((c, i) => `<rect x="${r1(sx + i * 30)}" y="${iy + 26}" width="26" height="10" rx="2" fill="${c}"/>`).join(''));

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-labelledby="term-title term-desc">
<title id="term-title">Boot sequence — agent loop demo terminal</title>
<desc id="term-desc">An animated terminal session: whoami returns agentic systems engineer in Taipei; unibench routes a monorepo refactor to the coding agent with confidence 0.93; an agent loop lights plan, execute, critique and verify — the critic flags once and turns green on retry — then the run ships. Beside it, the RL emblem and the handle ray@LIN0304.</desc>
<defs>
<linearGradient id="${P}-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140b06"/><stop offset="1" stop-color="#0e0804"/></linearGradient>
<linearGradient id="${P}-emb" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff7ea"/><stop offset="1" stop-color="#ffb057"/></linearGradient>
<linearGradient id="${P}-band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a1a" stop-opacity="0"/><stop offset="0.5" stop-color="#ff7a1a" stop-opacity="0.06"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></linearGradient>
<pattern id="${P}-scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#000" fill-opacity="0.08"/><rect y="2" width="4" height="2" fill="#fff" fill-opacity="0.012"/></pattern>
<filter id="${P}-bloom" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
${panelDefs(P)}
<clipPath id="${P}-clip"><path d="${g.d}"/></clipPath>
</defs>
${panelBack(P, g, { bg: `url(#${P}-bg)` })}
<g clip-path="url(#${P}-clip)">
<rect x="${cx - 18}" y="52" width="1" height="${H - 80}" fill="${HUD.rule}"/>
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
