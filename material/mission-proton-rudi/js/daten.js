// Inhalte: Mission Proton, Weihnachtsvariante (Chemie Kl. 10, 10b).
// Nur bekannter Stoff: pH-Wert und Verdünnen, Säure und Base nach Brønsted. Keine Neutralisation, keine Titration.
// {H3O^+} wird als Formel gesetzt.
'use strict';

const NAME_A = ['Zimtstern', 'Lametta', 'Pudding', 'Glitzer', 'Marzipan', 'Spekulatius', 'Vanillekipferl', 'Tannenzapfen', 'Kinderpunsch', 'Schneeflocken', 'Lebkuchen', 'Mandarinen', 'Knusper', 'Bratapfel'];
const NAME_B = ['Protonius', 'Oxonia', 'Donatella', 'Akzeptorix', 'Pehwerta', 'Pipettus', 'Ionella', 'Molekulix', 'Indikatora', 'Brønstina', 'Kolbinius', 'Hadeplus'];
const NAME_C = ['mit der Wackelmütze', 'aus dem Eiszapfenwald', 'im Ringelsockenmodus', 'von der Keksdose', 'mit Plätzchenausweis', 'auf Zuckerschock', 'mit eingebauter Lichterkette', 'vom dritten Schneehaufen links', 'ohne Winterreifen', 'mit Geschenkpapier-Diplom'];
const teamName = (n) => `Team ${NAME_A[n[0]]}-${NAME_B[n[1]]} ${NAME_C[n[2]]}`;
// Wer ist am Gerät dran? [Name, Farbe]
const WICHTEL = [['Rot', '#d7263d'], ['Grün', '#1f7a5c'], ['Blau', '#2458b8']];

// [Aussage, stimmt?, Erklärung]
const FUNK = [
  ['Eine Säure verschenkt Protonen. Sie ist sozusagen der Weihnachtsmann unter den Teilchen.', true, 'Säure = Protonendonator. Donator heißt Spender.'],
  ['Eine Base nimmt Protonen auf. Sie ist das Teilchen mit dem Wunschzettel.', true, 'Base = Protonenakzeptor.'],
  ['Ein Proton ist ein Wasserstoff-Atom ohne Elektron.', true, '{H^+} ist ein Proton. Das Elektron ist weg.'],
  ['Eine Base braucht ein freies Elektronenpaar. Dort parkt das Proton.', true, 'Das Proton bringt keine Elektronen mit. Das freie Paar bildet die Bindung.'],
  ['{H3O^+} heißt Oxonium-Ion.', true, 'Das Oxonium-Ion entsteht, wenn ein Wasser-Molekül ein Proton aufnimmt.'],
  ['{HCl} gibt sein Proton an Wasser ab. Übrig bleibt {Cl^-}, leicht negativ gestimmt.', true, 'Das Proton geht, das Bindungselektronenpaar bleibt beim Chlor.'],
  ['Salzsäure mit pH 2 wird auf das Zehnfache verdünnt. Danach hat sie pH 3.', true, 'Zehnmal verdünnt: Der pH-Wert steigt um 1.'],
  ['Regen mit pH 3 enthält pro Liter 1000-mal so viele {H3O^+}-Ionen wie Regen mit pH 6.', true, '3 Stufen = 10 · 10 · 10 = 1000.'],
  ['Magensäure hat etwa pH 1 bis 2. Plätzchen haben da keine Chance.', true, 'Magensäure ist stark sauer und tötet auch Keime.'],
  ['pH 7 ist neutral. Wie der Nikolaus beim Plätzchenstreit.', true, 'Unter 7 sauer, über 7 alkalisch.'],
  ['Wasser-Moleküle können Protonen aufnehmen und auch abgeben. Echte Wichtelprofis!', true, 'Bei {HCl} nimmt Wasser ein Proton auf, bei {NH3} gibt es eins ab.'],
  ['pH 2 ist weniger sauer als pH 5.', false, 'Umgekehrt: Je kleiner der pH-Wert, desto saurer.'],
  ['Mit genug Wasser wird Salzsäure irgendwann alkalisch.', false, 'Beim Verdünnen nähert sich der pH-Wert nur der 7. Alkalisch wird es nie.'],
  ['Trockenes Indikatorpapier wird über Salzsäure sofort knallrot.', false, 'Nur feuchtes Indikatorpapier wird rot. Ohne Wasser nimmt niemand das Proton von {HCl} auf. Merkt euch das für Rudi.'],
  ['Das Ammonium-Ion {NH4^+} ist negativ geladen.', false, '{NH4^+} ist positiv: {NH3} hat ein Proton (+) aufgenommen.'],
  ['Blut hat etwa pH 2. Deshalb gucken Vampire so sauer.', false, 'Blut hat etwa pH 7,4. Die Vampire gucken aus anderen Gründen.'],
  ['Johannes Brønsted war das zehnte Rentier des Weihnachtsmanns.', false, 'Brønsted war ein dänischer Chemiker. Von einem Geweih ist nichts bekannt.'],
  ['Gibt ein Teilchen ein Proton ab, wird es um eine Ladung positiver.', false, 'Wer ein Proton abgibt, verliert eine positive Ladung und wird negativer: {HCl} → {Cl^-}.'],
  ['Methan {CH4} hat vier H-Atome. Also ist es vierfach sauer.', false, 'Die Bindung H–C ist kaum polar. Kein saures H-Atom, keine Säure.'],
  ['Protonen sind die Lieblingsnüsse der Eichhörnchen am Nordpol.', false, 'Protonen sind Kernteilchen. Aber mit Kernen kennen sich Eichhörnchen aus.'],
  ['Ein Protonenakzeptor verschenkt Protonen.', false, 'Akzeptor kommt von „annehmen“. Verschenken macht der Donator.'],
  ['Bei {NH3} in Wasser ist das Ammoniak-Molekül der Protonendonator.', false, '{NH3} nimmt das Proton auf (Akzeptor). Das Wasser gibt es ab.'],
];

