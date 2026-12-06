// Lantern Keeper — the hand-in program (Node 22, standard library only).
//
// The game is plain static files in game/ and three screenshots in
// screenshots/. This program copies both into /output (or the directory
// MAKEFUN_OUTPUT_DIR names, for a local run) and writes /output/dossier.json
// with the vendored make.fun library, which is the summary the judge reads.
// It runs twice in the grader and must write the same bytes both times:
// it only copies files and writes the dossier, so it does.
//
//   Serve the game locally:  node serve.ts        (http://localhost:8080)
//   Hand it in locally:      mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps for this competition: the dossier text is capped at
// 160 KiB, screenshots at 4 files of 256 KiB, and game/ at 993 entries and
// 48 MiB. buildDossier enforces them; the walk below only explains a refusal.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

// game/ holds plain files and directories only: a symlink would fail the gate.
function checkNoLinks(dir: string, shown: string): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isSymbolicLink()) fail(`${shown}${entry.name} is a symbolic link (game/ holds plain files only)`);
    if (entry.isDirectory()) checkNoLinks(path, `${shown}${entry.name}/`);
  }
}

const gameDir = join(repoRoot, 'game');
const shotsDir = join(repoRoot, 'screenshots');
if (!existsSync(gameDir)) fail('game/ is missing (the static files of the game)');
if (!existsSync(join(gameDir, 'index.html'))) fail('game/index.html is missing (the page a browser opens)');
if (!existsSync(shotsDir)) fail('screenshots/ is missing (3 or 4 screenshots of the game)');
checkNoLinks(gameDir, 'game/');

mkdirSync(outDir, { recursive: true });
cpSync(gameDir, join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

const shots = readdirSync(join(outDir, 'screenshots'))
  .filter((name) => !name.startsWith('.'))
  .sort();
if (shots.length < 3 || shots.length > 4) {
  fail(`screenshots/ holds ${shots.length} images (the gate wants 3 or 4)`);
}
for (const name of shots) {
  const head = readFileSync(join(outDir, 'screenshots', name)).subarray(0, 3);
  const isPng = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e;
  const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
  if (!isPng && !isJpeg) fail(`screenshots/${name} is neither a PNG nor a JPEG`);
  if (statSync(join(outDir, 'screenshots', name)).size > caps.screenshots!.max_bytes) {
    fail(`screenshots/${name} is over 256 KiB`);
  }
}

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
} catch (err) {
  if (err instanceof DossierError) fail(`no dossier.json written: ${err.message}`);
  throw err;
}

const dossierBytes = statSync(join(outDir, 'dossier.json')).size;
console.log(`main.ts: handed in game/ (${shots.length} screenshots) and dossier.json (${dossierBytes} bytes)`);
