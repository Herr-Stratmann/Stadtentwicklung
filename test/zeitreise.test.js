import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getMapUrl, bboxUm, pixelGroesse, DIENSTE } from '../js/zeitreise.js';
import { AUSSCHNITTE } from '../daten/zeitreise.js';

test('bboxUm: Ausschnitt in EPSG:3857, Breite mit Mercator-Faktor, zentriert', () => {
  const [x0, y0, x1, y1] = bboxUm([6.95, 50.94], 2000, 1000);
  const faktor = 1 / Math.cos(50.94 * Math.PI / 180);
  assert.ok(Math.abs((x1 - x0) - 2000 * faktor) < 2000 * faktor * 0.01);
  assert.ok(Math.abs((y1 - y0) - 1000 * faktor) < 1000 * faktor * 0.01);
  assert.ok(Math.abs((x0 + x1) / 2 - 6378137 * 6.95 * Math.PI / 180) < 1);
});

test('getMapUrl: WMS 1.3.0 mit Layer, CRS, BBOX und Größe', () => {
  const url = getMapUrl('tranchot', [1, 2, 3, 4], 1000, 700);
  assert.match(url, /^https:\/\/www\.wms\.nrw\.de\/geobasis\/wms_nw_tranchot\?/);
  for (const teil of ['SERVICE=WMS', 'VERSION=1.3.0', 'REQUEST=GetMap', 'LAYERS=nw_tranchot', 'CRS=EPSG:3857', 'BBOX=1,2,3,4', 'WIDTH=1000', 'HEIGHT=700', 'FORMAT=image/jpeg'])
    assert.ok(url.includes(teil), teil);
  assert.match(getMapUrl('uraufnahme', [1, 2, 3, 4], 10, 10), /LAYERS=nw_uraufnahme_rw/);
  assert.match(getMapUrl('neuaufnahme', [1, 2, 3, 4], 10, 10), /wms_nw_neuaufnahme\?.*LAYERS=nw_neuaufnahme&/);
  assert.match(getMapUrl('dop', [1, 2, 3, 4], 10, 10), /wms_nw_dop\?.*LAYERS=nw_dop_rgb/);
  assert.throws(() => getMapUrl('xx', [1, 2, 3, 4], 10, 10));
});

test('pixelGroesse: Seitenverhältnis bleibt, höchstens die gewünschte Breite', () => {
  assert.deepEqual(pixelGroesse({ breite: 4000, hoehe: 3000 }, 1200), [1200, 900]);
});

test('vier Ausschnitte mit gültigen Karten, Aufträgen und Selbstkontrolle', () => {
  assert.equal(AUSSCHNITTE.length, 4);
  for (const a of AUSSCHNITTE) {
    assert.ok(a.karten.length >= 2 && a.karten.every(k => DIENSTE[k] && k !== 'dop'), a.id);
    for (const f of ['id', 'name', 'auftrag', 'selbstkontrolle', 'beleg']) assert.ok(String(a[f]).length > 3, `${a.id}: ${f}`);
    assert.ok(a.breite >= 800 && a.breite <= 8000 && a.hoehe >= 600, a.id);
    assert.ok(a.lonlat[0] > 6.7 && a.lonlat[0] < 7.1 && a.lonlat[1] > 50.85 && a.lonlat[1] < 51.05, a.id);
  }
});

import { ladeHinweis } from '../js/zeitreise.js';

test('ladeHinweis: langsames Laden wird nach der Wartezeit gemeldet, mit Server', () => {
  const h = ladeHinweis({ offen: 2, fehler: [], langsam: true });
  assert.match(h.text, /lädt langsam/);
  assert.match(h.text, /www\.wms\.nrw\.de/);
  assert.equal(h.warnung, true);
});

test('ladeHinweis: zwei Ausfälle werden beide genannt', () => {
  const h = ladeHinweis({ offen: 0, fehler: ['Tranchot-Karte', 'Luftbild'], langsam: false });
  assert.match(h.text, /Tranchot-Karte/);
  assert.match(h.text, /Luftbild/);
  assert.equal(h.warnung, true);
});

test('ladeHinweis: während des Ladens neutral, danach leer', () => {
  assert.deepEqual(ladeHinweis({ offen: 2, fehler: [], langsam: false }), { text: 'Karten werden geladen …', warnung: false });
  assert.deepEqual(ladeHinweis({ offen: 0, fehler: [], langsam: false }), { text: '', warnung: false });
});
