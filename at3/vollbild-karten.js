// WAS DIE DATEI TUT: VB3a Karten statt Kästen auf dem Spielfeld (VOLLBILD_FAHRPLAN.md): Texte und Karten der Gebäude erscheinen als eine Karte unten, quer und am PC rechts, mit ×.
// Sklavenmarkt, Medicus und Warenliste schreiben weiter in ihre alten Kästen (#karte, #warenLeiste, spiel.js unverändert). Der Kasten wird für die Dauer in eine Karte auf dem Spielfeld
// umgehängt und beim Schließen genau dorthin zurückgelegt, statt dass der Sprung dorthin (scrollIntoView) auf die Weltkarte umschaltet. Fehlertexte aus #weltInfo stehen dann in der Karte.
// Höchstens eine Karte offen: Namenskarte, Tagesbericht, umgehängter Kasten und Groms Laden schließen sich gegenseitig, die zuletzt geöffnete bleibt. Tippen auf leeren Boden schließt.
// Nichts je Bild, nichts im Spielstand. Notausschalter ?vb3=0 (oder ?vb2=0, ?vb=0): wie VB2.
(function(){'use strict';
var VB=window.AT3VB,d=document,H=d.documentElement;
if(!VB||!VB.an||!VB.vb2||/[?&]vb3a?=0\b/.test(location.search))return;
H.classList.add('vb3');
var $=function(id){return d.getElementById(id)},dock=null,leib=null,meld=null,GAST=null,platz=null,tippT=-1e9,beob=null,MELDE_MS=6000,MEHR=[];      // MEHR: weitere Fenster aus vollbild-fenster.js (VB3c), {sel, zu}
function feld(){var c=$('l4Cv');return c&&c.parentNode}
function namens(){var f=feld();return f&&f.querySelector(':scope>.l4karte')}

// ── Umgehängter Kasten ──
function bauen(){if(dock)return dock;var f=feld();if(!f)return null;dock=d.createElement('div');dock.id='vbKarte';dock.hidden=true;dock.setAttribute('role','dialog');dock.setAttribute('aria-label','Details');
 dock.innerHTML='<button type="button" class="l4zu" aria-label="Close">×</button><p class="satz" role="status" hidden></p><div class="vbLeib"></div>';leib=dock.querySelector('.vbLeib');meld=dock.querySelector('.satz');
 dock.querySelector('.l4zu').onclick=dockZu;dock.addEventListener('click',function(e){if(e.target.closest('.vbLeib button')){tippT=performance.now();meld.hidden=true}},true);
 f.appendChild(dock);if(beob)beobachte(dock);
 var w=$('weltInfo');if(w)new MutationObserver(function(){if(GAST&&performance.now()-tippT<MELDE_MS){meld.textContent=w.textContent;meld.hidden=!w.textContent}}).observe(w,{childList:true,characterData:true,subtree:true});
 return dock}
function darf(e){if(VB.ansicht!=='ludus'||!feld())return false;if(e.id==='warenLeiste')return true;var a=window.AT3SPIEL&&AT3SPIEL.angetippt;return e.id==='karte'&&(a==='markt'||a==='medicus')}
function dockAuf(e){if(!bauen())return false;if(GAST===e)return true;zurueck();GAST=e;platz=d.createComment('vb3');e.parentNode.insertBefore(platz,e);leib.appendChild(e);meld.hidden=true;dock.hidden=false;dock.scrollTop=0;nur(dock);return true}
function zurueck(){if(!GAST)return;var e=GAST;GAST=null;platz.parentNode.insertBefore(e,platz);platz.remove();platz=null;if(e.id==='warenLeiste'&&!e.hidden){e.hidden=true;var k=$('warenKnopf');if(k)k.setAttribute('aria-pressed','false')}}
function dockZu(){zurueck();if(dock)dock.hidden=true}

// ── Höchstens eine Karte: jede wird mit ihrem eigenen × geschlossen, so räumt jede selbst auf ──
function mehr(e){return MEHR.filter(function(m){return e.matches(m.sel)})[0]}
function alle(){var f=feld();return[namens(),f&&f.querySelector(':scope>.lb2karte'),dock,$('ws5')].concat(MEHR.map(function(m){return d.querySelector(m.sel)})).filter(function(e){return e&&!e.hidden})}
function zu(e){var m=mehr(e);if(m)m.zu(e);else if(e===dock)dockZu();else if(e.id==='ws5'){if(window.L4SCHMIEDLADEN)L4SCHMIEDLADEN.zu()}else{var b=e.querySelector('.l4zu');if(b)b.click();if(!e.hidden)e.hidden=true}}
function nur(neu){var s=$('ws5'),n=namens();if(neu===n&&n&&n.dataset.id==='forge'&&s&&!s.hidden)neu=s;      // die Schmiede öffnet Namenskarte und Laden zugleich: der Laden bleibt
 if(neu===n&&n&&MEHR.length){var q={bowyer:'#ludus4 .l4bog',armoury:'#wk4:not([hidden])'}[n.dataset.id],b=q&&d.querySelector(q);if(b)neu=b}      // ebenso Bogner und Waffenkammer (VB3c)
 alle().forEach(function(e){if(e!==neu)zu(e)})}
function alleZu(){alle().forEach(zu)}
VB.karten={offen:function(){return alle().map(function(e){return e.id||e.className.split(' ')[0]})},zu:alleZu,
 dazu:function(sel,zuFn){MEHR.push({sel:sel,zu:zuFn})},beobachte:function(e){if(beob&&e)beobachte(e)},schliesse:zu,liste:alle};

function istKarte(e){return e&&e.nodeType===1&&(e===dock||e.id==='ws5'||e===namens()||e.classList.contains('lb2karte')||!!mehr(e))}
function beobachte(e){beob.observe(e,{attributes:true,attributeFilter:['hidden'],childList:e.classList.contains('l4karte')})}
function anschliessen(){if(beob||!namens())return;
 beob=new MutationObserver(function(L){var neu=null;L.forEach(function(r){var e=r.target;[].forEach.call(r.addedNodes||[],function(n){if(istKarte(n)){beobachte(n);if(!n.hidden)neu=n}});if(istKarte(e)&&!e.hidden)neu=e});if(neu&&alle().length>1)nur(neu)});
 beob.observe(d.body,{childList:true});beob.observe(feld(),{childList:true});[namens(),feld().querySelector(':scope>.lb2karte'),$('ws5'),dock].forEach(function(e){if(e)beobachte(e)});
 // Tippen (nicht Wischen) auf leeren Boden schließt auch Laden und Kasten; die Namenskarte schließt der Kern selbst
 var cv=$('l4Cv'),x=0,y=0,vor=null;cv.addEventListener('pointerdown',function(e){x=e.clientX;y=e.clientY;vor=alle()[0]||null},true);
 cv.addEventListener('pointerup',function(e){var v=vor;vor=null;if(!v||Math.abs(e.clientX-x)+Math.abs(e.clientY-y)>=8||!window.L4||!L4.welt||!L4.treffer)return;var r=cv.getBoundingClientRect(),p=L4.welt(e.clientX-r.left,e.clientY-r.top);if(!L4.treffer(p.x,p.y)&&!v.hidden)zu(v)},true)}

// ── Alte Sprünge: auf den Kasten → Karte auf dem Spielfeld; auf eine Stelle in einer offenen Karte → nur die Karte rollt in sich ──
var sv=Element.prototype.scrollIntoView;
Element.prototype.scrollIntoView=function(){if((this.id==='karte'||this.id==='warenLeiste')&&darf(this)&&dockAuf(this))return;
 var k=VB.ansicht==='ludus'&&this.closest&&this.closest('#vbKarte,#ludus4 .l4karte');if(k&&k!==this){var a=this.getBoundingClientRect(),b=k.getBoundingClientRect();if(a.bottom>b.bottom-8)k.scrollTop+=Math.min(a.bottom-b.bottom+8,a.top-b.top-8);else if(a.top<b.top+8)k.scrollTop+=a.top-b.top-8;return}
 return sv.apply(this,arguments)};

// Verlässt man den Ludus (Weltkarte, unter Tage), liegt jeder Kasten wieder an seinem Platz
new MutationObserver(function(){if(VB.ansicht!=='ludus'){dockZu();var s=$('ws5');if(s&&!s.hidden)zu(s)}}).observe(H,{attributes:true,attributeFilter:['data-vbsicht']});
window.addEventListener('ludus4:unten',dockZu);
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&GAST)dockZu()});
var warte=setInterval(function(){anschliessen();if(beob)clearInterval(warte)},300);
})();
