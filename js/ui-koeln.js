// Modul „Köln im Wandel“: Zeitleiste mit Halten, 3D-Modell mit Übergängen, Film-Modus, Steckbrief mit Notiz.
import { esc, $ } from './dom.js';
import { erstelleModellAnsicht, webglMoeglich } from './modell3d.js';
import { zustand, zuModell } from './modelle/koeln.js';
import { filmSchritt, FILM_AUS } from './film.js';

export function erstelleKoelnModul({ HALTE, LEITBILDER }, speicher) {
  const leitbildName = Object.fromEntries(LEITBILDER.map(l => [l.id, l.name]));
  speicher.entwicklung ??= { notizen: {}, zeitreise: {}, detektiv: null };
  let index = 0;
  let ansicht = null;
  let film = FILM_AUS;
  let leitbildAn = false;
  const ebenen = { prozess: true, bauten: true, etiketten: true };

  // ---------- Zeitleiste (Gruppen nach Diercke-Abschnitten) ----------
  function zeichneZeitleiste() {
    const gruppen = [];
    HALTE.forEach((h, i) => {
      const letzte = gruppen[gruppen.length - 1];
      if (letzte && letzte.abschnitt === h.abschnitt) letzte.halte.push([h, i]); else gruppen.push({ abschnitt: h.abschnitt, halte: [[h, i]] });
    });
    $('koeln-zeitleiste').innerHTML = gruppen.map(g => `<div class="zl-gruppe"><span>${esc(g.abschnitt)}</span><div class="chips">${g.halte.map(([h, i]) =>
      `<button class="chip zl-knopf" data-halt="${i}" aria-pressed="${i === index}"><strong>${h.jahr < 1000 ? 'um ' + h.jahr : h.jahr === 2025 ? 'heute' : h.jahr}</strong><small>${esc(kurz(h))}</small></button>`).join('')}</div></div>`).join('');
  }
  const kurz = h => ({ roemer: 'Römerstadt', mittelalter: 'Mittelalter', festung: 'Festung', gruenderzeit: 'Gründerzeit', nachkrieg: 'Nachkrieg', autogerecht: 'Auto + Dichte', erneuerung: 'Erneuerung', nachhaltig: 'Nachhaltig' })[h.id] ?? h.titel;

  // ---------- Steckbrief ----------
  function zeichneSteckbrief() {
    const h = HALTE[index];
    const notiz = speicher.entwicklung.notizen[h.id] ?? '';
    $('koeln-steckbrief').innerHTML = `
      <p class="leise">${esc(h.abschnitt)} · ${esc(h.zeitraum)}</p>
      <h3>${esc(h.titel)}</h3>
      <p>${esc(h.text)}</p>
      ${h.hinweis ? `<p class="hinweis">${esc(h.hinweis)}</p>` : ''}
      <h3>Spuren im heutigen Köln</h3>
      <ul class="merkmalliste">${h.spuren.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
      <h3>Fachbegriffe</h3>
      <ul class="begriffe">${h.begriffe.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
      ${h.leitbilder.length ? `<p><strong>Leitbild${h.leitbilder.length > 1 ? 'er' : ''}:</strong> ${h.leitbilder.map(id =>
        `<button class="chip" data-zum-leitbild="${esc(id)}">${esc(leitbildName[id])} ›</button>`).join(' ')}</p>` : ''}
      <div class="auftrag"><strong>Auftrag:</strong> ${esc(h.auftrag)}
        <label class="notiz" for="koeln-notiz"><span class="leise">Deine Notiz (wird in „Ergebnisse“ übernommen):</span></label>
        <textarea id="koeln-notiz" rows="3">${esc(notiz)}</textarea>
      </div>
      <details><summary>Selbstkontrolle</summary><p>${esc(h.selbstkontrolle)}</p></details>
      <p class="leise">Beleg: ${esc(h.beleg)}</p>`;
    $('koeln-notiz').addEventListener('input', ev => { speicher.entwicklung.notizen[h.id] = ev.target.value; });
  }

  // ---------- 3D ----------
  function zeige3d(uebergang) {
    if (!ansicht) return;
    const h = HALTE[index];
    ansicht.zeige(zustand(h.jahr), { uebergang });
    ansicht.hebeHervor(leitbildAn ? h.leitbilder : null);
    const [x, z] = zuModell(h.kamera.lonlat);
    ansicht.fliegeZu({ x, z, zoom: h.kamera.zoom, kipp: +$('koeln-kippen').value }, uebergang ? 1600 : 10);
  }

  function waehle(i, uebergang = true) {
    index = i;
    zeichneZeitleiste();
    zeichneSteckbrief();
    zeige3d(uebergang);
  }

  // ---------- Film ----------
  function zeichneFilm() {
    const karte = $('koeln-filmkarte');
    $('koeln-film').textContent = film.modus === 'aus' ? '▶ Film starten' : '■ Film beenden';
    // Filmkarte steht unter dem Modell; die Bühne wird dafür etwas flacher, damit beides sichtbar bleibt
    document.querySelector('.koeln-links').classList.toggle('mit-film', film.modus !== 'aus');
    if (film.modus === 'aus') { karte.hidden = true; return; }
    const neu = karte.hidden;
    karte.hidden = false;
    if (neu) requestAnimationFrame(() => karte.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
    if (film.modus === 'ende') {
      karte.innerHTML = `<h3>Ende des Films</h3><p class="impuls">Was ist von der Römerstadt bis heute geblieben, was ist ganz verschwunden?</p>
        <div class="zeile"><button class="primaer" data-film="stop">Schließen</button><button data-film="start">Noch einmal</button></div>`;
      return;
    }
    const h = HALTE[film.index];
    karte.innerHTML = `<p class="leise">Film: ${film.index + 1} von ${HALTE.length} · ${esc(h.abschnitt)}</p>
      <h3>${esc(h.titel)}</h3>
      <p class="impuls">${esc(h.impuls)}</p>
      <div class="zeile"><button class="primaer" data-film="weiter">${film.index < HALTE.length - 1 ? 'Weiter ›' : 'Abschluss ›'}</button><button data-film="stop">Film beenden</button></div>`;
  }
  function filmEreignis(ereignis) {
    const alt = film;
    film = filmSchritt(film, ereignis, HALTE.length);
    if (film.modus === 'halt' && film.index !== alt.index) waehle(film.index);
    zeichneFilm();
  }

  // ---------- Bedienung ----------
  $('koeln-zeitleiste').addEventListener('click', ev => {
    const b = ev.target.closest('[data-halt]');
    if (!b) return;
    if (film.modus !== 'aus') filmEreignis('stop');
    waehle(+b.dataset.halt);
  });
  $('koeln-film').addEventListener('click', () => filmEreignis(film.modus === 'aus' ? 'start' : 'stop'));
  $('koeln-filmkarte').addEventListener('click', ev => { const b = ev.target.closest('[data-film]'); if (b) filmEreignis(b.dataset.film); });
  document.querySelector('.koeln-steuerung').addEventListener('click', ev => {
    const b = ev.target.closest('[data-ebene]');
    if (!b) return;
    const an = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(an));
    const e = b.dataset.ebene;
    if (e === 'leitbild') { leitbildAn = an; ansicht?.hebeHervor(an ? HALTE[index].leitbilder : null); }
    else if (e === 'etiketten') { ebenen.etiketten = an; ansicht?.etiketten(an); }
    else { ebenen[e] = an; ansicht?.setzeEbene(e, an); }
  });
  $('koeln-kippen').addEventListener('input', ev => ansicht?.kippe(+ev.target.value));
  $('koeln-zurueck').addEventListener('click', () => { $('koeln-kippen').value = 45; ansicht?.kippe(45); ansicht?.zuruecksetzen(); });
  $('koeln-steckbrief').addEventListener('click', ev => {
    const b = ev.target.closest('[data-zum-leitbild]');
    if (b) { speicher.leitbildWahl = b.dataset.zumLeitbild; speicher.zuModul('leitbilder'); }
  });

  zeichneZeitleiste();
  zeichneSteckbrief();

  return {
    zeige() {
      if (ansicht || !webglMoeglich()) {
        if (!webglMoeglich()) $('koeln-buehne').innerHTML = '<p class="leise" style="padding:16px">Dieses Gerät kann kein 3D darstellen. Nutze die Zeitleiste und die Steckbriefe.</p>';
        return;
      }
      try {
        ansicht = erstelleModellAnsicht($('koeln-buehne'));
        ansicht.setzeEbene('prozess', ebenen.prozess);
        ansicht.setzeEbene('bauten', ebenen.bauten);
        ansicht.etiketten(ebenen.etiketten);
        ansicht.kippe(+$('koeln-kippen').value);
        zeige3d(false);
      } catch (fehler) {
        console.warn('3D nicht verfügbar', fehler);
        ansicht = null;
      }
    },
    verberge() {
      if (film.modus !== 'aus') filmEreignis('modulwechsel');
      ansicht?.zerstoere();
      ansicht = null;
    }
  };
}
