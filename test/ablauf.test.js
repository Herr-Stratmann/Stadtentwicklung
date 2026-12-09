import { test } from 'node:test';
import assert from 'node:assert/strict';
import { erstelleAblauf, ablaufZustand, ruheZustand, phasenDauer, bilanzText, SCHRITTE } from '../js/gentri-ablauf.js';
import { GRUPPEN } from '../daten/gentrifizierung.js';

const alt = ['untere', 'untere', 'andere', 'pioniere', 'untere'];
const neu = ['pioniere', 'untere', 'pioniere', 'pioniere', 'andere'];
const a = erstelleAblauf({ t0: 1, t1: 1.999, alt, neu });

test('erstelleAblauf: Wegzug und Zuzug nur bei Häusern mit neuer Mehrheit, aufsteigend', () => {
  assert.deepEqual(a.weg, [0, 2, 4]);
  assert.deepEqual(a.zu, [0, 2, 4]);
});

test('phasenDauer: 15 s bei Normaltempo, halbes Tempo doppelt so lang', () => {
  assert.equal(phasenDauer(1), 15000);
  assert.equal(phasenDauer(0.5), 30000);
  assert.equal(phasenDauer(2), 7500);
});

test('Start (p = 0): Schritt 1, Hauszeit t0, alle Alten da, keine Marker, keine Läufer, Zähler leer', () => {
  const z = ablaufZustand(a, 0);
  assert.equal(z.schritt, 1);
  assert.equal(z.t, 1);
  assert.deepEqual(z.plaetze.map(p => p.gruppe), alt);
  assert.ok(z.plaetze.every(p => !p.marker && !p.leer));
  assert.equal(z.laeufer.length, 0);
  assert.deepEqual(z.zaehler, { weg: {}, zu: {} });
});

test('Schritt 1: Häuser verändern sich (t läuft), Bewohner bleiben', () => {
  const z = ablaufZustand(a, SCHRITTE[1] / 2);
  assert.equal(z.schritt, 1);
  assert.ok(z.t > 1 && z.t < 1.999);
  assert.deepEqual(z.plaetze.map(p => p.gruppe), alt);
  const ende = ablaufZustand(a, SCHRITTE[1] - 1e-9);
  assert.ok(Math.abs(ende.t - 1.999) < 1e-3);
});

test('Anfang Schritt 2: alle Fortziehenden mit ↓ markiert, noch vor ihrem Haus', () => {
  const z = ablaufZustand(a, SCHRITTE[1] + 0.01);
  assert.equal(z.schritt, 2);
  assert.equal(z.t, 1.999);
  assert.deepEqual(z.plaetze.map(p => p.marker), ['weg', null, 'weg', null, 'weg']);
  assert.ok(z.plaetze.every(p => !p.leer));
  assert.equal(z.laeufer.length, 0);
});

test('Schritt 2: Fortziehende gehen nacheinander, ihr Platz bleibt leer, Zähler steigt', () => {
  const zustaende = [];
  for (let p = SCHRITTE[1]; p < SCHRITTE[2]; p += 0.005) zustaende.push(ablaufZustand(a, p));
  // nie mehr als ein Zähler-Schritt auf einmal und erst der erste, dann der zweite …
  const summe = z => Object.values(z.zaehler.weg).reduce((s, n) => s + n, 0);
  for (let i = 1; i < zustaende.length; i++) assert.ok(summe(zustaende[i]) - summe(zustaende[i - 1]) <= 1);
  const unterwegs = zustaende.find(z => z.laeufer.length);
  assert.equal(unterwegs.laeufer[0].i, 0, 'Haus 1 geht zuerst');
  assert.equal(unterwegs.laeufer[0].richtung, 'weg');
  assert.equal(unterwegs.plaetze[0].leer, true);
  const ende = ablaufZustand(a, SCHRITTE[2] - 1e-9);
  assert.deepEqual(ende.zaehler.weg, { untere: 2, andere: 1 });
  assert.deepEqual(ende.zaehler.zu, {});
  assert.deepEqual(ende.amRand.map(x => x.i), [0, 2, 4]);
  assert.deepEqual(ende.plaetze.map(p => p.leer), [true, false, true, false, true]);
});

