// Kopfbereich: Stickrahmen mit wachsendem Kreuzstich-Motiv, roter Faden als
// Fortschrittslinie und das versteckte Menü (7× schnell auf den Stickrahmen).
import { CONFIG } from '../config.js';
import { esc, ebene, h, $ } from './ui.js';
import { allesLoeschen, istDebug, schreib, spiel } from './zustand.js';

// Schneeflocke im Kreuzstich (Norweger-Stil): r = rot, g = gold, . = leer
const MOTIV = [
  'r...g...r',
  '.r..r..r.',
  '..r.r.r..',
  '...rrr...',
  'grrrgrrrg',
  '...rrr...',
  '..r.r.r..',
  '.r..r..r.',
  'r...g...r',
];
const STICHE = [];
MOTIV.forEach((zeile, y) => [...zeile].forEach((z, x) => z !== '.' && STICHE.push({ x, y, f: z })));

const ZELLE = 3.5;
const OX = 32 - (9 * ZELLE) / 2;
const OY = 34 - (MOTIV.length * ZELLE) / 2;

function rahmenSVG(anzahl, neuAb) {
  const kreuz = (s, cls, farbe, i) => {
    const x = OX + s.x * ZELLE;
    const y = OY + s.y * ZELLE;
    const a = 0.55;
    const b = ZELLE - 0.55;
    return `<path class="${cls}" style="--n:${i}" d="M${x + a} ${y + a}L${x + b} ${y + b}M${x + b} ${y + a}L${x + a} ${y + b}" stroke="${farbe}" pathLength="2"/>`;
  };
  const vorlage = STICHE.map((s) => kreuz(s, 'vorlage', '#8fa3b8', 0)).join('');
  const gestickt = STICHE.slice(0, anzahl)
    .map((s, i) => kreuz(s, i >= neuAb ? 'stich neu' : 'stich', s.f === 'g' ? CONFIG.farben.gold : CONFIG.farben.rot, i - neuAb))
    .join('');
  return `<svg viewBox="0 0 64 64" aria-hidden="true">
    <defs>
      <pattern id="rahmen-stoff" width="2" height="2" patternUnits="userSpaceOnUse">
        <rect width="2" height="2" fill="#f8f2e6"/><rect width="2" height=".5" fill="#e9dfcc"/><rect width=".5" height="2" fill="#ece3d2"/>
      </pattern>
    </defs>
    <rect x="27.5" y="1.5" width="9" height="7" rx="1.6" fill="#b08d5f" stroke="#8c6a40" stroke-width=".8"/>
    <rect x="25" y="3.4" width="14" height="2.6" rx="1.3" fill="#9c7a4c"/>
    <circle cx="25" cy="4.7" r="1.7" fill="#7e5f38"/>
    <circle cx="32" cy="34" r="26.4" fill="url(#rahmen-stoff)"/>
    <g fill="none" stroke-width=".55" stroke-linecap="round" opacity=".65">${vorlage}</g>
    <g fill="none" stroke-width="1.15" stroke-linecap="round">${gestickt}</g>
    <circle cx="32" cy="34" r="27.6" fill="none" stroke="#c8a57a" stroke-width="4.6"/>
    <circle cx="32" cy="34" r="29.6" fill="none" stroke="#a9875b" stroke-width=".9"/>
    <circle cx="32" cy="34" r="25.5" fill="none" stroke="#a9875b" stroke-width=".7"/>
    <path d="M10 24 A 23 23 0 0 1 24 10" fill="none" stroke="#e3c9a2" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>
  </svg>`;
}

let gezeigt = -1;

/** Fortschritt 0…1 (gelöste Aufgaben / 3). */
export function aktualisiereKopf() {
  const aufgaben = Object.keys(CONFIG.codewoerter);
  const geloest = aufgaben.filter((k) => spiel.geloest[k]).length;
  const anteil = geloest / aufgaben.length;
  const anzahl = Math.round(anteil * STICHE.length);
  const neuAb = gezeigt < 0 ? anzahl : Math.min(gezeigt, anzahl);
  $('#stickrahmen').innerHTML = rahmenSVG(anzahl, neuAb);
  gezeigt = anzahl;
  const startbonus = spiel.stufe === 'siegel' ? 0 : 4;
  const faden = Math.min(100, startbonus + anteil * 92 + (spiel.stufe === 'finale' ? 4 : 0));
  $('#faden .faden-rot').style.strokeDasharray = `${faden} 100`;
  $('#stickrahmen').setAttribute('aria-label', `Stickrahmen: ${geloest} von ${aufgaben.length} Fäden gefunden`);
}

/** Kleiner Statustext rechts im Kopf (z. B. Ladefortschritt des Drachenauges). */
export function kopfStatus(text) {
  const el = $('#kopf-fortschritt');
  if (el) el.textContent = text || '';
}

// ---------- Verstecktes Menü ----------

const TIPPS_NOETIG = 7;
const MAX_ABSTAND = 450; // ms zwischen zwei Tipps
const MAX_DAUER = 3000; // ms für alle sieben

function oeffneMenue() {
  const M = CONFIG.menue;
  const el = h(`<div class="karte menue" role="dialog" aria-modal="true" aria-label="${esc(M.titel)}">
    <h2>${esc(M.titel)}</h2>
    <button type="button" class="knopf leise" data-aktion="debug">${esc(istDebug() ? M.debugAus : M.debugAn)}</button>
    <button type="button" class="knopf leise warnung" data-aktion="reset">${esc(M.reset)}</button>
    <button type="button" class="knopf" data-aktion="zu">${esc(M.schliessen)}</button>
  </div>`);
  const zu = ebene(el);
  let sicher = false;
  el.addEventListener('click', (e) => {
    const a = e.target.closest('[data-aktion]')?.dataset.aktion;
    if (a === 'zu') zu();
    if (a === 'debug') {
      schreib('debug', !istDebug());
      location.reload();
    }
    if (a === 'reset') {
      if (!sicher) {
        sicher = true;
        e.target.textContent = M.resetSicher;
        e.target.classList.add('scharf');
        return;
      }
      allesLoeschen();
      location.replace(location.pathname);
    }
  });
}

export function initKopf() {
  const rahmen = $('#stickrahmen');
  let zeiten = [];
  rahmen.addEventListener('pointerup', () => {
    const jetzt = performance.now();
    if (zeiten.length && jetzt - zeiten[zeiten.length - 1] > MAX_ABSTAND) zeiten = [];
    zeiten.push(jetzt);
    if (zeiten.length >= TIPPS_NOETIG) {
      const ok = jetzt - zeiten[zeiten.length - TIPPS_NOETIG] <= MAX_DAUER;
      zeiten = [];
      if (ok) oeffneMenue();
    }
  });
  // Tastatur: Enter/Leertaste zählen ebenfalls (Barrierefreiheit, Desktop-Tests)
  rahmen.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      rahmen.dispatchEvent(new PointerEvent('pointerup'));
    }
  });
  if (istDebug()) document.body.classList.add('debug');
  aktualisiereKopf();
}
