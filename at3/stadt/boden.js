// WAS DIE DATEI TUT: Boden von „Stadt als ein Bild“ (Phase SD): Muster, Straßenbelag und Wegränder (WEGSTÜCK, gehört SD2), Höfe, Äcker, Wiesen, Wasser, Pfützen und Schnee
// (FLÄCHENSTÜCK, gehört SD8). Rechnet zuerst wenige Proben je Feld, danach je Bildpunkt nur Tafeln nachschlagen. Wo ein Weg liegt, bestimmt wege.js.
(function (ST) {
'use strict';
const { T, WEG, HT, NT, BAY, h2, n2 } = ST, F = ST.FARBE;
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
ST.boden = (Z, { FE, NF, hoch, hell }) => { const { P, W, H, N, A, BH, ox, oy, B, WEM, o, M, st, BI, eisig, px, id, tief, RE, SB } = Z, FE_ = P.F, art = RE ? RE.u8(RE.platz(NF * NF), NF * NF).fill(0) : new Uint8Array(NF * NF), SF = ST.sichtfelder(P, SB, 1.5), off = o.seed & 127, Q = P.sicht;
  const gr = F[BI.grund], RAMP = [gr, F[BI.gras], F[st.pflaster], F[st.pflaster], F[st.pflaster], o.boden === 'mangrove' || o.boden === 'swamp' ? F.brack : eisig ? F.eis : F.wasser, F.sand, F.erde, F.stein, F.korn, F.acker, F.wiese, F.lila, F.blau, F.rot, F.gras, F.holz, F.schnee, F.bluete], MU = MUSTER, grundM = BI.duene ? MU.sand : eisig ? MU.schnee : o.boden === 'mountain' || o.boden === 'tundra' ? MU.geroell : o.boden === 'conifer' || o.boden === 'rainforest' || o.boden === 'broadleaf' ? MU.wild : MU.gras, PAT = [grundM, st.pflaster === 'pflaster' ? MU.gras : MU.erde, st.pflaster === 'holz' ? MU.holz : MU.pflaster, st.pflaster === 'holz' ? MU.holz : st.pflaster === 'erde' ? MU.erde : MU.pflaster, st.pflaster === 'holz' ? MU.holz : MU.platz, MU.welle, MU.leer, MU.erde, MU.geroell, MU.furcheI, MU.beetI, MU.gras, MU.blume, MU.blume, MU.blume, MU.beetI, MU.holz, MU.schnee, MU.beetI];
  let g = 0, l = 0; // Bodenart und Helligkeit der Probe, gesetzt von den beiden Stücken unten

  /* ===== WEGSTÜCK (SD2) ===== */
  // Hier nur, was UNTER einem Weg liegt: in der Stadt Hof, draußen Land. Die Wege selbst malt wegebild danach je Bildpunkt weich darüber
  const wegschatten = RE ? RE.f32(RE.platz(NF * NF * 4), NF * NF).fill(0) : new Float32Array(NF * NF); for (let k = NF; k < NF * NF; k++) wegschatten[k] = hell[k] > 1.5 ? 1.25 : hoch[k - NF] > 5 || hoch[k - 1] > 5 ? .45 : 0;
  const wegrand = (i, j, a, b, c, c1) => { const k = (j | 0) * N + (i | 0); if (c1 === T.ACKER || c1 === T.WASSER) return c1; if (c1 === T.BRUECKE) return T.WASSER; if (c1 === T.BAU || WEG[c1]) return P.rho[k] < 1 ? T.HOF : T.LAND; return WEG[c] || c === T.BRUECKE ? c1 : c };

  /* ===== FLÄCHENSTÜCK (SD8) ===== */
  // Eigene Bodenarten zählen von 31 abwärts (die des Wegstücks von 19 aufwärts): 31 Korn quer · 30 Beete quer · 29 Brache · 28 Stoppeln · 27 Blumenwiese · 26 Kies · 25 bis 23 Flecken des Bioms · 22 junges Korn · 21 Oase · 20 Hanf und Kraut
  // Muster nur für die Flächen, einmal gerechnet
  function flurmuster() { if (ST.FLURMUSTER) return ST.FLURMUSTER; const m = f => { const t = new Float32Array(4096); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) t[y << 6 | x] = f(x, y, (x + 2 * y) & 63, (2 * y - x) & 63); return t };
    // Netz aus unregelmäßigen Schollen, an den Rändern nahtlos
    const netz = (p, q) => { let d1 = 1e9, d2 = 1e9; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const s = (p >> 4) + u, t = (q >> 4) + v, n = (s & 3) * 7 + (t & 3) * 31, x = (s + .2 + HT[n + 400] * .6) * 16 - p, y = (t + .2 + HT[n + 900] * .6) * 16 - q, d = Math.hypot(x, y); if (d < d1) { d2 = d1; d1 = d } else if (d < d2) d2 = d } return d2 - d1 };
    return ST.FLURMUSTER = { beetJ: m((x, y, p, q) => q % 8 < 4 ? -1.6 : HT[(p >> 2) + (q >> 3) * 17] > .55 ? 1.4 : 0), halme: m((x, y) => { const h = HT[x + (y >> 2) * 71]; return h > .86 ? 1.1 : h < .08 ? -.9 : 0 }), stoppel: m((x, y, p, q) => q % 8 < 2 ? -1 : HT[(x >> 1) + y * 43] > .85 ? .8 : 0), bluete: m((x, y) => { const h = HT[(x >> 1) + (y >> 1) * 67]; return h > .965 ? 2.6 : h > .925 ? 1.5 : 0 }), laub: m((x, y) => { const h = HT[(x >> 1) + y * 59]; return h > .86 ? 1.5 : h < .1 ? -1 : 0 }), risse: m((x, y, p, q) => netz(p, q) < 1.6 ? -1.7 : 0), netz: m((x, y, p, q) => netz(p, q) < 3 ? 1.5 : 0), wehe: m((x, y) => Math.sin((x + 2 * y + 5 * Math.sin(x / 64 * 6.283)) / 64 * 6.283 * 2) * .6) } }
  const KA = ST.flur(P), EI = KA.E, UF = ST.UMLANDFARBEN, FM = flurmuster(), kiesig = o.boden === 'mountain' || o.boden === 'tundra';
  RAMP[31] = F.korn; PAT[31] = MU.furcheJ; RAMP[30] = F.acker; PAT[30] = FM.beetJ; RAMP[29] = eisig ? UF.aper : BI.duene || o.boden === 'savanna' ? F.trocken : [16, 17, 45, 61, 18, 62]; PAT[29] = FM.halme; RAMP[28] = eisig ? UF.aper : F.stroh; PAT[28] = FM.stoppel; RAMP[27] = eisig ? F.schnee : [15, 16, 17, 18, ...EI.blume]; PAT[27] = FM.bluete; RAMP[26] = UF.schutt; PAT[26] = MU.geroell; if (['savanna', 'tundra', 'mediterranean', 'swamp', 'mangrove'].includes(o.boden)) RAMP[11] = UF.heu; RAMP[20] = F.gras; PAT[20] = MU.beetI; RAMP[21] = UF.oasengras; PAT[21] = FM.halme; RAMP[22] = F.wiese; PAT[22] = o.seed & 1 ? MU.furcheI : MU.furcheJ;
  EI.flecken.forEach((f, q) => { RAMP[25 - q] = UF[f[0]] || F[f[0]]; PAT[25 - q] = FM[f[1]] || MU[f[1]] });
  // Felder als Karte im Probenraster: Nummer des Felds und Abstand zum Rand
  const feld = new Uint16Array(NF * NF), saum = new Uint8Array(NF * NF); for (const f of KA.felder.values()) { const c = f.b; for (let y = Math.max(0, (c.j - 1.4) * FE | 0); y < Math.min(NF, (c.j + c.h + 1.4) * FE); y++) for (let x = Math.max(0, (c.i - 1.4) * FE | 0); x < Math.min(NF, (c.i + c.w + 1.4) * FE); x++) { const i = (x + .5) / FE, j = (y + .5) / FE, d = KA.rand(f, i + KA.wi(i, j), j + KA.wj(i, j)); if (d <= 0) continue; const k = y * NF + x, s = Math.min(255, d * 60 + 1 | 0); if (s > saum[k]) { saum[k] = s; feld[k] = c.nr } } }
  const nx2 = (a, b, p, q) => (n2((a >> 1) + p, (b >> 1) + q) + n2((a + 1 >> 1) + p, (b >> 1) + q) + n2((a >> 1) + p, (b + 1 >> 1) + q) + n2((a + 1 >> 1) + p, (b + 1 >> 1) + q)) / 4 + (n2(a * 3, b * 3) - .5) * .13;
  const hoefe = new Map(), gaerten = !eisig && !BI.duene;
  // Freies Land: Grund des Bioms mit seinen Flecken, Pfützen, Schnee, Dünen, grünes Ufer in der Wüste
  const wildnis = (i, j, a, b, c0) => { g = 0; l = (eisig ? 3.3 : 2.5) + (n2(a, b + off) - .5) * (kiesig ? 1 : 1.5);
    if (BI.duene) { // Dünen: sanfte Sonnenseite, scharfer Kamm, dunkle Leeseite; an Feldern und Wegen flach
      const s = i * .24 - j * .13 + .5 * Math.sin(j * .3 + KA.wehe[0]) + .22 * Math.sin(i * .31 + j * .2 + KA.wehe[1]), e = s - Math.floor(s), m = Math.min(1, Math.max(0, (KA.dW[c0] - 1.5) / 4)) * (n2((a >> 2) + 9, (b >> 2) + off) > .4 ? 1 : .45); l += (e < .84 ? e * 1.2 - .4 : -1.1) * m }
    if (BI.pfuetze) { const p = nx2(a, b, 11, off); if (p < BI.pfuetze - .02) { g = 5; l = 2.7 + (p > BI.pfuetze - .07 ? .9 : 0); return } }
    if (EI.priel) { const s = Math.abs(Math.sin(i * .21 + 1.3 * Math.sin(j * .19 + KA.wehe[2]) + j * .1)); if (s < .07 && KA.dW[c0] > 1) { g = 5; l = 3; return } }
    if (BI.schnee && !eisig && nx2(a, b, 70, off) > 1 - BI.schnee) { g = 17; l = 3.6; return }
    if (BI.duene && P.nassFern && P.nassFern[c0] < 6 && P.nass(i, j) + (n2(a * 2, b * 2) - .5) * 3 < 2.7) { g = 21; l = 2.7 + (n2(a, b) - .5) * 1.4; return }
    for (let q = 0; q < EI.flecken.length; q++) { const f = EI.flecken[q]; if (nx2(a, b, 23 + q * 37, off + 51 * q) > f[2]) { g = 25 - q; l = f[3] + (n2(a, b) - .5) * .6; return } } };
  const flaeche = (i, j, a, b, c, c0, nb) => { const k = b * NF + a;
    if (c === T.HOF || c === T.WALL) { g = 1; l = 2.2 + (nb - .5) * 1.6; l = ruhe(l); if (n2(a + 20, b + 44) > .62) { g = 7; l = 2.7 }
      if (gaerten && c === T.HOF) { let h = hoefe.get(c0); if (h === undefined) { const z = ST.hash(c0, o.seed & 4095); h = z < .17 && FE_[c0 - 1] !== T.HAUPT && FE_[c0 - N] !== T.HAUPT ? 1 + (z * 1e4 & 1) : 0; hoefe.set(c0, h) } if (h && Math.max(Math.abs(i % 1 - .5), Math.abs(j % 1 - .5)) < .36 + nb * .06) { g = h > 1 ? 30 : 10; l = 2.7 } } return }
    if (c === T.BAU) { g = 7; l = 2.4; return }
    if (c === T.FELS) { g = kiesig ? 26 : 1; l = 2.4 + (nb - .5) * 1.2; return }
    const m = feld[k]; if (m && (c === T.ACKER || c === T.LAND)) { const f = KA.felder.get(m), t = ST.artVon(f.b.id).b, q = saum[k] / 60, e = n2(a * 2 + m, b * 2) * .16; if (q > .03 + e) { feldboden(f, t, i, j, q, nb); return } if (q > e - .02) { g = t === 'wiese' || t === 'weide' ? 1 : 7; l = 2.1; return } }
    // Teich oder Oase
    if (KA.nahTeich[c0]) { const t = KA.teich(i, j) + (nb - .5) * .3; if (t < 0) { g = 5; l = t > -.22 ? 3.9 : t > -.6 ? 3 : 2.3; return } if (t < .22) { g = eisig ? 17 : BI.duene ? 6 : 7; l = eisig ? 3.2 : 2.6; return } if (EI.oase && t < 1.6 + nb) { g = 21; l = 2.9 + (nb - .5) * 1.5; return } if (!eisig && t < .7 + nb * .5) { g = 1; l = 2.4; return } }
    // Vorstadt: zertretene Erde, dazwischen Gras und kleine Gärten
    if (KA.dT[c0] <= 2) { const s = nx2(a, b, 5, 90 + off); if (s > .5 + KA.dT[c0] * .04) { g = 7; l = 2.6 + (nb - .5); return } if (gaerten && s < .33) { g = o.seed & 2 ? 10 : 30; l = 2.6; return } }
    // Brachen und Wiesen zwischen den Feldern
    if (KA.dF[c0] <= 7) { const x = i + KA.wi(i, j), y = j + KA.wj(i, j), s = KA.stueck(x, y); if (s && s.m > .16 + nb * .14) { const t = s.s.art; l = ruhe(2.6 + (nb - .5) * .9); if (t === 'wiese') { g = eisig ? 17 : 11; l = eisig ? 3.4 : l - .1 } else if (t === 'brache') g = 29; else if (t === 'stoppel') { g = 28; l += .3 } else if (t === 'blumen') g = 27; else g = BI.duene ? 21 : 1; return } }
    wildnis(i, j, a, b, c0); if (g !== 5 && g !== 17) l = ruhe(l) };
  // Übergänge schmaler rastern: ruhigerer Boden, kleineres Bild
  const ruhe = l => { const e = Math.floor(l), f = (l - e - .5) * 2 + .5; return e + (f < 0 ? 0 : f > .99 ? .99 : f) };
  // Was auf dem Feld wächst: ein Teil schon geerntet, junges Korn, Beete in Streifen, Weiden mit kahlen Stellen
  const feldboden = (f, t, i, j, q, nb) => { const x = i + KA.wi(i, j), y = j + KA.wj(i, j), qr = f.quer; g = t === 'hanf' ? 20 : FELD[t] || 0; l = 2.8 + (nb - .5) * .5;
    if (t === 'korn') { if (ST.geerntet(f, x, y)) { g = 28; l = 3 } else if (f.teil < .16) { g = 22; l = 2.7 } else { g = qr ? 31 : 9; l = 3.3 + (nb - .5) * .7 } }
    else if (t === 'beete') { const s = Math.floor((qr ? x : y) * 1.35 + f.teil * 9), z = ST.hash(s, f.b.nr); g = z < .5 ? (qr ? 30 : 10) : z < .72 ? 20 : z < .88 ? 11 : 7; l = 2.6; const e = (qr ? x : y) * 1.35 + f.teil * 9 - s; if (e < .12) { g = 7; l = 1.9 } }
    else if (t === 'wein' || t === 'pfeffer') { g = qr ? 30 : 10; l = 2.6 } else if (t === 'safran') l = 3.6; else if (t === 'schilf') l = 3; else if (t === 'grube') { g = 26; l = 2.6 + (nb - .5) * 1.4 }
    else if (t === 'weide' || t === 'wiese') { l = 2.6 + (nb - .5) * 1.1; if (t === 'wiese' && f.teil > .55) g = 27; else if (t === 'weide' && nb > .7) { g = 7; l = 2.5 } if (eisig) { g = 17; l = 3.3 } }
    else if (t === 'forst') { g = nb > .55 ? 7 : 1; l = 2.3 + (nb - .5) } else if (t === 'oliven') { g = nb > .5 ? 7 : 29; l = 2.7 } };

  /* ===== Alle Proben, dann alle Bildpunkte ===== */
  for (let b = 0; b < NF; b++) for (let j = (b + .5) / FE, a = Math.max(0, Math.floor(Math.max(Q.u0 - 1 + j, Q.v0 - 5 - j) * FE)), ae = Math.min(NF, Math.ceil(Math.min(Q.u1 + 1 + j, Q.v1 + 3 - j) * FE)); a < ae; a++) { const i = (a + .5) / FE, c0 = (j | 0) * N + (i | 0); if (!SF[c0]) continue; const k = b * NF + a, sch = hell[k], x = Math.max(0, Math.min(N - 1, i + (n2(a + off, b) - .5) * .62 | 0)), y = Math.max(0, Math.min(N - 1, j + (n2(a + 60, b + off) - .5) * .62 | 0)); let c = FE_[y * N + x]; const c1 = FE_[c0];
      if (c1 === T.BAU || c1 === T.ACKER || c === T.BAU || c === T.ACKER) c = c1;
      c = wegrand(i, j, a, b, c, c1); g = 0; l = 2.5; const nb = n2((a >> 1) + off, b >> 1);
      // Ufer genau nach der Wasserlinie des Plans, der Rand selbst (Sand, Kaikante) kommt weich aus wegebild
      if (P.nassFern && P.nassFern[c0] < 2 || c === T.WASSER) { const w = P.nass(i, j); if (w < 0 && c !== T.BRUECKE && c1 !== T.BAU && c1 !== T.ACKER && c1 !== T.KAI) c = T.WASSER; else if (c === T.WASSER) c = c1 === T.WASSER ? T.LAND : c1; if (c === T.WASSER) { g = 5; l = w > -.5 ? 3.9 : w > -1.1 ? 3 : 2.3; } }
      if (c === T.WASSER) { if (g !== 5) { g = 5; l = 2.4 } } else { flaeche(i, j, a, b, c, c0, nb); if (g === 15 && c === T.LAND && P.nassFern && P.nass(i, j) + (nb - .5) * 1.6 > 3.1) { g = 0; l = 2.5 + (nb - .5) * 1.7 } } // Schilf der Oase endet weich statt in Feldtreppen
      // Schatten: voll, sonst schmaler Saum am Fuß
      if (sch > 1.5) l -= g === 5 ? .7 : 1.25; else if (hoch[k - NF] > 5 || hoch[k - 1] > 5) l -= .45; art[k] = g; hell[k] = Math.round(l * 5) / 5 }
  inBildpunkte({ RE, SB, Z, W, H, A, BH, ox, oy, FE, NF, N, px, tief, id, art, hell, RAMP, PAT, WEM, gr, nass: M.wasser || M.auchFluss ? P.nass : null });
  wegebild(Z, wegschatten, FE, NF, RAMP[5]) };

