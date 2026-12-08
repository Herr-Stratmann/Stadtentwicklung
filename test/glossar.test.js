import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GLOSSAR, BEREICHE } from '../daten/glossar.js';
import { filtereGlossar, ordneGlossar } from '../js/glossar.js';

const begriffe = GLOSSAR.map(e => e.begriff);
const PFLICHT = {
  entstehung: ['Historisch-genetische Gliederung', 'Stadtrecht', 'Cardo und Decumanus', 'Forum', 'Furt', 'Domburg', 'Gründungsstadt', 'Lokation', 'Ostsiedlung', 'Planstadt', 'Residenzstadt', 'Festungsstadt', 'Bastion', 'Exulanten', 'Gründerzeit', 'Blockrandbebauung', 'Werkssiedlung', 'Ringstraße', 'Magistrale', 'Wohnkomplex', 'Schwarzplan', 'Überlagerung'],
  entwicklung: ['Leitbild der Stadtentwicklung', 'Gartenstadt', 'Charta von Athen', 'Funktionstrennung', 'Gegliederte und aufgelockerte Stadt', 'Zeilenbau', 'Nachbarschaftseinheit', 'Autogerechte Stadt', 'Urbanität durch Dichte', 'Großwohnsiedlung', 'Flächensanierung', 'Behutsame Stadterneuerung', 'Ökologische Stadterneuerung', 'Nachhaltige Stadtentwicklung', 'Nutzungsmischung', 'Innenentwicklung', 'Flächenrecycling', 'Revitalisierung', 'Suburbanisierung', 'Grüngürtel', 'Entfestigung', 'Verkehrsberuhigung'],
  gentrifizierung: ['Gentrifizierung', 'Pioniere', 'Gentrifier', 'Invasion', 'Sukzession', 'Doppelter Invasions-Sukzessions-Zyklus', 'Verdrängung', 'In-Situ-Gentrifizierung', 'Rent Gap', 'Aufwertung', 'Kulturentwicklung (M9)', 'Luxusmodernisierung', 'Umwandlung', 'Soziale Erhaltungssatzung', 'Mietpreisbremse', 'Segregation', 'Binnenwanderungssaldo', 'Touristische Gentrifizierung', 'Modell']
};

test('Glossar: alle Pflichtbegriffe der drei Reiter, im richtigen Bereich', () => {
  for (const [bereich, liste] of Object.entries(PFLICHT)) for (const b of liste) {
    const e = GLOSSAR.find(x => x.begriff === b);
    assert.ok(e, `fehlt: ${b}`);
    assert.equal(e.bereich, bereich, b);
  }
});

test('Glossar: keine Dubletten, gültige Bereiche, vollständige Erklärungen', () => {
  assert.equal(new Set(begriffe).size, begriffe.length);
  assert.deepEqual(BEREICHE.map(b => b.id), ['entstehung', 'entwicklung', 'gentrifizierung']);
  for (const e of GLOSSAR) {
    assert.ok(BEREICHE.some(b => b.id === e.bereich), e.begriff);
    assert.ok(e.text.length > 30 && /[.)]$/.test(e.text), `Erklärung zu kurz oder ohne Satzende: ${e.begriff}`);
  }
  assert.ok(GLOSSAR.length >= 70);
});

test('Ordnen: aktueller Reiter zuerst, innerhalb alphabetisch (deutsche Sortierung)', () => {
  const o = ordneGlossar(GLOSSAR, 'gentrifizierung');
  assert.deepEqual(o.map(([b]) => b.id), ['gentrifizierung', 'entstehung', 'entwicklung']);
  const namen = o[0][1].map(e => e.begriff);
  assert.deepEqual(namen, [...namen].sort((a, b) => a.localeCompare(b, 'de')));
});

test('Suche: Begriff und Erklärung, ohne Groß-/Kleinschreibung; leere Suche zeigt alles', () => {
  assert.equal(filtereGlossar(GLOSSAR, '').length, GLOSSAR.length);
  assert.ok(filtereGlossar(GLOSSAR, 'rent gap').some(e => e.begriff === 'Rent Gap'));
  assert.ok(filtereGlossar(GLOSSAR, 'MILIEUSCHUTZ').some(e => e.begriff === 'Soziale Erhaltungssatzung'));
  assert.equal(filtereGlossar(GLOSSAR, 'xyzxyz').length, 0);
});
