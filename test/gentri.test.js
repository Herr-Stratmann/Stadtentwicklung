import { test } from 'node:test';
import assert from 'node:assert/strict';
import { phaseAus, kurvenwert, anteile, hausStufe, sanierungLaeuft, verteileBewohner, miete, bewegungZeigen, naechsterHalt } from '../js/gentri.js';
import { STUETZPUNKTE, GRUPPEN, PHASEN, M9_STUFEN, HAUSSTUFEN, SCHALTER, M7 } from '../daten/gentrifizierung.js';
import { pruefeGentri } from '../js/daten.js';

const G = ['untere', 'pioniere', 'gentrifier', 'andere'];
const zeiten = Array.from({ length: 101 }, (_, i) => i * 0.05);
const haeuser = Array.from({ length: 40 }, (_, i) => ({ nr: i + 1, abstand: (i % 10) / 9, gemeinwohl: i % 4 === 0 }));

test('Kurven treffen die M3-Stützpunkte an den Phasengrenzen', () => {
  for (const g of G) for (let k = 0; k <= 5; k++) assert.ok(Math.abs(kurvenwert(g, k) - STUETZPUNKTE[g][k]) < 1e-9, `${g} bei ${k}`);
});

test('Kurven schwingen zwischen den Stützpunkten nicht über und bleiben ≥ 0', () => {
  for (const g of G) for (const t of zeiten) {
    const k = Math.min(4, Math.floor(t)), a = STUETZPUNKTE[g][k], b = STUETZPUNKTE[g][k + 1];
    const v = kurvenwert(g, t);
    assert.ok(v >= Math.min(a, b) - 1e-9 && v <= Math.max(a, b) + 1e-9, `${g} bei ${t}: ${v}`);
  }
});

test('Verlauf wie M3: Pioniere am höchsten am Übergang zum 2. Zyklus, untere fallen am stärksten in Phase II', () => {
  const max = zeiten.reduce((m, t) => kurvenwert('pioniere', t) > kurvenwert('pioniere', m) ? t : m, 0);
  assert.ok(max >= 2.8 && max <= 3.2, `Maximum bei ${max}`);
  const rueckgang = [0, 1, 2, 3, 4].map(k => STUETZPUNKTE.untere[k] - STUETZPUNKTE.untere[k + 1]);
  assert.equal(rueckgang.indexOf(Math.max(...rueckgang)), 1);
  assert.equal(kurvenwert('gentrifier', 1.5), 0);
});

test('Anteile ergeben zusammen 1', () => {
  for (const t of [0, 0.7, 2.5, 4.9, 5]) for (const schalter of [{}, { milieuschutz: true, gemeinwohl: true, bremse: true }, { insitu: true }]) {
    const a = anteile(t, schalter);
    assert.ok(Math.abs(G.reduce((s, g) => s + a[g], 0) - 1) < 1e-9);
  }
});

test('Phase an den Grenzen und außerhalb', () => {
  assert.deepEqual([phaseAus(-1), phaseAus(0), phaseAus(0.99), phaseAus(1), phaseAus(4.999), phaseAus(5), phaseAus(7)], [0, 0, 0, 1, 4, 4, 4]);
});

test('Hauszustände: Welle von der Pionier-Straße aus, Anfang unsaniert, Ende sterilisiert', () => {
  for (const t of zeiten) {
    const s = haeuser.map(h => hausStufe(h, t, {}));
    for (const h of haeuser) for (const n of haeuser) if (h.abstand < n.abstand) assert.ok(s[h.nr - 1] >= s[n.nr - 1]);
  }
  assert.ok(haeuser.every(h => hausStufe(h, 0, {}) === 0));
  assert.ok(haeuser.every(h => hausStufe(h, 5, {}) === 4));
});

test('Schalter: Milieuschutz verhindert die höchste Stufe, Gemeinwohl-Häuser bleiben bezahlbar', () => {
  assert.ok(haeuser.every(h => hausStufe(h, 5, { milieuschutz: true }) <= 3));
  assert.ok(haeuser.filter(h => h.gemeinwohl).every(h => hausStufe(h, 5, { gemeinwohl: true }) <= 2));
  assert.ok(miete(5, { bremse: true }, haeuser) < miete(5, {}, haeuser));
  assert.ok(anteile(5, { milieuschutz: true }).untere > anteile(5, {}).untere);
});