/* ===== WEGSTÜCK (SD2): Wege, Plätze, Kai und Ufer weich über den fertigen Boden ===== */
// Abstände kommen aus wege.js (wegfelder), dazwischen geradlinig gerechnet. Rand unruhig aus der Zufallstafel, Schatten ebenso weich
function wegebild(Z, dunkel, FE, NF, wasserR) { const { P, W, H, N, A, BH, ox, oy, S, st, o, BI, eisig, px, M } = Z, D = ST.wegfelder(P, Z.SB.alle ? null : ST.sichtfelder(P, Z.SB, 4), Z.RE), { G, V, was, strasse, pfad, gasse, platz, kai, nass } = D, inv = 1 / A, ib = 1 / BH, NT = ST.NT, PM = MUSTER, art = st.pflaster;
  // Belag je Baustil: Stein, Holzbohlen oder, bei Zelten, Hütten und in kleinen Orten, heller festgetretener Boden
  const bohlen = art === 'holz', stein = !bohlen && (art !== 'erde' || P.g >= 5 && o.stil !== 'tents' && o.stil !== 'style-11'), haupt = F[bohlen ? 'holz' : art === 'stein' ? 'stein' : stein ? (st.wall === 'stein' ? st.wr === 'kalk' ? 'kalk' : 'stein' : art === 'pflaster' ? 'kalk' : 'pflaster') : 'erde'], hell1 = haupt === F.pflaster ? 3.9 : haupt === F.erde || bohlen ? 3.6 : 2.9, erde = F.erde, sand = F[eisig ? 'schnee' : 'sand'], platzR = F[art === 'erde' ? 'pflaster' : art], kerb = F[st.wall === 'stein' && st.wr !== 'kalk' ? 'grau' : 'pflaster'], gruen = !BI.duene && !eisig, hauptM = bohlen ? PM.holz : stein ? PM.pflaster : PM.erde, platzM = bohlen ? PM.holz : PM.platz, breit = P.g >= 5 ? .5 : .3, wand = 4.5 * S * ib / 2;
  if (Z.RE) { const RE = Z.RE, e = RE.e, adr = a => a ? a.buffer === RE.M.buffer ? a.byteOffset : RE.hin(a) : 0, U = new Float64Array(W), RF = new Uint8Array(80), RN = new Uint8Array(10), G_ = F[BI.gras]; for (let x = 0, u = (.5 - ox) * inv; x < W; x++, u += inv) U[x] = u;
    [wasserR, erde, haupt, kerb, F.teer, F.stein, sand, platzR, G_, F.holz].forEach((r, n) => { RN[n] = r.length - 1; r.forEach((f, i) => RF[n << 3 | i] = f) });
    const q = RE.platz(240), zeiger = [Z.pPx, adr(was), adr(Z.SB.b), adr(strasse), adr(pfad), adr(gasse), adr(platz), adr(kai), adr(nass), adr(P.rho), adr(dunkel), adr(PM.welle), adr(PM.erde), adr(hauptM), adr(platzM), adr(NT), adr(BAY), adr(U), adr(RF), adr(RN)];
    RE.f64(q, 11).set([inv, ib, oy, G, FE, P.R, breit, wand, M.mauer ? 3.2 : 1.6, hell1, haupt === F.pflaster ? 1.3 : 1.1]); RE.i32(q + 88, 30).set([W, H, N, NF, V, Z.SB.w, ...zeiger, +bohlen, +stein, +gruen, +(P.g < 5)]); RE.zeilen(H, (y0, y1) => e.wege(q, y0, y1)); return }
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
  if (b.RE) { const RE = b.RE, U = new Float64Array(W); for (let x = 0, u = (.5 - ox) * inv; x < W; x++, u += inv) U[x] = u; const q = RE.platz(160), adr = a => a.buffer === RE.M.buffer ? a.byteOffset : RE.hin(a), Z = b.Z, zeiger = [Z.pPx, Z.pT, Z.pId, adr(art), adr(hell), adr(WEM), adr(PF), adr(BAY), adr(NT), adr(RF), adr(RN), adr(b.SB.b), adr(U)];
    RE.f64(q, 3).set([inv, ib, oy]); RE.i32(q + 24, 4).set([W, H, N, NF]); RE.f64(q + 40, 1)[0] = FE; RE.i32(q + 48, 14).set([...zeiger, b.SB.w]); let aussen = 0; const pr = RE.platz(NF * NF * 8); RE.e.proben(q, pr); RE.zeilen(H, (y0, y1) => { aussen += RE.e.boden(q, y0, y1, pr) });
    // Punkte außerhalb des Plans hat der Rechner mit 255 markiert
    if (aussen) for (let y = 0; y < H; y++) { const v = (y + .5 - oy) * ib, by4 = (y & 3) << 2, my = (y & 63) << 6; for (let x = 0, k = y * W; x < W; x++, k++) if (px[k] === 255) { const i = (v + U[x]) * .5, j = (v - U[x]) * .5, w = nass && nass(i, j) < 0; px[k] = w ? RF[5 << 3 | (2.3 + PF[5 << 12 | my | x & 63] + bay[by4 | x & 3] | 0)] : gr[2.3 + bay[by4 | x & 3] | 0] } } return }
  for (let y = 0; y < H; y++) { const v = (y + .5 - oy) * ib, by4 = (y & 3) << 2, my = (y & 63) << 6; let k = y * W, u = (.5 - ox) * inv;
    for (let x = 0; x < W; x++, k++, u += inv) { const i = (v + u) * .5, j = (v - u) * .5; if (i < 0 || j < 0 || i >= N || j >= N) { const w = nass && nass(i, j) < 0; px[k] = w ? RF[5 << 3 | (2.3 + PF[5 << 12 | my | x & 63] + bay[by4 | x & 3] | 0)] : gr[2.3 + bay[by4 | x & 3] | 0]; continue }
      // Zwischen den vier nächsten Proben: Schatten gehen weich über, Ränder von Flecken, Feldern und Teichen laufen rund statt in Stufen
      const x1 = i * FE - .5, y1 = j * FE - .5, a = x1 < 0 ? 0 : x1 | 0, c = y1 < 0 ? 0 : y1 | 0, q = c * NF + a, q1 = a + 1 < NF ? q + 1 : q, r = c + 1 < NF ? NF : 0, p = x1 < a ? 0 : x1 - a, s = y1 < c ? 0 : y1 - c, w1 = p * (1 - s), w2 = (1 - p) * s, w3 = p * s, w0 = 1 - w1 - w2 - w3, g0 = art[q], g1 = art[q1], g2 = art[q + r], g3 = art[q1 + r]; let g = g0, h = 0;
      if (g1 === g0 && g2 === g0 && g3 === g0) h = hell[q] * w0 + hell[q1] * w1 + hell[q + r] * w2 + hell[q1 + r] * w3;
      else { const z = (NT[(y * 3 & 127) << 7 | x * 2 & 127] - .5) * .3, v0 = w0 + (g1 === g0 ? w1 : 0) + (g2 === g0 ? w2 : 0) + (g3 === g0 ? w3 : 0) + z, v1 = w1 + (g0 === g1 ? w0 : 0) + (g2 === g1 ? w2 : 0) + (g3 === g1 ? w3 : 0), v2 = w2 + (g0 === g2 ? w0 : 0) + (g1 === g2 ? w1 : 0) + (g3 === g2 ? w3 : 0), v3 = w3 + (g0 === g3 ? w0 : 0) + (g1 === g3 ? w1 : 0) + (g2 === g3 ? w2 : 0); if (v1 > v0 && v1 >= v2 && v1 >= v3) g = g1; else if (v2 > v0 && v2 >= v3) g = g2; else if (v3 > v0) g = g3;
        const e0 = g0 === g ? w0 + .001 : 0, e1 = g1 === g ? w1 + .001 : 0, e2 = g2 === g ? w2 + .001 : 0, e3 = g3 === g ? w3 + .001 : 0; h = (hell[q] * e0 + hell[q1] * e1 + hell[q + r] * e2 + hell[q1 + r] * e3) / (e0 + e1 + e2 + e3) }
      const n = RN[g]; let f = h + PF[g << 12 | my | x & 63] + bay[by4 | x & 3] | 0; if (f < 0) f = 0; else if (f > n) f = n; px[k] = RF[g << 3 | f]; tief[k] = i + j - .03; id[k] = WEM[(j | 0) * N + (i | 0)] } } }
})((typeof self !== 'undefined' ? self : globalThis).AT3STADT);
