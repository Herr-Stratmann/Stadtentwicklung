// Liste der Wachsen-/Einsinken-Animationen der 3D-Ansicht (ohne three.js, damit testbar).
// Je Ziel läuft höchstens eine Animation: Einsinken ersetzt ein laufendes Wachsen derselben Gruppe.
const glatt = t => t * t * (3 - 2 * t);

export function erstelleAnimationsliste() {
  let liste = [];
  const ohne = ziel => { liste = liste.filter(a => a.ziel !== ziel); };
  return {
    wachsen(ziel, start, dauer) { ohne(ziel); liste.push({ ziel, von: 0.001, nach: 1, start, dauer }); },
    sinken(ziel, start, dauer, ende, von = ziel.wert ?? ziel.scale?.y ?? 1) {
      ohne(ziel);
      liste.push({ ziel, von, nach: 0.001, start, dauer, ende });
    },
    // setzt den aktuellen Wert jedes Ziels über setze(ziel, wert); fertige Animationen fallen heraus
    schritt(jetzt, setze) {
      const fertig = [];
      liste = liste.filter(a => {
        const t = Math.min(1, Math.max(0, (jetzt - a.start) / a.dauer));
        setze(a.ziel, a.von + (a.nach - a.von) * glatt(t));
        if (t >= 1) { fertig.push(a); return false; }
        return true;
      });
      fertig.forEach(a => a.ende?.());
    },
    // bricht alles ab; einsinkende Gruppen werden dabei entsorgt
    leere() { const alt = liste; liste = []; alt.forEach(a => a.ende?.()); },
    anzahl: () => liste.length
  };
}
