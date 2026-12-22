// WAS DIE DATEI TUT: Biom „Eis und Pole“ der Globuskarte (Zone 1, Schritt GK22, aus mit ?gk22=0): Eisplatten mit Rissen, Presseis und blauen Spalten, Eiszacken, Wahrzeichen, Kleinkram, Schilder.
// Bilder: bild/eis.webp + .json, gebaut von tools/gk-tafel.cjs aus tools/gk-modelle/eis.cjs. Die Zeilen unter „stempel“ gibt die Werkstatt aus, hier werden sie nur eingefügt.
// Drei Bereiche: Vom Globus bis 1/2048 malt die Polkappe in kugel.js (Polarlage, keine Strahlen). In 1/1024 und 1/512 färbt maler.js Polareis einfarbig und fragt weder boden noch streuung:
// Dort bauen Stempel die Fläche, Risse und Spalten über „wahrzeichen“ (je Erdzelle eines), Platten über „kleinkram“. Ab 1/256 (nah.js) gilt das Bodenmuster hier.
// Aufbau: WELTKARTE_FAHRPLAN.md „Schnittstelle“. Läuft nur im Helferkern, einmal je Kachel. Besitzer: GK22.
(() => {
const { MP, h2 } = GK, N = 240, hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// Der Maler verstärkt am Ende die Farbe; weg() nimmt das vorweg, damit genau diese Tafelfarbe im Bild steht
const weg = c => { const m = (c[0] * 3 + c[1] * 6 + c[2]) / 10 * .18 - 3; return c.map(v => Math.max(0, Math.min(255, (v + m) / 1.18))) };
// Töne: 0 bis 3 Platten, hell zuerst · 4 Lichtkante · 5 Schattenkante · 6 Haarriss · 7 Riss · 8 bis 11 Spalte vom Rand zum Grund
const TOENE = ['#ffffff', '#e6eef0', '#e6eef0', '#c4dcdc', '#ffffff', '#b9ccd6', '#8fa8b8', '#86b5bd', '#5390a8', '#377191', '#28597a', '#16324a'].map(h => weg(hex(h)));
// ── Eisplatten ── Ineinander gesetzte Vielecke (Voronoi): Ebene j hat Platten von 1 / 2^j Erdzellen. Jede nähere Stufe zeigt eine feinere Ebene dazu, ältere Risse werden breiter und zu Spalten: Nichts springt.
// Raster 600 · 2^j Zellen rund um die Welt, darum keine Naht bei x = 0. Gerechnet einmal je Kachel, alles rein aus der Lage.
const TON = new Uint8Array(N * N), VX = new Float32Array(N * N), VY = new Float32Array(N * N), KORN = new Float32Array(N * N); let aS = -1, aX = 0, aY = 0;
const ebene = (j, Z) => { const g = Z / 2 ** j, P = 600 * 2 ** j, u0 = Math.floor(aX * N / g) - 2, v0 = Math.floor(aY * N / g) - 2, B = Math.ceil(N / g) + 5, X = new Float32Array(B * B), Y = new Float32Array(B * B), Q = new Float32Array(B * B);
  for (let v = 0; v < B; v++) for (let u = 0; u < B; u++) { const U = ((u0 + u) % P + P) % P, i = v * B + u; X[i] = (u0 + u + .14 + h2(U, v0 + v, 611 + j * 5) * .72) * g - aX * N; Y[i] = (v0 + v + .14 + h2(U, v0 + v, 612 + j * 5) * .72) * g - aY * N; Q[i] = h2(U, v0 + v, 613 + j * 5) }
  // je Platte bis zu acht Kanten: [Abstand der Kante vom Ursprung, Richtung x, Richtung y, Los der Kante], erst gerechnet, wenn ein Punkt in ihr liegt
  return { g, u0: u0 * g - aX * N, v0: v0 * g - aY * N, B, X, Y, Q, K: new Array(B * B), b: -1 } };
const kanten = (E, b) => { const { B, X, Y, Q } = E, L = [], bu = b % B, bv = b / B | 0; for (let q = Math.max(0, bv - 1); q <= Math.min(B - 1, bv + 1); q++) for (let p = Math.max(0, bu - 1); p <= Math.min(B - 1, bu + 1); p++) { const i = q * B + p; if (i === b) continue; const dx = X[i] - X[b], dy = Y[i] - Y[b], l = Math.hypot(dx, dy); L.push(((X[i] + X[b]) * dx + (Y[i] + Y[b]) * dy) / 2 / l, dx / l, dy / l, (Q[i] + Q[b]) * 7.31 % 1) } return E.K[b] = Float64Array.from(L) };
// Nächster Rand der Platte, in der der Punkt liegt: a = Abstand in Punkten, q = Los der Platte, k = Los der Kante, nx, ny = Richtung zum Nachbarn. Meist liegt der Punkt in derselben Platte wie der vorige
const R = { a: 0, q: 0, k: 0, nx: 0, ny: 0 };
const naechste = (L, x, y) => { let a = 1e6, m = 0; for (let i = 0; i < L.length; i += 4) { const d = L[i] - x * L[i + 1] - y * L[i + 2]; if (d < a) { a = d; m = i } } R.a = a; R.nx = L[m + 1]; R.ny = L[m + 2]; R.k = L[m + 3]; return a };
const rand = (E, x, y) => { if (E.b < 0 || naechste(E.K[E.b], x, y) < 0) { const { g, B, X, Y } = E, u = Math.floor((x - E.u0) / g), v = Math.floor((y - E.v0) / g); let b = 0, d = 1e12; for (let q = v - 1; q <= v + 1; q++) for (let p = u - 1; p <= u + 1; p++) { const i = q * B + p, e = (X[i] - x) ** 2 + (Y[i] - y) ** 2; if (e < d) { d = e; b = i } } E.b = b; naechste(E.K[b] || kanten(E, b), x, y) } R.q = E.Q[E.b] };
const kachel = st => { const Z = MP[st], G = GK.gelaende, x0 = aX * N / Z, y0 = aY * N / Z, E = []; for (let j = Math.min(0, st - 6); j <= st - 4; j++) E.push(ebene(j, Z));
  G.rauFeld(VX, N, N, x0, y0, 1 / Z, Z / 16, 621); G.rauFeld(VY, N, N, x0, y0, 1 / Z, Z / 16, 622); G.rauFeld(KORN, N, N, x0, y0, 1 / Z, Z / 4, 623);
  // Licht von links oben im Bild. Ab 1/128 ist die Karte um 45° gedreht, „links oben“ ist dort Westen
  const t = GK.weich(0, 1, (st - 3) / 2) * Math.PI / 4, lx = -Math.cos(Math.PI / 4 - t), ly = -Math.sin(Math.PI / 4 - t);
  for (let y = 0, o = 0; y < N; y++) for (let x = 0; x < N; x++, o++) { const X = x + .5 + (VX[o] - .5) * 9, Y = y + .5 + (VY[o] - .5) * 9; let ton = -1, hell = 0;
    for (let e = 0; e < E.length && ton < 6; e++) { rand(E[e], X, Y); const g = E[e].g, a = R.a, seite = R.nx * lx + R.ny * ly; hell += (R.q - .5) * (e === E.length - 1 ? .7 : 1);
      const alt = Math.min(1, g / 256), spalte = R.k > .62 && g > 90, w = spalte ? 1 + alt * 3.2 + (KORN[o] - .5) * 2 : R.k < .22 ? 0 : g > 90 ? .95 : .62;       // halbe Breite; jede fünfte Kante bleibt heil
      if (a < w) { ton = !spalte ? g > 90 ? 7 : 6 : a < w * .4 ? 11 : a < w * .66 ? 10 : seite > 0 ? 8 : 9; break }
      const s = g > 90 ? 2 : 1.1; if (a < w + s && ton < 0) ton = seite > .25 ? 5 : seite < -.25 ? 4 : -1 }
    if (ton < 0) { const q = hell + (KORN[o] - .5) * .34; ton = q > .3 ? 0 : q > -.38 ? 1 : 3 } TON[o] = ton } };
const muster = (X, Y, st) => { if (st < 4) return 1;                      // vor 1/256 fragt der Maler nicht (Polareis), nur die alte Rechnung mit ?gk2=0
  let x = X - aX * N, y = Y - aY * N; if (st !== aS || x < 0 || y < 0 || x >= N || y >= N) { aS = st; aX = Math.floor(X / N); aY = Math.floor(Y / N); x = X - aX * N; y = Y - aY * N; kachel(st) } return TON[y * N + x] };
GK.biom({ zone: 1, name: 'eis', bild: true,
  boden: { toene: TOENE, muster },
  stempel: [
    { id: 'risse', mittel: 'risse-m', nah: 'risse-n', varianten: 16, breite: [2.375, 2.375, 1.8125, 1.8125], fuss: [.5, 0.5] },
    { id: 'spalte', mittel: 'spalte-m', nah: 'spalte-n', varianten: 8, breite: [2.125, 2.125, 1.375, 1.375], fuss: [.5, 0.5] },
    { id: 'schmelzsee', mittel: 'schmelzsee-m', nah: 'schmelzsee-n', varianten: 6, breite: [1.25, 1.25, 0.875, 0.875], fuss: [.5, 0.5] },
    { id: 'platte', mittel: 'platte-m', nah: 'platte-n', massstab: 'platte-g', varianten: 18, breite: [0.75, 0.75, 0.75, 0.0625], fuss: [.5, 0.5] },
    { id: 'presseis', mittel: 'presseis-m', nah: 'presseis-n', varianten: 8, breite: [2, 2, 1.625, 1.625], fuss: [.5, 0.5] },
    { id: 'zacke', nah: 'zacke-n', massstab: 'zacke-g', varianten: 12, breite: [0.5, 0.5, 0.5, 0.15625], fuss: [.5, 0.6] },
    { id: 'schiff', mittel: 'schiff-m', nah: 'schiff-n', varianten: 3, breite: [0.25, 0.25, 1.75, 1.75], fuss: [.5, 0.788] },
    { id: 'zelt', mittel: 'zelt-m', nah: 'zelt-n', varianten: 2, breite: [0.25, 0.25, 1.3125, 1.3125], fuss: [.5, 0.769] },
    { id: 'polstein', mittel: 'polstein-m', nah: 'polstein-n', varianten: 2, breite: [0.375, 0.375, 1.125, 1.125], fuss: [.5, 0.826] },
    { id: 'eisbogen', mittel: 'eisbogen-m', nah: 'eisbogen-n', varianten: 2, breite: [1.375, 1.375, 1.3125, 1.3125], fuss: [.5, 0.8] },
    { id: 'angelloch', mittel: 'angelloch-m', nah: 'angelloch-n', varianten: 2, breite: [0.25, 0.25, 1.125, 1.125], fuss: [.5, 0.667] },
    { id: 'iglu', mittel: 'iglu-m', nah: 'iglu-n', varianten: 2, breite: [0.375, 0.375, 1.1875, 1.1875], fuss: [.5, 0.7] },
    { id: 'schlitten', mittel: 'schlitten-m', nah: 'schlitten-n', varianten: 2, breite: [0.375, 0.375, 1.1875, 1.1875], fuss: [.5, 0.667] },
    { id: 'fahnen', mittel: 'fahnen-m', nah: 'fahnen-n', varianten: 3, breite: [0.375, 0.375, 1.5, 1.5], fuss: [.5, 0.778] },
    { id: 'eisblock', mittel: 'eisblock-m', nah: 'eisblock-n', varianten: 3, breite: [0.25, 0.25, 1.125, 1.125], fuss: [.5, 0.789] },
    { id: 'eisburg', mittel: 'eisburg-m', nah: 'eisburg-n', varianten: 4, breite: [1.75, 1.75, 1.625, 1.625], fuss: [.5, 0.786] },
    { id: 'splitter', mittel: 'splitter-m', nah: 'splitter-n', massstab: 'splitter-g', varianten: 5, breite: [0.25, 0.25, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'schneehaufen', mittel: 'schneehaufen-m', nah: 'schneehaufen-n', massstab: 'schneehaufen-g', varianten: 2, breite: [0.25, 0.25, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'loch', mittel: 'loch-m', nah: 'loch-n', massstab: 'loch-g', varianten: 2, breite: [0.25, 0.25, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'eiszapfen', mittel: 'eiszapfen-m', nah: 'eiszapfen-n', massstab: 'eiszapfen-g', varianten: 2, breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'spur', mittel: 'spur-m', nah: 'spur-n', massstab: 'spur-g', varianten: 2, breite: [0.25, 0.25, 0.25, 0.0625], fuss: [.5, 0.5] },
    { id: 'wimpel', mittel: 'wimpel-m', nah: 'wimpel-n', massstab: 'wimpel-g', varianten: 2, breite: [0.25, 0.25, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'stiefel', mittel: 'stiefel-m', nah: 'stiefel-n', massstab: 'stiefel-g', breite: [0.25, 0.25, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'handschuh', mittel: 'handschuh-m', nah: 'handschuh-n', massstab: 'handschuh-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'graete', mittel: 'graete-m', nah: 'graete-n', massstab: 'graete-g', varianten: 2, breite: [0.125, 0.125, 0.25, 0.0625], fuss: [.5, 0.5] },
    { id: 'laterne', mittel: 'laterne-m', nah: 'laterne-n', massstab: 'laterne-g', breite: [0.25, 0.25, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'schaufel', mittel: 'schaufel-m', nah: 'schaufel-n', massstab: 'schaufel-g', breite: [0.25, 0.25, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'pickel', mittel: 'pickel-m', nah: 'pickel-n', massstab: 'pickel-g', breite: [0.25, 0.25, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'fass', mittel: 'fass-m', nah: 'fass-n', massstab: 'fass-g', varianten: 2, breite: [0.25, 0.25, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'kufe', mittel: 'kufe-m', nah: 'kufe-n', massstab: 'kufe-g', breite: [0.125, 0.125, 0.1875, 0.04688], fuss: [.5, 0.5] },
    { id: 'flasche', mittel: 'flasche-m', nah: 'flasche-n', massstab: 'flasche-g', breite: [0.125, 0.125, 0.0625, 0.01563], fuss: [.5, 0.5] },
    { id: 'helm', mittel: 'helm-m', nah: 'helm-n', massstab: 'helm-g', breite: [0.125, 0.125, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'zungenpfahl', mittel: 'zungenpfahl-m', nah: 'zungenpfahl-n', massstab: 'zungenpfahl-g', breite: [0.25, 0.25, 0.125, 0.03125], fuss: [.5, 0.5] },
    { id: 'schaedel', mittel: 'schaedel-m', nah: 'schaedel-n', massstab: 'schaedel-g', breite: [0.25, 0.25, 0.125, 0.03125], fuss: [.5, 0.5] }
  ],
  // Nur im Nahbereich zu sehen (davor lässt der Maler auf Polareis keine Streuung zu)
  streuung: [{ id: 'zacke', abstand: [4.8, 4.8, 1.2, .3], dichte: .42, klumpen: .6, meide: ['ort', 'weg'] }],
  kueste: 'eis',
  // Die ersten zehn sind Wahrzeichen, der Rest ist die Eisfläche selbst: Risse, Spalten, Presseis und Schmelzseen
  wahrzeichen: [...['schiff', 'zelt', 'polstein', 'eisbogen', 'angelloch', 'iglu', 'schlitten', 'fahnen', 'eisblock', 'eisburg'].map(id => ({ id, dichte: .006 })), { id: 'spalte', dichte: .13 }, { id: 'presseis', dichte: .1 }, { id: 'schmelzsee', dichte: .05 }, { id: 'risse', dichte: .58 }],
  kleinkram: [['platte', .3], ['splitter', .05], ['schneehaufen', .02], ['eiszapfen', .012], ['spur', .012], ['loch', .006], ...['wimpel', 'stiefel', 'handschuh', 'graete', 'laterne', 'schaufel', 'pickel', 'fass', 'kufe', 'flasche', 'helm', 'zungenpfahl', 'schaedel'].map(id => [id, .0022])].map(([id, dichte]) => ({ id, dichte })),
  schilder: ['Solid Ground Until Spring', 'Tongue Removal Service', 'North Pole. Everything Is South.', 'The End. No Encore.', 'Mind the Gap. It Has Minded Others.', 'Expedition Returns Shortly (Year 9)', 'Ice Fishing. The Ice Is Winning.', 'Cold Beer Only', 'Do Not Knock on the Floor', 'Harbour Closed Until It Melts'] });
})();