test('Schritt 3: Zuziehende kommen mit ↑ und füllen die leeren Plätze', () => {
  const mitte = ablaufZustand(a, (SCHRITTE[2] + SCHRITTE[3]) / 2);
  assert.equal(mitte.schritt, 3);
  assert.ok(mitte.laeufer.every(l => l.richtung === 'zu'));
  const z = ablaufZustand(a, 1);
  assert.equal(z.schritt, 4);
  assert.deepEqual(z.plaetze.map(p => p.gruppe), neu);
  assert.deepEqual(z.plaetze.map(p => p.marker), ['zu', null, 'zu', null, 'zu']);
  assert.ok(z.plaetze.every(p => !p.leer));
  assert.equal(z.laeufer.length, 0);
  assert.deepEqual(z.zaehler, { weg: { untere: 2, andere: 1 }, zu: { pioniere: 2, andere: 1 } });
});

test('Läufer-Fortschritt f liegt zwischen 0 und 1', () => {
  for (let p = 0; p <= 1; p += 0.01) for (const l of ablaufZustand(a, p).laeufer) assert.ok(l.f >= 0 && l.f <= 1);
});

test('Phase ohne Wanderung: kein Fehler, keine Läufer, Zähler leer', () => {
  const leer = erstelleAblauf({ t0: 0, t1: 0.999, alt: ['untere', 'andere'], neu: ['untere', 'andere'] });
  for (const p of [0, 0.3, 0.7, 1]) {
    const z = ablaufZustand(leer, p);
    assert.equal(z.laeufer.length, 0);
    assert.ok(z.plaetze.every(x => !x.leer && !x.marker));
  }
});

test('ruheZustand: alle besetzt, keine Marker, keine Läufer', () => {
  const z = ruheZustand(['untere', 'pioniere']);
  assert.deepEqual(z.plaetze, [{ gruppe: 'untere', marker: null, leer: false }, { gruppe: 'pioniere', marker: null, leer: false }]);
  assert.deepEqual(z.laeufer, []);
  assert.deepEqual(z.amRand, []);
});

test('bilanzText: Anzahl mit Gruppennamen, in Reihenfolge der Gruppen; „niemand“ ohne Wanderung', () => {
  assert.equal(bilanzText({ andere: 1, untere: 3 }, GRUPPEN), '3 × untere soziale Schichten, 1 × „Andere“');
  assert.equal(bilanzText({}, GRUPPEN), 'niemand');
});

import { umverteilen, stabileBelegung } from '../js/gentri-ablauf.js';
import { verteileBewohner } from '../js/gentri.js';
import { HAEUSER } from '../js/modelle/viertel.js';

const zaehle = l => l.reduce((m, g) => (m[g] = (m[g] || 0) + 1, m), {});

test('umverteilen: Zielanteile stimmen, nur Nettowanderung – keine Gruppe zieht zugleich weg und zu', () => {
  const alt = ['untere', 'andere', 'andere', 'untere', 'andere', 'pioniere'];
  const ziel = ['pioniere', 'untere', 'andere', 'pioniere', 'untere', 'andere'];   // umsortiert: untere 2, andere 2, pioniere 2
  const neu = umverteilen(alt, ziel);
  assert.deepEqual(zaehle(neu), zaehle(ziel));
  const weg = new Set(alt.filter((g, i) => g !== neu[i])), zu = new Set(neu.filter((g, i) => g !== alt[i]));
  assert.ok([...weg].every(g => !zu.has(g)), `weg ${[...weg]} / zu ${[...zu]}`);
  assert.equal(alt.filter((g, i) => g !== neu[i]).length, 1, 'nur ein Haus wechselt (andere → pioniere)');
});

test('umverteilen: Häuser mit gleicher Gruppe in alt und ziel bleiben unverändert', () => {
  const neu = umverteilen(['untere', 'untere', 'andere'], ['untere', 'pioniere', 'andere']);
  assert.deepEqual(neu, ['untere', 'pioniere', 'andere']);
});

