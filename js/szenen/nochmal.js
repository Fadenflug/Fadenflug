// Vor einer weiteren Reise: Fadenflug freut sich maßlos. Ohne Siegel und Kartenwort.
import { CONFIG } from '../../config.js';
import { drache } from '../drache.js';
import { esc, h, t, $ } from '../ui.js';
import { lies } from '../zustand.js';

const T = CONFIG.nochmal;

export function zeige(szene, app) {
  const reise = (lies('reisen', 1) || 1) + 1;
  const el = h(`<section class="karte begruessung">
    ${drache({ id: 'nm', klasse: 'begruessung-drache looping fluegelschlag', breite: 190, hoehe: 190 })}
    <p class="ueberzeile zentriert">${esc(T.ueberzeile)}</p>
    <h1>${t(T.titel)}</h1>
    ${T.absaetze.map((a, i) => `<p class="absatz ${i === 0 ? 'initial' : ''}" style="animation-delay:${0.9 + i * 0.35}s">${t(a)}</p>`).join('')}
    <p class="gruss absatz" style="animation-delay:${0.9 + T.absaetze.length * 0.35}s">${t(T.zaehler, { n: reise })}</p>
    <div class="knopfreihe"><button type="button" class="knopf" id="neue-reise">${esc(T.knopf)}</button></div>
    <div class="zentriert"><button type="button" class="textlink" id="zurueck-hort">${esc(T.zurueck)}</button></div>
  </section>`);
  szene.append(el);
  $('#neue-reise', el).addEventListener('click', () => app.neueReise(), { once: true });
  $('#zurueck-hort', el).addEventListener('click', () => app.weiter('finale'), { once: true });
}
