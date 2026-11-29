// WAS DIE DATEI TUT: Werkzeug „Terrain“ in der Bauleiste von Arena Theory 3.0 (Schritt N11a2, Gruppe „Land“): Auswahl, Ziehen, Smooth, Vorschau mit Kosten.
// Wie 2.0 welt-bau.js (Geländewerkzeug wie RollerCoaster Tycoon Classic): Auswahl n × n Felder mit − und + (1 bis 31, so viele Ecken nimmt gelAendern höchstens),
// bei 1 × 1 wählt die Fingerlage eine Ecke, eine Kante oder das ganze Feld (Grenzen 0,28 und 0,18 wie 2.0). Mit einem Finger drücken und nach oben ziehen hebt,
// nach unten senkt, je Stufe ein Befehl gelAendern an den Weltkern (N11a1, sofort fertig; Baustelle erst mit N11a3). Antippen ohne Ziehen hält die Auswahl fest,
// dann heben und senken auch die Knöpfe ▲ und ▼ (fürs Handy, ohne genaues Ziehen). „Smooth“: Drücken oder Darüberwischen glättet die Auswahl alle 0,22 s (wie 2.0).
// Zwei Finger verschieben und zoomen die Karte wie bei allen Werkzeugen. Vorschau: Kosten für Heben und Senken bzw. Glätten fragt der Weltkern (gelPruefen,
// ändert nichts), immer nur eine Frage zugleich; die Auswahl wird auf der echten Höhe jeder Ecke gezeichnet (weltkarte.js gelRahmen).
// Kerne: Hauptkern, nur Eingabe und ein paar Linien; gerechnet wird im Weltkern (Regel 13). Wird erst geladen, wenn das Werkzeug gewählt wird.
// N11a3: Befehle planen nur (Erdbaustelle, Punktmuster auf der Karte), Arbeiter graben. Knopf „✕ Cancel“ bricht die geplante, noch nicht begonnene Erdarbeit
// in der Auswahl ab (gelAbbruch, Gold zurück). Die Auswahl steht auf der geplanten Höhe.
// Wiederverwendet: Auswahlregeln aus 2.0 welt-bau.js (landAuswahl, landZeiger, Glätten), Vorschau-Muster aus spiel.js (bauFrage), Befehl und Vorschau aus N11a1.
(function(root){
'use strict';
var WX=64*9600, WY=64*4800, MAX_N=31, GLATT_MS=220, ECKE=.28, KANTE=.18;
function umX(x){x%=WX;return x<0?x+WX:x}
// Auswahl am Weltpunkt p (Bruchteile). Gibt das Ecken-Rechteck {x,y,w,h,art} zurück (art: ecke, kante, feld, flaeche) oder null am Pol.
function auswahl(p,n){if(!p||p.y<0||p.y>=WY)return null;var tx=Math.floor(p.x),ty=Math.floor(p.y),u=p.x-tx,v=p.y-ty,R;tx=umX(tx);
 if(n===1){var E=[[0,0],[1,0],[1,1],[0,1]],c=-1,bd=ECKE;for(var i=0;i<4;i++){var d=Math.hypot(u-E[i][0],v-E[i][1]);if(d<bd){bd=d;c=i}}
  if(c>=0)R={x:tx+E[c][0],y:ty+E[c][1],w:1,h:1,art:'ecke'};
  else if(Math.min(u,1-u,v,1-v)<KANTE)R=v<KANTE?{x:tx,y:ty,w:2,h:1,art:'kante'}:u>1-KANTE?{x:tx+1,y:ty,w:1,h:2,art:'kante'}:v>1-KANTE?{x:tx,y:ty+1,w:2,h:1,art:'kante'}:{x:tx,y:ty,w:1,h:2,art:'kante'};
  else R={x:tx,y:ty,w:2,h:2,art:'feld'}}
 else{var h=(n-1)>>1;R={x:tx-h,y:ty-h,w:n+1,h:n+1,art:'flaeche'}}
 R.x=umX(R.x);if(R.y<0){R.h+=R.y;R.y=0}if(R.y+R.h>WY)R.h=WY-R.y;return R.h>0?R:null}
function gleich(a,b){return !!a&&!!b&&a.x===b.x&&a.y===b.y&&a.w===b.w&&a.h===b.h}

// o = {kern, karte, t(key, werte), info(text), gold() → Zahl|null}
function neu(o){var n=1,glatt=false,sel=null,fest=null,griff=null,festP=null,uhr=null,frage=null,laeuft=false,nr={},Z={an:false,befehle:0,fehler:null,letzt:null};
 function t(k,w){return o.t(k,w)}
 function grund(g){var k='gel.grund.'+g,s=t(k);return s===k?t('gel.grund.sonst',{g:g}):s}
 function rahmen(R,ok,hs){o.karte.gelRahmen(R?{x:R.x,y:R.y,w:R.w,h:R.h,ok:ok,hs:hs||null}:null)}
 // Vorschau: Heben und Senken (oder Glätten) für die Auswahl fragen; die jüngste Frage gewinnt
 function vorschau(R){frage=R;if(!R){rahmen(null);return}rahmen(R,null,R.hs);if(!laeuft)fragen()}
 function fragen(){var R=frage;if(!R)return;laeuft=true;var w={x:R.x,y:R.y,w:R.w,h:R.h},g=glatt;
  var L=g?[o.kern.gelPruefen(Object.assign({was:2},w))]:[o.kern.gelPruefen(Object.assign({was:0},w)),o.kern.gelPruefen(Object.assign({was:1},w))];
  Promise.all(L).then(function(E){laeuft=false;if(frage!==R||glatt!==g){if(frage)fragen();return}var a=E[0],b=E[1],hs=a&&a.hs;R.hs=hs;Z.vorschau=E;
   var vor=Z.nachricht;Z.nachricht=null;function info(x){o.info(vor?vor+' '+x:x)}      // N11a3: Meldung zum letzten Befehl vor die Vorschau
   if(!a){info(t('gel.aus'));rahmen(R,false);return}
   var ok=g?a.ok:(a.ok||(b&&b.ok));rahmen(R,ok?true:false,hs);
   if(g)info(a.ok?t('gel.vorschauGlatt',{g:a.kosten,n:a.ecken.length/4}):grund(a.grund));
   else info((a.ok?t('gel.heben',{g:a.kosten}):t('gel.hebenNein',{w:grund(a.grund)}))+' · '+(b&&b.ok?t('gel.senken',{g:b.kosten}):t('gel.senkenNein',{w:grund(b?b.grund:'off')})))})}
 function senden(R,was){if(!R)return;var id=o.kern.befehl('gelAendern',{x:R.x,y:R.y,w:R.w,h:R.h,was:was});nr[id]=was;Z.befehle++;Z.letzt=id}
 function glattAn(){glattAus();senden(sel,2);uhr=setInterval(function(){if(griff&&!griff.stopp)senden(sel,2)},GLATT_MS)}
 function glattAus(){if(uhr){clearInterval(uhr);uhr=null}}
 // Ereignisse der Karte (weltkarte.js Form „gelaende“)
 function gel(e){if(e.typ==='zeig'){if(griff||fest)return;var R=auswahl(e.p,n);if(!gleich(R,sel)){sel=R;vorschau(R)}return}
  if(e.typ==='griff'){sel=auswahl(e.p,n);fest=null;if(!sel){vorschau(null);return}griff={n:0,stopp:false,p:e.p};vorschau(sel);if(glatt)glattAn();return}
  if(e.typ==='zug'){if(!griff)return;if(glatt){var R2=auswahl(e.p,n);if(R2&&!gleich(R2,sel)){sel=R2;vorschau(R2)}return}   // Smooth: Wischen bewegt die Auswahl
   if(griff.stopp)return;while(griff.n<e.n){senden(sel,0);griff.n++}while(griff.n>e.n){senden(sel,1);griff.n--}return}
  if(e.typ==='los'){glattAus();var war=griff;griff=null;if(!war||e.ab)return;
   if(!e.zog&&!glatt){fest=sel;festP=war.p;o.info(t('gel.fest'));vorschau(sel);return}   // Antippen: Auswahl bleibt für ▲ ▼
   vorschau(sel);return}
  if(e.typ==='weg'){glattAus();griff=null;return}}
 // Ergebnis vom Weltkern (Nachricht gel, meld je Befehl)
 function beiGel(d){var M=d&&d.meld||[],an=false;for(var i=0;i<M.length;i++){var m=M[i];if(nr[m.nr]==null)continue;delete nr[m.nr];an=true;
   if(!m.ok){Z.fehler=m.grund;if(m.grund!=='nothing'||!glatt){if(griff)griff.stopp=true;glattAus();o.info(m.grund==='gold'?t('gel.grund.gold',{g:m.kosten||0}):grund(m.grund))}}
   else{Z.fehler=null;if(m.abbruch)Z.nachricht=t('gel.abgebrochen',{n:m.n,g:m.zurueck});else if(m.geplant)Z.nachricht=t('gel.geplant',{n:m.n})}}      // N11a3
  if(an&&(sel||fest)){var R=fest||sel;R.hs=null;if(!Z.fehler)vorschau(R)}}
 // Knöpfe unter der Bauleiste
 function leiste(el){el.innerHTML='<div class="gelLeiste"><button class="knopf klein" data-gel="minus" aria-label="'+t('gel.kleiner')+'">−</button><b id="gelN"></b>'+
   '<button class="knopf klein" data-gel="plus" aria-label="'+t('gel.groesser')+'">+</button><button class="knopf klein" data-gel="hoch">▲ '+t('gel.knopfHoch')+'</button>'+
   '<button class="knopf klein" data-gel="runter">▼ '+t('gel.knopfRunter')+'</button><button class="knopf klein" data-gel="glatt" aria-pressed="false">≈ '+t('gel.knopfGlatt')+'</button>'+
   '<button class="knopf klein" data-gel="weg">✕ '+t('gel.knopfWeg')+'</button></div>';      // N11a3: geplante Erdarbeit in der Auswahl abbrechen
  [].forEach.call(el.querySelectorAll('[data-gel]'),function(b){b.onclick=function(){knopf(b.dataset.gel)}});zeigN(el)}
 var EL=null;function zeigN(el){EL=el||EL;if(!EL)return;var b=EL.querySelector('#gelN');if(b)b.textContent=n+' × '+n;var g=EL.querySelector('[data-gel="glatt"]');if(g)g.setAttribute('aria-pressed',glatt?'true':'false')}
 function knopf(k){if(k==='minus'||k==='plus'){n=Math.max(1,Math.min(MAX_N,n+(k==='plus'?1:-1)));zeigN();if(fest&&festP){fest=sel=auswahl(festP,n);vorschau(fest)}else o.info(t('gel.groesse',{n:n}));return}
  if(k==='glatt'){glatt=!glatt;zeigN();if(fest)vorschau(fest);else o.info(t(glatt?'gel.hilfeGlatt':'bau.hilfe.terrain'));return}
  var R=fest||sel;if(!R){o.info(t('gel.erstTippen'));return}
  if(k==='weg'){var id=o.kern.befehl('gelAbbruch',{x:R.x,y:R.y,w:R.w,h:R.h});nr[id]=3;Z.befehle++;Z.letzt=id;return}      // N11a3
  if(glatt){senden(R,2);return}senden(R,k==='hoch'?0:1)}
 function aus(){glattAus();griff=null;fest=null;sel=null;frage=null;rahmen(null);if(EL)EL.innerHTML='';EL=null;Z.an=false}
 Z.an=true;
 return{gel:gel,beiGel:beiGel,leiste:leiste,aus:aus,knopf:knopf,zustand:Z,groesse:function(v){if(v!=null){n=Math.max(1,Math.min(MAX_N,v|0));zeigN()}return n},
  glatt:function(v){if(v!=null){glatt=!!v;zeigN()}return glatt},auswahl:function(){return fest||sel}}}

var TW={neu:neu,auswahl:auswahl,MAX_N:MAX_N,GLATT_MS:GLATT_MS};
if(typeof module!=='undefined'&&module.exports)module.exports=TW;else root.AT3TERRAIN=TW;
})(typeof self!=='undefined'?self:this);
