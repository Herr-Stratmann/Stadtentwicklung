import { test } from 'node:test';
import assert from 'node:assert/strict';
import { belegungAus, erstelleAblauf, ablaufZustand, ruheZustand, phasenDauer, bilanzText, SCHRITTE } from '../js/gentri-ablauf.js';
import { GRUPPEN } from '../daten/gentrifizierung.js';

const alt = ['untere', 'untere', 'andere', 'pioniere', 'untere'];
const neu = ['pioniere', 'untere', 'pioniere', 'pioniere', 'andere'];
const a = erstelleAblauf({ t0: 1, t1: 1.999, alt, neu });

test('belegungAus: Mehrheitsgruppe je Haus, bei Gleichstand die zuerst vorkommende', () => {
  assert.deepEqual(belegungAus([
    ['untere', 'untere', 'pioniere', 'untere', 'andere', 'untere', 'untere', 'untere'],
    ['pioniere', 'gentrifier', 'gentrifier', 'pioniere', 'andere', 'andere', 'andere', 'pioniere'],
    ['gentrifier', 'gentrifier', 'gentrifier', 'gentrifier', 'untere', 'untere', 'untere', 'untere']
  ]), ['untere', 'pioniere', 'gentrifier']);
});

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
  assert.equal(bilanzText({ andere: 1, untere: 3 }, GRUPPEN), '3 untere soziale Schichten, 1 „Andere“');
  assert.equal(bilanzText({}, GRUPPEN), 'niemand');
});
