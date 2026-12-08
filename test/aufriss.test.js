import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hausAufrissSvg } from '../js/aufriss.js';

const haus = { nr: 12, stockwerke: 4 };
const wohnungen = ['untere', 'untere', 'andere', 'pioniere', 'pioniere', 'andere', 'untere', 'andere'];

test('Aufriss: je Stockwerk zwei Wohnungen mit Gruppe, Laden im Erdgeschoss, Miete als Annahme', () => {
  const svg = hausAufrissSvg({ haus, stufe: 1, sanierung: false, wohnungen, miete: 6.5, laden: 'Atelier in leerem Laden' });
  assert.equal((svg.match(/data-gruppe=/g) || []).length, 8);
  assert.match(svg, /Atelier in leerem Laden/);
  assert.match(svg, /Annahme/);
  assert.doesNotMatch(svg, /Dachgeschoss/);
  assert.doesNotMatch(svg, /data-geruest/);
});

test('Aufriss: Dachausbau bei Luxusmodernisierung, Gerüst während der Sanierung, Text maskiert', () => {
  const svg = hausAufrissSvg({ haus: { nr: 3, stockwerke: 5 }, stufe: 4, sanierung: true, wohnungen: Array(10).fill('gentrifier'), miete: 15, laden: 'Bar <Mode>' });
  assert.match(svg, /Dachgeschoss/);
  assert.match(svg, /data-geruest/);
  assert.equal((svg.match(/data-gruppe="gentrifier"/g) || []).length, 10);
  assert.match(svg, /Bar &lt;Mode&gt;/);
});
