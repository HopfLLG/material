// Die sechs Mini-Spiele. Jedes: fn(box, L, fertig); fertig({ pts 0–1000, stars 1–3, info, merke: [] })
'use strict';
const leiste = (box, txt) => { const l = h('div', { class: 'leiste' }), a = h('span', {}, txt || ''), b = h('b', { class: 'serie' }), c = h('span', {}); l.append(a, b, c); box.append(l); return { a, b, c, serie(n) { b.textContent = n >= 3 ? `🔥 ${n}er-Serie` : ''; b.classList.toggle('an', n >= 3); } }; };
// Anzeige, welcher Wichtel gerade am Gerät dran ist
const dranWer = (k) => WICHTEL[(S.start + k) % (S.g || 2)];
function dran(k) {
  const e = $('.dran'); if (!e) return;
  const [n, f] = dranWer(k); if (e.dataset.n === n) return;
  e.dataset.n = n; e.style.setProperty('--w', f); e.innerHTML = `<i></i>Wichtel ${n} ist dran`;
  e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop');
}
const tempo = (t0) => Math.max(0, Math.round(20 * (1 - (performance.now() - t0) / 7000)));

// ================================================================ 1 Elfen-Funk: wischen
function spielFunk(box, L, fertig) {
  const W = mix([...mix(FUNK.filter((x) => x[1])).slice(0, 6), ...mix(FUNK.filter((x) => !x[1])).slice(0, 6)]);
  let i = 0, ok = 0, serie = 0, pts = 0, t0, zu = false; const merke = [];
  const l = leiste(box), feld = h('div', { class: 'stapel', 'aria-live': 'polite' });
  const bQ = h('button', { type: 'button', class: 'btn rot', onclick: () => wahl(false) }, '← Quatsch'), bW = h('button', { type: 'button', class: 'btn gruen', onclick: () => wahl(true) }, 'Stimmt →');
  box.append(feld, h('div', { class: 'zwei' }, bQ, bW));
  let karte;
  function neu() {
    if (i >= W.length) return fertig({ pts: pts + (ok === 12 ? 40 : 0), stars: ok >= 11 ? 3 : ok >= 8 ? 2 : 1, info: `${ok} von 12 Funksprüchen richtig`, merke });
    zu = false; dran(Math.floor(i / 2)); t0 = performance.now(); bQ.disabled = bW.disabled = false;
    l.a.textContent = `Funkspruch ${i + 1} von 12`; l.serie(serie); l.c.textContent = `✔ ${ok}`;
    karte = h('div', { class: 'funk rein' }, h('span', { class: 'fkopf' }, '📻 Elfen-Funk'), h('p', { html: rich(W[i][0]) }));
    feld.replaceChildren(karte); ziehen(karte);
  }
  function ziehen(k) {
    let x0 = null, dx = 0;
    k.addEventListener('pointerdown', (e) => { if (zu) return; x0 = e.clientX; dx = 0; k.classList.remove('rein'); k.setPointerCapture(e.pointerId); k.style.transition = 'none'; });
    k.addEventListener('pointermove', (e) => { if (x0 == null) return; dx = e.clientX - x0; k.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; k.dataset.dir = dx > 40 ? 'ja' : dx < -40 ? 'nein' : ''; });
    const los = () => { if (x0 == null) return; x0 = null; k.style.transition = ''; if (Math.abs(dx) > 80) wahl(dx > 0); else { k.style.transform = ''; k.dataset.dir = ''; } };
    k.addEventListener('pointerup', los); k.addEventListener('pointercancel', los);
  }
  function wahl(ja) {
    if (zu || i >= W.length) return; zu = true; bQ.disabled = bW.disabled = true;
    const [txt, wahr, ex] = W[i], r = ja === wahr;
    karte.dataset.dir = ja ? 'ja' : 'nein'; karte.style.transform = `translateX(${ja ? 130 : -130}%) rotate(${ja ? 24 : -24}deg)`;
    if (r) { ok++; serie++; pts += 60 + tempo(t0); ton('ok'); } else { serie = 0; ton('bad'); merke.push(ex); }
    i++;
    const weiter = h('button', { type: 'button', class: 'btn klein', onclick: () => neu() }, 'Weiter'), aus = h('div', { class: 'antwort' });
    aus.replaceChildren(h('div', { class: r ? 'gut' : 'falsch', html: `<b>${r ? pick(['Richtig!', 'Ho ho ho, stimmt!', 'Keks verdient!', 'Volltreffer!']) : wahr ? 'Das hätte gestimmt.' : 'Das war Elfen-Quatsch.'}</b> ${rich(ex)}` }), weiter);
    L.nach(() => { feld.replaceChildren(aus); weiter.focus({ preventScroll: true }); }, ruhig ? 10 : 260);
  }
  L.auf(document, 'keydown', (e) => { if (e.key === 'ArrowLeft') wahl(false); if (e.key === 'ArrowRight') wahl(true); });
  neu();
}

