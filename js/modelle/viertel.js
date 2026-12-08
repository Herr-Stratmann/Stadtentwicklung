// Anordnung des Modellviertels: vier Blöcke mit Blockrandbebauung (Gründerzeit), je 10 Häuser.
// Die „Pionier-Straße“ verläuft in der Mitte von Norden nach Süden; von dort breitet sich die Aufwertung aus.
const BREITE = 8.5, TIEFE = 9;
const BLOECKE = [[-22, -17], [22, -17], [-22, 17], [22, 17]];

function roh() {
  const liste = [];
  BLOECKE.forEach(([bx, bz], block) => {
    for (const dx of [-12.75, -4.25, 4.25, 12.75]) liste.push({ block, x: bx + dx, z: bz - 9.5, ry: 0, vorne: [0, -1] });
    for (const dx of [-12.75, -4.25, 4.25, 12.75]) liste.push({ block, x: bx + dx, z: bz + 9.5, ry: Math.PI, vorne: [0, 1] });
    liste.push({ block, x: bx - 13.5, z: bz, ry: Math.PI / 2, vorne: [-1, 0] });
    liste.push({ block, x: bx + 13.5, z: bz, ry: -Math.PI / 2, vorne: [1, 0] });
  });
  return liste;
}

const basis = roh().map((h, i) => {
  const nr = i + 1;
  return { ...h, nr, breite: BREITE, tiefe: TIEFE, stockwerke: (nr * 7) % 3 === 0 ? 5 : 4, gemeinwohl: nr % 4 === 2, wert: Math.abs(h.x) + 0.4 * (h.z + 31) + ((nr * 37) % 7) * 0.45 };
});
const min = Math.min(...basis.map(h => h.wert)), max = Math.max(...basis.map(h => h.wert));

export const HAEUSER = basis.map(({ wert, ...h }) => ({ ...h, abstand: (wert - min) / (max - min) }));
export const STADTRAND = { x0: 58, x1: 84, z0: -30, z1: 30 };
export const PIONIERSTRASSE = { x: 0, z: -33 };
