// Aufgabe 3 – Fotojagd: Weihnachtsbaum, Kirche, Schwibbogen per Bilderkennung.
import { CONFIG } from '../../config.js';
import { abonniere, erkenne, nochmal } from '../erkennung.js';
import { esc, fadenGefunden, h, ruhig, tipps, warte, $ } from '../ui.js';
import { istDebug, spiel, speichern } from '../zustand.js';

const T = CONFIG.foto;
const WORT = CONFIG.codewoerter.foto;

// Satinstich-Schraffur für die gestickten Flächen
const satin = (id, winkel = 35) =>
  `<pattern id="${id}" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(${winkel})"><rect width="3" height="1" fill="#fff" opacity=".2"/></pattern>`;

const BILDER = {
  baum: `<svg viewBox="0 0 84 84" aria-hidden="true"><defs>${satin('sat-b')}</defs>
    <circle cx="42" cy="42" r="40" fill="#fbf7ef" stroke="#d9ccb5"/><circle cx="42" cy="42" r="36" fill="none" stroke="#2f5d50" stroke-width="1.2" stroke-dasharray="3 2.5" opacity=".6"/>
    <g class="stick-umriss" fill="none" stroke="#2f5d50" stroke-width="1.6" stroke-dasharray="3 2.4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M42 14 L56 34 H49 L61 50 H52 L64 64 H20 L32 50 H23 L35 34 H28 Z"/><path d="M38 64 v8 h8 v-8"/></g>
    <g class="stick-flaeche">
      <path d="M42 14 L56 34 H49 L61 50 H52 L64 64 H20 L32 50 H23 L35 34 H28 Z" fill="#2f5d50"/><path d="M42 14 L56 34 H49 L61 50 H52 L64 64 H20 L32 50 H23 L35 34 H28 Z" fill="url(#sat-b)"/>
      <rect x="38" y="64" width="8" height="8" fill="#8a6a3e"/>
      <path d="M42 8 l2.2 4.6 5 .6 -3.7 3.4 1 5 -4.5 -2.5 -4.5 2.5 1 -5 -3.7 -3.4 5 -.6 Z" fill="#c99a2e"/>
      <g fill="#b3332f"><circle cx="38" cy="30" r="2.4"/><circle cx="48" cy="44" r="2.4"/><circle cx="34" cy="48" r="2.4"/><circle cx="52" cy="59" r="2.4"/><circle cx="30" cy="60" r="2.4"/></g>
      <g fill="#e8c76f"><circle cx="45" cy="28" r="1.6"/><circle cx="40" cy="56" r="1.6"/><circle cx="56" cy="48" r="1.4"/></g></g></svg>`,
  kirche: `<svg viewBox="0 0 84 84" aria-hidden="true"><defs>${satin('sat-k', -30)}</defs>
    <circle cx="42" cy="42" r="40" fill="#fbf7ef" stroke="#d9ccb5"/><circle cx="42" cy="42" r="36" fill="none" stroke="#2f5d50" stroke-width="1.2" stroke-dasharray="3 2.5" opacity=".6"/>
    <g class="stick-umriss" fill="none" stroke="#5b5560" stroke-width="1.6" stroke-dasharray="3 2.4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M33 70 V34 L42 20 L51 34 V70 Z"/><path d="M51 46 H66 V70 H51 M51 46 L58 38 L66 46"/><path d="M42 8 V18 M38 12 H46"/></g>
    <g class="stick-flaeche">
      <path d="M51 46 L58 38 L66 46 V70 H51 Z" fill="#d8cbb4"/><path d="M50 47 L58 37 L67 47" fill="none" stroke="#b3332f" stroke-width="3" stroke-linejoin="round"/>
      <path d="M33 70 V34 H51 V70 Z" fill="#e6dccb"/><path d="M33 70 V34 H51 V70 Z" fill="url(#sat-k)"/>
      <path d="M31 35 L42 18 L53 35 Z" fill="#b3332f"/><path d="M31 35 L42 18 L53 35 Z" fill="url(#sat-k)"/>
      <path d="M42 7 V18 M38 11 H46" stroke="#c99a2e" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M38 70 V61 a4 4 0 0 1 8 0 V70 Z" fill="#8a6a3e"/>
      <circle cx="42" cy="45" r="4" fill="#e8c76f" stroke="#8a6a3e" stroke-width="1"/>
      <rect x="55" y="53" width="6" height="8" rx="3" fill="#e8c76f"/></g></svg>`,
  bogen: `<svg viewBox="0 0 84 84" aria-hidden="true"><defs>${satin('sat-s')}</defs>
    <circle cx="42" cy="42" r="40" fill="#fbf7ef" stroke="#d9ccb5"/><circle cx="42" cy="42" r="36" fill="none" stroke="#2f5d50" stroke-width="1.2" stroke-dasharray="3 2.5" opacity=".6"/>
    <g class="stick-umriss" fill="none" stroke="#8a6a3e" stroke-width="1.6" stroke-dasharray="3 2.4" stroke-linecap="round">
      <path d="M14 64 C14 30 70 30 70 64 M20 64 C20 38 64 38 64 64 M12 64 H72"/></g>
    <g class="stick-flaeche">
      <path d="M14 64 C14 30 70 30 70 64 H64 C64 38 20 38 20 64 Z" fill="#c8a57a"/><path d="M14 64 C14 30 70 30 70 64 H64 C64 38 20 38 20 64 Z" fill="url(#sat-s)"/>
      <rect x="10" y="63" width="64" height="6" rx="2" fill="#a07a48"/>
      <g fill="#fbf7ef" stroke="#c8a57a" stroke-width=".6">
        <rect x="14.5" y="47" width="4" height="9" rx="1"/><rect x="21" y="38" width="4" height="9" rx="1"/><rect x="30" y="32" width="4" height="9" rx="1"/>
        <rect x="40" y="30" width="4" height="9" rx="1"/><rect x="50" y="32" width="4" height="9" rx="1"/><rect x="59" y="38" width="4" height="9" rx="1"/><rect x="65.5" y="47" width="4" height="9" rx="1"/></g>
      <g fill="#e8a33a"><ellipse cx="16.5" cy="44.5" rx="1.6" ry="2.6"/><ellipse cx="23" cy="35.5" rx="1.6" ry="2.6"/><ellipse cx="32" cy="29.5" rx="1.6" ry="2.6"/><ellipse cx="42" cy="27.5" rx="1.6" ry="2.6"/><ellipse cx="52" cy="29.5" rx="1.6" ry="2.6"/><ellipse cx="61" cy="35.5" rx="1.6" ry="2.6"/><ellipse cx="67.5" cy="44.5" rx="1.6" ry="2.6"/></g>
      <path d="M32 63 v-8 l4 -4 4 4 v8 M46 63 v-10 h6 v10" fill="#2f5d50"/></g></svg>`,
};

