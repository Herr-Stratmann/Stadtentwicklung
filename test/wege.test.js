import { test } from 'node:test';
import assert from 'node:assert/strict';
import { strassenWeg, punktAufWeg, STRASSEN } from '../js/gentri-wege.js';
import { HAEUSER } from '../js/modelle/viertel.js';

// Platz vor einem Haus (wie in viertel3d.js)
const platz = (h, q = 0) => { const [vx, vz] = h.vorne, d = h.tiefe / 2 + 1.6; return [h.x + vx * d + vz * q, h.z + vz * d - vx * q]; };
const aufStrasse = ([x, z]) => STRASSEN.senkrecht.some(sx => Math.abs(x - sx) <= 3) || STRASSEN.waagerecht.some(sz => Math.abs(z - sz) <= 3.2);

test('Zuzugsweg: vom linken Rand über Straßen bis vor das Haus, nur waagerecht/senkrecht', () => {
  for (const h of HAEUSER) {
    const ziel = platz(h), weg = strassenWeg([-70, 0], ziel);
    assert.deepEqual(weg[0], [-70, 0]);
    assert.deepEqual(weg.at(-1), ziel);
    for (let i = 1; i < weg.length; i++) assert.ok(weg[i][0] === weg[i - 1][0] || weg[i][1] === weg[i - 1][1], `Haus ${h.nr}: schräges Teilstück`);
    for (const p of weg.slice(1, -1)) assert.ok(aufStrasse(p), `Haus ${h.nr}: Knick ${p} nicht auf einer Straße`);
  }
});

test('Wegzug: vom Haus über Straßen zum Stadtrand', () => {
  const h = HAEUSER[12], weg = strassenWeg(platz(h), [70, 10]);
  assert.deepEqual(weg[0], platz(h));
  assert.deepEqual(weg.at(-1), [70, 10]);
  for (const p of weg.slice(1, -1)) assert.ok(aufStrasse(p));
});

test('Punkt auf dem Weg: Anfang, Ende, Mitte nach Länge', () => {
  const weg = [[0, 0], [10, 0], [10, 10]];
  assert.deepEqual(punktAufWeg(weg, 0), [0, 0]);
  assert.deepEqual(punktAufWeg(weg, 1), [10, 10]);
  assert.deepEqual(punktAufWeg(weg, 0.5), [10, 0]);
  assert.deepEqual(punktAufWeg(weg, 0.75), [10, 5]);
});
