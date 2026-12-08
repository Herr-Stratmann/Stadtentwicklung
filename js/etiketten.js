// Beschriftungen der 3D-Ansicht so verschieben, dass sie sich nicht überdecken.
// Jedes Etikett: Anker (x, y) = Mitte unten in Pixeln, Breite b, Höhe h. Frühere Etiketten haben Vorrang.
// Verschoben wird nur innerhalb des Bildes. Ergebnis je Etikett: { dy, sichtbar } – dy verschiebt senkrecht; passt es nirgends, wird es ausgeblendet.
export function verteileEtiketten(liste, { breite, hoehe }, abstand = 2) {
  const belegt = [];
  const frei = (k, verschoben) => (!verschoben || (k.y0 >= 0 && k.y1 <= hoehe)) && !belegt.some(b => k.x0 < b.x1 && b.x0 < k.x1 && k.y0 < b.y1 && b.y0 < k.y1);
  return liste.map(e => {
    if (!e.sichtbar) return { dy: 0, sichtbar: false };
    const schritt = e.h + abstand;
    for (const dy of [0, -schritt, schritt, -2 * schritt, 2 * schritt]) {
      const k = { x0: e.x - e.b / 2 - abstand, x1: e.x + e.b / 2 + abstand, y0: e.y + dy - e.h, y1: e.y + dy };
      if (frei(k, dy !== 0)) { belegt.push(k); return { dy, sichtbar: true }; }
    }
    return { dy: 0, sichtbar: false };
  });
}
