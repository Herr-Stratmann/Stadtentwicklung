import { test } from 'node:test';
import assert from 'node:assert/strict';
import { routeAusHash, MODULE_JE_REITER } from '../js/reiter.js';

test('Module der Entstehung landen im Reiter Entstehung', () => {
  assert.deepEqual(routeAusHash('#quiz'), { reiter: 'entstehung', modul: 'quiz' });
  assert.deepEqual(routeAusHash('#epochen'), { reiter: 'entstehung', modul: 'epochen' });
});

test('Module der Entwicklung landen im Reiter Entwicklung', () => {
  assert.deepEqual(routeAusHash('#detektiv'), { reiter: 'entwicklung', modul: 'detektiv' });
  assert.deepEqual(routeAusHash('#entwicklung'), { reiter: 'entwicklung', modul: 'koeln' });
});

test('Unbekanntes oder leeres Ziel führt zu Entstehung/Epochen', () => {
  assert.deepEqual(routeAusHash(''), { reiter: 'entstehung', modul: 'epochen' });
  assert.deepEqual(routeAusHash('#xyz'), { reiter: 'entstehung', modul: 'epochen' });
});

test('Ergebnisse gehören zu beiden Reitern und bleiben im aktuellen', () => {
  assert.deepEqual(routeAusHash('#ergebnisse', 'entwicklung'), { reiter: 'entwicklung', modul: 'ergebnisse' });
  assert.deepEqual(routeAusHash('#ergebnisse'), { reiter: 'entstehung', modul: 'ergebnisse' });
  assert.ok(MODULE_JE_REITER.entwicklung.includes('ergebnisse'));
});
