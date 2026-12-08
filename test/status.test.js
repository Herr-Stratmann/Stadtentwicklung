import { test } from 'node:test';
import assert from 'node:assert/strict';
import { statusText } from '../js/dom.js';

test('Ausfallhinweis bleibt auch beim Laden der Karte sichtbar', () => {
  assert.match(statusText({ ansicht: 'karte', zustand: 'laedt', luftbildAusgefallen: true }), /Luftbild gerade nicht verfügbar/);
});

test('langsames Laden wird gemeldet', () => {
  assert.match(statusText({ ansicht: 'karte', zustand: 'langsam' }), /lädt langsam/);
});

test('fertige Ansicht nennt die Quelle', () => {
  assert.equal(statusText({ ansicht: 'luftbild', zustand: 'bereit', quelle: 'nrw' }), 'Luftbild (Quelle: Land NRW)');
});

test('im Quiz wird die Quelle nicht genannt (verrät sonst das Land)', () => {
  assert.equal(statusText({ ansicht: 'luftbild', zustand: 'bereit', quelle: 'ignfr' }, { quelleVerbergen: true }), 'Luftbild');
});
test('Karte nicht erreichbar wird gemeldet', () => {
  assert.match(statusText({ ansicht: 'karte', zustand: 'ausgefallen' }), /Karte gerade nicht verfügbar/);
});

test('blockierte Kartenbibliothek wird verständlich gemeldet', () => {
  assert.match(statusText({ ansicht: 'luftbild', zustand: 'ausgefallen', fehler: true }), /in dieser Umgebung nicht angezeigt/);
});
