import { test } from 'node:test';
import assert from 'node:assert/strict';
import { erstelleAnimationsliste } from '../js/animationen.js';

const ziel = () => ({ wert: 1 });
const setze = (z, w) => { z.wert = w; };

test('Einsinken ersetzt ein laufendes Wachsen derselben Gruppe (kein Aufflackern)', () => {
  const liste = erstelleAnimationsliste();
  const g = ziel();
  let entsorgt = 0;
  liste.wachsen(g, 0, 1000);
  liste.sinken(g, 100, 900, () => entsorgt++);
  liste.schritt(550, setze);
  assert.ok(g.wert < 0.9, `Gruppe sinkt (Wert ${g.wert}), statt weiter zu wachsen`);
  liste.schritt(1200, setze);
  assert.equal(entsorgt, 1);
  assert.equal(liste.anzahl(), 0);
});

test('leere() entsorgt einsinkende Gruppen, statt sie in der Szene zu vergessen', () => {
  const liste = erstelleAnimationsliste();
  let entsorgt = 0;
  liste.sinken(ziel(), 0, 900, () => entsorgt++);
  liste.wachsen(ziel(), 0, 900);
  liste.leere();
  assert.equal(entsorgt, 1);
  assert.equal(liste.anzahl(), 0);
});

test('Wachsen läuft von fast 0 bis 1, Einsinken vom aktuellen Wert bis fast 0', () => {
  const liste = erstelleAnimationsliste();
  const a = ziel(), b = ziel();
  liste.wachsen(a, 0, 1000);
  liste.schritt(0, setze);
  assert.ok(a.wert < 0.01);
  liste.schritt(1000, setze);
  assert.equal(a.wert, 1);
  b.wert = 0.6;
  liste.sinken(b, 0, 1000, () => {});
  liste.schritt(0, setze);
  assert.ok(Math.abs(b.wert - 0.6) < 1e-9);
});
