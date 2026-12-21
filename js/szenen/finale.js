// Finale – Der Drachenhort: entschlüsseln, aufribbeln, Schatzkarte, Extras.
import { CONFIG } from '../../config.js';
import { FINAL } from '../../final.js';
import { entschluesseleEines } from '../../lib/schatz.js';
import { drache } from '../drache.js';
import { hintergrundbild, teilen, urkunde } from '../extras.js';
import { esc, h, holeName, konfetti, ruhig, warte, $ } from '../ui.js';
import { lies, schreib, spiel, speichern } from '../zustand.js';
import { wachssiegel } from './siegel.js';

const T = CONFIG.finale;
const CODEWOERTER = Object.values(CONFIG.codewoerter);
const REIHE = 18; // px pro Maschenreihe

export function zeige(szene, app) {
  let aufraeumen = [];
  const intro = h(`<section class="karte hort-intro">
    ${drache({ id: 'fi', klasse: 'begruessung-drache schwebt fluegelschlag', breite: 170, hoehe: 170 })}
    <p class="ueberzeile">${esc(T.titel)}</p>
    <h1>${esc(T.intro)}</h1>
    <p>${esc(T.text)}</p>
    <div class="faeden-liste">${CODEWOERTER.map((w) => `<span>${esc(w)}</span>`).join('')}</div>
    <div id="hort-aktion">
      <button type="button" class="knopf breit" id="hort-knopf">${esc(T.knopf)}</button>
      <p class="meldung" id="hort-meldung" role="status"></p>
    </div>
  </section>`);
  szene.append(intro);
  const aktion = $('#hort-aktion', intro);

  async function oeffne(kartenwort) {
    const meldung = $('#hort-meldung', intro);
    if (meldung) {
      meldung.className = 'meldung leise';
      meldung.innerHTML = `<span class="lade-faden"></span> ${esc(T.oeffnen)}`;
    }
    $('#hort-knopf', intro)?.setAttribute('disabled', '');
    await warte(60);
    try {
      return await entschluesseleEines(FINAL, [...CODEWOERTER, kartenwort]);
    } catch {
      return null;
    }
  }

  /** Fallback: Kartenwort fehlt (Speicher geleert) oder passt nicht mehr. */
  function frageKarte(falsch) {
    aktion.innerHTML = `<div class="brief" style="padding-top:12px">
      ${wachssiegel('fs')}
      <h2>${esc(T.karteFrage)}</h2>
      <p>${esc(T.karteText)}</p>
      <form id="karte-form" novalidate>
        <input class="eingabe" id="kartenwort-finale" type="text" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" enterkeyhint="go" placeholder="${esc(CONFIG.siegel.platzhalter)}" aria-label="${esc(CONFIG.siegel.platzhalter)}">
        <p class="notiz">${esc(CONFIG.siegel.notiz)}</p>
        <button class="knopf breit" type="submit">${esc(CONFIG.siegel.knopf)}</button>
        <p class="meldung" id="hort-meldung" role="status">${falsch ? esc(T.karteFalsch) : ''}</p>
      </form>
    </div>`;
    const form = $('#karte-form', aktion);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const feld = $('#kartenwort-finale', form);
      const wort = feld.value.trim();
      if (!wort) return feld.focus();
      const knopf = $('button', form);
      knopf.disabled = true;
      const inhalt = await oeffne(wort);
      if (!inhalt) {
        knopf.disabled = false;
        const m = $('#hort-meldung', form);
        m.className = 'meldung';
        m.textContent = T.karteFalsch;
        $('.siegel-wachs', aktion).classList.remove('wackelt');
        void aktion.offsetWidth;
        $('.siegel-wachs', aktion).classList.add('wackelt');
        return;
      }
      schreib('kartenwort', wort);
      $('.siegel-wachs', aktion).classList.add('bricht');
      await warte(ruhig() ? 0 : 800);
      zeigeHort(inhalt);
    });
  }

  async function start() {
    const wort = lies('kartenwort');
    if (!wort) return frageKarte(false);
    const inhalt = await oeffne(wort);
    if (!inhalt) return frageKarte(true);
    zeigeHort(inhalt);
  }

  function zeigeHort(inhalt) {
    aktion.remove();
    spiel.finale = spiel.finale || {};
    speichern();
    app.aktualisiereKopf();
    const huelle = h(`<div>
      <div class="strickstueck-huelle">
        <section class="karte geheimnis" id="geheimnis">
          <p class="ueberzeile">${esc(T.versteckTitel)}</p>
          <p class="adresse">${esc(inhalt.adresse)}</p>
          <p class="ueberzeile" style="color:var(--gruen)">${esc(T.stelleTitel)}</p>
          <p class="stelle">${esc(inhalt.stelle)}</p>
          ${inhalt.text ? `<p class="zusatz">${esc(inhalt.text)}</p>` : ''}
        </section>
      </div>
      <div id="hort-rest"></div>
    </div>`);
    szene.append(huelle);
    if (spiel.finale.aufgeribbelt) {
      zeigeSchatzkarte(inhalt, true);
    } else {
      strick($('.strickstueck-huelle', huelle), () => {
        spiel.finale.aufgeribbelt = true;
        speichern();
        zeigeSchatzkarte(inhalt, false);
      });
      requestAnimationFrame(() => huelle.scrollIntoView({ behavior: ruhig() ? 'auto' : 'smooth', block: 'start' }));
    }
  }

  function strick(huelle, fertig) {
    const geheimnis = $('#geheimnis', huelle);
    const anzahl = Math.ceil((geheimnis.offsetHeight + 8) / REIHE);
    const el = h(`<div class="strick" aria-label="${esc(T.ribbeln)}">
      <div class="maschen">${'<div class="masche-reihe"></div>'.repeat(anzahl)}</div>
      <svg class="ribbel-faden" viewBox="0 0 60 70" aria-hidden="true"><path d="M30 0 C18 14 42 24 30 38 S 22 58 30 66"/></svg>
      <button type="button" class="ribbel-anfasser" aria-label="${esc(T.ribbeln)}"></button>
    </div>`);
    huelle.append(el);
    const hinweis = h(`<p class="ribbel-hinweis">${esc(T.ribbeln)}</p>`);
    huelle.after(hinweis);
    geheimnis.setAttribute('aria-hidden', 'true');
    const pfad = $('.ribbel-faden path', el);
    let weg = 0;

    const ribble = (n) => {
      const reihen = [...el.querySelectorAll('.masche-reihe:not(.weg)')];
      for (let i = 0; i < n && reihen.length; i++) reihen.pop().classList.add('weg');
      weg += n;
      const l = 66 + Math.min(70, weg * 2.2);
      pfad.setAttribute('d', `M30 0 C18 14 42 24 30 38 S 22 ${l - 8} 30 ${l}`);
      $('.ribbel-faden', el).setAttribute('viewBox', `0 0 60 ${l + 4}`);
      $('.ribbel-faden', el).style.height = `${l + 4}px`;
      if (!el.querySelector('.masche-reihe:not(.weg)')) {
        geheimnis.removeAttribute('aria-hidden');
        hinweis.remove();
        setTimeout(() => {
          el.remove();
          fertig();
        }, ruhig() ? 0 : 450);
        return true;
      }
      return false;
    };

    let startY = null;
    let erledigt = 0;
    let bewegt = false;
    el.addEventListener('pointerdown', (e) => {
      startY = e.clientY;
      erledigt = 0;
      bewegt = false;
      el.setPointerCapture?.(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (startY === null) return;
      const n = Math.floor((e.clientY - startY) / 14);
      if (n > erledigt) {
        bewegt = true;
        if (ribble(n - erledigt)) startY = null;
        erledigt = n;
      }
    });
    const los = () => {
      if (startY !== null && !bewegt) ribble(2);
      startY = null;
    };
    el.addEventListener('pointerup', los);
    el.addEventListener('pointercancel', () => (startY = null));
    $('.ribbel-anfasser', el).addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        ribble(3);
      }
    });
  }

  async function zeigeSchatzkarte(inhalt, sofort) {
    const rest = $('#hort-rest', szene);
    $('.strickstueck-huelle', szene)?.classList.add('offen');
    const appleMaps = `https://maps.apple.com/?ll=${inhalt.lat},${inhalt.lon}&q=${encodeURIComponent(inhalt.adresse)}`;
    rest.innerHTML = `<section class="karte">
        <div class="karte-leaflet" id="karte-leaflet" role="region" aria-label="Karte"></div>
        <div class="knopfreihe" style="margin-top:4px"><a class="knopf gruen" href="${esc(appleMaps)}" target="_blank" rel="noopener">${esc(T.karteKnopf)}</a></div>
        <p class="vorwarnung">${esc(T.vorwarnung)}</p>
      </section>
      <section class="karte">
        <h2 class="zentriert">${esc(T.extrasTitel)}</h2>
        <div class="extras">
          <button type="button" class="extra" id="extra-urkunde"><span class="lade-faden"></span>${esc(T.urkundeKnopf)}</button>
          <button type="button" class="extra" id="extra-wallpaper"><span class="lade-faden"></span>${esc(T.wallpaperKnopf)}</button>
        </div>
      </section>
      <section class="karte zentriert nochmal-karte">
        <p class="leise-text">${esc(T.nochmalText)}</p>
        <button type="button" class="knopf gruen" id="nochmal-knopf">${esc(T.nochmalKnopf)}</button>
      </section>`;
    $('#nochmal-knopf', rest).addEventListener('click', () => app.weiter('nochmal'), { once: true });
    if (!sofort) konfetti();
    karte(inhalt).catch((e) => console.warn('Karte:', e));
    erzeugeExtras();
  }

  async function erzeugeExtras() {
    const knoepfe = [
      ['#extra-urkunde', () => urkunde(holeName()), 'Urkunde-Drachenfluesterin.png', T.urkundeKnopf],
      ['#extra-wallpaper', () => hintergrundbild(), 'Fadenflug-Hintergrund.png', T.wallpaperKnopf],
    ];
    for (const [sel, erzeuge, datei, label] of knoepfe) {
      const knopf = $(sel, szene);
      if (!knopf) continue;
      try {
        const blob = await erzeuge();
        const url = URL.createObjectURL(blob);
        aufraeumen.push(() => URL.revokeObjectURL(url));
        knopf.innerHTML = `<img src="${url}" alt="">${esc(label)}`;
        knopf.addEventListener('click', () => teilen(blob, datei));
      } catch (e) {
        console.warn(e);
        knopf.remove();
      }
    }
  }

  $('#hort-knopf', intro).addEventListener('click', start, { once: true });
  if (spiel.finale?.aufgeribbelt) start();

  return () => aufraeumen.forEach((f) => f());
}

