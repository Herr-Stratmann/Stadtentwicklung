// Wege der Figuren im Modellviertel: nur über Straßen (Hauptstraße z = 0, Querstraßen), damit
// Zu- und Wegziehende nicht durch Häuser laufen. Reine Funktionen, getestet.
export const STRASSEN = { senkrecht: [-44, 0, 44], waagerecht: [-34, 0, 34] };
const nah = (v, liste, t) => liste.find(s => Math.abs(v - s) <= t);

// Punkte von p bis auf die Mittellinie der Hauptstraße (z = 0)
function zurHauptstrasse([x, z]) {
  if (Math.abs(z) <= 3.2) return z === 0 ? [] : [[x, 0]];
  if (nah(x, STRASSEN.senkrecht, 3) !== undefined) return [[x, 0]];
  if (nah(z, STRASSEN.waagerecht, 3.2) !== undefined) {
    const xs = STRASSEN.senkrecht.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
    return [[xs, z], [xs, 0]];
  }
  return [[x, 0]];
}

export function strassenWeg(von, nach) {
  const roh = [von, ...zurHauptstrasse(von), ...zurHauptstrasse(nach).reverse(), nach];
  return roh.filter((p, i) => i === 0 || p[0] !== roh[i - 1][0] || p[1] !== roh[i - 1][1]);
}

// Punkt bei Anteil f (0–1) der Weglänge
export function punktAufWeg(weg, f) {
  const laengen = weg.slice(1).map((p, i) => Math.hypot(p[0] - weg[i][0], p[1] - weg[i][1]));
  let rest = Math.max(0, Math.min(1, f)) * laengen.reduce((s, l) => s + l, 0);
  for (let i = 0; i < laengen.length; i++) {
    if (rest <= laengen[i] || i === laengen.length - 1) {
      const u = laengen[i] ? Math.min(1, rest / laengen[i]) : 1;
      return [weg[i][0] + (weg[i + 1][0] - weg[i][0]) * u, weg[i][1] + (weg[i + 1][1] - weg[i][1]) * u];
    }
    rest -= laengen[i];
  }
  return weg[weg.length - 1];
}
