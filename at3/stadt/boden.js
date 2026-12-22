// WAS DIE DATEI TUT: Boden von „Stadt als ein Bild“ (Phase SD): Muster, Straßenbelag und Wegränder (WEGSTÜCK, gehört SD2), Höfe, Äcker, Wiesen, Wasser, Pfützen und Schnee
// (FLÄCHENSTÜCK, gehört SD8). Rechnet zuerst wenige Proben je Feld, danach je Bildpunkt nur Tafeln nachschlagen. Wo ein Weg liegt, bestimmt wege.js.
(function (ST) {
'use strict';
const { T, WEG, HT, BAY, h2, n2 } = ST, F = ST.FARBE;
// Bodenmuster 64 × 64
const MUSTER = (() => { const m = f => { const a = new Float32Array(4096); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) a[y << 6 | x] = f(x, y); return a }, iso = (x, y) => [((x + 2 * y) & 63), ((2 * y - x) & 63)]; return {
  leer: m(() => 0), gras: m((x, y) => HT[(x >> 1) + (y * 37)] > .95 ? .9 : 0), wild: m((x, y) => HT[(x >> 1) + (y * 37)] > .9 ? 1.1 : HT[(x >> 1) + y * 41 + 9] < .07 ? -1 : 0), pflaster: m((x, y) => { const [a, b] = iso(x, y); return (h2(a >> 3, b >> 3) - .5) * .8 - (a % 8 < 1 || b % 8 < 1 ? .35 : 0) }), platz: m((x, y) => { const [a, b] = iso(x, y); return (((a >> 4) + (b >> 4)) & 1) * .4 - (a % 16 < 2 || b % 16 < 2 ? .5 : 0) }), erde: m((x, y) => HT[(x >> 1) + y * 53] > .94 ? .8 : 0), holz: m((x, y) => { const [a] = iso(x, y); return (a % 6 < 1.5 ? -1.1 : 0) + (h2(a / 6 | 0, 3) - .5) * .9 }), sand: m((x, y) => Math.sin((x + 3 * y + 6 * Math.sin(y / 64 * 6.283)) / 64 * 6.283 * 3) * .22),
  welle: m((x, y) => HT[((x + (y >> 1) * 7) / 8 | 0) + (y >> 1) * 29] > .92 ? 1.2 : 0), furcheI: m((x, y) => iso(x, y)[0] % 8 < 3 ? -1 : 0), furcheJ: m((x, y) => iso(x, y)[1] % 8 < 3 ? -1 : 0), beetI: m((x, y) => { const [a, b] = iso(x, y); return a % 8 < 4 ? -1.6 : HT[(b >> 2) + (a >> 3) * 17] > .55 ? 1.4 : 0 }), blume: m((x, y) => iso(x, y)[1] % 8 < 4 ? -1.5 : HT[(x >> 1) + (y >> 1) * 67] > .6 ? 1.3 : .2), geroell: m((x, y) => HT[(x >> 2) + (y >> 1) * 23] > .84 ? 1.3 : HT[(x >> 2) + ((y + 1) >> 1) * 23] > .84 ? -1 : 0), schnee: m((x, y) => HT[(x >> 1) + y * 37] > .97 ? -.8 : 0) } })();
ST.MUSTER = MUSTER;
// Bodenarten (Nummer g): 0 Umland · 1 Hof · 2 Gasse · 3 Hauptstraße · 4 Platz und Kai · 5 Wasser · 6 Ufersand · 7 Erde · 8 Fels · 9 Korn · 10 Beete · 11 Wiese · 12 Lavendel · 13 Flachs
// 14 Färberpflanzen und Blumen · 15 Hanf · 16 Holz · 17 Schnee · 18 Safran
// Felder: Bodenart je Beigabe aus gewerbe.js
const FELD = { korn: 9, hanf: 15, flachs: 13, beete: 10, lavendel: 12, safran: 18, faerber: 14, blumen: 14, wein: 10, oliven: 7, obst: 11, pfeffer: 10, schilf: 5, wiese: 11, weide: 11, grube: 7, stich: 7, forst: 0, fischer: 7, salz: 6 };

/* sch = Schattentafel aus maler.js: je Feld FE × FE Proben, hoch = Höhe darauf, hell = Schattenhöhe (wird hier zur Helligkeit) */
ST.boden = (Z, { FE, NF, hoch, hell }) => { const { P, W, H, N, A, BH, ox, oy, B, WEM, o, M, st, BI, eisig, px, id, tief } = Z, FE_ = P.F, art = new Uint8Array(NF * NF), off = o.seed & 127, Q = P.sicht;
  const gr = F[BI.grund], RAMP = [gr, F[BI.gras], F[st.pflaster], F[st.pflaster], F[st.pflaster], o.boden === 'mangrove' || o.boden === 'swamp' ? F.brack : eisig ? F.eis : F.wasser, F.sand, F.erde, F.stein, F.korn, F.acker, F.wiese, F.lila, F.blau, F.rot, F.gras, F.holz, F.schnee, F.bluete], MU = MUSTER, grundM = BI.duene ? MU.sand : eisig ? MU.schnee : o.boden === 'mountain' || o.boden === 'tundra' ? MU.geroell : o.boden === 'conifer' || o.boden === 'rainforest' || o.boden === 'broadleaf' ? MU.wild : MU.gras, PAT = [grundM, st.pflaster === 'pflaster' ? MU.gras : MU.erde, st.pflaster === 'holz' ? MU.holz : MU.pflaster, st.pflaster === 'holz' ? MU.holz : st.pflaster === 'erde' ? MU.erde : MU.pflaster, st.pflaster === 'holz' ? MU.holz : MU.platz, MU.welle, MU.leer, MU.erde, MU.geroell, MU.furcheI, MU.beetI, MU.gras, MU.blume, MU.blume, MU.blume, MU.beetI, MU.holz, MU.schnee, MU.beetI];
  let g = 0, l = 0; // Bodenart und Helligkeit der Probe, gesetzt von den beiden Stücken unten

  /* ===== WEGSTÜCK (SD2) ===== */
  // Wegränder weich statt als Treppe: Anteil Weg der vier nächsten Felder. c = Feldart mit unruhigem Rand, c1 = echte Feldart
  const wegrand = (i, j, a, b, c, c1) => {
    if (c1 === T.BAU || c1 === T.ACKER || c1 === T.WASSER || c1 === T.BRUECKE || c1 === T.PLATZ || c1 === T.KAI) return c;
    const p = i - .5, q = j - .5, p0 = p | 0, q0 = q | 0, fp = p - p0, fq = q - q0, k0 = q0 * N + p0; if (FE_[k0] !== c1 || FE_[k0 + 1] !== c1 || FE_[k0 + N] !== c1 || FE_[k0 + N + 1] !== c1) { let s = 0, wt = 0, lt = -1, bw = 0, bl = 0; for (let m = 0; m < 4; m++) { const an = (m & 1 ? fp : 1 - fp) * (m & 2 ? fq : 1 - fq), t = FE_[k0 + (m & 1) + (m & 2 ? N : 0)]; if (WEG[t] || t === T.BAU) { s += an; if (t !== T.BAU && an > bw) { bw = an; wt = t } } else if (an > bl && t !== T.ACKER && t !== T.WASSER) { bl = an; lt = t } }
      if (s + (n2(a * 2, b * 2) - .5) * .22 > .5) { if (wt) c = wt } else if (lt >= 0) c = lt; return c }
    return c1 };
  // Belag. Gibt false zurück, wenn c kein Weg ist
  const wegbelag = (c, nb) => {
    if (c === T.HAUPT) { g = 3; l = 3.5 + (nb - .5) * .7 }
    else if (c === T.GASSE) { g = 2; l = 2.9 + (nb - .5) * .7 }
    else if (c === T.PLATZ || c === T.KAI) { g = 4; l = 4 }
    else if (c === T.BRUECKE) { g = 16; l = 3 }
    else if (c === T.FELDWEG) { g = 7; l = 2.9 + (nb - .5) }
    else return false;
    return true };

  /* ===== FLÄCHENSTÜCK (SD8) ===== */
  const nx2 = (a, b, p, q) => (n2((a >> 1) + p, (b >> 1) + q) + n2((a + 1 >> 1) + p, (b >> 1) + q) + n2((a >> 1) + p, (b + 1 >> 1) + q) + n2((a + 1 >> 1) + p, (b + 1 >> 1) + q)) / 4 + (n2(a * 3, b * 3) - .5) * .13;
  const flaeche = (i, j, a, b, c, c0, nb) => {
    if (c === T.HOF || c === T.WALL) { g = 1; l = 2.2 + (nb - .5) * 1.6; if (n2(a + 20, b + 44) > .62) { g = 7; l = 2.7 } }
    else if (c === T.BAU) { g = 7; l = 2.4 }
    else if (c === T.FELS) { g = 8; l = 3 }
    else if (c === T.ACKER) { const b1 = B[WEM[c0] - 1], t = ST.artVon(b1.id).b; g = FELD[t] || 0; l = t === 'korn' ? 3.4 : t === 'schilf' ? 3 : t === 'wiese' || t === 'weide' ? 2.7 : 2.8; if (t === 'safran') l = 3.6; if (g === 10) l = 2.6; if (i - b1.i < .12 || j - b1.j < .12 || b1.i + b1.w - i < .12 || b1.j + b1.h - j < .12) { g = 7; l = 1.9 } }
    else { l = 2.5 + (n2(a, b + off) - .5) * 1.7 + (n2(a * 3, b * 3) - .5) * .7; if (BI.pfuetze && nx2(a, b, 11, off) < BI.pfuetze - .02) { g = 5; l = 2.7 + (nx2(a, b, 11, off) > BI.pfuetze - .07 ? .9 : 0) } else if (BI.schnee && !eisig && nx2(a, b, 70, off) > 1 - BI.schnee) { g = 17; l = 3.6 } else if (BI.duene && P.nassFern && P.nassFern[c0] < 5) { g = 15; l = 2.4 + (nb - .5) } } };

  /* ===== Alle Proben, dann alle Bildpunkte ===== */
  for (let b = 0; b < NF; b++) for (let j = (b + .5) / FE, a = Math.max(0, Math.floor(Math.max(Q.u0 - 1 + j, Q.v0 - 5 - j) * FE)), ae = Math.min(NF, Math.ceil(Math.min(Q.u1 + 1 + j, Q.v1 + 3 - j) * FE)); a < ae; a++) { const i = (a + .5) / FE; const k = b * NF + a, sch = hell[k], x = Math.max(0, Math.min(N - 1, i + (n2(a + off, b) - .5) * .62 | 0)), y = Math.max(0, Math.min(N - 1, j + (n2(a + 60, b + off) - .5) * .62 | 0)), c0 = (j | 0) * N + (i | 0); let c = FE_[y * N + x]; const c1 = FE_[c0];
      if (c1 === T.BAU || c1 === T.ACKER || c === T.BAU || c === T.ACKER) c = c1;
      c = wegrand(i, j, a, b, c, c1); g = 0; l = 2.5; const nb = n2((a >> 1) + off, b >> 1);
      // Ufer genau nach der Wasserlinie des Plans
      if (P.nassFern && P.nassFern[c0] < 2 || c === T.WASSER) { const w = P.nass(i, j); if (w < 0 && c !== T.BRUECKE && c1 !== T.BAU && c1 !== T.ACKER && c1 !== T.KAI) c = T.WASSER; else if (c === T.WASSER) c = c1 === T.WASSER ? T.LAND : c1; if (c === T.WASSER) { g = 5; l = w > -.5 ? 3.9 : w > -1.1 ? 3 : 2.3; } else if (w < .55 && c === T.LAND) g = 6 }
      if (c === T.WASSER) { if (g !== 5) { g = 5; l = 2.4 } } else if (g === 6) l = 3.3; else if (!wegbelag(c, nb)) flaeche(i, j, a, b, c, c0, nb);
      // Schatten: voll, sonst schmaler Saum am Fuß
      if (sch > 1.5) l -= g === 5 ? .7 : 1.25; else if (hoch[k - NF] > 5 || hoch[k - 1] > 5) l -= .45; art[k] = g; hell[k] = Math.round(l * 5) / 5 }
  inBildpunkte({ W, H, A, BH, ox, oy, FE, NF, N, px, tief, id, art, hell, RAMP, PAT, WEM, gr, nass: M.wasser || M.auchFluss ? P.nass : null }) };

// Boden in Bildpunkte: je Punkt nur Tafeln nachschlagen
function inBildpunkte(b) { const { W, H, A, BH, ox, oy, FE, NF, N, px, tief, id, art, hell, PAT, WEM, gr, nass } = b, inv = 1 / A, ib = 1 / BH, FH = FE / 2, RF = new Uint8Array(32 * 8), RN = new Uint8Array(32), PF = new Float32Array(32 * 4096), bay = BAY; b.RAMP.forEach((r, g) => { RN[g] = r.length - 1; r.forEach((f, i) => RF[g << 3 | i] = f); PF.set(PAT[g], g << 12) });
  for (let y = 0; y < H; y++) { const v = (y + .5 - oy) * ib, by4 = (y & 3) << 2, my = (y & 63) << 6; let k = y * W, u = (.5 - ox) * inv;
    for (let x = 0; x < W; x++, k++, u += inv) { const i = (v + u) * .5, j = (v - u) * .5; if (i < 0 || j < 0 || i >= N || j >= N) { const w = nass && nass(i, j) < 0; px[k] = w ? RF[5 << 3 | (2.3 + PF[5 << 12 | my | x & 63] + bay[by4 | x & 3] | 0)] : gr[2.3 + bay[by4 | x & 3] | 0]; continue }
      const q = (j * FE | 0) * NF + (i * FE | 0), g = art[q], n = RN[g]; let f = hell[q] + PF[g << 12 | my | x & 63] + bay[by4 | x & 3] | 0; if (f < 0) f = 0; else if (f > n) f = n; px[k] = RF[g << 3 | f]; tief[k] = i + j - .03; id[k] = WEM[(j | 0) * N + (i | 0)] } } }
})((typeof self !== 'undefined' ? self : globalThis).AT3STADT);
