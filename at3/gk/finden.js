// WAS DIE DATEI TUT: Zurechtfinden auf der Globuskarte im Spiel (Phase GK, GK54, Bedienprobe): Knöpfe −, + und „World“ mit der Angabe, wo man ist, auf allen Stufen · Weg aus dem Ludus zurück zur Karte · die Karte mit der Tastatur.
// „World“ schließt alles, stellt den Rang auf „Auto“ und fliegt zum ganzen Globus: von überall ein Tipp zum Ausgangspunkt. „World map“ steht im Ludus neben dem Menü, dort liegt nie eine Karte darunter.
// Tastatur: Pfeile schieben, + und − eine Stufe (auch über 1/16 hinaus), Pos1 = World, F oder / = Find, mit Tab auf die Karte zeigt ein Fadenkreuz die Mitte, Enter tippt dort. Felder, Leiste und Listen behalten ihre eigenen Tasten.
// Räumt auf: Der Zoomtext des Spiels klappt nicht mehr als Karte vor die Leiste, und die Auskunft zu einem Stück Land geht zu, wenn man selbst weiterzoomt (Städte, Reisende und Fenster bleiben).
// „The Pecking Order“ hat auf der Karte nur noch das × der Karte zum Schließen; „Close“ daneben fällt weg, „Back“ erscheint erst, wenn es etwas zurückzugehen gibt (GK53).
// Greift nur über öffentliche Stellen zu (AT3SPIEL.karte(), AT3VB, k.bedienung, k.leiste, k.reiche). Viermal je Sekunde ein Blick auf die Kamera, sonst Arbeit nur beim Tippen. Nichts im Spielstand. Notausschalter ?gk54=0. Besitzer: GK54.
GK.teil('finden', K => {
  const VB = window.AT3VB, H = document.documentElement, karte = () => window.AT3SPIEL?.karte?.(); if (!GK.schalter(54) || K.o.rahmen || !window.AT3SPIEL || !VB?.an || !VB.vb2) return {};
  const { ZF, STUFEN } = GK, L = K.lage, B = K.bedienung, cv = K.cv, STADT = /^(stadt|verkehr|trupp|handelsweg|marktSchild|preisSchild|suchtSchild):/;
  const stil = document.createElement('style'); stil.textContent = `
.gk-finden{position:fixed;z-index:4;right:max(8px,env(safe-area-inset-right));bottom:calc(64px + env(safe-area-inset-bottom));display:flex;gap:6px;align-items:stretch;font:18px/1.05 ${K.schrift};pointer-events:none;user-select:none;-webkit-user-select:none}
.gk-finden button{pointer-events:auto;min-width:48px;min-height:48px;margin:0;touch-action:manipulation}.gk-finden button[data-f=rein],.gk-finden button[data-f=raus]{font-size:28px;line-height:1;padding:0}
.gk-finden p{box-sizing:border-box;margin:0;padding:4px 10px;background:#1f140be0;color:#fbeec6;border:2px solid #4a3220;display:flex;flex-direction:column;justify-content:center;max-width:260px;min-width:0}.gk-finden b{font-weight:400;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.gk-finden i{font-style:normal;font-size:16px;color:#d9bd84}
html.gkLeiste .gk-finden{right:calc(var(--gkR) + max(8px,env(safe-area-inset-right)));bottom:calc(var(--gkU) + 64px + env(safe-area-inset-bottom))}
html:not([data-vbsicht=welt]) .gk-finden,html:is(.vbWahl,.vbBlatt,.wkAn,.gkLeisteHoch) .gk-finden{display:none}
@media(max-width:760px){.gk-finden{left:8px}.gk-finden p{flex:1;max-width:none}html[data-vbsicht=welt] .gk-linsen :is(.blatt,.schild){margin-bottom:54px}}
#gkWeltKnopf{position:fixed;z-index:44;top:max(8px,env(safe-area-inset-top));left:calc(max(8px,env(safe-area-inset-left)) + 56px);min-height:48px;margin:0}
html:not([data-vbsicht=ludus]) #gkWeltKnopf,html:is(.hm,.gmvoll,.gm7voll,.vbWahl) #gkWeltKnopf,#gkWeltKnopf[hidden]{display:none}
html.vb3b.vbBlatt[data-vbsicht=welt] #leute :is(#leuteZu,#leuteZurueck:disabled){display:none}
html.vb3b[data-vbsicht=welt] #leute .kopf{flex-wrap:wrap}html.vb3b[data-vbsicht=welt] #leute .kopf button{white-space:nowrap}
#gkWelt canvas:focus{outline:none}#gkWelt canvas:focus-visible{outline:4px solid #ffd24c;outline-offset:-4px}`; document.head.append(stil);
  const el = document.createElement('div'); el.className = 'gk-finden'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Map zoom');
  el.innerHTML = '<p><b></b><i></i></p><button type="button" class="knopf" data-f="raus" aria-label="Zoom out">−</button><button type="button" class="knopf" data-f="rein" aria-label="Zoom in">+</button><button type="button" class="knopf" data-f="welt" aria-label="Close everything and show the whole world">World</button>'; document.body.append(el);
  const heim = document.createElement('button'); heim.type = 'button'; heim.id = 'gkWeltKnopf'; heim.className = 'knopf'; heim.textContent = 'World map'; heim.onclick = () => VB.zeige('welt'); document.body.append(heim);
  const [pOrt, pStufe] = [el.querySelector('b'), el.querySelector('i')];

  // ── Tun ──
  let griff = -1e9; const jetzt = () => performance.now(), zoom = n => { griff = jetzt(); karte()?.zoom(-n) };
  const welt = () => { const KA = karte(); if (!KA) return; VB.blatt(false); for (let i = 0; i < 5 && B.schliesse(); i++); K.linsen?.oeffne?.(false); K.leiste?.rang?.(-1); for (let i = 0; i < 20; i++) KA.zoom(1); griff = -1e9; zeit = 0 };
  el.onclick = e => { const f = e.target.closest('button')?.dataset.f; if (f === 'welt') welt(); else if (f) zoom(f === 'rein' ? 1 : -1) };
  K.hoere(window, 'pointerup', e => { if (el.contains(e.target) || e.target === heim) e.stopPropagation() }, true);      // für vollbild.js kein Tipp auf die Karte

  // ── Tastatur ── cv hört Pfeile schon selbst (bedienung.js), kommt aber im Spiel nie an die Reihe, solange niemand die Karte anwählt
  cv.tabIndex = 0; const schieb = (sx, sy) => { const KA = karte(), c = KA.kamera(), Z = 2 ** c.lod, a = sx / 32, b = sy / 16; KA.geh(c.x + (a + b) * Z / 2, c.y + (b - a) * Z / 2, c.lod) }, PFEIL = { ArrowLeft: [-160, 0], ArrowRight: [160, 0], ArrowUp: [0, -120], ArrowDown: [0, 120] };
  const kreuzAn = () => document.activeElement === cv && cv.matches(':focus-visible'), stoss = art => { const r = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(art, { pointerId: 9901, pointerType: 'mouse', clientX: r.left + L.mitte.x, clientY: r.top + L.mitte.y, bubbles: true, cancelable: true })) };
  K.hoere(window, 'keydown', e => { const KA = karte(), t = e.target; if (VB.ansicht !== 'welt' || VB.blatt() || !KA || e.ctrlKey || e.metaKey || e.altKey || H.classList.contains('vbWahl') || t?.closest?.('input,textarea,select,[contenteditable],[role=listbox],#vbMenu,.gk-leiste .liste,.gk-suche .blatt,.gk-linsen .blatt')) return; const sicht = !!KA.gk()?.sicht, p = PFEIL[e.key];
    if (e.key === '+' || e.key === '=') zoom(1); else if (e.key === '-' || e.key === '_') zoom(-1); else if (e.key === 'Home') welt(); else if ((e.key === '/' || e.key === 'f') && K.suche?.oeffne) K.suche.oeffne('find'); else if (p && t === cv && sicht) return; else if (p) { if (sicht) cv.dispatchEvent(new KeyboardEvent('keydown', { key: e.key })); else schieb(...p) }
    else if (e.key === 'Enter' && t === cv && sicht) { stoss('pointerdown'); stoss('pointerup') } else return; e.preventDefault(); e.stopImmediatePropagation() }, true);
  for (const a of ['focus', 'blur']) K.hoere(cv, a, () => { K.neu = true });

  // ── Wo bin ich? ── gezeigter Rang der Stufe, ab 1/1024 die Grafschaft in der Bildmitte, auch in der Pixelgrafik
  const wo = c => { if (c.globus) return ['The whole world', STUFEN[0].name]; const s = 13 - c.lod, w = [c.x / ZF, c.y / ZF], name = s > 9 ? L.nahAn() && c.lod === 0 && L.k.z > 32768 * 1.42 ? 'Under your nose' : 'On the ground' : STUFEN[s]?.name || 'Close up', D = K.reichdaten; if (!D?.da?.()) return ['', name];
    let u = -1; for (const r of s < 3 ? [1, 0] : s < 4 ? [2, 1] : [3, 2, 1]) if ((u = K.reiche.bei ? K.reiche.bei(w, r) : D.bei(w, r)) >= 0) break; return [u >= 0 ? D.einheit(u).name : K.zonen?.[(w[1] | 0) * GK.GW + (GK.um(w[0]) | 0)] ? 'Nobody’s land' : 'Open sea', name] };
  // Namen und Banner weichen unseren Knöpfen aus (K.o.frei wie in linsen.js)
  let frei = [], stand = '', lod = null, zeit = 0, leer = 0; const freihalten = () => { const m = cv.getBoundingClientRect(), N = [el, ...K.handy?.art() ? [el.firstChild] : []].map(e => e.getBoundingClientRect()).filter(r => r.width).map(r => [r.left - m.left, r.top - m.top, r.right - m.left, r.bottom - m.top].map(Math.round)); if ('' + N === '' + frei) return; K.o.frei = (K.o.frei || []).filter(q => !frei.includes(q)).concat(N); frei = N; K.neu = true };
  K.hoere(window, 'wheel', () => { griff = jetzt() }, { capture: true, passive: true }); const finger = new Set(); K.hoere(window, 'pointerdown', e => { finger.add(e.pointerId); if (finger.size > 1) griff = jetzt() }, true); for (const a of ['pointerup', 'pointercancel']) K.hoere(window, a, e => { if (finger.size > 1) griff = jetzt(); finger.delete(e.pointerId) }, true);

  return { welt: () => { stand = '' }, heim: welt, element: el, wo: () => [pOrt.textContent, pStufe.textContent],
    bild(t) { if (t - zeit < 250) return; zeit = t; if (VB.ansicht === 'ludus') { const h = !!document.querySelector('#ludus4 .l4u-kopf,#at3Start:not([hidden])'); if (heim.hidden !== h) heim.hidden = h; return }
      const KA = karte(), c = VB.ansicht === 'welt' && KA?.kamera?.(); if (!c) return; const G = KA.gk(), n = c.globus ? 13 : c.lod - (G?.flach?.() && c.lod === 0 ? Math.max(0, Math.round(Math.log2(L.k.z / 32768))) : 0), S = window.AT3SPIEL, w = wo(c), s = w.join('|'); if (s !== stand) { stand = s; pOrt.textContent = w[0]; pStufe.textContent = w[1]; pOrt.hidden = !w[0] } window.AT3HIMMELANLASS?.sicht?.();      /* „Sky“ und „Arenas“ stehen an derselben Stelle, nie beide */ freihalten();
      if (VB.blatt() && !H.classList.contains('wkAn') && S?.mission?.phase !== 'sucht') { const o = VB.weltkarten?.offen() || []; const fern = G?.sicht && !G.flach?.(); leer = fern && !o.length ? leer + 1 : 0; if (leer > 1 || fern && '' + o === 'weltInfo' || lod !== null && n !== lod && jetzt() - griff < 1500 && o.length && o.every(i => ['karte', 'weltInfo', 'nahKarte'].includes(i)) && !STADT.test(S?.angetippt || '')) VB.blatt(false) } lod = n },
    beschriften(g) { if (!kreuzAn() || !karte()?.gk()?.sicht) return; const { x, y } = L.mitte; for (const [f, b] of [['#1e120a', 7], ['#ffd24c', 3]]) { g.strokeStyle = f; g.lineWidth = b; g.beginPath(); for (const [a, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(x + a * 7, y + d * 7); g.lineTo(x + a * 20, y + d * 20) } g.stroke() } },
    aus() { el.remove(); heim.remove(); stil.remove() } } });
