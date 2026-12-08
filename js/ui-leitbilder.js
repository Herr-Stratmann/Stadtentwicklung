// Modul „Leitbilder“: idealtypische 3D-Modelle mit Steckbrief, in Zeitfolge.
import { esc, $ } from './dom.js';
import { erstelleModellAnsicht, webglMoeglich } from './modell3d.js';
import { LEITBILD_MODELLE } from './modelle/leitbilder.js';

export function erstelleLeitbildModul({ LEITBILDER, LEITBILD_MERKMALE }, speicher) {
  speicher.entwicklung ??= { notizen: {}, zeitreise: {}, detektiv: null };
  const merkmal = Object.fromEntries(LEITBILD_MERKMALE.map(m => [m.id, m]));
  let wahl = LEITBILDER[0].id;
  let stufe = 1;
  let ansicht = null;

  function zeichneWahl() {
    $('lb-wahl').innerHTML = LEITBILDER.map(l => `<button class="chip zl-knopf" data-leitbild="${esc(l.id)}" aria-pressed="${l.id === wahl}"><strong>${esc(l.name)}</strong><small>${esc(l.zeit)}</small></button>`).join('');
    $('lb-stufen').innerHTML = wahl === 'behutsam_oekologisch'
      ? `<button class="chip" data-lbstufe="1" aria-pressed="${stufe === 1}">1970er: behutsamer Stadtumbau</button><button class="chip" data-lbstufe="2" aria-pressed="${stufe === 2}">1980er: ökologische Erneuerung</button>` : '';
  }

  function zeichneSteckbrief() {
    const l = LEITBILDER.find(x => x.id === wahl);
    $('lb-steckbrief').innerHTML = `
      <p class="leise">${esc(l.zeit)}</p>
      <h3>${esc(l.name)}</h3>
      ${l.hinweis ? `<p class="hinweis">${esc(l.hinweis)}</p>` : ''}
      <p><strong>Anlass:</strong> ${esc(l.anlass)}</p>
      <p><strong>Idee:</strong> ${esc(l.idee)}</p>
      <h3>Merkmale im Grundriss</h3>
      <ul class="merkmalliste">${l.merkmale.map(id => `<li>${esc(merkmal[id].text)}</li>`).join('')}</ul>
      <h3>Beispiel: ${esc(l.beispiel.name)}</h3>
      <p>${esc(l.beispiel.text)}</p>
      <p><button class="chip stadt-knopf" data-detektiv="${esc(l.id)}">Im Leitbild-Detektiv suchen ›</button></p>
      <p><strong>Probleme und Kritik:</strong> ${esc(l.kritik)}</p>
      <p class="leise">Modell: eigene, idealtypische Darstellung. Beleg: ${esc(l.beleg)}</p>`;
  }

  function zeige3d() {
    if (!ansicht) return;
    const modell = wahl === 'behutsam_oekologisch' ? LEITBILD_MODELLE[wahl](stufe) : LEITBILD_MODELLE[wahl]();
    ansicht.zeige(modell);
  }

  function waehle(id) {
    wahl = LEITBILDER.some(l => l.id === id) ? id : LEITBILDER[0].id;
    stufe = 1;
    zeichneWahl(); zeichneSteckbrief(); zeige3d();
  }

  $('lb-wahl').addEventListener('click', ev => { const b = ev.target.closest('[data-leitbild]'); if (b) waehle(b.dataset.leitbild); });
  $('lb-stufen').addEventListener('click', ev => { const b = ev.target.closest("[data-lbstufe]"); if (b) { stufe = +b.dataset.lbstufe; zeichneWahl(); zeige3d(); } });
  $('lb-kippen').addEventListener('input', ev => ansicht?.kippe(+ev.target.value));
  $('lb-etiketten').addEventListener('click', ev => { const an = ev.currentTarget.getAttribute('aria-pressed') !== 'true'; ev.currentTarget.setAttribute('aria-pressed', String(an)); ansicht?.etiketten(an); });
  $('lb-zurueck').addEventListener('click', () => { $('lb-kippen').value = 40; ansicht?.kippe(40); ansicht?.zuruecksetzen(); });
  $('lb-steckbrief').addEventListener('click', ev => { const b = ev.target.closest('[data-detektiv]'); if (b) { speicher.detektivWahl = b.dataset.detektiv; speicher.zuModul('detektiv'); } });
  $('lb-notiz').addEventListener('input', ev => { speicher.entwicklung.notizen.leitbilder = ev.target.value; });

  zeichneWahl();
  zeichneSteckbrief();

  return {
    zeige() {
      if (speicher.leitbildWahl) { const id = speicher.leitbildWahl; speicher.leitbildWahl = null; wahl = id; stufe = 1; zeichneWahl(); zeichneSteckbrief(); }
      if (ansicht || !webglMoeglich()) {
        if (!webglMoeglich()) $('lb-buehne').innerHTML = '<p class="leise" style="padding:16px">Dieses Gerät kann kein 3D darstellen. Nutze die Steckbriefe.</p>';
        return;
      }
      try {
        ansicht = erstelleModellAnsicht($('lb-buehne'));
        ansicht.kippe(+$('lb-kippen').value);
        zeige3d();
      } catch (fehler) { console.warn('3D nicht verfügbar', fehler); ansicht = null; }
    },
    verberge() { ansicht?.zerstoere(); ansicht = null; }
  };
}
