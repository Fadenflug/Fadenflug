// Das Siegel: Kartenwort eingeben → Begrüßung entschlüsseln → Begrüßung.
// Öffnet sich der Testeintrag, fragt die App erst, ob eine Probereise gewollt ist.
import { CONFIG } from '../../config.js';
import { EINTRAEGE } from '../../final.js';
import { entschluessele } from '../../lib/schatz.js';
import { esc, h, ruhig, setzeName, warte, $ } from '../ui.js';
import { schreib } from '../zustand.js';

const T = CONFIG.siegel;

/** Probiert die Einträge der Reihe nach; liefert Art („echt“/„test“) und Inhalt. */
async function oeffne(wort) {
  for (const e of EINTRAEGE) {
    try {
      return { art: e.art, inhalt: await entschluessele(e.willkommen, [wort]) };
    } catch {
      /* nächster Eintrag */
    }
  }
  throw new Error('Kein Eintrag passt zu diesem Kartenwort');
}

/** Wachssiegel aus zwei Hälften, die beim Öffnen auseinanderbrechen. */
export function wachssiegel(id = 'sg') {
  const inhalt = `
    <path d="M60 8 C76 6 86 14 96 20 C108 28 114 42 112 58 C114 74 108 88 98 98 C86 110 72 114 58 112 C42 114 28 106 20 96 C10 84 6 70 8 56 C8 40 14 26 26 18 C36 10 48 8 60 8 Z" fill="#a22c29"/>
    <path d="M60 8 C76 6 86 14 96 20 C108 28 114 42 112 58 C114 74 108 88 98 98 C86 110 72 114 58 112 C42 114 28 106 20 96 C10 84 6 70 8 56 C8 40 14 26 26 18 C36 10 48 8 60 8 Z" fill="url(#${id}-glanz)"/>
    <circle cx="60" cy="60" r="36" fill="#b3332f" stroke="#7f211f" stroke-width="3"/>
    <circle cx="60" cy="60" r="30" fill="none" stroke="#7f211f" stroke-width="1.4" stroke-dasharray="2 3"/>
    <text x="60" y="76" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-weight="600" font-size="46" fill="#7f211f">F</text>
    <text x="61.5" y="74.5" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-weight="600" font-size="46" fill="#d2574c" opacity=".55">F</text>
    <path d="M30 34 C36 26 46 22 54 22" fill="none" stroke="#e88a7c" stroke-width="3" stroke-linecap="round" opacity=".6"/>`;
  return `<svg class="siegel-wachs" viewBox="0 0 120 120" aria-hidden="true">
    <defs>
      <radialGradient id="${id}-glanz" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#e0584d" stop-opacity=".7"/><stop offset=".6" stop-color="#a22c29" stop-opacity="0"/><stop offset="1" stop-color="#5e1513" stop-opacity=".5"/></radialGradient>
      <clipPath id="${id}-l"><path d="M-10 -10 H63 L55 30 L67 52 L53 74 L65 98 L58 130 H-10 Z"/></clipPath>
      <clipPath id="${id}-r"><path d="M130 -10 H63 L55 30 L67 52 L53 74 L65 98 L58 130 H130 Z"/></clipPath>
    </defs>
    <path d="M-160 64 C-80 58 -20 66 20 60 M100 60 C150 54 220 66 280 58" fill="none" stroke="#b3332f" stroke-width="2.4" stroke-linecap="round"/>
    <g class="haelfte haelfte-l" clip-path="url(#${id}-l)">${inhalt}</g>
    <g class="haelfte haelfte-r" clip-path="url(#${id}-r)">${inhalt}</g>
  </svg>`;
}

export function zeige(szene, app) {
  const el = h(`<section class="karte brief">
    ${wachssiegel()}
    <p class="ueberzeile">${esc(CONFIG.allgemein.hallo)}</p>
    <h1>${esc(T.titel)}</h1>
    <p>${esc(T.text)}</p>
    <form id="siegel-form" novalidate>
      <label class="versteckt-input" for="kartenwort">${esc(T.platzhalter)}</label>
      <input class="eingabe" id="kartenwort" name="kartenwort" type="text" inputmode="text"
        autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off"
        enterkeyhint="go" placeholder="${esc(T.platzhalter)}" aria-describedby="kartenwort-notiz">
      <p class="notiz" id="kartenwort-notiz">${esc(T.notiz)}</p>
      <button class="knopf breit" type="submit" id="siegel-knopf">${esc(T.knopf)}</button>
      <p class="meldung" id="siegel-meldung" role="status"></p>
    </form>
    <div class="probe-hinweis" id="probe-hinweis" role="region" aria-labelledby="probe-titel" hidden>
      <h2 id="probe-titel">${esc(T.probeTitel)}</h2>
      <p>${esc(T.probeText)}</p>
      <div class="knopfreihe">
        <button type="button" class="knopf" data-aktion="probe-start">${esc(T.probeStart)}</button>
        <button type="button" class="knopf leise" data-aktion="probe-zurueck">${esc(T.probeZurueck)}</button>
      </div>
    </div>
  </section>`);
  szene.append(el);

  const form = $('#siegel-form', el);
  const feld = $('#kartenwort', el);
  const knopf = $('#siegel-knopf', el);
  const meldung = $('#siegel-meldung', el);
  const siegel = $('.siegel-wachs', el);
  const probe = $('#probe-hinweis', el);

  const freigeben = () => {
    knopf.disabled = false;
    feld.readOnly = false;
  };

  async function brechen(wort, inhalt) {
    schreib('kartenwort', wort);
    schreib('willkommen', { name: inhalt.name, gruss: inhalt.gruss || '' });
    setzeName(inhalt.name);
    meldung.textContent = '';
    feld.blur();
    siegel.classList.add('bricht');
    await warte(ruhig() ? 50 : 950);
    app.weiter('begruessung');
  }

  let offen = null; // geöffneter Testeintrag, solange der Hinweis steht
  probe.addEventListener('click', (e) => {
    const aktion = e.target.closest('[data-aktion]')?.dataset.aktion;
    if (!aktion || !offen) return;
    const { wort, inhalt } = offen;
    offen = null;
    probe.hidden = true;
    if (aktion === 'probe-start') {
      brechen(wort, inhalt);
    } else {
      form.hidden = false;
      feld.value = '';
      freigeben();
      feld.focus();
    }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const wort = feld.value.trim();
    if (!wort) {
      meldung.textContent = T.leer;
      feld.focus();
      return;
    }
    knopf.disabled = true;
    feld.readOnly = true;
    meldung.className = 'meldung leise';
    meldung.innerHTML = `<span class="lade-faden"></span> ${esc(T.pruefen)}`;
    await warte(60); // Ladezustand zeichnen lassen, bevor PBKDF2 rechnet
    let ergebnis;
    try {
      ergebnis = await oeffne(wort);
    } catch {
      ergebnis = null;
    }
    if (ergebnis?.art === 'test') {
      // Nichts speichern, bis die Probereise bestätigt ist
      meldung.className = 'meldung';
      meldung.textContent = '';
      feld.blur();
      form.hidden = true;
      offen = { wort, inhalt: ergebnis.inhalt };
      probe.hidden = false;
      $('[data-aktion="probe-start"]', probe).focus();
    } else if (ergebnis) {
      await brechen(wort, ergebnis.inhalt);
    } else {
      meldung.className = 'meldung';
      meldung.textContent = T.falsch;
      siegel.classList.remove('wackelt');
      void siegel.getBoundingClientRect();
      siegel.classList.add('wackelt');
      freigeben();
      feld.select();
    }
  });
}
