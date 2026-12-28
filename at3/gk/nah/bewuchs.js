// WAS DIE DATEI TUT: Bäume, Büsche und Waldkram der neuen Nahansicht (Phase NK). Grundfassung aus NK2a nach dem freigegebenen Musterstück: auf denselben Feldern wie heute (natur.js), Bilder der Kartei, Kronen im Ton von 1/16.
// Läuft im Bildkern (maler.js). Notausschalter ?nk4=0 (kein Bewuchs). Besitzer: NK4 (Kronendach in 1/8, Rodung rund um alles Gebaute, Tiefenbild).
AT3NAH.teil('bewuchs', S => { 'use strict';
const { NAT, WELT, WY, los, umX, TONVON } = S, FASSUNG = new Set(['baum-eiche-skizze', 'baum-buche', 'baum-birke', 'baum-tanne', 'baum-pappel']);
return {
  stehend(K, setze) { const { n, m, B, W, H, T, x0, y0 } = K, h = i => S.stufe(H[i]), E = 8;
    for (let y = E - 4; y < m - 2; y++) for (let x = E - 4; x < n - 2; x++) { const i = y * n + x, b = B[i], Y = y0 + y; if (b === 99 || W[i] || !NAT.DICHTE[b] || Y < 0 || Y >= WY - 1) continue; const XU = x0 + x; if (!K.nah(XU, Y, 1, 1, 5)) continue;
      const X = umX(XU), a = h(i), c = h(i + 1), d = h(i + n), e = h(i + n + 1), t = NAT.art(WELT.seed, X, Y, b, 0, Math.max(a, c, d, e) - Math.min(a, c, d, e)); if (t < 0 || !K.frei(XU, Y)) continue; if (K.gerodet && K.gerodet(XU, Y)) continue;
      const vs = NAT.versatz(WELT.seed, X, Y), u = (XU - Y) * 32 + vs[0], v = (XU + Y) * 16 + 16 + vs[1], id = NAT.ARTEN[t]; if (!NAT.baum(t)) { setze({ bild: id, u, v, schatten: .6, ton: id === 'fels-block' ? 8 : 0 }); continue }
      const z = FASSUNG.has(id) ? los(X, Y, 5) % 7 : 0, ton = TONVON[T[i]]; let f = z < 4 ? '' : '-' + 'abc'[z - 4]; if (id === 'baum-buche' && f === '-c' || id === 'baum-birke' && f === '-b') f = ''; setze({ bild: id + f, u, v, ton: b !== 5 ? 0 : id === 'baum-tanne' && ton > 5 ? 1 : ton }) } },
  // Kleinkram der Biome auf freien Feldern: umgestürzte Stämme, bemooste Steine, Farn, Wurzelstöcke
  klein(K, setze) { if (K.st < 10) return; const { n, m, B, W, x0, y0 } = K; for (let y = 4; y < m - 2; y++) for (let x = 4; x < n - 2; x++) { const i = y * n + x, b = B[i], Y = y0 + y, XU = x0 + x; if (b === 99 || W[i] || Y < 0 || Y >= WY - 1 || !K.nah(XU, Y, 1, 1, 4)) continue; const X = umX(XU), L = S.BIOME[S.name(b, X, Y)]?.kleinkram; if (!L || !L.length) continue;
    const z = los(X, Y, 61); let w = z % 1000, id = null; for (const e of L) if ((w -= e.dichte) < 0) { id = e.id; break } if (!id || !K.frei(XU, Y) || K.gerodet && K.gerodet(XU, Y) || K.kahl(XU + .5, Y + .5) > .25 || K.besetzt && K.besetzt(XU + .5, Y + .5)) continue;
    const q = [0, 1, n, n + 1].map(d => S.stufe(K.H[i + d])); if (NAT.art(WELT.seed, X, Y, b, 0, Math.max(...q) - Math.min(...q)) >= 0) continue; setze({ bild: id, u: (XU - Y) * 32 + (z >>> 20 & 7) - 3, v: (XU + Y) * 16 + 16, schatten: .5 }) } } } });
