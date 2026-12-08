import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LD_KARTEN } from '../daten/ld-karten.js';
import { bewerteKarte, ldAuswertung, heldenImViertel } from '../js/ld.js';

const karte = id => LD_KARTEN.find(k => k.id === id);

test('16 Karten mit eindeutigen IDs, Lösung und Erklärung', () => {
  assert.equal(LD_KARTEN.length, 16);
  assert.equal(new Set(LD_KARTEN.map(k => k.id)).size, 16);
  for (const k of LD_KARTEN) {
    assert.ok(k.gruppen.length && k.phasen.length && k.bewegung.length && k.erklaerung, k.id);
    assert.ok(k.phasen.every(p => p >= 1 && p <= 5));
  }
  assert.ok(LD_KARTEN.filter(k => k.irritation).length >= 2);
  assert.ok(LD_KARTEN.filter(k => k.gruppen.includes('akteur')).length >= 4);
});

test('Phasenbereich: Familie Bauer passt in Phase 2 und 3, nicht in Phase 1', () => {
  const k = karte('bauer');
  assert.equal(bewerteKarte(k, { gruppe: 'untere', phase: 3, bewegung: 'weg' }).status, 'richtig');
  assert.equal(bewerteKarte(k, { gruppe: 'untere', phase: 2, bewegung: 'weg' }).status, 'richtig');
  const r = bewerteKarte(k, { gruppe: 'untere', phase: 1, bewegung: 'weg' });
  assert.equal(r.status, 'teilweise');
  assert.deepEqual(r.felder, { gruppe: true, phase: false, bewegung: true });
});

test('Mehrere zulässige Bewegungen und Gruppen (Hausprojekt, Nadine als In-Situ-Fall)', () => {
  assert.equal(bewerteKarte(karte('hausprojekt'), { gruppe: 'pioniere', phase: 2, bewegung: 'zu' }).status, 'richtig');
  assert.equal(bewerteKarte(karte('hausprojekt'), { gruppe: 'pioniere', phase: 2, bewegung: 'bleibt' }).status, 'richtig');
  assert.equal(bewerteKarte(karte('nadine'), { gruppe: 'gentrifier', phase: 5, bewegung: 'bleibt' }).status, 'richtig');
  assert.equal(bewerteKarte(karte('nadine'), { gruppe: 'pioniere', phase: 4, bewegung: 'bleibt' }).status, 'richtig');
});

test('Unvollständig ist nicht falsch; alles daneben ist falsch', () => {
  const r = bewerteKarte(karte('jonas'), { gruppe: 'pioniere', phase: 1 });
  assert.equal(r.status, 'unvollstaendig');
  assert.equal(r.felder.gruppe, true);
  assert.equal(r.felder.bewegung, null);
  assert.equal(bewerteKarte(karte('jonas'), { gruppe: 'gentrifier', phase: 5, bewegung: 'weg' }).status, 'falsch');
});

test('Auswertung zählt, Helden erscheinen nur richtig gelegt und in ihrer Phase', () => {
  const antworten = { jonas: { gruppe: 'pioniere', phase: 1, bewegung: 'zu' }, ilse: { gruppe: 'untere', phase: 2, bewegung: 'bleibt' }, maklerin: { gruppe: 'akteur', phase: 3, bewegung: 'keine' } };
  assert.deepEqual(ldAuswertung(antworten, LD_KARTEN), { richtig: 2, teilweise: 1, falsch: 0, offen: 13 });
  const geprueft = { jonas: true, ilse: true, maklerin: true };
  const h = heldenImViertel(antworten, LD_KARTEN, 0.5, geprueft);
  assert.deepEqual(h.map(x => x.id), ['jonas']);
  assert.deepEqual(heldenImViertel(antworten, LD_KARTEN, 2.5, geprueft).map(x => x.id), []);
});

test('Personen erscheinen im Viertel erst nach „Prüfen“ (kein Lösungsorakel)', () => {
  const antworten = { jonas: { gruppe: 'pioniere', phase: 1, bewegung: 'zu' } };
  assert.deepEqual(heldenImViertel(antworten, LD_KARTEN, 0.5, {}), []);
  assert.deepEqual(heldenImViertel(antworten, LD_KARTEN, 0.5), []);
});

test('Anzeigereihenfolge der Karten ist gemischt, nicht nach Lösung sortiert', async () => {
  const { LD_REIHENFOLGE } = await import('../daten/ld-karten.js');
  assert.deepEqual([...LD_REIHENFOLGE].sort(), LD_KARTEN.map(k => k.id).sort());
  const gruppen = LD_REIHENFOLGE.map(id => karte(id).gruppen[0]);
  for (let i = 0; i + 3 < gruppen.length; i += 4) assert.ok(new Set(gruppen.slice(i, i + 4)).size >= 3, `Block ${i}`);
});

test('Herr Weber: „zieht weg“ und „wohnt nicht im Viertel“ sind beide zulässig', () => {
  assert.equal(bewerteKarte(karte('weber'), { gruppe: 'akteur', phase: 4, bewegung: 'keine' }).status, 'richtig');
  assert.equal(bewerteKarte(karte('weber'), { gruppe: 'akteur', phase: 5, bewegung: 'weg' }).status, 'richtig');
});
