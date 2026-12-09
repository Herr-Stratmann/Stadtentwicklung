// Ablauf einer Phase im Modellviertel in drei Schritten: 1 Häuser verändern sich (Sanierung, Miete),
// 2 Fortziehende (↓) verlassen nacheinander das Viertel, 3 Zuziehende (↑) füllen die leeren Plätze.
// Reine Logik ohne DOM: ablaufZustand(ablauf, p) beschreibt für jeden Fortschritt p ∈ [0, 1], was zu sehen ist.

export const SCHRITTE = [0, 0.25, 0.625, 1];
const MARKIEREN = 0.04;   // Anteil am Anfang von Schritt 2, in dem die Fortziehenden nur markiert stehen
const GEHEN = 0.16;       // Dauer eines Weges (Anteil an der Phase) bei wenigen Wanderungen
const NACHLAUF = 0.03;    // kurze Ruhe am Ende von Schritt 2 und 3
const ZUGLEICH = 3;       // höchstens so viele Figuren gleichzeitig unterwegs

// Bei vielen Wanderungen werden die Wege kürzer (Anteil) und die Phase dafür länger: Jeder Weg dauert in echter Zeit
// gleich lange, die Figuren gehen wirklich nacheinander.
export const phasenDauer = (tempo, ablauf) => (15000 * (ablauf ? GEHEN / ablauf.gehen : 1)) / tempo;

// Ein neuer Ablauf beginnt am Anfang der Phase; steht die Zeit am Halt (Ende einer Phase), beginnt dort die nächste
export function startDerPhase(t) {
  const k = Math.floor(t);
  if (t - k >= 0.99) return t;
  return k === 0 ? 0 : k - 0.001;
}

export function erstelleAblauf({ t0, t1, alt, neu }) {
  const wechsel = alt.map((g, i) => (g !== neu[i] ? i : -1)).filter(i => i >= 0);
  const fenster = SCHRITTE[2] - NACHLAUF - (SCHRITTE[1] + MARKIEREN);   // kleineres der beiden Fenster (Schritt 2)
  const gehen = Math.min(GEHEN, (ZUGLEICH * fenster) / (wechsel.length + ZUGLEICH - 1));
  return { t0, t1, alt, neu, weg: wechsel, zu: [...wechsel], gehen };
}

// Startzeitpunkte der Wege: gleichmäßig verteilt, damit sie nacheinander ankommen
function starts(n, von, bis, gehen) {
  if (!n) return [];
  const raum = Math.max(0, bis - von - gehen);
  return Array.from({ length: n }, (_, j) => von + (n > 1 ? (raum * j) / (n - 1) : 0));
}
const weich = f => f * f * (3 - 2 * f);
const plus = (m, g) => { m[g] = (m[g] || 0) + 1; };

export function ablaufZustand(a, p) {
  const [, s1, s2] = SCHRITTE;
  const schritt = p >= 1 ? 4 : p >= s2 ? 3 : p >= s1 ? 2 : 1;
  const t = p < s1 ? a.t0 + (a.t1 - a.t0) * (p / s1) : a.t1;
  const plaetze = a.alt.map(g => ({ gruppe: g, marker: null, leer: false }));
  const laeufer = [], amRand = [], zaehler = { weg: {}, zu: {} };
  const wegStart = starts(a.weg.length, s1 + MARKIEREN, s2 - NACHLAUF, a.gehen);
  const zuStart = starts(a.zu.length, s2, 1 - NACHLAUF, a.gehen);

  a.weg.forEach((i, j) => {
    if (p < s1) return;
    const f = (p - wegStart[j]) / a.gehen;
    if (f < 0) { plaetze[i].marker = 'weg'; return; }
    plaetze[i] = { gruppe: null, marker: null, leer: true };
    if (f < 1) laeufer.push({ i, gruppe: a.alt[i], richtung: 'weg', f: weich(f) });
    else { amRand.push({ i, gruppe: a.alt[i] }); plus(zaehler.weg, a.alt[i]); }
  });
  a.zu.forEach((i, k) => {
    if (p < s2) return;
    const f = p >= 1 ? 1 : (p - zuStart[k]) / a.gehen;
    if (f < 0) return;
    if (f < 1) laeufer.push({ i, gruppe: a.neu[i], richtung: 'zu', f: weich(f) });
    else { plaetze[i] = { gruppe: a.neu[i], marker: 'zu', leer: false }; plus(zaehler.zu, a.neu[i]); }
  });
  return { schritt, t, plaetze, laeufer, amRand, zaehler };
}

export const ruheZustand = belegung => ({
  schritt: 0, plaetze: belegung.map(g => ({ gruppe: g, marker: null, leer: false })), laeufer: [], amRand: [], zaehler: null
});

export function bilanzText(zahlen, gruppen) {
  const teile = gruppen.filter(g => zahlen[g.id]).map(g => `${zahlen[g.id]} × ${g.name}`);
  return teile.length ? teile.join(', ') : 'niemand';
}

// Neue Belegung mit den Anteilen von „ziel“, aber nur Nettowanderung: Häuser einer schrumpfenden Gruppe werden frei,
// wachsende Gruppen ziehen ein. (Die Rohbelegung sortiert die Gruppen jedes Mal neu auf die Häuser.)
export function umverteilen(alt, ziel) {
  const quote = {};
  for (const g of ziel) quote[g] = (quote[g] || 0) + 1;
  const neu = alt.map((g, i) => (g === ziel[i] ? (quote[g]--, g) : null));
  const behalte = i => { if (neu[i] === null && quote[alt[i]] > 0) { neu[i] = alt[i]; quote[alt[i]]--; } };
  // zuerst Häuser behalten, auf die laut Ziel keine wachsende Gruppe wartet
  alt.forEach((_, i) => { if (!(quote[ziel[i]] > 0)) behalte(i); });
  alt.forEach((_, i) => behalte(i));
  alt.forEach((_, i) => {
    if (neu[i] !== null) return;
    const g = quote[ziel[i]] > 0 ? ziel[i] : Object.keys(quote).find(x => quote[x] > 0);
    neu[i] = g; quote[g]--;
  });
  return neu;
}

// Belegung zur Zeit t, schrittweise (Raster 0,1) aus der Startbelegung fortgeschrieben – so bleiben Figuren an ihrem Haus,
// bis ihre Gruppe wirklich schrumpft. rohBei(t) liefert die Rohbelegung; cache (Map) merkt sich die Rasterpunkte.
export function stabileBelegung(t, rohBei, cache = new Map()) {
  const k = Math.max(0, Math.ceil(t * 10 - 1e-6) - 1);
  const raster = j => {
    if (!cache.has(j)) cache.set(j, j === 0 ? rohBei(0) : umverteilen(raster(j - 1), rohBei(j / 10)));
    return cache.get(j);
  };
  return t <= 0 ? raster(0) : umverteilen(raster(k), rohBei(t));
}

// Wohnungen eines Hauses für den Aufriss: Die Gruppe der Figur stellt die Mehrheit (5 von 8), die übrigen kommen
// aus der Mischung des Modells. Ohne Figur (leerer Platz) oder bei schon vorhandener Mehrheit bleibt die Mischung.
export function wohnungenFuer(figur, roh8) {
  if (!figur || roh8.filter(x => x === figur).length >= 5) return roh8;
  const rest = roh8.filter(x => x !== figur).slice(0, 3);
  return [...Array(8 - rest.length).fill(figur), ...rest];
}