// ================================================================ 2 Protonen-Schneeballschlacht
function spielSchnee(box, L, fertig) {
  const arten = ['don', 'don', 'akz', 'don', 'wird', 'akz', 'wird', 'don', 'akz', 'wird', 'akz', 'wird'], R = [...mix(REAKTIONEN), ...mix(REAKTIONEN), ...mix(REAKTIONEN).slice(0, 2)];
  let i = 0, ok = 0, serie = 0, pts = 0, t0; const merke = [];
  const l = leiste(box), frage = h('h2', { class: 'frage' }), arena = h('div', { class: 'arena' }), aus = h('div', { class: 'antwort', 'aria-live': 'polite' }); box.append(frage, arena, aus);
  const nm = (x) => rich(SP[x].f);
  const erkl = (r) => `${nm(r.don)} wirft das Proton: Protonendonator, also Säure. ${nm(r.akz)} fängt es mit einem freien Elektronenpaar: Protonenakzeptor, also Base.`;
  function neu() {
    if (i >= 12) return fertig({ pts: pts + (ok === 12 ? 40 : 0), stars: ok >= 11 ? 3 : ok >= 8 ? 2 : 1, info: `${ok} von 12 Runden richtig`, merke: [...new Set(merke)] });
    const r = R[i], art = arten[i]; dran(Math.floor(i / 2)); t0 = performance.now(); aus.innerHTML = '';
    l.a.textContent = `Runde ${i + 1} von 12`; l.serie(serie); l.c.textContent = `✔ ${ok}`;
    if (art === 'wird') {
      const vomDon = Math.random() < .5, x = vomDon ? r.don : r.akz, y = vomDon ? r.pd : r.pa;
      frage.innerHTML = `${nm(x)} hat einen Protonen-Schneeball <b>${vomDon ? 'geworfen' : 'gefangen'}</b>. Was ist es jetzt?`;
      const andere = mix(['H3O+', 'OH-', 'NH4+', 'Cl-', 'H2O'].filter((z) => z !== y && z !== x)).slice(0, 2);
      arena.className = 'arena drei';
      arena.replaceChildren(...mix([y, ...andere]).map((z) => { const b = h('button', { type: 'button', class: 'teilkarte', html: `${spSvg(z, 118)}<span>${nm(z)}</span><small>${SP[z].name}</small>` }); b.onclick = () => ende(z === y, b, arena.querySelector(`[data-z="${y}"]`), `${nm(x)} ${vomDon ? 'gibt {H^+} ab' : 'nimmt {H^+} auf'} und wird zu ${nm(y)}. Die Ladung ändert sich um eins ${vomDon ? 'ins Negative' : 'ins Positive'}.`, null, r); b.dataset.z = z; return b; }));
    } else {
      frage.innerHTML = art === 'don' ? 'Wer <b>wirft</b> den Protonen-Schneeball? <small>(Protonendonator)</small>' : 'Wer <b>fängt</b> den Protonen-Schneeball? <small>(Protonenakzeptor)</small>';
      const seiten = mix([r.don, r.akz]), ziel = art === 'don' ? r.don : r.akz;
      arena.className = 'arena duell';
      arena.replaceChildren(...seiten.map((z, k) => { const b = h('button', { type: 'button', class: 'werfer', 'data-z': z, html: `<span class="schild">${spSvg(z, 128)}<b>${nm(z)}</b><small>${SP[z].name}</small></span>${schneemann(k ? '#2a9d8f' : '#d7263d', k === 1)}` }); b.onclick = () => ende(z === ziel, b, arena.querySelector(`[data-z="${ziel}"]`), erkl(r), r, r); return b; }));
    }
  }
  function ende(r, b, richtigB, ex, wurf, rk) {
    arena.querySelectorAll('button').forEach((x) => { x.disabled = true; });
    richtigB.classList.add('richtig'); if (!r) b.classList.add('daneben');
    if (r) { ok++; serie++; pts += 60 + tempo(t0); ton('ok'); } else { serie = 0; ton('bad'); merke.push(ex); }
    if (wurf) {
      const A = arena.getBoundingClientRect(), v = arena.querySelector(`[data-z="${rk.don}"]`).getBoundingClientRect(), z = arena.querySelector(`[data-z="${rk.akz}"]`).getBoundingClientRect(), ball = h('i', { class: 'ball' }, 'H⁺'); arena.append(ball);
      const x1 = v.left + v.width / 2 - A.left - 19, x2 = z.left + z.width / 2 - A.left - 19, y1 = v.height * .62, y2 = z.height * .3;
      ball.animate([{ transform: `translate(${x1}px,${y1}px)` }, { transform: `translate(${(x1 + x2) / 2}px,${y2 - 60}px) scale(1.25)` }, { transform: `translate(${x2}px,${y2}px)` }], { duration: ruhig ? 1 : 650, easing: 'ease-in-out', fill: 'forwards' });
      L.nach(() => {
        ton('knall'); ball.textContent = '💥';
        for (const [von, zu] of [[rk.don, rk.pd], [rk.akz, rk.pa]]) { const s = arena.querySelector(`[data-z="${von}"] .schild`); if (s) { s.innerHTML = `${spSvg(zu, 128)}<b>${nm(zu)}</b><small>${SP[zu].name}</small>`; s.classList.add('neu'); } }
        L.nach(() => ball.remove(), 350);
      }, ruhig ? 10 : 640);
    }
    i++; const w = h('button', { type: 'button', class: 'btn klein', onclick: neu }, i < 12 ? 'Nächste Runde' : 'Zum Ergebnis');
    aus.replaceChildren(h('div', { class: r ? 'gut' : 'falsch', html: `<b>${r ? pick(['Platsch, Treffer!', 'Richtig!', 'Schneeball-Profi!']) : 'Plopp, daneben!'}</b> ${rich(ex)}` }), w);
    w.focus({ preventScroll: true });
  }
  neu();
}

