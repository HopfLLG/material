// Ansichten: Start, Nordpol-Labor (Übersicht), Spiel, Ergebnis, Finale, Urkunde
'use strict';
const M = $('#main');
const alle = new URLSearchParams(location.search).has('alle');
let beamer = false; // Live-Verbindung steht
const NOETIG = 4; // so viele Spiele öffnen das Finale
const geschafft = () => SPIELE.filter((s) => S.best[s.id]).length;
const finaleOffen = () => alle || geschafft() >= NOETIG;
const sterne = (n) => `<span class="sterne" role="img" aria-label="${n} von 3 Sternen">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'an' : ''}">★</i>`).join('')}</span>`;
const zeige = (kl, ...k) => { M.className = kl; M.replaceChildren(...k); scrollTo(0, 0); };
const gehe = (z) => { if (location.hash === z) route(); else location.hash = z; };
const wuerfel = () => [NAME_A, NAME_B, NAME_C].map((l) => Math.floor(Math.random() * l.length));
const neueId = () => Array.from({ length: 16 }, () => pick([...'abcdefghijklmnopqrstuvwxyz0123456789'])).join('');

// ---------------------------------------------------------------- Start
function vStart() {
  let name = S.n || wuerfel(), g = S.g || 2, taps = 0;
  const feld = h('b', { class: 'elfname' }, teamName(name));
  const r = h('button', { type: 'button', class: 'rudiknopf', 'aria-label': 'Rudi anstupsen', html: rudi(S.best.finale ? 'rot' : 'gelb', 230) });
  r.onclick = () => {
    r.classList.remove('stups'); void r.offsetWidth; r.classList.add('stups'); ton('hopp');
    if (++taps === 5 && !S.hid.includes('rudi')) { toast('🤧 Haaaatschi! Da fliegt etwas aus Rudis Nase …'); fund('rudi'); }
  };
  const rollen = h('p', { class: 'rollen', 'aria-live': 'polite' });
  const knoepfe = [2, 3].map((k) => h('button', { type: 'button', onclick: () => { g = k; zeigG(); ton('tick'); } }, k === 2 ? 'Zu zweit' : 'Zu dritt'));
  const zeigG = () => {
    knoepfe.forEach((b, i) => b.setAttribute('aria-pressed', i + 2 === g));
    rollen.innerHTML = 'Verteilt schnell die Farben: ' + WICHTEL.slice(0, g).map(([n, f]) => `<span class="wfarbe" style="--w:${f}"><i></i>${n}</span>`).join(' ');
  };
  zeigG();
  zeige('start',
    h('section', { class: 'held' },
      h('div', { class: 'heldtext' },
        h('h1', {}, 'Rudis Nase ist aus!'),
        h('p', { class: 'gross' }, 'Heute Nacht soll der Schlitten starten, aber Rentier Rudi leuchtet nicht mehr. Seine Nase ist mit Universalindikator beschichtet. Und jetzt ist sie trocken und gelb. Bringt sie wieder zum Leuchten!'),
        h('div', { class: 'ausweis' }, h('b', {}, 'Ein Gerät pro Team. Wie viele seid ihr?'), h('div', { class: 'groesse', role: 'group', 'aria-label': 'Teamgröße' }, ...knoepfe), rollen, h('small', {}, 'Euer Teamname'), feld,
          h('button', { type: 'button', class: 'btn klein hell', onclick: () => { name = wuerfel(); feld.textContent = teamName(name); feld.classList.remove('pop'); void feld.offsetWidth; feld.classList.add('pop'); ton('tick'); } }, '🎲 Neuer Name')),
        h('button', { type: 'button', class: 'btn gross rot', onclick: () => { S.n = name; S.g = g; S.id = S.id || neueId(); sichern(); kopf(); ton('jingle'); gehe('#/haus'); } }, S.n ? 'Weiterspielen' : 'Mission starten')),
      h('div', { class: 'heldbild' }, r,
        h('aside', { class: 'mitspielen' }, h('img', { src: 'img/qr.svg', alt: 'QR-Code zum Spiel', width: 170, height: 170 }),
          h('p', {}, h('b', {}, 'Mitspielen'), h('br'), 'hopfllg.github.io/', h('br'), 'mission-proton-', h('br'), 'weihnachten')))));
}

// ---------------------------------------------------------------- Nordpol-Labor: Fenster gehen an
function vHaus() {
  const p = summe(), [, rn, ri] = rang(p), nx = RAENGE.find((r) => r[0] > p), g = geschafft(), off = finaleOffen();
  const fensterL = SPIELE.map((s) => {
    const b = S.best[s.id];
    return h('a', { href: `#/spiel/${s.id}`, class: 'fenst' + (b ? ' an' : '') }, h('span', { class: 'fi', 'aria-hidden': 'true' }, s.i), h('b', {}, s.t), h('small', {}, s.k),
      h('span', { class: 'fs', html: b ? `${sterne(b.stars)} ${zahl(b.pts)}` : 'Noch dunkel' }));
  });
  const tuer = off
    ? h('a', { href: '#/finale', class: 'tuer offen' }, h('span', { html: rudi(S.best.finale ? 'rot' : 'gelb', 84) }), h('span', {}, h('b', {}, S.best.finale ? 'Rudi leuchtet! Noch einmal?' : 'Finale: Rette Rudis Nase'), h('small', {}, 'Die Tür ist offen. Rudi wartet.')))
    : h('div', { class: 'tuer' }, h('span', { class: 'fi', 'aria-hidden': 'true' }, '🔒'), h('span', {}, h('b', {}, 'Finale: Rette Rudis Nase'), h('small', {}, `Bringt ${NOETIG} Fenster zum Leuchten (${g} von ${NOETIG})`)));
  zeige('haus',
    h('section', { class: 'stand' }, h('div', {}, h('small', {}, teamName(S.n)), h('b', {}, `${ri} ${rn}`)), h('p', {}, nx ? `Noch ${zahl(nx[0] - p)} Punkte bis „${nx[1]}“` : 'Höher geht es am Nordpol nicht.')),
    h('section', { class: 'gebaeude' }, h('div', { class: 'mond', 'aria-hidden': 'true' }), versteck('mond', 'v1'), h('div', { class: 'schornstein' }, versteck('schornstein', 'v2')),
      h('div', { class: 'dach' }, h('h1', {}, 'Nordpol-Labor')), h('div', { class: 'wand' }, h('div', { class: 'fensterreihe' }, ...fensterL), tuer)),
    h('section', { class: 'fuss' }, h('p', {}, `Versteckte Protonen: ${S.hid.length} von 5. Manche sitzen in diesem Haus, andere tauchen erst beim Spielen auf.`), h('p', { class: 'beamer' + (beamer ? ' ok' : '') }, beamer ? BEAMER_AN : BEAMER_AUS),
      h('div', { class: 'zwei' }, S.best.finale ? h('a', { class: 'btn klein hell', href: '#/urkunde' }, 'Urkunde ansehen') : null, h('a', { class: 'btn klein hell', href: '#/start' }, 'Zu Rudi'), h('button', { type: 'button', class: 'btn klein hell', onclick: neustart }, 'Neu anfangen'))));
}
function neustart() {
  const d = fenster(h('h2', {}, 'Alles löschen?'), h('p', {}, 'Punkte, Sterne und gefundene Protonen auf diesem Gerät sind dann weg.'),
    h('div', { class: 'zwei' }, h('button', { type: 'button', class: 'btn klein hell', onclick: () => d.close() }, 'Behalten'),
      h('button', { type: 'button', class: 'btn klein rot', onclick: () => { d.close(); { const id = S.id; S = leer(S.ton); S.id = id; } sichern(); gehe('#/start'); } }, 'Löschen')));
}

