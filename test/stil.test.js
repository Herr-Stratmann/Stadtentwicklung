import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baueStil } from '../js/stil.js';
import { LUFTBILD_QUELLEN } from '../js/quellen.js';

const esri = LUFTBILD_QUELLEN.find(q => q.id === 'esri');
const nrw = LUFTBILD_QUELLEN.find(q => q.id === 'nrw');

test('Schwarzplan: nur Hintergrund, Wasser und Gebäude, keine Beschriftung', () => {
  const s = baueStil('schwarzplan', {});
  assert.ok(s.layers.every(l => l.type === 'background' || ['building', 'water'].includes(l['source-layer'])));
  assert.ok(s.layers.some(l => l['source-layer'] === 'building'));
  assert.ok(!s.layers.some(l => l.type === 'symbol'));
  assert.equal(s.layers.find(l => l['source-layer'] === 'building').paint['fill-color'], '#000000');
});

test('Karte: mit Straßennamen', () => {
  const s = baueStil('karte', {});
  assert.ok(s.layers.some(l => l.type === 'symbol' && l['source-layer'] === 'transportation_name'));
  assert.match(s.sources.omt.url, /^https:\/\/tiles\.openfreemap\.org\/planet$/);
  assert.ok(s.glyphs.startsWith('https://tiles.openfreemap.org/fonts/'));
});

test('Luftbild Esri: Raster, 256 px, Schlüssel in URL, maxzoom höchstens 18, Quellenangabe', () => {
  const s = baueStil('luftbild', { quelle: esri, esriKey: 'K' });
  const src = Object.values(s.sources)[0];
  assert.equal(src.type, 'raster');
  assert.equal(src.tileSize, 256);
  assert.ok(src.tiles[0].includes('token=K'));
  assert.ok(src.maxzoom <= 18);
  assert.ok(src.attribution.includes('Esri'));
});

test('Luftbild NRW: ohne Schlüssel in der URL', () => {
  const s = baueStil('luftbild', { quelle: nrw, esriKey: 'K' });
  assert.ok(!Object.values(s.sources)[0].tiles[0].includes('token'));
});

test('unbekannte Ansicht wirft einen Fehler', () => {
  assert.throws(() => baueStil('relief', {}));
});

test('Karte zeigt auch schmale Flüsse als Linien', () => {
  const s = baueStil('karte', {});
  assert.ok(s.layers.some(l => l.type === 'line' && l['source-layer'] === 'waterway'));
});
