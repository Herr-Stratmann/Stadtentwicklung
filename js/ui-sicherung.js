// Ergebnisse anzeigen, kopieren, drucken.
import { baueSicherungstext, baueLagetext } from './sicherung.js';
import { $ } from './dom.js';

export function erstelleSicherungsModul({ EPOCHEN, MERKMALE, STAEDTE, LAGEFAKTOREN }, speicher) {
  const text = () => [baueSicherungstext(speicher.quiz, EPOCHEN, MERKMALE, STAEDTE), baueLagetext(speicher.lage, STAEDTE, LAGEFAKTOREN)].filter(Boolean).join('\n\n');

  $('knopf-kopieren').addEventListener('click', async () => {
    const t = text();
    try {
      await navigator.clipboard.writeText(t);
      $('kopier-status').textContent = 'Kopiert. In OneNote einfügen.';
    } catch {
      const r = document.createRange();
      r.selectNodeContents($('sicherung-text'));
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
      $('kopier-status').textContent = 'Text ist markiert – bitte über „Kopieren“ im Menü kopieren.';
    }
  });
  $('knopf-drucken').addEventListener('click', () => window.print());

  return {
    zeige() { $('sicherung-text').textContent = text(); $('kopier-status').textContent = ''; },
    verberge() {}
  };
}