test('stabileBelegung im Modellviertel: Anteile wie im Modell, „Andere“ ziehen nie zu', () => {
  const roh = t => verteileBewohner(t, {}, HAEUSER, 1).map(w => w[0]);
  const cache = new Map();
  let vorher = stabileBelegung(0, roh, cache);
  assert.deepEqual(vorher, roh(0));
  for (let t = 0.25; t <= 5; t += 0.25) {
    const jetzt = stabileBelegung(t, roh, cache);
    assert.deepEqual(zaehle(jetzt), zaehle(roh(t)), `t = ${t}`);
    assert.ok(!jetzt.some((g, i) => g === 'andere' && vorher[i] !== 'andere'), `t = ${t}`);
    vorher = jetzt;
  }
});

test('stabileBelegung mit Eingriffen: Anteile stimmen zu jeder Zeit', () => {
  for (const schalter of [{ milieuschutz: true }, { bremse: true }, { gemeinwohl: true }, { insitu: true }, { milieuschutz: true, bremse: true, gemeinwohl: true }]) {
    const roh = t => verteileBewohner(t, schalter, HAEUSER, 1).map(w => w[0]);
    const cache = new Map();
    for (let t = 0; t <= 5; t += 0.37) assert.deepEqual(zaehle(stabileBelegung(t, roh, cache)), zaehle(roh(t)), JSON.stringify(schalter));
  }
});

import { startDerPhase, wohnungenFuer } from '../js/gentri-ablauf.js';

test('startDerPhase: ein neuer Ablauf beginnt am Anfang der Phase (keine Teil-Bilanz)', () => {
  assert.equal(startDerPhase(0.5), 0);
  assert.equal(startDerPhase(2.6), 1.999);      // Phase 3 ganz: 1.999 → 2.999
  assert.equal(startDerPhase(1.999), 1.999);    // Halt am Ende von Phase 2: nächste Phase beginnt hier
  assert.equal(startDerPhase(0.999), 0.999);
});

test('Viele Wanderungen: höchstens drei Figuren gleichzeitig unterwegs, Phase dafür länger', () => {
  const alt = Array(12).fill('untere'), neu = Array(12).fill('pioniere');
  const a = erstelleAblauf({ t0: 1, t1: 1.999, alt, neu });
  let hoechst = 0;
  for (let p = 0; p <= 1; p += 0.001) hoechst = Math.max(hoechst, ablaufZustand(a, p).laeufer.length);
  assert.ok(hoechst <= 3, `gleichzeitig ${hoechst}`);
  assert.ok(phasenDauer(1, a) > 15000 && phasenDauer(1, a) < 45000, `${phasenDauer(1, a)}`);
  assert.deepEqual(ablaufZustand(a, 1).zaehler.zu, { pioniere: 12 });
  // wenige Wanderungen: Normaltempo bleibt 15 s
  assert.equal(phasenDauer(1, erstelleAblauf({ t0: 1, t1: 1.999, alt: ['untere', 'andere'], neu: ['pioniere', 'andere'] })), 15000);
});

test('wohnungenFuer: die Gruppe der Figur stellt die Mehrheit der 8 Wohnungen, der Rest aus der Modellmischung', () => {
  const w = wohnungenFuer('untere', ['pioniere', 'gentrifier', 'pioniere', 'pioniere', 'gentrifier', 'pioniere', 'pioniere', 'pioniere']);
  assert.equal(w.length, 8);
  assert.equal(w.filter(x => x === 'untere').length, 5);
  assert.deepEqual(w.filter(x => x !== 'untere'), ['pioniere', 'gentrifier', 'pioniere']);
  const schon = ['untere', 'untere', 'untere', 'untere', 'untere', 'untere', 'andere', 'untere'];
  assert.deepEqual(wohnungenFuer('untere', schon), schon, 'schon Mehrheit: unverändert');
  assert.deepEqual(wohnungenFuer(null, schon), schon, 'leerer Platz: Modellmischung');
});
