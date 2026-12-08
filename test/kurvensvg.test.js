import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kurvenSvg, zeitbandSvg, insituRueckmeldung, PUNKT_ZEITEN } from '../js/kurvensvg.js';

test('Kurvendiagramm: vier beschriftete Kurven, fünf Phasenspalten, Zeitcursor, y-Achse ohne Zahlen', () => {
  const svg = kurvenSvg({ t: 2.5 });
  assert.equal((svg.match(/data-kurve=/g) || []).length, 4);
  for (const n of ['untere soziale Schichten', 'Pioniere', 'Gentrifier', '„Andere“']) assert.ok(svg.includes(n), n);
  assert.equal((svg.match(/data-spalte=/g) || []).length, 5);
  assert.match(svg, /data-cursor/);
  const yTexte = [...svg.matchAll(/<text[^>]*class="y-achse"[^>]*>([^<]*)</g)].map(m => m[1]);
  assert.ok(yTexte.length >= 1 && yTexte.every(x => !/\d/.test(x)));
  assert.match(svg, /schematisch/);
});

test('Kurvendiagramm: Zeichnung mit Anfassern und aufgedeckte In-Situ-Kurve gestrichelt', () => {
  const svg = kurvenSvg({ t: 0, zeichnung: [20, 40, 50, 48, 45], zeigeInsitu: true });
  assert.equal((svg.match(/data-punkt=/g) || []).length, 5);
  assert.match(svg, /data-insitu[^>]*stroke-dasharray/);
  assert.doesNotMatch(kurvenSvg({ t: 0 }), /data-insitu/);
});

test('Zeitband nach Cornelsen: zwei überlappende Invasionen und Stagnation als Ausblick', () => {
  const svg = zeitbandSvg();
  assert.match(svg, /Invasion der Pioniere/);
  assert.match(svg, /Invasion der Gentrifier/);
  assert.match(svg, /Stagnation/);
  assert.match(svg, /Ergänzung Cornelsen/);
});

test('In-Situ-Rückmeldung: Grundmodell ist keine In-Situ-Kurve, gehaltene Pioniere schon', () => {
  assert.deepEqual(PUNKT_ZEITEN, [1, 2, 3, 4, 5]);
  const grund = insituRueckmeldung([20, 40, 50, 39, 30]);
  assert.equal(grund.ok, false);
  assert.ok(grund.hinweise.some(h => /bleiben/.test(h)));
  assert.equal(insituRueckmeldung([20, 40, 50, 48, 46]).ok, true);
  const frueh = insituRueckmeldung([10, 10, 10, 48, 46]);
  assert.equal(frueh.ok, false);
  assert.ok(frueh.hinweise.some(h => /Phase III/.test(h)));
});

test('Trends je Phase (für „Modell einblenden“): Richtung und Stärke wie in M3', async () => {
  const { trendsInPhase } = await import('../js/gentri.js');
  const p2 = trendsInPhase(1, {});
  assert.equal(p2.untere.pfeil, '↓↓');
  assert.equal(p2.pioniere.pfeil, '↑↑');
  assert.equal(p2.gentrifier.pfeil, '→');
  const p4 = trendsInPhase(3, {});
  assert.equal(p4.gentrifier.pfeil, '↑↑');
  assert.equal(p4.pioniere.pfeil, '↓↓');
  assert.equal(trendsInPhase(0, {}).andere.pfeil, '↓');
  assert.match(p2.pioniere.text, /stark/);
});

test('Kurvendiagramm hebt eine Gruppe hervor, die anderen treten zurück', () => {
  const svg = kurvenSvg({ t: 1, hervor: 'pioniere' });
  assert.match(svg, /data-kurve="pioniere"[^>]*stroke-width="5"/);
  assert.match(svg, /data-kurve="untere"[^>]*opacity="0.25"/);
  assert.doesNotMatch(kurvenSvg({ t: 1 }), /opacity="0.25"/);
});