// ================================================================ 3 Pinguin-Hüpfen: Verdünnen
function spielPinguin(box, L, fertig) {
  const F = [10, 100, 1000], runden = [];
  for (let r = 0; r < 9; r++) {
    const k = r < 3 ? 1 + (r % 2) : 1 + Math.floor(Math.random() * 3), a = 1 + Math.floor(Math.random() * (6 - k)), b = a + k, rueck = r === 5 || r === 7;
    const ziel = rueck ? a : b, nah = mix([ziel - 1, ziel + 1, rueck ? b : a, rueck ? a + 2 * k : Math.max(0, a - k), ziel + 2].filter((x, j, arr) => x !== ziel && x >= 0 && x <= 9 && arr.indexOf(x) === j)).slice(0, 2);
    runden.push({ q: rueck ? `Salzsäure hat nach dem Verdünnen auf das <b>${zahl(F[k - 1])}-fache</b> Volumen <b>pH ${b}</b>. Wie war der pH-Wert vorher?` : `Salzsäure mit <b>pH ${a}</b> wird auf das <b>${zahl(F[k - 1])}-fache</b> Volumen verdünnt. Neuer pH-Wert?`, o: mix([ziel, ...nah]).map((x) => ({ t: `pH ${x}`, r: x === ziel })), ex: `${zahl(F[k - 1])}-fach sind ${k === 1 ? 'eine Stufe' : `${k} Stufen`} auf der Verdünnungstreppe: pH ${a} → pH ${b}.` });
  }
  runden.push({ q: 'Letzter Sprung! Salzsäure mit <b>pH 6</b> wird auf das <b>1000-fache</b> Volumen verdünnt. Neuer pH-Wert?', o: mix([{ t: 'pH 9', r: false }, { t: 'knapp unter pH 7', r: true }, { t: 'pH 3', r: false }]), ex: 'Durch Verdünnen wird eine saure Lösung nie alkalisch. Der pH-Wert nähert sich nur der 7.' });
  let i = 0, nass = 0, pts = 0, erst, zu; const merke = [];
  const l = leiste(box), frage = h('h2', { class: 'frage' }), see = h('div', { class: 'see' }), reihe = h('div', { class: 'schollen' }), start = h('div', { class: 'scholle start' }), pin = h('div', { class: 'pin', html: pinguin(62) }), aus = h('div', { class: 'antwort', 'aria-live': 'polite' });
  see.append(h('div', { class: 'ufer', html: '🎄 🐟🐟🐟 🎄' }), reihe, start, pin); box.append(frage, see, aus);
  function neu() {
    if (i >= 10) return fertig({ pts: Math.max(100, pts), stars: nass <= 1 ? 3 : nass <= 4 ? 2 : 1, info: nass ? `${nass}-mal ins Eiswasser geplumpst` : 'Trockenen Fußes angekommen!', merke });
    zu = false; erst = true; dran(i); aus.innerHTML = ''; l.a.textContent = `Sprung ${i + 1} von 10`; l.c.textContent = nass ? `💦 ${nass}` : '💦 0';
    frage.innerHTML = runden[i].q; pin.getAnimations().forEach((a) => a.cancel()); pin.classList.remove('weg');
    reihe.replaceChildren(...runden[i].o.map((o) => h('button', { type: 'button', class: 'scholle', onclick: (e) => sprung(o, e.currentTarget) }, o.t)));
    see.classList.remove('neu'); void see.offsetWidth; see.classList.add('neu');
  }
  function sprung(o, b) {
    if (zu || b.disabled) return; zu = true; ton('hopp');
    const p = pin.getBoundingClientRect(), z = b.getBoundingClientRect(), dx = z.left + z.width / 2 - p.left - p.width / 2, dy = z.top + z.height * .45 - p.bottom, ms = ruhig ? 1 : 520;
    const an = pin.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${dx / 2}px,${dy - 46}px) rotate(${dx > 0 ? 12 : -12}deg)` }, { transform: `translate(${dx}px,${dy}px)` }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
    L.nach(() => {
      if (o.r) { ton('ok'); if (erst) pts += 100; else pts += 40; b.classList.add('richtig'); i++; const w = h('button', { type: 'button', class: 'btn klein', onclick: neu }, i < 10 ? 'Weiter hüpfen' : 'Ans Ufer!'); aus.replaceChildren(h('div', { class: 'gut', html: `<b>${pick(['Gelandet!', 'Watschel-Weltmeister!', 'Sauber gehüpft!'])}</b> ${runden[i - 1].ex}` }), w); w.focus({ preventScroll: true }); }
      else {
        ton('platsch'); nass++; l.c.textContent = `💦 ${nass}`; if (erst) merke.push(runden[i].ex); erst = false; b.disabled = true; b.classList.add('versunken'); pin.classList.add('weg'); see.append(Object.assign(h('i', { class: 'spritzer' }, '💦'), { style: `left:${z.left + z.width / 2 - see.getBoundingClientRect().left - 24}px;top:${z.top - see.getBoundingClientRect().top - 12}px` }));
        aus.replaceChildren(h('div', { class: 'falsch', html: '<b>Platsch!</b> Die Scholle war zu dünn. Tipp: 10-fach = 1 Stufe, 100-fach = 2 Stufen, 1000-fach = 3 Stufen.' }));
        L.nach(() => { an.cancel(); pin.classList.remove('weg'); $('.spritzer', see)?.remove(); zu = false; }, 750);
      }
    }, ms + 10);
  }
  neu();
}

// ================================================================ 4 Christbaum schmücken: pH-Reihenfolge
const PHF = [[0, '#d11f2f'], [2, '#ee4b2b'], [4, '#f79a1f'], [5.5, '#f5d327'], [7, '#4fae4a'], [8, '#1f9e8f'], [10, '#2d6fd0'], [12, '#4a43b5'], [14, '#6d2c9c']];
const phFarbe = (p) => { for (let i = 1; i < PHF.length; i++) if (p <= PHF[i][0]) { const [a, x] = PHF[i - 1], [b, y] = PHF[i], f = (p - a) / (b - a), q = (s) => [1, 3, 5].map((j) => parseInt(s.slice(j, j + 2), 16)), A = q(x), B = q(y); return `rgb(${A.map((v, j) => Math.round(v + (B[j] - v) * f)).join(',')})`; } return PHF.at(-1)[1]; };
function spielBaum(box, L, fertig) {
  const PLATZ = [[150, 82], [118, 122], [178, 132], [142, 158], [100, 172], [198, 182], [158, 200], [118, 212], [80, 226], [212, 232], [176, 244], [136, 256], [98, 270], [226, 278], [60, 278]];
  let r = 0, n = 0, fehler = 0, ges = 0; const merke = [];
  const l = leiste(box), frage = h('h2', { class: 'frage' }), baum = h('div', { class: 'baum' }), kiste = h('div', { class: 'kiste' }), aus = h('div', { class: 'antwort', 'aria-live': 'polite' }); box.append(frage, h('div', { class: 'baumfeld' }, baum, h('div', { class: 'kistenspalte' }, kiste, aus)));
  baum.innerHTML = `<svg viewBox="0 0 300 330" role="img" aria-label="Weihnachtsbaum"><rect x="136" y="286" width="28" height="36" fill="#7a5230"/><path d="M150 40 L212 140 H182 L236 220 H200 L262 296 H38 L100 220 H64 L118 140 H88Z" fill="#1f7a5c" stroke="#125240" stroke-width="4" stroke-linejoin="round"/><path d="M104 128 Q150 152 200 124 M80 208 Q150 240 224 206 M52 286 Q150 316 250 284" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/><path class="spitze" d="M150 12 l7 17 18 1 -14 12 5 18 -16 -10 -16 10 5 -18 -14 -12 18 -1Z" fill="#46607d"/><g class="kugeln"></g></svg>`;
  function runde() {
    if (r >= BAUM.length) { $('.spitze', baum).setAttribute('fill', '#ffc857'); baum.classList.add('fertig'); ton('jingle'); frage.textContent = 'Der Baum strahlt!'; kiste.innerHTML = ''; aus.replaceChildren(h('button', { type: 'button', class: 'btn', onclick: () => fertig({ pts: Math.max(100, 1000 - fehler * 60), stars: fehler <= 1 ? 3 : fehler <= 4 ? 2 : 1, info: fehler ? `${fehler} ${fehler === 1 ? 'Kugel' : 'Kugeln'} zu früh angehängt` : 'Alle 15 Kugeln fehlerfrei', merke }) }, 'Zum Ergebnis')); return; }
    n = 0; dran(r); const B = BAUM[r], S5 = [...B.k].sort((a, b) => a[1] - b[1]); l.a.textContent = `Kiste ${r + 1} von 3`; l.c.textContent = `Fehler: ${fehler}`;
    frage.innerHTML = `${B.t}<small>${B.sub} antippen</small>`; aus.innerHTML = '';
    kiste.replaceChildren(...mix(B.k).map((k) => { const b = h('button', { type: 'button', class: 'kugel', html: `<i>${k[2]}</i><span>${k[0]}</span>` }); b.onclick = () => tippen(b, k, S5); return b; }));
  }
  function tippen(b, k, S5) {
    if (k === S5[n]) {
      ton('ok'); b.style.setProperty('--k', phFarbe(k[1])); b.classList.add('weg'); b.disabled = true;
      const [x, y] = PLATZ[ges++]; $('.kugeln', baum).insertAdjacentHTML('beforeend', `<g class="haengt" style="transform-origin:${x}px ${y}px"><rect x="${x - 3}" y="${y - 17}" width="6" height="6" fill="#ffc857"/><circle cx="${x}" cy="${y}" r="13" fill="${phFarbe(k[1])}" stroke="#fff" stroke-width="2"/><ellipse cx="${x - 4}" cy="${y - 5}" rx="4" ry="2.6" fill="#fff" opacity=".7"/></g>`);
      aus.replaceChildren(h('div', { class: 'gut', html: `<b>Hängt!</b> ${k[0]}: ${k[1] === 7 ? 'pH 7, neutral' : `etwa pH ${zahl(k[1])}`}` })); n++;
      if (n === 5) { r++; L.nach(runde, 1100); }
    } else {
      ton('bad'); fehler++; l.c.textContent = `Fehler: ${fehler}`; b.classList.remove('wackel'); void b.offsetWidth; b.classList.add('wackel');
      const s = `${k[0]} hat etwa pH ${zahl(k[1])}. ${S5[n][0]} ist mit etwa pH ${zahl(S5[n][1])} saurer.`; if (!merke.includes(s)) merke.push(s);
      aus.replaceChildren(h('div', { class: 'falsch', html: `<b>Noch nicht!</b> ${k[0]} hat etwa pH ${zahl(k[1])}. In der Kiste liegt noch etwas Saureres.` }));
    }
  }
  runde();
}

// ================================================================ 5 Schlittenflug: fangen
function spielFlug(box, L, fertig) {
  const l = leiste(box, 'Schlittenflug'), rahmen = h('div', { class: 'himmel' }), c = h('canvas', { tabindex: '0', role: 'img', 'aria-label': 'Schlittenflug. Steuere mit dem Finger, der Maus oder den Pfeiltasten.' }), decke = h('div', { class: 'decke' }); rahmen.append(c, decke); box.append(rahmen);
  const g = c.getContext('2d'); let W, H, x, zx, phase = -1, laeuft = false, rest = 0, takt = 0, serie = 0, blitz = 0, links = false, rechts = false, letzt = 0;
  let gefangen = 0, falsch = 0, verpasst = 0, kekse = 0; let Z = [], P = []; const merke = [];
  const bilder = {}; const img = (svg) => { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return i; };
  for (const id of ['HCl', 'H3O+', 'NH4+', 'Cl-', 'Na+', 'CH4', 'NH3', 'OH-', 'H2O']) bilder[id] = img(spSvg(id, 144));
  const sl = img(schlitten(150, 'gelb'));
  function mass() { const d = Math.min(2, devicePixelRatio || 1); W = rahmen.clientWidth; H = rahmen.clientHeight; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); x = zx = Math.min(Math.max(x ?? W / 2, 50), W - 50); }
  L.auf(window, 'resize', mass); mass();
  const zeig = (e) => { zx = e.clientX - c.getBoundingClientRect().left; }; c.addEventListener('pointermove', zeig); c.addEventListener('pointerdown', zeig);
  L.auf(document, 'keydown', (e) => { if (e.key === 'ArrowLeft') { links = true; e.preventDefault(); } if (e.key === 'ArrowRight') { rechts = true; e.preventDefault(); } }); L.auf(document, 'keyup', (e) => { if (e.key === 'ArrowLeft') links = false; if (e.key === 'ArrowRight') rechts = false; });
  function naechste() {
    phase++; Z = []; laeuft = false; serie = 0;
    if (phase >= FLUG.length) { const q = Math.max(0, (gefangen - falsch * .6) / Math.max(1, gefangen + verpasst)); return fertig({ pts: Math.round(q * 880) + Math.min(120, kekse * 8), stars: q >= .8 ? 3 : q >= .55 ? 2 : 1, info: `${gefangen} richtige Teilchen, ${falsch} falsche, ${kekse} Plätzchen`, merke }); }
    const p = FLUG[phase]; rest = p.sek; takt = 0; decke.hidden = false; dran(phase);
    decke.replaceChildren(h('small', {}, `Etappe ${phase + 1} von 3`), h('h2', {}, p.t), h('p', {}, `Jetzt steuert Wichtel ${dranWer(phase)[0]}. ${phase ? 'Gerät weitergeben!' : 'Zieht den Schlitten mit dem Finger oder nehmt die Pfeiltasten.'}`), h('button', { type: 'button', class: 'btn gruen', onclick: () => { decke.hidden = true; laeuft = true; c.focus({ preventScroll: true }); ton('hopp'); } }, 'Abflug!'));
    $('button', decke).focus({ preventScroll: true });
  }
  function spawn() {
    const p = FLUG[phase]; let nx; do nx = 40 + Math.random() * (W - 80); while (Math.abs(nx - letzt) < 60 && W > 260); letzt = nx;
    if (p.keks) { const boese = Math.random() < .22; Z.push({ x: nx, y: -40, v: H * (.42 + Math.random() * .2), e: boese ? '🪨' : pick(['🍪', '🎁', '⭐', '🍬', '🧦']), gut: !boese, a: 0 }); return; }
    const gut = Math.random() < .58, id = pick(gut ? p.gut : Object.keys(p.bad)); Z.push({ x: nx, y: -44, v: H * (.22 + (1 - rest / p.sek) * .13), id, gut, k: pick(['#dfeefb', '#fdf0d2', '#e2f3ea', '#f6e4ef']) });
  }
  // Formel mit tief- und hochgestellten Zeichen zeichnen
  function formel(f, px, py) {
    const [a, q] = f.slice(1, -1).split('^'), T = [...a.split(/(\d+)/).filter(Boolean).map((s) => [s, /\d/.test(s) ? 4 : 0]), ...(q ? [[q.replace('-', '−'), -5]] : [])], ft = (d) => `800 ${d ? 11 : 15}px Nunito, Arial, sans-serif`;
    let w = 0; for (const s of T) { g.font = ft(s[1]); s[2] = g.measureText(s[0]).width; w += s[2]; }
    let xx = px - w / 2; g.textAlign = 'left'; for (const [s, d, b] of T) { g.font = ft(d); g.fillText(s, xx, py + d); xx += b; } g.textAlign = 'center';
  }
  const funken = (px, py, col) => { for (let i = 0; i < 12; i++) P.push({ x: px, y: py, vx: (Math.random() - .5) * 240, vy: -Math.random() * 220, l: .6, col }); };
  function treffer(z) {
    if (FLUG[phase].keks) { if (z.gut) { kekse++; ton('tick'); funken(z.x, H - 60, '#ffc857'); } else { kekse = Math.max(0, kekse - 2); blitz = .3; ton('bad'); } return; }
    if (z.gut) { gefangen++; serie++; ton('ok'); funken(z.x, H - 60, '#7ee0b5'); } else { falsch++; serie = 0; blitz = .3; ton('bad'); const m = FLUG[phase].bad[z.id]; toast('✖ ' + rich(m), 'rot'); if (!merke.includes(m)) merke.push(m); }
  }
  L.bild((dt) => {
    if (laeuft) {
      rest -= dt; takt -= dt; if (takt <= 0 && rest > 1.5) { spawn(); takt = FLUG[phase].keks ? .32 : 1.05 - (1 - rest / FLUG[phase].sek) * .3; }
      if (links) zx = Math.max(50, zx - 460 * dt); if (rechts) zx = Math.min(W - 50, zx + 460 * dt);
      for (const z of Z) { z.y += z.v * dt; if (!z.weg && z.y > H - 88 && z.y < H - 30 && Math.abs(z.x - x) < 62) { z.weg = true; treffer(z); } else if (!z.weg && z.y > H + 40) { z.weg = true; if (z.gut && !FLUG[phase].keks) { verpasst++; serie = 0; } } }
      Z = Z.filter((z) => !z.weg); if (rest <= 0 && !Z.length || rest < -4) { naechste(); if (phase >= FLUG.length) return false; }
      l.a.textContent = FLUG[phase]?.kurz || ''; l.serie(serie); l.c.textContent = `⏱ ${Math.max(0, Math.ceil(rest))}  ✔ ${gefangen}`;
    }
    x += (Math.min(W - 50, Math.max(50, zx)) - x) * Math.min(1, dt * 16); blitz = Math.max(0, blitz - dt);
    g.clearRect(0, 0, W, H); g.fillStyle = '#f7f3d6'; g.beginPath(); g.arc(W - 58, 54, 28, 0, 7); g.fill();
    g.fillStyle = '#e6eef9'; g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= 8; i++) g.lineTo(W * i / 8, H - 26 - (i % 2) * 20); g.lineTo(W, H); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const z of Z) { if (z.e) { g.font = '38px sans-serif'; g.fillStyle = '#fff'; g.fillText(z.e, z.x, z.y); continue; } g.fillStyle = '#ffc857'; g.fillRect(z.x - 5, z.y - 48, 10, 9); g.fillStyle = z.k; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(z.x, z.y, 40, 0, 7); g.fill(); g.stroke(); const b = bilder[z.id]; if (b.complete && b.naturalWidth) g.drawImage(b, z.x - 40, z.y - 42, 80, 64); g.fillStyle = '#16233c'; formel(SP[z.id].f, z.x, z.y + 26); }
    if (sl.complete && sl.naturalWidth) { g.save(); g.translate(x, H - 52); g.rotate(Math.max(-.16, Math.min(.16, (zx - x) / 500))); g.drawImage(sl, -66, -40, 132, 79); g.restore(); }
    for (const p of P) { p.vy += 500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; g.globalAlpha = Math.max(0, p.l / .6); g.fillStyle = p.col; g.fillRect(p.x, p.y, 5, 5); } g.globalAlpha = 1; P = P.filter((p) => p.l > 0);
    if (blitz) { g.fillStyle = `rgba(215,38,61,${blitz})`; g.fillRect(0, 0, W, H); }
  });
  naechste();
}

// ================================================================ 6 Geschenke-Memory
function spielMemory(box, L, fertig) {
  const K = mix(MEMORY.flatMap(([a, b], p) => [{ p, t: a }, { p, t: b }])); let offen = [], paare = 0, zuege = 0, zu = false;
  const l = leiste(box, 'Findet 8 Paare'), feld = h('div', { class: 'memory' }), aus = h('div', { class: 'antwort', 'aria-live': 'polite' }); l.c.textContent = 'Züge: 0'; dran(0); const farben = ['#d7263d', '#1f7a5c', '#2458b8', '#b8630a'];
  const wo = 3 + Math.floor(Math.random() * 10);
  K.forEach((k, i) => { const b = h('button', { type: 'button', class: 'geschenk', style: `--g:${farben[(i * 5 + (i >> 2)) % 4]}`, 'aria-label': `Geschenk ${i + 1}` }, h('span', { class: 'vorn', 'aria-hidden': 'true' }), h('span', { class: 'innen', html: rich(k.t) })); b.onclick = () => auf(b, k); k.b = b; feld.append(b); });
  box.append(feld, aus, h('p', { class: 'klein-hin' }, 'Zusammen gehören Formel und Name, Fachwort und Bedeutung.'));
  function auf(b, k) {
    if (zu || offen.includes(k) || k.fertig) return; b.classList.add('offen'); b.setAttribute('aria-label', b.textContent); ton('tick'); offen.push(k); if (offen.length < 2) return;
    zuege++; l.c.textContent = `Züge: ${zuege}`; const [x, y] = offen;
    if (x.p === y.p) { offen = []; paare++; x.fertig = y.fertig = true; x.b.classList.add('paar'); y.b.classList.add('paar'); ton('ok'); dran(zuege); aus.innerHTML = `<div class="gut"><b>Paar!</b> ${rich(MEMORY[x.p][0])} = ${MEMORY[x.p][1]}</div>`; if (paare === 3 + (wo % 3)) { const v = versteck('memory'); if (v) { v.classList.add('im'); $('.klein-hin', box).append(v); } }
      if (paare === 8) L.nach(() => fertig({ pts: Math.max(300, 1000 - Math.max(0, zuege - 11) * 32), stars: zuege <= 15 ? 3 : zuege <= 22 ? 2 : 1, info: `Alle Paare in ${zuege} Zügen`, merke: [] }), 1500); } else { zu = true; aus.innerHTML = ''; L.nach(() => { for (const z of offen) { z.b.classList.remove('offen'); z.b.setAttribute('aria-label', 'Geschenk'); } offen = []; zu = false; dran(zuege); }, 950); }
  }
}

const SPIELE = [
  { id: 'funk', i: '📻', t: 'Elfen-Funk', k: 'Stimmt das oder ist es Quatsch?', wie: 'Der Elfen-Funk meldet 12 Sprüche. Einigt euch, dann wischt ihr nach <b>rechts</b>, wenn es stimmt, und nach <b>links</b>, wenn es Quatsch ist. Schnell sein bringt Extrapunkte.', fn: spielFunk },
  { id: 'schnee', i: '☃️', t: 'Schneeballschlacht', k: 'Wer wirft das Proton, wer fängt es?', wie: 'Der Schneeball ist ein <b>Proton</b> ({H^+}). Tippt auf den Schneemann, der wirft oder fängt. In manchen Runden sagt ihr, was danach aus dem Teilchen wird.', fn: spielSchnee },
  { id: 'pinguin', i: '🐧', t: 'Pinguin-Hüpfen', k: 'Verdünnen ohne nasse Füße', wie: 'Hüpft auf die Eisscholle mit dem richtigen pH-Wert. Denkt an die Verdünnungstreppe: <b>10-fach verdünnt, pH +1</b>. Falsche Schollen brechen.', fn: spielPinguin },
  { id: 'baum', i: '🎄', t: 'Baum-Panne', k: 'Kugeln von sauer bis alkalisch', wie: 'Ein Wichtel hat den Baum umgerannt. Hängt die Kugeln wieder auf: zuerst die <b>sauerste</b>, zuletzt die <b>am wenigsten saure</b>. Jede Kugel leuchtet dann in ihrer Indikatorfarbe.', fn: spielBaum },
  { id: 'flug', i: '🛷', t: 'Schlittenflug', k: 'Fangt die richtigen Teilchen', wie: 'Fangt mit dem Schlitten nur die Teilchen, die gerade gesucht sind. In jeder der drei Etappen steuert jemand anderes, der Rest ruft Kommandos. Zum Schluss regnet es Plätzchen.', fn: spielFlug },
  { id: 'memory', i: '🎁', t: 'Geschenke-Memory', k: '16 Päckchen, 8 Paare', wie: 'Deckt reihum immer zwei Päckchen auf. Zusammen gehören zum Beispiel Formel und Name. Je weniger Züge, desto mehr Punkte.', fn: spielMemory },
];
