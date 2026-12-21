#!/usr/bin/env node
// Erzeugt final.js. Die Datei enthält bis zu zwei unabhängig verschlüsselte Einträge:
//   „echt“ – das richtige Versteck, nur mit den echten Kartenwörtern lesbar
//   „test“ – Platzhalter, lesbar mit TESTWORT PLATZHALTER (für Tests und Probeläufe)
// Die App probiert beim Öffnen alle Einträge der Reihe nach.
//
//   node tools/verschluesseln.mjs                    → interaktiv: ersetzt den echten Eintrag (empfohlen)
//   node tools/verschluesseln.mjs --name … (Flags)   → nur Tests: ersetzt den Testeintrag
//   node tools/verschluesseln.mjs --test-entfernen   → Testeintrag entfernen (z. B. vor der Übergabe)
//
// Die echten Daten werden interaktiv abgefragt, damit sie weder in der
// Shell-History noch in sichtbaren Befehlen landen.

import { randomInt } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import { CONFIG } from '../config.js';
import { entschluessele, entschluesseleEines, normalisiere, verschluessele, ITERATIONEN } from '../lib/schatz.js';

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const ZIEL_BIT = 38;

// Inhalt des Testeintrags – öffentlich, steht auch in README und Tests
const TEST = {
  name: 'Testperson',
  gruss: '',
  adresse: 'Platzhalterweg 1, 00000 Musterstadt',
  stelle: 'Hinter dem Platzhalter',
  lat: 51.1657,
  lon: 10.4515,
  text: '',
  kartenwort: 'TESTWORT PLATZHALTER',
};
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
    art: { type: 'string' }, // nur mit Flags: test (Standard) oder echt
    datei: { type: 'string' }, // Zieldatei (Standard: final.js)
    'test-entfernen': { type: 'boolean' },
    hilfe: { type: 'boolean', short: 'h' },
  },
});

if (flags.hilfe) {
  console.log(`Interaktiv (echter Eintrag):  node tools/verschluesseln.mjs
Nur für Tests (Testeintrag):  --name --gruss --adresse --stelle --lat --lon --kartenwort --text [--art test|echt]
Testeintrag entfernen:        --test-entfernen
Andere Zieldatei:             --datei <pfad>`);
  process.exit(0);
}

const DATEN_FLAGS = ['name', 'gruss', 'adresse', 'stelle', 'lat', 'lon', 'kartenwort', 'text', 'art'];
const mitFlags = DATEN_FLAGS.some((k) => flags[k] !== undefined);
const zielDatei = resolve(flags.datei || join(wurzel, 'final.js'));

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

async function ladeModul() {
  return import(pathToFileURL(zielDatei).href + '?t=' + Date.now() + Math.random());
}

/** Vorhandene Einträge lesen (auch das alte Format mit nur einem Eintrag = Platzhalter). */
async function ladeEintraege() {
  if (!existsSync(zielDatei)) return [];
  const m = await ladeModul();
  if (Array.isArray(m.EINTRAEGE)) return m.EINTRAEGE;
  if (m.WILLKOMMEN && m.FINAL && !Array.isArray(m.WILLKOMMEN)) return [{ art: 'test', willkommen: m.WILLKOMMEN, final: m.FINAL }];
  return [];
}

function schreibeFinal(eintraege) {
  const sortiert = [...eintraege].sort((a, b) => (a.art === 'echt' ? -1 : b.art === 'echt' ? 1 : 0));
  const inhalt = `// Automatisch erzeugt von tools/verschluesseln.mjs – nicht von Hand ändern.
// Jeder Eintrag ist für sich verschlüsselt (eigenes Salt, eigener IV):
//   willkommen: Schlüssel nur aus dem Kartenwort
//   final:      Schlüssel aus den Codewörtern (config.js) plus Kartenwort
// „echt“ ist das richtige Versteck, „test“ der Platzhalter (TESTWORT PLATZHALTER).
// Die App probiert die Einträge der Reihe nach.
export const EINTRAEGE = ${JSON.stringify(sortiert, null, 2)};

export const WILLKOMMEN = EINTRAEGE.map((e) => e.willkommen);
export const FINAL = EINTRAEGE.map((e) => e.final);
`;
  writeFileSync(zielDatei, inhalt);
}

async function verschluesseleEintrag(art, { name, gruss, adresse, stelle, lat, lon, text, kartenwort }) {
  return {
    art,
    willkommen: await verschluessele({ name, gruss: gruss || '' }, [kartenwort]),
    final: await verschluessele({ adresse, stelle, lat, lon, text: text || '' }, [...codewoerter(), kartenwort]),
  };
}

/** Prüft, ob ein Kartenwort über die App-Logik (alle Einträge probieren) die erwarteten Daten liefert. */
async function probe(modul, daten) {
  const w = await entschluesseleEines(modul.WILLKOMMEN, [daten.kartenwort]);
  const f = await entschluesseleEines(modul.FINAL, [...codewoerter(), daten.kartenwort]);
  return (
    w.name === daten.name &&
    (w.gruss || '') === (daten.gruss || '') &&
    f.adresse === daten.adresse &&
    f.stelle === daten.stelle &&
    f.lat === daten.lat &&
    f.lon === daten.lon &&
    (f.text || '') === (daten.text || '')
  );
}

