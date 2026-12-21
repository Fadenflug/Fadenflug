// Der Patchwork-Drache Fadenflug als SVG.
// Reine String-Funktionen: laufen im Browser und in Node (für die Icons).

const F = {
  rot: '#b3332f',
  rotDunkel: '#7f211f',
  rotHell: '#cf5a48',
  gold: '#c99a2e',
  goldHell: '#e8c76f',
  gruen: '#2f5d50',
  gruenHell: '#4d7d6d',
  leinen: '#efe7d9',
  papier: '#fbf7ef',
  tinte: '#2a2730',
  naht: '#f7ecd4',
  wange: '#ee8f7c',
};

const naht = ({ farbe = F.naht, breite = 1.7, deckkraft = 0.9 } = {}) =>
  `fill="none" stroke="${farbe}" stroke-width="${breite}" stroke-dasharray="4.2 3.2" stroke-linecap="round" opacity="${deckkraft}"`;

/** Stoffmuster für die Flicken. p = eindeutiges ID-Präfix. */
function muster(p) {
  return `
  <pattern id="${p}-punkte" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(12)">
    <rect width="11" height="11" fill="${F.gruen}"/>
    <circle cx="3" cy="3" r="1.7" fill="${F.goldHell}"/>
    <circle cx="8.5" cy="8.5" r="1.7" fill="${F.goldHell}"/>
  </pattern>
  <pattern id="${p}-karo" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
    <rect width="12" height="12" fill="#f1dfc4"/>
    <rect width="12" height="6" fill="${F.rot}" opacity=".45"/>
    <rect width="6" height="12" fill="${F.rot}" opacity=".45"/>
  </pattern>
  <pattern id="${p}-streifen" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
    <rect width="9" height="9" fill="${F.gold}"/>
    <rect width="9" height="3.4" fill="${F.rot}"/>
  </pattern>
  <pattern id="${p}-kreuze" width="12" height="12" patternUnits="userSpaceOnUse">
    <rect width="12" height="12" fill="${F.rotHell}"/>
    <path d="M3 3l3 3M6 3l-3 3" stroke="${F.naht}" stroke-width="1.1" stroke-linecap="round"/>
    <path d="M9 9l3 3M12 9l-3 3" stroke="${F.goldHell}" stroke-width="1.1" stroke-linecap="round" transform="translate(-3 -3)"/>
  </pattern>
  <pattern id="${p}-blumen" width="16" height="16" patternUnits="userSpaceOnUse">
    <rect width="16" height="16" fill="${F.gruenHell}"/>
    <g fill="${F.naht}"><circle cx="4" cy="4" r="1.3"/><circle cx="6.4" cy="4" r="1.3"/><circle cx="5.2" cy="2" r="1.3"/><circle cx="5.2" cy="6" r="1.3"/></g>
    <circle cx="5.2" cy="4" r="1" fill="${F.gold}"/>
    <g fill="${F.goldHell}" opacity=".9"><circle cx="12" cy="12" r="1.1"/><circle cx="13.8" cy="12" r="1.1"/><circle cx="12.9" cy="10.5" r="1.1"/><circle cx="12.9" cy="13.5" r="1.1"/></g>
  </pattern>`;
}

/** Knopfauge: dunkler Knopf mit vier Löchern und kreuzweise genähtem Goldfaden. */
function knopfauge(x, y, r = 16, blick = 0) {
  const l = r * 0.27;
  return `
  <g transform="translate(${x} ${y})">
    <circle r="${r}" fill="#3b3542"/>
    <circle r="${r * 0.78}" fill="${F.tinte}"/>
    <circle r="${r}" fill="none" stroke="#5a5262" stroke-width="1.4"/>
    <g transform="translate(${blick} 0)">
      <circle cx="${-l}" cy="${-l}" r="${r * 0.12}" fill="${F.leinen}"/>
      <circle cx="${l}" cy="${-l}" r="${r * 0.12}" fill="${F.leinen}"/>
      <circle cx="${-l}" cy="${l}" r="${r * 0.12}" fill="${F.leinen}"/>
      <circle cx="${l}" cy="${l}" r="${r * 0.12}" fill="${F.leinen}"/>
      <path d="M${-l} ${-l}L${l} ${l}M${l} ${-l}L${-l} ${l}" stroke="${F.goldHell}" stroke-width="${r * 0.13}" stroke-linecap="round"/>
    </g>
    <ellipse cx="${-r * 0.42}" cy="${-r * 0.5}" rx="${r * 0.26}" ry="${r * 0.17}" transform="rotate(-30 ${-r * 0.42} ${-r * 0.5})" fill="#fff" opacity=".75"/>
  </g>`;
}

