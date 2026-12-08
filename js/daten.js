// Prüft die Datenmodule auf Vollständigkeit und Querverweise. Leere Liste = gültig.
export const EPOCHEN_IDS = ['roemerzeit', 'fruehmittelalter', 'hochmittelalter', 'spaetmittelalter', 'fruehe_neuzeit', 'industrialisierung', 'jh20'];

export const LAGEFAKTOR_IDS = ['furt', 'bucht', 'rohstoffe', 'handelswege', 'verteidigung'];

export function pruefeDaten({ EPOCHEN, MERKMALE, STAEDTE, AUFGABEN }) {
  const fehler = [];
  const epochen = new Set(EPOCHEN.map(e => e.id));
  const merkmale = new Set(MERKMALE.map(m => m.id));
  const staedte = new Set(STAEDTE.map(s => s.id));

  for (const id of EPOCHEN_IDS) if (!epochen.has(id)) fehler.push(`Epoche fehlt: ${id}`);
  for (const id of epochen) if (!EPOCHEN_IDS.includes(id)) fehler.push(`Unbekannte Epoche: ${id}`);
  for (const e of EPOCHEN) {
    for (const m of e.merkmale) if (!merkmale.has(m)) fehler.push(`Epoche ${e.id}: unbekanntes Merkmal ${m}`);
    for (const f of e.formen ?? [])
      for (const m of f.merkmale) if (!merkmale.has(m)) fehler.push(`Epoche ${e.id}, Form ${f.id}: unbekanntes Merkmal ${m}`);
  }

  for (const s of STAEDTE) {
    if (!s.belege?.some(b => b.startsWith('https://'))) fehler.push(`Stadt ${s.id}: kein https-Beleg`);
    for (const e of s.epochen) if (!epochen.has(e)) fehler.push(`Stadt ${s.id}: unbekannte Epoche ${e}`);
    for (const m of s.merkmale ?? []) if (!merkmale.has(m)) fehler.push(`Stadt ${s.id}: unbekanntes Merkmal ${m}`);
    if (s.form && !EPOCHEN.some(e => s.epochen.includes(e.id) && (e.formen ?? []).some(f => f.id === s.form)))
      fehler.push(`Stadt ${s.id}: unbekannte Form ${s.form}`);
    for (const l of [...(s.lage?.lagebedingt ?? []), ...(s.lage?.funktional ?? [])])
      if (!LAGEFAKTOR_IDS.includes(l)) fehler.push(`Stadt ${s.id}: unbekannter Lagefaktor ${l}`);
  }

  for (const a of AUFGABEN) {
    if (!staedte.has(a.stadtId)) fehler.push(`Aufgabe ${a.id}: unbekannte Stadt ${a.stadtId}`);
    for (const e of a.epochen.zulaessig) if (!epochen.has(e)) fehler.push(`Aufgabe ${a.id}: unbekannte Epoche ${e}`);
    for (const m of [...a.merkmale.tragend, ...a.merkmale.zulaessig])
      if (!merkmale.has(m)) fehler.push(`Aufgabe ${a.id}: unbekanntes Merkmal ${m}`);
    if (a.stufe >= 2 && (a.epochen.zulaessig.length < 2 || a.epochen.mindestens < 2))
      fehler.push(`Aufgabe ${a.id}: Stufe ${a.stufe} braucht mindestens 2 Epochen`);
    const { start, min, max } = a.zoom;
    if (min < 15 || max > 18 || start < min || start > max) fehler.push(`Aufgabe ${a.id}: Zoom außerhalb 15–18 oder Start nicht zwischen min und max`);
    const [[w, s], [o, n]] = a.grenzen;
    const [x, y] = a.zentrum;
    if (x < w || x > o || y < s || y > n) fehler.push(`Aufgabe ${a.id}: Zentrum liegt außerhalb der Grenzen`);
  }
  return fehler;
}

// Prüft die Daten der Ansicht „Entwicklung“.
export function pruefeEntwicklung({ HALTE, LEITBILDER, LEITBILD_MERKMALE }) {
  const fehler = [];
  const merkmale = new Set(LEITBILD_MERKMALE.map(m => m.id));
  const leitbilder = new Set(LEITBILDER.map(l => l.id));
  for (const l of LEITBILDER) for (const m of l.merkmale) if (!merkmale.has(m)) fehler.push(`Leitbild ${l.id}: unbekanntes Merkmal ${m}`);
  for (const h of HALTE) for (const l of h.leitbilder) if (!leitbilder.has(l)) fehler.push(`Halt ${h.id}: unbekanntes Leitbild ${l}`);
  for (let i = 1; i < HALTE.length; i++) if (HALTE[i].jahr <= HALTE[i - 1].jahr) fehler.push(`Halt ${HALTE[i].id}: Jahr nicht steigend`);
  return fehler;
}

// Prüft die Inhalte der Gentrifizierung: M9-Bezüge, eindeutige Farben, steigende Mietannahmen.
export function pruefeGentri({ GRUPPEN, PHASEN, M9_STUFEN, HAUSSTUFEN }) {
  const fehler = [];
  const m9 = new Set(M9_STUFEN.map(s => s.id));
  for (const p of PHASEN) {
    if (!m9.has(p.m9)) fehler.push(`Phase ${p.id}: unbekannte M9-Stufe ${p.m9}`);
    if (!p.text || !p.punkte?.length) fehler.push(`Phase ${p.id}: Text oder Punkte fehlen`);
  }
  if (new Set(GRUPPEN.map(g => g.farbe)).size !== GRUPPEN.length) fehler.push('Gruppenfarben nicht eindeutig');
  HAUSSTUFEN.forEach((h, i) => { if (i && h.mieteAnnahme <= HAUSSTUFEN[i - 1].mieteAnnahme) fehler.push(`Hausstufe ${h.id}: Miete nicht steigend`); });
  return fehler;
}
