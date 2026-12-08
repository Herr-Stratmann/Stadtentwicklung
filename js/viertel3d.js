// 3D-Ansicht des Modellviertels (three.js). Die Ansicht rechnet nicht selbst: Sie bekommt je Haus Stufe,
// Sanierung, Miete und Bewohner und stellt sie dar. Gerendert wird nur bei Bedarf (Kamera, Animation, Änderung).
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { verteileEtiketten } from './etiketten.js';
import { STUFEN_FARBEN, GRUPPEN_FARBEN, mieteFarbe } from './gentri-farben.js';
import { strassenWeg, punktAufWeg } from './gentri-wege.js';

const GESCHOSS = 3, NEUTRAL = '#dedbd5';
const DACH = ['#6b5a4c', '#7d6252', '#b5533c', '#c8613f', '#4f565e'];

export function erstelleViertelAnsicht(buehne, { HAEUSER, STADTRAND, PIONIERSTRASSE }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;           // Schatten nur bei Änderungen neu berechnen
  buehne.append(renderer.domElement);
  const szene = new THREE.Scene();
  szene.background = new THREE.Color('#dfe6d5');
  const kamera = new THREE.PerspectiveCamera(32, 1, 1, 1000);
  const steuerung = new OrbitControls(kamera, renderer.domElement);
  Object.assign(steuerung, { maxPolarAngle: Math.PI * 0.45, minDistance: 30, maxDistance: 400 });

  szene.add(new THREE.HemisphereLight('#ffffff', '#7a8a6a', 1.1));
  const sonne = new THREE.DirectionalLight('#fff4e0', 1.5);
  sonne.position.set(-80, 140, 60); sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048);
  Object.assign(sonne.shadow.camera, { left: -100, right: 100, top: 70, bottom: -70 });
  szene.add(sonne);

  const wegwerf = [];
  const box = (b, h, t, farbe, x, y, z, parent = szene) => {
    const geo = new THREE.BoxGeometry(b, h, t), mat = new THREE.MeshLambertMaterial({ color: farbe });
    wegwerf.push(geo, mat);
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
  };
  // Boden, Straßen, Pionier-Straße, Stadtrand
  box(600, 0.2, 400, '#cbd8bb', 10, -0.1, 0).castShadow = false;
  box(130, 0.12, 6, '#d9d2c3', 0, 0.02, 0).castShadow = false;
  box(8, 0.14, 80, '#e9c8a8', 0, 0.04, 0).castShadow = false;
  for (const z of [-34, 34]) box(130, 0.12, 4, '#d9d2c3', 0, 0.02, z).castShadow = false;
  for (const x of [-44, 44]) box(4, 0.12, 72, '#d9d2c3', x, 0.02, 0).castShadow = false;
  for (let i = 0; i < 6; i++) box(7, 12 + (i % 3) * 5, 7, '#b9bcc2', STADTRAND.x0 + 5 + (i % 2) * 12, 6 + (i % 3) * 2.5, STADTRAND.z0 + 6 + Math.floor(i / 2) * 18);

  // Häuser
  const haeuser = HAEUSER.map(h => {
    const g = new THREE.Group(); g.position.set(h.x, 0, h.z); g.rotation.y = h.ry; szene.add(g);
    const hoehe = h.stockwerke * GESCHOSS + 3.6;
    const koerper = box(h.breite - 0.4, hoehe, h.tiefe, STUFEN_FARBEN[0], 0, hoehe / 2, 0, g);
    koerper.userData.nr = h.nr;
    const dach = box(h.breite - 0.2, 1.2, h.tiefe + 0.3, '#8b4a3c', 0, hoehe + 0.6, 0, g);
    const ausbau = box(h.breite - 2, 2.4, h.tiefe - 3, '#cfe3ee', 0, hoehe + 2.4, 0, g);
    const laden = box(h.breite - 1.4, 2.6, 0.3, '#5d5348', 0, 1.6, -h.tiefe / 2 - 0.1, g);
    const graffiti = box(h.breite - 0.3, 1.2, 0.2, '#8e44ad', 0, 4.6, -h.tiefe / 2 - 0.12, g);
    const geruestGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(h.breite + 0.8, hoehe + 1.5, h.tiefe + 0.8, 1, h.stockwerke, 1));
    const geruestMat = new THREE.LineBasicMaterial({ color: '#e0a800' });
    wegwerf.push(geruestGeo, geruestMat);
    const geruest = new THREE.LineSegments(geruestGeo, geruestMat); geruest.position.y = (hoehe + 1.5) / 2; g.add(geruest);
    const fahne = new THREE.Group(); g.add(fahne);
    box(0.2, 4, 0.2, '#555', 2.5, hoehe + 2, 0, fahne); box(2.2, 1.3, 0.1, '#1ea974', 3.6, hoehe + 3.3, 0, fahne);
    return { h, g, koerper, dach, ausbau, laden, graffiti, geruest, fahne };
  });
  const koerperListe = haeuser.map(x => x.koerper);

  // Bewohner: drei Figuren vor jedem Haus; Fortziehende laufen zum Stadtrand, Zuziehende kommen von links
  const N = HAEUSER.length * 3;
  const figGeo = new THREE.CylinderGeometry(0.85, 0.85, 3.2, 10), figMat = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  wegwerf.push(figGeo, figMat);
  const figuren = new THREE.InstancedMesh(figGeo, figMat, N); szene.add(figuren);
  const laeufer = new THREE.InstancedMesh(figGeo, figMat.clone(), 60); szene.add(laeufer); wegwerf.push(laeufer.material);
  const platz = HAEUSER.flatMap(h => [-2.2, 0, 2.2].map(q => {
    const [vx, vz] = h.vorne, d = h.tiefe / 2 + 1.6;
    return new THREE.Vector3(h.x + vx * d + vz * q, 1.6, h.z + vz * d - vx * q);
  }));
  const m4 = new THREE.Matrix4(), farbe = new THREE.Color(), unsichtbar = new THREE.Matrix4().makeScale(0, 0, 0);
  platz.forEach((p, i) => { m4.makeTranslation(p.x, p.y, p.z); figuren.setMatrixAt(i, m4); figuren.setColorAt(i, farbe.set('#999')); });
  for (let i = 0; i < 60; i++) { laeufer.setMatrixAt(i, unsichtbar); laeufer.setColorAt(i, farbe.set('#999')); }
  let wege = [];       // {weg: [[x, z] …], start, dauer, gruppe} – Figuren laufen über die Straßen
  const laeuft = (von, nach, start, gruppe) => {
    const weg = strassenWeg([von.x, von.z], [nach.x, nach.z]);
    const laenge = weg.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - weg[i][0], p[1] - weg[i][1]), 0);
    return { weg, start, dauer: 900 + laenge * 22, gruppe };
  };
  let alteBelegung = null;
  let hervorGruppe = null;
  const figurFarbe = g => (hervorGruppe && g !== hervorGruppe ? '#d4d1cb' : GRUPPEN_FARBEN[g]);

  // Etiketten
  let heldenEtiketten = [], heldenMeshes = [];
  const feste = [
    { text: 'Pionier-Straße', pos: new THREE.Vector3(PIONIERSTRASSE.x, 1, PIONIERSTRASSE.z) },
    { text: 'preiswerte Quartiere am Stadtrand', pos: new THREE.Vector3((STADTRAND.x0 + STADTRAND.x1) / 2, 24, STADTRAND.z0 + 4) }
  ].map(e => { const el = document.createElement('div'); el.className = 'etikett3d'; el.textContent = e.text; buehne.append(el); return { ...e, el }; });
  function setzeEtiketten() {
    const etiketten = [...heldenEtiketten, ...feste];
    const r = buehne.getBoundingClientRect();
    const liste = etiketten.map(e => {
      const p = e.pos.clone().project(kamera), sichtbar = p.z < 1 && Math.abs(p.x) < 1.02 && Math.abs(p.y) < 1.02;
      if (sichtbar && !e.b) { e.el.style.display = 'block'; e.b = e.el.offsetWidth; e.h = e.el.offsetHeight; }
      return { x: ((p.x + 1) / 2) * r.width, y: ((1 - p.y) / 2) * r.height, b: e.b || 0, h: e.h || 0, sichtbar };
    });
    const lage = verteileEtiketten(liste, { breite: r.width, hoehe: r.height });
    etiketten.forEach((e, i) => { e.el.style.display = lage[i].sichtbar ? 'block' : 'none'; if (lage[i].sichtbar) { e.el.style.left = `${liste[i].x}px`; e.el.style.top = `${liste[i].y + lage[i].dy}px`; } });
  }

  // Kamera
  let ansicht = 'schraeg';
  function setzeKamera() {
    const t = Math.tan((kamera.fov * Math.PI) / 360);
    const abstand = (ansicht === 'oben' ? Math.max(40 / t, 66 / (t * kamera.aspect)) : Math.max(34 / t, 66 / (t * kamera.aspect))) * 1.32;
    steuerung.target.set(20, 0, 2);
    if (ansicht === 'oben') kamera.position.set(20, abstand, 2.01);
    else kamera.position.set(20, abstand * 0.66, 2 + abstand * 0.75);
    kamera.lookAt(20, 0, 2); steuerung.update(); anfordern();
  }
  function groesse() {
    const { width, height } = buehne.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false); kamera.aspect = width / height; kamera.updateProjectionMatrix(); setzeKamera();
  }
  const beobachter = new ResizeObserver(groesse); beobachter.observe(buehne);

  // Rendern bei Bedarf
  let bedarf = true;
  const anfordern = () => { bedarf = true; };
  steuerung.addEventListener('change', anfordern);
  renderer.setAnimationLoop(jetzt => {
    if (wege.length) {
      let i = 0;
      wege = wege.filter(w => {
        const f = Math.min(1, Math.max(0, (jetzt - w.start) / w.dauer));
        if (f >= 1) return false;
        const [px, pz] = punktAufWeg(w.weg, f * f * (3 - 2 * f));
        m4.makeTranslation(px, 1.6, pz); laeufer.setMatrixAt(i, m4); laeufer.setColorAt(i, farbe.set(figurFarbe(w.gruppe))); i++;
        return true;
      });
      for (let j = i; j < 60; j++) laeufer.setMatrixAt(j, unsichtbar);
      laeufer.instanceMatrix.needsUpdate = true; laeufer.instanceColor.needsUpdate = true;
      bedarf = true;
      if (!wege.length) { for (let j = 0; j < 60; j++) laeufer.setMatrixAt(j, unsichtbar); laeufer.instanceMatrix.needsUpdate = true; }
    }
    if (!bedarf) return;
    bedarf = false;
    renderer.render(szene, kamera);
    setzeEtiketten();
  });

  // Antippen eines Hauses (ohne Ziehen)
  let waehle = () => {}, unten = null;
  const strahl = new THREE.Raycaster(), zeiger = new THREE.Vector2();
  renderer.domElement.addEventListener('pointerdown', ev => { unten = [ev.clientX, ev.clientY]; });
  renderer.domElement.addEventListener('pointerup', ev => {
    if (!unten || Math.hypot(ev.clientX - unten[0], ev.clientY - unten[1]) > 6) return;
    const r = renderer.domElement.getBoundingClientRect();
    zeiger.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    strahl.setFromCamera(zeiger, kamera);
    const treffer = strahl.intersectObjects(koerperListe, false)[0];
    if (treffer) waehle(treffer.object.userData.nr);
  });

  // Zustand darstellen: {stufen[], sanierung[], mieten[], bewohner[][3], ebene, gemeinwohl, gewaehlt}
  function setze(z, { uebergang = false } = {}) {
    haeuser.forEach((x, i) => {
      const s = z.stufen[i];
      const koerperFarbe = z.ebene === 'zustand' ? STUFEN_FARBEN[s] : NEUTRAL;
      x.koerper.material.color.set(koerperFarbe);
      x.koerper.material.emissive.set(z.gewaehlt === x.h.nr ? '#3355ff' : '#000000');
      x.koerper.material.emissiveIntensity = z.gewaehlt === x.h.nr ? 0.35 : 0;
      x.dach.material.color.set(z.ebene === 'miete' ? mieteFarbe(z.mieten[i]) : z.ebene === 'bewohner' ? '#c9c5bd' : DACH[s]);
      x.ausbau.visible = s === 4;
      x.graffiti.visible = s === 1 && z.ebene === 'zustand';
      x.laden.material.color.set(['#5d5348', '#8e44ad', '#c0392b', '#2c3e50', '#111111'][s]);
      x.geruest.visible = !!z.sanierung[i];
      x.fahne.visible = !!(z.gemeinwohl && x.h.gemeinwohl);
    });
    const neu = z.bewohner.flat();
    if (uebergang && alteBelegung) {
      // Nur echte Abnahmen einer Gruppe laufen zum Stadtrand (keine Umsortierungen)
      const zaehle = l => l.reduce((m, g) => (m[g] = (m[g] || 0) + 1, m), {});
      const a = zaehle(alteBelegung), b = zaehle(neu), jetzt = performance.now();
      for (const g of Object.keys(a)) {
        let weg = (a[g] || 0) - (b[g] || 0);
        for (let i = 0; i < alteBelegung.length && weg > 0 && wege.length < 60; i++) {
          if (alteBelegung[i] === g && neu[i] !== g) {
            weg--;
            const ziel = new THREE.Vector3(STADTRAND.x0 + 4 + Math.random() * 18, 1.6, STADTRAND.z0 + 4 + Math.random() * 52);
            wege.push(laeuft(platz[i], ziel, jetzt + Math.random() * 300, g));
          }
        }
      }
      // Zuzüge: neue Bewohner kommen vom Rand der Innenstadt (links) zu ihrem Haus
      for (const g of Object.keys(b)) {
        let neuZu = (b[g] || 0) - (a[g] || 0);
        for (let i = 0; i < neu.length && neuZu > 0 && wege.length < 60; i++) {
          if (neu[i] === g && alteBelegung[i] !== g) {
            neuZu--;
            wege.push(laeuft(new THREE.Vector3(-70, 1.6, 0), platz[i], jetzt + Math.random() * 300, g));
          }
        }
      }
    }
    alteBelegung = neu;
    neu.forEach((g, i) => figuren.setColorAt(i, farbe.set(figurFarbe(g))));
    figuren.instanceColor.needsUpdate = true;
    const schattenSchluessel = `${z.stufen.join('')}|${z.sanierung.map(Number).join('')}|${!!z.gemeinwohl}`;
    if (schattenSchluessel !== letzterSchatten) { letzterSchatten = schattenSchluessel; renderer.shadowMap.needsUpdate = true; }
    anfordern();
  }
  let letzterSchatten = null;

  // Personen aus dem Lebendigen Diagramm: größere Figur mit Namen vor „ihrem“ Haus; Wegziehende auf dem Weg zum Stadtrand
  const PFEIL = { zu: '↑ zieht zu', bleibt: '→ bleibt', weg: '↓ zieht weg' };
  function helden(liste) {
    heldenMeshes.forEach(m => { szene.remove(m); m.geometry.dispose(); m.material.dispose(); });
    heldenEtiketten.forEach(e => e.el.remove());
    heldenMeshes = []; heldenEtiketten = [];
    for (const p of liste) {
      const h = HAEUSER[p.haus - 1], [vx, vz] = h.vorne, d = h.tiefe / 2 + 4.5;
      const pos = p.bewegung === 'weg' ? new THREE.Vector3(50, 0, h.z) : new THREE.Vector3(h.x + vx * d, 0, h.z + vz * d);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 5, 14), new THREE.MeshLambertMaterial({ color: GRUPPEN_FARBEN[p.gruppe], emissive: '#222' }));
      m.position.set(pos.x, 2.5, pos.z); szene.add(m); heldenMeshes.push(m);
      const el = document.createElement('div'); el.className = 'etikett3d held'; el.textContent = `${p.name} ${PFEIL[p.bewegung] ?? ''}`; buehne.append(el);
      heldenEtiketten.push({ el, pos: new THREE.Vector3(pos.x, 6.5, pos.z) });
    }
    renderer.shadowMap.needsUpdate = true; anfordern();
  }

  // Eine Gruppe hervorheben (Einblendung des Modells): nur ihre Figuren bleiben farbig
  function hebeGruppe(g) {
    hervorGruppe = g;
    (alteBelegung ?? []).forEach((x, i) => figuren.setColorAt(i, farbe.set(figurFarbe(x))));
    if (figuren.instanceColor) figuren.instanceColor.needsUpdate = true;
    anfordern();
  }

  groesse();
  return {
    setze, helden, hebeGruppe,
    waehleHaus(cb) { waehle = cb; },
    kamera(name) { ansicht = name; setzeKamera(); },
    zerstoere() {
      renderer.setAnimationLoop(null); beobachter.disconnect(); steuerung.dispose();
      [...feste, ...heldenEtiketten].forEach(e => e.el.remove());
      heldenMeshes.forEach(m => { m.geometry.dispose(); m.material.dispose(); });
      wegwerf.forEach(x => x.dispose()); figuren.dispose(); laeufer.dispose();
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    }
  };
}