// ---------------------------------------------------------------- Spiel und Ergebnis
function vSpiel(id) {
  const s = SPIELE.find((x) => x.id === id);
  if (!s) return gehe('#/haus');
  const b = S.best[id];
  zeige('spiel', h('section', { class: 'karte intro' }, h('div', { class: 'gi', 'aria-hidden': 'true' }, s.i), h('h1', {}, s.t), h('p', { html: rich(s.wie) }), h('p', { class: 'regel' }, 'Gerät in die Mitte. Erst einigen, dann tippen. Oben steht, wer dran ist.'),
    b ? h('p', { class: 'rekord', html: `Euer Rekord: ${zahl(b.pts)} Punkte ${sterne(b.stars)}` }) : null,
    h('div', { class: 'zwei' }, h('a', { class: 'btn hell', href: '#/haus' }, 'Zurück'), h('button', { type: 'button', class: 'btn gruen', onclick: () => los(s) }, 'Los geht’s!'))));
}
function los(s) {
  const L = neuesLeben(), box = h('section', { class: 'karte brett b-' + s.id }, h('div', { class: 'dran', 'aria-live': 'polite' }));
  S.start = (S.start || 0) + 1; sichern();
  zeige('spiel', box);
  s.fn(box, L, (e) => { if (L.an) ergebnis(s, e); });
}
function werten(id, e) {
  const alt = S.best[id], neu = !alt || e.pts > alt.pts;
  S.best[id] = { pts: neu ? e.pts : alt.pts, stars: Math.max(e.stars, alt?.stars || 0) };
  sichern(); kopf();
  return neu && !!alt;
}
function ergebnis(s, e) {
  neuesLeben();
  const vorR = rang()[1], vorF = finaleOffen(), rekord = werten(s.id, e), neuR = rang();
  ton('jingle'); if (e.stars === 3) konfetti();
  const bonbon = h('button', { type: 'button', class: 'bonbon', onclick: () => {
    ton('knall'); konfetti(40); const n = S.witz++; sichern();
    const w = h('blockquote', { class: 'witz' }, h('p', {}, WITZE[n % WITZE.length])); if (n >= 2) { const v = versteck('witz', 'im'); if (v) w.append(v); } bonbon.replaceWith(w);
  } }, h('span', { 'aria-hidden': 'true' }, '🍬'), 'Knallbonbon ziehen');
  zeige('spiel', h('section', { class: 'karte ergebnis' }, h('div', { class: 'grosssterne', html: sterne(e.stars) }), h('h1', {}, `${zahl(e.pts)} Punkte`),
    rekord ? h('p', { class: 'rekord' }, 'Neuer Rekord!') : null, h('p', {}, e.info),
    neuR[1] !== vorR ? h('p', { class: 'aufstieg' }, `${neuR[2]} Befördert: ${neuR[1]}`) : null,
    !vorF && finaleOffen() ? h('p', { class: 'aufstieg' }, '🚪 Die Tür zum Finale ist offen!') : null,
    e.merke.length ? h('div', { class: 'merken' }, h('b', {}, 'Für den nächsten Versuch:'), h('ul', {}, ...e.merke.slice(0, 3).map((m) => h('li', { html: rich(m) })))) : null,
    h('div', {}, bonbon),
    h('div', { class: 'zwei' }, h('button', { type: 'button', class: 'btn hell', onclick: () => los(s) }, 'Nochmal spielen'), h('a', { class: 'btn gruen', href: '#/haus' }, 'Zum Labor'))));
}

