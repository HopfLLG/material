// Teilchenbilder und Figuren als SVG (ohne CSS-Klassen, damit sie auch auf dem Canvas funktionieren).
// Freie Elektronenpaare als Striche (Lewis-Schreibweise): ein Strich = ein Paar.
'use strict';
const FARBE = { H: '#ffffff', O: '#e5484d', N: '#4c78d8', Cl: '#3f9d58', C: '#4a4f5c', Na: '#8a63c9', X: '#c9bfae' };
const RAD = { H: 11, O: 17, N: 17, Cl: 20, C: 16, Na: 20, X: 19 };
// at: [Element, x, y, Beschriftung?] · bd: [i, j, doppelt?] · lp: [Atom-Index, Richtung in Grad] · q: Ladung
const SP = {
  H2O: { f: '{H2O}', name: 'Wasser', at: [['O', 0, 0], ['H', -23, 17], ['H', 23, 17]], bd: [[0, 1], [0, 2]], lp: [[0, 235], [0, 305]] },
  HCl: { f: '{HCl}', name: 'Chlorwasserstoff', at: [['Cl', 8, 0], ['H', -25, 0]], bd: [[0, 1]], lp: [[0, 270], [0, 0], [0, 90]] },
  NH3: { f: '{NH3}', name: 'Ammoniak', at: [['N', 0, 0], ['H', -25, 12], ['H', 25, 12], ['H', 0, 29]], bd: [[0, 1], [0, 2], [0, 3]], lp: [[0, 270]] },
  'H3O+': { f: '{H3O^+}', name: 'Oxonium-Ion', at: [['O', 0, 0], ['H', -25, 12], ['H', 25, 12], ['H', 0, 29]], bd: [[0, 1], [0, 2], [0, 3]], lp: [[0, 270]], q: '+' },
  'OH-': { f: '{OH^-}', name: 'Hydroxid-Ion', at: [['O', -8, 0], ['H', 22, 0]], bd: [[0, 1]], lp: [[0, 270], [0, 180], [0, 90]], q: '−' },
  'NH4+': { f: '{NH4^+}', name: 'Ammonium-Ion', at: [['N', 0, 0], ['H', -22, -19], ['H', 22, -19], ['H', -22, 19], ['H', 22, 19]], bd: [[0, 1], [0, 2], [0, 3], [0, 4]], lp: [], q: '+' },
  'Cl-': { f: '{Cl^-}', name: 'Chlorid-Ion', at: [['Cl', 0, 0]], bd: [], lp: [[0, 0], [0, 90], [0, 180], [0, 270]], q: '−' },
  'Na+': { f: '{Na^+}', name: 'Natrium-Ion', at: [['Na', 0, 0]], bd: [], lp: [], q: '+' },
  CH4: { f: '{CH4}', name: 'Methan', at: [['C', 0, 0], ['H', -22, -19], ['H', 22, -19], ['H', -22, 19], ['H', 22, 19]], bd: [[0, 1], [0, 2], [0, 3], [0, 4]], lp: [] },
  HAc: { f: '{CH3COOH}', name: 'Essigsäure', at: [['X', -40, 14, 'CH₃'], ['C', -8, 4], ['O', -8, -30], ['O', 22, 18], ['H', 47, 4]], bd: [[0, 1], [1, 2, 1], [1, 3], [3, 4]], lp: [[2, 205], [2, 335], [3, 60], [3, 130]] },
  'Ac-': { f: '{CH3COO^-}', name: 'Acetat-Ion', at: [['X', -40, 14, 'CH₃'], ['C', -8, 4], ['O', -8, -30], ['O', 22, 18]], bd: [[0, 1], [1, 2, 1], [1, 3]], lp: [[2, 205], [2, 335], [3, 335], [3, 60], [3, 130]], q: '−' },
};
// Inneres eines Teilchens; tap = H-Atome als Schaltflächen
function teil(id, x = 0, y = 0, s = 1, tap = false) {
  const S = SP[id]; let g = `<g data-sp="${id}" transform="translate(${x} ${y}) scale(${s})">`;
  for (const [i, j, dbl] of S.bd) {
    const a = S.at[i], b = S.at[j], L = Math.hypot(b[1] - a[1], b[2] - a[2]), nx = -(b[2] - a[2]) / L * 3.5, ny = (b[1] - a[1]) / L * 3.5;
    for (const k of dbl ? [1, -1] : [0]) g += `<line x1="${a[1] + nx * k}" y1="${a[2] + ny * k}" x2="${b[1] + nx * k}" y2="${b[2] + ny * k}" stroke="#23324a" stroke-width="3.5"/>`;
  }
  for (const [i, w] of S.lp) {
    const a = S.at[i], r = RAD[a[0]] + 5, t = w * Math.PI / 180;
    g += `<rect x="-8" y="-1.8" width="16" height="3.6" rx="1.8" fill="#23324a" transform="translate(${(a[1] + r * Math.cos(t)).toFixed(1)} ${(a[2] + r * Math.sin(t)).toFixed(1)}) rotate(${w + 90})"/>`;
  }
  S.at.forEach(([e, ax, ay, lab], i) => {
    const hell = e === 'H' || e === 'X';
    const knopf = tap && e === 'H' ? ` class="hatom" data-i="${i}" role="button" tabindex="0" aria-label="H-Atom an ${S.name}"` : '';
    g += `<g${knopf}>${tap && e === 'H' ? `<circle cx="${ax}" cy="${ay}" r="20" fill="#fff" fill-opacity="0.01"/>` : ''}<circle cx="${ax}" cy="${ay}" r="${RAD[e]}" fill="${FARBE[e]}" stroke="#23324a" stroke-width="2"/><text x="${ax}" y="${ay + (lab ? 4 : 5)}" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="${lab ? 11 : e === 'H' ? 13 : 15}" fill="${hell ? '#23324a' : '#fff'}">${lab || e}</text></g>`;
  });
  if (S.q) { const mx = Math.max(...S.at.map((a) => a[1] + RAD[a[0]])), my = Math.min(...S.at.map((a) => a[2] - RAD[a[0]])); g += `<circle cx="${mx + 9}" cy="${my - 2}" r="9" fill="${S.q === '+' ? '#d7263d' : '#2458b8'}"/><text x="${mx + 9}" y="${my + 3}" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="15" fill="#fff">${S.q}</text>`; }
  return g + '</g>';
}
const spSvg = (id, w = 130, tap) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-72 -58 144 116" width="${w}" height="${Math.round(w * 116 / 144)}" role="${tap ? 'group' : 'img'}" aria-label="${SP[id].name}">${teil(id, 0, 0, 1, tap)}</svg>`;

