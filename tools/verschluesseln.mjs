#!/usr/bin/env node
// Erzeugt final.js mit den verschlüsselten Inhalten WILLKOMMEN und FINAL.
//
//   node tools/verschluesseln.mjs            → interaktiv (empfohlen)
//   node tools/verschluesseln.mjs --name … → nur für Tests/Entwicklung
//
// Die echten Daten werden interaktiv abgefragt, damit sie weder in der
// Shell-History noch in sichtbaren Befehlen landen.

import { randomInt } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import { CONFIG } from '../config.js';
import { entschluessele, normalisiere, verschluessele, ITERATIONEN } from '../lib/schatz.js';

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const ZIEL_BIT = 38;
const WEIHNACHTSWOERTER = [
  'ZIMTSTERN', 'ZIMT', 'STERN', 'RENTIER', 'LEBKUCHEN', 'TANNENBAUM', 'TANNE', 'WEIHNACHTEN',
  'WEIHNACHT', 'ADVENT', 'KERZE', 'ENGEL', 'GESCHENK', 'SCHNEE', 'SCHNEEMANN', 'GLUEHWEIN',
  'PLAETZCHEN', 'KRIPPE', 'NIKOLAUS', 'CHRISTKIND', 'LAMETTA', 'MISTEL', 'GLOCKE', 'STOLLEN',
  'SCHLITTEN', 'WICHTEL', 'PUNSCH', 'MARZIPAN', 'SPEKULATIUS', 'BESCHERUNG', 'KRANZ', 'WINTER',
];

const { values: flags } = parseArgs({
  options: {
    name: { type: 'string' },
    gruss: { type: 'string' },
    adresse: { type: 'string' },
    stelle: { type: 'string' },
    lat: { type: 'string' },
    lon: { type: 'string' },
    kartenwort: { type: 'string' },
    text: { type: 'string' },
    hilfe: { type: 'boolean', short: 'h' },
  },
});

if (flags.hilfe) {
  console.log('Interaktiv: node tools/verschluesseln.mjs\nNur für Tests: --name --gruss --adresse --stelle --lat --lon --kartenwort --text');
  process.exit(0);
}

const mitFlags = Object.keys(flags).length > 0;

// ---------- Hilfsfunktionen ----------

function codewoerter() {
  return Object.values(CONFIG.codewoerter);
}

function pruefeKartenwort(wort) {
  const teile = wort.trim().split(/\s+/).filter(Boolean);
  const gruende = [];
  if (teile.length < 3) gruende.push(`nur ${teile.length} Wort/Wörter (empfohlen: drei)`);
  if (normalisiere(wort).length < 15) gruende.push('weniger als 15 Zeichen');
  const weihnachtlich = teile.map(normalisiere).filter((t) => WEIHNACHTSWOERTER.some((w) => t.includes(w)));
  if (weihnachtlich.length) gruende.push(`Weihnachtswörter (${weihnachtlich.join(', ')}) – die werden zuerst geraten`);
  return gruende;
}

function warnung(gruende) {
  console.log('\n⚠️  WARNUNG: Das Kartenwort ist schwach:');
  for (const g of gruende) console.log('   – ' + g);
  console.log('   Empfehlung: drei zufällige Wörter, z. B. „Mantel Ziegel Wolke“.');
  console.log('   Das Kartenwort trägt die ganze Sicherheit des Verstecks.\n');
}

function ladeWortliste() {
  return readFileSync(join(wurzel, 'tools', 'wortliste.txt'), 'utf8')
    .split('\n')
    .map((w) => w.trim())
    .filter(Boolean);
}

function vorschlag(liste) {
  const bitProWort = Math.log2(liste.length);
  const anzahl = Math.max(3, Math.ceil(ZIEL_BIT / bitProWort));
  const woerter = Array.from({ length: anzahl }, () => liste[randomInt(liste.length)]);
  return { woerter, bit: anzahl * bitProWort };
}

function zahl(wert, name) {
  const z = Number(String(wert).replace(',', '.'));
  if (!Number.isFinite(z)) throw new Error(`${name} ist keine Zahl: ${wert}`);
  return z;
}