test('In-Situ: Pioniere bleiben am Ende stärker im Viertel', () => {
  assert.ok(kurvenwert('pioniere', 5, { insitu: true }) > kurvenwert('pioniere', 5));
  assert.ok(kurvenwert('gentrifier', 5, { insitu: true }) < kurvenwert('gentrifier', 5));
  assert.equal(kurvenwert('pioniere', 2, { insitu: true }), kurvenwert('pioniere', 2));
});

test('Sanierung läuft nur beim Übergang in die Stufen 3 und 4', () => {
  for (const h of haeuser) for (const t of zeiten) if (sanierungLaeuft(h, t, {})) assert.ok(hausStufe(h, t, {}) >= 2);
  assert.ok(zeiten.some(t => sanierungLaeuft(haeuser[0], t, {})));
});

test('Bewohnerverteilung folgt den Anteilen, Gentrifier zuerst in den am weitesten aufgewerteten Häusern', () => {
  const v = verteileBewohner(4.5, {}, haeuser, 3);
  assert.equal(v.length, 40);
  const zaehl = g => v.flat().filter(x => x === g).length;
  const a = anteile(4.5, {});
  assert.equal(v.flat().length, 120);
  for (const g of G) assert.ok(Math.abs(zaehl(g) - a[g] * 120) <= 1.5, g);
  assert.ok(v[0].includes('gentrifier'));
  assert.ok(!verteileBewohner(1, {}, haeuser, 3).flat().includes('gentrifier'));
});

test('Miete steigt mit der Zeit (Annahme)', () => {
  let alt = 0;
  for (const t of zeiten) { const m = miete(t, {}, haeuser); assert.ok(m >= alt - 1e-9); alt = m; }
});

test('Inhalte vollständig und stimmig', () => {
  assert.deepEqual(GRUPPEN.map(g => g.id), G);
  assert.equal(PHASEN.length, 5);
  assert.equal(M9_STUFEN.length, 4);
  assert.equal(HAUSSTUFEN.length, 5);
  assert.deepEqual(SCHALTER.map(s => s.id), ['milieuschutz', 'bremse', 'gemeinwohl']);
  assert.equal(M7.length, 4);
  assert.deepEqual(pruefeGentri({ GRUPPEN, PHASEN, M9_STUFEN, HAUSSTUFEN }), []);
  assert.match(PHASEN[1].text, /am stärksten/);
  assert.match(PHASEN.map(p => p.text).join(' '), /Invasions-Sukzessions-Zyklus/);
});

test('Zu- und Wegzüge werden nur gezeigt, wenn die Zeit vorwärts läuft (kein Zurückspulen, kein Schalterwechsel, kein großer Sprung)', () => {
  assert.equal(bewegungZeigen({ t: 1, schalter: {} }, { t: 1.2, schalter: {} }), true);
  assert.equal(bewegungZeigen({ t: 4.6, schalter: {} }, { t: 0.6, schalter: {} }), false);
  assert.equal(bewegungZeigen({ t: 0.6, schalter: {} }, { t: 3.6, schalter: {} }), false);
  assert.equal(bewegungZeigen({ t: 4.5, schalter: { milieuschutz: true } }, { t: 4.5, schalter: {} }), false);
  assert.equal(bewegungZeigen({ t: 2, schalter: { bremse: true } }, { t: 2.1, schalter: { bremse: false } }), false);
});

test('Abspielen: nächster Halt am Ende der aktuellen Phase, auch direkt nach einem Halt', () => {
  assert.equal(naechsterHalt(0), 1);
  assert.equal(naechsterHalt(0.5), 1);
  assert.equal(naechsterHalt(0.999), 2);
  assert.equal(naechsterHalt(1.999), 3);
  assert.equal(naechsterHalt(3.999), 5);
  assert.equal(naechsterHalt(4.2), 5);
});

test('Phasentexte stimmen mit dem Kurvenverlauf überein (Phase 4: vor allem Pioniere sinken)', () => {
  assert.doesNotMatch(PHASEN[3].text, /vor allem der Anteil der Pioniere und der „Anderen“/);
  assert.match(PHASEN[3].text, /vor allem der Anteil der Pioniere/);
});
