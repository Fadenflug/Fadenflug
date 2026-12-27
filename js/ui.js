// Kleine UI-Helfer: Elemente bauen, Texte füllen, Tipps, Fundstücke, Overlays.
import { CONFIG } from '../config.js';
import { spiel, speichern } from './zustand.js';

const TEXT = CONFIG.allgemein;

export const warte = (ms) => new Promise((r) => setTimeout(r, ms));
export const ruhig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

let personName = '';
export const setzeName = (n) => (personName = n || '');
export const holeName = () => personName;

/** Ersetzt {name} und weitere {schluessel} – das Ergebnis ist HTML-sicher. */
export function t(text, werte = {}) {
  const alle = { name: personName || 'du', ...werte };
  return esc(text).replace(/\{(\w+)\}/g, (m, k) => (k in alle ? esc(alle[k]) : m));
}

/** Baut ein Element aus HTML. */
export function h(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  return tpl.content.firstElementChild;
}

export const $ = (sel, wurzel = document) => wurzel.querySelector(sel);

/** Gestaffelte Tipps: „Tipp anzeigen“, danach „Noch ein Tipp“. Stand wird gespeichert. */
export function tipps(aufgabe, liste) {
  const el = h(`<div class="tipps">
    <div class="tipps-liste"></div>
    <button type="button" class="knopf leise klein tipp-knopf"></button>
    <p class="tipps-ende" hidden>${esc(TEXT.keineTippsMehr)}</p>
  </div>`);
  const ausgabe = $('.tipps-liste', el);
  const knopf = $('.tipp-knopf', el);
  const ende = $('.tipps-ende', el);
  const zeige = (anim) => {
    const n = spiel.tipps[aufgabe] || 0;
    ausgabe.innerHTML = liste
      .slice(0, n)
      .map((tx, i) => `<p class="tipp ${anim && i === n - 1 ? 'neu' : ''}"><span class="tipp-nr">Tipp ${i + 1}</span>${t(tx)}</p>`)
      .join('');
    const alle = n >= liste.length;
    knopf.hidden = alle;
    ende.hidden = !alle;
    if (!alle) knopf.textContent = n === 0 ? TEXT.tipp : TEXT.nochEinTipp;
  };
  knopf.addEventListener('click', () => {
    spiel.tipps[aufgabe] = Math.min(liste.length, (spiel.tipps[aufgabe] || 0) + 1);
    speichern();
    zeige(true);
  });
  zeige(false);
  return el;
}

/** „Faden gefunden: CODEWORT“ als gewebtes Etikett mit Weiter-Knopf. */
export function fadenGefunden(wort, weiter) {
  const el = h(`<section class="fund" aria-live="polite">
    <p class="fund-titel">${esc(TEXT.fadenGefunden)}</p>
    <div class="etikett" aria-label="${esc(wort)}">${[...wort].map((b, i) => `<span style="--i:${i}">${esc(b)}</span>`).join('')}</div>
    <button type="button" class="knopf weiter-knopf">${esc(TEXT.weiter)}</button>
  </section>`);
  $('.weiter-knopf', el).addEventListener('click', weiter, { once: true });
  return el;
}

/** Ein Overlay (für Menü, Bildansicht …). Gibt eine Schließen-Funktion zurück. */
export function ebene(inhalt, { onClose } = {}) {
  const wurzel = $('#ebene');
  wurzel.innerHTML = '';
  wurzel.append(inhalt);
  wurzel.hidden = false;
  requestAnimationFrame(() => wurzel.classList.add('offen'));
  const schliessen = () => {
    wurzel.classList.remove('offen');
    wurzel.hidden = true;
    wurzel.innerHTML = '';
    wurzel.removeEventListener('click', hintergrund);
    onClose?.();
  };
  const hintergrund = (e) => {
    if (e.target === wurzel) schliessen();
  };
  wurzel.addEventListener('click', hintergrund);
  return schliessen;
}

/** Kreuzstich-Konfetti. */
export function konfetti(dauer = 4200) {
  if (ruhig()) return;
  const c = document.createElement('canvas');
  c.className = 'konfetti';
  document.body.append(c);
  const ctx = c.getContext('2d');
  const dpr = Math.min(2, devicePixelRatio || 1);
  const groesse = () => {
    c.width = innerWidth * dpr;
    c.height = innerHeight * dpr;
  };
  groesse();
  const farben = [CONFIG.farben.rot, CONFIG.farben.gold, CONFIG.farben.gruen, '#e8c76f'];
  const teile = Array.from({ length: 90 }, () => ({
    x: Math.random() * innerWidth,
    y: -20 - Math.random() * innerHeight * 0.6,
    v: 70 + Math.random() * 120,
    w: (Math.random() - 0.5) * 4,
    r: Math.random() * Math.PI,
    s: 5 + Math.random() * 6,
    f: farben[(Math.random() * farben.length) | 0],
    p: Math.random() * 6,
  }));
  const start = performance.now();
  let letzt = start;
  const schritt = (jetzt) => {
    const dt = Math.min(0.05, (jetzt - letzt) / 1000);
    letzt = jetzt;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    const rest = 1 - Math.max(0, (jetzt - start - dauer + 900) / 900);
    ctx.globalAlpha = Math.max(0, rest);
    ctx.lineCap = 'round';
    for (const k of teile) {
      k.y += k.v * dt;
      k.r += k.w * dt;
      k.x += Math.sin(jetzt / 500 + k.p) * 20 * dt;
      ctx.save();
      ctx.translate(k.x, k.y);
      ctx.rotate(k.r);
      ctx.strokeStyle = k.f;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-k.s, -k.s);
      ctx.lineTo(k.s, k.s);
      ctx.moveTo(k.s, -k.s);
      ctx.lineTo(-k.s, k.s);
      ctx.stroke();
      ctx.restore();
    }
    if (jetzt - start < dauer) requestAnimationFrame(schritt);
    else c.remove();
  };
  requestAnimationFrame(schritt);
}

/** Wartet, bis die Schriften da sind (für Canvas-Texte). */
export async function schriftenBereit() {
  try {
    await Promise.all([
      document.fonts.load('600 40px Fraunces'),
      document.fonts.load('italic 400 40px Fraunces'),
      document.fonts.load('italic 600 40px Fraunces'),
      document.fonts.load('400 20px "DM Sans"'),
      document.fonts.load('500 20px "DM Sans"'),
      document.fonts.load('400 40px "Great Vibes"'),
    ]);
  } catch {
    /* dann eben Ersatzschrift */
  }
}
