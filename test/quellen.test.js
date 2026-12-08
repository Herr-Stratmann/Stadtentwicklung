import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LUFTBILD_QUELLEN, waehleLuftbildQuelle, anfangsAusfaelle, luftbildNachAusfall, LADE_TIMEOUT_MS } from '../js/quellen.js';

const id = q => q && q.id;

test('Quellenwahl je Land und Ausfall', () => {
  assert.equal(id(waehleLuftbildQuelle('DE-NW', new Set())), 'esri');
  assert.equal(id(waehleLuftbildQuelle('DE-NW', new Set(['esri']))), 'nrw');
  assert.equal(id(waehleLuftbildQuelle('ES', new Set(['esri']))), 'pnoa');
  assert.equal(id(waehleLuftbildQuelle('FR', new Set(['esri']))), 'ignfr');
  assert.equal(waehleLuftbildQuelle('DE', new Set(['esri'])), null);
  assert.equal(waehleLuftbildQuelle('DE-NW', new Set(['esri', 'nrw'])), null);
});

test('jede Quelle hat Kachel-URL und Quellenangabe', () => {
  for (const q of LUFTBILD_QUELLEN) {
    assert.ok(q.kachelUrl.startsWith('https://'), q.id);
    assert.ok(q.attribution.length > 3, q.id);
  }
});

test('ohne Esri-Schlüssel gilt Esri von Anfang an als ausgefallen', () => {
  assert.deepEqual([...anfangsAusfaelle('')], ['esri']);
  assert.deepEqual([...anfangsAusfaelle(undefined)], ['esri']);
  assert.deepEqual([...anfangsAusfaelle('K')], []);
});

test('nach Ausfall von Esri: Köln bekommt NRW, Lübeck keine Quelle', () => {
  const koeln = luftbildNachAusfall('DE-NW', new Set(), 'esri');
  assert.equal(id(koeln.quelle), 'nrw');
  assert.deepEqual([...koeln.ausgefallen], ['esri']);
  const luebeck = luftbildNachAusfall('DE', new Set(), 'esri');
  assert.equal(luebeck.quelle, null);
});

test('Ausfallmenge wird nicht verändert', () => {
  const s = new Set();
  luftbildNachAusfall('DE-NW', s, 'esri');
  assert.equal(s.size, 0);
});

test('Ladezeitgrenze ist gesetzt', () => {
  assert.equal(LADE_TIMEOUT_MS, 8000);
});

import { bewerteLaden } from '../js/quellen.js';
test('Zeitgrenze mit schon geladenen Kacheln heißt langsam, nicht Ausfall', () => {
  assert.equal(bewerteLaden(5, 'timeout'), 'langsam');
  assert.equal(bewerteLaden(0, 'timeout'), 'ausfall');
});
test('fertig ohne eine einzige Kachel heißt Ausfall', () => {
  assert.equal(bewerteLaden(0, 'idle'), 'ausfall');
  assert.equal(bewerteLaden(3, 'idle'), 'bereit');
});