// a und b reagieren, don = wer das Proton abgibt, pd/pa = Produkt aus Donator/Akzeptor
const REAKTIONEN = [
  { don: 'HCl', akz: 'H2O', pd: 'Cl-', pa: 'H3O+' },
  { don: 'H2O', akz: 'NH3', pd: 'OH-', pa: 'NH4+' },
  { don: 'HAc', akz: 'H2O', pd: 'Ac-', pa: 'H3O+' },
  { don: 'HCl', akz: 'NH3', pd: 'Cl-', pa: 'NH4+' },
  { don: 'H3O+', akz: 'NH3', pd: 'H2O', pa: 'NH4+' },
];

// Kugeln: [Bezeichnung, pH, Symbol]
const BAUM = [
  { t: 'Kugeln aus der Nordpol-Küche', sub: 'Von sauer nach alkalisch', k: [['Zitronensaft', 2, '🍋'], ['Cola', 3, '🥤'], ['Haut', 5.5, '🖐️'], ['Reines Wasser', 7, '💧'], ['Seifenlösung', 10, '🧼']] },
  { t: 'Kugeln aus dem Wichtel-Keller', sub: 'Von sauer nach alkalisch', k: [['Magensaft', 1, '🍽️'], ['Normaler Regen', 6, '🌧️'], ['Blut', 7.4, '🩸'], ['Backpulver in Wasser', 8, '🧁'], ['Rohrreiniger', 14, '🚿']] },
  { t: 'Alles Salzsäure!', sub: 'Von vielen H₃O⁺ nach wenigen H₃O⁺ pro Liter', k: [['Salzsäure, pH 1', 1, '🧪'], ['10-fach verdünnt', 2, '🧪'], ['100-fach verdünnt', 3, '🧪'], ['1000-fach verdünnt', 4, '🧪'], ['Reines Wasser', 7, '💧']] },
];

