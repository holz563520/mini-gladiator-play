// WAS DIE DATEI TUT: Kamera und Umrechnung der Globuskarte (Phase GK): wo ist was im Bild, welche Stufe ist zu sehen, wann ist die Kugel zur Ebene aufgeklappt.
// Schnittstelle: auf(x, y) → {x, y, sichtbar} · zu(px, py) → {x, y} | null · stufe() → 0 Globus … 9 = 1/16 · z() → CSS-Punkte je Erdzelle. x, y außen in Feldern der Welt.
// Innen (für die anderen Teile): aufZ und zuZ rechnen in Erdzellen, k.lage.k = { x, y, z } ist die Kamera. Reine Rechnung, Hauptkern. Besitzer: GK1, später GK51.
GK.teil('lage', K => {
  const { GW, um, kl, ZF, PIX } = GK, RAD = GW / (2 * Math.PI), k = { x: 292, y: 122, z: 3 }, weich = t => GK.weich(0, 1, t);
  // Raststufen in CSS-Punkten je Erdzelle (8, 16, 32, 64 …). Zwischen zwei Stufen wechselt die Kachel bei 70 % der feineren.
  const rast = K.mp.slice(0, GK.stMax + 1).map(m => m * PIX), grenze = rast.map(z => z * .703);
  const zM0 = () => Math.hypot(K.B, K.H) / 2 / RAD * 1.12, zM = () => Math.max(zM0(), Math.min(22, Math.hypot(K.B, K.H) / 2 / Math.max(1, 150 - Math.abs(k.y - 150)) * 1.1));   // erst aufklappen, wenn kein Pol mehr im Bild ist
  const morph = () => weich((k.z - zM()) / (zM() * .4)), zGlobus = () => Math.min(K.B, K.H * .86) / 2 / RAD * .86;
  const st = () => { let s = 0; while (s < rast.length - 1 && k.z >= grenze[s + 1]) s++; return s }, stufe = () => k.z < zM0() * 1.1 ? 0 : st() + 1;
  const aufZ = (x, y) => { const m = morph(), R = k.z * RAD; let l = um(x - k.x + 300) - 300; l /= RAD; const b = -(y - 150) / RAD, b0 = -(k.y - 150) / RAD, qz = Math.cos(b) * Math.cos(l), nz = Math.sin(b) * Math.sin(b0) + qz * Math.cos(b0); if (m < 1 && nz < .12) return null;
    const nx = Math.cos(b) * Math.sin(l), ny = Math.sin(b) * Math.cos(b0) - qz * Math.sin(b0); return [K.B / 2 + (nx + (l - nx) * m) * R, K.H / 2 - (ny + (b - b0 - ny) * m) * R] };
  const zuZ = (px, py) => { let x = k.x + (px - K.B / 2) / k.z, y = k.y + (py - K.H / 2) / k.z; if (morph() >= 1) return y < 0 || y > 300 ? null : [um(x), y];       // Umkehrung von aufZ, null = neben der Kugel
    x = k.x; y = k.y; for (let i = 0; i < 40; i++) { const p = aufZ(x, y); if (!p) { x = k.x + (um(x - k.x + 300) - 300) * .8; y = k.y + (y - k.y) * .8; continue } const dx = px - p[0], dy = py - p[1]; if (dx * dx + dy * dy < 2) return [um(x), y]; x += dx / k.z * .9; y = kl(y + dy / k.z * .9, 1, 299) } return null };
  return { k, RAD, rast, zM0, zM, morph, zGlobus, st, stufe, aufZ, zuZ, z: () => k.z,
    zVon: n => n <= 0 ? zGlobus() : rast[Math.min(rast.length, n) - 1], zMax: () => rast[rast.length - 1] * 1.21,
    norm: () => k.z * 12.8 / rast[1],                        // Zoom im Maß der Skizze (Kontinent = 12,8): Schwellen für Namen und Schilder
    setze(x, y, n) { k.x = um(x); k.y = kl(y, 12, 288); k.z = this.zVon(n ?? 0); K.neu = true },
    auf: (x, y) => { const p = aufZ(x / ZF, y / ZF); return p ? { x: p[0], y: p[1], sichtbar: p[0] >= 0 && p[1] >= 0 && p[0] <= K.B && p[1] <= K.H } : { x: 0, y: 0, sichtbar: false } },
    zu: (px, py) => { const w = zuZ(px, py); return w && { x: w[0] * ZF, y: w[1] * ZF } } } });