// ---------- Leaflet-Karte ----------

function ladeLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  return new Promise((ok, fehler) => {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = './vendor/leaflet/leaflet.css';
    document.head.append(css);
    const js = document.createElement('script');
    js.src = './vendor/leaflet/leaflet.js';
    js.onload = () => ok(window.L);
    js.onerror = fehler;
    document.head.append(js);
  });
}

const X_MARKER = (() => {
  const zellen = [];
  for (let i = 0; i < 5; i++) {
    zellen.push([i, i]);
    if (i !== 2) zellen.push([4 - i, i]);
  }
  const stiche = zellen
    .map(([x, y]) => {
      const px = 4 + x * 8;
      const py = 18 + y * 8;
      return `<path d="M${px} ${py}l7 7M${px + 7} ${py}l-7 7" />`;
    })
    .join('');
  const kleinerDrache = drache({ id: 'mk' }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  return `<svg width="56" height="64" viewBox="0 0 56 64" aria-hidden="true">
    <rect x="0" y="14" width="46" height="46" rx="8" fill="#fbf7ef" stroke="#b3332f" stroke-width="1.4" stroke-dasharray="3 2"/>
    <g stroke="#b3332f" stroke-width="2.6" stroke-linecap="round">${stiche}</g>
    <g transform="translate(30 0) scale(${26 / 240})">${kleinerDrache}</g>
  </svg>`;
})();

async function karte(inhalt) {
  const L = await ladeLeaflet();
  const div = document.getElementById('karte-leaflet');
  if (!div) return;
  const k = L.map(div, { scrollWheelZoom: false }).setView([inhalt.lat, inhalt.lon], 17);
  k.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    referrerPolicy: 'strict-origin-when-cross-origin',
    attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-Mitwirkende</a>',
  }).addTo(k);
  const icon = L.divIcon({ className: 'x-marker', html: X_MARKER, iconSize: [56, 64], iconAnchor: [23, 37], popupAnchor: [0, -26] });
  L.marker([inhalt.lat, inhalt.lon], { icon, title: T.markerText, alt: T.markerText })
    .addTo(k)
    .bindPopup(`<b>${esc(T.markerText)}</b><br>${esc(inhalt.stelle)}`)
    .openPopup();
}
