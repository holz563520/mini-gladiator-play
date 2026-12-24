// WAS DIE DATEI TUT: Mehr Karte auf dem Handy (Phase GK, GK55, Rückmeldung zu GK53a): Leiste und Knöpfe der Globuskarte nehmen im Spiel höchstens ein Sechstel des Bilds, hochkant und quer.
// Hochkant: unten ein Streifen von 48 Punkten (wo man ist und wer dort regiert), darüber eine Reihe Knöpfe. Quer: beides in einer Zeile, die Herrscherleiste klappt erst auf Tippen rechts auf.
// „Arenas“ und „Comets“ stehen am Handy unter „Filters“ statt als eigene Knöpfe (suche.js), „Set an ambush“ heißt dort „Ambush“ (wegkarte.js). Knöpfe stehen auf allen Stufen an derselben Stelle.
// Schnittstelle: k.handy.art() → 0 (kein Handy, alles wie bisher), 1 hochkant, 2 quer. Klassen am Wurzelelement: gkHandy, dazu gkQuer. leiste.js liest STREIF. Nur im Spiel, nichts je Bild, nichts im Spielstand. Notausschalter ?gk55=0. Besitzer: GK55.
GK.teil('handy', K => {
  const VB = window.AT3VB, H = document.documentElement, STREIF = 48; if (!GK.schalter(55) || K.o.rahmen || !window.AT3SPIEL || !VB?.an || !VB.vb2) return { art: () => 0 };
  const art = () => innerWidth <= 760 && innerHeight >= innerWidth * .9 ? 1 : innerHeight <= 480 && innerWidth <= 1000 ? 2 : 0;
  // u: Unterkante der Knopfreihe · r: rechter Rand · die Gruppe − + World ist 162 breit
  const W = 'html.gkHandy[data-vbsicht=welt]', stil = document.createElement('style'); stil.textContent = `
html.gkHandy{--hS:${STREIF}px;--hU:calc(var(--hS) + 8px + env(safe-area-inset-bottom));--hL:calc(8px + env(safe-area-inset-left));--hR:calc(8px + env(safe-area-inset-right))}html.gkQuer{--hU:calc(2px + env(safe-area-inset-bottom))}
${W} :is(#arenenKnopf,#himmelKnopf){display:none!important}
${W} .gk-finden.gk-finden{left:auto;right:calc(var(--gkR,0px) + var(--hR));bottom:var(--hU);gap:6px}
${W} .gk-finden button{min-width:44px;min-height:44px;height:44px;padding:0 8px}${W} .gk-finden button[data-f=welt]{width:62px;padding:0}
${W} .gk-finden p{position:fixed;left:0;right:0;bottom:0;height:calc(var(--hS) + env(safe-area-inset-bottom));padding:0 12px env(safe-area-inset-bottom);background:#e6cf9c;color:#2e1c0e;border:0;border-top:4px solid #2e1c0e}${W} .gk-finden b{-webkit-line-clamp:1}${W} .gk-finden i{color:#5f3d23}html.gkHandy.gkLeiste .gk-finden p{display:none}
${W} #wkKnopf#wkKnopf{left:var(--hL)!important;right:auto!important;bottom:var(--hU)!important;width:88px;max-width:none;min-height:44px;height:44px;padding:0 4px;font-size:18px;line-height:.95;overflow:hidden}
${W} .gk-linsen.spiel.rand{left:calc(var(--hL) + 94px);bottom:var(--hU)}${W} .gk-linsen .haupt{min-height:44px;height:44px;padding:0 8px;font-size:18px;gap:7px;max-width:calc(100vw - 280px)}${W} .gk-linsen .haupt i{flex:none}${W} .gk-linsen .haupt span{overflow:hidden;text-overflow:ellipsis}
${W} .gk-linsen.spiel.rand :is(.blatt,.schild){margin:0 0 0 -94px}@media(max-width:379px){${W} .gk-linsen .haupt span{display:none}${W} .gk-linsen .haupt{padding:0 15px}}
html.gkQuer[data-vbsicht=welt] .gk-finden p{right:auto;width:min(400px,calc(100vw - 384px - env(safe-area-inset-left) - env(safe-area-inset-right)))}
html.gkQuer[data-vbsicht=welt] #wkKnopf#wkKnopf{left:auto!important;right:calc(var(--hR) + 270px)!important}
html.gkQuer[data-vbsicht=welt] .gk-linsen.spiel.rand{left:auto;right:calc(var(--hR) + 168px);align-items:flex-end}html.gkQuer[data-vbsicht=welt] .gk-linsen .haupt{max-width:96px}html.gkQuer[data-vbsicht=welt] .gk-linsen.spiel.rand :is(.blatt,.schild){margin:0}
html.gkQuer.gkQuerHoch[data-vbsicht=welt] :is(#wkKnopf,.gk-linsen){visibility:hidden}
html.gkHandy.vbBlatt[data-vbsicht=welt] .gk-linsen.spiel.rand{bottom:auto;left:8px;right:auto}html.gkHandy.vbBlatt[data-vbsicht=welt] .gk-linsen.spiel.rand .schild{margin:0}`; document.head.append(stil);
  const stelle = () => { const a = art(); H.classList.toggle('gkHandy', a > 0); H.classList.toggle('gkQuer', a === 2) }; stelle();
  return { art, STREIF, groesse: stelle, aus() { stil.remove(); H.classList.remove('gkHandy', 'gkQuer', 'gkQuerHoch') } } });
