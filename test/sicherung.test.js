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

import { baueEntwicklungstext } from '../js/sicherung.js';
import { HALTE, LEITBILDER, LEITBILD_MERKMALE } from '../daten/entwicklung.js';
import { AUSSCHNITTE } from '../daten/zeitreise.js';
import { DETEKTIV_AUFGABEN, alsQuizAufgaben } from '../daten/detektiv.js';

test('Entwicklung: Notizen je Halt, Zeitreise und Leitbild-Vergleich; leere fehlen', () => {
  const daten = { HALTE, LEITBILDER, LEITBILD_MERKMALE, AUSSCHNITTE };
  const t = baueEntwicklungstext({ notizen: { festung: 'Mauer bremst', roemer: '  ', leitbilder: 'Kritik führt zu neuem Leitbild' }, zeitreise: { westen: 'Dörfer zusammengewachsen' } }, null, daten);
  assert.match(t, /Preußische Festungsstadt 1850[\s\S]*Mauer bremst/);
  assert.doesNotMatch(t, /Römerstadt Colonia/);
  assert.match(t, /Kölner Westen[\s\S]*Dörfer zusammengewachsen/);
  assert.match(t, /Kritik führt zu neuem Leitbild/);
});

test('Entwicklung: Detektiv-Ergebnisse mit Ort, Leitbild und Bewertung', () => {
  let z = neuerQuizZustand(alsQuizAufgaben(DETEKTIV_AUFGABEN));
  z = antworte(z, 'chorweiler', { epochen: ['urbanitaet_dichte'], merkmale: ['lb_hochhaus', 'lb_grosswohnsiedlung'], hilfen: ['luftbild'] });
  const t = baueEntwicklungstext({ notizen: {}, zeitreise: {} }, z, { HALTE, LEITBILDER, LEITBILD_MERKMALE, AUSSCHNITTE });
  assert.match(t, /Köln-Chorweiler[\s\S]*Urbanität durch Dichte[\s\S]*richtig/);
});

test('Entwicklung: ohne Einträge ein leerer Text', () => {
  assert.equal(baueEntwicklungstext({ notizen: {}, zeitreise: {} }, null, { HALTE, LEITBILDER, LEITBILD_MERKMALE, AUSSCHNITTE }), '');
});

test('Gentrifizierung: Ergebnisse aller vier Module, leer wenn nichts bearbeitet', async () => {
  const { baueGentritext } = await import('../js/sicherung.js');
  const { LD_KARTEN } = await import('../daten/ld-karten.js');
  const { M9_KARTEN, BEOBACHTUNGEN } = await import('../daten/gentri-wirklichkeit.js');
  const D = { LD_KARTEN, M9_KARTEN, BEOBACHTUNGEN };
  assert.equal(baueGentritext({ t: 0, schalter: {}, ld: {}, m9: {}, modelltest: [], notizen: {} }, D), '');
  const g = {
    t: 0, schalter: {}, modelltest: ['leerstand', 'ateliers'],
    notizen: { viertel: 'Erst Pioniere, dann Gentrifier.', stellung: { urteil: 'Die Stadt gehört allen.' } },
    insitu: { punkte: [20, 40, 50, 48, 46], notiz: 'Pioniere bleiben.', aufgedeckt: true },
    ld: { antworten: { jonas: { gruppe: 'pioniere', phase: 1, bewegung: 'zu' } }, geprueft: { jonas: true } },
    m9: { zuordnung: { a1: 1, o4: 2 }, geprueft: true }
  };
  const t = baueGentritext(g, D);
  for (const teil of ['Gentrifizierung', 'Erst Pioniere, dann Gentrifier.', 'Pioniere bleiben.', 'Jonas, 23', 'Pioniere · Phase 1 · ↑ zieht zu · richtig', '1 von 12 richtig', 'Viele leere Läden', 'Phase 1', 'Die Stadt gehört allen.'])
    assert.ok(t.includes(teil), teil);
});

test('Gentrifizierung: M9-Zuordnungen und Karten erscheinen in den Ergebnissen in gemischter Reihenfolge', async () => {
  const { baueGentritext } = await import('../js/sicherung.js');
  const { LD_KARTEN, LD_REIHENFOLGE } = await import('../daten/ld-karten.js');
  const { M9_KARTEN, M9_REIHENFOLGE, BEOBACHTUNGEN } = await import('../daten/gentri-wirklichkeit.js');
  const g = { t: 0, schalter: {}, modelltest: [], notizen: {}, ld: {}, m9: { zuordnung: Object.fromEntries(M9_KARTEN.map(k => [k.id, k.stufe])), geprueft: false } };
  const t = baueGentritext(g, { LD_KARTEN, M9_KARTEN, BEOBACHTUNGEN });
  const pos = M9_REIHENFOLGE.map(id => t.indexOf(M9_KARTEN.find(k => k.id === id).text));
  assert.ok(pos.every((p, i) => p > 0 && (i === 0 || p > pos[i - 1])));
  assert.notDeepEqual(M9_REIHENFOLGE, M9_KARTEN.map(k => k.id));
});