// [Karte A, Karte B]
const MEMORY = [
  ['{H3O^+}', 'Oxonium-Ion'], ['{OH^-}', 'Hydroxid-Ion'], ['{NH4^+}', 'Ammonium-Ion'], ['{Cl^-}', 'Chlorid-Ion'],
  ['{H^+}', 'Proton'], ['Säure', 'Protonen&shy;donator'], ['Base', 'Protonen&shy;akzeptor'], ['pH 7', 'neutral'],
];

const FLUG = [
  { t: 'Fangt alle, die ein Proton verschenken können!', kurz: 'Fangt: Protonendonatoren', gut: ['HCl', 'H3O+', 'NH4+'], bad: { 'Cl-': '{Cl^-}: kein H-Atom, nichts zu verschenken', 'Na+': '{Na^+}: kein H-Atom, nichts zu verschenken', CH4: '{CH4}: hat H-Atome, aber keine sauren' }, sek: 28 },
  { t: 'Jetzt umgekehrt: Fangt alle, die ein Proton aufnehmen können!', kurz: 'Fangt: Protonenakzeptoren', gut: ['NH3', 'OH-', 'H2O'], bad: { 'NH4+': '{NH4^+}: kein freies Elektronenpaar', 'Na+': '{Na^+}: kein freies Elektronenpaar zum Andocken', CH4: '{CH4}: kein freies Elektronenpaar' }, sek: 28 },
  { t: 'Plätzchen-Regen! Fangt alles, nur keine Kohle!', kurz: 'Plätzchen-Regen', keks: true, sek: 15 },
];

const WITZE = [
  'Treffen sich zwei Protonen auf dem Weihnachtsmarkt. „Bist du sicher, dass wir hier richtig sind?“ – „Ja, ich bin positiv.“',
  'Was sagt die Base zur Säure an Heiligabend? „Ein Proton? Für mich? Das wäre doch nicht nötig gewesen!“',
  'Warum wird das Wasser-Molekül zu jeder Bescherung eingeladen? Es kann geben und nehmen.',
  'Warum hatte das Chlorid-Ion beim Krippenspiel schlechte Laune? Es war von Natur aus negativ.',
  'Was ist gelb, trocken und wird einfach nicht rot? Indikatorpapier ohne Wasser. Und Rudi.',
  'Was wünscht sich ein Ammoniak-Molekül? Ein Proton. Der Parkplatz am freien Elektronenpaar ist schon reserviert.',
  'Warum darf das Oxonium-Ion nie den Kakao umrühren? Es macht jede Stimmung sauer.',
  'Wie nennt man eine Säure, die ihr Geschenk behalten will? Keine Säure.',
  'Was macht ein Schneemann im Labor? Er schmilzt dahin und ist danach ganz neutral.',
  'Warum schreibt der Weihnachtsmann alles auf? Sonst verliert er die Elementarteilchen aus den Augen.',
];

const RAENGE = [[0, 'Krümel-Team', '🍪'], [1200, 'Lametta-Truppe', '🎗️'], [2600, 'Protonen-Post', '📮'], [4000, 'Schlitten-Crew', '🛷'], [5400, 'Ober-Wichtel im Nordpol-Labor', '🧝'], [6500, 'Legenden vom Nordpol', '🌟']];

// Finale: Was hält Rudi die Nase hin?
const REGAL = [
  { id: 'glitzer', i: '✨', t: 'Glitzer', r: 'Rudi glitzert. Sieht fantastisch aus, leuchtet aber kein bisschen rot.' },
  { id: 'kakao', i: '☕', t: 'Kakao', r: 'Rudi trinkt den Kakao aus. Danke! Die Nase bleibt, wie sie war.' },
  { id: 'wasser', i: '💦', t: 'Wassernebel' },
  { id: 'methan', i: '🎈', t: 'Ballon mit {CH4}', r: 'Methan hat kein saures H-Atom. Der Ballon macht nur „Pffft“.' },
  { id: 'salz', i: '🧂', t: 'Kochsalz', r: '{Na^+} und {Cl^-} haben gar kein H-Atom. Rudi muss niesen.' },
  { id: 'hcl', i: '🧪', t: '{HCl}-Gas' },
];