// ---------------------------------------------------------------- Figuren
const NASE = { gelb: '#ffd43b', feucht: '#c9d94a', rot: '#ff2b2b' };
function rudi(nase = 'gelb', w = 220) {
  const n = NASE[nase];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 250" width="${w}" class="rudi" role="img" aria-label="Rentier Rudi, die Nase ist ${nase}">
  <g fill="none" stroke="#7a5230" stroke-width="9" stroke-linecap="round"><path d="M84 78 Q60 58 58 18 M62 48 Q42 46 34 28 M72 66 Q50 72 34 62"/><path d="M156 78 Q180 58 182 18 M178 48 Q198 46 206 28 M168 66 Q190 72 206 62"/></g>
  <path d="M64 108 Q26 88 16 112 Q34 136 70 126 Z M176 108 Q214 88 224 112 Q206 136 170 126 Z" fill="#a8713f" stroke="#5f3d20" stroke-width="3"/>
  <ellipse cx="120" cy="140" rx="64" ry="72" fill="#bb8149" stroke="#5f3d20" stroke-width="3"/>
  <ellipse cx="120" cy="178" rx="50" ry="40" fill="#e6c296"/>
  ${nase === 'rot' ? '<circle class="gluehen" cx="120" cy="160" r="36" fill="#ff2b2b" opacity=".35"/>' : ''}
  <g class="augen"><ellipse cx="96" cy="118" rx="13" ry="16" fill="#fff"/><ellipse cx="144" cy="118" rx="13" ry="16" fill="#fff"/><circle cx="99" cy="121" r="7" fill="#1b2438"/><circle cx="141" cy="121" r="7" fill="#1b2438"/><circle cx="101" cy="118" r="2.4" fill="#fff"/><circle cx="143" cy="118" r="2.4" fill="#fff"/></g>
  <circle class="nase" cx="120" cy="160" r="24" fill="${n}" stroke="#5f3d20" stroke-width="3"/><ellipse cx="111" cy="151" rx="7" ry="5" fill="#fff" opacity="${nase === 'gelb' ? '.35' : '.85'}"/>
  ${nase === 'feucht' ? '<path d="M138 178 q7 10 0 15 q-7 -5 0 -15" fill="#6cc3f5"/>' : ''}
  <path d="${nase === 'rot' ? 'M94 196 Q120 222 146 196' : nase === 'feucht' ? 'M100 203 Q120 210 140 203' : 'M100 208 Q120 194 140 208'}" fill="none" stroke="#5f3d20" stroke-width="4" stroke-linecap="round"/>
  <path d="M70 84 Q118 26 164 76 Q118 62 70 84Z" fill="#d7263d"/><path d="M118 44 Q168 26 186 66" fill="none" stroke="#d7263d" stroke-width="15" stroke-linecap="round"/><circle cx="188" cy="74" r="12" fill="#fff"/><path d="M66 88 Q118 58 170 82" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round"/></svg>`;
}
const pinguin = (w = 64) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 100" width="${w}" aria-hidden="true"><ellipse cx="28" cy="93" rx="12" ry="5" fill="#ff9f1c"/><ellipse cx="52" cy="93" rx="12" ry="5" fill="#ff9f1c"/><path d="M14 52 Q-2 66 8 78 L20 66Z M66 52 Q82 66 72 78 L60 66Z" fill="#16213a"/><ellipse cx="40" cy="56" rx="29" ry="37" fill="#1f2c4a"/><ellipse cx="40" cy="64" rx="20" ry="27" fill="#fff"/><circle cx="31" cy="38" r="7" fill="#fff"/><circle cx="49" cy="38" r="7" fill="#fff"/><circle cx="32" cy="39" r="3.4" fill="#111"/><circle cx="48" cy="39" r="3.4" fill="#111"/><path d="M33 47 L47 47 L40 55Z" fill="#ff9f1c"/><path d="M14 58 Q40 72 66 58 L66 66 Q40 80 14 66Z" fill="#d7263d"/><path d="M50 68 l10 18 l-10 2 l-7 -17Z" fill="#b71d31"/><path d="M20 22 Q38 -8 60 20Z" fill="#2a9d8f"/><path d="M18 24 Q40 12 62 23" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="40" cy="5" r="5" fill="#fff"/></svg>`;
const schneemann = (farbe, spiegel) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 150" class="smann" aria-hidden="true"><g ${spiegel ? 'transform="translate(120 0) scale(-1 1)"' : ''}><path d="M88 96 L114 70 M106 78 l10 2 M106 78 l0 -11" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/><path d="M30 96 L10 112" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/><circle cx="58" cy="112" r="36" fill="#fff" stroke="#bcd0e6" stroke-width="3"/><circle cx="58" cy="58" r="26" fill="#fff" stroke="#bcd0e6" stroke-width="3"/><circle cx="60" cy="52" r="3.6" fill="#1b2438"/><circle cx="76" cy="52" r="3.6" fill="#1b2438"/><path d="M70 58 L98 63 L70 67Z" fill="#ff8c1a"/><path d="M58 72 Q68 78 76 71" stroke="#1b2438" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M34 78 Q58 94 82 78 L82 88 Q58 102 34 88Z" fill="${farbe}"/><circle cx="60" cy="110" r="3.6" fill="#1b2438"/><circle cx="60" cy="126" r="3.6" fill="#1b2438"/><rect x="34" y="30" width="48" height="7" rx="3" fill="#1b2438"/><rect x="42" y="6" width="32" height="26" rx="3" fill="#1b2438"/><rect x="42" y="23" width="32" height="6" fill="${farbe}"/></g></svg>`;
const schlitten = (w = 130, nase) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 90" width="${w}" height="${Math.round(w * 0.6)}" aria-hidden="true"><path d="M14 78 H122 Q142 78 140 62" fill="none" stroke="#ffc857" stroke-width="6" stroke-linecap="round"/><path d="M40 64 V78 M100 64 V78" stroke="#ffc857" stroke-width="5"/><path d="M8 18 Q4 64 34 66 H112 Q136 64 134 34 Q118 44 100 40 H34 Q24 36 22 18Z" fill="#d7263d" stroke="#8e1526" stroke-width="3"/><path d="M8 18 q8 -8 15 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M36 40 Q28 6 62 8 Q94 4 92 40Z" fill="#8a5a2b"/><path d="M50 12 Q62 20 78 11" stroke="#ffc857" stroke-width="4" fill="none"/>${nase ? `<circle cx="138" cy="30" r="9" fill="${NASE[nase]}"/>` : ''}</svg>`;
