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
  // Hier nur, was UNTER einem Weg liegt: in der Stadt Hof, draußen Land. Die Wege selbst malt wegebild danach je Bildpunkt weich darüber
  const wegschatten = new Float32Array(NF * NF); for (let k = NF; k < NF * NF; k++) wegschatten[k] = hell[k] > 1.5 ? 1.25 : hoch[k - NF] > 5 || hoch[k - 1] > 5 ? .45 : 0;
  const wegrand = (i, j, a, b, c, c1) => { const k = (j | 0) * N + (i | 0); if (c1 === T.ACKER || c1 === T.WASSER) return c1; if (c1 === T.BRUECKE) return T.WASSER; if (c1 === T.BAU || WEG[c1]) return P.rho[k] < 1 ? T.HOF : T.LAND; return WEG[c] || c === T.BRUECKE ? c1 : c };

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
      // Ufer genau nach der Wasserlinie des Plans, der Rand selbst (Sand, Kaikante) kommt weich aus wegebild
      if (P.nassFern && P.nassFern[c0] < 2 || c === T.WASSER) { const w = P.nass(i, j); if (w < 0 && c !== T.BRUECKE && c1 !== T.BAU && c1 !== T.ACKER && c1 !== T.KAI) c = T.WASSER; else if (c === T.WASSER) c = c1 === T.WASSER ? T.LAND : c1; if (c === T.WASSER) { g = 5; l = w > -.5 ? 3.9 : w > -1.1 ? 3 : 2.3; } }
      if (c === T.WASSER) { if (g !== 5) { g = 5; l = 2.4 } } else { flaeche(i, j, a, b, c, c0, nb); if (g === 15 && c === T.LAND && P.nassFern && P.nass(i, j) + (nb - .5) * 1.6 > 3.1) { g = 0; l = 2.5 + (nb - .5) * 1.7 } } // Schilf der Oase endet weich statt in Feldtreppen
      // Schatten: voll, sonst schmaler Saum am Fuß
      if (sch > 1.5) l -= g === 5 ? .7 : 1.25; else if (hoch[k - NF] > 5 || hoch[k - 1] > 5) l -= .45; art[k] = g; hell[k] = Math.round(l * 5) / 5 }
  inBildpunkte({ W, H, A, BH, ox, oy, FE, NF, N, px, tief, id, art, hell, RAMP, PAT, WEM, gr, nass: M.wasser || M.auchFluss ? P.nass : null });
  wegebild(Z, wegschatten, FE, NF, RAMP[5]) };

