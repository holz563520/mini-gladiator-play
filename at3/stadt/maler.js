// WAS DIE DATEI TUT: Zeichner von „Stadt als ein Bild“ (Phase SD): AT3STADT.male(plan) malt eine Stadt als EIN Bild ohne jede Grafikdatei, je Bildpunkt eine Farbnummer
// der Palette AT3-64 und die Nummer des Gebäudes. Hier stehen nur Flächen mit Tiefe je Punkt (nichts sticht durch), Wand- und Dachmuster, Licht, Schatten und die Reihenfolge
// des Malens. Was gemalt wird, steht in boden.js, wege.js, umland.js, beiwerk.js, gewerbe.js, wohnen.js und stil/<baustil>.js. Ausgefranste Dächer (Regel 23).
(function (ST) {
'use strict';
const { STOCK, AKZENT, BAY, HT, NT, h2, n2 } = ST, F = ST.FARBE;
const WOHNFORM = { bude1: 1, kate: 1, stadthaus: 1, mietshaus: 1, domus: 1, villa: 1, palazzo: 1 };

/* ---------- Werkzeug: alles, was die anderen Dateien zum Malen brauchen (Z) ---------- */
// Z.RR = Farbreihe, mit der gerade gemalt wird, Z.NR = Nummer des Gebäudes. Beide vor jeder Fläche setzen
function werkzeug(P, SB) {
  const { W, Hb: H, N, C, R, S, TW, ox, oy, B, WEM, o, M } = P, A = TW / 2, BH = TW / 4, st = ST.STIL[o.stil] || ST.STIL.fieldstone, BI = ST.BIOM[o.boden] || ST.BIOM.grassland, NQ = P.N * P.N, RE = ST.rechner(), WH = W * H; if (RE) RE.vorrat(WH * 7 + NQ * (16 * 17 + 9 * 4 * 12 + 60) + W * 8 + 1e6); const pPx = RE ? RE.platz(WH) : 0, pId = RE ? RE.platz(WH * 2) : 0, pT = RE ? RE.platz(WH * 4) : 0, px = RE ? RE.u8(pPx, WH) : new Uint8Array(WH), id = RE ? RE.u16(pId, WH) : new Uint16Array(WH), leer = RE && (RE.u8(pPx, WH).fill(0), RE.u16(pId, WH).fill(0)), tief = (RE ? RE.f32(pT, WH) : new Float32Array(WH)).fill(-1e9), STK = Math.max(6, Math.round(STOCK * S));
  const Z = { RR: F.kalk, NR: 0 }, akz = AKZENT[M.akzent];
  // Farbmischung der Stadt: Hauptdach, zwei Nebenfarben, Hauptwand
  const dreh = (l, k) => l.map((_, i) => l[(i + k) % l.length]), DA = dreh(st.daecher, M.farbe), WA = dreh(st.waende, M.farbe + 2), dachF = n => { const r = HT[(n * 13) & 4095]; return DA[r < .58 ? 0 : r < .82 ? 1 : r < .94 ? 2 % DA.length : 3 % DA.length] }, wandF = n => { const r = HT[(n * 29 + 7) & 4095]; return WA[r < .5 ? 0 : r < .76 ? 1 : r < .92 ? 2 % WA.length : 3 % WA.length] };
  const eisig = BI.schnee === 1, X = (i, j) => (i - j) * A + ox, Y = (i, j, z) => (i + j) * BH - z - hebY + oy;
  let hebY = 0; const heb = (z, f) => { hebY += z; f(); hebY -= z }; // auf einen Sockel heben

  /* Fläche: Ecke p, Kanten U und V in Feldern (z in Bildpunkten), oben um a links und b rechts schmaler. m(u, v) = Helligkeit, −99 = Loch */
  function fl(pi, pj, pz, ui, uj, uz, vi, vj, vz, uL, vL, hell, m, a = 0, b = 0) {
    const x0 = X(pi, pj), y0 = Y(pi, pj, pz), ux = (ui - uj) * A, uy = (ui + uj) * BH - uz, vx = (vi - vj) * A, vy = (vi + vj) * BH - vz, det = ux * vy - uy * vx; if (Math.abs(det) < .2) return;
    const ax = x0 + vx + a * ux, ay = y0 + vy + a * uy, bx = x0 + vx + (1 - b) * ux, by = y0 + vy + (1 - b) * uy; let ya = Math.max(0, Math.floor(Math.min(y0, y0 + uy, ay, by) - .5)), yb = Math.min(H - 1, Math.ceil(Math.max(y0, y0 + uy, ay, by) - .5));
    const sx = vy / det, sy = -vx / det, tx = -uy / det, ty = ux / det, d0 = pi + pj, dU = ui + uj, dV = vi + vj, dx = sx * dU + tx * dV, R_ = Z.RR, n1 = R_.length - 1, e = .0005, usx = sx * uL, vsx = tx * vL, nr = Z.NR, wechsel = m.w;
    // SD9: Die vier Grenzen je Zeile sind linear in x, nur ihr Anfangswert wechselt. Die drei häufigsten Muster (eine Helligkeit, Hof, Dachreihen) rechnet die Schleife selbst, ohne Aufruf je Punkt
    const g1 = tx, g2 = -tx, g3 = sx - a * tx, g4 = -sx - b * tx, q1 = g1 > 1e-9 ? 1 : g1 < -1e-9 ? 2 : 0, q2 = g2 > 1e-9 ? 1 : g2 < -1e-9 ? 2 : 0, q3 = g3 > 1e-9 ? 1 : g3 < -1e-9 ? 2 : 0, q4 = g4 > 1e-9 ? 1 : g4 < -1e-9 ? 2 : 0, art = m.art | 0, fest = art === 1 ? m.l + hell : 0, hl = art === 2 ? m.l : 0, hu = art === 2 ? m.n : 0, D = art === 3 ? m.d : null;
    for (let y = ya; y <= yb; y++) { const Yy = y + .5 - y0, s0 = Yy * sy + (.5 - x0) * sx, t0 = Yy * ty + (.5 - x0) * tx; let lo = 0, hi = W - 1, c = t0 + e, k = 0;
      if (q1 === 1) { k = -c / g1; if (k > lo) lo = k } else if (q1 === 2) { k = -c / g1; if (k < hi) hi = k } else if (c < 0) continue;
      c = 1 + e - t0; if (q2 === 1) { k = -c / g2; if (k > lo) lo = k } else if (q2 === 2) { k = -c / g2; if (k < hi) hi = k } else if (c < 0) continue;
      c = s0 - a * t0 + e; if (q3 === 1) { k = -c / g3; if (k > lo) lo = k } else if (q3 === 2) { k = -c / g3; if (k < hi) hi = k } else if (c < 0) continue;
      c = 1 + e - s0 - b * t0; if (q4 === 1) { k = -c / g4; if (k > lo) lo = k } else if (q4 === 2) { k = -c / g4; if (k < hi) hi = k } else if (c < 0) continue;
      const xa = Math.ceil(lo), xb = Math.floor(hi); if (xa > xb) continue;
      k = y * W + xa; let s = s0 + xa * sx, t = t0 + xa * tx, u = s * uL, v = t * vL, d = d0 + s * dU + t * dV; const by4 = (y & 3) << 2;
      if (art === 1) { for (let x = xa; x <= xb; x++, k++, d += dx) { if (d < tief[k]) continue; tief[k] = d; id[k] = nr; const f = fest + BAY[by4 | x & 3] | 0; px[k] = R_[f < 0 ? 0 : f > n1 ? n1 : f] } continue }
      if (art === 2) { for (let x = xa; x <= xb; x++, k++, u += usx, v += vsx, d += dx) { if (d < tief[k]) continue; const l = hl + (NT[(v & 127) << 7 | u + hu & 127] - .5) * 1.3; tief[k] = d; id[k] = nr; const f = l + hell + BAY[by4 | x & 3] | 0; px[k] = R_[f < 0 ? 0 : f > n1 ? n1 : f] } continue }
      if (art === 3) { const { rz, rs, rh, n, vL: vl, stroh } = D; for (let x = xa; x <= xb; x++, k++, u += usx, v += vsx, d += dx) { if (d < tief[k]) continue; const q = u / rz | 0; if (v < HT[(q * 7 + n * 3) & 4095] * rs) continue; const r = v / rh | 0, z = HT[(q * 3 + r * 91 + n) & 4095], l = z > .985 && !stroh ? .8 : 2.75 + (z - .5) * (stroh ? 1.2 : .8) - (v - r * rh < 1 ? .5 : 0) - (!stroh && u - q * rz < 1 ? .25 : 0) + (v > vl - 1.8 ? 1 : 0) - (v < 3 * S ? .6 : 0); tief[k] = d; id[k] = nr; const f = l + hell + BAY[by4 | x & 3] | 0; px[k] = R_[f < 0 ? 0 : f > n1 ? n1 : f] } continue }
      for (let x = xa; x <= xb; x++, k++, u += usx, v += vsx, d += dx) { if (d < tief[k]) continue; const l = m(u, v); if (l === -99) continue; tief[k] = d; id[k] = nr; let f = l + hell + BAY[by4 | x & 3] | 0; const RQ = wechsel ? Z.RR : R_, n = wechsel ? RQ.length - 1 : n1; px[k] = RQ[f < 0 ? 0 : f > n ? n : f] } } if (wechsel) Z.RR = R_ }
  const HL = .35, HR = -1.15, seite = (x, y) => { const l = (-x + y) * .707; return l > 0 ? l * .45 : l * 1.2 }, GL = new Map(), glatt = l => { let m = GL.get(l); if (!m) { m = () => l; m.art = 1; m.l = l; GL.set(l, m) } return m };
  const G3 = glatt(3), G2 = glatt(2.4);
  // Kasten: linke und rechte Wand, Deckel
  function kasten(i0, j0, i1, j1, z0, z1, w, dk, rw, rd, wr) { const h = z1 - z0; Z.RR = rw; fl(i0, j1, z0, i1 - i0, 0, 0, 0, 0, h, (i1 - i0) * A, h, HL, w); Z.RR = rw; fl(i1, j1, z0, 0, j0 - j1, 0, 0, 0, h, (j1 - j0) * A, h, HR, wr || w); if (dk) { Z.RR = rd || rw; fl(i0, j1, z1, i1 - i0, 0, 0, 0, j0 - j1, 0, (i1 - i0) * A, (j1 - j0) * A, .2, dk) } }
  function rund(ci, cj, r, z0, z1, n, m, ramp, r2 = r, innen) { const w = Math.min(1, r2 / r), a = (1 - w) / 2; for (let k = 0; k < n; k++) { const p = k / n * 6.28318, p2 = (k + 1) / n * 6.28318, mi = (p + p2) / 2, cx = Math.cos(mi), cy = Math.sin(mi); if (!innen && r2 === r && cx + cy < -.05) continue; const x1 = ci + Math.cos(p) * r, y1 = cj + Math.sin(p) * r, x2 = ci + Math.cos(p2) * r, y2 = cj + Math.sin(p2) * r, c = Math.cos(3.14159 / n) * (r2 - r), l = r * 6.28318 / n * A; Z.RR = ramp; fl(x1, y1, z0, x2 - x1, y2 - y1, 0, cx * c, cy * c, z1 - z0, l, Math.abs(z1 - z0) + Math.abs(r2 - r) * A * .5, innen ? -seite(cx, cy) : seite(cx, cy), k & 1 && m.v ? m.v : m, a, a) } }
  function scheibe(ci, cj, r, z, m, ramp, r0 = 0) { const cx = X(ci, cj), cy = Y(ci, cj, z), a = r * TW * .7071, b = a / 2; Z.RR = ramp; for (let y = Math.max(0, Math.ceil(cy - b - .5)); y <= Math.min(H - 1, cy + b - .5); y++) { const e = (y + .5 - cy) / b, h = Math.sqrt(Math.max(0, 1 - e * e)) * a; for (let x = Math.max(0, Math.ceil(cx - h - .5)); x <= Math.min(W - 1, cx + h - .5); x++) { const X_ = (x + .5 - cx) / a; if (r0 && X_ * X_ + e * e < r0) continue; punkt(x, y, ci + cj + e * r * 1.414, m(x, y)) } } }
  const punkt = (x, y, d, l) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const k = y * W + x; if (d < tief[k]) return; tief[k] = d; id[k] = Z.NR; const n = Z.RR.length - 1; let f = l + BAY[(y & 3) << 2 | x & 3] | 0; px[k] = Z.RR[f < 0 ? 0 : f > n ? n : f] };
  const kegel = (ci, cj, r, z0, z1, n, m, ramp) => rund(ci, cj, r, z0, z1, n, m, ramp, .02);
  const kuppel = (ci, cj, r, z, h, ramp, l = 3) => { for (let k = 0; k < 4; k++) { const a = k * .3927, b = a + .3927; rund(ci, cj, r * Math.cos(a), z + h * Math.sin(a), z + h * Math.sin(b), 12, glatt(l + k * .16), ramp, Math.max(.02, r * Math.cos(b))) } };

  /* Muster für Wände und Dächer */
  const mauerw = (l, h = 4, b = 8) => { const m = (u, v) => { const y = v / h | 0; return l + (h2((u + (y & 1) * b / 2) / b | 0, y) - .5) * .8 - (v - y * h < 1 ? .5 : 0) }; return m };
  const zinne = (h, l) => (u, v) => v > h - 4 * S - 1 && (u / (4 * S + .5) & 1) ? -99 : v > h - 6 * S - 1 && v < h - 4 * S - 1 ? l + .9 : l + (h2((u + ((v / 4 | 0) & 1) * 4) / 8 | 0, v / 4 | 0) - .5) * .7 - (v % 4 < 1 ? .45 : 0);
  const fb = Math.max(6, 9.5 * S), fw = Math.max(2, 3.4 * S);
  function wand(n, stock, muster = st.muster, tuer = true) { const ks = n % 3, hS = STK, w0 = hS * .34, w1 = hS * .76, tw = Math.max(3, 4.4 * S), th = Math.min(hS - 2, 9.5 * S); const grund = muster === 'stamm' ? (u, v) => 2.7 - (v % 3 < 1 ? 1.1 : 0) : muster === 'bohlen' ? (u, v) => 2.8 - (u % 4 < 1 ? 1 : 0) : muster === 'feldstein' ? (u, v) => 2.6 + (h2((u + ((v / 3 | 0) & 1) * 3) / 5 | 0, v / 3 | 0) - .5) * 1.8 : muster === 'quader' ? mauerw(2.9, 5, 9) : muster === 'putz' || muster === 'arkade' ? (u, v) => v < 3 * S ? 2.3 : 3.3 : (u, v) => 3.15 + (n2(u + n, v) - .5) * .7;
    return (u, v) => { const y = v / hS | 0, s = v - y * hS, x = u / fb | 0, a = u - x * fb; if (tuer && y === 0 && x === ks && a > 1.5 && a < 1.5 + tw && v < th) return a < 2.5 || v > th - 1 ? 1.2 : .1; const h0 = h2(x * 7 + n, y); if (h0 < .72 && a > 2.2 * S + .6 && a < 2.2 * S + .6 + fw && s > w0 && s < w1) return muster === 'arkade' && s > w1 - 1 ? 1.4 : .2;
      if (muster === 'fachwerk') { if (s < 1.2 || a < 1.2 || h0 > .8 && Math.abs(s - a * hS / fb) < .8) return .4 } else if (muster === 'rahmen') { if (s < 1.2 || v < 2.5 * S) return 1 } else if (muster === 'band') { if (y > 0 && s < 2 * S) return 1.6 } else if (muster === 'lehm') { if (s > hS - 2.6 && s < hS - 1 && a % 5 < 1.6) return 1.2 }
      return grund(u, v) } }
  // Dachreihen: ausgefranste Traufe, mal fehlt ein Ziegel (Regel 23)
  const reihe = (n, vL, stroh) => { const rz = stroh ? 2 : Math.max(2.4, 3 * S), rh = stroh ? 5 * S : Math.max(3, 3.8 * S), rs = Math.max(1.2, 2.3 * S), m = (u, v) => { const x = u / rz | 0; if (v < HT[(x * 7 + n * 3) & 4095] * rs) return -99; const y = v / rh | 0, z = HT[(x * 3 + y * 91 + n) & 4095]; if (eisig && v > vL * (.18 + HT[(x + n) & 4095] * .1)) { Z.RR = F.schnee; return 3.7 } if (z > .985 && !stroh) return .8; return 2.75 + (z - .5) * (stroh ? 1.2 : .8) - (v - y * rh < 1 ? .5 : 0) - (!stroh && u - x * rz < 1 ? .25 : 0) + (v > vL - 1.8 ? 1 : 0) - (v < 3 * S ? .6 : 0) }; if (!eisig) { m.art = 3; m.d = { rz, rs, rh, n, vL, stroh: !!stroh } } return m };
  const STROH = { stroh: 1, strohgrau: 1, schilf: 1, soden: 1 };
  const rm = (n, vL, d) => { const m = reihe(n, vL, STROH[d]); m.w = eisig; return m };
  function dach(i0, j0, i1, j1, h, quer, steil, d, n, walm, o = .2, kappe = 1) { const w = quer ? i1 - i0 : j1 - j0, l = quer ? j1 - j0 : i1 - i0, hs = w / 2, sl = steil * A, z0 = h - sl * o, zh = hs * sl + sl * o, V = hs + o, L = l + 2 * o, ne = walm ? Math.min(.5, V / L) * kappe : 0, vL = V * Math.hypot(BH * 1, sl) * 1.1 * kappe, m = rm(n, vL, d), rd = F[d], T4 = kappe; Z.RR = rd;
    const a = quer ? j0 - o : i0 - o, S1 = (quer ? i1 : j1) + o, S0 = (quer ? i0 : j0) - o; const f = (c, dir, hell) => { Z.RR = rd; quer ? fl(c, a, z0, 0, L, 0, dir * V * T4, 0, zh * T4, L * A, vL, hell, m, ne, ne) : fl(a, c, z0, L, 0, 0, 0, dir * V * T4, zh * T4, L * A, vL, hell, m, ne, ne) };
    f(S1, -1, quer ? HR * .8 : HL + .15); f(S0, 1, quer ? HL + .3 : -.5); if (walm) { const wL = w + 2 * o, b = a + L, vk = Math.min(L / 2, V), e = kappe * Math.min(.5, V / wL), g = (c, dir, hell) => { Z.RR = rd; quer ? fl(S0, c, z0, wL, 0, 0, 0, dir * V * T4, zh * T4, wL * A, vL, hell, m, e, e) : fl(c, S0, z0, 0, wL, 0, dir * V * T4, 0, zh * T4, wL * A, vL, hell, m, e, e) }; if (vk >= V - .01) { g(b, -1, quer ? HL + .1 : HR * .8); g(a, 1, quer ? -.5 : HL + .3) } } return z0 + zh * kappe }
  const giebel = (i0, j0, i1, j1, h, quer, steil, rw, m) => { const hs = (quer ? i1 - i0 : j1 - j0) / 2, rh = hs * steil * A; Z.RR = rw; quer ? fl(i0, j1, h, i1 - i0, 0, 0, 0, 0, rh, hs * 2 * A, rh, HL, m, .5, .5) : fl(i1, j1, h, 0, j0 - j1, 0, 0, 0, rh, hs * 2 * A, rh, HR, m, .5, .5); return rh };
  const flachdach = (n, u1, v1) => (u, v) => u < 1.6 || v < 1.6 || u > u1 - 1.6 || v > v1 - 1.6 ? 4 : u < 4 * S || v > v1 - 3 * S ? 2 : 2.8 + (h2(u / 4 | 0, (v / 4 | 0) + n) - .5) * .4;
  return Object.assign(Z, { RE, SB, pPx, pId, pT, P, W, H, N, C, R, S, TW, ox, oy, B, WEM, o, M, A, BH, st, BI, px, id, tief, STK, akz, DA, dachF, wandF, eisig, X, Y, heb,
    fl, HL, HR, seite, glatt, G2, G3, kasten, rund, scheibe, punkt, kegel, kuppel, mauerw, zinne, fb, wand, STROH, rm, dach, giebel, flachdach }) }

/* ---------- Licht und Schatten: eine Sonne von links ---------- */
function schatten(Z, mauer) { const { P, B, N, TW } = Z, FE = TW >= 26 ? 4 : 3, NF = N * FE, hell = new Float32Array(NF * NF), hoch = new Float32Array(NF * NF);
  const hs = (i0, j0, i1, j1, h) => { for (let y = Math.max(0, Math.round(j0 * FE)); y < Math.min(NF, j1 * FE); y++) for (let x = Math.max(0, Math.round(i0 * FE)); x < Math.min(NF, i1 * FE); x++) { const k = y * NF + x; if (h > hoch[k]) hoch[k] = h } };
  for (const b of B) if (b.lage !== 'umland') hs(b.i, b.j, b.i + b.w, b.j + b.h, b.id === 'market' || b.id === 'forum' || b.id === 'cemetery' ? 0 : b.hoch); for (const m of P.baeume) hs(m.i - .3, m.j - .3, m.i + .35, m.j + .35, 15 * m.s);
  for (const s of mauer.stuecke) { const l = Math.hypot(s[2] - s[0], s[3] - s[1]) * 3; for (let t = 0; t <= l; t++) { const x = s[0] + (s[2] - s[0]) * t / l, y = s[1] + (s[3] - s[1]) * t / l; hs(x - .3, y - .3, x + .3, y + .3, mauer.MH) } }
  const fall = 22.4 / FE; { let vor = new Float32Array(NF), sch; for (let y = NF - 2; y >= 0; y--) { sch = hell.subarray(y * NF, y * NF + NF); for (let x = 1; x < NF; x++) { const v = Math.max(vor[x - 1], hoch[(y + 1) * NF + x - 1]) - fall; sch[x] = v > 0 ? v : 0 } vor = sch } }
  return { FE, NF, hoch, hell } }

/* ---------- Farben je Haus: nie zwei gleiche nebeneinander ---------- */
function farben({ B, N, WEM, o, dachF, wandF }) {
  const nach = new Map(); for (const b of B) { let n = b.nr * 7 + (o.seed & 1023), v = 0; const nb = new Set(); for (let x = b.i - 1; x <= b.i + b.w; x++) for (const y of [b.j - 1, b.j + b.h]) { const k = WEM[y * N + x]; if (k && k <= B.length) nb.add(k) } for (let y = b.j; y < b.j + b.h; y++) for (const x of [b.i - 1, b.i + b.w]) { const k = WEM[y * N + x]; if (k && k <= B.length) nb.add(k) } for (; v < 9; v++) { b.da = dachF(n + v * 57); b.wa = wandF(n + v * 131); const s = b.da + b.wa + b.stock + b.w + b.h; let gleich = false; for (const k of nb) if (nach.get(k) === s) gleich = true; if (!gleich) { nach.set(b.nr, s); break } } if (v === 9) { b.plus += 3; nach.set(b.nr, b.da + b.wa + b.stock + b.w + b.h + '+') } } }

/* ---------- Ein Gebäude: Maße rechnen, dann an die zuständige Datei geben ---------- */
function gebaeude(Z, b) { Z.NR = b.nr; const a = ST.artVon(b.id), n = b.nr * 7 + (Z.o.seed & 1023), e = .05, i0 = b.i + e, j0 = b.j + e, i1 = b.i + b.w - e, j1 = b.j + b.h - e, w = b.w, h = b.h, ci = b.i + w / 2, cj = b.j + h / 2, quer = w === h ? HT[n & 4095] < .5 : h > w, r = k => HT[(n * 17 + k * 101) & 4095], wa = b.wa, da = b.da, haupt = (x0, y0, x1, y1, s, k = 0) => Z.haus(x0, y0, x1, y1, s === undefined ? b.stock : s, b.plus, n + k, x1 - x0 === y1 - y0 ? quer : y1 - y0 > x1 - x0, wa, da), bod = (l, ra) => Z.hof(b, l, ra);
  if (b.lage === 'umland') return Z.umland(b, a.b, n, r);
  const K = { n, r, i0, j0, i1, j1, w, h, ci, cj, quer, wa, da, haupt, bod };
  if (WOHNFORM[a.b]) Z.wohnen(b, a.b, K); else Z.gewerbe(b, a, K);
  if (b.mast) { Z.NR = b.nr; Z.fahne(ci, cj, b.hoch * Z.S * .6, 40, Z.akz) } }

// Wer ganz hinter Mauer oder Turm steht, bekommt einen Wimpel, damit ihn jeder findet
function wimpel(Z) { const { B, W, H, S, X, Y, id, fahne, akz } = Z;
  const n = new Int32Array(B.length + 9); for (let y = 0; y < H; y += 2) for (let k = y * W, e = k + W; k < e; k += 2) n[id[k]] += 4; for (const b of B) for (let h = 10; n[b.nr] < 24 && h < 90; h += 9) { Z.NR = b.nr; fahne(b.i + b.w * .5, b.j + b.h * .5, 6 * S, h, akz); n[b.nr] = 0; const x = Math.round(X(b.i + b.w * .5, b.j + b.h * .5)), y = Math.round(Y(b.i + b.w * .5, b.j + b.h * .5, 0)); for (let v = Math.max(0, y - 110); v < Math.min(H, y + 30); v++) for (let u = Math.max(0, x - 40); u < Math.min(W, x + 40); u++) if (id[v * W + u] === b.nr) n[b.nr]++ } }

/* ---------- Eine ganze Stadt: Plan → { px Farbnummern, id Gebäudenummern, W, H } ---------- */
// SD9: rand = Randmaske (speicher.js): Boden und Bäume entstehen nur, wo man sie sieht, dort Punkt für Punkt wie ohne. roh = das Ergebnis bleibt im Speicher des Rechners (RE, pPx, pId),
// px und id sind dann nur gültig, bis dieser weiterrechnet
ST.male = (P, rand, roh) => { const Z = werkzeug(P, ST.malbloecke(P, rand));
  Object.assign(Z, ST.beiwerk(Z)); Object.assign(Z, Z.st.bauen(Z)); Object.assign(Z, ST.umland(Z)); Object.assign(Z, ST.gewerbe(Z)); if (!Z.wohnen) Z.wohnen = ST.wohnen(Z);
  farben(Z); const mauer = ST.mauerlauf(Z);
  ST.boden(Z, schatten(Z, mauer));
  Z.fels(); ST.mauer(Z, mauer);
  for (const m of P.monumente) { Z.NR = 0; Z.denkmal(m.i, m.j, m.w, m.art) }
  for (const b of Z.B) gebaeude(Z, b);
  Z.schlafplaetze(); Z.NR = 0; for (const m of P.baeume) Z.gruen(m.i, m.j, m.s, m.n, m.k);
  Z.schiffe(); wimpel(Z); Z.wolken();
  const b = { px: Z.px, id: Z.id, W: Z.W, H: Z.H, RE: Z.RE, pPx: Z.pPx, pId: Z.pId }; if (Z.RE && !roh) { b.px = b.px.slice(); b.id = b.id.slice(); b.RE.fertig(); b.RE = null } return b };
})((typeof self !== 'undefined' ? self : globalThis).AT3STADT);
