// main.ts - hands Sunpatch Garden in to make.fun.
// Copies game/ and screenshots/ into the output directory and writes the
// dossier the scorer expects, built by the kit's own library from the
// copied files, so what is graded is exactly what was handed in.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The caps the bounty's scorer grades with; passing them here makes this
// program refuse anything the gate would refuse, before it is submitted.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn() {
  mkdirSync(outputDir, { recursive: true });
  for (const part of ['game', 'screenshots']) {
    cpSync(join(repoRoot, part), join(outputDir, part), { recursive: true });
  }
  const dossier = buildDossier(outputDir, DOSSIER_CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`handed in Sunpatch Garden: dossier.json ${dossier.length} bytes`);
}

handIn();