/* ===== WEGSTÜCK (SD2): Wege, Plätze, Kai und Ufer weich über den fertigen Boden ===== */
// Abstände kommen aus wege.js (wegfelder), dazwischen geradlinig gerechnet. Rand unruhig aus der Zufallstafel, Schatten ebenso weich
function wegebild(Z, dunkel, FE, NF, wasserR) { const { P, W, H, N, A, BH, ox, oy, S, st, o, BI, eisig, px, M } = Z, D = ST.wegfelder(P), { G, V, was, strasse, pfad, gasse, platz, kai, nass } = D, inv = 1 / A, ib = 1 / BH, NT = ST.NT, PM = MUSTER, art = st.pflaster;
  // Belag je Baustil: Stein, Holzbohlen oder, bei Zelten, Hütten und in kleinen Orten, heller festgetretener Boden
  const bohlen = art === 'holz', stein = !bohlen && (art !== 'erde' || P.g >= 5 && o.stil !== 'tents' && o.stil !== 'style-11'), haupt = F[bohlen ? 'holz' : art === 'stein' ? 'stein' : stein ? (st.wall === 'stein' ? st.wr === 'kalk' ? 'kalk' : 'stein' : art === 'pflaster' ? 'kalk' : 'pflaster') : 'erde'], hell1 = haupt === F.pflaster ? 3.9 : haupt === F.erde || bohlen ? 3.6 : 2.9, erde = F.erde, sand = F[eisig ? 'schnee' : 'sand'], platzR = F[art === 'erde' ? 'pflaster' : art], kerb = F[st.wall === 'stein' && st.wr !== 'kalk' ? 'grau' : 'pflaster'], gruen = !BI.duene && !eisig, hauptM = bohlen ? PM.holz : stein ? PM.pflaster : PM.erde, platzM = bohlen ? PM.holz : PM.platz, breit = P.g >= 5 ? .5 : .3, wand = 4.5 * S * ib / 2;
  const holeK = (T_, m, p, q) => (T_[m] * (1 - p) + T_[m + 1] * p) * (1 - q) + (T_[m + V] * (1 - p) + T_[m + V + 1] * p) * q, nassBei = (i, j) => { if (i < 0 || j < 0 || i >= N || j >= N) return 9; const x = i * G, y = j * G, a = x | 0, b = y | 0; return holeK(nass, b * V + a, x - a, y - b) };
  const rho = P.rho;
  for (let y = 0; y < H; y++) { const v = (y + .5 - oy) * ib, by4 = (y & 3) << 2, my = (y & 63) << 6; let k = y * W, u = (.5 - ox) * inv;
    for (let x = 0; x < W; x++, k++, u += inv) { const i = (v + u) * .5, j = (v - u) * .5; if (i < 0 || j < 0 || i >= N || j >= N) continue; const zelle = (j | 0) * N + (i | 0), w = was[zelle]; if (!w) continue;
      const gx = i * G, gy = j * G, a = gx | 0, b = gy | 0, p = gx - a, q = gy - b, m = b * V + a, r = NT[(y * 2 & 127) << 7 | x & 127] - .5, r2 = NT[(y + 40 & 127) << 7 | (x >> 1) + 70 & 127] - .5, bay = BAY[by4 | x & 3], mi = my | x & 63; let R = null, l = 0, nas = 9, imWasser = false;
      if (w & 16) { nas = holeK(nass, m, p, q); if (nas < 0) { imWasser = true; R = wasserR; const e = nas + r2 * .25; l = (e > -.28 ? 4.1 : e > -.8 ? 3.1 : 2.4) + PM.welle[mi];
          if (nas > -.9 && nassBei(i - wand, j - wand) > 0) { const ks = kai && holeK(kai, m, p, q) > .45; R = ks ? bohlen ? F.teer : F.stein : erde; l = ks ? 2.1 + ((x >> 2) + (y >> 1) & 3 ? 0 : -.8) : 1.2 } } }
      if (!R) { const e1 = w & 1 ? holeK(strasse, m, p, q) + r * .1 : 9, pl = w & 8 ? holeK(platz, m, p, q) : 0;
        if (e1 < .1 && !(pl > .6)) { const drin = (rho[zelle] - 1) * P.R + r2 * 5 < (M.mauer ? 3.2 : 1.6), fest = stein && drin || bohlen && drin; // Pflaster endet draußen allmählich, dann Schotter
          if (fest) { if (e1 > .02) { R = kerb; l = bohlen ? 2 : 4.4 } else if (e1 > -.08) { R = bohlen ? F.teer : haupt; l = haupt === F.pflaster ? 1.3 : 1.1 } else { R = haupt; l = hell1 + r2 * .8 + hauptM[mi] * (stein ? 1.5 : 1) } }
          else if (e1 < .04 + r2 * .2) { R = erde; l = 3.7 + r2 * 1.1 + PM.erde[mi] }
          if (R && e1 < -.1) { const s = e1 + breit; if (s > -.055 && s < .055 && r2 > -.24) l -= fest ? .8 : 1.1; else if (!fest && gruen && P.g < 5 && e1 < -.48 && r > .1) { R = F[BI.gras]; l = 2.4 } } }
        if (!R && pl > .5 + r * .12) { R = platzR; l = pl < .56 ? 2.6 : (bohlen ? 3 : 4) + platzM[mi] + r2 * .5 }
        if (!R && w & 4) { const g = holeK(gasse, m, p, q), s = .47 + r * .16 + r2 * .14; if (g > s) { R = erde; l = 2.75 + (g - .6) * 1.1 + r2 * 1.5 + PM.erde[mi]; if (g < s + .05) l -= .5 } else if (g > s - .07 && bay > .5) { R = erde; l = 2 } }
        if (!R && w & 2) { const e = holeK(pfad, m, p, q) + r * .13 + r2 * .06; if (e < 0) { R = erde; l = 3.1 + r2 * 1.2 + PM.erde[mi] * .7; if (rho[zelle] > 1) { if (e < -.1 && e > -.19) l -= .9; else if (e < -.23 && gruen && r > -.02) { R = F[BI.gras]; l = 2.3 + r2 } } } else if (e < .05 && bay > .5) { R = erde; l = 2 } }
        // Ufer: Kaikante, sonst Sand mit unruhigem Rand
        if (nas < 1) { const ks = kai && holeK(kai, m, p, q) > .45; if (ks && nas < .16) { R = bohlen ? F.holz : kerb; l = nas < .13 ? 4.2 : 2.2 } else if (!ks && nas < (R && e1 < .1 ? .1 : .34) + r * .3 + r2 * .3) { R = sand; l = nas < .1 ? 2.4 : 3.2 + r2 } else if (!R && nas < .22) { R = sand; l = 3 } } }
      if (!R) continue;
      { const x1 = i * FE - .5, y1 = j * FE - .5, a1 = x1 < 0 ? 0 : x1 | 0, b1 = y1 < 0 ? 0 : y1 | 0, p1 = x1 - a1, q1 = y1 - b1, m1 = b1 * NF + a1, sch = (dunkel[m1] * (1 - p1) + (dunkel[m1 + 1] || 0) * p1) * (1 - q1) + ((dunkel[m1 + NF] || 0) * (1 - p1) + (dunkel[m1 + NF + 1] || 0) * p1) * q1; l -= imWasser ? sch > .62 ? .7 : 0 : sch > .8 ? 1.25 : sch > .25 ? .45 : 0 }
      const n = R.length - 1; let f = l + bay | 0; px[k] = R[f < 0 ? 0 : f > n ? n : f] } } }

