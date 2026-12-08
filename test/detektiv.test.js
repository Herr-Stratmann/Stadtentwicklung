import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DETEKTIV_AUFGABEN, alsQuizAufgaben } from '../daten/detektiv.js';
import { LEITBILDER, LEITBILD_MERKMALE } from '../daten/entwicklung.js';
import { bewerte } from '../js/quiz.js';

const leitbilder = new Set(LEITBILDER.map(l => l.id));
const merkmale = new Set(LEITBILD_MERKMALE.map(m => m.id));

test('jede Aufgabe verweist auf gültige Leitbilder und Merkmale, Zoom und Grenzen stimmen', () => {
  assert.ok(DETEKTIV_AUFGABEN.length >= 6);
  for (const a of DETEKTIV_AUFGABEN) {
    for (const l of a.leitbilder.zulaessig) assert.ok(leitbilder.has(l), `${a.id}: ${l}`);
    for (const m of [...a.merkmale.tragend, ...a.merkmale.zulaessig]) assert.ok(merkmale.has(m), `${a.id}: ${m}`);
    const { start, min, max } = a.zoom;
    assert.ok(min >= 14 && max <= 18 && start >= min && start <= max, `${a.id}: Zoom`);
    const [[w, s], [o, n]] = a.grenzen, [x, y] = a.zentrum;
    assert.ok(x > w && x < o && y > s && y < n, `${a.id}: Zentrum in Grenzen`);
    if (a.stufe >= 2) assert.ok(a.leitbilder.mindestens >= 2 && a.leitbilder.zulaessig.length >= 2, `${a.id}: Stufe 2`);
    for (const f of ['ort', 'land', 'datum', 'begruendung']) assert.ok(String(a[f]).length > 2, `${a.id}: ${f}`);
  }
});

test('Bewertung funktioniert mit Leitbild-IDs über die Quiz-Logik', () => {
  const [a] = alsQuizAufgaben(DETEKTIV_AUFGABEN.filter(x => x.id === 'chorweiler'));
  const r = bewerte(a, { epochen: ['urbanitaet_dichte'], merkmale: ['lb_hochhaus', 'lb_grosswohnsiedlung'], hilfen: [] });
  assert.ok(r.epochePunkt && r.merkmalPunkt);
  const f = bewerte(a, { epochen: ['gartenstadt'], merkmale: ['lb_kleinhaeuser'], hilfen: [] });
  assert.ok(!f.epochePunkt && !f.merkmalPunkt);
});

test('Ortsname steht nicht in der Frage, nur in der Lösung', () => {
  for (const a of DETEKTIV_AUFGABEN) assert.ok(!('frage' in a) || !a.frage.includes(a.ort), a.id);
});
