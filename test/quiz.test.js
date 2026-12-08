import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HILFE_REIHENFOLGE, naechsteHilfe, kannAuswerten, bewerte, neuerQuizZustand, antworte, nochmal } from '../js/quiz.js';

const aufgabe = {
  id: 't1', stadtId: 's', stufe: 2,
  epochen: { zulaessig: ['hochmittelalter', 'industrialisierung'], mindestens: 2 },
  merkmale: { tragend: ['ovale_mauer', 'marktplatz', 'raster'], zulaessig: ['kirche'] },
  begruendung: 'Ovaler Kern und Rasterviertel.'
};
const merk = ['ovale_mauer', 'marktplatz'];

test('Hilfereihenfolge ist Luftbild, Karte, Schwarzplan', () => {
  assert.deepEqual(HILFE_REIHENFOLGE, ['luftbild', 'karte', 'schwarzplan']);
  assert.equal(naechsteHilfe('luftbild'), 'karte');
  assert.equal(naechsteHilfe('karte'), 'schwarzplan');
  assert.equal(naechsteHilfe('schwarzplan'), null);
});

test('Epochenpunkt nur bei allen zulässigen und genug Epochen', () => {
  assert.equal(bewerte(aufgabe, { epochen: ['hochmittelalter', 'industrialisierung'], merkmale: merk, hilfen: [] }).epochePunkt, true);
  assert.equal(bewerte(aufgabe, { epochen: ['hochmittelalter'], merkmale: merk, hilfen: [] }).epochePunkt, false);
  assert.equal(bewerte(aufgabe, { epochen: ['hochmittelalter', 'industrialisierung', 'jh20'], merkmale: merk, hilfen: [] }).epochePunkt, false);
});

test('Merkmalspunkt braucht zwei tragende und keine falschen Merkmale', () => {
  const e = ['hochmittelalter', 'industrialisierung'];
  assert.equal(bewerte(aufgabe, { epochen: e, merkmale: ['ovale_mauer', 'marktplatz'], hilfen: [] }).merkmalPunkt, true);
  assert.equal(bewerte(aufgabe, { epochen: e, merkmale: ['ovale_mauer', 'kirche'], hilfen: [] }).merkmalPunkt, false);
  const r = bewerte(aufgabe, { epochen: e, merkmale: ['ovale_mauer'], hilfen: [] });
  assert.equal(r.merkmalPunkt, false);
  assert.deepEqual(r.fehlendeMerkmale, ['marktplatz', 'raster']);
  const f = bewerte(aufgabe, { epochen: e, merkmale: ['ovale_mauer', 'marktplatz', 'bahnhof'], hilfen: [] });
  assert.equal(f.merkmalPunkt, false);
  assert.deepEqual(f.falscheMerkmale, ['bahnhof']);
});

test('Bei nur einem tragenden Merkmal genügt eines', () => {
  const a1 = { ...aufgabe, merkmale: { tragend: ['raster'], zulaessig: [] } };
  assert.equal(bewerte(a1, { epochen: ['hochmittelalter', 'industrialisierung'], merkmale: ['raster'], hilfen: [] }).merkmalPunkt, true);
});

test('Hilfen werden zurückgegeben und ändern keinen Punkt', () => {
  const ant = { epochen: ['hochmittelalter', 'industrialisierung'], merkmale: merk };
  const ohne = bewerte(aufgabe, { ...ant, hilfen: [] });
  const mit = bewerte(aufgabe, { ...ant, hilfen: ['luftbild', 'karte'] });
  assert.deepEqual(mit.hilfen, ['luftbild', 'karte']);
  assert.equal(mit.epochePunkt, ohne.epochePunkt);
  assert.equal(mit.merkmalPunkt, ohne.merkmalPunkt);
  assert.equal(mit.begruendung, 'Ovaler Kern und Rasterviertel.');
});

test('Auswerten erst mit mindestens einer Epoche', () => {
  assert.equal(kannAuswerten({ epochen: [] }), false);
  assert.equal(kannAuswerten({ epochen: ['jh20'] }), true);
});

