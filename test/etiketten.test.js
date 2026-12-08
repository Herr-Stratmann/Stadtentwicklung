import { test } from 'node:test';
import assert from 'node:assert/strict';
import { verteileEtiketten } from '../js/etiketten.js';

// Etikett: Anker (x, y) = Mitte unten, Breite b, Höhe h
const kasten = (e, l) => ({ x0: e.x - e.b / 2, x1: e.x + e.b / 2, y0: e.y + l.dy - e.h, y1: e.y + l.dy });
const ueberlappt = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
function keineUeberlappung(liste, lage) {
  const sichtbar = liste.map((e, i) => [e, lage[i]]).filter(([e, l]) => e.sichtbar && l.sichtbar).map(([e, l]) => kasten(e, l));
  for (let i = 0; i < sichtbar.length; i++) for (let j = i + 1; j < sichtbar.length; j++)
    assert.ok(!ueberlappt(sichtbar[i], sichtbar[j]), `Etiketten ${i} und ${j} überlappen`);
}

test('getrennte Etiketten bleiben, wo sie sind', () => {
  const liste = [{ x: 100, y: 100, b: 80, h: 22, sichtbar: true }, { x: 300, y: 100, b: 80, h: 22, sichtbar: true }];
  assert.deepEqual(verteileEtiketten(liste, { breite: 800, hoehe: 600 }), [{ dy: 0, sichtbar: true }, { dy: 0, sichtbar: true }]);
});

test('überlappendes Etikett weicht aus (Praetorium über Rheininsel-Fall)', () => {
  const liste = [{ x: 400, y: 410, b: 300, h: 30, sichtbar: true }, { x: 450, y: 420, b: 260, h: 30, sichtbar: true }];
  const lage = verteileEtiketten(liste, { breite: 800, hoehe: 600 });
  assert.equal(lage[0].dy, 0);
  assert.ok(lage[1].sichtbar);
  keineUeberlappung(liste, lage);
});

test('viele Etiketten an einer Stelle: keine Überlappung, notfalls ausgeblendet', () => {
  const liste = Array.from({ length: 6 }, () => ({ x: 400, y: 300, b: 200, h: 24, sichtbar: true }));
  const lage = verteileEtiketten(liste, { breite: 800, hoehe: 600 });
  keineUeberlappung(liste, lage);
  assert.ok(lage.filter(l => l.sichtbar).length >= 3);
});

test('unsichtbare Etiketten zählen nicht und Etiketten bleiben im Bild', () => {
  const liste = [{ x: 400, y: 300, b: 200, h: 24, sichtbar: false }, { x: 400, y: 20, b: 200, h: 24, sichtbar: true }, { x: 400, y: 30, b: 200, h: 24, sichtbar: true }];
  const lage = verteileEtiketten(liste, { breite: 800, hoehe: 600 });
  assert.equal(lage[0].sichtbar, false);
  assert.equal(lage[1].dy, 0);
  assert.ok(lage[2].sichtbar && 30 + lage[2].dy - 24 >= 0, 'zweites Etikett weicht nach unten aus, nicht aus dem Bild');
  keineUeberlappung(liste, lage);
});
