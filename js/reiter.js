// Zuordnung der Module zu den beiden Reitern „Entstehung“ und „Entwicklung“.
export const MODULE_JE_REITER = {
  entstehung: ['epochen', 'lage', 'quiz', 'ergebnisse'],
  entwicklung: ['koeln', 'leitbilder', 'zeitreise', 'detektiv', 'ergebnisse']
};

export function routeAusHash(hash, aktuell = 'entstehung') {
  const ziel = String(hash ?? '').replace(/^#/, '');
  if (ziel === 'entwicklung') return { reiter: 'entwicklung', modul: 'koeln' };
  if (ziel === 'entstehung') return { reiter: 'entstehung', modul: 'epochen' };
  if (MODULE_JE_REITER[aktuell]?.includes(ziel)) return { reiter: aktuell, modul: ziel };
  for (const [reiter, module] of Object.entries(MODULE_JE_REITER)) if (module.includes(ziel)) return { reiter, modul: ziel };
  return { reiter: 'entstehung', modul: 'epochen' };
}