test('antworte sperrt, zweites antworte ändert nichts, nochmal setzt zurück', () => {
  let z = neuerQuizZustand([aufgabe]);
  assert.equal(z.aufgaben.t1.gesperrt, false);
  z = antworte(z, 't1', { epochen: ['hochmittelalter', 'industrialisierung'], merkmale: merk, hilfen: ['karte'] });
  assert.equal(z.aufgaben.t1.gesperrt, true);
  assert.equal(z.aufgaben.t1.ergebnis.epochePunkt, true);
  const z2 = antworte(z, 't1', { epochen: ['jh20'], merkmale: [], hilfen: [] });
  assert.deepEqual(z2.aufgaben.t1, z.aufgaben.t1);
  const z3 = nochmal(z2, 't1');
  assert.equal(z3.aufgaben.t1.gesperrt, false);
  assert.equal(z3.aufgaben.t1.ergebnis, null);
  assert.deepEqual(z3.aufgaben.t1.antwort, { epochen: [], merkmale: [], hilfen: [] });
  assert.equal(z.aufgaben.t1.gesperrt, true, 'Zustand ist unveränderlich');
});

test('antworte funktioniert ohne structuredClone (Safari 15.0–15.3)', () => {
  const alt = globalThis.structuredClone;
  globalThis.structuredClone = undefined;
  try {
    const ant = { epochen: ['hochmittelalter', 'industrialisierung'], merkmale: ['ovale_mauer'], hilfen: ['karte'] };
    const z = antworte(neuerQuizZustand([aufgabe]), 't1', ant);
    ant.hilfen.push('schwarzplan');
    assert.deepEqual(z.aufgaben.t1.antwort.hilfen, ['karte']);
  } finally { globalThis.structuredClone = alt; }
});

import { themenGruppen } from '../js/quiz.js';
import { EPOCHEN } from '../daten/epochen.js';
import { MERKMALE, MERKMAL_THEMEN } from '../daten/merkmale.js';
import { LEITBILDER, LEITBILD_MERKMALE, LEITBILD_MERKMAL_THEMEN } from '../daten/entwicklung.js';

function pruefeNeutral(gruppen, alleIds, loesungen, namen) {
  const ids = gruppen.flatMap(([, liste]) => liste);
  assert.equal(ids.length, new Set(ids).size, 'Merkmal doppelt');
  assert.deepEqual([...ids].sort(), [...alleIds].sort(), 'Merkmal fehlt oder unbekannt');
  for (const [titel, liste] of gruppen) {
    for (const n of namen) assert.ok(!titel.toLowerCase().includes(n.toLowerCase()), `Überschrift „${titel}“ nennt „${n}“`);
    for (const l of loesungen) assert.ok(!(l.length > 1 && l.every(id => liste.includes(id)) && liste.length === l.length), `Gruppe „${titel}“ ist genau eine Lösung`);
  }
}

test('Quiz: Merkmale nach neutralen Themen, nicht nach Epochen gruppiert (verrät sonst die Lösung)', () => {
  pruefeNeutral(themenGruppen(MERKMALE.map(m => m.id), MERKMAL_THEMEN), MERKMALE.map(m => m.id), EPOCHEN.map(e => e.merkmale), ['Römer', 'Mittelalter', 'Neuzeit', 'Industrialisierung', 'Jahrhundert']);
});

test('Leitbild-Detektiv: Merkmale nach neutralen Themen, nicht nach Leitbildern gruppiert', () => {
  pruefeNeutral(themenGruppen(LEITBILD_MERKMALE.map(m => m.id), LEITBILD_MERKMAL_THEMEN), LEITBILD_MERKMALE.map(m => m.id), LEITBILDER.map(l => l.merkmale), LEITBILDER.map(l => l.name));
});

test('themenGruppen: Merkmale ohne Thema landen unter „Weitere Merkmale“', () => {
  assert.deepEqual(themenGruppen(['a', 'b', 'c'], [['Eins', ['b']]]), [['Eins', ['b']], ['Weitere Merkmale', ['a', 'c']]]);
});

test('naechsteHilfe: nach Luftbild-Ausfall (Start im Schwarzplan) bleibt die Karte als Hilfe', async () => {
  const { naechsteHilfe } = await import('../js/quiz.js');
  assert.equal(naechsteHilfe('schwarzplan', ['schwarzplan']), 'karte');
  assert.equal(naechsteHilfe('karte', ['schwarzplan', 'karte']), null);
  assert.equal(naechsteHilfe('schwarzplan', ['luftbild', 'schwarzplan']), 'karte');
});

test('Quiz und Detektiv: bei Luftbild-Ausfall zuerst der unbeschriftete Schwarzplan', async () => {
  const { ERSATZ_BEI_LUFTBILDAUSFALL } = await import('../js/quiz.js');
  assert.equal(ERSATZ_BEI_LUFTBILDAUSFALL, 'schwarzplan');
});
