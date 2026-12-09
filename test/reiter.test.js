import { test } from 'node:test';
import assert from 'node:assert/strict';
import { routeAusHash, MODULE_JE_REITER, AUSGEBLENDET } from '../js/reiter.js';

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

test('Reiter Gentrifizierung: Einstieg, Module und Ergebnisse', () => {
  assert.deepEqual(routeAusHash('#gentrifizierung', 'entstehung', []), { reiter: 'gentrifizierung', modul: 'viertel' });
  assert.deepEqual(routeAusHash('#kurven', 'entstehung', []), { reiter: 'gentrifizierung', modul: 'kurven' });
  assert.deepEqual(routeAusHash('#ld', 'entstehung', []), { reiter: 'gentrifizierung', modul: 'ld' });
  assert.deepEqual(routeAusHash('#ergebnisse', 'gentrifizierung', []), { reiter: 'gentrifizierung', modul: 'ergebnisse' });
  assert.deepEqual(MODULE_JE_REITER.gentrifizierung, ['viertel', 'kurven', 'ld', 'wirklichkeit', 'ergebnisse']);
});

test('Beim Aufruf eines Moduls ist nur dessen Abschnitt sichtbar (auch beim ersten Aufruf per Adresse)', async () => {
  const { verborgeneAbschnitte } = await import('../js/reiter.js');
  assert.deepEqual(verborgeneAbschnitte(['epochen', 'koeln', 'ld'], 'ld'), { epochen: true, koeln: true, ld: false });
});

test('Ausgeblendeter Reiter (Gentrifizierung, vorübergehend): Adressen führen zum Start, Ergebnisse bleiben erreichbar', () => {
  assert.deepEqual(AUSGEBLENDET, ['gentrifizierung']);
  assert.deepEqual(routeAusHash('#gentrifizierung'), { reiter: 'entstehung', modul: 'epochen' });
  assert.deepEqual(routeAusHash('#viertel'), { reiter: 'entstehung', modul: 'epochen' });
  assert.deepEqual(routeAusHash('#ld', 'gentrifizierung'), { reiter: 'entstehung', modul: 'epochen' });
  assert.deepEqual(routeAusHash('#ergebnisse', 'gentrifizierung'), { reiter: 'entstehung', modul: 'ergebnisse' });
  assert.deepEqual(routeAusHash('#detektiv'), { reiter: 'entwicklung', modul: 'detektiv' });
});
