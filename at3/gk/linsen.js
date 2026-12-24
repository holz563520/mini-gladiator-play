// WAS DIE DATEI TUT: Kartenbrillen der Globuskarte (Phase GK, GK49): Die Reiche tragen statt ihrer Reichsfarbe Reichtum, Truppen, Leute, Kultur, Glaube, die Haltung ihres Herrn zur Arena oder den eigenen Einfluss.
// Ein Knopf „Realms“ (ersetzt auf der neuen Karte „Realms“ und „Spheres“), darüber die Auswahl und je Brille ein Kärtchen mit beschrifteter Skala und Spott. Auf der Karte steht der Wert unter jedem Banner (nie Farbe allein).
// Zahlen: im Spiel dieselbe Liste wie das Fenster „Spheres of Influence“ (weltkarte.einfluss → marktkern.js, einfluss.js), nichts wird hier neu gerechnet. Auf der Probeseite ohne Markt dieselbe Rechnung mit den Zahlen vom ersten Tag, ohne Reichtum.
//   Kultur, Herrscher: reichdaten.js. Glaube: Religionen je Ort aus dem Erdraster (weltgen.js), gewichtet nach Einwohnern. You: dieselben Plätze und Umkreise wie „Spheres“.
// Umfärben heißt: die Farbreihe der Reiche (Textur „reichFarben“, ein Punkt je Einheit) neu füllen. Keine Kachel wird neu gemalt, Grenzen und Banner bleiben. Dazu nimmt die Auflage „linse“ dem Boden die eigene Farbe, „linseDu“ malt den eigenen Einfluss in Zellen.
// Hauptkern: nur beim Wechsel, beim Rang- und beim Tageswechsel. Fehden und Bündnisse kommen als weitere Brille in BRILLEN dazu, sobald das Spiel sie rechnet (politik.js, heute nur Datenmodell).
// Für andere: k.linsen.waehle(name | 'reiche') · name() · an() · wert(u) Zahl oder null · text(u) kurz · ordnung([[u, anteil], …]) nach der Brille sortiert (GK48) · bereit(). Texte: ../sprache/gk-linsen-en.json. Notausschalter ?gk49=0. Besitzer: GK49.
if (!GK.schalter(49) || !GK.schalter(47)) GK.teil('linsen', () => ({}));
else {
GK.auflage({ name: 'linse', rang: 9, werte: k => ({ linseAn: k.linsen.an() ? 1 : 0 }),
  glsl: `uniform float linseAn;
vec3 linse(vec3 g,vec2 ort,float wasser){if(linseAn<.5||wasser>.5)return g;float l=dot(g,vec3(.3,.55,.15));return mix(vec3(l*1.03,l,l*.93)*.8+.16,g,.12);}` });
// Eigener Einfluss: Zellen wie in einfluss.js, goldenes Raster mit Rand. ort läuft um die Welt
GK.auflage({ name: 'linseDu', rang: 11, texturen: ['linseZellen'], werte: k => ({ linseDuAn: k.linsen.an() && k.linsen.name() === 'du' ? 1 : 0 }),
  glsl: `uniform sampler2D linseZellen;uniform float linseDuAn;
bool meins(ivec2 i){return texelFetch(linseZellen,ivec2((i.x%600+600)%600,clamp(i.y,0,299)),0).r>.5;}
vec3 linseDu(vec3 g,vec2 ort,float wasser){if(linseDuAn<.5||wasser>.5)return g;ivec2 i=ivec2(floor(ort));if(!meins(i))return g;
vec2 f=fract(ort),p=max(fwidth(ort),vec2(1e-6))*1.6;if(p.x>1.)p=vec2(.2);if(f.x<p.x&&!meins(i-ivec2(1,0))||f.x>1.-p.x&&!meins(i+ivec2(1,0))||f.y<p.y&&!meins(i-ivec2(0,1))||f.y>1.-p.y&&!meins(i+ivec2(0,1)))return vec3(.13,.07,.045);
float l=dot(g,vec3(.3,.55,.15));return mix(g,vec3(1.,.82,.3)*(.55+.6*l),.82);}` });

GK.teil('linsen', K => {
  const { GW, GH, N, ZF } = GK, D = () => K.reichdaten, root = window, F5 = (...a) => a.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
  // Fünf Stufen je Skala, von wenig zu viel; die Helligkeit steigt oder fällt gleichmäßig, damit sie auch ohne Farbsehen lesbar ist
  const BRILLEN = [
    { id: 'reich', zahl: 1, farben: F5('#3a2618', '#6c4426', '#a86c2c', '#e09c2a', '#ffdc3c') },      // Schlamm bis Gold
    { id: 'truppen', zahl: 1, farben: F5('#f6ecd0', '#f4c8a0', '#e6734b', '#b8351f', '#640c08') },
    { id: 'leute', zahl: 1, farben: F5('#f3e6da', '#e07c98', '#b066a0', '#7e3a70', '#451440') },
    { id: 'kultur', art: 1 }, { id: 'glaube', art: 1 },
    { id: 'arena', farben: F5('#6a2468', '#b878ac', '#efe6cc', '#ec961c', '#a3271f') },
    { id: 'du', farben: F5('#d2cbbe', '#b4a078', '#937a4c', '#6c5230', '#ffd24c') }], BEI = new Map(BRILLEN.map(b => [b.id, b])), GRAU = [150, 144, 132];
  // 24 Farben, paarweise so verschieden wie möglich, kein Blau (Blau ist Wasser). Glaube nimmt die ersten zwölf
  const BUNT = F5('#cc2c22', '#2c7c34', '#683aa0', '#e6eef0', '#e8b643', '#513220', '#d86a8c', '#b49c6c', '#5e2250', '#96ac28', '#b084c8', '#2f4a2c', '#b85b3f', '#879095', '#9c6a20', '#717c3b', '#8e2270', '#e9ddbd', '#5c5650', '#ec961c', '#8c1a10', '#b4cc6c', '#955f3f', '#8b856e');
  let T = null, brille = null, lv = -1, daten = null, nr = 0, tot = false, el = null, S = null, offen = false, treffer = -1, stand = '', standT = 0, plaetzeKey = '', bildKey = '', bildT = 0, war = '', fehler = '';
  const v = GK.v ? '?v=' + GK.v : '', js = f => fetch(GK.basis + '../' + f + v).then(r => { if (!r.ok) throw Error(f + ' fehlt'); return r.json() });
  const fuell = (s, w) => String(s).replace(/\{(\w+)\}/g, (_, a) => w[a] ?? ''), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), voll = n => Math.round(n).toLocaleString('en-US');
  const kurz = n => { const [q, e] = n >= 999500 ? [n / 1e6, 'm'] : n >= 1000 ? [n / 1e3, 'k'] : [n, '']; return (e && q < 9.95 ? q.toFixed(1).replace(/\.0$/, '') : Math.round(q)) + e };
  const karte = () => root.AT3SPIEL?.karte?.() || null, spiel = () => GK.tipps.some(t => t.art === 'spiel'), sicht = () => !spiel() || !!karte()?.gk?.()?.sicht;
  const an = () => !!brille && !!daten && daten.id === brille.id && D().da() && K.reiche.an();

  // ── Zahlen ── je Rang eine Tafel Einheit → { fl, orte, leute, reich, truppen }, gemerkt bis zum nächsten Spieltag
  let listen = new Map(), erde = null, nurDaten = new Map();
  const daten1 = f => { if (!nurDaten.has(f)) nurDaten.set(f, js(f).catch(e => { nurDaten.delete(f); throw e })); return nurDaten.get(f) };
  const lade = (f, n) => root[n] ? Promise.resolve() : new Promise((ok, nein) => { const s = document.createElement('script'); s.src = GK.basis + '../' + f + v; s.onload = ok; s.onerror = () => nein(Error(f + ' lädt nicht')); document.head.append(s) });
  const erdeLesen = () => erde ||= (async () => { await lade('weltgen.js', 'AT3WG'); const b = K.erde.welt; return root.AT3WG.ansicht(b.slice().buffer) })().catch(e => { erde = null; throw e });
  // Alle Seiten einer Stufe aus dem Marktkern, wie „Spheres“ sie zeigt. s: 0 bis 3 Ränge, 4 Orte, 5 eigener Einfluss
  const seiten = async (s, plaetze = []) => { const E = []; let r, i = 0; do { r = (await karte().einfluss({ s, sort: 'flaeche', seite: i, gross: 200, plaetze }))?.einfluss; if (!r) return null; E.push(...r.E) } while (++i < r.seiten); E.sum = r.sum; return E };
  const hatMarkt = () => spiel() && !!karte()?.einfluss;
  const rechne = async (s, plaetze) => { const A = await erdeLesen(); await lade('orte.js', 'AT3ORTE'); await lade('einfluss.js', 'AT3EINFLUSS'); const O = root.AT3ORTE, seed = K.erde.seed >>> 0, L = root.AT3EINFLUSS.liste(A, s, { plaetze, sitze: O.sitze(A), groesse: k => O.groesse(seed, A, k), leute: k => O.grundEinw(seed, A.orte[k] & 0xffffff, O.groesse(seed, A, k)) }); const E = L ? L.E : []; if (L) E.sum = root.AT3EINFLUSS.summe(L); return E };
  const liste = (s, plaetze) => { const key = s + (plaetze ? JSON.stringify(plaetze) : ''); if (!listen.has(key)) { const p = (hatMarkt() ? seiten(s, plaetze) : rechne(s, plaetze)).then(E => { if (!E) throw Error('markt'); return E }); p.catch(() => { if (listen.get(key) === p) listen.delete(key) }); listen.set(key, p) } return listen.get(key) };
  const tafel = async s => new Map((await liste(s)).map(e => [e.e ? e.e.u : e.u, e]));
  // Glaube je unterster Einheit: Religion → Zahl der Gläubigen. In höhere Ränge wird nur zusammengezählt
  let glaube = null; const gemeinden = async () => { if (glaube) return glaube; const [A, O] = await Promise.all([erdeLesen(), liste(4)]), G = new Map(), rel = A.vk.rel; for (const e of O) { const o = D().ort(e.k); if (!o || o[2] < 0) continue; let g = G.get(o[2]); if (!g) G.set(o[2], g = new Float64Array(13)); for (let q = 0; q < 3; q++) g[rel[e.k * 6 + q * 2]] += e.leute * rel[e.k * 6 + q * 2 + 1] / 100 } return glaube = G };
  // Eigene Plätze, gleiche Auswahl wie einfluss-ui.js (ohne bloß Gemerktes)
  const plaetze = () => { let L = []; try { L = root.AT3MEINEORTE?.liste?.() || [] } catch { } return L.filter(e => e.gruppe !== 'merk' && ['park', 'posten', 'ort'].includes(e.a) && isFinite(e.x) && isFinite(e.y)).slice(0, 64).map(e => ({ a: e.a, x: e.x, y: e.y })) };

  // Grenzen der fünf Stufen: Fünftel aller Gebiete dieses Rangs, auf zwei Stellen gerundet. Sie gelten für die ganze Welt und wandern beim Ziehen nicht
  const rund = x => { if (x < 10) return Math.max(1, Math.round(x)); const p = 10 ** (Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p };
  const stufen = W => { const s = [...W].sort((a, b) => a - b), G = []; for (const q of [.2, .4, .6, .8]) { const g = rund(s[Math.min(s.length - 1, Math.floor(s.length * q))]); if (g > s[0] && g <= s[s.length - 1] && !(g <= G[G.length - 1])) G.push(g) } return G };
  const jeEinheit = s => { const M = new Set(D().worte().stufen[s]); M.delete(-1); return [...M] };

  // Eine Brille ausrechnen → { id, lv, farbe: Map(u → Klasse), klassen: [{ farbe, text }], wert(u), kurz(u), lang(u) }
  const mache = async (b, s) => { const U = jeEinheit(s), o = { id: b.id, lv: s, klasse: new Map(), wert: () => null, kurz: () => '', lang: () => '' };
    if (b.zahl) { if (b.id === 'reich' && !hatMarkt()) throw Error('markt'); const M = await tafel(s), w = u => M.get(u)?.[b.id] ?? 0, G = stufen(U.map(w)), n = G.length + 1, c = i => b.farben[n > 1 ? Math.round(i * 4 / (n - 1)) : 2], R = new Map([...U].sort((x, y) => w(y) - w(x) || x - y).map((u, i) => [u, i + 1]));
      for (const u of U) o.klasse.set(u, G.filter(g => g <= w(u)).length); o.klassen = Array.from({ length: n }, (_, i) => ({ farbe: c(i), text: n < 2 ? fuell(T.alle, { n: kurz(w(U[0])) }) : i === 0 ? fuell(T.unter, { n: kurz(G[0]) }) : i === n - 1 ? fuell(T.ab, { n: kurz(G[i - 1]) }) : fuell(T.bis, { a: kurz(G[i - 1]), b: kurz(G[i]) }) })); o.grenzen = G;
      o.wert = w; o.kurz = u => kurz(w(u)); o.lang = u => fuell(T.rang, { wert: fuell(T.einheit[b.id], { n: voll(w(u)) }), n: R.get(u), von: U.length }) }
    else if (b.id === 'kultur') { const { kulturkreise: C } = await daten1('daten/kulturen.json'), k = u => D().einheit(u).kultur - 1; o.klassen = C.map((c, i) => ({ farbe: BUNT[i], text: c.en })); for (const u of U) if (k(u) >= 0) o.klasse.set(u, k(u)); o.kurz = u => C[k(u)]?.en || ''; o.lang = u => C[k(u)] ? C[k(u)].en + '. ' + C[k(u)].spruch : '' }
    else if (b.id === 'glaube') { const [{ religionen: R }, G] = await Promise.all([daten1('daten/religionen.json'), gemeinden()]), st = D().worte().stufen[s], M = new Map(); for (const [u, g] of G) { const w = st[u]; let m = M.get(w); if (!m) M.set(w, m = new Float64Array(13)); for (let i = 1; i < 13; i++) m[i] += g[i] }
      const P = new Map([...M].map(([u, m]) => { const sum = m.reduce((a, x) => a + x, 0); return [u, [...m].map((x, i) => [i - 1, sum ? x / sum * 100 : 0]).filter(x => x[1] > 0).sort((x, y) => y[1] - x[1])] })); o.klassen = R.map((r, i) => ({ farbe: BUNT[i], text: r.en })); for (const u of U) if (P.get(u)?.length) o.klasse.set(u, P.get(u)[0][0]);
      const t = ([i, n]) => fuell(T.anteil, { name: R[i].en, n: Math.round(n) }); o.anteile = u => P.get(u) || []; o.kurz = u => P.get(u)?.length ? t(P.get(u)[0]) : ''; o.lang = u => P.get(u)?.length ? P.get(u).slice(0, 3).filter(x => x[1] >= 1).map(t).join(', ') + '. ' + R[P.get(u)[0][0]].spruch : '' }
    else if (b.id === 'arena') { const h = u => D().einheit(u).herr; o.klassen = T.arena.map((t, i) => ({ farbe: b.farben[i], text: t })); for (const u of U) o.klasse.set(u, h(u).arena - 1); o.wert = u => h(u).arena; o.kurz = u => T.arena[h(u).arena - 1]; o.lang = u => fuell(T.arenaWer, { name: h(u).name, haltung: T.arena[h(u).arena - 1].toLowerCase() }) + ' ' + D().worte().arena[h(u).arena] }
    else { const P = plaetze(), W = D().worte(), Z = new Uint8Array(N * 4), Q = P.length ? await liste(5, P) : null; plaetzeKey = JSON.stringify(P); const st = W.stufen[s], ganz = new Map(), mein = new Map();
      if (P.length) { await lade('einfluss.js', 'AT3EINFLUSS'); for (const p of P) { const R = root.AT3EINFLUSS.RADIUS[p.a] || 1, cx = Math.floor(p.x / ZF), cy = Math.floor(p.y / ZF); for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (x * x + y * y <= R * R + R && cy + y >= 0 && cy + y < GH) { const i = (cy + y) * GW + GK.um(cx + x); if (W.zellen[i]) Z[i * 4] = 255 } } }
      for (let i = 0; i < N; i++) if (W.zellen[i]) { const u = st[W.zellen[i] - 1]; ganz.set(u, (ganz.get(u) || 0) + 1); if (Z[i * 4]) mein.set(u, (mein.get(u) || 0) + 1) } K.kugel.textur('linseZellen', { breite: GW, hoehe: GH, daten: Z }); o.zellen = [...mein.values()].reduce((a, x) => a + x, 0);
      const w = u => (mein.get(u) || 0) / (ganz.get(u) || 1) * 100, pr = u => w(u) >= 1 ? '' + Math.round(w(u)) : w(u).toFixed(1); o.klassen = b.farben.map((farbe, i) => ({ farbe, text: T.duStufen[i] })); for (const u of U) o.klasse.set(u, w(u) <= 0 ? 0 : w(u) < 2 ? 1 : w(u) <= 10 ? 2 : 3);
      o.wert = w; o.kurz = u => w(u) > 0 ? pr(u) + ' %' : ''; o.lang = u => w(u) > 0 ? fuell(T.duAnteil, { n: pr(u) }) : T.duNichts; const lu = K.ludus && D().bei(K.ludus, s), sum = Q && Q.sum; o.summe = sum; o.leer = !P.length;
      o.kopf = P.length ? fuell(P.length === 1 ? T.duSumme1 : T.duSummeN, { n: P.length, fl: voll(sum.fl), leute: voll(sum.leute) }) : T['du.leer'] + (lu != null && lu !== false && lu >= 0 ? ' ' + fuell(T.duLudus, { name: D().einheit(lu).name }) : '') }
    return o };

  // ── Umfärben ── nur die Farbreihe der Einheiten; ausgeschaltet steht dort wieder die Reichsfarbe
  const faerben = () => { if (!D().da()) return; const q = an() ? daten : null, key = q ? q.id : ''; if (!q && !war) return; war = key; const n = D().zahl(); if (!q) { K.kugel.textur('reichFarben', { breite: n, hoehe: 1, daten: D().farben() }); return }
    const C = new Uint8Array(n * 4); for (let u = 0; u < n; u++) { const k = q.klasse.get(u), f = k == null ? GRAU : q.klassen[k].farbe; C[u * 4] = f[0]; C[u * 4 + 1] = f[1]; C[u * 4 + 2] = f[2]; C[u * 4 + 3] = 255 } K.kugel.textur('reichFarben', { breite: n, hoehe: 1, daten: C }) };
  const hole = async () => { const b = brille, s = lv = K.reiche.rang(), n = ++nr; if (!b || !T || !D().da()) { daten = null; faerben(); zeichne(); return } if (!daten || daten.id !== b.id) zeichne(); fehler = '';
    try { const o = await mache(b, s); if (n !== nr || tot) return; daten = o } catch (e) { if (n !== nr || tot) return; daten = null; fehler = e.message === 'markt' ? T.fehlt : T.fehlt; if (e.message !== 'markt') K.mess.hinweise.push('Brille ' + b.id + ': ' + (e.message || e)) } bildKey = ''; faerben(); zeichne(); K.neu = true; K.rufe('brille', b.id) };
  const reicheAn = ja => { if (K.reiche.an() === ja) return; const kn = document.getElementById('reicheKnopf'); if (spiel() && kn) kn.click(); else K.reiche.an(ja) };      // im Spiel über den alten Knopf: merkt sich die Wahl im Browser
  const waehle = id => { const b = BEI.get(id) || null; brille = b; treffer = -1; fehler = ''; reicheAn(id !== 'aus'); if (!b) { nr++; daten = null; faerben(); zeichne(); K.neu = true; K.rufe('brille', null); return Promise.resolve() } return hole() };

  // ── Knopf, Auswahl, Kärtchen ──
  const STIL = `
.gk-linsen{--p:#e6cf9c;--p2:#c9a868;--h:#f3e3b9;--t:#2e1c0e;--t2:#5f3d23;--r:#a3271f;position:absolute;z-index:4;left:88px;bottom:calc(max(8px,env(safe-area-inset-bottom)) + var(--u,0px));color:var(--t);font:18px/1.15 ${K.schrift};pointer-events:none;user-select:none;-webkit-user-select:none;display:flex;flex-direction:column;align-items:flex-start;gap:6px}
.gk-linsen *{box-sizing:border-box}.gk-linsen [hidden],.gk-linsen[hidden]{display:none!important}.gk-linsen>*{pointer-events:auto}.gk-linsen button{font:inherit;color:inherit;border:0;border-radius:0;background:none;min-height:44px;min-width:44px;cursor:pointer;touch-action:manipulation}.gk-linsen button:focus-visible{outline:3px solid var(--r);outline-offset:-3px}
.gk-linsen .haupt{min-height:48px;padding:0 12px;background:#c09a6c;box-shadow:inset -3px -3px 0 var(--t2),inset 3px 3px 0 #f6ecd0,0 2px 0 #0e0c0b;font-size:20px;display:flex;align-items:center;gap:8px;white-space:nowrap}.gk-linsen .haupt:is([aria-expanded=true],.an){background:#f6ecd0}
.gk-linsen .haupt i{width:14px;height:14px;display:grid;grid-template-columns:7px 7px;box-shadow:0 0 0 2px var(--t)}.gk-linsen .haupt i::before{content:"";width:14px;height:14px;background:conic-gradient(#e8b643 25%,#683aa0 0 50%,#2c7c34 0 75%,#cc2c22 0)}
.gk-linsen .blatt,.gk-linsen .schild{background:var(--p);border:3px solid var(--t);box-shadow:inset 0 0 0 2px var(--p2),0 4px 0 #0006;width:min(400px,calc(100vw - 16px));margin-left:-80px}
.gk-linsen .blatt{padding:8px}.gk-linsen .kopf{display:flex;align-items:center}.gk-linsen .kopf b{font-weight:400;font-size:23px;flex:1;padding-left:6px}.gk-linsen .kopf small{font-size:18px;color:var(--t2)}.gk-linsen .x{font-size:28px;line-height:1}
.gk-linsen .wahl{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:4px}.gk-linsen .wahl button{background:var(--h);border:2px solid var(--t);text-align:left;padding:0 10px;font-size:20px}.gk-linsen .wahl button[aria-checked=true]{background:var(--t);color:var(--h)}.gk-linsen .wahl button:last-child{grid-column:1/3}
.gk-linsen .schild{padding:2px 6px 8px}.gk-linsen p{margin:0;padding:0 6px}.gk-linsen .was{color:var(--t2);margin-top:-4px}.gk-linsen .spott{color:#7d1b14;margin-top:6px}.gk-linsen .hier{margin-top:6px;min-height:21px}.gk-linsen .hier b{font-weight:400;border-bottom:2px solid var(--t2)}
.gk-linsen .skala{display:flex;margin:6px 6px 0;border:2px solid var(--t)}.gk-linsen .skala span{flex:1;height:18px}.gk-linsen .skala span+span{border-left:2px solid var(--t)}.gk-linsen .worte{display:flex;margin:2px 6px 0}.gk-linsen .worte span{flex:1;font-size:16px;text-align:center;line-height:1.05;padding:0 3px;min-width:0}
.gk-linsen .arten{display:grid;grid-template-columns:1fr 1fr;gap:3px 10px;margin:6px 6px 0;padding:0;list-style:none;font-size:17px}.gk-linsen .arten li{display:flex;gap:7px;align-items:center;min-width:0;line-height:1}.gk-linsen .arten i{width:16px;height:16px;flex:none;border:2px solid var(--t)}
@media(min-width:561px){.gk-linsen:not(.spiel)>*{margin-left:0}}
html:not([data-vbsicht=welt]) .gk-linsen.spiel.rand,html.vbWahl .gk-linsen.spiel,html.wkAn .gk-linsen.spiel{display:none}html.gkBrille :is(#reicheKnopf,#eiKnopf){display:none!important}
/* Das Textblatt des Spiels („Answers to …“) liegt unten: Das Kärtchen rückt solange nach oben und zeigt nur Name und Zahl des angetippten Lands */
@media(max-width:1400px){html.vbBlatt .gk-linsen.spiel{bottom:auto;top:calc(max(8px,env(safe-area-inset-top)) + 58px)}html.vbBlatt .gk-linsen.spiel :is(.haupt,.was,.spott,.skala,.worte,.arten){display:none}html.vbBlatt .gk-linsen.spiel .kopf{height:36px}html.vbBlatt:has(.gk-suche.fest :is(.fund,.lichter):not([hidden])) .gk-linsen.spiel{top:calc(max(8px,env(safe-area-inset-top)) + 128px)}html.vbBlatt:has(.gk-suche.fest .blatt:not([hidden])) .gk-linsen.spiel{display:none}}
.gk-linsen .weg{font:inherit;min-height:44px;padding:0 10px;border:0;background:var(--t);color:var(--h);cursor:pointer}@media(max-width:560px){.gk-linsen{font-size:17px}.gk-linsen .schild .spott{display:none}.gk-linsen .hier:has(>.rat){display:none}.gk-linsen .schild .kopf{height:38px}.gk-linsen .was{margin-top:-2px}.gk-linsen .arten{font-size:16px}}@media(max-height:480px){.gk-linsen .spott{display:none}}`;
  const bauen = () => { if (el || !T || K.o.ohneReiche || !spiel() && !K.o.rahmen) return; const st = document.createElement('style'); st.textContent = STIL; el = document.createElement('div'); el.id = 'gkLinsen'; el.className = 'gk-linsen' + (spiel() ? ' spiel' + (root.AT3VB?.an && root.AT3VB.vb2 ? ' rand' : '') : ''); el.append(st);
    el.insertAdjacentHTML('beforeend', `<section class="blatt" hidden role="dialog" aria-label="${esc(T.titel)}"><div class="kopf"><b>${esc(T.titel)}</b><button class="x" data-l="zu" aria-label="${esc(T.zu)}">×</button></div><div class="wahl" role="radiogroup">${['reiche', ...BRILLEN.map(b => b.id), 'aus'].map(i => `<button role="radio" data-b="${i}">${esc(T.namen[i])}</button>`).join('')}</div></section><section class="schild" hidden></section><button class="haupt" data-l="knopf" aria-expanded="false"><i aria-hidden="true"></i><span></span></button>`);
    (K.o.rahmen || K.cv.parentElement).append(el); S = { blatt: el.querySelector('.blatt'), schild: el.querySelector('.schild'), knopf: el.querySelector('.haupt') }; for (const n of ['pointerdown', 'pointerup', 'wheel', 'dblclick', 'touchstart']) el.addEventListener(n, e => e.stopPropagation(), { passive: true });
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.b) { oeffne(false); waehle(d.b); S.knopf.focus({ preventScroll: true }) } else if (d.l === 'knopf') oeffne(!offen); else if (d.l === 'zu') oeffne(false); else if (d.l === 'weg') waehle('reiche') });
    el.addEventListener('keydown', e => { if (e.key === 'Escape' && offen) { oeffne(false); S.knopf.focus() } e.stopPropagation() }); zeichne() };
  let wache = null; const oeffne = ja => { if (!el || offen === ja) return; offen = ja; zeichne(); if (ja) S.blatt.querySelector('[aria-checked=true]')?.focus({ preventScroll: true });
    if (ja && root.CloseWatcher && spiel()) { const w = wache = new root.CloseWatcher(); w.onclose = () => { if (wache === w) { wache = null; oeffne(false) } } } else if (!ja && wache) { const w = wache; wache = null; w.destroy() } };      // Zurück-Taste des Handys schließt zuerst die Auswahl
  const imBild = () => { const z = new Map(); for (const [u, t] of D().imBild(daten.lv)) { const k = daten.klasse.get(u); if (k != null) z.set(k, (z.get(k) || 0) + t) } return [...z].sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(x => x[0]) };
  const css = f => `background:rgb(${f})`;
  const zeichne = () => { if (!el) return; const aus = !K.reiche.an(), id = aus ? 'aus' : brille ? brille.id : 'reiche', name = T.namen[id]; S.knopf.lastChild.textContent = id === "reiche" ? T.kurz : name; S.knopf.setAttribute('aria-label', fuell(T.knopf, { name })); S.knopf.setAttribute('aria-expanded', offen); S.knopf.classList.toggle('an', !!brille && !aus);
    S.blatt.hidden = !offen; for (const b of S.blatt.querySelectorAll('[data-b]')) b.setAttribute('aria-checked', b.dataset.b === id); S.schild.hidden = offen || !brille || aus; if (S.schild.hidden) return; const q = an() ? daten : null;
    let h = `<div class="kopf"><b>${esc(name)} <small>${esc(T.je[q ? q.lv : lv] || '')}</small></b><button class="weg" data-l="weg" aria-label="${esc(T.ganzZu)}">${esc(T.weg)}</button></div><p class="was">${esc(T.was[id])}</p>`;
    if (!q) h += `<p class="hier" role="status">${esc(fehler || T.laedt)}</p>`; else { if (BEI.get(id).art) { const L = imBild(), max = K.B < 560 ? 6 : 8; h += L.length ? `<ul class="arten">${L.slice(0, max).map(k => `<li><i style="${css(q.klassen[k].farbe)}"></i>${esc(q.klassen[k].text)}</li>`).join('')}</ul>${L.length > max ? `<p class="was" style="margin-top:2px">${esc(fuell(T.mehr, { n: L.length - max }))}</p>` : ''}` : `<p class="hier">${esc(T.niemand)}</p>` }
      else h += `<div class="skala" aria-hidden="true">${q.klassen.map(c => `<span style="${css(c.farbe)}"></span>`).join('')}</div><div class="worte">${q.klassen.map(c => `<span>${esc(c.text)}</span>`).join('')}</div>`;
      if (q.kopf) h += `<p class="hier">${esc(q.kopf)}</p>`; h += `<p class="hier" role="status">${zeile()}</p>` } S.schild.innerHTML = h + `<p class="spott">${esc(T.spott[id])}</p>` };
  // Namen und Banner weichen Knopf und Kärtchen aus (K.o.frei: Flächen ohne Schrift, liest schilder.js)
  let frei = []; const freihalten = () => { const m = K.cv.getBoundingClientRect(), L = el && !el.hidden ? [S.blatt, S.schild, S.knopf].map(e => e.getBoundingClientRect()).filter(r => r.width).map(r => [r.left - m.left, r.top - m.top, r.right - m.left, r.bottom - m.top].map(Math.round)) : []; if ('' + L === '' + frei) return; K.o.frei = (K.o.frei || []).filter(r => !frei.includes(r)).concat(L); frei = L; K.neu = true };
  const zeile = () => treffer >= 0 && daten.klasse.has(treffer) ? `<b>${esc(D().einheit(treffer).name)}</b> ${esc(daten.lang(treffer))}` : `<span class="rat">${esc(T.tipp)}</span>`;
  const zeige = u => { if (u === treffer || !an()) return; treffer = u; zeichne() };

  js('sprache/gk-linsen-en.json').then(t => { if (tot) return; T = t; bauen(); if (brille) hole() }).catch(e => K.mess.hinweise.push('Brillen: ' + (e.message || e)));
  K.bedienung.beiSchliessen(() => { if (!offen) return false; oeffne(false); return true }); K.hoere(K.cv, 'pointerdown', () => oeffne(false));
  K.hoere(root, 'pointerup', e => { if (el?.contains(e.target)) e.stopPropagation() }, true);      // Tipps auf unsere Knöpfe öffnen im Spiel nicht das Textblatt (vollbild.js)
  // Der Tipp selbst geht weiter an Spiel und Leiste, hier wird nur die Zahl dazu gezeigt. Gefragt wird zuerst (höchster Rang), der erste Punkt ist der unter dem Finger
  let tippT = 0; GK.tipp('linse', 101, (k, px, py, w) => { const t = performance.now(); if (t - tippT > 60 && k === K && an()) { tippT = t; const u = w ? K.reiche.bei(w, daten.lv) : -1; zeige(u) } return false });

  return { an, waehle, name: () => brille ? brille.id : 'reiche', bereit: () => !brille || !!daten && daten.id === brille.id && daten.lv === K.reiche.rang(), daten: () => daten, oeffne, element: () => el,
    // Für reiche.js: Die Brille färbt kräftiger als das Reich, ganz nah bleibt der Boden lesbar
    stufe: () => an() ? daten.lv + 1 : 0, ton: t => an() ? GK.kl(t * 2.1, .78, .92) : t,
    wert: u => an() ? daten.wert(u) : null, text: u => an() ? daten.kurz(u) : '',
    ordnung: L => { if (!an()) return L; const Q = L.slice(), b = BEI.get(daten.id); if (!b.art) return Q.sort((x, y) => daten.wert(y[0]) - daten.wert(x[0]) || y[1] - x[1]); const Z = new Map(), k = u => daten.klasse.get(u) ?? -1; for (const [u, t] of L) Z.set(k(u), (Z.get(k(u)) || 0) + t); return Q.sort((x, y) => Z.get(k(y[0])) - Z.get(k(x[0])) || k(x[0]) - k(y[0]) || y[1] - x[1]) },
    welt() { listen.clear(); erde = glaube = null; daten = null; nr++ }, reiche() { war = '-'; listen.clear(); glaube = null; if (brille) hole(); else faerben(); zeichne() },
    schweb(x, y, w) { if (an() && w) { const u = K.reiche.bei(w, daten.lv); if (u >= 0) zeige(u) } },
    bild(t) { bauen(); if (!el) return; const da = sicht(); if (el.hidden === da) { el.hidden = !da; if (!da) oeffne(false) } if (spiel()) document.documentElement.classList.toggle('gkBrille', da);
      const R = K.leiste?.rand?.() || [0, 0]; if (el.dataset.u !== '' + R[1]) { el.dataset.u = R[1]; el.style.setProperty('--u', (R[1] ? R[1] + (spiel() ? 0 : 60) : spiel() ? 0 : 6) + 'px') }
      const aus = !K.reiche.an(); if (el.dataset.aus !== '' + aus) { el.dataset.aus = aus; faerben(); zeichne() } freihalten(); if (!brille || aus || !da) return;
      if (K.reiche.rang() !== lv && !K.bedienung.unterwegs()) { treffer = -1; hole() }
      // Neuer Spieltag oder neuer Besitz: neu holen, die alte Färbung bleibt so lange stehen
      if (t - standT > 2000) { standT = t; const s = hatMarkt() ? '' + (K.o.markt?.stand?.() ?? '').split(':')[1] : '', p = brille.id === 'du' ? JSON.stringify(plaetze()) : plaetzeKey; if (stand !== s) { const erst = stand === ''; stand = s; if (!erst) { listen.clear(); glaube = null; hole() } } else if (p !== plaetzeKey) hole() }
      // Arten im Bild: nur wenn die Karte ruht, höchstens dreimal je Sekunde
      if (an() && BEI.get(daten.id).art && !offen && t - bildT > 330 && !K.bedienung.zieht() && !K.bedienung.unterwegs()) { bildT = t; const k = [K.lage.k.x, K.lage.k.y, K.lage.k.z, K.B, K.H].join(); if (k !== bildKey) { bildKey = k; zeichne() } } },
    // Der Wert unter jedem Banner: kleines Brett mit Farbfleck
    beschriften(g) { if (!an()) return; g.font = '16px ' + K.schrift; g.textBaseline = 'middle'; g.textAlign = 'left'; for (const b of K.reiche.bannerListe()) { const s = daten.kurz(b.u), k = daten.klasse.get(b.u); if (!s || k == null) continue; const w = Math.ceil(g.measureText(s).width) + 30, x = Math.round(b.x - w / 2), y = Math.round(b.r[3]) + 1; if (!K.schilder.platz([x, y, x + w, y + 22], 21)) continue;
      g.fillStyle = '#1f140b'; g.fillRect(x, y, w, 22); g.fillStyle = '#4a3220'; g.fillRect(x + 2, y + 2, w - 4, 18); g.fillStyle = '#c9a868'; g.fillRect(x + 5, y + 5, 12, 12); g.fillStyle = `rgb(${daten.klassen[k].farbe})`; g.fillRect(x + 6, y + 6, 10, 10); g.fillStyle = '#fbeec6'; g.fillText(s, x + 22, y + 12) } },
    aus() { tot = true; nr++; el?.remove(); wache?.destroy(); if (spiel()) document.documentElement.classList.remove('gkBrille') } } });
}
