// WAS DIE DATEI TUT: Kamera und Umrechnung der Globuskarte (Phase GK, GK1): wo ist was im Bild, welche Stufe ist zu sehen, wie weit ist die Kugel aufgeklappt, wie weit ist die Karte in die Schräge gedreht.
// Schnittstelle: auf(x, y) → {x, y, sichtbar} · zu(px, py) → {x, y} | null · stufe() → 0 Globus … 9 = 1/16 · z() → CSS-Punkte je Erdzelle. x, y außen in Feldern der Welt.
// Innen (für die anderen Teile): aufZ und zuZ rechnen in Erdzellen, k.lage.k = { x, y, z } ist die Kamera; sie steht in der Mitte der FREIEN Fläche (Bild ohne Leiste, k.leiste.rand()).
//   ansicht() → alles, was der Vertex-Shader in kugel.js braucht; auf, zu und Shader rechnen aus denselben Zahlen, darum passt der Finger genau auf das Bild.
//   kameraFuer(w, px, py, z, mitte) → Kamera, bei der die Weltstelle w genau unter dem Bildpunkt liegt (Grundlage für Ziehen, Zoom um den Finger, Zurück) · null, wenn es keine gibt.
// Formel: Kugel (Norden oben) und Ebene werden mit morph überblendet, danach dreht und staucht eine 2 × 2-Matrix in die Raute von 1/8: Bild = ((x − y) · z, (x + y) · z / 2) ab 1/128.
// Reine Rechnung, Hauptkern. Besitzer: GK1, später GK51.
GK.teil('lage', K => {
  const { GW, um, kl, ZF, PIX } = GK, RAD = GW / (2 * Math.PI), k = { x: 292, y: 122, z: 3 }, POL = 12;
  // Raststufen in CSS-Punkten je Erdzelle (8, 16, 32, 64 …). Zwischen zwei Stufen wechselt die Kachel bei 70 % der feineren.
  const rast = K.mp.slice(0, GK.stMax + 1).map(m => m * PIX), grenze = rast.map(z => z * .703), Z512 = K.mp[3] * PIX;
  // Freie Fläche: c = Bildmitte, um die sich alles dreht; ziel = wohin sie nach einer Änderung der Leiste wandert
  const c = { x: 0, y: 0 }, ziel = { x: 0, y: 0 }; let da = false;
  // NK2b: Raststufen der Nähe (1/8 bis 4×), nur solange k.nah malt; über Städten endet der Zoom früher (K.nahGrenze vom Anschluss, Stufe wie weltkarte.js: 0 = keine Grenze, 1 = ½)
  const NAHR = [4096, 8192, 16384, 32768, 65536, 131072], rastN = rast.concat(NAHR), nahAn = () => !!K.nah?.da?.();
  const zGlobus = () => Math.min(2 * ziel.x, 2 * ziel.y * .86) / 2 / RAD * .86;
  const hd = () => Math.hypot(Math.max(ziel.x, K.B - ziel.x), Math.max(ziel.y, K.H - ziel.y));                      // weiteste Ecke des Bilds
  const zM0 = () => hd() / RAD * 1.12, zMbei = y => Math.max(zM0(), hd() * 1.1 / Math.max(POL, 150 - Math.abs(y - 150)));   // aufgeklappt wird erst, wenn kein Pol mehr im Bild ist
  const morphBei = (y, z) => { const a = zMbei(y); return GK.weich(0, 1, (z - a) / (a * .4)) };
  const schraeg = z => GK.weich(0, 1, Math.log2(z / Z512) / 2);                                                       // 0 bis 1/512, 1 ab 1/128
  const matrix = z => { const t = schraeg(z); if (!t) return [1, 0, 0, 1, 0]; const w = t * Math.PI / 4, s = 2 ** (t / 2), q = 1 - t / 2; return [s * Math.cos(w), -s * Math.sin(w), s * q * Math.sin(w), s * q * Math.cos(w), t] };
  // Wie nah darf die Kamera an den Pol: auf der Kugel 12 Zellen (der Pol ist dann gut zu sehen), in der Ebene bis die letzte Zeile am Bildrand steht
  const rand = z => { const p = hd() * 1.54 / POL; if (z <= p) return POL; const [a, b, C, d] = matrix(z), D = a * d - b * C, X = Math.max(ziel.x, K.B - ziel.x), Y = Math.max(ziel.y, K.H - ziel.y); return Math.min(POL, Math.max(POL * (p / z) ** 2, (Math.abs(C) * X + Math.abs(a) * Y) / D / z)) };
  const halt = () => { const r = rand(k.z); k.x = um(k.x); k.y = kl(k.y, r, 300 - r); return k };

  // Eine Ansicht: alle Zahlen einer Kamera. rund: ganze Kartenpunkte, wenn die Karte flach auf einer Raststufe steht (gleichmäßige Pixel, auch für die Schrift)
  const baue = (x, y, z, m0, rund) => { const m = morphBei(y, z), [a, b, C, d, t] = matrix(z), D = a * d - b * C, b0 = (150 - y) / RAD; let vx = 0, vy = 0;
    if (rund && m === 1 && (nahAn() ? rastN : rast).some(r => Math.abs(z / r - 1) < 1e-6)) { const sx = K.cv.width / K.B, sy = K.cv.height / K.H, X = (m0.x - (a * x + b * y) * z) * sx, Y = (m0.y - (C * x + d * y) * z) * sy; vx = (Math.round(X) - X) / sx; vy = (Math.round(Y) - Y) / sy }
    return { x, y, z, m, t, R: z * RAD, b0, sb: Math.sin(b0), cb: Math.cos(b0), a, b, c: C, d, ia: d / D, ib: -b / D, ic: -C / D, id: a / D, ox: m0.x + vx, oy: m0.y + vy } };
  let gedreht = -1e9;      // Größe gerade geändert: Die Leiste misst sich erst danach, ihr neuer Rand darf die Karte nicht verschieben (sonst wandert sie bei jedem Drehen des Handys ein Stück, GK51)
  let merk = null; const ansicht = () => { const q = merk; if (q && q.x === k.x && q.y === k.y && q.z === k.z && q.cx === c.x && q.cy === c.y && q.B === K.B && q.H === K.H && q.zx === ziel.x && q.zy === ziel.y) return q; merk = baue(k.x, k.y, k.z, c, true); merk.cx = c.x; merk.cy = c.y; merk.zx = ziel.x; merk.zy = ziel.y; merk.B = K.B; merk.H = K.H; return merk };
  // Welt → Bild in der Ansicht A. Ergebnis in P: P[0], P[1] Bildpunkt, P[2] = Blick auf die Kugel (> 0 vorn, in der Ebene immer 1)
  const P = [0, 0, 0], bilde = (A, x, y) => bildeD(A, um(x - A.x + 300) - 300, y), bildeD = (A, dx, y) => { const dy = y - A.y; let ex = dx * A.z, ey = dy * A.z, nz = 1;
    if (A.m < 1) { const l = dx / RAD, b = (150 - y) / RAD, cb = Math.cos(b), sb = Math.sin(b), q = cb * Math.cos(l), u = 1 - A.m; nz = sb * A.sb + q * A.cb; ex = cb * Math.sin(l) * A.R * u + ex * A.m; ey = -(sb * A.cb - q * A.sb) * A.R * u + ey * A.m }
    P[0] = A.ox + A.a * ex + A.b * ey; P[1] = A.oy + A.c * ex + A.d * ey; P[2] = nz; return P };
  const aufZ = (x, y) => { const p = bilde(ansicht(), x, y); return p[2] < .12 ? null : [p[0], p[1]] };              // für Schrift: der äußerste Rand der Kugel zählt nicht
  const kugel = (A, nx, ny) => { const r = nx * nx + ny * ny; if (r > 1) return null; const nz = Math.sqrt(1 - r), sb = kl(ny * A.cb + nz * A.sb, -1, 1); return [Math.atan2(nx, nz * A.cb - ny * A.sb) * RAD, 150 - Math.asin(sb) * RAD] };
  const zuZ = (px, py) => { const A = ansicht(), X = px - A.ox, Y = py - A.oy, ex = A.ia * X + A.ib * Y, ey = A.ic * X + A.id * Y; let dx = ex / A.z, y = A.y + ey / A.z;
    if (A.m < 1) { const n = kugel(A, ex / A.R, -ey / A.R); if (A.m === 0) { if (!n) return null; [dx, y] = n }                                        // null = neben der Kugel
      else { if (n) { dx += (n[0] - dx) * (1 - A.m); y += (n[1] - y) * (1 - A.m) } const u = 1 - A.m, m = A.m; let l = dx / RAD, b = (150 - y) / RAD, f = 1;                // dazwischen: Newton mit den genauen Ableitungen
        for (let i = 0; i < 14; i++) { const cb = Math.cos(b), sb = Math.sin(b), cl = Math.cos(l), sl = Math.sin(l), f1 = u * cb * sl + m * l - ex / A.R, f2 = u * (sb * A.cb - cb * cl * A.sb) + m * (b - A.b0) + ey / A.R; f = Math.abs(f1) + Math.abs(f2); if (f < 1e-9) break;
          const p = u * cb * cl + m, q = -u * sb * sl, r = u * cb * sl * A.sb, s = u * (cb * A.cb + sb * cl * A.sb) + m, D = p * s - q * r; if (Math.abs(D) < 1e-6) return null; l -= kl((f1 * s - f2 * q) / D, -.4, .4); b -= kl((f2 * p - f1 * r) / D, -.4, .4) }
        if (!(f * A.R < .5)) return null; dx = l * RAD; y = 150 - b * RAD } }
    return y < 0 || y > 300 || !(Math.abs(dx) <= 300) ? null : [um(A.x + dx), y] };

  const kameraFuer = (w, px, py, z, mitte = c) => { const [a, b, C, d] = matrix(z), D = a * d - b * C, X = px - mitte.x, Y = py - mitte.y, ex = (d * X - b * Y) / D, ey = (a * Y - C * X) / D, eben = [w[0] - ex / z, w[1] - ey / z], R = z * RAD, r = rand(z), gut = (x, y) => ({ x: um(x), y: kl(y, r, 300 - r), z });
    if (morphBei(eben[1], z) === 1) return gut(...eben);
    const nx = ex / R, ny = -ey / R, bw = (150 - w[1]) / RAD, cb = Math.cos(bw), sb = Math.sin(bw); let s = null;
    if (nx * nx + ny * ny < .94 && Math.abs(nx) < cb * .97) { const l = Math.asin(nx / cb), q = cb * Math.cos(l), ro = Math.hypot(sb, q); if (Math.abs(ny) < ro) s = [w[0] - l * RAD, 150 - (Math.acos(ny / ro) - Math.atan2(q, sb)) * RAD] }
    if (s && morphBei(s[1], z) === 0) return gut(...s);
    let x = s ? s[0] : eben[0], y = kl(s ? s[1] : eben[1], r, 300 - r);                                             // beim Aufklappen: Newton über die Kamera
    for (let i = 0; i < 12; i++) { const f = (X, Y) => { const p = bilde(baue(X, Y, z, mitte), ...w); return [p[0] - px, p[1] - py, p[2]] }, o = f(x, y); if (o[2] <= 0) return null; if (Math.abs(o[0]) + Math.abs(o[1]) < 1e-5) return gut(x, y); const h = .01, p = f(x + h, y), q = f(x, y + h), A = (p[0] - o[0]) / h, B = (q[0] - o[0]) / h, E = (p[1] - o[1]) / h, F = (q[1] - o[1]) / h, T = A * F - B * E; if (Math.abs(T) < 1e-3) return null; x -= kl((o[0] * F - o[1] * B) / T, -20, 20); y = kl(y - kl((o[1] * A - o[0] * E) / T, -20, 20), r, 300 - r) }
    const e = bilde(baue(x, y, z, mitte), ...w); return Math.hypot(e[0] - px, e[1] - py) < 1 || y <= r || y >= 300 - r ? gut(x, y) : null };

  // Leiste auf, zu, höher: Die freie Mitte wandert. Auf der Karte bleibt der Boden dabei stehen (nichts springt unter dem Finger weg), der Globus gleitet zur Seite.
  const raum = sofort => { const [r, u] = K.leiste?.rand?.() || [0, 0], x = Math.max(60, (K.B - r) / 2), y = Math.max(60, (K.H - u) / 2); if (da && x === ziel.x && y === ziel.y && !sofort) return; const passt = !da || Math.abs(k.z / zGlobus() - 1) < .01; ziel.x = x; ziel.y = y; if (passt && da) k.z = zGlobus(); if (!da || sofort) { c.x = x; c.y = y } da = true; K.neu = true };
  const st = () => { let s = 0; while (s < rast.length - 1 && k.z >= grenze[s + 1]) s++; return s }, zHalb = () => Math.sqrt(zGlobus() * rast[0]);
  return { k, RAD, rast, POL, zM0, zM: () => zMbei(k.y), morph: () => ansicht().m, schraeg: () => ansicht().t, zGlobus, zHalb, st, stBei: z => { let s = 0; while (s < rast.length - 1 && z >= grenze[s + 1]) s++; return s }, stufe: () => k.z < zHalb() * 1.05 && k.z < rast[0] * .95 ? 0 : st() + 1,
    aufZ, zuZ, ansicht, baue, bilde, bildeD, kameraFuer, rand, halt, raum, mitte: c, ziel, z: () => k.z,
    zVon: n => n <= 0 ? zGlobus() : nahAn() ? rastN[Math.min(rastN.length, n) - 1] : rast[Math.min(rast.length, n) - 1], zMax: (x = k.x, y = k.y) => nahAn() ? 32768 * (K.nahGrenze?.(x, y) ? .5 ** K.nahGrenze(x, y) : 4) : rast[rast.length - 1] * 1.21,
    stufen: () => nahAn() ? rastN : rast, nahAn,
    norm: () => k.z * 12.8 / rast[1],                        // Zoom im Maß der Skizze (Kontinent = 12,8): Schwellen für Namen und Schilder
    setze(x, y, n) { raum(true); k.x = x; k.y = y; k.z = this.zVon(n ?? 0); halt(); K.neu = true },
    groesse() { if (da) gedreht = performance.now(); raum(true); halt() },
    bild(t, dt) { raum(performance.now() - gedreht < 400); const x = ziel.x - c.x, y = ziel.y - c.y; if (!x && !y) return; K.neu = true;
      if (morphBei(k.y, k.z) === 1 && !K.bedienung?.ziel?.()) { const [a, b, C, d] = matrix(k.z), D = a * d - b * C; k.x += (d * x - b * y) / D / k.z; k.y += (a * y - C * x) / D / k.z; c.x = ziel.x; c.y = ziel.y; halt(); return }
      const f = K.still ? 1 : 1 - Math.exp(-dt / 90); c.x += x * f; c.y += y * f; if (Math.abs(x) + Math.abs(y) < 1) { c.x = ziel.x; c.y = ziel.y } },
    auf: (x, y) => { const p = bilde(ansicht(), x / ZF, y / ZF), v = p[2] >= 0; return { x: v ? p[0] : 0, y: v ? p[1] : 0, sichtbar: v && p[0] >= 0 && p[1] >= 0 && p[0] <= K.B && p[1] <= K.H } },
    zu: (px, py) => { const w = zuZ(px, py); return w && { x: w[0] * ZF, y: w[1] * ZF } } } });