const FLUEGEL_LINKS =
  'M98 150 C80 134 50 118 14 92 C20 112 28 122 38 124 C36 138 42 146 54 148 C54 158 62 164 74 164 C82 168 90 168 98 164 Z';
const RIPPEN_LINKS = 'M95 152 C72 134 44 112 22 100 M94 155 C76 146 58 136 44 128 M94 159 C80 155 68 152 58 150';

/**
 * Sitzender Drache (Startbildschirm, Finale, Urkunde, Icon).
 * viewBox 0 0 240 240.
 */
export function drache({ id = 'dr', breite = 240, hoehe = 240, klasse = '', titel = 'Fadenflug, der Patchwork-Drache' } = {}) {
  const p = id;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="${breite}" height="${hoehe}" class="${klasse}" role="img" aria-label="${titel}">
  <defs>
    ${muster(p)}
    <clipPath id="${p}-kopf"><ellipse cx="120" cy="88" rx="58" ry="47"/></clipPath>
    <clipPath id="${p}-bauch"><path d="M120 120 C150 120 166 150 163 178 C161 200 141 211 120 211 C99 211 79 200 77 178 C74 150 90 120 120 120 Z"/></clipPath>
  </defs>

  <!-- Flügel -->
  <g class="dr-fluegel dr-fluegel-l">
    <path d="${FLUEGEL_LINKS}" fill="url(#${p}-punkte)" stroke="${F.gruen}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="${RIPPEN_LINKS}" ${naht()}/>
  </g>
  <g transform="matrix(-1 0 0 1 240 0)"><g class="dr-fluegel dr-fluegel-r">
    <path d="${FLUEGEL_LINKS}" fill="url(#${p}-streifen)" stroke="#9b7520" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="${RIPPEN_LINKS}" ${naht()}/>
  </g></g>

  <!-- Schwanz -->
  <g class="dr-schwanz">
    <path d="M150 196 C186 210 216 194 212 162 C209 140 190 136 184 150" fill="none" stroke="${F.gruen}" stroke-width="17" stroke-linecap="round"/>
    <path d="M150 196 C186 210 216 194 212 162 C209 140 190 136 184 150" ${naht()}/>
    <path d="M184 150 C176 140 168 146 172 152 C162 150 160 162 170 164 C176 166 184 160 184 150 Z" fill="${F.gold}" stroke="#9b7520" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M182 152 C178 156 174 158 170 159" ${naht({ breite: 1.3 })}/>
  </g>

  <!-- Körper -->
  <path d="M120 120 C150 120 166 150 163 178 C161 200 141 211 120 211 C99 211 79 200 77 178 C74 150 90 120 120 120 Z" fill="${F.rot}" stroke="${F.rotDunkel}" stroke-width="2.4"/>
  <g clip-path="url(#${p}-bauch)">
    <path d="M150 150 L170 140 L172 200 L146 206 Z" fill="url(#${p}-kreuze)"/>
    <path d="M150 150 L146 206" ${naht()}/>
  </g>
  <ellipse cx="120" cy="180" rx="25" ry="27" fill="${F.goldHell}" stroke="#a8812a" stroke-width="1.6"/>
  <ellipse cx="120" cy="180" rx="21.5" ry="23.5" ${naht({ farbe: '#a8812a', deckkraft: 0.8 })}/>
  <path d="M103 170 Q120 176 137 170 M101 182 Q120 188 139 182 M104 194 Q120 199 136 194" fill="none" stroke="#a8812a" stroke-width="1.4" stroke-dasharray="3 2.6" stroke-linecap="round"/>
  <path d="M120 120 C150 120 166 150 163 178 C161 200 141 211 120 211 C99 211 79 200 77 178 C74 150 90 120 120 120 Z" transform="translate(120 165) scale(.93) translate(-120 -165)" ${naht()}/>

  <!-- Arme -->
  <ellipse cx="91" cy="166" rx="9" ry="13" transform="rotate(28 91 166)" fill="${F.rotDunkel}"/>
  <ellipse cx="149" cy="166" rx="9" ry="13" transform="rotate(-28 149 166)" fill="${F.rotDunkel}"/>

  <!-- Füße -->
  <g fill="${F.rotDunkel}">
    <ellipse cx="99" cy="210" rx="16" ry="9"/>
    <ellipse cx="141" cy="210" rx="16" ry="9"/>
  </g>
  <path d="M92 212v-5M99 213v-6M106 212v-5M134 212v-5M141 213v-6M148 212v-5" stroke="${F.naht}" stroke-width="1.6" stroke-linecap="round"/>

  <!-- Hörner -->
  <path d="M92 52 C84 40 82 28 86 16 C92 28 100 38 106 46 Z" fill="${F.gold}" stroke="#9b7520" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M148 52 C156 40 158 28 154 16 C148 28 140 38 134 46 Z" fill="${F.gold}" stroke="#9b7520" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M90 44 l8 -2 M88 34 l6 -2 M150 44 l-8 -2 M152 34 l-6 -2" stroke="#9b7520" stroke-width="1.3" stroke-linecap="round"/>

  <!-- Ohrlappen -->
  <path d="M68 70 C52 62 40 52 34 40 C50 42 64 50 74 60 Z" fill="url(#${p}-blumen)" stroke="${F.gruen}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M172 70 C188 62 200 52 206 40 C190 42 176 50 166 60 Z" fill="url(#${p}-blumen)" stroke="${F.gruen}" stroke-width="2" stroke-linejoin="round"/>

  <!-- Kopf -->
  <ellipse cx="120" cy="88" rx="58" ry="47" fill="${F.rot}" stroke="${F.rotDunkel}" stroke-width="2.4"/>
  <g clip-path="url(#${p}-kopf)">
    <path d="M58 40 L116 36 L108 62 L60 74 Z" fill="url(#${p}-karo)"/>
    <path d="M116 36 L108 62 L60 74" ${naht()}/>
  </g>
  <ellipse cx="120" cy="88" rx="53.5" ry="42.5" ${naht()}/>

  <!-- Gesicht -->
  <ellipse cx="78" cy="108" rx="10" ry="6" fill="${F.wange}" opacity=".6"/>
  <ellipse cx="162" cy="108" rx="10" ry="6" fill="${F.wange}" opacity=".6"/>
  ${knopfauge(96, 88, 17)}
  ${knopfauge(144, 88, 17)}
  <ellipse cx="120" cy="113" rx="25" ry="14" fill="${F.rotHell}" stroke="${F.rotDunkel}" stroke-width="1.4"/>
  <path d="M112 108 q-2 2 -1 4 M128 108 q2 2 1 4" fill="none" stroke="${F.rotDunkel}" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M109 118 Q120 127 131 118" fill="none" stroke="${F.tinte}" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M124 121.6 l2.4 4.4 l2 -5.6 Z" fill="#fff" stroke="${F.tinte}" stroke-width=".8" stroke-linejoin="round"/>
</svg>`;
}

/**
 * Drache von oben (Spielfigur), Kopf zeigt nach oben. viewBox 0 0 200 200.
 * Körper und Flügel getrennt, damit das Spiel die Flügel schlagen lassen kann.
 */
export function flugKoerper(id = 'fk') {
  const p = id;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <defs>${muster(p)}<clipPath id="${p}-k"><circle cx="100" cy="56" r="27"/></clipPath></defs>
  <path d="M100 134 C100 156 84 166 92 182 C98 192 112 186 106 176" fill="none" stroke="${F.gruen}" stroke-width="12" stroke-linecap="round"/>
  <path d="M100 134 C100 156 84 166 92 182 C98 192 112 186 106 176" ${naht({ breite: 1.4 })}/>
  <path d="M106 176 C116 170 122 180 114 184 C120 190 110 198 104 190 C100 186 102 178 106 176 Z" fill="${F.gold}" stroke="#9b7520" stroke-width="1.4"/>
  <ellipse cx="100" cy="106" rx="24" ry="38" fill="${F.rot}" stroke="${F.rotDunkel}" stroke-width="2.2"/>
  <ellipse cx="100" cy="106" rx="20" ry="34" ${naht()}/>
  <g fill="${F.gold}" stroke="#9b7520" stroke-width="1.1" stroke-linejoin="round">
    <path d="M100 80 l6 8 l-6 4 l-6 -4 Z"/><path d="M100 98 l6 8 l-6 4 l-6 -4 Z"/><path d="M100 116 l6 8 l-6 4 l-6 -4 Z"/>
  </g>
  <ellipse cx="80" cy="128" rx="7" ry="10" fill="${F.rotDunkel}"/>
  <ellipse cx="120" cy="128" rx="7" ry="10" fill="${F.rotDunkel}"/>
  <path d="M84 66 C74 74 66 84 66 94 C76 88 84 80 90 72 Z" fill="${F.gold}" stroke="#9b7520" stroke-width="1.4"/>
  <path d="M116 66 C126 74 134 84 134 94 C124 88 116 80 110 72 Z" fill="${F.gold}" stroke="#9b7520" stroke-width="1.4"/>
  <circle cx="100" cy="56" r="27" fill="${F.rot}" stroke="${F.rotDunkel}" stroke-width="2.2"/>
  <!-- heller Karo-Flicken: von vorn auf seiner rechten Stirnseite, von oben also rechts auf dem Oberkopf -->
  <g clip-path="url(#${p}-k)"><path d="M103 84 L106 60 L131 52 L131 88 Z" fill="url(#${p}-karo)"/><path d="M103 84 L106 60 L131 52" ${naht()}/></g>
  <circle cx="100" cy="56" r="23" ${naht()}/>
  <ellipse cx="100" cy="34" rx="13" ry="9" fill="${F.rotHell}" stroke="${F.rotDunkel}" stroke-width="1.3"/>
  <path d="M95 32 v2 M105 32 v2" stroke="${F.rotDunkel}" stroke-width="2" stroke-linecap="round"/>
  ${knopfauge(86, 50, 8.5)}
  ${knopfauge(114, 50, 8.5)}
</svg>`;
}

