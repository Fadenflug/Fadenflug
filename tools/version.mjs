// Setzt die Cache-Version in sw.js auf einen Hash über alle Shell-Dateien.
// Nach jeder Änderung an App-Dateien ausführen: npm run version
//   --pruefen → nur prüfen (Exit-Code 1, wenn veraltet)
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const swPfad = join(wurzel, 'sw.js');
const sw = readFileSync(swPfad, 'utf8');
const shell = [...sw.matchAll(/^\s+'(\.\/[^']*)',$/gm)].map((m) => m[1]).filter((p) => p !== './');

const hash = createHash('sha256');
for (const datei of shell) {
  hash.update(datei);
  hash.update(readFileSync(join(wurzel, datei)));
}
const version = 'fadenflug-' + hash.digest('hex').slice(0, 8);
const aktuell = sw.match(/const VERSION = '([^']+)'/)[1];

if (process.argv.includes('--pruefen')) {
  if (aktuell !== version) {
    console.error(`sw.js VERSION ist veraltet (${aktuell}, erwartet ${version}). Bitte: npm run version`);
    process.exit(1);
  }
  console.log('sw.js VERSION aktuell:', version);
} else if (aktuell === version) {
  console.log('sw.js VERSION unverändert:', version);
} else {
  writeFileSync(swPfad, sw.replace(/const VERSION = '[^']+'/, `const VERSION = '${version}'`));
  console.log('sw.js VERSION →', version);
}