async function nominatim(adresse) {
  const url = 'https://nominatim.openstreetmap.org/search?format=json&limit=1&q=' + encodeURIComponent(adresse);
  const antwort = await fetch(url, {
    headers: { 'User-Agent': 'Fadenflug-Verschluesselung/1.0 (einmalige Geokodierung, kein Massenabruf)' },
  });
  if (!antwort.ok) throw new Error(`Nominatim antwortet mit ${antwort.status}`);
  const treffer = await antwort.json();
  if (!treffer.length) return null;
  return { lat: zahl(treffer[0].lat, 'lat'), lon: zahl(treffer[0].lon, 'lon'), ort: treffer[0].display_name };
}

function schreibeFinal(willkommen, final) {
  const inhalt = `// Automatisch erzeugt von tools/verschluesseln.mjs – nicht von Hand ändern.
// WILLKOMMEN: Schlüssel nur aus dem Kartenwort.
// FINAL: Schlüssel aus den Codewörtern (config.js) plus Kartenwort.
export const WILLKOMMEN = ${JSON.stringify(willkommen, null, 2)};

export const FINAL = ${JSON.stringify(final, null, 2)};
`;
  writeFileSync(join(wurzel, 'final.js'), inhalt);
}

async function erzeuge({ name, gruss, adresse, stelle, lat, lon, text, kartenwort }) {
  console.log(`\nVerschlüssele (PBKDF2, ${ITERATIONEN.toLocaleString('de-DE')} Iterationen) …`);
  const willkommenKlar = { name, gruss: gruss || '' };
  const finalKlar = { adresse, stelle, lat, lon, text: text || '' };
  const willkommen = await verschluessele(willkommenKlar, [kartenwort]);
  const final = await verschluessele(finalKlar, [...codewoerter(), kartenwort]);
  schreibeFinal(willkommen, final);

  // Probe-Entschlüsselung mit der frisch geschriebenen Datei
  const modul = await import(pathToFileURL(join(wurzel, 'final.js')).href + '?t=' + Date.now());
  const w = await entschluessele(modul.WILLKOMMEN, [kartenwort]);
  const f = await entschluessele(modul.FINAL, [...codewoerter(), kartenwort]);
  if (JSON.stringify(w) !== JSON.stringify(willkommenKlar) || JSON.stringify(f) !== JSON.stringify(finalKlar)) {
    throw new Error('Probe-Entschlüsselung lieferte andere Daten!');
  }
  let falschGeht = true;
  try {
    await entschluessele(modul.FINAL, [...codewoerter(), kartenwort + 'X']);
  } catch {
    falschGeht = false;
  }
  if (falschGeht) throw new Error('Ein falsches Kartenwort hat entschlüsselt – das darf nicht sein!');
  console.log('✓ final.js geschrieben, Probe-Entschlüsselung von WILLKOMMEN und FINAL erfolgreich.');
}

// ---------- Ablauf mit Flags (nur Tests/Entwicklung) ----------

async function mitFlagsAusfuehren() {
  for (const pflicht of ['name', 'adresse', 'stelle', 'lat', 'lon', 'kartenwort']) {
    if (!flags[pflicht]) throw new Error(`--${pflicht} fehlt`);
  }
  const gruende = pruefeKartenwort(flags.kartenwort);
  if (gruende.length) warnung(gruende);
  await erzeuge({
    name: flags.name,
    gruss: flags.gruss,
    adresse: flags.adresse,
    stelle: flags.stelle,
    lat: zahl(flags.lat, 'lat'),
    lon: zahl(flags.lon, 'lon'),
    text: flags.text,
    kartenwort: flags.kartenwort,
  });
}

// ---------- Interaktiver Ablauf ----------

