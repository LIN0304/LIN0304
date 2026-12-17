#!/usr/bin/env node
// Add the HUD v6 backdrop (holographic grid, reactor glow, scan sweep) behind
// a re-chromed panel's content, without touching any of its own elements.
// Idempotent: a marker comment prevents double application.
//
// Usage: node tools/hud/backdrop.mjs <panel.svg> --id <prefix> [--glow 0.8,0.4]

import { readFileSync, writeFileSync } from 'node:fs';
import { HUD } from './hud.mjs';

const [file] = process.argv.slice(2);
const arg = (n) => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : undefined; };
const id = arg('--id');
const [gx, gy] = (arg('--glow') ?? '0.75,0.45').split(',').map(Number);
if (!file || !id) { console.error('usage: backdrop.mjs <panel.svg> --id <prefix>'); process.exit(2); }

let svg = readFileSync(file, 'utf8');
const MARK = '<!-- hud:backdrop -->';
if (svg.includes(MARK)) { console.log(`${file}: backdrop already present — skipped`); process.exit(0); }

const body = svg.match(new RegExp(`<path d="([^"]+)" fill="url\\(#${id}-bg\\)"/>`));
if (!body) throw new Error(`${file}: HUD body path for #${id}-bg not found (run rechrome first)`);
const [, d] = body;
const vb = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
const [W, H] = [Number(vb[1]), Number(vb[2])];

const defs = `<pattern id="${id}-holo" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="${HUD.line}" stroke-opacity="0.05"/></pattern>
<radialGradient id="${id}-reactor" cx="${gx}" cy="${gy}" r="0.55"><stop offset="0" stop-color="${HUD.line}" stop-opacity="0.15"/><stop offset="1" stop-color="${HUD.line}" stop-opacity="0"/></radialGradient>
<linearGradient id="${id}-sweep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HUD.line}" stop-opacity="0"/><stop offset="0.5" stop-color="${HUD.line}" stop-opacity="0.06"/><stop offset="1" stop-color="${HUD.line}" stop-opacity="0"/></linearGradient>`;
const layer = `${MARK}<g clip-path="url(#${id}-clip)"><rect width="${W}" height="${H}" fill="url(#${id}-holo)"/><rect width="${W}" height="${H}" fill="url(#${id}-reactor)"/><rect x="0" y="-64" width="${W}" height="64" fill="url(#${id}-sweep)"><animate attributeName="y" values="-64;${H}" dur="9s" repeatCount="indefinite"/></rect></g>`;

svg = svg.replace('</defs>', `${defs}\n</defs>`).replace(body[0], `${body[0]}${layer}`);
writeFileSync(file, svg);
console.log(`${file}: HUD backdrop added`);
