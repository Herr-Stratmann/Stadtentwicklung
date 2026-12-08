import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEITBILD_MODELLE } from '../js/modelle/leitbilder.js';
import { LEITBILDER } from '../daten/entwicklung.js';
import { abstandZuLinie } from '../js/modelle/werkzeug.js';

const IDS = LEITBILDER.map(l => l.id);

test('für jedes Leitbild ein Modell', () => {
  assert.deepEqual(Object.keys(LEITBILD_MODELLE).sort(), [...IDS].sort());
});

for (const id of IDS) {
  test(`${id}: vollständig, deterministisch, im Ausschnitt, keine Häuser auf Straßen`, () => {
    const m = LEITBILD_MODELLE[id]();
    assert.ok(m.haeuser.length + m.koerper.length >= 20, 'genug Bauten');
    assert.ok(m.etiketten.length >= 3, 'Beschriftungen');
    assert.deepEqual(LEITBILD_MODELLE[id](), m);
    for (const h of m.haeuser) {
      assert.ok(Math.abs(h.x) <= 125 && Math.abs(h.z) <= 90, `außerhalb: ${h.x},${h.z}`);
      for (const w of m.wege.filter(w => !w.ueberlagert)) assert.ok(abstandZuLinie(h.x, h.z, w.p) >= w.b / 2, `Haus ${h.x},${h.z} auf Weg`);
    }
  });
}

test('Gartenstadt: Grüngürtel um eine Kernstadt, Bahnverbindung', () => {
  const m = LEITBILD_MODELLE.gartenstadt();
  assert.ok(m.flaechen.some(f => f.gruenguertel));
  assert.ok(m.wege.some(w => w.bahn));
});

test('Charta von Athen: vier getrennte Funktionszonen', () => {
  const funktionen = new Set(LEITBILD_MODELLE.charta_athen().flaechen.map(f => f.funktion).filter(Boolean));
  assert.deepEqual([...funktionen].sort(), ['arbeiten', 'freizeit', 'verkehr', 'wohnen']);
});

test('Urbanität durch Dichte: Hochhäuser mit mindestens 20 Geschossen (≥ 30 Einheiten)', () => {
  const m = LEITBILD_MODELLE.urbanitaet_dichte();
  assert.ok([...m.haeuser.map(h => h.hoch), ...m.koerper.map(k => k.h ?? 0)].some(h => h >= 30));
});

test('Autogerechte Stadt: breite Schneise', () => {
  assert.ok(LEITBILD_MODELLE.autogerecht().wege.some(w => w.b >= 10));
});

test('Behutsam/ökologisch: Stufe 2 hat mehr Grün als Stufe 1', () => {
  const gruen = m => m.flaechen.filter(f => f.gruen).length + (m.baeume?.length ?? 0);
  assert.ok(gruen(LEITBILD_MODELLE.behutsam_oekologisch(2)) > gruen(LEITBILD_MODELLE.behutsam_oekologisch(1)));
});
