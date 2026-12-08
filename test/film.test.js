import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filmSchritt, FILM_AUS } from '../js/film.js';

test('Start hält am ersten Halt', () => {
  assert.deepEqual(filmSchritt(FILM_AUS, 'start', 8), { modus: 'halt', index: 0 });
});

test('Weiter geht Halt für Halt bis zum Ende', () => {
  let z = filmSchritt(FILM_AUS, 'start', 3);
  z = filmSchritt(z, 'weiter', 3); assert.deepEqual(z, { modus: 'halt', index: 1 });
  z = filmSchritt(z, 'weiter', 3); assert.deepEqual(z, { modus: 'halt', index: 2 });
  z = filmSchritt(z, 'weiter', 3); assert.deepEqual(z, { modus: 'ende', index: 2 });
});

test('Stopp und Modulwechsel beenden den Film jederzeit', () => {
  const z = filmSchritt(filmSchritt(FILM_AUS, 'start', 8), 'weiter', 8);
  assert.deepEqual(filmSchritt(z, 'stop', 8), FILM_AUS);
  assert.deepEqual(filmSchritt(z, 'modulwechsel', 8), FILM_AUS);
});

test('Weiter ohne laufenden Film ändert nichts', () => {
  assert.deepEqual(filmSchritt(FILM_AUS, 'weiter', 8), FILM_AUS);
});
