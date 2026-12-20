// Rendert die App-Icons (PNG) aus dem Drachen-SVG.
//   node tools/icons.mjs            → img/icon-*.png, img/apple-touch-icon.png
//   node tools/icons.mjs --vorschau → zusätzlich Vorschauen nach screenshots/
import { Resvg } from '@resvg/resvg-js';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { drache, flugFluegel, flugKoerper, icon } from '../js/drache.js';

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const render = (svg, breite) => new Resvg(svg, { fitTo: { mode: 'width', value: breite } }).render().asPng();
const schreibe = (pfad, daten) => {
  mkdirSync(dirname(join(wurzel, pfad)), { recursive: true });
  writeFileSync(join(wurzel, pfad), daten);
  console.log('→', pfad);
};

schreibe('img/icon-192.png', render(icon({ groesse: 512 }), 192));
schreibe('img/icon-512.png', render(icon({ groesse: 512 }), 512));
schreibe('img/icon-maskable-512.png', render(icon({ groesse: 512, maskierbar: true }), 512));
schreibe('img/apple-touch-icon.png', render(icon({ groesse: 512 }), 180));
schreibe('img/favicon-32.png', render(icon({ groesse: 512 }), 32));

if (process.argv.includes('--vorschau')) {
  schreibe('screenshots/drache.png', render(drache(), 720));
  schreibe('screenshots/flug.png', render(flugKoerper().replace('</svg>', flugFluegel().replace(/^<svg[^>]*>/, '')), 400));
}
