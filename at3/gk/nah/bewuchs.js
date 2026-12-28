// WAS DIE DATEI TUT: Bäume, Büsche, Waldkram und Rodung der neuen Nahansicht (Phase NK, NK4). Jeder Baum steht auf seinem Feld aus natur.js wie in der alten Ansicht, die Bilder sind die der Kartei.
// 1/8: Kronendach. Aus jedem Baumbild wird die Krone genommen, je nach Alter des Baums verschieden groß, Licht von links oben, dunkler Rand; Stämme sieht man nur am Waldrand. ¼: ganze Bäume, Stämme und Büsche im Waldinneren im Schatten.
// Unter dichtem Dach ist der Boden in beiden Stufen dunkel, Lücken bleiben hell. ½ und 1×: die Bilder unverändert wie im freigegebenen Musterstück.
// Rodung: Unter Gebautem, Wegen, Orten und Haltepunkten steht nichts. Stand dort ein Baum und liegt der Rand höchstens zwei Felder weit weg, steht am Rand sein Stumpf, mit Spänen, blanker Erde und manchmal einem Stamm.
// Tiefe: Jeder Punkt trägt den Abstand zum Fuß seines Baums (schreibt maler.js), auch die Kronen in 1/8. Läuft im Bildkern (maler.js). Notausschalter ?nk4=0 (kein Bewuchs). Besitzer: NK4.
AT3NAH.teil('bewuchs', S => { 'use strict';
const { NAT, WELT, WY, GR, los, umX, rausch, kl, h, F, TOENE, TONVON, NASS, HALB, DUNKEL, roh } = S, WURZEL = typeof self !== 'undefined' ? self : globalThis;
const DICHT = new Set([5, 16, 17]), STUMPF = ['natur-stumpf', 'natur-stumpf-frisch', 'natur-stumpf-alt', 'natur-stumpf-kerbe'], SPAN = ['#c8963e', '#d2b37c', '#9e774f'].map(h);
// Welche Büsche und Bäume den Ton von 1/16 annehmen: im Wald alle acht Töne (auch Herbst), sonst nur die Grüntöne 0 bis 5
const GRUENTON = (() => { const M = TOENE.slice(0, 6).map(L => [0, 1, 2].map(k => (F[L[2]][k] + F[L[3]][k] * 2 + F[L[4]][k] * 2 + F[L[5]][k]) / 6)); return Uint8Array.from(F, c => { let b = 0, m = 1e9; M.forEach((t, i) => { const d = (c[0] - t[0]) ** 2 * 2 + (c[1] - t[1]) ** 2 * 3 + (c[2] - t[2]) ** 2; if (d < m) { m = d; b = i } }); return b }) })();
// Boden unter dem Dach: ein Ton dunkler, aber immer grün (GRUNDTON), im tiefsten Schatten dunkelgrün (DACHGRUND)
const DACHGRUND = Uint8Array.from(F, (_, c) => TOENE[GRUENTON[c]][2]), GRUNDTON = Uint8Array.from(F, (_, c) => { const k = HALB[c], g = F[k]; return g[1] >= g[0] - 4 && g[1] > g[2] + 8 ? k : TOENE[GRUENTON[c]][3] });
// Wie hell eine Krone im Mittel wird, je Ton und Licht −3 bis 2: Daraus folgt das Licht, das zur Farbe der Stelle in 1/16 passt
const HELL = TOENE.map(L => [-3, -2, -1, 0, 1, 2].map(li => [-1.6, -.6, .4, 1.2].reduce((s, e) => s + S.hell[L[kl(Math.round(3.3 + li * .75 + e), 0, 7)]], 0) / 4)), lichtFuer = (ton, w) => { let b = 0, m = 1e9; HELL[ton].forEach((v, i) => { const d = Math.abs(v - w); if (d < m) { m = d; b = i } }); return b - 3 };
// Helligkeit von 1/16 dort, wo die Krone im Bild steht (zwei Felder hinter dem Fuß), über fünf Felder gemittelt
const licht = (T, i, n) => { const j = i - 2 * n - 2; return (S.hell[T[j]] * 2 + S.hell[T[j - 1]] + S.hell[T[j + 1]] + S.hell[T[j - n]] + S.hell[T[j + n]]) / 6 };
const frei = (K, X, Y) => { if (!K.frei(X, Y)) return false; const R = WURZEL.RP; return !(R && R.frei) || R.frei(umX(X), Y) };      // RP: Haltepunkte und Fährhütten im Bildkern, sie fehlen in dessen Antwort auf „frei“
const UM = []; for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) if (x || y) UM.push([x, y, Math.max(Math.abs(x), Math.abs(y))]); UM.sort((a, b) => a[2] - b[2] || a[0] ** 2 + a[1] ** 2 - b[0] ** 2 - b[1] ** 2);

// ── Bilder aus Bildern: Krone für 1/8 und Baum im Waldschatten für ¼. Entstehen einmal aus dem Bild der Kartei, danach wie jedes andere ──
const GROSS = [1.08, 1.3, 1.58], SCHLANK = /tanne|pappel|zypresse/;
// Krone: gr = Alter 0 bis 2, li = −3 (Schatten) bis 2 (Licht): Hang des Dachs und Helligkeit der Stelle in 1/16. Gerechnet in Punkten von 1/8, abgelegt achtfach, damit der Maler sie genau so wieder verkleinert
const krone = (id, gr, li) => { const n = id + '|k' + gr + li; if (roh.has(n)) return n; const b = roh.get(id); let x0 = 999, y0 = 999, x1 = -1, y1 = -1; for (let i = 0; i < b.px.length; i++) if (b.kr[i]) { const x = i % b.w, y = i / b.w | 0; if (y > b.ay - 8) continue; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y } if (x1 < 0) return id;
  const s = GROSS[gr] * (SCHLANK.test(id) ? 1.1 : 1.16), bw = x1 - x0 + 1, bh = y1 - y0 + 1, w = Math.max(3, Math.round(bw * s / 8)), hh = Math.max(3, Math.round(bh * s * .94 / 8)), L = new Float32Array(w * hh).fill(-1);
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { let m = 0, t = 0, g = 0; for (let j = Math.floor(y0 + y * bh / hh); j < y0 + (y + 1) * bh / hh; j++) for (let i = Math.floor(x0 + x * bw / w); i < x0 + (x + 1) * bw / w; i++) { g++; const o = j * b.w + i; if (b.kr[o]) { m++; t += b.px[o] - 13 } } if (m > g * .36) L[y * w + x] = t / m }
  const px = new Uint8Array(w * hh * 64).fill(255), kr = new Uint8Array(w * hh * 64); for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const e = L[y * w + x]; if (e < 0) continue; const nx = (x + .5) / w * 2 - 1, ny = (y + .5) / hh * 2 - 1, rand = (x + 1 >= w || L[y * w + x + 1] < 0 ? .7 : 0) + (y + 1 >= hh || L[(y + 1) * w + x] < 0 ? 1.5 : 0), c = 13 + kl(Math.round(3.6 + (e - 3.2) * .6 - nx * .7 - ny * 1.1 - rand + li * .75), 0, 7);
    for (let j = 0; j < 8; j++) { const o = (y * 8 + j) * w * 8 + x * 8; px.fill(c, o, o + 8); kr.fill(1, o, o + 8) } }
  roh.set(n, { w: w * 8, h: hh * 8, ax: 8 * Math.round(w / 2 - ((x0 + x1) / 2 - b.ax) / 8), ay: 8 * Math.round(hh / 2 + (b.ay - (y0 + y1) / 2) / 8), px, kr }); return n };
