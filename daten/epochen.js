// Entstehungsepochen (Platzhalter, Inhalt folgt in Task 2).
const ids = [['roemerzeit', 'Römerzeit'], ['fruehmittelalter', 'Frühmittelalter'], ['hochmittelalter', 'Hochmittelalter'], ['spaetmittelalter', 'Spätmittelalter'], ['fruehe_neuzeit', 'Frühe Neuzeit'], ['industrialisierung', 'Industrialisierung'], ['jh20', '20. Jahrhundert']];
export const EPOCHEN = ids.map(([id, name]) => ({ id, name, zeitraum: '', kurz: '', merkmale: [], schemaSvg: '', quelle: '', ergaenzt: false }));
