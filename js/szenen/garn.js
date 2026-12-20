// Aufgabe 1 – Farbenlehre: Garnrollen von dunkel nach hell sortieren.
import { CONFIG } from '../../config.js';
import { esc, fadenGefunden, h, ruhig, tipps, warte, $ } from '../ui.js';
import { spiel, speichern } from '../zustand.js';

const T = CONFIG.garn;
const WORT = CONFIG.codewoerter.garn;
const N = T.rollen.length;

function rolleSVG(i) {
  const farbe = T.rollen[i];
  const id = `rl${i}`;
  return `<svg viewBox="0 0 48 96" aria-hidden="true">
    <defs>
      <linearGradient id="${id}-zyl" x1="0" x2="1">
        <stop offset="0" stop-color="#000" stop-opacity=".28"/>
        <stop offset=".3" stop-color="#fff" stop-opacity=".22"/>
        <stop offset=".55" stop-color="#fff" stop-opacity="0"/>
        <stop offset="1" stop-color="#000" stop-opacity=".32"/>
      </linearGradient>
      <pattern id="${id}-wick" width="6" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
        <rect width="6" height="1.1" fill="#000" opacity=".16"/>
        <rect y="1.6" width="6" height=".6" fill="#fff" opacity=".12"/>
      </pattern>
      <linearGradient id="${id}-holz" x1="0" x2="1">
        <stop offset="0" stop-color="#a8824f"/><stop offset=".35" stop-color="#d9b88b"/><stop offset="1" stop-color="#a07a48"/>
      </linearGradient>
    </defs>
    <rect x="7" y="12" width="34" height="72" fill="${farbe}"/>
    <rect x="7" y="12" width="34" height="72" fill="url(#${id}-wick)"/>
    <rect x="7" y="12" width="34" height="72" fill="url(#${id}-zyl)"/>
    <path d="M41 30 C46 34 46 44 43 52" fill="none" stroke="${farbe}" stroke-width="1.6" stroke-linecap="round"/>
    <rect x="2" y="3" width="44" height="11" rx="3" fill="url(#${id}-holz)" stroke="#8a6a3e" stroke-width=".8"/>
    <rect x="2" y="82" width="44" height="11" rx="3" fill="url(#${id}-holz)" stroke="#8a6a3e" stroke-width=".8"/>
    <path d="M6 7 h14 M24 9 h16 M8 87 h18 M28 89 h12" stroke="#8a6a3e" stroke-width=".6" opacity=".6" stroke-linecap="round"/>
    <ellipse cx="24" cy="3.6" rx="5" ry="1.4" fill="#7a5a32" opacity=".7"/>
  </svg>`;
}

function mische() {
  const sortiert = [...Array(N).keys()];
  const umgekehrt = [...sortiert].reverse();
  for (;;) {
    const a = [...sortiert];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    const s = a.join();
    // nicht sortiert, nicht umgekehrt, und höchstens zwei Rollen schon am richtigen Platz
    if (s !== sortiert.join() && s !== umgekehrt.join() && a.filter((v, i) => v === i).length <= 2) return a;
  }
}

export function zeige(szene, app) {
  if (!Array.isArray(spiel.garn.reihenfolge) || spiel.garn.reihenfolge.length !== N) {
    spiel.garn.reihenfolge = mische();
    speichern();
  }
  const reihenfolge = spiel.garn.reihenfolge;

  const el = h(`<div>
    <section class="karte">
      <div class="aufgabe-kopf">
        <p class="ueberzeile">${esc(T.titel)}</p>
        <h1>${esc(T.untertitel)}</h1>
      </div>
      <p>${esc(T.text)}</p>
      <p class="leise-text">${esc(T.anleitung)}</p>
      <div class="rollen" id="rollen" role="group" aria-label="Garnrollen"></div>
      <div class="rollen-skala" aria-hidden="true"><span>← dunkel</span><span>hell →</span></div>
      <p class="rollen-hinweis" id="rollen-hinweis" role="status"></p>
      <div id="garn-unten"></div>
    </section>
  </div>`);
  szene.append(el);

  const rollen = $('#rollen', el);
  const hinweis = $('#rollen-hinweis', el);
  const unten = $('#garn-unten', el);
  let gewaehlt = null;

  for (const farbe of reihenfolge) {
    const b = h(`<button type="button" class="rolle" data-farbe="${farbe}" aria-label="Garnrolle ${esc(T.rollenNamen[farbe])}">
      ${rolleSVG(farbe)}<span class="buchstabe"></span></button>`);
    rollen.append(b);
  }
  const knoepfe = () => [...rollen.children];
  const aktuelle = () => knoepfe().map((b) => Number(b.dataset.farbe));

  function zeigeGeloest(sofort) {
    rollen.classList.add('geloest');
    knoepfe().forEach((b, i) => {
      b.style.setProperty('--i', i);
      $('.buchstabe', b).textContent = WORT[i] || '';
      b.disabled = true;
      b.setAttribute('aria-label', `${b.getAttribute('aria-label')}, Buchstabe ${WORT[i]}`);
      if (sofort) b.style.animation = 'none';
    });
    hinweis.textContent = T.geloest;
    const fund = () =>
      unten.replaceChildren(fadenGefunden(WORT, () => app.weiter('labyrinth')));
    if (sofort) fund();
    else warte(ruhig() ? 0 : 1400).then(fund);
  }

  function pruefe() {
    const a = aktuelle().join();
    const sortiert = [...Array(N).keys()];
    if (a === sortiert.join()) {
      spiel.geloest.garn = true;
      speichern();
      app.aktualisiereKopf();
      zeigeGeloest(false);
    } else if (a === [...sortiert].reverse().join()) {
      hinweis.textContent = T.umgekehrt;
    } else {
      hinweis.textContent = '';
    }
  }

  function tausche(a, b) {
    const liste = knoepfe();
    const vorher = new Map(liste.map((k) => [k, k.getBoundingClientRect()]));
    const ia = liste.indexOf(a);
    const ib = liste.indexOf(b);
    liste[ia] = b;
    liste[ib] = a;
    rollen.append(...liste);
    if (!ruhig()) {
      for (const k of [a, b]) {
        const alt = vorher.get(k);
        const neu = k.getBoundingClientRect();
        k.animate(
          [
            { transform: `translate(${alt.left - neu.left}px, ${alt.top - neu.top - (k === a ? 16 : 0)}px)` },
            { transform: `translate(${(alt.left - neu.left) / 2}px, -26px)`, offset: 0.5 },
            { transform: 'none' },
          ],
          { duration: 420, easing: 'cubic-bezier(.3,.7,.3,1)' },
        );
      }
    }
    spiel.garn.reihenfolge = aktuelle();
    speichern();
  }

  rollen.addEventListener('click', (e) => {
    const b = e.target.closest('.rolle');
    if (!b || spiel.geloest.garn) return;
    if (!gewaehlt) {
      gewaehlt = b;
      b.classList.add('gewaehlt');
      b.setAttribute('aria-pressed', 'true');
      return;
    }
    const erste = gewaehlt;
    gewaehlt = null;
    erste.classList.remove('gewaehlt');
    erste.removeAttribute('aria-pressed');
    if (erste === b) return;
    tausche(erste, b);
    pruefe();
  });

  if (spiel.geloest.garn) zeigeGeloest(true);
  else unten.append(tipps('garn', T.tipps));
}
