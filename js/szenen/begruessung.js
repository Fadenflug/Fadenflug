// Personalisierte, maßlos feierliche Begrüßung.
import { CONFIG } from '../../config.js';
import { drache } from '../drache.js';
import { esc, h, holeName, t, $ } from '../ui.js';
import { lies } from '../zustand.js';

const T = CONFIG.begruessung;

export function zeige(szene, app) {
  const name = holeName();
  const gruss = lies('willkommen')?.gruss;
  const titel = esc(T.titel).replace('{name}', `<em>${esc(name)}</em>`);
  const el = h(`<section class="karte begruessung">
    ${drache({ id: 'bg', klasse: 'begruessung-drache schwebt fluegelschlag', breite: 190, hoehe: 190 })}
    <p class="ueberzeile zentriert">Ein Brief von ${esc(CONFIG.name)}</p>
    <h1>${titel}</h1>
    ${T.absaetze.map((a, i) => `<p class="absatz ${i === 0 ? 'initial' : ''}" style="animation-delay:${0.25 + i * 0.35}s">${t(a)}</p>`).join('')}
    ${gruss ? `<p class="gruss absatz" style="animation-delay:${0.25 + T.absaetze.length * 0.35}s">${esc(gruss)}</p>` : ''}
    <div class="knopfreihe"><button type="button" class="knopf" id="los">${esc(T.knopf)}</button></div>
  </section>`);
  szene.append(el);
  $('#los', el).addEventListener('click', () => app.weiter('garn'), { once: true });
}
