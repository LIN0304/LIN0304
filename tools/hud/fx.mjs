// HUD v6 effects — reusable visual primitives for the profile artwork.
// Every builder is deterministic (seeded) and emits SMIL-only SVG.

import { HUD, MONO, r1, r3, escXml } from './hud.mjs';

/** mulberry32 — tiny deterministic PRNG so regenerated files diff cleanly. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Escape + encode every non-ASCII glyph as a numeric entity (charset-proof). */
export const ent = (s) => escXml(s).replace(/[^\x20-\x7e]/g, (c) => `&#${c.codePointAt(0)};`);

/** Twinkling star field inside `box`. */
export function starfield(seed, n, box, { color = HUD.warm, maxR = 1.25, hot = 0.12 } = {}) {
  const r = rng(seed);
  const out = [];
  for (let i = 0; i < n; i++) {
    const x = box.x + r() * box.w;
    const y = box.y + r() * box.h;
    const big = r() < hot;
    const rad = big ? maxR + r() * 0.6 : 0.45 + r() * (maxR - 0.45);
    const lo = r3(0.08 + r() * 0.15);
    const hi = r3(big ? 0.95 : 0.35 + r() * 0.4);
    const dur = r3(2.4 + r() * 4);
    const begin = r3(-r() * 6);
    out.push(`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r3(rad)}" fill="${big ? HUD.cream : color}" opacity="${lo}"><animate attributeName="opacity" values="${lo};${hi};${lo}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></circle>`);
  }
  return out.join('\n');
}

/**
 * Perspective deck: rays fan out from the vanishing point and the cross lines
 * scroll toward the viewer. Line i ends each cycle exactly where line i+1
 * started, so the loop is seamless.
 */
export function deck({ x0, x1, yH, yB, vx, cols = 24, rows = 10, dur = 2.6, color = HUD.line, frames = 14, opacity = 0.5 }) {
  const out = [`<g stroke="${color}" stroke-width="1" fill="none" opacity="${opacity}">`];
  for (let i = 0; i <= cols; i++) {
    const bx = x0 + ((x1 - x0) * i) / cols;
    out.push(`<line x1="${r1(vx)}" y1="${r1(yH)}" x2="${r1(bx)}" y2="${r1(yB)}" stroke-opacity="0.55"/>`);
  }
  for (let i = 0; i < rows; i++) {
    const ys = [], xa = [], xb = [], os = [];
    for (let k = 0; k <= frames; k++) {
      const p = (i + k / frames) / rows;
      const s = p * p;
      ys.push(r1(yH + (yB - yH) * s));
      xa.push(r1(vx + (x0 - vx) * s));
      xb.push(r1(vx + (x1 - vx) * s));
      os.push(r3(Math.min(1, p * 1.8)));
    }
    const a = (attr, v) => `<animate attributeName="${attr}" values="${v.join(';')}" dur="${dur}s" repeatCount="indefinite"/>`;
    out.push(`<line x1="${xa[0]}" x2="${xb[0]}" y1="${ys[0]}" y2="${ys[0]}" stroke-opacity="${os[0]}">${a('y1', ys)}${a('y2', ys)}${a('x1', xa)}${a('x2', xb)}${a('stroke-opacity', os)}</line>`);
  }
  out.push('</g>');
  return out.join('\n');
}

// 7-segment LED digits — sector numbers read like flight-deck instruments.
const SEG = {
  0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc',
  5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcfgd',
};
export function seg7(ch, x, y, h, { on = HUD.hot, off = '#2a160a', t = h * 0.15, glow } = {}) {
  const w = h * 0.56;
  const hh = h / 2;
  const q = t / 2;
  const hseg = (sx, sy, len) => `${r1(sx + q)},${r1(sy)} ${r1(sx + len - q)},${r1(sy)} ${r1(sx + len)},${r1(sy + q)} ${r1(sx + len - q)},${r1(sy + t)} ${r1(sx + q)},${r1(sy + t)} ${r1(sx)},${r1(sy + q)}`;
  const vseg = (sx, sy, len) => `${r1(sx)},${r1(sy + q)} ${r1(sx + q)},${r1(sy)} ${r1(sx + t)},${r1(sy + q)} ${r1(sx + t)},${r1(sy + len - q)} ${r1(sx + q)},${r1(sy + len)} ${r1(sx)},${r1(sy + len - q)}`;
  const g = 0.9;
  const geo = {
    a: hseg(x + g, y, w - 2 * g),
    g: hseg(x + g, y + hh - q, w - 2 * g),
    d: hseg(x + g, y + h - t, w - 2 * g),
    f: vseg(x, y + g, hh - g),
    b: vseg(x + w - t, y + g, hh - g),
    e: vseg(x, y + hh + g * 0.2, hh - g),
    c: vseg(x + w - t, y + hh + g * 0.2, hh - g),
  };
  const lit = SEG[ch] ?? '';
  const parts = [];
  for (const k of 'abcdefg') {
    parts.push(`<polygon points="${geo[k]}" fill="${lit.includes(k) ? on : off}"/>`);
  }
  return `<g${glow ? ` filter="url(#${glow})"` : ''}>${parts.join('')}</g>`;
}

/**
 * Typewriter cycle: each line types in character by character, holds, wipes,
 * and hands over to the next — with a caret riding the edge.
 */
