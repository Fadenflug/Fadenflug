// Bilderkennung: CLIP Zero-Shot über transformers.js – mit Absturzschutz und Mock.
// Fotos werden nur lokal verkleinert und ausgewertet, nie hochgeladen.
import { CONFIG } from '../config.js';
import { loesche, lies, MOCK, schreib } from './zustand.js';
import { kopfStatus } from './kopf.js';

const T = CONFIG.foto;
const TRANSFORMERS = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';
const MODELL = 'Xenova/clip-vit-base-patch32';
const ERWARTETE_BYTES = 154e6;
const MARKE = 'absturz';

// Hat die App beim letzten Laden oder Erkennen nicht mehr aufgeräumt, ist sie
// vermutlich wegen Speichermangels beendet worden → nicht automatisch laden.
const markeBeimStart = lies(MARKE);

const stand = { status: markeBeimStart ? 'streik' : 'aus', prozent: 0 };
const zuhoerer = new Set();
let ladeVersprechen = null;
let klassifizierer = null;
let ladeAktiv = false;

function melde(neu) {
  Object.assign(stand, neu);
  for (const f of zuhoerer) f({ ...stand });
  if (stand.status === 'laedt') kopfStatus(T.laden.replace('{p}', stand.prozent).replace(/ …/, ''));
  else kopfStatus('');
}

export const holeStand = () => ({ ...stand });
export function abonniere(f) {
  zuhoerer.add(f);
  f({ ...stand });
  return () => zuhoerer.delete(f);
}

// Wer die App während des Ladens in den Hintergrund schickt, stürzt nicht ab:
// Marke dann entfernen und beim Zurückkehren wieder setzen.
document.addEventListener('visibilitychange', () => {
  if (!ladeAktiv) return;
  if (document.visibilityState === 'hidden') loesche(MARKE);
  else schreib(MARKE, 'laden');
});

async function ladeEcht() {
  const { pipeline, env } = await import(/* @vite-ignore */ TRANSFORMERS);
  env.allowLocalModels = false;
  const dateien = new Map();
  return pipeline('zero-shot-image-classification', MODELL, {
    dtype: 'q8', // onnx/model_quantized.onnx (ca. 154 MB)
    progress_callback: (e) => {
      if (e.status === 'progress' && e.file) {
        dateien.set(e.file, { geladen: e.loaded || 0, gesamt: e.total || 0 });
        let geladen = 0;
        let gesamt = 0;
        for (const d of dateien.values()) {
          geladen += d.geladen;
          gesamt += d.gesamt;
        }
        const p = Math.min(99, Math.floor((geladen / Math.max(gesamt, ERWARTETE_BYTES)) * 100));
        if (p !== stand.prozent) melde({ prozent: p });
      }
    },
  });
}

async function ladeMock() {
  if (MOCK === 'kaputt') {
    await new Promise((r) => setTimeout(r, 300));
    throw new Error('Mock: Modell nicht verfügbar');
  }
  for (let p = 0; p <= 100; p += 25) {
    melde({ prozent: p });
    await new Promise((r) => setTimeout(r, 60));
  }
  return mockKlassifizierer;
}

/** Startet das Laden (einmalig). Bei Absturzverdacht nur über nochmal(). */
export function vorladen({ erzwingen = false } = {}) {
  if (ladeVersprechen) return ladeVersprechen;
  if (stand.status === 'streik' && !erzwingen) return Promise.resolve(null);
  schreib(MARKE, 'laden');
  ladeAktiv = true;
  melde({ status: 'laedt', prozent: 0 });
  ladeVersprechen = (MOCK ? ladeMock() : ladeEcht())
    .then((k) => {
      klassifizierer = k;
      ladeAktiv = false;
      loesche(MARKE);
      melde({ status: 'bereit', prozent: 100 });
      return k;
    })
    .catch((fehler) => {
      ladeAktiv = false;
      loesche(MARKE);
      ladeVersprechen = null;
      console.warn('Bilderkennung nicht verfügbar:', fehler?.message || fehler);
      melde({ status: 'fehler' });
      return null;
    });
  return ladeVersprechen;
}

