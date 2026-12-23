// WAS DIE DATEI TUT: VB3c Karten unter Tage, Kampffragen und alle übrigen Fenster als Karte (VOLLBILD_FAHRPLAN.md): unten, quer und am PC rechts, wie im Ludus (VB3a) und auf der Weltkarte (VB3b).
// Waffenkammer, Cage 'Em All, Bilder der Maler, Fundbüro, Bogner, Hühnerfrau, Hinterhalt, Plunder und Night Work melden sich hier an: vollbild-karten.js schließt damit die alte Karte, sobald eine neue aufgeht.
// Die Fenster selbst bleiben, wie sie sind, Aussehen in vollbild.css (html.vb3c). Das Spielfeld lebt darunter weiter. Tippen auf leeren Boden schließt (unter Tage auch), auf der Weltkarte jedes Tippen auf die Karte.
// Eine Frage des Spiels (.arena-frage: Kampf, Überfall, Turnier …) deckt offene Karten nur zu, nach der Antwort stehen sie wieder da. Seiten, die den Schirm füllen sollen, bleiben so:
// Kampf wählen und Arenaliste (AW2, AW4), Turnier, der Kampf selbst, Fernrohre, Hammerstuhl. Nichts je Bild, nichts im Spielstand. Notausschalter ?vb3c=0 (oder ?vb3=0, ?vb2=0, ?vb=0).
(function(){'use strict';
var VB=window.AT3VB,d=document,H=d.documentElement,K=VB&&VB.karten;
if(!K||!K.dazu||/[?&]vb3c=0\b/.test(location.search))return;
H.classList.add('vb3c');
var $=function(id){return d.getElementById(id)},UNTEN='#ludus4 .l4u .l4rahmen>.l4karte',GROSS='#awF,#trF';
function ruf(g,f){return function(){var a=window[g];if(a&&a[f])a[f]()}}
function kreuz(e){var b=e.querySelector('.l4zu');if(b)b.click();if(e.isConnected&&e.classList.contains('l4karte')&&!e.hidden)e.hidden=true}
var FENSTER=[['#wk4',ruf('AT3WAFFENLISTE','zu')],['#ce4',ruf('L4ALBUM','zu')],['#ml4',ruf('L4MALERKARTE','zu')],['#td7',ruf('L4FUNDKARTE','zu')],['#wlV',ruf('AT3WEGVERSTECK','schliessen')],
 ['#rwF',ruf('AT3RAUBWAHL','schliessen')],['#nbF',ruf('AT3NACHTBUCH','schliessen')],['body>.huh',function(e){var b=e.querySelector('.huh-x');if(b)b.click();else e.remove()}],['#ludus4 .l4bog',kreuz],[UNTEN,kreuz]];
FENSTER.forEach(function(f){K.dazu(f[0],f[1])});
function offen(){return FENSTER.map(function(f){return d.querySelector(f[0])}).filter(function(e){return e&&!e.hidden})}
function fensterZu(){offen().forEach(K.schliesse)}

// Unter Tage: eigene Karte und eigene Leinwand, beide entstehen mit jedem Abstieg neu
window.addEventListener('ludus4u:auf',function(){K.zu();var e=d.querySelector(UNTEN),cv=d.querySelector('#ludus4 .l4u .l4cv'),x=0,y=0,vor=null;K.beobachte(e);if(!cv)return;
 cv.addEventListener('pointerdown',function(ev){x=ev.clientX;y=ev.clientY;vor=offen()[0]||null},true);
 cv.addEventListener('pointerup',function(ev){var v=vor,I=window.L4U&&L4U.instanz&&L4U.instanz();vor=null;if(!v||!I||!I.treffer||Math.abs(ev.clientX-x)+Math.abs(ev.clientY-y)>=8)return;var r=cv.getBoundingClientRect(),p=I.welt(ev.clientX-r.left,ev.clientY-r.top);if(!I.treffer(p.x,p.y)&&!v.hidden)K.schliesse(v)},true)});
window.addEventListener('ludus4u:zu',fensterZu);

// Weltkarte: ein Fenster liegt an der Stelle der Karte, sie ist solange weg (html.vbZiel wie bei „Deal with it“). Antippen der Weltkarte schließt es
var px=0,py=0;d.addEventListener('pointerdown',function(e){px=e.clientX;py=e.clientY},true);
d.addEventListener('pointerup',function(e){if(VB.ansicht==='welt'&&e.target===$('weltCv')&&Math.abs(e.clientX-px)+Math.abs(e.clientY-py)<8)fensterZu()},true);
var sicht=VB.ansicht;new MutationObserver(function(){if(VB.ansicht===sicht)return;sicht=VB.ansicht;fensterZu()}).observe(H,{attributes:true,attributeFilter:['data-vbsicht']});

// Was gerade oben liegt, merkt sich html: vbFrage = das Spiel fragt etwas, vbZiel = Weltkarten-Karte verdeckt. Seiten über den ganzen Schirm räumen vorher auf
var gross=false,wlv=null;
function stand(){var f=!!d.querySelector('body>.arena-frage'),g=!!d.querySelector(GROSS);H.classList.toggle('vbFrage',f);H.classList.toggle('vbZiel',f||!!d.querySelector('#rwF,#nbF,#wlV:not([hidden])'));
 if(g&&!gross)K.zu();gross=g;var w=$('wlV');if(w&&w!==wlv){wlv=w;B.observe(w,{attributes:true,attributeFilter:['hidden']})}}
var B=new MutationObserver(stand);B.observe(d.body,{childList:true});
})();
