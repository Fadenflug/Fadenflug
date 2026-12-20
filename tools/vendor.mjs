// Kopiert Schriften und Leaflet aus node_modules ins Repo (für Offline-Betrieb ohne CDN).
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const nm = (p) => join(root, 'node_modules', p);
const cp = (from, to) => { mkdirSync(dirname(join(root, to)), { recursive: true }); copyFileSync(nm(from), join(root, to)); console.log('→', to); };

for (const f of ['400-normal', '400-italic', '600-normal', '600-italic']) {
  cp(`@fontsource/fraunces/files/fraunces-latin-${f}.woff2`, `fonts/fraunces-${f}.woff2`);
}
for (const f of ['400-normal', '500-normal', '700-normal']) {
  cp(`@fontsource/dm-sans/files/dm-sans-latin-${f}.woff2`, `fonts/dm-sans-${f}.woff2`);
}
cp('@fontsource/great-vibes/files/great-vibes-latin-400-normal.woff2', 'fonts/great-vibes-400-normal.woff2');
cp('@fontsource/fraunces/LICENSE', 'fonts/LICENSE-Fraunces.txt');
cp('@fontsource/great-vibes/LICENSE', 'fonts/LICENSE-Great-Vibes.txt');
cp('@fontsource/dm-sans/LICENSE', 'fonts/LICENSE-DM-Sans.txt');

cp('leaflet/dist/leaflet.js', 'vendor/leaflet/leaflet.js');
cp('leaflet/dist/leaflet.css', 'vendor/leaflet/leaflet.css');
cp('leaflet/LICENSE', 'vendor/leaflet/LICENSE');
console.log('Leaflet', JSON.parse(readFileSync(nm('leaflet/package.json'))).version);
