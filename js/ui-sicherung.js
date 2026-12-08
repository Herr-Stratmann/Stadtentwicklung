// Ergebnisse anzeigen, kopieren, drucken.
import { baueSicherungstext, baueLagetext, baueEntwicklungstext } from './sicherung.js';
import { $ } from './dom.js';

export function erstelleSicherungsModul({ EPOCHEN, MERKMALE, STAEDTE, LAGEFAKTOREN, ENTWICKLUNG }, speicher) {
  const entstehung = () => [baueSicherungstext(speicher.quiz, EPOCHEN, MERKMALE, STAEDTE), baueLagetext(speicher.lage, STAEDTE, LAGEFAKTOREN)].filter(Boolean).join('\n\n');
  const entwicklung = () => ENTWICKLUNG ? baueEntwicklungstext(speicher.entwicklung, speicher.detektiv, ENTWICKLUNG) : '';
  // Der aktuelle Reiter steht zuerst
  const text = () => (document.body.classList.contains('reiter-entwicklung') ? [entwicklung(), entstehung()] : [entstehung(), entwicklung()]).filter(Boolean).join('\n\n――――――――――\n\n');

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
