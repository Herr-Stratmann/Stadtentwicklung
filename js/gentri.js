// Rechenlogik des Gentrifizierungsmodells (ohne DOM, getestet).
// Zeit t ∈ [0, 5]: Phase k (0–4) ist der Abschnitt [k, k+1) (Diercke M3).
import { STUETZPUNKTE, STUETZPUNKTE_INSITU, HAUSSTUFEN } from '../daten/gentrifizierung.js';

const GRUPPEN_IDS = ['untere', 'pioniere', 'gentrifier', 'andere'];
const klemme = (v, a, b) => Math.max(a, Math.min(b, v));

export const phaseAus = t => klemme(Math.floor(t), 0, 4);

// Monotone kubische Interpolation (Fritsch–Carlson) auf den Stützstellen 0 … 5: keine Überschwinger.
const steigungsCache = new Map();
function steigungen(y) {
  if (steigungsCache.has(y)) return steigungsCache.get(y);
  const n = y.length, d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push(y[i + 1] - y[i]);
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b;
    if (h > 9) { const s = 3 / Math.sqrt(h); m[i] = s * a * d[i]; m[i + 1] = s * b * d[i]; }
  }
  steigungsCache.set(y, m);
  return m;
}
function interpoliere(y, t) {
  const x = klemme(t, 0, y.length - 1), k = Math.min(y.length - 2, Math.floor(x)), u = x - k;
  const m = steigungen(y), u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * y[k] + (u3 - 2 * u2 + u) * m[k] + (-2 * u3 + 3 * u2) * y[k + 1] + (u3 - u2) * m[k + 1];
}

export function kurvenwert(gruppe, t, { insitu = false } = {}) {
  return Math.max(0, interpoliere((insitu ? STUETZPUNKTE_INSITU : STUETZPUNKTE)[gruppe], t));
}

// Wirksame Zeit unter den Eingriffen (Annahmen): Mietpreisbremse verzögert, Milieuschutz hält vor der Sterilisierung an.
function wirksameZeit(t, s) {
  let z = s.bremse ? t * 0.9 : t;
  if (s.milieuschutz) z = Math.min(z, 3.6);
  return klemme(z, 0, 5);
}

export function anteile(t, schalter = {}) {
  const z = wirksameZeit(t, schalter), opt = { insitu: !!schalter.insitu };
  const roh = zeit => Object.fromEntries(GRUPPEN_IDS.map(g => [g, kurvenwert(g, zeit, opt)]));
  let w = roh(z);
  if (schalter.gemeinwohl) { const fest = roh(Math.min(z, 2)); w = Object.fromEntries(GRUPPEN_IDS.map(g => [g, 0.75 * w[g] + 0.25 * fest[g]])); }
  const summe = GRUPPEN_IDS.reduce((s, g) => s + w[g], 0);
  return Object.fromEntries(GRUPPEN_IDS.map(g => [g, w[g] / summe]));
}

// Fortschritt eines Hauses: die Aufwertung breitet sich von der Pionier-Straße (abstand 0) aus.
const SCHWELLEN = [0.3, 1.3, 2.3, 3.3];
const fortschritt = (haus, t, s) => (s.bremse ? t * 0.9 : t) - 1.5 * haus.abstand;
const obergrenze = (haus, s) => Math.min(s.milieuschutz ? 3 : 4, s.gemeinwohl && haus.gemeinwohl ? 2 : 4);

export function hausStufe(haus, t, schalter = {}) {
  const p = fortschritt(haus, t, schalter);
  return Math.min(SCHWELLEN.filter(x => p >= x).length, obergrenze(haus, schalter));
}

// Gerüst und Kran kurz vor dem Übergang in „saniert“ (3) und „luxusmodernisiert“ (4)
export function sanierungLaeuft(haus, t, schalter = {}) {
  const p = fortschritt(haus, t, schalter), grenze = obergrenze(haus, schalter);
  return [[2.3, 3], [3.3, 4]].some(([x, stufe]) => stufe <= grenze && p >= x - 0.35 && p < x);
}

export function miete(t, schalter = {}, haeuser) {
  const m = haeuser.reduce((s, h) => s + HAUSSTUFEN[hausStufe(h, t, schalter)].mieteAnnahme, 0) / haeuser.length;
  return schalter.bremse ? 6 + (m - 6) * 0.8 : m;
}

// Verteilt die Bewohner (Anteile nach M3) auf die Häuser: Gentrifier zuerst in die am weitesten aufgewerteten
// Häuser, dann Pioniere, „Andere“ und untere Schichten.
export function verteileBewohner(t, schalter, haeuser, jeHaus = 3) {
  const n = haeuser.length * jeHaus, a = anteile(t, schalter);
  const roh = GRUPPEN_IDS.map(g => a[g] * n), anzahl = roh.map(Math.floor);
  const rest = roh.map((r, i) => [r - anzahl[i], i]).sort((x, y) => y[0] - x[0]);
  for (let i = 0; anzahl.reduce((s, x) => s + x, 0) < n; i++) anzahl[rest[i][1]]++;
  const reihe = ['gentrifier', 'pioniere', 'andere', 'untere'].flatMap(g => Array(anzahl[GRUPPEN_IDS.indexOf(g)]).fill(g));
  const ordnung = haeuser.map((h, i) => ({ i, s: hausStufe(h, t, schalter), p: fortschritt(h, t, schalter) }))
    .sort((x, y) => y.s - x.s || y.p - x.p || x.i - y.i);
  const ergebnis = haeuser.map(() => []);
  let k = 0;
  for (const { i } of ordnung) for (let j = 0; j < jeHaus; j++) ergebnis[i].push(reihe[k++]);
  return ergebnis;
}

// Zu- und Wegzüge nur zeigen, wenn die Zeit wirklich vorwärts läuft – nicht beim Zurückspulen, bei großen
// Sprüngen oder beim Umlegen eines Schalters (sonst wirkte ein Gedankenexperiment wie Verdrängung).
export function bewegungZeigen(alt, neu) {
  const gleicheSchalter = ['milieuschutz', 'bremse', 'gemeinwohl', 'insitu'].every(k => !!alt.schalter[k] === !!neu.schalter[k]);
  return gleicheSchalter && neu.t > alt.t && neu.t - alt.t <= 1.05;
}

// Abspielen hält am Ende jeder Phase (kurz vor der Grenze); von dort geht es bis zum Ende der nächsten.
export const naechsterHalt = t => Math.min(5, Math.floor(t + 0.01) + 1);

// Entwicklung jeder Gruppe in Phase k (0–4) – für die Einblendung des Modells im Viertel.
// Grundlage: Anteile an Anfang und Ende der Phase (mit Eingriffen), Angabe ohne Zahlen.
export function trendsInPhase(k, schalter = {}) {
  const a = anteile(k, schalter), b = anteile(k + 1, schalter);
  return Object.fromEntries(GRUPPEN_IDS.map(g => {
    const d = (b[g] - a[g]) * 100;
    const [pfeil, text] = d > 10 ? ['↑↑', 'stark steigend'] : d > 2 ? ['↑', 'steigend'] : d < -10 ? ['↓↓', 'stark sinkend'] : d < -2 ? ['↓', 'sinkend'] : ['→', 'etwa gleich'];
    return [g, { pfeil, text }];
  }));
}
