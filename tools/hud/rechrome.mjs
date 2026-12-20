#!/usr/bin/env node
// Re-chrome a hand-authored terminal-window panel into HUD v6.
//
// The older panels (boot terminal, UniBench matrix, mission control) were
// authored with the classic window chrome: a rounded frame, a title bar with
// traffic lights and a header rule. This swaps exactly that chrome for the
// notched HUD frame and leaves every other element of the panel untouched.
//
// Usage: node tools/hud/rechrome.mjs <panel.svg> --id <prefix> [--code 03]

import { readFileSync, writeFileSync } from 'node:fs';
import { HUD, notch, panelDefs, panelClip, panelBack, panelFront } from './hud.mjs';

const [file] = process.argv.slice(2);
const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i > -1 ? process.argv[i + 1] : undefined;
};
const id = arg('--id');
const code = arg('--code');
if (!file || !id) {
  console.error('usage: rechrome.mjs <panel.svg> --id <prefix> [--code NN]');
  process.exit(2);
}

let svg = readFileSync(file, 'utf8');
if (svg.includes(`${id}-rim`)) {
  console.log(`${file}: already HUD v6 — skipped`);
  process.exit(0);
}

const take = (re, what) => {
  const m = svg.match(re);
  if (!m) throw new Error(`${file}: ${what} not found`);
  return m;
};

// 1. Frame geometry comes from the old content clip.
const clip = take(
  new RegExp(`<clipPath id="${id}-clip">\\s*<rect x="([\\d.]+)" y="([\\d.]+)" width="([\\d.]+)" height="([\\d.]+)" rx="12"\\s*/>\\s*</clipPath>`),
  'content clip',
);
const [x, y, w, h] = clip.slice(1, 5).map(Number);
const g = notch(x, y, w, h);
svg = svg.replace(clip[0], panelClip(id, g));

// 2. Body + title bar + traffic lights + header rule → HUD back layer.
const frame = take(
  new RegExp(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="url\\(#${id}-bg\\)" stroke="#673110" stroke-width="1.5"\\s*/>`),
  'frame rect',
);
svg = svg.replace(frame[0], panelBack(id, g, { bg: `url(#${id}-bg)`, code }));

const drop = [
  new RegExp(`<rect x="${x}" y="${y}" width="${w}" height="36" rx="12" fill="#1b0e07"\\s*/>`),
  new RegExp(`<rect x="${x}" y="${y + 24}" width="${w}" height="12" fill="#1b0e07"\\s*/>`),
  new RegExp(`<rect x="${x + 1}" y="${y}" width="${w - 2}" height="2" fill="url\\(#${id}-top\\)"\\s*/>`),
  /<circle cx="[\d.]+" cy="[\d.]+" r="5\.5" fill="#ff5f56"\s*\/>/,
  /<circle cx="[\d.]+" cy="[\d.]+" r="5\.5" fill="#ffbd2e"\s*\/>/,
  /<circle cx="[\d.]+" cy="[\d.]+" r="5\.5" fill="#27c93f"\s*\/>/,
  new RegExp(`<line x1="${x}" y1="${y + 36}" x2="${x + w}" y2="${y + 36}" stroke="#673110" stroke-width="1"\\s*/>`),
];
for (const re of drop) take(re, `chrome element ${re}`) && (svg = svg.replace(re, ''));

// 3. Title keeps its words, gains the brighter HUD title tone.
svg = svg.replace(
  /(<text x="[\d.]+" y="30" [^>]*?font-size="11\.5" font-weight="700" fill=")#c89a72(" text-anchor="middle">)/,
  `$1${HUD.title}$2`,
);

// 4. Defs + front layer (lighting, frame, loop-circuit comet, corner guards).
svg = svg.replace('</defs>', `${panelDefs(id)}\n</defs>`);
svg = svg.replace(/<\/svg>\s*$/, `${panelFront(id, g)}\n</svg>\n`);

writeFileSync(file, svg);
console.log(`${file}: HUD v6 chrome applied (${(svg.length / 1024).toFixed(1)} KB)`);
