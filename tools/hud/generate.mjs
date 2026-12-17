#!/usr/bin/env node
// HUD v6 asset generator for the profile README.
//
// Rebuilds the hand-designed artwork (hero, rails, strips, cards, panels)
// from the shared design system in this folder. Deterministic: re-running it
// on unchanged sources reproduces the committed files byte for byte.
//
// Usage: node tools/hud/generate.mjs [--assets <dir>] [--only <key>]

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildHero, buildHeroMobile } from './hero.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const argValue = (name) => {
  const i = process.argv.indexOf(name);
  return i > -1 ? process.argv[i + 1] : undefined;
};
const ASSETS = argValue('--assets') ?? join(ROOT, 'assets');
const only = argValue('--only');

export const TARGETS = [
  { key: 'hero', file: 'hero-banner.svg', build: buildHero },
  { key: 'hero', file: 'hero-banner-mobile.svg', build: buildHeroMobile },
];

mkdirSync(ASSETS, { recursive: true });
for (const t of TARGETS) {
  if (only && only !== t.key) continue;
  const out = t.build();
  const files = typeof out === 'string' ? { [t.file]: out } : out;
  for (const [file, svg] of Object.entries(files)) {
    writeFileSync(join(ASSETS, file), svg);
    console.log(`${file.padEnd(30)} ${(svg.length / 1024).toFixed(1)} KB`);
  }
}
