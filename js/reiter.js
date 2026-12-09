// Zuordnung der Module zu den Reitern „Entstehung“, „Entwicklung“ und „Gentrifizierung“.
export const MODULE_JE_REITER = {
  entstehung: ['epochen', 'lage', 'quiz', 'ergebnisse'],
  entwicklung: ['koeln', 'leitbilder', 'zeitreise', 'detektiv', 'ergebnisse'],
  gentrifizierung: ['viertel', 'kurven', 'ld', 'wirklichkeit', 'ergebnisse']
};
const EINSTIEG = { entstehung: 'epochen', entwicklung: 'koeln', gentrifizierung: 'viertel' };

// Vorübergehend ausgeblendete Reiter (Knopf verborgen, Adressen führen zum Start). Zum Einblenden: [] eintragen.
export const AUSGEBLENDET = ['gentrifizierung'];

export function routeAusHash(hash, aktuell = 'entstehung', ausgeblendet = AUSGEBLENDET) {
  const ziel = String(hash ?? '').replace(/^#/, '');
  const sichtbar = Object.entries(MODULE_JE_REITER).filter(([r]) => !ausgeblendet.includes(r));
  if (EINSTIEG[ziel] && !ausgeblendet.includes(ziel)) return { reiter: ziel, modul: EINSTIEG[ziel] };
  if (!ausgeblendet.includes(aktuell) && MODULE_JE_REITER[aktuell]?.includes(ziel)) return { reiter: aktuell, modul: ziel };
  for (const [reiter, module] of sichtbar) if (module.includes(ziel)) return { reiter, modul: ziel };
  return { reiter: 'entstehung', modul: 'epochen' };
}

// Welche Abschnitte verborgen werden: alle außer dem Ziel (verhindert, dass beim ersten Aufruf per Adresse
// der Startabschnitt „Epochen“ zusätzlich sichtbar bleibt).
export const verborgeneAbschnitte = (ids, ziel) => Object.fromEntries(ids.map(id => [id, id !== ziel]));