// Im Waldschatten: Stamm dunkel, Busch zwei Töne tiefer
const schattig = id => { const n = id + '|s', b = roh.get(id); if (!roh.has(n)) roh.set(n, { ...b, px: b.px.map((c, i) => c === 255 ? c : b.kr && b.kr[i] ? /^busch/.test(id) ? Math.max(13, c - 2) : c : DUNKEL[c]) }); return n };

// ── Was auf den Feldern dieser Kachel wächst oder wuchs ──
// A: Art + 1 (0 = nichts), Z: 1 = steht, 2 = unter Gebautem gerodet, 3 = unter einem Weg
const karte = K => { const { n, m, B, W, H, x0, y0 } = K, A = new Uint8Array(n * m), Z = new Uint8Array(n * m); let weg = 0;
  for (let y = 3; y < m - 1; y++) { const Y = y0 + y; if (Y < 0 || Y >= WY - 1) continue; for (let x = 3; x < n - 1; x++) { const i = y * n + x, b = B[i]; if (b === 99 || !NAT.DICHTE[b]) continue; const XU = x0 + x; if (!K.nah(XU, Y, 1, 1, 7)) continue;
    const a = S.stufe(H[i]), c = S.stufe(H[i + 1]), d = S.stufe(H[i + n]), e = S.stufe(H[i + n + 1]), t = NAT.art(WELT.seed, umX(XU), Y, b, 0, Math.max(a, c, d, e) - Math.min(a, c, d, e)); if (t < 0) continue; A[i] = t + 1; if (W[i]) { Z[i] = 3; if (NAT.baum(t)) weg++ } else if (frei(K, XU, Y)) Z[i] = 1; else { Z[i] = 2; if (NAT.baum(t)) weg++ } } }
  return { A, Z, weg, stumpf: null, dach: null } };
