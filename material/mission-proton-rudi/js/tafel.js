// Beamerseite: Schlittenrennen der Teams, Klassenziel und Top 5
'use strict';
const PRO_TEAM = 4500; // Klassenziel in Punkten je Team
const MAX_P = 7250, SPEICHER = 'mpx-tafel-' + RAUM, heute = new Date().toLocaleDateString('de-DE');
let T = new Map(), weg = new Set(), jubel = false;
try { const s = JSON.parse(localStorage.getItem(SPEICHER)); if (s && s.tag === heute) { T = new Map(s.t); weg = new Set(s.weg); jubel = s.jubel; } } catch { /* neu */ }
const merken = () => { try { localStorage.setItem(SPEICHER, JSON.stringify({ tag: heute, t: [...T], weg: [...weg], jubel })); } catch { /* egal */ } };
const stufe = (t) => t.f.filter(Boolean).length;
const reihen = new Map();

// Nur Werte annehmen, die das Spiel selbst erzeugen kann (Namen kommen als Nummern, nie als Text)
function pruefen(m) {
  const ganz = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
  if (m.t !== 's' || typeof m.id !== 'string' || !/^[a-z0-9]{8,24}$/.test(m.id) || weg.has(m.id)) return null;
  if (!Array.isArray(m.n) || m.n.length !== 3 || ![NAME_A, NAME_B, NAME_C].every((l, i) => ganz(m.n[i], 0, l.length - 1))) return null;
  if (!ganz(m.p, 0, MAX_P) || !Array.isArray(m.f) || m.f.length !== SPIELE.length || !m.f.every((x) => ganz(x, 0, 3))) return null;
  return { n: m.n, p: m.p, f: m.f, z: m.z === 1 };
}
function empfang(m) {
  const t = pruefen(m);
  if (!t) return;
  const alt = T.get(m.id);
  if (!alt && T.size >= 40) return;
  T.set(m.id, t); merken();
  const nm = `<b>${teamName(t.n)}</b>`;
  if (!alt) toast(`🛷 ${nm} ist am Start`);
  else {
    SPIELE.forEach((s, i) => { if (t.f[i] && !alt.f[i]) toast(`${s.i} ${nm} hat „${s.t}“ geschafft`, 'gold'); });
    if (t.z && !alt.z) { toast(`🔴 ${nm} hat Rudis Nase gerettet!`, 'gold'); konfetti(140); ton('jingle'); }
  }
  malen();
}
function reihe(id) {
  const name = teamName(T.get(id).n);
  return h('li', { class: 'bahn' }, h('b', { class: 'tname' }, name),
    h('div', { class: 'strecke' }, ...SPIELE.map((s, i) => h('i', { class: 'halt', style: `left:${(i + 1) / 7 * 100}%` })), h('span', { class: 'gefaehrt', html: schlitten(58) }), h('span', { class: 'ziel' })),
    h('button', { type: 'button', class: 'raus', 'aria-label': `${name} von der Tafel nehmen`, title: 'Von der Tafel nehmen', onclick: () => { weg.add(id); T.delete(id); merken(); malen(); } }, '×'));
}
function malen() {
  const L = $('#bahnen');
  for (const [id, r] of reihen) if (!T.has(id)) { r.remove(); reihen.delete(id); }
  for (const [id, t] of T) {
    let r = reihen.get(id);
    if (!r) { r = reihe(id); reihen.set(id, r); L.append(r); void r.offsetWidth; }
    const n = stufe(t);
    $('.tname', r).textContent = teamName(t.n);
    $('.gefaehrt', r).style.left = `${(t.z ? 7 : n) / 7 * 100}%`;
    $$('.halt', r).forEach((x, i) => x.classList.toggle('an', i < n));
    r.classList.toggle('fertig', t.z);
    const z = $('.ziel', r), farbe = t.z ? 'rot' : 'gelb';
    if (z.dataset.f !== farbe) { z.dataset.f = farbe; z.innerHTML = rudi(farbe, 40); }
    r.setAttribute('aria-label', `${teamName(t.n)}: ${n} von 6 Spielen${t.z ? ', Finale geschafft' : ''}`);
  }
  const doppelt = T.size > 14;
  L.classList.toggle('doppelt', doppelt); L.style.setProperty('--n', Math.max(8, doppelt ? Math.ceil(T.size / 2) : T.size));
  $('#leer').hidden = T.size > 0;
  const ges = [...T.values()].reduce((a, t) => a + t.p, 0), ziel = Math.max(4, T.size) * PRO_TEAM, q = Math.min(1, ges / ziel);
  $('#balken i').style.width = `${q * 100}%`; $('#balken').setAttribute('aria-valuenow', Math.round(q * 100));
  $('#summe').textContent = `${zahl(ges)} von ${zahl(ziel)} Punkten`;
  if (q >= 1 && !jubel) { jubel = true; merken(); konfetti(200); ton('lied'); toast('🎁 Klassenziel geschafft! Der Geschenkesack ist voll.', 'gold'); }
  const top = [...T.values()].filter((t) => t.p > 0).sort((a, b) => b.p - a.p).slice(0, 5);
  $('#top').replaceChildren(...(top.length ? top.map((t) => h('li', {}, h('b', {}, zahl(t.p)), h('span', {}, teamName(t.n)))) : [h('li', { class: 'nix' }, 'Noch keine Punkte')]));
}

const K = liveKanal({ msg: empfang, status(ok) { const s = $('#status'); s.className = ok ? 'ok' : ''; s.textContent = ok ? 'Live verbunden' : 'Keine Verbindung, neuer Versuch läuft'; if (ok) setTimeout(() => K.sende({ t: 'hallo' }), 200); } });
$('#leeren').onclick = () => {
  const d = fenster(h('h2', {}, 'Tafel leeren?'), h('p', {}, 'Alle Teams verschwinden. Teams, die gerade spielen, tauchen mit ihrem aktuellen Stand gleich wieder auf.'),
    h('div', { class: 'zwei' }, h('button', { type: 'button', class: 'btn klein hell', onclick: () => d.close() }, 'Abbrechen'),
      h('button', { type: 'button', class: 'btn klein rot', onclick: () => { T.clear(); weg.clear(); jubel = false; merken(); malen(); d.close(); K.sende({ t: 'hallo' }); } }, 'Leeren')));
};
$('#voll').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.());
const tonKnopf = () => { $('#ton').textContent = S.ton ? '🔔' : '🔕'; };
$('#ton').onclick = () => { S.ton = !S.ton; sichern(); tonKnopf(); ton('ok'); }; tonKnopf();
// Bildschirm wach halten, wo der Browser es erlaubt
const wach = () => { if (!document.hidden) navigator.wakeLock?.request('screen').catch(() => {}); };
document.addEventListener('visibilitychange', wach); wach();
if (RAUM !== '10b') { $('#qr').hidden = true; $('#adresse').textContent = `hopfllg.github.io/mission-proton-weihnachten/?r=${RAUM}`; }
malen();
