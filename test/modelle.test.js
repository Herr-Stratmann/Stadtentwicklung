import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MODELLE } from '../js/modelle/epochen3d.js';
import { abstandZuLinie, innerhalb } from '../js/modelle/werkzeug.js';

const IDS = ['roemerzeit', 'fruehmittelalter', 'hochmittelalter', 'spaetmittelalter', 'fruehe_neuzeit', 'industrialisierung', 'jh20'];

test('für jede Epoche gibt es ein Modell', () => {
  assert.deepEqual(Object.keys(MODELLE).sort(), [...IDS].sort());
});

for (const id of IDS) {
  test(`${id}: Modell ist vollständig und gleich bei jedem Aufruf`, () => {
    const m = MODELLE[id]();
    assert.ok(m.haeuser.length >= 20, 'genug Häuser');
    assert.ok(m.etiketten.length >= 3, 'Beschriftungen');
    assert.deepEqual(MODELLE[id](), m, 'deterministisch');
  });

  test(`${id}: kein Haus steht auf einer Straße`, () => {
    const m = MODELLE[id]();
    for (const h of m.haeuser) for (const w of m.wege) {
      const d = abstandZuLinie(h.x, h.z, w.p);
      assert.ok(d >= w.b / 2, `Haus bei ${h.x.toFixed(1)},${h.z.toFixed(1)} liegt auf Straße (Abstand ${d.toFixed(1)}, Breite ${w.b})`);
    }
  });

  test(`${id}: Häuser der Stadt liegen innerhalb der Stadtgrenze, alles im Bildausschnitt`, () => {
    const m = MODELLE[id]();
    for (const h of m.haeuser) {
      assert.ok(Math.abs(h.x) <= 125 && Math.abs(h.z) <= 90, `außerhalb des Ausschnitts: ${h.x},${h.z}`);
      if (h.innen) assert.ok(innerhalb(m.grenze, h.x, h.z), `Haus ${h.x.toFixed(1)},${h.z.toFixed(1)} außerhalb der Grenze`);
    }
  });
}

test('Häuser überlappen sich nicht übermäßig (Mittelpunkte mindestens 3 auseinander)', () => {
  for (const id of IDS) {
    const hs = MODELLE[id]().haeuser;
    for (let i = 0; i < hs.length; i++) for (let j = i + 1; j < hs.length; j++)
      assert.ok(Math.hypot(hs[i].x - hs[j].x, hs[i].z - hs[j].z) >= 3, `${id}: Häuser ${i} und ${j} zu dicht`);
  }
});