export function typeCycle(id, lines, { x, y, size, width, fill, font = MONO, weight = 400, slot = 6, caret = HUD.pale, typeRate = 0.035 }) {
  const total = slot * lines.length;
  const out = [];
  lines.forEach((text, i) => {
    const W = Array.isArray(width) ? width[i] : width;
    const t0 = i * slot;
    const n = text.length;
    const tType = Math.min(slot * 0.4, n * typeRate);
    const tHold = slot - tType - 0.45;
    const kt = (s) => r3(Math.min(1, Math.max(0, s / total)));
    // discrete per-character Ws during typing
    const steps = Math.min(n, 48);
    const vals = ['0'], kts = ['0'];
    if (t0 > 0) { vals.push('0'); kts.push(kt(t0)); }
    for (let s = 1; s <= steps; s++) {
      vals.push(r1((W * s) / steps));
      kts.push(kt(t0 + (tType * s) / steps));
    }
    vals.push(r1(W), '0', '0');
    kts.push(kt(t0 + tType + tHold), kt(t0 + tType + tHold + 0.35), '1');
    const cid = `${id}-ty${i}`;
    out.push(`<clipPath id="${cid}"><rect x="${r1(x)}" y="${r1(y - size)}" width="0" height="${r1(size * 1.35)}"><animate attributeName="width" values="${vals.join(';')}" keyTimes="${kts.join(';')}" calcMode="discrete" dur="${total}s" repeatCount="indefinite"/></rect></clipPath>`);
    out.push(`<text x="${r1(x)}" y="${r1(y)}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" textLength="${r1(W)}" lengthAdjust="spacingAndGlyphs" clip-path="url(#${cid})" xml:space="preserve">${ent(text)}</text>`);
    const cx = vals.map((v) => r1(x + Number(v) + 1));
    const showStart = kt(t0), showEnd = kt(t0 + tType + tHold + 0.35);
    const vis = t0 > 0 ? `0;1;0;0` : `1;0;0`;
    const visK = t0 > 0 ? `0;${showStart};${showEnd};1` : `0;${showEnd};1`;
    out.push(`<rect x="${r1(x)}" y="${r1(y - size * 0.86)}" width="${r1(size * 0.46)}" height="${r1(size * 0.98)}" fill="${caret}" opacity="0"><animate attributeName="x" values="${cx.join(';')}" keyTimes="${kts.join(';')}" calcMode="discrete" dur="${total}s" repeatCount="indefinite"/><animate attributeName="opacity" values="${vis}" keyTimes="${visK}" calcMode="discrete" dur="${total}s" repeatCount="indefinite"/></rect>`);
  });
  return out.join('\n');
}

/** Pulsing status LED with an expanding ping ring. */
export const ledPing = (cx, cy, { r = 4, color = HUD.line, dur = 2.4 } = {}) =>
  `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r}" fill="${color}"><animate attributeName="opacity" values="0.35;1;0.35" dur="${dur}s" repeatCount="indefinite"/></circle><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r}" fill="none" stroke="${color}" stroke-width="1"><animate attributeName="r" values="${r};${r * 2.5}" dur="${dur}s" repeatCount="indefinite"/><animate attributeName="stroke-opacity" values="0.8;0" dur="${dur}s" repeatCount="indefinite"/></circle>`;

/** Notched chip outline path (cut top-left + bottom-right). */
export const chipPath = (x, y, w, h, c = 6) =>
  `M${r1(x + c)} ${r1(y)}H${r1(x + w)}V${r1(y + h - c)}L${r1(x + w - c)} ${r1(y + h)}H${r1(x)}V${r1(y + c)}Z`;

/**
 * Rolling 7-segment counter: every segment switches per frame like real LED
 * hardware, then freezes on the final value. `frames` are the numbers shown,
 * `times` their keyTimes (0..1) across `dur` seconds.
 */
export function seg7Counter(frames, times, { x, y, h, digits, gap = h * 0.2, dur = 1.2, begin = 0, on = HUD.hot, off = '#2a160a' }) {
  const w = h * 0.56, t = h * 0.15, q = t / 2, hh = h / 2, g = 0.9;
  const hseg = (sx, sy, len) => `${r1(sx + q)},${r1(sy)} ${r1(sx + len - q)},${r1(sy)} ${r1(sx + len)},${r1(sy + q)} ${r1(sx + len - q)},${r1(sy + t)} ${r1(sx + q)},${r1(sy + t)} ${r1(sx)},${r1(sy + q)}`;
  const vseg = (sx, sy, len) => `${r1(sx)},${r1(sy + q)} ${r1(sx + q)},${r1(sy)} ${r1(sx + t)},${r1(sy + q)} ${r1(sx + t)},${r1(sy + len - q)} ${r1(sx + q)},${r1(sy + len)} ${r1(sx)},${r1(sy + len - q)}`;
  const strs = frames.map((n) => String(n).padStart(digits, ' '));
  const out = [];
  for (let j = 0; j < digits; j++) {
    const dx = x + j * (w + gap);
    const geo = {
      a: hseg(dx + g, y, w - 2 * g), g: hseg(dx + g, y + hh - q, w - 2 * g), d: hseg(dx + g, y + h - t, w - 2 * g),
      f: vseg(dx, y + g, hh - g), b: vseg(dx + w - t, y + g, hh - g),
      e: vseg(dx, y + hh + g * 0.2, hh - g), c: vseg(dx + w - t, y + hh + g * 0.2, hh - g),
    };
    for (const k of 'abcdefg') {
      const vals = strs.map((s) => ((SEG[s[j]] ?? '').includes(k) ? on : off));
      const anim = vals.every((v) => v === vals[0]) ? '' : `<animate attributeName="fill" values="${vals.join(';')}" keyTimes="${times.join(';')}" calcMode="discrete" dur="${dur}s" begin="${begin}s" fill="freeze"/>`;
      out.push(`<polygon points="${geo[k]}" fill="${vals[0]}">${anim}</polygon>`);
    }
  }
  return out.join('');
}
