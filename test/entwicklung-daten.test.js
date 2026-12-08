import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HALTE, LEITBILDER, LEITBILD_MERKMALE } from '../daten/entwicklung.js';
import { pruefeEntwicklung } from '../js/daten.js';

test('acht Halte mit den Jahren der Diercke-Gliederung, streng steigend', () => {
  assert.deepEqual(HALTE.map(h => h.jahr), [310, 1180, 1850, 1914, 1950, 1975, 1985, 2025]);
});

test('jeder Halt hat alle Felder gefüllt', () => {
  for (const h of HALTE) for (const f of ['id', 'abschnitt', 'zeitraum', 'titel', 'text', 'beleg', 'auftrag', 'selbstkontrolle', 'impuls']) assert.ok(String(h[f] ?? '').length > 3, `${h.id}: ${f}`);
  for (const h of HALTE) { assert.ok(h.spuren.length >= 2, `${h.id}: Spuren`); assert.ok(h.begriffe.length >= 2, `${h.id}: Begriffe`); assert.ok(Array.isArray(h.kamera.lonlat), `${h.id}: Kamera`); }
});

test('sieben Leitbilder in Zeitfolge, Jahre nach Entscheidung Florian', () => {
  assert.deepEqual(LEITBILDER.map(l => l.id), ['gartenstadt', 'charta_athen', 'gegliedert_aufgelockert', 'autogerecht', 'urbanitaet_dichte', 'behutsam_oekologisch', 'nachhaltig']);
  assert.match(LEITBILDER[0].zeit, /1898/);
  assert.match(LEITBILDER[1].zeit, /1933/);
});

test('Köln 1850 ist preußische Festung, nirgends vaubansch', () => {
  const alles = JSON.stringify(HALTE);
  assert.doesNotMatch(alles, /vauban/i);
  assert.match(HALTE[2].titel, /[Pp]reußisch/);
});

test('Prüfung meldet unbekannte Merkmale und Leitbilder', () => {
  const kaputt = { HALTE: [{ ...HALTE[0], leitbilder: ['xx'] }], LEITBILDER: [{ ...LEITBILDER[0], merkmale: ['m9'] }], LEITBILD_MERKMALE };
  const f = pruefeEntwicklung(kaputt);
  assert.ok(f.some(x => x.includes('xx')));
  assert.ok(f.some(x => x.includes('m9')));
});

test('echte Daten sind gültig, jedes Merkmal hat eine Quelle', () => {
  assert.deepEqual(pruefeEntwicklung({ HALTE, LEITBILDER, LEITBILD_MERKMALE }), []);
  for (const m of LEITBILD_MERKMALE) assert.ok(m.quelle.length > 3, m.id);
});

test('Charta von Athen: nennt das tatsächliche Erscheinungsjahr 1943 neben der Diercke-Angabe', async () => {
  const { LEITBILDER } = await import('../daten/entwicklung.js');
  const c = LEITBILDER.find(l => l.id === 'charta_athen');
  assert.match(c.hinweis, /1943/);
  assert.match(c.idee, /1943/);
});