// Stümpfe am Rand der Rodung. Reihenfolge und Auswahl hängen nur am Feld, benachbarte Kacheln kommen auf dasselbe
const stuempfe = (K, k) => { const { n, m, B, W, x0, y0 } = K, belegt = new Set(), O = [], offen = i => { const x = x0 + i % n, y = y0 + (i / n | 0); return B[i] !== 99 && !NASS[B[i]] && !W[i] && !k.A[i] && frei(K, x, y) && !(K.gerodet && K.haus && K.haus(x, y)) };
  for (let y = 5; y < m - 3; y++) for (let x = 5; x < n - 3; x++) { const i = y * n + x, z = k.Z[i]; if (z < 2 || !NAT.baum(k.A[i] - 1) || !K.nah(x0 + x, y0 + y, 1, 1, 4)) continue; const X = umX(x0 + x), Y = y0 + y, l = los(X, Y, 71); if (z === 3 ? l % 3 : (l >>> 16) % 5 > 2) continue;
    for (let e = 0; e < UM.length; e++) { const [a, b, r] = UM[e < 8 ? e + (l >>> 8) & 7 : e]; if (z === 3 && r > 1) break; const j = i + b * n + a; if (belegt.has(j) || !offen(j)) continue; belegt.add(j); const r_ = z === 3 ? .3 : -.2; O.push({ x: x0 + x + a + Math.sign(a) * r_, y: y0 + y + b + Math.sign(b) * r_, l, j, weg: z === 3 }); break } } return O };
// Wie dicht das Dach über einem Feld ist (0 … 1): Bäume im Umkreis von zwei Feldern
const dach = (K, k) => { const { n, m, B } = K, D = new Float32Array(n * m), T = new Float32Array(n * m); for (let i = 0; i < n * m; i++) if (k.Z[i] === 1 && DICHT.has(B[i]) && NAT.baum(k.A[i] - 1)) T[i] = 1;
  for (let y = 2; y < m - 2; y++) { let s = 0; for (let x = 0; x < n; x++) { const i = y * n + x; s += T[i - 2 * n] + T[i - n] + T[i] + T[i + n] + T[i + 2 * n]; if (x > 4) s -= T[i - 5 - 2 * n] + T[i - 5 - n] + T[i - 5] + T[i - 5 + n] + T[i - 5 + 2 * n]; if (x > 3) D[i - 2] = Math.min(1, s / 25 / .3) } } return D };
const bei = (D, K, fx, fy) => { const a = fx - .5 - K.x0, b = fy - .5 - K.y0, i = Math.floor(a), j = Math.floor(b), p = a - i, q = b - j, k = j * K.n + i; return i < 0 || j < 0 || i >= K.n - 1 || j >= K.m - 1 ? 0 : (D[k] * (1 - p) + D[k + 1] * p) * (1 - q) + (D[k + K.n] * (1 - p) + D[k + K.n + 1] * p) * q };
// Waldrand nach vorn (zum Betrachter): Hier sieht man die Stämme
const VORN = [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2], [2, 2]], amRand = (K, k, i) => { let zu = 0, b = 0; for (const [x, y] of VORN) { const j = i + y * K.n + x; if (!DICHT.has(K.B[j]) || K.W[j] || k.Z[j] === 2) zu++; else if (k.Z[j] === 1 && NAT.baum(k.A[j] - 1)) b++ } return zu > 1 || !b && zu > 0 };

