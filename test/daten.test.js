import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pruefeDaten } from '../js/daten.js';
import { EPOCHEN } from '../daten/epochen.js';
import { MERKMALE } from '../daten/merkmale.js';
import { STAEDTE } from '../daten/staedte.js';
import { AUFGABEN } from '../daten/aufgaben.js';

const IDS = ['roemerzeit','fruehmittelalter','hochmittelalter','spaetmittelalter','fruehe_neuzeit','industrialisierung','jh20'];
const basis = () => ({
  EPOCHEN: IDS.map(id => ({ id, name: id, zeitraum: 'x', kurz: 'x', merkmale: ['m1'], schemaSvg: '<svg></svg>', quelle: 'D 185 M6', ergaenzt: false })),
  MERKMALE: [{ id: 'm1', text: 'Merkmal', ergaenzt: false, quelle: 'D 185 M6' }, { id: 'm2', text: 'Merkmal 2', ergaenzt: true, quelle: 'https://example.org' }],
  STAEDTE: [{ id: 's1', name: 'Stadt', land: 'DE-NW', lonlat: [7, 51], epochen: ['roemerzeit'], lage: { lagebedingt: ['furt'], funktional: [] }, belege: ['https://example.org'] }],
  AUFGABEN: [{ id: 'a1', stadtId: 's1', stufe: 1, zentrum: [7, 51], zoom: { start: 16, min: 15, max: 18 }, grenzen: [[6.9, 50.9], [7.1, 51.1]], epochen: { zulaessig: ['roemerzeit'], mindestens: 1 }, merkmale: { tragend: ['m1'], zulaessig: ['m2'] }, begruendung: 'Weil.' }]
});

test('gültige Basisdaten ergeben keine Fehler', () => {
  assert.deepEqual(pruefeDaten(basis()), []);
});

test('genau sieben Epochen mit den festen IDs', () => {
  const d = basis(); d.EPOCHEN.pop();
  assert.ok(pruefeDaten(d).some(f => f.includes('jh20')));
  const e = basis(); e.EPOCHEN.push({ ...e.EPOCHEN[0], id: 'barock' });
  assert.ok(pruefeDaten(e).some(f => f.includes('barock')));
});

test('Aufgabe verweist auf unbekannte Stadt, Epoche oder Merkmal', () => {
  const d = basis(); d.AUFGABEN[0].stadtId = 'xx';
  assert.ok(pruefeDaten(d).some(f => f.includes('a1') && f.includes('xx')));
  const e = basis(); e.AUFGABEN[0].epochen.zulaessig = ['barock'];
  assert.ok(pruefeDaten(e).some(f => f.includes('a1') && f.includes('barock')));
  const m = basis(); m.AUFGABEN[0].merkmale.tragend = ['m9'];
  assert.ok(pruefeDaten(m).some(f => f.includes('a1') && f.includes('m9')));
});

test('Stufe 2 und 3 brauchen mindestens 2 zulässige Epochen und mindestens >= 2', () => {
  const d = basis(); d.AUFGABEN[0].stufe = 2;
  assert.ok(pruefeDaten(d).some(f => f.includes('a1')));
  const e = basis(); e.AUFGABEN[0].stufe = 3; e.AUFGABEN[0].epochen = { zulaessig: ['roemerzeit', 'jh20'], mindestens: 1 };
  assert.ok(pruefeDaten(e).some(f => f.includes('a1')));
  const ok = basis(); ok.AUFGABEN[0].stufe = 2; ok.AUFGABEN[0].epochen = { zulaessig: ['roemerzeit', 'jh20'], mindestens: 2 };
  assert.deepEqual(pruefeDaten(ok), []);
});

test('Zoom liegt zwischen 15 und 18 und start zwischen min und max', () => {
  for (const zoom of [{ start: 16, min: 14, max: 18 }, { start: 16, min: 15, max: 19 }, { start: 18, min: 15, max: 17 }]) {
    const d = basis(); d.AUFGABEN[0].zoom = zoom;
    assert.ok(pruefeDaten(d).some(f => f.includes('a1') && f.includes('Zoom')), JSON.stringify(zoom));
  }
});

test('Zentrum liegt innerhalb der Grenzen', () => {
  const d = basis(); d.AUFGABEN[0].zentrum = [8, 51];
  assert.ok(pruefeDaten(d).some(f => f.includes('a1') && f.includes('Zentrum')));
});

test('jede Stadt hat mindestens einen https-Beleg', () => {
  const d = basis(); d.STAEDTE[0].belege = [];
  assert.ok(pruefeDaten(d).some(f => f.includes('s1')));
  const e = basis(); e.STAEDTE[0].belege = ['http://unsicher.example'];
  assert.ok(pruefeDaten(e).some(f => f.includes('s1')));
});

test('echte Daten sind gültig', () => {
  assert.deepEqual(pruefeDaten({ EPOCHEN, MERKMALE, STAEDTE, AUFGABEN }), []);
});

test('Epoche verweist auf unbekanntes Merkmal', () => {
  const d = basis(); d.EPOCHEN[2].merkmale = ['m7'];
  assert.ok(pruefeDaten(d).some(f => f.includes('hochmittelalter') && f.includes('m7')));
});

test('Stadt verweist auf unbekanntes Merkmal oder unbekannten Lagefaktor', () => {
  const d = basis(); d.STAEDTE[0].merkmale = ['m8'];
  assert.ok(pruefeDaten(d).some(f => f.includes('s1') && f.includes('m8')));
  const e = basis(); e.STAEDTE[0].lage = { lagebedingt: ['sumpf'], funktional: [] };
  assert.ok(pruefeDaten(e).some(f => f.includes('s1') && f.includes('sumpf')));
});

test('Formen einer Epoche: unbekanntes Merkmal wird gemeldet', () => {
  const d = basis();
  d.EPOCHEN[4].formen = [{ id: 'f1', name: 'Form', beispiel: 'x', text: 'x', merkmale: ['m9'] }];
  assert.ok(pruefeDaten(d).some(f => f.includes('f1') && f.includes('m9')));
});

test('Stadt mit Form, die es in ihren Epochen nicht gibt', () => {
  const d = basis();
  d.STAEDTE[0].form = 'xx';
  assert.ok(pruefeDaten(d).some(f => f.includes('s1') && f.includes('xx')));
});

test('Frühe Neuzeit: drei Formen mit je mindestens einer Beispielstadt', () => {
  const fn = EPOCHEN.find(e => e.id === 'fruehe_neuzeit');
  assert.deepEqual(fn.formen.map(f => f.id), ['festungsstadt', 'residenzstadt', 'planstadt']);
  for (const f of fn.formen) {
    assert.ok(f.merkmale.length >= 2, `${f.id}: Merkmale`);
    assert.ok(f.text.length > 40, `${f.id}: Text`);
    assert.ok(f.schemaSvg.startsWith('<svg'), `${f.id}: Schema`);
    assert.ok(STAEDTE.some(s => s.form === f.id), `${f.id}: keine Beispielstadt`);
  }
});