async function testeintragPasst(eintraege) {
  const test = eintraege.find((e) => e.art === 'test');
  if (!test) return false;
  try {
    await entschluessele(test.final, [...codewoerter(), TEST.kartenwort]);
    return true;
  } catch {
    return false;
  }
}

/**
 * Ersetzt den Eintrag der Art „art“ und lässt den anderen stehen.
 * Beim echten Eintrag wird ein fehlender oder veralteter Testeintrag
 * (z. B. nach geänderten Codewörtern) automatisch neu erzeugt.
 */
async function speichereEintrag(art, daten) {
  console.log(`\nVerschlüssele (PBKDF2, ${ITERATIONEN.toLocaleString('de-DE')} Iterationen) …`);
  let eintraege = (await ladeEintraege()).filter((e) => e.art !== art);
  eintraege.push(await verschluesseleEintrag(art, daten));
  if (art === 'echt' && !(await testeintragPasst(eintraege))) {
    eintraege = eintraege.filter((e) => e.art !== 'test');
    eintraege.push(await verschluesseleEintrag('test', TEST));
    console.log('  Testeintrag (TESTWORT PLATZHALTER) neu erzeugt, passend zu den aktuellen Codewörtern.');
  }
  schreibeFinal(eintraege);

  // Probe-Entschlüsselung mit der frisch geschriebenen Datei, genau wie in der App
  const modul = await ladeModul();
  if (!(await probe(modul, daten))) throw new Error('Probe-Entschlüsselung lieferte andere Daten!');
  let falschGeht = true;
  try {
    await entschluesseleEines(modul.FINAL, [...codewoerter(), daten.kartenwort + 'X']);
  } catch {
    falschGeht = false;
  }
  if (falschGeht) throw new Error('Ein falsches Kartenwort hat entschlüsselt – das darf nicht sein!');
  const arten = modul.EINTRAEGE.map((e) => e.art).join(' + ');
  console.log(`✓ ${basename(zielDatei)} geschrieben (Einträge: ${arten}), Probe-Entschlüsselung erfolgreich.`);
  if (modul.EINTRAEGE.some((e) => e.art === 'test') && !(await testeintragPasst(modul.EINTRAEGE))) {
    console.log('⚠️  Der Testeintrag passt nicht mehr zu den Codewörtern. Neu erzeugen mit den Test-Flags (siehe README).');
  }
}

async function testEntfernen() {
  const eintraege = await ladeEintraege();
  if (!eintraege.some((e) => e.art === 'echt')) throw new Error('Kein echter Eintrag vorhanden – der Testeintrag bleibt.');
  schreibeFinal(eintraege.filter((e) => e.art !== 'test'));
  console.log('✓ Testeintrag entfernt. TESTWORT PLATZHALTER öffnet jetzt nichts mehr.');
  console.log('  Hinweis: Die automatischen Tests brauchen den Testeintrag. Wieder hinzufügen mit den Test-Flags.');
}

// ---------- Ablauf mit Flags (nur Tests/Entwicklung) ----------

async function mitFlagsAusfuehren() {
  for (const pflicht of ['name', 'adresse', 'stelle', 'lat', 'lon', 'kartenwort']) {
    if (!flags[pflicht]) throw new Error(`--${pflicht} fehlt`);
  }
  const art = flags.art || 'test';
  if (!['test', 'echt'].includes(art)) throw new Error('--art muss test oder echt sein');
  if (art === 'echt') console.log('Hinweis: --art echt mit Flags nur für Tests mit Platzhalterdaten verwenden.');
  const gruende = pruefeKartenwort(flags.kartenwort);
  if (gruende.length && art === 'echt') warnung(gruende);
  await speichereEintrag(art, {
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

  console.log('\n🧵 Fadenflug – Versteck verschlüsseln (echter Eintrag)\n');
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
    if (normalisiere(kartenwort) === normalisiere(TEST.kartenwort)) {
      console.log('  Das ist das öffentliche Testwort – bitte echte, geheime Wörter wählen.');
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

  await speichereEintrag('echt', { name, gruss, adresse, stelle, lat, lon, text, kartenwort });
  console.log('  Der Testeintrag (TESTWORT PLATZHALTER) bleibt für Tests erhalten.');
  console.log('\n✍️  Schreib das Kartenwort jetzt gut leserlich auf die Einladungskarte!');
  console.log('   Danach final.js committen und pushen.\n');
}

try {
  if (flags['test-entfernen']) await testEntfernen();
  else if (mitFlags) await mitFlagsAusfuehren();
  else await interaktiv();
} catch (e) {
  console.error('\nFehler: ' + e.message);
  process.exit(1);
}
