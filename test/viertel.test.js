import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HAEUSER, STADTRAND } from '../js/modelle/viertel.js';

const flaeche = h => { const quer = h.ry % Math.PI !== 0; const bx = quer ? h.tiefe : h.breite, bz = quer ? h.breite : h.tiefe; return { x0: h.x - bx / 2, x1: h.x + bx / 2, z0: h.z - bz / 2, z1: h.z + bz / 2 }; };

test('Viertel: 40 Häuser in 4 Blöcken zu je 10', () => {
  assert.equal(HAEUSER.length, 40);
  for (const b of [0, 1, 2, 3]) assert.equal(HAEUSER.filter(h => h.block === b).length, 10);
  assert.deepEqual(HAEUSER.map(h => h.nr), Array.from({ length: 40 }, (_, i) => i + 1));
});

test('Abstand zur Pionier-Straße normiert 0 … 1, zehn Gemeinwohl-Häuser in allen Blöcken', () => {
  const a = HAEUSER.map(h => h.abstand);
  assert.equal(Math.min(...a), 0);
  assert.equal(Math.max(...a), 1);
  const gw = HAEUSER.filter(h => h.gemeinwohl);
  assert.equal(gw.length, 10);
  assert.equal(new Set(gw.map(h => h.block)).size, 4);
});

test('Häuser überlappen sich nicht und liegen nicht im Stadtrand', () => {
  const f = HAEUSER.map(flaeche);
  for (let i = 0; i < f.length; i++) for (let j = i + 1; j < f.length; j++) {
    const a = f[i], b = f[j];
    assert.ok(!(a.x0 < b.x1 - 0.01 && b.x0 < a.x1 - 0.01 && a.z0 < b.z1 - 0.01 && b.z0 < a.z1 - 0.01), `Haus ${i + 1} und ${j + 1}`);
  }
  assert.ok(f.every(a => a.x1 < STADTRAND.x0));
});

test('Jedes Haus hat eine Vorderseite zur Straße und 4–5 Stockwerke', () => {
  for (const h of HAEUSER) {
    assert.ok([4, 5].includes(h.stockwerke));
    assert.equal(Math.hypot(h.vorne[0], h.vorne[1]), 1);
  }
});
