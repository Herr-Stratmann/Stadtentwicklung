import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MODELLE, FORMMODELLE } from '../js/modelle/epochen3d.js';
import { EPOCHEN } from '../daten/epochen.js';
import { abstandZuLinie, innerhalb } from '../js/modelle/werkzeug.js';

const IDS = ['roemerzeit', 'fruehmittelalter', 'hochmittelalter', 'spaetmittelalter', 'fruehe_neuzeit', 'industrialisierung', 'jh20'];

test('für jede Epoche gibt es ein Modell', () => {
  assert.deepEqual(Object.keys(MODELLE).sort(), [...IDS].sort());
});

const FORMEN = ['festungsstadt', 'residenzstadt', 'planstadt'];
const ALLE = { ...MODELLE, ...Object.fromEntries(FORMEN.map(f => [`form:${f}`, FORMMODELLE[f]])) };

test('Frühe Neuzeit: je Form ein Modell, passend zu den Formen in den Epochendaten', () => {
  assert.deepEqual(Object.keys(FORMMODELLE).sort(), [...FORMEN].sort());
  const fn = EPOCHEN.find(e => e.id === 'fruehe_neuzeit');
  assert.deepEqual(fn.formen.map(f => f.id).sort(), [...FORMEN].sort());
  assert.deepEqual(MODELLE.fruehe_neuzeit(), FORMMODELLE.festungsstadt(), 'Standardmodell ist die Festungsstadt');
});

test('Residenzstadt: Straßen laufen strahlenförmig auf den Schlossturm zu', () => {
  const m = FORMMODELLE.residenzstadt();
  const turm = m.koerper.find(k => k.typ === 'zylinder' && k.turm);
  assert.ok(turm, 'Schlossturm als Körper mit turm: true');
  assert.ok(m.etiketten.some(e => e.text.includes('Schloss')), 'Beschriftung Schloss');
  // Verlängerung jeder Strahlenstraße trifft den Turm (Abstand der Geraden zum Turm < 3)
  const strahlen = m.wege.filter(w => {
    const [[ax, az], [bx, bz]] = [w.p[0], w.p[w.p.length - 1]];
    const l = Math.hypot(bx - ax, bz - az);
    return l > 20 && Math.abs((bx - ax) * (az - turm.z) - (bz - az) * (ax - turm.x)) / l < 3;
  });
  assert.ok(strahlen.length >= 9, `nur ${strahlen.length} Strahlen`);
});

test('Planstadt: großer quadratischer Platz ohne Häuser in der Mitte', () => {
  const m = FORMMODELLE.planstadt();
  const p = m.flaechen.find(f => f.platz);
  assert.ok(p && p.form === 'rect', 'Platz als Rechteck mit platz: true');
  const b = p.x1 - p.x0, t = p.z1 - p.z0;
  assert.ok(b >= 80 && t >= 80 && Math.abs(b - t) <= 10, `Platz ${b} × ${t}`);
  for (const h of m.haeuser) assert.ok(!(h.x > p.x0 && h.x < p.x1 && h.z > p.z0 && h.z < p.z1), `Haus auf dem Platz: ${h.x},${h.z}`);
});

for (const id of Object.keys(ALLE)) {
  const MODELL = ALLE[id];
  test(`${id}: Modell ist vollständig und gleich bei jedem Aufruf`, () => {
    const m = MODELL();
    assert.ok(m.haeuser.length >= 20, 'genug Häuser');
    assert.ok(m.etiketten.length >= 3, 'Beschriftungen');
    assert.deepEqual(MODELL(), m, 'deterministisch');
  });

  test(`${id}: kein Haus steht auf einer Straße`, () => {
    const m = MODELL();
    for (const h of m.haeuser) for (const w of m.wege) {
      const d = abstandZuLinie(h.x, h.z, w.p);
      assert.ok(d >= w.b / 2, `Haus bei ${h.x.toFixed(1)},${h.z.toFixed(1)} liegt auf Straße (Abstand ${d.toFixed(1)}, Breite ${w.b})`);
    }
  });

  test(`${id}: Häuser der Stadt liegen innerhalb der Stadtgrenze, alles im Bildausschnitt`, () => {
    const m = MODELL();
    for (const h of m.haeuser) {
      assert.ok(Math.abs(h.x) <= 125 && Math.abs(h.z) <= 90, `außerhalb des Ausschnitts: ${h.x},${h.z}`);
      if (h.innen) assert.ok(innerhalb(m.grenze, h.x, h.z), `Haus ${h.x.toFixed(1)},${h.z.toFixed(1)} außerhalb der Grenze`);
    }
  });
}

test('Häuser überlappen sich nicht übermäßig (Mittelpunkte mindestens 3 auseinander)', () => {
  for (const id of Object.keys(ALLE)) {
    const hs = ALLE[id]().haeuser;
    for (let i = 0; i < hs.length; i++) for (let j = i + 1; j < hs.length; j++)
      assert.ok(Math.hypot(hs[i].x - hs[j].x, hs[i].z - hs[j].z) >= 3, `${id}: Häuser ${i} und ${j} zu dicht`);
  }
});