/** „Nochmal versuchen“ nach Fehler oder Absturz. */
export function nochmal() {
  loesche(MARKE);
  stand.status = 'aus';
  ladeVersprechen = null;
  return vorladen({ erzwingen: true });
}

// ---------- Foto vorbereiten ----------

async function alsBild(datei) {
  try {
    return await createImageBitmap(datei, { imageOrientation: 'from-image' });
  } catch {
    // Ältere Browser: <img> dreht nach EXIF ohnehin selbst
    const url = URL.createObjectURL(datei);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return img;
    } finally {
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  }
}

/** Verkleinert das Foto auf höchstens 448 px (lange Seite) und liefert ein JPEG-Blob. */
export async function verkleinere(datei) {
  const bild = await alsBild(datei);
  const b = bild.width;
  const hh = bild.height;
  const f = Math.min(1, T.bildGroesse / Math.max(b, hh));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(b * f));
  c.height = Math.max(1, Math.round(hh * f));
  const ctx = c.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bild, 0, 0, c.width, c.height);
  bild.close?.();
  const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.9));
  c.width = c.height = 0;
  return blob;
}

// ---------- Erkennen ----------

const summeFuer = (ergebnis, labels) => {
  const menge = new Set(labels);
  return ergebnis.filter((r) => menge.has(r.label)).reduce((s, r) => s + r.score, 0);
};

/**
 * Erkannt, wenn ein Ziel-Label vorn liegt oder die Ziel-Labels zusammen die
 * Schwelle erreichen – UND das gesuchte Motiv klar vor jedem anderen Motiv
 * liegt (sonst gilt z. B. ein beleuchteter Weihnachtsbaum als Schwibbogen).
 */
export function bewerte(ergebnis, motiv) {
  const ziele = new Set(motiv.labels);
  const summe = summeFuer(ergebnis, motiv.labels);
  let staerkstesAnderes = { name: '', summe: 0 };
  for (const m of T.motive) {
    if (m.id === motiv.id) continue;
    const s = summeFuer(ergebnis, m.labels);
    if (s > staerkstesAnderes.summe) staerkstesAnderes = { name: m.name, summe: s };
  }
  const vorn = ziele.has(ergebnis[0].label) || summe >= T.schwelle;
  return {
    erkannt: vorn && summe > staerkstesAnderes.summe,
    summe,
    anderes: staerkstesAnderes,
    top5: ergebnis.slice(0, 5),
  };
}

/**
 * Prüft ein Foto auf ein Motiv. Liefert { erkannt, summe, top5 }.
 * datei: File aus dem Kamera-Input.
 */
export async function erkenne(datei, motiv) {
  const k = await vorladen({ erzwingen: true });
  if (!k) throw new Error('Bilderkennung nicht verfügbar');
  const blob = await verkleinere(datei);
  // Ziel-Labels gegen Ablenker UND gegen die anderen Motive
  const andere = T.motive.filter((m) => m.id !== motiv.id).flatMap((m) => m.labels);
  const labels = [...motiv.labels, ...andere, ...T.ablenker];
  schreib(MARKE, 'erkennen');
  const url = URL.createObjectURL(blob);
  try {
    const ergebnis = await k(MOCK ? datei.name || '' : url, labels, { hypothesis_template: 'a photo of {}.' });
    return bewerte(ergebnis, motiv);
  } finally {
    URL.revokeObjectURL(url);
    loesche(MARKE);
  }
}

// Mock: Der Dateiname entscheidet. „kirche.png“ → Kirche erkannt, sonst ein Ablenker.
async function mockKlassifizierer(name, labels) {
  await new Promise((r) => setTimeout(r, 150));
  const motiv = T.motive.find((m) => name.toLowerCase().includes(m.id));
  const treffer = motiv ? labels.filter((l) => motiv.labels.includes(l)) : [];
  const roh = labels.map((label) => ({ label, score: treffer.includes(label) ? 6 : label === 'a room' ? 3 : 1 }));
  const summe = roh.reduce((s, r) => s + r.score, 0);
  return roh.map((r) => ({ label: r.label, score: r.score / summe })).sort((a, b) => b.score - a.score);
}