// Kronenton: die Farbe von 1/16 an dieser Stelle. Neben Wegen und Rodungen färbt dort oft nur der Sand ab, dann gilt das nächste grüne Feld (sonst stünde jede Straße in einer Allee aus Herbstlaub)
const kronenton = (K, k, i) => { const { T, W, B, n } = K, b = B[i]; if (b !== 5) return GRUENTON[T[i]]; const t = TONVON[T[i]]; if (t < 6) return t; let nah = 0; for (let y = -2; y < 3 && !nah; y++) for (let x = -2; x < 3; x++) { const j = i + y * n + x; if (W[j] || k.Z[j] === 2) { nah = 1; break } } if (!nah) return t;
  for (const [x, y] of [[-3, 0], [3, 0], [0, -3], [0, 3], [-4, -4], [4, 4]]) { const j = i + y * n + x, q = B[j] === 5 && !W[j] ? TONVON[T[j]] : 9; if (q < 6) return q } return 0 };

return {
  vorher(K) { const k = K.wuchs = karte(K); if (!k.weg) return;
    // Blanke Erde, wo am Rand etwas gefällt wurde (nicht am Weg, der hat seine eigene)
    const O = stuempfe(K, k).filter(s => !s.weg); if (!O.length) return; const D = new Float32Array(K.n * K.m), { n } = K; for (const s of O) for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const j = s.j + y * n + x, w = x || y ? x && y ? .34 : .52 : .8; if (D[j] < w) D[j] = w } K.kahle.push({ kahl: (x, y) => bei(D, K, x, y) }) },
  // In 1/8 und ¼: dunkler Boden unter dichtem Dach
  kram(K) { const { lod, q, u0, v0, IX, GRUND, wuchs: k } = K;
    if (lod > 1) { const D = k.dach ||= dach(K, k), um = Math.floor(((u0 + GR * q / 2) / 32 + (v0 + GR * q / 2) / 16) / 2 / S.WX), X0 = K.ku * GR - um * S.WX * 32 / q, Y0 = K.kv * GR - um * S.WX * 16 / q; for (let y = 0, o = 0; y < GR; y++) { const v = (v0 + y * q + (q >> 1)) / 16; for (let x = 0; x < GR; x++, o++) { const g = GRUND[o]; if (g === 2 || g === 3 || g === 5) continue; const u = (u0 + x * q + (q >> 1)) / 32, d = bei(D, K, (v + u) / 2, (v - u) / 2); if (d < .34) continue; const e = d + (los(x + X0 >> 1, y + Y0, 5) & 255) / 640; const c = S.hell[IX[o]]; if (e > .5 + Math.max(0, c - 58) / 60) IX[o] = lod > 2 && e > 1.02 && c < 80 ? DACHGRUND[IX[o]] : GRUNDTON[IX[o]] } } }
    if (lod < 2 && k.stumpf) for (const s of k.stumpf) { const u = S.U(s.x, s.y), v = S.V(s.x, s.y) + 16; for (let e = 0; e < 11; e++) { const l = los(s.l, e, 72), a = (l & 63) - 28, b = (l >> 6 & 15) - 5; K.punkt(u + a, v + b, SPAN[l >> 10 & 3] ?? SPAN[1]); if (l & 16384) K.punkt(u + a + q, v + b, SPAN[2]) } } },
  stehend(K, setze) { const { n, m, B, T, x0, y0, lod, wuchs: k } = K, D = lod > 1 ? k.dach ||= dach(K, k) : null;
    for (let y = 4; y < m - 2; y++) for (let x = 4; x < n - 2; x++) { const i = y * n + x; if (k.Z[i] !== 1) continue; const XU = x0 + x, Y = y0 + y; if (!K.nah(XU, Y, 1, 1, 5)) continue; if (K.gerodet && K.gerodet(XU, Y)) { k.Z[i] = 4; continue }
      const t = k.A[i] - 1, b = B[i], X = umX(XU), vs = NAT.versatz(WELT.seed, X, Y), u = (XU - Y) * 32 + vs[0], v = (XU + Y) * 16 + 16 + vs[1], id = NAT.ARTEN[t], wald = DICHT.has(b);
      if (!NAT.baum(t)) { const busch = id.startsWith('busch') || id === 'baum-farn', ton = id === 'fels-block' ? 8 : busch && (b !== 5 || lod > 1) ? GRUENTON[T[i]] : 0, tief = lod > 1 && wald && D[i] > .5 && t !== 12 && roh.has(id); setze({ bild: tief ? schattig(id) : id, u, v, schatten: lod > 2 ? 0 : .6, ton }); continue }
      const z = los(X, Y, 5) % 7, w = z < 4 ? '' : '-' + 'abc'[z - 4], f = id === 'baum-buche' && w === '-c' || id === 'baum-birke' && w === '-b' ? '' : w, bild = id + f, ton0 = kronenton(K, k, i), ton = id === 'baum-tanne' && ton0 > 5 ? 1 : ton0;
      if (lod < 2 || !wald || !roh.has(bild) || amRand(K, k, i)) { setze({ bild, u, v, ton }); continue }
      if (lod === 2) { setze({ bild: D[i] > .5 ? schattig(bild) : bild, u, v, ton }); continue }
      // Alter in Beständen: hier alter Wald mit großen Kronen, dort junger; dazwischen einzelne Überhälter
      const alt = rausch(X * .09, Y * .09) * .8 + (los(X, Y, 73) & 255) / 640, l = licht(T, i, n), hang = rausch(X * .13 + .26 + 60, Y * .13) - rausch(X * .13 - .26 + 60, Y * .13); setze({ bild: krone(bild, alt > .78 ? 2 : alt > .5 ? 1 : 0, lichtFuer(ton, l + Math.max(0, l - 62) * .45 + hang * 40)), u, v, ton, schatten: 0 }) } },
  // Kleinkram der Biome auf freien Feldern (umgestürzte Stämme, bemooste Steine, Farn, Wurzelstöcke), dazu die Stümpfe der Rodung
  klein(K, setze) { const { n, m, B, W, x0, y0, wuchs: k } = K; if (K.st < 10) return;
    // Gebäude, die noch nicht im Bildkern gemeldet sind (Platz am Zwinger): Der Grundriss liegt in K.risse, dort gefällte Bäume bekommen ihren Stumpf auch am Rand
    if (K.gerodet) { K.haus = (x, y) => K.risse.some(r => x >= r[0] && y >= r[1] && x < r[0] + r[2] && y < r[1] + r[3]); for (let y = 3; y < m - 2; y++) for (let x = 3; x < n - 2; x++) { const i = y * n + x; if (k.Z[i] === 1 && K.gerodet(x0 + x, y0 + y) && K.haus(x0 + x, y0 + y)) { k.Z[i] = 2; if (NAT.baum(k.A[i] - 1)) k.weg++ } } }
    const O = k.stumpf = k.weg ? stuempfe(K, k).filter(s => K.kahl(s.x + .5, s.y + .5) < .97) : [], voll = new Set(O.map(s => s.j));
    for (const s of O) { setze({ bild: STUMPF[s.l % 4], x: s.x, y: s.y, v: S.V(s.x, s.y) + 16, u: S.U(s.x, s.y), schatten: .5 }); if ((s.l >>> 4) % 5 === 0) setze({ bild: 'nk-stamm', u: S.U(s.x, s.y) + 30, v: S.V(s.x, s.y) + 24, schatten: .5 }) }
    for (let y = 4; y < m - 2; y++) for (let x = 4; x < n - 2; x++) { const i = y * n + x, b = B[i], Y = y0 + y, XU = x0 + x; if (b === 99 || W[i] || k.A[i] || voll.has(i) || Y < 0 || Y >= WY - 1 || !K.nah(XU, Y, 1, 1, 4)) continue; const X = umX(XU), L = S.BIOME[S.name(b, X, Y)]?.kleinkram; if (!L || !L.length) continue;
      const z = los(X, Y, 61); let w = z % 1000, id = null; for (const e of L) if ((w -= e.dichte) < 0) { id = e.id; break } if (!id || !frei(K, XU, Y) || K.gerodet && K.gerodet(XU, Y) || K.kahl(XU + .5, Y + .5) > .25 || K.besetzt && K.besetzt(XU + .5, Y + .5)) continue;
      setze({ bild: id, u: (XU - Y) * 32 + (z >>> 20 & 7) - 3, v: (XU + Y) * 16 + 16, schatten: .5 }) } } } });