// ---------------------------------------------------------------- Finale: Versuch mit feuchtem und trockenem Indikator
function vFinale() {
  if (!finaleOffen()) return gehe('#/haus');
  const L = neuesLeben(), weg = new Set();
  let nass = false, fehl = 0, zu = false;
  const bild = h('div', { class: 'nasebild', html: rudi('gelb', 200) }), text = h('div', { class: 'antwort', 'aria-live': 'polite' }), regal = h('div', { class: 'regal' });
  const box = h('section', { class: 'karte brett finale' }, h('h1', {}, 'Rette Rudis Nase'), h('p', { class: 'auftrag' }, 'Die Nase ist trocken und gelb. Zwei Dinge aus dem Regal bringen sie zum Leuchten. Einigt euch: Die Reihenfolge zählt!'), bild, text, regal);
  zeige('spiel', box);
  const sag = (html, gut) => { text.innerHTML = `<div class="${gut ? 'gut' : 'falsch'}">${rich(html)}</div>`; };
  for (const x of REGAL) { const b = h('button', { type: 'button', class: 'ding', html: `<i aria-hidden="true">${x.i}</i><span>${rich(x.t)}</span>`, onclick: () => nimm(x, b) }); regal.append(b); }

  function nimm(x, b) {
    if (zu) return;
    bild.classList.remove('stups'); void bild.offsetWidth; bild.classList.add('stups');
    if (x.id === 'wasser') {
      nass = true; ton('platsch'); bild.innerHTML = rudi('feucht', 200); b.disabled = true;
      return sag('<b>Die Nase ist feucht!</b> Jetzt sitzen dort Wasser-Moleküle und warten. Worauf eigentlich?', true);
    }
    if (x.id === 'hcl') {
      if (!nass) { fehl++; ton('bad'); return sag('<b>Nichts passiert.</b> {HCl} will sein Proton verschenken, aber auf der trockenen Nase nimmt es keiner. Das kennt ihr vom trockenen Indikatorpapier.'); }
      zu = true; ton('hopp'); sag('<b>Es kribbelt!</b> {HCl}-Moleküle treffen auf Wasser-Moleküle. Wir zoomen ganz nah heran …', true);
      return L.nach(zoom, ruhig ? 600 : 1900);
    }
    ton('bad'); if (!weg.has(x.id)) { weg.add(x.id); fehl++; } b.disabled = true; sag(x.r);
  }
  const zoomBild = (a, b, tap) => `<svg viewBox="0 0 520 220" role="group" aria-label="${SP[a].name} und ${SP[b].name}">${teil(a, 130, 105, 1.7, tap)}${teil(b, 385, 100, 1.7, tap)}<text x="130" y="205" text-anchor="middle" class="ztxt">${SP[a].name}</text><text x="385" y="205" text-anchor="middle" class="ztxt">${SP[b].name}</text></svg>`;
  function zoom() {
    const st = h('div', { class: 'zoom', html: zoomBild('HCl', 'H2O', true) }), t = h('div', { class: 'antwort', 'aria-live': 'polite' });
    let durch = false;
    box.replaceChildren(h('h1', {}, 'Ganz nah auf Rudis Nase'), h('p', { class: 'auftrag' }, 'Tippt auf das H-Atom, das als Proton hinüberspringt.'), st, t);
    $$('.hatom', st).forEach((a) => {
      const go = () => {
        if (durch) return;
        if (a.closest('[data-sp]').dataset.sp !== 'HCl') { fehl++; ton('bad'); t.innerHTML = `<div class="falsch">${rich('<b>Das bleibt sitzen.</b> Das Wasser-Molekül hat freie Elektronenpaare (die Striche) und fängt hier. Wer wirft?')}</div>`; return; }
        durch = true; ton('hopp'); a.classList.add('fliegt');
        L.nach(() => { ton('ok'); st.innerHTML = zoomBild('Cl-', 'H3O+'); frage(t); }, ruhig ? 20 : 950);
      };
      a.addEventListener('click', go);
      a.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
  }
  function frage(t) {
    $('.auftrag', box).innerHTML = rich('{HCl} + {H2O} → {Cl^-} + {H3O^+}<br><b>Letzte Frage: Warum wird die Nase jetzt rot?</b>');
    const O = mix([['Weil {H3O^+}-Ionen entstanden sind. Sie färben den Indikator rot.', null], ['Weil Chlorid-Ionen rot sind.', 'Chlorid-Ionen sind farblos. Schaut auf das andere Teilchen.'], ['Weil Rudi sich so freut.', 'Süß, aber Freude hat keinen pH-Wert.']]);
    t.replaceChildren(h('div', { class: 'wahl' }, ...O.map(([x, f]) => h('button', { type: 'button', class: 'btn hell', html: `<span>${rich(x)}</span>`, onclick(e) { if (!f) return abflug(); fehl++; ton('bad'); e.currentTarget.disabled = true; toast(f, 'rot'); } }))));
  }
  function abflug() {
    werten('finale', { pts: Math.max(400, 1000 - fehl * 100), stars: fehl <= 1 ? 3 : fehl <= 3 ? 2 : 1 }); ton('lied'); konfetti(160);
    zeige('abflug', h('div', { class: 'szene' }, h('div', { class: 'grossmond' }), h('div', { class: 'flieger', html: `<span>${schlitten(150)}</span><span>${rudi('rot', 130)}</span>` })), h('h1', {}, 'Rudi leuchtet!'),
      h('p', { class: 'gross' }, 'Der Schlitten hebt ab, Weihnachten ist gerettet. Und alles nur, weil ein paar Protonen den Besitzer gewechselt haben.'),
      h('p', { class: 'warnung' }, 'Nur im Spiel! Chlorwasserstoff ist ätzend. An echte Nasen gehört höchstens ein Taschentuch.'),
      h('a', { class: 'btn gross rot', href: '#/urkunde' }, 'Zur Urkunde'));
  }
}

// ---------------------------------------------------------------- Urkunde
function vUrkunde() {
  if (!S.best.finale) return gehe('#/haus');
  const [, rn, ri] = rang(), st = Object.values(S.best).reduce((a, b) => a + b.stars, 0), zeile = (a, b) => h('div', {}, h('dt', {}, a), h('dd', {}, b));
  zeige('urk', h('section', { class: 'urkunde' }, h('div', { html: rudi('rot', 130) }), h('small', {}, 'Nordpol-Labor, Abteilung Leuchtnasen'), h('h1', {}, teamName(S.n)), h('p', {}, 'hat Rudis Nase gerettet und trägt ab sofort den Titel:'), h('p', { class: 'titel' }, `${ri} ${rn}`),
    h('dl', {}, zeile('Punkte', zahl(summe())), zeile('Sterne', `${st} von 21`), zeile('Protonen', `${S.hid.length} von 5`)), h('p', { class: 'gruss' }, 'Frohe Weihnachten, liebe 10b!')),
  h('div', { class: 'zwei' }, h('a', { class: 'btn hell', href: '#/haus' }, 'Punkte verbessern'), h('button', { type: 'button', class: 'btn rot', onclick: () => { konfetti(); ton('lied'); } }, 'Noch mal feiern')));
}

const BEAMER_AN = 'Mit dem Beamer verbunden', BEAMER_AUS = 'Ohne Beamer-Verbindung, das Spiel läuft trotzdem';

// ---------------------------------------------------------------- Navigation
function route() {
  neuesLeben(); $$('dialog').forEach((d) => d.close()); kopf();
  const [, a, b] = location.hash.split('/');
  if (!S.n || !S.g || !S.id) return vStart();
  ({ haus: vHaus, finale: vFinale, urkunde: vUrkunde, spiel: () => vSpiel(b) }[a] || vStart)();
}
$('#ton').addEventListener('click', () => { S.ton = !S.ton; sichern(); kopf(); ton('ok'); });
addEventListener('hashchange', route);
route();
LIVE = liveKanal({
  msg(m) { if (m.t === 'hallo') melden(Math.random() * 1500); },
  status(ok) { beamer = ok; const e = $('.beamer'); if (e) { e.classList.toggle('ok', ok); e.textContent = ok ? BEAMER_AN : BEAMER_AUS; } if (ok) melden(); },
});
setInterval(() => { if (!document.hidden) melden(Math.random() * 3000); }, 25000);
