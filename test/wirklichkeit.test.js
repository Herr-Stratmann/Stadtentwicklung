import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BERLIN, M9_KARTEN, BEOBACHTUNGEN, KRITIK } from '../daten/gentri-wirklichkeit.js';
import { bewerteM9, modelltest } from '../js/wirklichkeit.js';

test('Inhalte: Berlin je Phase, 12 M9-Karten (je Stufe Akteure, Kontext, Orte), getrennte Beobachtungen', () => {
  assert.deepEqual(BERLIN.map(b => b.phase), [1, 2, 3, 4, 5]);
  assert.equal(M9_KARTEN.length, 12);
  for (const s of [1, 2, 3, 4]) assert.deepEqual(M9_KARTEN.filter(k => k.stufe === s).map(k => k.art).sort(), ['akteure', 'kontext', 'orte']);
  const cafe = BEOBACHTUNGEN.find(b => /Café/.test(b.text)), spezial = BEOBACHTUNGEN.find(b => /Spezialgeschäft/.test(b.text));
  assert.ok(cafe && spezial && cafe.id !== spezial.id);
  assert.ok(KRITIK.some(k => /Schütz/.test(k.text)) && KRITIK.some(k => /touristisch/i.test(k.text)));
});

test('M9-Zuordnung wird gezählt, falsche Karten werden benannt', () => {
  const alle = Object.fromEntries(M9_KARTEN.map(k => [k.id, k.stufe]));
  assert.deepEqual(bewerteM9(alle), { richtig: 12, gesamt: 12, falsch: [], offen: [] });
  const r = bewerteM9({ ...alle, [M9_KARTEN[0].id]: 4 });
  assert.equal(r.richtig, 11);
  assert.deepEqual(r.falsch, [M9_KARTEN[0].id]);
  assert.equal(bewerteM9({}).offen.length, 12);
});

test('Modelltest: mindestens zwei Beobachtungen, Phase mit den meisten Treffern, Hinweis bei Mischung', () => {
  assert.equal(modelltest(['leerstand']).phasen.length, 0);
  assert.deepEqual(modelltest(['leerstand', 'ateliers']).phasen, [1]);
  assert.deepEqual(modelltest(['spezial', 'mieten', 'dachausbau']).phasen, [5]);
  const misch = modelltest(['leerstand', 'spezial']);
  assert.match(misch.text, /mehreren Phasen/);
});

test('Beobachtungen werden gemischt angezeigt, nicht nach Phase sortiert', async () => {
  const { BEOBACHTUNG_REIHENFOLGE } = await import('../daten/gentri-wirklichkeit.js');
  assert.deepEqual([...BEOBACHTUNG_REIHENFOLGE].sort(), BEOBACHTUNGEN.map(b => b.id).sort());
  const phasen = BEOBACHTUNG_REIHENFOLGE.map(id => BEOBACHTUNGEN.find(b => b.id === id).phasen[0]);
  assert.notDeepEqual(phasen, [...phasen].sort((a, b) => a - b));
});
