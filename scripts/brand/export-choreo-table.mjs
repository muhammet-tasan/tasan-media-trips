// Exports the per-frame choreography values the Python tools need (blur schedules, speed, event frames).
// Usage: node scripts/brand/export-choreo-table.mjs <concept> <out.json>   (bundles src/brand/motion/choreo.ts with esbuild)
import { build } from 'esbuild';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const [concept = 'route', out = 'choreo-table.json'] = process.argv.slice(2);
const dir = mkdtempSync(join(tmpdir(), 'choreo-'));
const file = join(dir, 'c.mjs');
await build({ entryPoints: ['src/brand/motion/choreo.ts'], bundle: true, platform: 'node', format: 'esm', outfile: file, logLevel: 'error' });
const c = await import(pathToFileURL(file).href);
const rows = [];
for (let f = 0; f < c.TL.total; f++) {
	const st = c.logoState(concept, f);
	const L = Object.fromEntries(st.letters.map((l) => [l.id, l.blur]));
	rows.push({ f, x: st.x, y: st.y, s: st.s, blur: st.blur, bA: L.A1, bS: L.S, bT: L.T, bN: L.N, speed: c.speedAt(concept, f) });
}
writeFileSync(out, JSON.stringify({ concept, TL: c.TL, target: c.TARGET, rows }));
console.log('wrote', out, rows.length, 'frames');
