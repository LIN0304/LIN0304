#!/usr/bin/env node
// HUD v6 asset generator for the profile README.
//
// Rebuilds the hand-designed artwork (hero, section titles, showcase tiles,
// strips, cards, panels) from the shared design system in this folder. Deterministic: re-running it
// on unchanged sources reproduces the committed files byte for byte.
//
// Usage: node tools/hud/generate.mjs [--assets <dir>] [--only <key>]

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildHero, buildHeroMobile } from './hero.mjs';
import { buildDivider, buildCollider, buildFooter } from './strips.mjs';
import { buildTitles } from './deck.mjs';
import { buildBento, buildBentoMobile, buildStack, buildStackMobile, buildFlow, buildFlowMobile } from './showcase.mjs';
import { buildStats, buildLangs, buildChips } from './cards.mjs';
import { buildTerminal } from './terminal.mjs';
import { buildLoop, buildLoopMobile } from './loop.mjs';
import { buildUnibench } from './unibench.mjs';
import { buildControl } from './control.mjs';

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
  { key: 'divider', file: 'divider-signal.svg', build: buildDivider },
  { key: 'titles', build: buildTitles },
  { key: 'bento', file: 'bento-capabilities.svg', build: buildBento },
  { key: 'bento', file: 'bento-capabilities-mobile.svg', build: buildBentoMobile },
  { key: 'stack', file: 'stack-grid.svg', build: buildStack },
  { key: 'stack', file: 'stack-grid-mobile.svg', build: buildStackMobile },
  { key: 'flow', file: 'unibench-flow.svg', build: buildFlow },
  { key: 'flow', file: 'unibench-flow-mobile.svg', build: buildFlowMobile },
  { key: 'collider', file: 'particle-collider.svg', build: buildCollider },
  { key: 'footer', file: 'footer-eof.svg', build: buildFooter },
  { key: 'stats', file: 'github-stats.svg', build: buildStats },
  { key: 'stats', file: 'top-languages.svg', build: buildLangs },
  { key: 'chips', build: buildChips },
  { key: 'terminal', file: 'terminal-boot.svg', build: buildTerminal },
  { key: 'loop', file: 'agent-loop.svg', build: buildLoop },
  { key: 'loop', file: 'agent-loop-mobile.svg', build: buildLoopMobile },
  { key: 'unibench', file: 'unibench-matrix.svg', build: buildUnibench },
  { key: 'control', file: 'mission-control.svg', build: buildControl },
];

mkdirSync(ASSETS, { recursive: true });
for (const t of TARGETS) {
  if (only && only !== t.key) continue;
  const out = t.build();
  const files = typeof out === 'string' ? { [t.file]: out } : out;
  for (const [file, svg] of Object.entries(files)) {
    mkdirSync(dirname(join(ASSETS, file)), { recursive: true });
    writeFileSync(join(ASSETS, file), svg);
    console.log(`${file.padEnd(30)} ${(svg.length / 1024).toFixed(1)} KB`);
  }
}
