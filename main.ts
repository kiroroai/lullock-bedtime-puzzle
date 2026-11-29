// Lullock's hand-in (Node 22, standard library only): copy game/ and
// screenshots/ from beside this file to /output and write
// /output/dossier.json with the vendored make.fun library, so the gate
// scorer can check the entry exactly as the game ships.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
} else {
  // The dossier refuses an entry with no screenshots, so say so early
  // instead of letting the refusal be the first sign.
  console.error('main.ts: screenshots/ is missing: add 3 or 4 screenshots first');
  process.exitCode = 1;
}

// The scorer's caps for this house game bounty (gate.json): the text cap
// shapes the dossier's bytes; the others refuse an entry the scorer
// would refuse, so a local run fails the same way the gate would.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  const gameFiles = readdirSync(join(out, 'game'), { recursive: true }).length;
  const shots = readdirSync(join(out, 'screenshots')).length;
  console.log(`dossier written to ${join(out, 'dossier.json')} (${gameFiles} game entries, ${shots} screenshots)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
