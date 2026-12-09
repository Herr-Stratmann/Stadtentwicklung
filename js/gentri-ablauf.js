// Ablauf einer Phase im Modellviertel in drei Schritten: 1 Häuser verändern sich (Sanierung, Miete),
// 2 Fortziehende (↓) verlassen nacheinander das Viertel, 3 Zuziehende (↑) füllen die leeren Plätze.
// Reine Logik ohne DOM: ablaufZustand(ablauf, p) beschreibt für jeden Fortschritt p ∈ [0, 1], was zu sehen ist.

export const SCHRITTE = [0, 0.25, 0.625, 1];
const MARKIEREN = 0.04;   // Anteil am Anfang von Schritt 2, in dem die Fortziehenden nur markiert stehen
const GEHEN = 0.16;       // Dauer eines Weges (Anteil an der Phase)
const NACHLAUF = 0.03;    // kurze Ruhe am Ende von Schritt 3

export const phasenDauer = tempo => 15000 / tempo;

// Mehrheitsgruppe je Haus; bei Gleichstand gewinnt die zuerst vorkommende
export function belegungAus(bewohner8) {
  return bewohner8.map(w => {
    const n = {};
    for (const g of w) n[g] = (n[g] || 0) + 1;
    return w.reduce((best, g) => (n[g] > n[best] ? g : best), w[0]);
  });
}

export function erstelleAblauf({ t0, t1, alt, neu }) {
  const wechsel = alt.map((g, i) => (g !== neu[i] ? i : -1)).filter(i => i >= 0);
  return { t0, t1, alt, neu, weg: wechsel, zu: [...wechsel] };
}

// Startzeitpunkte der Wege: gleichmäßig verteilt, damit sie nacheinander ankommen
function starts(n, von, bis) {
  if (!n) return [];
  const raum = Math.max(0, bis - von - GEHEN);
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
  const wegStart = starts(a.weg.length, s1 + MARKIEREN, s2 - NACHLAUF);
  const zuStart = starts(a.zu.length, s2, 1 - NACHLAUF);

  a.weg.forEach((i, j) => {
    if (p < s1) return;
    const f = (p - wegStart[j]) / GEHEN;
    if (f < 0) { plaetze[i].marker = 'weg'; return; }
    plaetze[i] = { gruppe: null, marker: null, leer: true };
    if (f < 1) laeufer.push({ i, gruppe: a.alt[i], richtung: 'weg', f: weich(f) });
    else { amRand.push({ i, gruppe: a.alt[i] }); plus(zaehler.weg, a.alt[i]); }
  });
  a.zu.forEach((i, k) => {
    if (p < s2) return;
    const f = p >= 1 ? 1 : (p - zuStart[k]) / GEHEN;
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
  const teile = gruppen.filter(g => zahlen[g.id]).map(g => `${zahlen[g.id]} ${g.name}`);
  return teile.length ? teile.join(', ') : 'niemand';
}