async function interaktiv() {
  let stumm = false;
  const ausgabe = new Writable({
    write(chunk, _enc, cb) {
      if (!stumm) process.stdout.write(chunk);
      cb();
    },
  });
  const rl = createInterface({ input: process.stdin, output: ausgabe, terminal: true });
  const frage = async (text, standard = '') => {
    const a = (await rl.question(text + (standard ? ` [${standard}]` : '') + ': ')).trim();
    return a || standard;
  };
  const jaNein = async (text, standard = 'j') => {
    const a = (await frage(text + ' (j/n)', standard)).toLowerCase();
    return a.startsWith('j') || a.startsWith('y');
  };
  const verdeckt = async (text) => {
    process.stdout.write(text + ' (bleibt unsichtbar): ');
    stumm = true;
    const a = await rl.question('');
    stumm = false;
    process.stdout.write('\n');
    return a.trim();
  };
  const pflicht = async (text) => {
    for (;;) {
      const a = await frage(text);
      if (a) return a;
      console.log('  Bitte etwas eingeben.');
    }
  };

  console.log('\n🧵 Fadenflug – Versteck verschlüsseln\n');
  console.log('Codewörter aus config.js: ' + codewoerter().join(', '));
  console.log('Alle Eingaben bleiben auf diesem Rechner. Ins Repo kommt nur das verschlüsselte final.js.\n');

  const name = await pflicht('Vorname der beschenkten Person');
  const gruss = await frage('Persönlicher Gruß (optional, Enter für keinen)');
  const adresse = await pflicht('Adresse des Verstecks (Straße Nr, PLZ Ort)');
  const stelle = await pflicht('Genaue Stelle im Haus');
  const text = await frage('Zusätzlicher Text im Finale (optional)');

  let lat;
  let lon;
  if (await jaNein('Koordinaten einmalig über OpenStreetMap (Nominatim) ermitteln?')) {
    try {
      const t = await nominatim(adresse);
      if (!t) console.log('  Nichts gefunden.');
      else {
        console.log(`  Gefunden: ${t.ort}\n  lat ${t.lat}, lon ${t.lon}`);
        console.log(`  Kontrolle: https://www.openstreetmap.org/?mlat=${t.lat}&mlon=${t.lon}#map=18/${t.lat}/${t.lon}`);
        if (await jaNein('  Stimmt der Ort?')) ({ lat, lon } = t);
      }
    } catch (e) {
      console.log('  Abfrage fehlgeschlagen: ' + e.message);
    }
  }
  while (lat === undefined) {
    try {
      lat = zahl(await pflicht('Breitengrad (lat, z. B. 51.1657)'), 'lat');
      lon = zahl(await pflicht('Längengrad (lon, z. B. 10.4515)'), 'lon');
    } catch (e) {
      console.log('  ' + e.message);
      lat = undefined;
    }
  }

  if (await jaNein('\nSoll ich ein Kartenwort aus drei zufälligen Wörtern vorschlagen?')) {
    const liste = ladeWortliste();
    for (;;) {
      const v = vorschlag(liste);
      console.log(`\n  Vorschlag:  ${v.woerter.map((w) => w.toUpperCase()).join('  ')}`);
      console.log(`  (${v.woerter.length} Wörter aus ${liste.length}, rund ${v.bit.toFixed(1)} Bit)`);
      if (!(await jaNein('  Einen anderen Vorschlag?', 'n'))) break;
    }
    console.log('\n  Tippe das gewählte Kartenwort gleich selbst ein (mit oder ohne Leerzeichen).');
  }

  let kartenwort;
  for (;;) {
    kartenwort = await verdeckt('Kartenwort');
    if (!kartenwort) continue;
    const zweites = await verdeckt('Kartenwort wiederholen');
    if (normalisiere(kartenwort) !== normalisiere(zweites)) {
      console.log('  Die beiden Eingaben stimmen nicht überein. Nochmal.');
      continue;
    }
    const gruende = pruefeKartenwort(kartenwort);
    if (gruende.length) {
      warnung(gruende);
      if (!(await jaNein('Trotzdem mit diesem Kartenwort weitermachen?', 'n'))) continue;
    }
    break;
  }
  rl.close();

  await erzeuge({ name, gruss, adresse, stelle, lat, lon, text, kartenwort });
  console.log('\n✍️  Schreib das Kartenwort jetzt gut leserlich auf die Einladungskarte!');
  console.log('   Danach final.js committen und pushen.\n');
}

try {
  if (mitFlags) await mitFlagsAusfuehren();
  else await interaktiv();
} catch (e) {
  console.error('\nFehler: ' + e.message);
  process.exit(1);
}