export function flugFluegel(id = 'ff') {
  const p = id;
  const fluegel = 'M84 96 C66 84 40 70 6 76 C16 84 20 92 22 98 C30 96 38 100 40 108 C48 104 58 108 60 116 C68 112 78 114 84 118 Z';
  const rippen = 'M82 100 C60 88 36 80 14 80 M82 104 C62 98 44 96 26 98 M82 110 C68 106 54 106 42 108';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <defs>${muster(p)}</defs>
  <!-- Von oben sieht man ihn von hinten: sein rechter (gepunkteter) Flügel liegt rechts im Bild -->
  <path d="${fluegel}" fill="url(#${p}-streifen)" stroke="#9b7520" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="${rippen}" ${naht()}/>
  <g transform="matrix(-1 0 0 1 200 0)">
    <path d="${fluegel}" fill="url(#${p}-punkte)" stroke="${F.gruen}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="${rippen}" ${naht()}/>
  </g>
</svg>`;
}

/** App-Icon: Drache auf Leinen. maskierbar = mehr Rand für runde Masken. */
export function icon({ groesse = 512, maskierbar = false } = {}) {
  const s = groesse;
  const skala = maskierbar ? 0.62 : 0.86;
  const d = s * skala;
  const off = (s - d) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" width="${s}" height="${s}">
  <defs>
    <pattern id="ic-gewebe" width="6" height="6" patternUnits="userSpaceOnUse">
      <rect width="6" height="6" fill="${F.leinen}"/>
      <rect width="6" height="1" fill="#e2d6c1" opacity=".55"/>
      <rect width="1" height="6" fill="#e2d6c1" opacity=".45"/>
    </pattern>
    <radialGradient id="ic-licht" cx=".5" cy=".42" r=".6">
      <stop offset="0" stop-color="#fff8ea" stop-opacity=".9"/>
      <stop offset="1" stop-color="#fff8ea" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${s}" height="${s}" fill="url(#ic-gewebe)"/>
  <rect width="${s}" height="${s}" fill="url(#ic-licht)"/>
  ${maskierbar ? '' : `<rect x="${s * 0.045}" y="${s * 0.045}" width="${s * 0.91}" height="${s * 0.91}" rx="${s * 0.16}" fill="none" stroke="${F.rot}" stroke-width="${s * 0.012}" stroke-dasharray="${s * 0.035} ${s * 0.025}" stroke-linecap="round" opacity=".75"/>`}
  <g transform="translate(${off} ${off + s * 0.02}) scale(${d / 240})">${drache({ id: 'ic' }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')}</g>
</svg>`;
}
