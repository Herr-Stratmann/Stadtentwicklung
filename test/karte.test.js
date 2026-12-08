import { test } from 'node:test';
import assert from 'node:assert/strict';

const fakeEl = () => ({ className: '', textContent: '', hidden: false, classList: { add() {} }, append(c) { (this.kinder ??= []).push(c); }, remove() {} });

test('zeigeKarte wirft nicht, wenn die Kartenbibliothek scheitert, und zeigt einen Hinweis', async () => {
  globalThis.document = { createElement: fakeEl };
  globalThis.requestAnimationFrame = f => f();
  globalThis.maplibregl = { Map: class { constructor() { throw new Error('WebGL nicht verfügbar'); } } };
  const { zeigeKarte } = await import('../js/karte.js');
  const container = fakeEl();
  const meldungen = [];
  let k;
  assert.doesNotThrow(() => { k = zeigeKarte(container, { zentrum: [7, 51], zoom: { start: 16, min: 15, max: 18 }, grenzen: [[6, 50], [8, 52]] }, 'luftbild', { land: 'DE', onStatus: s => meldungen.push(s) }); });
  assert.equal(meldungen.at(-1).zustand, 'ausgefallen');
  assert.match(container.kinder.at(-1).textContent, /Karte kann hier nicht angezeigt werden/);
  assert.doesNotThrow(() => { k.wechsleAnsicht('karte'); k.zerstoere(); });
});
