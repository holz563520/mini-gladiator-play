// WAS DIE DATEI TUT: Bilder der Skizze als Rückfall der Globuskarte (Phase GK, Regel 11): gemalte Berge, Bäume, Orte, Wrack, Kleinkram, Äcker und die Tafeln dinge.webp, staedte.webp.
// Greift überall, wo ein Biom (biome/<name>.js) oder Baustil (orte/<stil>.js) noch nichts Eigenes mitbringt oder mit ?gk11=0 usw. abgeschaltet ist. Danach nicht mehr verschönern.
// Kerne: nur im Helferkern, Stempel einmal je Kern gemalt. Herkunft: prototypes/weltkarte-skizze und weltkarte-reiche-skizze (maler.js), unverändert. Besitzer: GK0.
(root => {
'use strict';
const GK = root.GK, { kl, h2 } = GK, rau = GK.gelaende.rau, SK = GK.skizze = { S: null, STADT: {}, KERN: {}, BAUM: {}, MAL: {}, KULTUR: {}, SCHILDER: null };
// willReadFrequently: immer im Hauptspeicher malen. Sonst wechselt der Browser mitten im Lauf zwischen Grafikkarte und Prozessor und dieselbe Kachel wird an Kanten verschieden.
const leinwand = SK.leinwand = (w, h) => { const c = new OffscreenCanvas(w, h); return [c, c.getContext('2d', { willReadFrequently: true })] };
SK.FARBE = { 2: [232, 200, 132], 3: [230, 188, 112], 4: [182, 168, 84], 5: [96, 136, 56], 6: [92, 112, 62], 7: [156, 158, 116], 8: [150, 142, 122], 9: [236, 242, 242], 12: [230, 240, 244],
  13: [128, 160, 66], 14: [212, 176, 84], 15: [166, 166, 84], 16: [60, 118, 52], 17: [76, 116, 66] };
function wrack() { const [c, g] = leinwand(60, 44); g.fillStyle = '#2f2319'; g.beginPath(); g.moveTo(4, 30); g.lineTo(52, 20); g.lineTo(46, 36); g.lineTo(14, 40); g.fill(); g.fillStyle = '#7a5a39'; g.beginPath(); g.moveTo(5, 29); g.lineTo(50, 20); g.lineTo(47, 28); g.lineTo(12, 36); g.fill(); g.fillStyle = '#513220'; for (let k = 0; k < 4; k++) g.fillRect(12 + k * 9, 30 - k * 2, 2, 8); g.save(); g.translate(28, 26); g.rotate(-.35); g.fillStyle = '#513220'; g.fillRect(-1, -24, 3, 26); g.fillStyle = '#e9ddbd'; g.beginPath(); g.moveTo(2, -22); g.lineTo(17, -18); g.lineTo(11, -13); g.lineTo(15, -7); g.lineTo(2, -5); g.fill(); g.restore(); g.fillStyle = '#c4dcdc'; g.fillRect(2, 37, 16, 2); g.fillRect(26, 40, 26, 2); g.fillRect(44, 34, 12, 2); return c }
function berg(nr, art, breit) {                    // kleines Höhenfeld, schräg von vorn gesehen, Licht von links oben
  const w = 224, h = 176, [c, g] = leinwand(w, h), im = g.createImageData(w, h), D = im.data, T = 150, F = new Float32Array(w * T);
  for (let v = 0; v < T; v++) for (let x = 0; x < w; x++) {
    const X = x / w * 2 - 1, Y = v / T * 2 - 1; let s = 0, a = 1, f = 2.2;
    for (let o = 0; o < 6; o++) { const r = 1 - Math.abs(2 * rau(x / w * f + nr * 7 + 3, v / T * f + nr * 3 + 5, 1, 40 + o + nr * 9) - 1); s += a * r * r; a *= .5; f *= 2.05 }
    const d = Math.hypot(X * (breit ? 1.02 : 1.12), Y * 1.05), R = kl(1 - d, 0, 1), kuppe = Math.exp(-((X * X) * 2.2 + (Y * Y) * 3.4));
    F[v * w + x] = Math.max(0, Math.pow(R, .75) * (s / 1.9) * (.35 + .95 * kuppe));
  }
  const P = { fels: [[84, 82, 84], [182, 178, 168]], braun: [[112, 66, 44], [220, 176, 118]], huegel: [[72, 88, 46], [150, 160, 88]] }[art === 'schnee' ? 'fels' : art];
  const hh = art === 'huegel' ? 44 : 112;
  for (let x = 0; x < w; x++) { let oben = h;
    for (let v = T - 2; v > 0; v--) {
      const q = F[v * w + x]; if (q < .015) continue;
      const y = Math.floor(h - 8 - (T - v) * .36 - q * hh); if (y >= oben) continue;
      const l = F[v * w + Math.max(0, x - 2)], r = F[v * w + Math.min(w - 1, x + 2)], o = F[(v - 1) * w + x], u = F[(v + 1) * w + x];
      let L = .5 + (r - l) * 2.4 + (u - o) * -1.1; L = kl(L, 0, 1); L = Math.round(L * L * (3 - 2 * L) * 5) / 5;
      const grenze = art === 'schnee' ? .2 : art === 'fels' ? .74 : 9, sn = q - grenze + (rau(x / 9, v / 9, 1, 77) - .5) * .22 > 0 ? 1 : 0;
      const al = kl((q - .015) * 9, 0, 1);
      for (let yy = Math.max(0, y); yy < oben; yy++) { const i = (yy * w + x) * 4;
        for (let k = 0; k < 3; k++) { const f0 = P[0][k] + (P[1][k] - P[0][k]) * L, s0 = [146, 164, 190][k] + ([252, 253, 255][k] - [146, 164, 190][k]) * kl(L * 1.25, 0, 1); D[i + k] = f0 + (s0 - f0) * sn }
        D[i + 3] = 255 * al }
      oben = Math.min(oben, y);
    } }
  g.putImageData(im, 0, 0); return c;
}
function baum(art, nr) {
  const [c, g] = leinwand(28, 34), z = k => h2(nr, k, 5 + art.length);
  g.fillStyle = 'rgba(20,30,20,.35)'; g.beginPath(); g.ellipse(17, 30, 9, 3, 0, 0, 7); g.fill();
  const F = { tanne: ['#22382a', '#345640', '#527a58'], winter: ['#2f4640', '#7e9aa0', '#f4f8f8'], laub: ['#33502e', '#4c7a40', '#74a05a'], urwald: ['#1f4226', '#35682f', '#5d9044'], akazie: ['#4c5628', '#74803c', '#9aa05a'], busch: ['#4a562c', '#6c7a42', '#93a064'] }[art];
  g.fillStyle = '#4a3420'; g.fillRect(13, 22, 3, 9);
  if (art === 'tanne' || art === 'winter') { for (let k = 0; k < 4; k++) { const y = 28 - k * 6, w = 10 - k * 2 + z(k) * 1.5; g.fillStyle = F[0]; g.beginPath(); g.moveTo(14 - w, y); g.lineTo(14, y - 12); g.lineTo(14 + w, y); g.fill(); g.fillStyle = F[k > 0 ? 2 : 1]; g.beginPath(); g.moveTo(14 - w, y); g.lineTo(14, y - 12); g.lineTo(14 - w * .1, y - 1); g.fill() } }
  else if (art === 'akazie') { for (const [i, f] of F.entries()) { g.fillStyle = f; g.beginPath(); g.ellipse(14 - i * 1.5, 17 - i * 1.6, 12 - i * 3, 5 - i, 0, 0, 7); g.fill() } }
  else { const r = art === 'busch' ? .65 : art === 'urwald' ? 1.15 : 1, m = art === 'busch' ? 25 : 17; for (const [i, f] of F.entries()) for (let k = 0; k < 5; k++) { g.fillStyle = f; g.beginPath(); g.arc(14 + ((z(k) - .5) * 11 - i * 2) * r, m + ((z(k + 9) - .5) * 9 - i * 2.2) * r, (6 - i * 1.7) * r, 0, 7); g.fill() } }
  return c;
}
function ort(gr, stil) {                           // Orte wachsen mit der Größe G2 bis G7; drei Bauweisen
  const w = 170, h = 130, [c, g] = leinwand(w, h), z = k => h2(gr * 31 + k, stil.length, 9);
  const ST = { rot: { wand: '#e3cfa4', w2: '#a98d63', dach: '#b9472f', d2: '#7f2a20', mauer: '#a59c8b', m2: '#6b6459' }, sand: { wand: '#ecd29a', w2: '#b48a52', dach: '#e0be80', d2: '#a47a45', mauer: '#d3ad6e', m2: '#8f6a3c' }, nord: { wand: '#8b6a45', w2: '#573f28', dach: '#6b7076', d2: '#3f444b', mauer: '#84807a', m2: '#4d4a47' } }[stil];
  const haus = (x, y, b, hh) => { g.fillStyle = ST.w2; g.fillRect(x + b * .5, y - hh, b * .5, hh); g.fillStyle = ST.wand; g.fillRect(x - b * .5, y - hh, b, hh); g.fillStyle = '#2b1d14'; g.fillRect(x - 1.5, y - hh * .55, 3, hh * .55);
    if (stil === 'sand') { g.fillStyle = ST.dach; g.fillRect(x - b * .5, y - hh - 3, b, 4); g.fillStyle = ST.d2; g.fillRect(x + b * .1, y - hh - 3, b * .4 + b * .5, 4) }
    else { g.fillStyle = ST.dach; g.beginPath(); g.moveTo(x - b * .62, y - hh + 1); g.lineTo(x - b * .2, y - hh * 1.75); g.lineTo(x + b * .2, y - hh * 1.75); g.lineTo(x + b * .5, y - hh + 1); g.fill(); g.fillStyle = ST.d2; g.beginPath(); g.moveTo(x + b * .2, y - hh * 1.75); g.lineTo(x + b * .5, y - hh + 1); g.lineTo(x + b * 1.05, y - hh + 1); g.lineTo(x + b * .72, y - hh * 1.75); g.fill() } };
  const turm = (x, y, b, hh) => { g.fillStyle = ST.mauer; g.fillRect(x - b / 2, y - hh, b, hh); g.fillStyle = ST.m2; g.fillRect(x + b * .1, y - hh, b * .4, hh); g.fillStyle = ST.mauer; for (let k = 0; k < 3; k++) g.fillRect(x - b * .62 + k * b * .46, y - hh - 4, b * .3, 5) };
  const n = [0, 0, 3, 5, 9, 13, 18, 24][gr], rx = [0, 0, 20, 27, 38, 48, 58, 68][gr], ry = rx * .5, cx = 85, cy = 84;
  g.fillStyle = 'rgba(30,22,12,.4)'; g.beginPath(); g.ellipse(cx + 4, cy + 3, rx + 9, ry + 8, 0, 0, 7); g.fill();
  g.fillStyle = stil === 'nord' ? '#8d8268' : '#c9ad77'; g.beginPath(); g.ellipse(cx, cy, rx + 6, ry + 5, 0, 0, 7); g.fill();
  const mauer = v => { if (gr < 5) return; const m = 12; for (let k = 0; k <= m; k++) { const a = v ? Math.PI * k / m : Math.PI + Math.PI * k / m; const x = cx + Math.cos(a) * (rx + 7), y = cy + Math.sin(a) * (ry + 6); if (k < m) { const a2 = a + Math.PI / m; g.lineWidth = 9; g.strokeStyle = v ? ST.mauer : ST.m2; g.beginPath(); g.moveTo(x, y - 4); g.lineTo(cx + Math.cos(a2) * (rx + 7), cy + Math.sin(a2) * (ry + 6) - 4); g.stroke() } if (k % 3 === 0) turm(x, y + 2, 10, 20) } };
  mauer(false); const L = [];
  for (let k = 0; k < n; k++) { const a = k * 2.4 + z(1), r = Math.sqrt((k + .5) / n); L.push([cx + Math.cos(a) * r * rx * .92, cy + Math.sin(a) * r * ry * .9 + 6, 11 + z(k + 20) * 5, 8 + z(k + 50) * 4]) }
  if (gr >= 6) L.push([cx, cy + 4, 0, 0]); L.sort((a, b) => a[1] - b[1]);
  for (const e of L) if (e[2]) haus(...e); else { const y = e[1], b = gr === 7 ? 40 : 28;            // Arena als Wahrzeichen der großen Städte
    g.fillStyle = ST.w2; g.fillRect(cx - b, y - 20, b * 2, 16); g.beginPath(); g.ellipse(cx, y - 4, b, b * .4, 0, 0, 7); g.fill(); g.fillStyle = ST.wand; g.fillRect(cx - b, y - 20, b * 1.1, 16); g.beginPath(); g.ellipse(cx, y - 20, b, b * .4, 0, 0, 7); g.fill();
    g.fillStyle = '#3a2718'; for (let k = -4; k < 5; k++) g.fillRect(cx + k * b * .21 - 2, y - 11 + (1 - Math.abs(k) / 5) * 6, 4, 8); g.fillStyle = ST.w2; g.beginPath(); g.ellipse(cx, y - 20, b * .82, b * .3, 0, 0, 7); g.fill(); g.fillStyle = '#e8c47c'; g.beginPath(); g.ellipse(cx, y - 18, b * .6, b * .2, 0, 0, 7); g.fill() }
  mauer(true);
  if (gr >= 5) for (const s of gr === 7 ? [-1, 1] : [1]) { const x = cx + s * rx * .55; g.fillStyle = '#2b1d14'; g.fillRect(x, cy - ry - 34, 2, 30); g.fillStyle = '#c2272d'; g.beginPath(); g.moveTo(x + 2, cy - ry - 34); g.lineTo(x + 20, cy - ry - 28); g.lineTo(x + 2, cy - ry - 21); g.fill() }
  return c;
}
SK.stempel = () => {
  const S = SK.S = { berg: {}, baum: {}, ort: {}, wrack: wrack() };
  for (const a of ['fels', 'schnee', 'braun', 'huegel']) S.berg[a] = [0, 1, 2, 3, 4].map(k => berg(k, a, k % 2));
  for (const a of ['tanne', 'winter', 'laub', 'urwald', 'akazie', 'busch']) S.baum[a] = [0, 1, 2, 3].map(k => baum(a, k));
  for (const s of ['rot', 'sand', 'nord']) for (let g = 2; g < 8; g++) S.ort[s + g] = ort(g, s);
};
SK.DICHTE = { 3: .012, 4: .09, 5: .86, 6: .3, 7: .16, 9: .2, 13: .13, 14: .16, 15: .34, 16: .97, 17: .8 };        // Baumdichte je Biom des Erdrasters
SK.baumArt = (b, zo) => b === 9 ? 'winter' : b === 7 ? (zo <= 3 ? 'winter' : 'tanne') : b === 5 ? (zo === 4 || zo <= 3 ? 'tanne' : 'laub') : b === 16 || b === 17 ? 'urwald' : b === 14 || b === 3 ? 'akazie' : b === 15 || b === 4 || b === 6 ? 'busch' : 'laub';
function kram(g, zo, x, y, a, b) {                  // winzige Dinge: Steine, Büschel, Blumen, Dünenrippen, Knochen, Stümpfe
  const p = (c, dx, dy, w, h) => { g.fillStyle = c; g.fillRect(x + dx, y + dy, w || 1, h || 1) };
  if (zo < 3) { p('#b9ccd6', 0, 0, 4 + a * 5 | 0); p('#ffffff', 1, -1, 3); return }
  if (a < .22) { p('#605747', 0, 1, 4); p('#8b856e', 0, 0, 3); p('#cfc9ba', 1, -1, 2); return }
  if (a > .965) { p('#fcf6dc', 0, 0, 3, 2); p('#fcf6dc', 1, 2, 2); p('#2f2319', 0, 1); p('#2f2319', 2, 1); if (b > .5) { p('#e9ddbd', 5, 2, 4); p('#e9ddbd', 5, 1); p('#e9ddbd', 8, 3) } return }
  if (zo === 9) { if (a < .8) { const w = 5 + b * 9 | 0; p('#caa76b', 0, 0, w); p('#f0d99a', 1, -1, w - 2); p('#caa76b', w, 1, 3) } else { p('#5e6a32', 1, -4, 2, 5); p('#5e6a32', -1, -3, 1, 2); p('#5e6a32', 4, -2, 1, 2); p('#5e6a32', -1, -1, 6) } return }
  if (zo === 14 || zo === 3) { p('#5c5650', 0, 0, 5); p('#a69f95', 0, -1, 4); p('#d2cbbe', 1, -2, 2); if (zo === 3 && b > .5) p('#b84f36', 6, 0, 2); return }
  if (zo === 12 || zo === 13) { if (b < .5) { p('#28597a', 0, 0, 6 + a * 5 | 0, 2); p('#5390a8', 1, 0, 3) } else { p('#8b934a', 0, -4, 1, 5); p('#8b934a', 2, -3, 1, 4); p('#7a5a39', 0, -6, 1, 2) } return }
  if (b > .72 && zo !== 10) { const c = ['#e8b643', '#d86a8c', '#fcf6dc', '#e05a34', '#b46aa0'][a * 97 % 5 | 0]; p(c, 0, 0); p(c, 3, 1); p(c, 1, 3); p('#415f3b', 0, 1); p('#415f3b', 3, 2); return }
  if (b < .06) { p('#664a2f', 0, 0, 3, 2); p('#caa76b', 0, -1, 3); return }
  const c = zo === 10 || zo === 7 ? ['#8e6c42', '#e8cc70'] : ['#415f3b', '#8fab50']; p(c[0], 0, 0, 5); p(c[1], 0, -2, 1, 2); p(c[1], 2, -3, 1, 3); p(c[1], 4, -2, 1, 2);
}
function felder(g, x, y, b, G, sx, sy, land) {           // gelbe und grüne Äcker rund um Orte
  const F = ['#d8bd52', '#c9a63f', '#a8b04a', '#e0cb74', '#8c9c3e'];
  for (let k = 0; k < G + 2; k++) { const a = h2(sx, sy, 90 + k) * 6.28, r = b * (.45 + h2(sx, sy, 110 + k) * .5), w = b * (.2 + h2(sx, sy, 130 + k) * .16), h = w * .55, s = (h2(sx, sy, 150 + k) - .5) * .8;
    const fx = x + Math.cos(a) * r, fy = y + Math.sin(a) * r * .6; if (!land(fx, fy) || !land(fx + w * .6, fy) || !land(fx - w * .6, fy)) continue;
    g.save(); g.translate(fx, fy); g.transform(1, s * .5, s, 1, 0, 0); g.globalAlpha = .88; g.fillStyle = F[k % 5]; g.fillRect(-w / 2, -h / 2, w, h); g.globalAlpha = .35; g.strokeStyle = '#6b4e1c'; g.lineWidth = Math.max(.5, b / 90); for (let q = -h / 2; q <= h / 2; q += Math.max(2, h / 5)) { g.beginPath(); g.moveTo(-w / 2, q); g.lineTo(w / 2, q); g.stroke() } g.restore() }
}
SK.kram = kram; SK.felder = felder;
// Thomas, 22.12.2026: Städte und Handelswege sind wichtig, Äcker nicht. Darum keine Felder, Weiden und Weinberge mehr auf der Karte, Orte größer (je Größe G2 bis G7), Hauptstraßen und Seewege deutlich.
// ?gk1f=0 zeigt den alten Stand der Skizze (auch für den Vergleich in tests/at3-gk0.cjs).
SK.WICHTIG = GK.schalter('1f'); SK.ORTMASS = SK.WICHTIG ? [0, 0, .5, .62, .86, 1.02, 1.3, 1.6] : [0, 0, .34, .4, .56, .66, .9, 1.15]; SK.ORTRAND = [9, 4, 2, 2]; SK.ORTAB = SK.WICHTIG ? [6, 4, 3, 2] : [7, 4, 3, 2];
const KLEIN = { ruine: /-ruins|-theatre/, muehle: /-watermill/, mine: /-mine-/, leuchtturm: /-lighthouse/ };      // dafür gibt es eigene Bilder (bild/kleinbauten.webp)
const FELDBILD = /fields|pastures|vineyards|olive-grove|obstwiese|schoepfrad|cemetery/;
// Holzschilder je Zone (Startsprüche, englisch wie im Spiel), solange ein Biom keine eigenen hat
SK.SCHILDER = { 0: ['Here Be Refunds', 'Deep End. No Refunds.', 'Captain Went Down First'], 1: ['Solid Ground Until Spring', 'Tongue Removal Service'], 2: ['Mind the Snow. It Minds You.', 'Lost Boots: 41. Lost Owners: 41.'], 3: ['Scenic Nothing', 'Population: Wind'], 4: ['Turn Back. Or Do Not. Fertilizer.', 'Woodcutters Wanted. Again.', 'Trees: 900. Exits: 1.'], 5: ['Picnic at Own Funeral', 'Robbers Until Noon Only', 'Mushrooms: Try Once'], 6: ['Keep Off the Grass. It Won.', 'Formerly a Battlefield. Lovely Soil.'], 7: ['Next Shade: Your Own', 'You Are Here. Sorry.'], 8: ['Vintage: Mostly Grapes', 'Villa for Sale. Owner Included.'], 9: ['Free Sand', 'Water: Rumoured', 'Shortcut (Final)'], 10: ['Do Not Feed. You Are the Food.', 'Tall Grass, Short Visits'], 11: ['Path Closed. Path Eaten.', 'Everything Here Is Hungry'], 12: ['Slow Walkers Sink First', 'Real Estate Opportunity'], 13: ['Mind the Roots. And the Rest.', 'Low Tide, High Fees'], 14: ['Falling Rocks. Aim: Good.', 'Summit: One Way', 'Echo Paid by the Word'] };
// Bildtafeln zerlegen (einmal je Kern)
SK.laden = (stil, staedte, dinge) => {
  const D = SK.DING = {}; SK.KULTUR = stil.kultur;
    // Die großen Stadtbilder (staedte.webp, 1,4 MB) kommen nur noch mit einem Notausschalter (gk1f, gk30 bis gk32), sonst ist staedte null
    if (staedte) for (const [k, [n, w, h]] of Object.entries(stil.kultur)) { const [c, g] = leinwand(w, h); g.drawImage(staedte, -(n % 5 * 384 + ((384 - w) >> 1)), -(Math.floor(n / 5) * 384 + 384 - h)); SK.STADT[k] = c; const [e, eg] = leinwand(Math.round(w * .62), Math.round(h * .72)), ew = e.width, eh = e.height; eg.beginPath(); eg.moveTo(0, eh * .62); eg.lineTo(0, 0); eg.lineTo(ew, 0); eg.lineTo(ew, eh * .62); eg.lineTo(ew * .5, eh); eg.fill(); eg.globalCompositeOperation = 'source-in'; eg.drawImage(c, -w * .3, 0); SK.KERN[k] = e }
    for (const [k, [x, y, w, h, b]] of Object.entries(stil.dinge)) { const [c, g] = leinwand(w, h); g.drawImage(dinge, -x, -y); c.breit = b; D[k] = c }
    for (const k in stil.baum) SK.BAUM[k] = stil.baum[k].map(i => D[i]); for (const k in stil.mal) SK.MAL[k] = stil.mal[k].filter(i => !SK.WICHTIG || !FELDBILD.test(i)).map(i => { const n = SK.WICHTIG && Object.keys(KLEIN).find(q => KLEIN[q].test(i)); return n ? { klein: n } : D[i] });
  SK.stempel() };
})(typeof self !== 'undefined' ? self : globalThis);