const KAMERA = '<svg class="symbol" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';

const HAKEN = '<span class="haken" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M5 12.5 l4.5 4.5 L19 7.5" fill="none" stroke="#fbf7ef" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="3 1.6"/></svg></span>';

export function zeige(szene, app) {
  const el = h(`<div>
    <section class="karte">
      <div class="aufgabe-kopf">
        <p class="ueberzeile">${esc(T.titel)}</p>
        <h1>${esc(T.untertitel)}</h1>
      </div>
      <p>${esc(T.text)}</p>
      <div class="modell-status" id="modell-status" role="status"></div>
      <div class="patches" id="patches"></div>
      <div id="foto-unten"></div>
    </section>
  </div>`);
  szene.append(el);
  const patches = $('#patches', el);
  const status = $('#modell-status', el);
  const unten = $('#foto-unten', el);
  let modell = { status: 'aus', prozent: 0 };

  const ohneAuge = () => modell.status === 'fehler' || modell.status === 'streik';

  function patchHTML(m) {
    const gefunden = !!spiel.foto.gefunden[m.id];
    return `<article class="patch ${gefunden ? 'gefunden' : ''}" data-motiv="${m.id}">
      <div class="patch-bild">${BILDER[m.id] || ''}</div>
      <div>
        <h3>${esc(m.name)}</h3>
        <div class="patch-aktionen"></div>
        <p class="meldung" role="status"></p>
        <div class="debug-platz"></div>
      </div>
      ${gefunden ? HAKEN : ''}
    </article>`;
  }

  function aktionen(m) {
    const p = $(`[data-motiv="${m.id}"]`, patches);
    const box = $('.patch-aktionen', p);
    if (spiel.foto.gefunden[m.id]) {
      box.innerHTML = `<span class="leise-text">${esc(T.gefunden)}</span>`;
      return;
    }
    const fehl = spiel.foto.fehl[m.id] || 0;
    let html = '';
    if (ohneAuge()) {
      html = `<button type="button" class="knopf gold" data-aktion="ehrenwort">${esc(T.ehrenwort)}</button>`;
    } else {
      html = `<label class="knopf gruen" data-aktion="foto">${KAMERA}${esc(T.fotoKnopf)}
        <input class="versteckt-input" type="file" accept="image/*" capture="environment"></label>`;
      if (fehl >= T.fehlversucheBisNotknopf) {
        html += `<button type="button" class="knopf leise klein" data-aktion="notknopf">${esc(m.notknopf)}</button>`;
      }
    }
    box.innerHTML = html;
  }

  function alleAktionen() {
    T.motive.forEach(aktionen);
  }

  function markiereGefunden(m) {
    spiel.foto.gefunden[m.id] = true;
    speichern();
    const p = $(`[data-motiv="${m.id}"]`, patches);
    p.classList.add('gefunden');
    p.insertAdjacentHTML('beforeend', HAKEN);
    $('.meldung', p).textContent = '';
    aktionen(m);
    if (T.motive.every((x) => spiel.foto.gefunden[x.id])) fertig(false);
  }

  function fertig(sofort) {
    if (!spiel.geloest.foto) {
      spiel.geloest.foto = true;
      speichern();
      app.aktualisiereKopf();
    }
    status.hidden = true;
    const zeigeFund = () => {
      unten.innerHTML = `<p class="rollen-hinweis" style="margin-top:18px">${esc(T.geloest)}</p>`;
      unten.append(fadenGefunden(WORT, () => app.weiter('finale')));
    };
    if (sofort) zeigeFund();
    else warte(ruhig() ? 0 : 900).then(zeigeFund);
  }

  function zeigeStatus() {
    if (spiel.geloest.foto) return;
    status.hidden = false;
    if (modell.status === 'laedt') {
      status.innerHTML = `<div>${esc(modell.prozent > 0 ? T.laden.replace('{p}', modell.prozent) : T.ladenStart)}</div>
        <div class="balken"><i style="width:${modell.prozent}%"></i></div>
        <div class="leise-text" style="margin-top:6px;font-size:13.5px">${esc(T.ladenHinweis)}</div>`;
    } else if (modell.status === 'bereit') {
      status.innerHTML = `<div>✓ ${esc(T.bereit)}</div>`;
    } else if (ohneAuge()) {
      status.innerHTML = `<div>${esc(modell.status === 'streik' ? T.streik : T.fehler)}</div>
        <div class="leise-text" style="margin-top:6px">${esc(T.ehrenwortText)}</div>
        <div class="knopfreihe"><button type="button" class="knopf leise klein" id="nochmal">${esc(T.nochmal)}</button></div>`;
      $('#nochmal', status).addEventListener('click', () => nochmal());
    } else {
      status.innerHTML = `<div>${esc(T.ladenStart)}</div>`;
    }
  }

  patches.innerHTML = T.motive.map(patchHTML).join('');

  patches.addEventListener('click', (e) => {
    const knopf = e.target.closest('[data-aktion]');
    if (!knopf || knopf.dataset.aktion === 'foto') return;
    const m = T.motive.find((x) => x.id === knopf.closest('.patch').dataset.motiv);
    if (knopf.dataset.aktion === 'ehrenwort' || knopf.dataset.aktion === 'notknopf') markiereGefunden(m);
  });

  patches.addEventListener('change', async (e) => {
    const input = e.target;
    if (!(input instanceof HTMLInputElement) || !input.files?.length) return;
    const datei = input.files[0];
    const p = input.closest('.patch');
    const m = T.motive.find((x) => x.id === p.dataset.motiv);
    const meldung = $('.meldung', p);
    const debug = $('.debug-platz', p);
    const box = $('.patch-aktionen', p);
    box.querySelectorAll('.knopf').forEach((k) => k.classList.add('wartet'));
    box.style.pointerEvents = 'none';
    meldung.className = 'meldung leise';
    meldung.innerHTML = `<span class="lade-faden"></span> ${esc(T.pruefen)}`;
    try {
      const r = await erkenne(datei, m);
      if (istDebug()) {
        debug.innerHTML = `<div class="debug-ausgabe">${r.top5
          .map((x) => `${(x.score * 100).toFixed(1).padStart(5)} %  ${esc(x.label)}`)
          .join('\n')}\n—\nZiel-Summe ${(r.summe * 100).toFixed(1)} % (Schwelle ${(T.schwelle * 100).toFixed(0)} %)\nStärkstes anderes Motiv: ${esc(r.anderes.name || '–')} ${(r.anderes.summe * 100).toFixed(1)} %\n→ ${r.erkannt ? 'erkannt' : 'nein'}</div>`;
      }
      if (r.erkannt) {
        markiereGefunden(m);
      } else {
        spiel.foto.fehl[m.id] = (spiel.foto.fehl[m.id] || 0) + 1;
        speichern();
        meldung.className = 'meldung';
        meldung.textContent = m.nichtErkannt;
        aktionen(m);
      }
    } catch (fehler) {
      console.warn(fehler);
      meldung.className = 'meldung';
      meldung.textContent = ohneAuge() ? '' : T.fotoFehler;
      aktionen(m);
    } finally {
      box.style.pointerEvents = '';
      input.value = '';
    }
  });

  const abmelden = abonniere((s) => {
    const vorher = ohneAuge();
    modell = s;
    zeigeStatus();
    if (vorher !== ohneAuge()) alleAktionen();
  });
  alleAktionen();

  if (spiel.geloest.foto) fertig(true);
  else unten.append(tipps('foto', T.tipps));

  return () => abmelden();
}
