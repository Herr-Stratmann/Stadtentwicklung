// 3D-Ansicht für Epochen-, Leitbild- und Köln-Modelle mit three.js (in die Seite eingebunden).
// Ein Modell besteht aus Teilen (Flächen, Wege, Häuser, Körper, Mauern, Bäume, Pfeile); Teile mit gleicher
// `gruppe` bilden eine three.js-Gruppe. Bei `uebergang` bleiben gleiche Gruppen stehen, neue wachsen hoch,
// verschwundene sinken ein – so wird die Veränderung zwischen zwei Zeitständen sichtbar.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { erstelleAnimationsliste } from './animationen.js';
import { verteileEtiketten } from './etiketten.js';
const FARBE = { weg: '#efe7d6', mauer: '#a59d8f', baum: '#5f8f4e', pfeil: '#d9822b', hervor: '#c0392b' };

// Ergebnis wird gemerkt und der Testkontext sofort freigegeben (Safari erlaubt nur wenige WebGL-Kontexte).
let webglErgebnis = null;
export function webglMoeglich() {
  if (webglErgebnis !== null) return webglErgebnis;
  try {
    const c = document.createElement('canvas'), gl = c.getContext('webgl2') || c.getContext('webgl');
    webglErgebnis = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch { webglErgebnis = false; }
  return webglErgebnis;
}

export function erstelleModellAnsicht(buehne) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  buehne.append(renderer.domElement);

  const szene = new THREE.Scene();
  szene.background = new THREE.Color('#dfe6d5');
  const kamera = new THREE.PerspectiveCamera(30, 1, 1, 2000);
  const steuerung = new OrbitControls(kamera, renderer.domElement);
  Object.assign(steuerung, { enableDamping: true, maxPolarAngle: Math.PI * 0.42, minDistance: 25, maxDistance: 600 });

  szene.add(new THREE.HemisphereLight('#ffffff', '#7a8a6a', 1.1));
  const sonne = new THREE.DirectionalLight('#fff4e0', 1.6);
  sonne.position.set(-120, 220, 90);
  sonne.castShadow = true;
  sonne.shadow.mapSize.set(2048, 2048);
  Object.assign(sonne.shadow.camera, { left: -150, right: 150, top: 150, bottom: -150 });
  szene.add(sonne);
  const boden = new THREE.Mesh(new THREE.PlaneGeometry(700, 500), new THREE.MeshLambertMaterial({ color: '#cbd8bb' }));
  boden.rotation.x = -Math.PI / 2;
  boden.receiveShadow = true;
  szene.add(boden);

  // Materialien: geteilt je Farbe; Gruppen mit Leitbild bekommen eigene, damit sie hervorgehoben werden können.
  const geteilt = new Map();
  const matGeteilt = farbe => {
    if (!geteilt.has(farbe)) geteilt.set(farbe, new THREE.MeshLambertMaterial({ color: farbe }));
    return geteilt.get(farbe);
  };

  const einheitsBox = new THREE.BoxGeometry(1, 1, 1);
  const dreieck = new THREE.Shape();
  dreieck.moveTo(-0.5, 0); dreieck.lineTo(0.5, 0); dreieck.lineTo(0, 1); dreieck.closePath();
  const giebelGeo = new THREE.ExtrudeGeometry(dreieck, { depth: 1, bevelEnabled: false }); giebelGeo.translate(0, 0, -0.5);   // First entlang z (Tiefe)
  const traufeGeo = giebelGeo.clone(); traufeGeo.rotateY(Math.PI / 2);                                                           // First entlang x (Breite)
  const festeGeos = new Set([einheitsBox, giebelGeo, traufeGeo]);

  const gruppen = new Map();          // id → THREE.Group
  const animationen = erstelleAnimationsliste();
  let etiketten = [];
  let etikettenAn = true;
  const ebenen = { bauten: true, prozess: true };
  let hervor = null;
  let flaechenZaehler = 0;

  function entsorge(g) {
    g.traverse(o => {
      if (o.geometry && !festeGeos.has(o.geometry)) o.geometry.dispose();
      if (o.material && o.userData.eigenesMaterial) o.material.dispose();
    });
    szene.remove(g);
  }

  // ---------- Bausteine ----------
  function baueGruppe(id, teile, leitbild) {
    const g = new THREE.Group();
    g.userData = { id, leitbild, materialien: [] };
    const mat = farbe => {
      if (!leitbild) return matGeteilt(farbe);
      const m = new THREE.MeshLambertMaterial({ color: farbe });
      g.userData.materialien.push(m);
      return m;
    };
    const mesh = (geo, farbe, x, y, z, ry = 0, ebene = 'bauten') => {
      const m = new THREE.Mesh(geo, mat(farbe));
      m.position.set(x, y, z); m.rotation.y = ry;
      m.castShadow = m.receiveShadow = true;
      m.userData = { ebene, eigenesMaterial: !!leitbild };
      g.add(m);
      return m;
    };

    for (const f of teile.flaechen) {
      const ebene = 0.03 + (flaechenZaehler++ % 60) * 0.012;
      let geo;
      if (f.form === 'rect') geo = new THREE.PlaneGeometry(f.x1 - f.x0, f.z1 - f.z0);
      else if (f.form === 'ellipse' || f.form === 'kreis') geo = new THREE.CircleGeometry(1, 48);
      else geo = new THREE.ShapeGeometry(new THREE.Shape(f.punkte.map(([x, z]) => new THREE.Vector2(x, -z))));
      const m = new THREE.Mesh(geo, mat(f.farbe));
      m.rotation.x = -Math.PI / 2; m.receiveShadow = true;
      m.userData = { ebene: 'boden', eigenesMaterial: !!leitbild };
      if (f.form === 'rect') m.position.set((f.x0 + f.x1) / 2, ebene, (f.z0 + f.z1) / 2);
      else if (f.form === 'ellipse') { m.scale.set(f.rx, f.rz, 1); m.position.set(f.cx, ebene, f.cz); }
      else if (f.form === 'kreis') { m.scale.set(f.r, f.r, 1); m.position.set(f.cx, ebene, f.cz); }
      else m.position.y = ebene;
      g.add(m);
    }

    for (const w of teile.wege) {
      const farbe = w.farbe ?? FARBE.weg;
      for (let i = 0; i < w.p.length - 1; i++) {
        const [ax, az] = w.p[i], [bx, bz] = w.p[i + 1];
        const l = Math.hypot(bx - ax, bz - az), winkel = Math.atan2(bz - az, bx - ax);
        const stuecke = w.geplant ? Math.max(1, Math.floor(l / 4)) : 1;
        for (let k = 0; k < stuecke; k++) {
          const t0 = k / stuecke, t1 = w.geplant ? t0 + 0.6 / stuecke : 1;
          const sl = (t1 - t0) * l, mx = ax + (bx - ax) * (t0 + t1) / 2, mz = az + (bz - az) * (t0 + t1) / 2;
          const geo = new THREE.PlaneGeometry(sl + (w.geplant ? 0 : w.b * 0.9), w.b);
          const m = new THREE.Mesh(geo, w.geplant ? new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: 0.75 }) : mat(farbe));
          m.rotation.x = -Math.PI / 2; m.rotation.z = -winkel;
          m.position.set(mx, w.ueberlagert ? 0.9 : 0.35, mz);
          m.receiveShadow = true;
          m.userData = { ebene: 'boden', eigenesMaterial: w.geplant || !!leitbild };
          g.add(m);
        }
      }
    }

    if (teile.haeuser.length) {
      const hilf = new THREE.Object3D(), sammel = new Map();
      const dazu = (schluessel, geo, farbe, matrix) => {
        if (!sammel.has(schluessel)) sammel.set(schluessel, { geo, farbe, matrizen: [] });
        sammel.get(schluessel).matrizen.push(matrix);
      };
      for (const h of teile.haeuser) {
        hilf.rotation.set(0, -h.winkel, 0);
        hilf.position.set(h.x, h.hoch / 2, h.z); hilf.scale.set(h.breit, h.hoch, h.tief); hilf.updateMatrix();
        dazu('w' + h.wand, einheitsBox, h.wand ?? '#f1e6d2', hilf.matrix.clone());
        if (h.dach === 'flach') {
          hilf.position.set(h.x, h.hoch + 0.1, h.z); hilf.scale.set(h.breit + 0.1, 0.2, h.tief + 0.1); hilf.updateMatrix();
          dazu('f' + h.dachfarbe, einheitsBox, h.dachfarbe ?? '#999', hilf.matrix.clone());
        } else {
          const giebel = h.dach !== 'traufe';
          const dachHoch = (giebel ? h.breit : h.tief) * 0.55;
          hilf.position.set(h.x, h.hoch, h.z); hilf.scale.set(h.breit, dachHoch, h.tief); hilf.updateMatrix();
          dazu((giebel ? 'g' : 't') + h.dachfarbe, giebel ? giebelGeo : traufeGeo, h.dachfarbe ?? '#a44a2c', hilf.matrix.clone());
        }
      }
      for (const { geo, farbe, matrizen } of sammel.values()) {
        const im = new THREE.InstancedMesh(geo, mat(farbe), matrizen.length);
        matrizen.forEach((m, i) => im.setMatrixAt(i, m));
        im.castShadow = im.receiveShadow = true;
        im.userData = { ebene: 'bauten', eigenesMaterial: !!leitbild };
        g.add(im);
      }
    }

    for (const k of teile.koerper) {
      if (k.typ === 'box') mesh(new THREE.BoxGeometry(k.b, k.h, k.t), k.farbe, k.x, k.y, k.z, -(k.winkel ?? 0));
      else if (k.typ === 'prisma') {
        const s = new THREE.Shape(); s.moveTo(-k.b / 2, 0); s.lineTo(k.b / 2, 0); s.lineTo(0, k.h); s.closePath();
        const geo = new THREE.ExtrudeGeometry(s, { depth: k.t, bevelEnabled: false }); geo.translate(0, 0, -k.t / 2);
        mesh(geo, k.farbe, k.x, k.y, k.z, k.winkel ?? 0);
      } else if (k.typ === 'zylinder') mesh(new THREE.CylinderGeometry(k.r, k.r, k.h, 20), k.farbe, k.x, k.y, k.z);
      else if (k.typ === 'kegel') mesh(new THREE.ConeGeometry(k.r, k.h, k.seiten ?? 16), k.farbe, k.x, k.y + k.h / 2, k.z, Math.PI / 4);
      else if (k.typ === 'halbzylinder') {
        const geo = new THREE.CylinderGeometry(k.r, k.r, k.t, 20, 1, false, 0, Math.PI); geo.rotateZ(Math.PI / 2); geo.rotateX(Math.PI / 2);
        mesh(geo, k.farbe, k.x, k.y, k.z, k.winkel ?? 0);
      } else if (k.typ === 'shed') {
        mesh(new THREE.BoxGeometry(k.b, k.h, k.t), k.farbe, k.x, k.h / 2, k.z);
        const s = new THREE.Shape(); s.moveTo(-k.b / 2, 0); s.lineTo(k.b / 2, 0); s.lineTo(k.b / 2, k.h * 0.45); s.closePath();
        const geo = new THREE.ExtrudeGeometry(s, { depth: k.t, bevelEnabled: false }); geo.translate(0, 0, -k.t / 2);
        mesh(geo, '#7f7f7f', k.x, k.h, k.z);
      } else if (k.typ === 'wall') {
        const s = new THREE.Shape(k.punkte.map(([x, z]) => new THREE.Vector2(x, z)));
        s.holes.push(new THREE.Path(k.innen.map(([x, z]) => new THREE.Vector2(x, z))));
        const geo = new THREE.ExtrudeGeometry(s, { depth: k.hoehe, bevelEnabled: false }); geo.rotateX(Math.PI / 2); geo.translate(0, k.hoehe, 0);
        mesh(geo, k.farbe, 0, 0, 0);
      }
    }

    for (const m of teile.mauern) {
      const p = m.punkte, n = p.length, farbe = m.farbe ?? FARBE.mauer, luecke = m.torLuecke ?? 4.5, tg = m.turmGroesse ?? 5;
      const segmente = m.offen ? n - 1 : n;
      for (let i = 0; i < segmente; i++) {
        const [x0, z0] = p[i], [x1, z1] = p[(i + 1) % n];
        const l = Math.hypot(x1 - x0, z1 - z0);
        const teileN = Math.max(1, Math.round(l / 3));
        for (let k = 0; k < teileN; k++) {
          const ax = x0 + ((x1 - x0) * k) / teileN, az = z0 + ((z1 - z0) * k) / teileN;
          const bx = x0 + ((x1 - x0) * (k + 1)) / teileN, bz = z0 + ((z1 - z0) * (k + 1)) / teileN;
          const mx = (ax + bx) / 2, mz = (az + bz) / 2;
          if ((m.tore ?? []).some(([tx, tz]) => Math.hypot(mx - tx, mz - tz) < luecke)) continue;
          mesh(new THREE.BoxGeometry(l / teileN + 0.3, m.hoehe, m.dicke), farbe, mx, m.hoehe / 2, mz, -Math.atan2(bz - az, bx - ax));
        }
      }
      if (m.tuerme) {
        for (const [tx, tz] of m.tore ?? []) {
          const d = Math.hypot(tx, tz) || 1, nx = tx / d, nz = tz / d;
          for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(tg, m.hoehe * 1.8, tg), farbe, tx - nz * tg * s, m.hoehe * 0.9, tz + nx * tg * s);
        }
        if (n <= 4) for (const [x, z] of p) mesh(new THREE.CylinderGeometry(tg * 0.7, tg * 0.7, m.hoehe * 1.6, 12), farbe, x, m.hoehe * 0.8, z);
      }
    }

    for (const b of teile.baeume) {
      const [x, z] = Array.isArray(b) ? b : [b.x, b.z];
      mesh(new THREE.SphereGeometry(teile.baumGroesse ?? 2.4, 10, 8), FARBE.baum, x, (teile.baumGroesse ?? 2.4) * 1.6, z);
    }

    for (const { p } of teile.pfeile) {
      const [[ax, az], [bx, bz]] = p, l = Math.hypot(bx - ax, bz - az), w = Math.atan2(bz - az, bx - ax);
      const schaft = mesh(new THREE.BoxGeometry(l - 4, 0.6, 1.2), FARBE.pfeil, (ax + bx) / 2 - Math.cos(w) * 2, 1.2, (az + bz) / 2 - Math.sin(w) * 2, -w, 'prozess');
      schaft.castShadow = false;
      const spitze = mesh(new THREE.ConeGeometry(2.4, 5, 3), FARBE.pfeil, bx - Math.cos(w) * 2.5, 1.2, bz - Math.sin(w) * 2.5, 0, 'prozess');
      spitze.rotation.set(0, -w, -Math.PI / 2, 'YXZ');
    }

    g.traverse(o => { if (o.userData?.ebene === 'bauten') o.visible = ebenen.bauten; if (o.userData?.ebene === 'prozess') o.visible = ebenen.prozess; });
    return g;
  }

  // ---------- Anzeigen ----------
  const LEER = () => ({ flaechen: [], wege: [], haeuser: [], koerper: [], mauern: [], baeume: [], pfeile: [] });

  function zeige(modell, opt = {}) {
    const uebergang = !!opt.uebergang;
    if (!uebergang) { animationen.leere(); gruppen.forEach(entsorge); gruppen.clear(); flaechenZaehler = 0; }
    // Teile nach Gruppe sortieren
    const neu = new Map(), leitbildJe = new Map();
    const id = t => t.gruppe ?? '_';
    for (const art of ['flaechen', 'wege', 'haeuser', 'koerper', 'mauern', 'baeume', 'pfeile']) {
      for (const t of modell[art] ?? []) {
        const gid = id(t);
        if (!neu.has(gid)) { neu.set(gid, LEER()); if (modell.baumGroesse) neu.get(gid).baumGroesse = modell.baumGroesse; }
        neu.get(gid)[art].push(t);
        if (t.leitbild) leitbildJe.set(gid, t.leitbild);
      }
    }
    const jetzt = performance.now();
    // verschwundene Gruppen sinken ein
    for (const [gid, g] of gruppen) {
      if (neu.has(gid)) continue;
      gruppen.delete(gid);
      if (uebergang) animationen.sinken(g, jetzt, 900, () => entsorge(g), g.scale.y);
      else entsorge(g);
    }
    // neue Gruppen wachsen
    for (const [gid, teile] of neu) {
      if (gruppen.has(gid)) continue;
      const g = baueGruppe(gid, teile, leitbildJe.get(gid) ?? null);
      gruppen.set(gid, g);
      szene.add(g);
      if (uebergang) { g.scale.y = 0.001; animationen.wachsen(g, jetzt + 450, 1100); }
    }
    hebeHervor(hervor);
    // Beschriftungen
    etiketten.forEach(e => e.el.remove());
    etiketten = (modell.etiketten ?? []).map(e => {
      const el = document.createElement('div');
      el.className = 'etikett3d' + (e.rot ? ' rot' : '');
      el.textContent = e.text;
      buehne.append(el);
      return { el, pos: new THREE.Vector3(e.x, e.y, e.z) };
    });
  }

  function hebeHervor(leitbilder) {
    hervor = leitbilder && leitbilder.length ? leitbilder : null;
    for (const g of gruppen.values()) {
      const an = hervor && hervor.includes(g.userData.leitbild);
      for (const m of g.userData.materialien) { m.emissive.set(an ? FARBE.hervor : '#000000'); m.emissiveIntensity = an ? 0.45 : 0; }
    }
  }

  function setzeEbene(name, an) {
    ebenen[name] = an;
    for (const g of gruppen.values()) g.traverse(o => { if (o.userData?.ebene === name) o.visible = an; });
  }

  // Etiketten projizieren und so verteilen, dass sie sich nicht überdecken (frühere haben Vorrang)
  function setzeEtiketten() {
    const r = buehne.getBoundingClientRect();
    const liste = etiketten.map(e => {
      const p = e.pos.clone().project(kamera);
      const sichtbar = etikettenAn && p.z < 1 && Math.abs(p.x) < 1.02 && Math.abs(p.y) < 1.02;
      if (sichtbar && !e.b) { e.el.style.display = 'block'; e.b = e.el.offsetWidth; e.h = e.el.offsetHeight; }
      return { x: ((p.x + 1) / 2) * r.width, y: ((1 - p.y) / 2) * r.height, b: e.b || 0, h: e.h || 0, sichtbar };
    });
    const lage = verteileEtiketten(liste, { breite: r.width, hoehe: r.height });
    etiketten.forEach((e, i) => {
      e.el.style.display = lage[i].sichtbar ? 'block' : 'none';
      if (lage[i].sichtbar) { e.el.style.left = `${liste[i].x}px`; e.el.style.top = `${liste[i].y + lage[i].dy}px`; }
    });
  }

  // ---------- Kamera ----------
  let abstand = 300, kippWert = 0, kameraFahrt = null;
  function passeAbstandAn() {
    const t = Math.tan((kamera.fov * Math.PI) / 360);
    abstand = Math.max(97 / t, 130 / (t * kamera.aspect)) * 1.04;
    steuerung.maxDistance = abstand * 1.6;
  }
  const polar = wert => (wert / 100) * (Math.PI * 0.40);
  function setzeKamera(ziel, entfernung, wert) {
    const w = polar(wert);
    steuerung.target.set(ziel.x, 0, ziel.z);
    kamera.position.set(ziel.x, entfernung * Math.cos(w), ziel.z + entfernung * Math.sin(w) + 0.01);
    kamera.lookAt(ziel.x, 0, ziel.z);
    steuerung.update();
  }
  function kippe(wert) {
    kippWert = wert;
    kameraFahrt = null;
    const ziel = steuerung.target.clone();
    const entfernung = kamera.position.distanceTo(steuerung.target) || abstand;
    setzeKamera({ x: ziel.x, z: ziel.z }, entfernung, wert);
  }
  function zuruecksetzen(wert = kippWert) { kippWert = wert; kameraFahrt = null; setzeKamera({ x: 0, z: 0 }, abstand, wert); }
  // fährt die Kamera zu {x, z} mit Zoomfaktor (1 = ganzes Modell) und Kippwert (0–100)
  function fliegeZu({ x, z, zoom = 1, kipp = kippWert }, dauer = 1400) {
    kippWert = kipp;
    const vonZiel = steuerung.target.clone(), vonPos = kamera.position.clone();
    const w = polar(kipp), e = abstand / zoom;
    const nachPos = new THREE.Vector3(x, e * Math.cos(w), z + e * Math.sin(w) + 0.01);
    kameraFahrt = { start: performance.now(), dauer, vonZiel, vonPos, nachZiel: new THREE.Vector3(x, 0, z), nachPos };
  }

  function groesse() {
    const { width, height } = buehne.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    kamera.aspect = width / height;
    kamera.updateProjectionMatrix();
    const alt = abstand;
    passeAbstandAn();
    if (Math.abs(alt - abstand) > 1) zuruecksetzen();
  }
  const beobachter = new ResizeObserver(groesse);
  beobachter.observe(buehne);
  groesse();
  zuruecksetzen(0);

  const glatt = t => t * t * (3 - 2 * t);
  renderer.setAnimationLoop(now => {
    animationen.schritt(now, (g, wert) => { g.scale.y = wert; });
    if (kameraFahrt) {
      const t = Math.min(1, (now - kameraFahrt.start) / kameraFahrt.dauer), s = glatt(t);
      steuerung.target.lerpVectors(kameraFahrt.vonZiel, kameraFahrt.nachZiel, s);
      kamera.position.lerpVectors(kameraFahrt.vonPos, kameraFahrt.nachPos, s);
      if (t >= 1) kameraFahrt = null;
    }
    steuerung.update();
    renderer.render(szene, kamera);
    setzeEtiketten();
  });

  return {
    zeige, kippe, fliegeZu, hebeHervor, setzeEbene,
    zuruecksetzen: () => zuruecksetzen(kippWert),
    etiketten(an) { etikettenAn = an; },
    zerstoere() {
      renderer.setAnimationLoop(null);
      beobachter.disconnect();
      animationen.leere();
      gruppen.forEach(entsorge); gruppen.clear();
      etiketten.forEach(e => e.el.remove());
      steuerung.dispose();
      geteilt.forEach(m => m.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    }
  };
}
