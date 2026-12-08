// Werkzeuge für die 3D-Modelle (ohne three.js, damit testbar).
// Koordinaten: x nach Osten, z nach Süden, Einheit ≈ 2 m; Ausschnitt etwa x ±120, z ±85.

export function zufallsquelle(saat = 7) {
  let s = saat;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function abstandZuLinie(x, z, p) {
  let best = Infinity;
  for (let i = 0; i < p.length - 1; i++) {
    const [ax, az] = p[i], [bx, bz] = p[i + 1];
    const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l));
    best = Math.min(best, Math.hypot(x - (ax + t * dx), z - (az + t * dz)));
  }
  return best;
}

export function imPolygon(punkte, x, z) {
  let drin = false;
  for (let i = 0, j = punkte.length - 1; i < punkte.length; j = i++) {
    const [xi, zi] = punkte[i], [xj, zj] = punkte[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) drin = !drin;
  }
  return drin;
}

// Grenze: {form:'ellipse',cx,cz,rx,rz} | {form:'rect',x0,z0,x1,z1} | {form:'kreis',cx,cz,r} | {form:'polygon',punkte}
export function innerhalb(g, x, z, rand = 0) {
  if (!g) return true;
  if (g.form === 'ellipse') return ((x - g.cx) ** 2) / ((g.rx - rand) ** 2) + ((z - g.cz) ** 2) / ((g.rz - rand) ** 2) < 1;
  if (g.form === 'kreis') return Math.hypot(x - g.cx, z - g.cz) < g.r - rand;
  if (g.form === 'rect') return x > g.x0 + rand && x < g.x1 - rand && z > g.z0 + rand && z < g.z1 - rand;
  if (g.form === 'polygon') return imPolygon(g.punkte, x, z) && (rand === 0 || g.punkte.every((p, i) => abstandZuLinie(x, z, [p, g.punkte[(i + 1) % g.punkte.length]]) > rand));
  return true;
}

// Umriss einer Grenze als geschlossener Linienzug (für Mauern)
export function umriss(g, n = 96) {
  if (g.form === 'polygon') return g.punkte;
  if (g.form === 'rect') return [[g.x0, g.z0], [g.x1, g.z0], [g.x1, g.z1], [g.x0, g.z1]];
  const rx = g.form === 'kreis' ? g.r : g.rx, rz = g.form === 'kreis' ? g.r : g.rz;
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI;
    return [g.cx + rx * Math.cos(a), g.cz + rz * Math.sin(a)];
  });
}

// Parzellen beidseits der Straßen: schmale, tiefe Häuser dicht an dicht.
// opt: {breit, tief:[min,max], hoch:[min,max,stufe], erlaubt(x,z), abstand, dach, wand, dachfarbe, innen, schritt}
export function haeuserEntlang(wege, alleWege, haeuser, zufall, opt) {
  const breit = opt.breit ?? 4.1;
  const schritt = opt.schritt ?? breit + 0.2;
  const neu = [];
  const belegt = (x, z) => haeuser.some(h => Math.hypot(h.x - x, h.z - z) < (opt.abstand ?? 3.6)) || neu.some(h => Math.hypot(h.x - x, h.z - z) < (opt.abstand ?? 3.6));
  for (const w of wege) {
    for (let i = 0; i < w.p.length - 1; i++) {
      const [ax, az] = w.p[i], [bx, bz] = w.p[i + 1];
      const l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l;
      for (let t = schritt / 2; t < l; t += schritt) {
        for (const seite of [-1, 1]) {
          const tief = opt.tief[0] + zufall() * (opt.tief[1] - opt.tief[0]);
          const off = w.b / 2 + tief / 2 + 0.4;
          const x = ax + ux * t - uz * off * seite, z = az + uz * t + ux * off * seite;
          if (!opt.erlaubt(x, z)) continue;
          // Abstand zu allen Straßen: das Haus darf keine Straße berühren
          if (!alleWege.every(v => abstandZuLinie(x, z, v.p) >= v.b / 2 + tief / 2)) continue;
          if (belegt(x, z)) continue;
          const [hmin, hmax, stufe] = opt.hoch;
          const hoch = hmin + Math.floor(zufall() * ((hmax - hmin) / stufe + 1)) * stufe;
          neu.push({ x, z, breit, tief, hoch, winkel: Math.atan2(uz, ux), dach: opt.dach ?? 'giebel', wand: opt.wand, dachfarbe: opt.dachfarbe, innen: opt.innen ?? false });
        }
      }
    }
  }
  haeuser.push(...neu);
  return neu;
}

export const rund = v => Math.round(v * 100) / 100;
