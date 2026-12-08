import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KOELN_ELEMENTE, zustand, zuModell } from '../js/modelle/koeln.js';
import { HALTE } from '../daten/entwicklung.js';
import { abstandZuLinie } from '../js/modelle/werkzeug.js';

const JAHRE = HALTE.map(h => h.jahr);
const hat = (jahr, id) => zustand(jahr).ids.has(id);
const el = id => KOELN_ELEMENTE.find(e => e.id === id);

test('Umrechnung: Dom liegt nordöstlich der Mitte, Aachener Weiher westlich', () => {
  const [dx, dz] = zuModell([6.9583, 50.9413]);
  assert.ok(dx > 15 && dz < -15, `Dom bei ${dx},${dz}`);
  const [wx] = zuModell([6.9265, 50.9365]);
  assert.ok(wx < -60, `Weiher bei ${wx}`);
});

test('Mauer von 1180 steht 1180 und 1850, ab 1881 abgerissen; Ringe erst ab 1881', () => {
  assert.ok(hat(1180, 'mauer_1180') && hat(1850, 'mauer_1180') && !hat(1914, 'mauer_1180'));
  assert.ok(!hat(1850, 'ringe') && hat(1914, 'ringe') && hat(2025, 'ringe'));
  assert.equal(el('mauer_1180').bis, 1881);
});

test('Torburgen bleiben bis heute erhalten', () => {
  for (const j of [1180, 1914, 2025]) assert.ok(hat(j, 'torburgen'));
});

test('Römermauer ist nur zur Römerzeit eine Stadtmauer', () => {
  assert.ok(hat(310, 'roemermauer') && !hat(1180, 'roemermauer'));
});

test('Dom: Chor ab 1248, vollendete Türme erst ab 1880', () => {
  assert.equal(el('dom_chor').von, 1248);
  assert.equal(el('dom_vollendet').von, 1880);
  assert.ok(hat(1850, 'dom_chor') && !hat(1850, 'dom_vollendet') && hat(1914, 'dom_vollendet'));
});

test('Brücken: Schiffbrücke 1850, Dombrücke 1859–1911, Hohenzollernbrücke ab 1911', () => {
  assert.ok(hat(1850, 'schiffbruecke') && !hat(1850, 'dombruecke'));
  assert.deepEqual([el('dombruecke').von, el('dombruecke').bis], [1859, 1911]);
  assert.equal(el('hohenzollernbruecke').von, 1911);
});

test('Innerer Grüngürtel ab 1922, Forts ab 1815', () => {
  assert.equal(el('gruenguertel').von, 1922);
  assert.ok(!hat(1914, 'gruenguertel') && hat(1950, 'gruenguertel'));
  assert.ok(el('forts').von >= 1815 && hat(1850, 'forts'));
});

test('Ruinen nur in der Nachkriegszeit', () => {
  for (const e of KOELN_ELEMENTE.filter(x => x.art === 'ruine')) assert.ok(e.von >= 1945 && e.bis <= 1956, e.id);
  assert.ok(KOELN_ELEMENTE.some(e => e.art === 'ruine'));
  assert.ok(zustand(1950).ids.size > 0 && [...zustand(1950).ids].some(id => el(id).art === 'ruine'));
});

test('Stadtautobahn am Aachener Weiher ist nur Planung, nie gebaut', () => {
  const a = el('stadtautobahn_geplant');
  assert.equal(a.art, 'geplant');
  assert.ok(hat(1975, 'stadtautobahn_geplant') && !hat(1985, 'stadtautobahn_geplant'));
});

test('Nord-Süd-Fahrt erst im Halt der autogerechten Stadt; Kranhäuser ab 2010', () => {
  assert.ok(!hat(1950, 'nord_sued_fahrt') && hat(1975, 'nord_sued_fahrt'));
  assert.equal(el('kranhaeuser').von, 2010);
  assert.ok(!hat(1985, 'kranhaeuser') && hat(2025, 'kranhaeuser'));
});

test('Rheinauhafen ab 1898 als Hafen', () => {
  assert.equal(el('rheinauhafen_becken').von, 1898);
});

test('jeder Halt ist reich genug gefüllt und liegt im Bildausschnitt', () => {
  for (const j of JAHRE) {
    const z = zustand(j);
    assert.ok(z.ids.size >= 8, `${j}: nur ${z.ids.size} Elemente`);
    assert.ok(z.haeuser.length >= 100, `${j}: nur ${z.haeuser.length} Häuser`);
    for (const h of z.haeuser) assert.ok(Math.abs(h.x) <= 130 && Math.abs(h.z) <= 95, `${j}: Haus bei ${h.x},${h.z}`);
    assert.ok(z.etiketten.length >= 3, `${j}: Beschriftungen`);
  }
});

test('Häuser stehen nicht auf Straßen ihres Halts', () => {
  for (const j of JAHRE) {
    const z = zustand(j);
    const strassen = z.wege.filter(w => !w.ueberlagert);
    for (const h of z.haeuser) for (const w of strassen) assert.ok(abstandZuLinie(h.x, h.z, w.p) >= w.b / 2, `${j}: Haus ${h.x.toFixed(1)},${h.z.toFixed(1)} auf Weg ${w.gruppe}`);
  }
});

test('jedes Teil gehört zu einem Element (für die Übergänge), Zustand ist deterministisch', () => {
  const z = zustand(1914);
  for (const teil of [...z.haeuser, ...z.wege, ...z.flaechen, ...z.koerper]) assert.ok(z.ids.has(teil.gruppe), `ohne Gruppe: ${JSON.stringify(teil).slice(0, 80)}`);
  assert.deepEqual(zustand(1914), z);
});
