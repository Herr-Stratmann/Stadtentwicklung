import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baueSicherungstext } from '../js/sicherung.js';
import { neuerQuizZustand, antworte } from '../js/quiz.js';

const EPOCHEN = [{ id: 'hochmittelalter', name: 'Hochmittelalter' }, { id: 'jh20', name: '20. Jahrhundert' }];
const MERKMALE = [{ id: 'marktplatz', text: 'Marktplatz im Zentrum' }, { id: 'raster', text: 'Rasterförmiges Straßennetz' }];
const STAEDTE = [{ id: 'f', name: 'Freiburg' }];
const aufgabe = { id: 'a1', stadtId: 'f', stufe: 1, epochen: { zulaessig: ['hochmittelalter'], mindestens: 1 }, merkmale: { tragend: ['marktplatz'], zulaessig: [] }, begruendung: 'Markt in der Mitte.' };

test('leerer Zustand ergibt Hinweis', () => {
  assert.equal(baueSicherungstext(neuerQuizZustand([aufgabe]), EPOCHEN, MERKMALE, STAEDTE), 'Noch keine Aufgaben bearbeitet.');
});

test('bearbeitete Aufgabe mit Stadt, Epochennamen, Merkmalen, Hilfen und Begründung', () => {
  const z = antworte(neuerQuizZustand([aufgabe]), 'a1', { epochen: ['hochmittelalter'], merkmale: ['marktplatz', 'raster'], hilfen: ['luftbild', 'karte'] });
  const t = baueSicherungstext(z, EPOCHEN, MERKMALE, STAEDTE);
  assert.match(t, /Freiburg/);
  assert.match(t, /Hochmittelalter/);
  assert.doesNotMatch(t, /hochmittelalter/);
  assert.match(t, /Marktplatz im Zentrum/);
  assert.match(t, /Rasterförmiges Straßennetz/);
  assert.match(t, /Luftbild, Karte/);
  assert.match(t, /Markt in der Mitte\./);
  assert.match(t, /Epoche: richtig/);
  assert.match(t, /Merkmale: noch nicht ganz/);
});

import { baueLagetext } from '../js/sicherung.js';
const LAGEFAKTOREN = [{ id: 'furt', text: 'Furt (Flussübergang)' }, { id: 'handelswege', text: 'Kreuzung von Handelswegen' }];

test('Lagetypen: leer ergibt leeren Text', () => {
  assert.equal(baueLagetext({}, STAEDTE, LAGEFAKTOREN), '');
});

test('Lagetypen: Stadt, gewählte Faktoren und eigene Begründung', () => {
  const t = baueLagetext({ f: { gewaehlt: ['furt', 'handelswege'], begruendung: 'Fluss und Straße.' } }, STAEDTE, LAGEFAKTOREN);
  assert.match(t, /Lagetypen/);
  assert.match(t, /Freiburg: Furt \(Flussübergang\), Kreuzung von Handelswegen/);
  assert.match(t, /Fluss und Straße\./);
});
