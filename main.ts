// THE FLOODED LIBRARY — hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file into /output (or
// MAKEFUN_OUTPUT_DIR outside the grader) and writes dossier.json with the
// kit's buildDossier, so the judge sees the screenshots and source outline.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Preflight: fail loudly here, where the maker can read it, rather than in
// the grader — the entry needs game/index.html and 3 or 4 screenshots.
import { readdirSync } from 'node:fs';
const shots = readdirSync(join(here, 'screenshots')).filter(f => /\.(png|jpe?g)$/i.test(f));
if (!existsSync(join(here, 'game', 'index.html'))) throw new Error('game/index.html is missing');
if (shots.length < 3 || shots.length > 4) throw new Error(`need 3 or 4 screenshots, found ${shots.length}`);
console.log(`handing in game/ with ${shots.length} screenshots: ${shots.sort().join(', ')}`);

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`dossier.json written (${dossier.length} bytes)`);