// Boden in Bildpunkte: je Punkt nur Tafeln nachschlagen
function inBildpunkte(b) { const { W, H, A, BH, ox, oy, FE, NF, N, px, tief, id, art, hell, PAT, WEM, gr, nass } = b, inv = 1 / A, ib = 1 / BH, FH = FE / 2, RF = new Uint8Array(32 * 8), RN = new Uint8Array(32), PF = new Float32Array(32 * 4096), bay = BAY; b.RAMP.forEach((r, g) => { RN[g] = r.length - 1; r.forEach((f, i) => RF[g << 3 | i] = f); PF.set(PAT[g], g << 12) });
  for (let y = 0; y < H; y++) { const v = (y + .5 - oy) * ib, by4 = (y & 3) << 2, my = (y & 63) << 6; let k = y * W, u = (.5 - ox) * inv;
    for (let x = 0; x < W; x++, k++, u += inv) { const i = (v + u) * .5, j = (v - u) * .5; if (i < 0 || j < 0 || i >= N || j >= N) { const w = nass && nass(i, j) < 0; px[k] = w ? RF[5 << 3 | (2.3 + PF[5 << 12 | my | x & 63] + bay[by4 | x & 3] | 0)] : gr[2.3 + bay[by4 | x & 3] | 0]; continue }
      const q = (j * FE | 0) * NF + (i * FE | 0), g = art[q], n = RN[g]; let f = hell[q] + PF[g << 12 | my | x & 63] + bay[by4 | x & 3] | 0; if (f < 0) f = 0; else if (f > n) f = n; px[k] = RF[g << 3 | f]; tief[k] = i + j - .03; id[k] = WEM[(j | 0) * N + (i | 0)] } } }
})((typeof self !== 'undefined' ? self : globalThis).AT3STADT);
