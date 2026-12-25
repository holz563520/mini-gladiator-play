// WAS DIE DATEI TUT: Spielfeld 4.0, zweiter Teil (SPIELFELD2_FAHRPLAN.md, Schritt SL0): Unter-Tage-Kern self.L4U im Hauptkern. Karten unter Tage zu Orten mit Abgang
// (Hall of the Dead, Armoury, Beastrium, Training Cellar, Barracks), geöffnet über den Abgang oben (L4.unten; nur wenn zu dem Ort eine Karte angemeldet ist,
// sonst bleibt der Spruch aus SF8). Jede offene Karte ist eine eigene Instanz der L4-Schnittstelle aus ludus/kern.js (L4.neu), dieselbe Zeichenschleife.
// · Öffnen: kurze Abblende (0,3 s, CSS-Deckblatt), oben Stillstand (L4.ruhe: nichts gerechnet, nichts gezeichnet; der Tagesplan L4PLAN bleibt reine Rechnung),
//   unten Vorzeichnen in Häppchen (höchstens 4 ms je Bild, Ersatzfarbe statt Lücke). Up (Knopf oder Treppe antippen) führt zurück an die Tür des Orts oben.
//   Beim Verlassen werden alle Bilder der Karte freigegeben (K.ende, eigene Leinwände auf 0 × 0); nie zwei Karten gleichzeitig im Speicher.
// · Räume: Raster 32 × 32 Weltpunkte je Feld (L4U.FELD), Typen in L4U.typen {name, w, h (Felder), male(g, {dreh, hoch}), boden(g), hoch, fy, fuss, witz, fest};
//   langer Druck (0,45 s) greift einen Raum, Ziehen verschiebt ihn im Raster, er rastet nur dort ein, wo Boden ist, kein Gang (Gehkarte 1) und kein anderer Raum liegt
//   (wie die Schmiedeteile aus SF4); fest:true (Treppe, Ausbauten aus LB/SL1) lässt sich nicht greifen. dreh 0 oder 1 (1 = gespiegelt).
// · Speicher: AT3SPIELSTAND.untenLage(karte[, liste]) = Feld spiel.l4u {<karte>: [[typ, x, y, dreh], …]}; fehlt es, ist es die Grundaufstellung; passt eine gespeicherte
//   Lage nicht (Raum unbekannt, überlappt, liegt auf dem Gang), gilt die Grundaufstellung. Ereignis at3:l4u beim Laden.
// · L4U.leute(karte): Gladiatoren, die laut L4PLAN gerade dort sind (Kaserne: schlafen mit Heim Kaserne; Trainingskeller: trainieren; Medicus), mit SF5-Bildstreifen.
// · Leistung: unten gilt dieselbe Rechnung wie oben (Regel 5): je Bild nur drawImage, Bewegtes mit eigener Bildrate, eigene Schleife (L4U.takt) nur solange die Karte läuft.
// Notausschalter ?sl0=0 (Datei wird nicht geladen, Abgänge zeigen wieder den Spruch aus SF8). Werkzeug: tools/sl-unten.cjs. Bausteine und Probekarte: unten/bausteine.js.
(function(root){
'use strict';
var L4=root.L4,D=root.document;if(!L4||!L4.neu)return;
var SUCHE=root.location&&root.location.search||'';if(/[?&]sl0=0\b/.test(SUCHE))return;
var FELD=32,BLENDE=150,LANG=450,MASS=L4.MASS;
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var jetzt=root.performance&&root.performance.now?function(){return root.performance.now()}:function(){return Date.now()};
var KARTEN={},ORT={},TYPEN={},LAGE={},K=null,OFFEN=null,UI=null,RAEUME=[],BASIS_GK=null,TAKTE=[],EIGENE=[],raf=0,tLetzt=0,greif=null,MARKE=null,ERS=null,blendUhr=0;
var M={geoeffnet:0,geschlossen:0,aufbauMs:0,offenSeit:0};
var L4U=root.L4U={FELD:FELD,typen:TYPEN,mess:M,seed:null};
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function ereignis(n,dt){var e;try{e=new root.CustomEvent(n,{detail:dt,cancelable:true})}catch(x){e={type:n,detail:dt,defaultPrevented:false}}if(root.dispatchEvent)root.dispatchEvent(e);return e}

// ── Karten ──
L4U.karte=function(d){if(!d||!d.id||!d.ort)throw new Error('L4U.karte: id und ort nötig');
 var alt=ORT[d.ort];if(d.probe&&alt&&alt!==d.id&&KARTEN[alt]&&!KARTEN[alt].probe)return KARTEN[alt];   // eine Probekarte verdrängt nie eine echte (SL4 ersetzt die Probe)
 d.w=d.w||640;d.h=d.h||480;d.grund=d.grund||[];KARTEN[d.id]=d;ORT[d.ort]=d.id;return d};
L4U.karten=function(){return Object.keys(KARTEN).map(function(k){return KARTEN[k]})};
L4U.karteVon=function(ort){return ORT[ort]?KARTEN[ORT[ort]]:null};
L4U.offen=function(){return OFFEN};
L4U.instanz=function(){return K};

// Eigene Leinwände der offenen Karte (Bildstreifen der Bausteine): werden beim Verlassen freigegeben und zählen zum Speicher
L4U.leinwand=function(w,h){var c=L4._leinwand(w,h);EIGENE.push(c);return c};
function leinwandFrei(c){var i=EIGENE.indexOf(c);if(i>=0)EIGENE.splice(i,1);c.width=c.height=0}      // BT8: Sprechblasen blieben sonst bis zum Verlassen der Etage im Speicher
L4U.speicher=function(){if(!K)return 0;var b=K.speicher();for(var i=0;i<EIGENE.length;i++)b+=EIGENE[i].width*EIGENE[i].height*4;return b};

// ── Öffnen und Schließen ──
function rahmenOben(){var cv=L4._cv&&L4._cv();return cv?cv.parentNode:null}
function cssLaden(){if(!D||D.getElementById('l4uCss'))return;var l=D.createElement('link');l.id='l4uCss';l.rel='stylesheet';l.href=BASIS+'unten.css'+(V?'?v='+V:'');D.head.appendChild(l)}
function blende(fn,sofort){var r=rahmenOben();if(sofort||!r){fn();return}
 var b=r.querySelector('.l4u-blende');if(!b){b=D.createElement('div');b.className='l4u-blende';r.appendChild(b)}
 clearTimeout(blendUhr);b.classList.add('an');blendUhr=setTimeout(function(){try{fn()}finally{b.classList.remove('an')}},BLENDE)}
L4U.oeffne=function(id,o){var d=KARTEN[id]||(ORT[id]&&KARTEN[ORT[id]]);if(!d||!rahmenOben())return false;o=o||{};
 blende(function(){aufbauen(d,o.vorab)},o.sofort);return true};      // vorab (HM6c, hauptmenue-unten.js): verdeckt öffnen und vorzeichnen, das Feld oben läuft weiter
L4U.zu=function(o){if(!OFFEN)return false;o=o||{};var d=KARTEN[OFFEN];
 blende(function(){if(!OFFEN)return;var id=OFFEN;abbauen();var ort=L4.ortVon(d.ort);if(!o.still){if(ort)L4.fokus({x:ort.tuer.x,y:ort.tuer.y});L4.ruhe(false)}M.geschlossen++;ereignis('ludus4u:zu',{id:id})},o.sofort);return true};

function aufbauen(d,vorab){var t0=jetzt();if(OFFEN)abbauen();cssLaden();
 if(L4.karteZu)L4.karteZu();if(!vorab)L4.ruhe(true);
 var r=rahmenOben();UI=D.createElement('div');UI.className='l4u'+(vorab?' hmUnten':'');UI.setAttribute('data-karte',d.id);
 UI.innerHTML='<div class="l4u-kopf"><button class="knopf klein l4u-hoch" aria-label="Up the stairs">▲ Up</button><span class="l4u-titel"><b>'+ESC(d.name||d.id)+'</b>'+
  (d.sign?' <i class="l4u-schild">“'+ESC(d.sign)+'”</i>':'')+'</span><span class="uhrKnoepfe"><button class="knopf klein l4u-raus" aria-label="Zoom out">−</button><button class="knopf klein l4u-rein" aria-label="Zoom in">+</button></span></div><div class="l4u-feld"></div>';
 r.appendChild(UI);
 var gr=d.groesse?d.groesse()||{}:{},w=Math.max(d.w,gr.w|0),h=Math.max(d.h,gr.h|0);
 K=L4.neu({w:w,h:h,ev:'ludus4u',karte:d.id,farben:d.farben||['#0b0908','#231d19'],streifen:32,bandAb:d.bandAb});   // Bodenstreifen 512 × 32: kleinere Häppchen beim Vorzeichnen
 K.karteDef=d;ausstatten(K);      // WK6: stand versehentlich im Kommentar oben, dadurch fehlten zeige und sperre unter Tage
 K.start({el:UI.querySelector('.l4u-feld'),titel:d.name,klasse:'l4u-rahmen',zoom:d.zoom||1.1,fokus:d.fokus||(d.treppe&&d.treppe.tuer)||null});
 if(vorab)K.verdeckt({ms:4,alle:12});
 UI.querySelector('.l4u-hoch').onclick=function(){L4U.zu()};UI.querySelector('.l4u-raus').onclick=function(){if(K)K.zoom(1/1.4)};UI.querySelector('.l4u-rein').onclick=function(){if(K)K.zoom(1.4)};
 if(d.boden)K.bodenMaler({id:'unten-boden',z:0,male:d.boden});
 if(d.treppe){var tr=d.treppe;K.ort({id:'stairs',name:'Stairs',sub:tr.text||'Up into the daylight. Such as it is.',sign:d.sign,rect:tr.rect,poly:tr.poly,tuer:tr.tuer,anker:tr.anker,platzhalter:false})}
 OFFEN=d.id;if(d.anmelden)d.anmelden(K,L4U);
 BASIS_GK=K.gehkarte.d.slice();RAEUME=[];
 var l=lageLesen(d.id);if(!raeumeSetzen(l)){raeumeSetzen(grund(d))}
 anbinden(K._cv());K.messNeu();M.geoeffnet++;M.offenSeit=jetzt();M.aufbauMs=jetzt()-t0;
 wecken();ereignis('ludus4u:auf',{id:d.id})}
function abbauen(){if(raf&&root.cancelAnimationFrame)root.cancelAnimationFrame(raf);raf=0;tLetzt=0;TAKTE=[];greif=null;MARKE=null;RAEUME=[];BASIS_GK=null;
 if(K)K.ende();for(var i=0;i<EIGENE.length;i++){EIGENE[i].width=EIGENE[i].height=0}EIGENE=[];ERS=null;
 if(UI&&UI.parentNode)UI.parentNode.removeChild(UI);UI=null;K=null;OFFEN=null}

// Abgang oben: L4.unten (Knopf „Go down“) öffnet die Karte, wenn zu dem Ort eine angemeldet ist; sonst das Original (Ereignis ludus4:unten, Spruch aus SF8).
// (Ein Capture-Listener reicht nicht: am window ruft Chrome die Listener in Anmeldereihenfolge, tippen.js käme zuerst.)
var untenAlt=L4.unten;
L4.unten=function(id){var o=L4.ortVon(id);if(o&&o.unten&&ORT[id]){L4U.oeffne(ORT[id]);return true}return untenAlt(id)};
if(root.addEventListener){
 root.addEventListener('ludus4u:tap',function(e){var dt=e.detail||{};if(!K||dt.karte!==OFFEN)return;
  if(dt.id==='stairs'){if(e.preventDefault)e.preventDefault();L4U.zu();return}
  var R=raumVon(dt.id);if(R&&!TYPEN[R.typ].fest)setTimeout(function(){var k=karteEl();if(!k||k.hidden||k.dataset.id!==dt.id||k.querySelector('.l4u-tipp'))return;
   var p=D.createElement('p');p.className='leise l4u-tipp';p.textContent='Long-press to move it. Nobody will thank you.';k.appendChild(p)},0)});
 root.addEventListener('at3:l4u',function(){if(K&&OFFEN&&!greif){var d=KARTEN[OFFEN];raeumeWeg();if(!raeumeSetzen(lageLesen(OFFEN)))raeumeSetzen(grund(d));K.neuZeichnen()}})}

function karteEl(){return UI&&UI.querySelector('.l4karte')}
L4U.hinweis=function(text){var k=karteEl();if(!k)return;k.innerHTML='<button class="l4zu" aria-label="Close">×</button><p>'+ESC(text)+'</p>';k.hidden=false;k.dataset.id=''};

// ── SPR4a (SPRECHBLASEN_FAHRPLAN.md): neue Blasen unter Tage. L4U.blaseNeu('spr4a') = Baustein da und ?spr4a=0 nicht gesetzt (jeder Schritt hat seinen Schalter); L4U.ruf(wer,text,{ms,ton}) = L4BLASE.sag als Zuruf auf der offenen Karte,
//    wer = Funktion → {x,y} Scheitel oder {x,y}; L4U.fluester(text) = Ton für Geister, das betonte Wort aus der Tonliste bleibt ──
L4U.blaseNeu=function(s){return !!root.L4BLASE&&!new RegExp('[?&]'+s+'=0(?![0-9])').test(root.location&&root.location.search||'')};
L4U.ruf=function(wer,text,o){o=o||{};return K&&root.L4BLASE?root.L4BLASE.sag(wer,text,{ms:o.ms>0?o.ms:0,ton:o.ton,stumm:o.stumm,wo:K,ruf:true}):null};
L4U.fluester=function(text){var t=root.L4TON&&root.L4TON.fuer?root.L4TON.fuer(text):null;return['fluester',t&&t.wort||0]};
function neuZeige(K,N,wo,text,o){var k;if(wo==null){for(k in N){N[k].zu();delete N[k]}return true}for(k in N)if(!N[k].lebt)delete N[k];
 var haus=typeof wo==='string',key=haus?wo:'p'+Math.round(wo.x)+','+Math.round(wo.y);if(N[key]){N[key].zu();delete N[key]}if(!text)return true;var a=haus?K.anker(wo):wo;if(!a)return false;
 var h=L4U.ruf(o.wer||(haus?{x:a.x,y:a.y,rx:0,ry:0}:{x:a.x,y:a.y+8}),text,o);if(h)N[key]=h;if(o.fokus)K.fokus(wo,o.zoom);return true}      // wie L4.zeige (tippen.js): die Stelle der Aufrufer liegt knapp über dem Scheitel

// ── zeige und sperre auf der Instanz (oben kommen sie aus tippen.js): Sprechblase einmal vorgezeichnet als stilles Leben über allem; nur diese Orte/Figuren antippbar ──
function ausstatten(K){var BL={},BC={},NE={},bn=0,SP=null,tr=K.treffer;
 K.treffer=function(x,y){var t=tr(x,y);if(!SP||!t)return t;var id=t.ort?t.ort.id:t.figur.id;if(SP.has(id))return t;setTimeout(function(){L4U.hinweis('Not now.')},0);return null};
 K.sperre=function(ids){SP=ids&&ids.length?new Set(ids):null;return SP?Array.from(SP):null};
 function blaseWeg(k){var id=BL[k];if(!id)return;K.entferne(id);delete BL[k];if(BC[id]){leinwandFrei(BC[id]);delete BC[id]}}
 K.zeige=function(wo,text,o){o=o||{};if(L4U.blaseNeu('spr4a'))return neuZeige(K,NE,wo,text,o);if(wo==null){Object.keys(BL).forEach(blaseWeg);return true}
  var key=typeof wo==='string'?wo:'p'+Math.round(wo.x)+','+Math.round(wo.y);blaseWeg(key);if(!text)return true;
  var a=typeof wo==='string'?K.anker(wo):wo;if(!a)return false;var S2=3,F=11,c=L4U.leinwand(10,10),g=c.getContext('2d');g.font=(F*S2)+'px "AT3 Text",monospace';
  var w=String(text).split(/\s+/),zl=[''];for(var i=0;i<w.length;i++){var v=zl[zl.length-1]?zl[zl.length-1]+' '+w[i]:w[i];if(g.measureText(v).width>190*S2&&zl[zl.length-1])zl.push(w[i]);else zl[zl.length-1]=v}
  zl=zl.slice(0,5);var mx=0;for(i=0;i<zl.length;i++)mx=Math.max(mx,g.measureText(zl[i]).width);var bw=Math.ceil(mx/S2)+14,bh=zl.length*(F+2)+10,sp=7;c.width=bw*S2;c.height=(bh+sp)*S2;g=c.getContext('2d');
  g.fillStyle='#3a2616';g.fillRect(S2,0,(bw-2)*S2,bh*S2);g.fillRect(0,S2,bw*S2,(bh-2)*S2);g.fillStyle='#f3e2b8';g.fillRect(2*S2,S2,(bw-4)*S2,(bh-2)*S2);g.fillRect(S2,2*S2,(bw-2)*S2,(bh-4)*S2);
  var t2=Math.round(bw/2);for(var s=0;s<sp;s++){var hb=Math.max(1,sp-s-1);g.fillStyle='#3a2616';g.fillRect((t2-hb-1)*S2,(bh-1+s)*S2,(2*hb+2)*S2,S2);if(hb>1){g.fillStyle='#f3e2b8';g.fillRect((t2-hb+1)*S2,(bh-1+s)*S2,(2*hb-2)*S2,S2)}}
  g.fillStyle='#2a1a10';g.font=(F*S2)+'px "AT3 Text",monospace';g.textBaseline='top';g.textAlign='left';for(i=0;i<zl.length;i++)g.fillText(zl[i],7*S2,(5+i*(F+2))*S2);
  var r={x:Math.max(2,Math.min(K.W-bw-2,Math.round(a.x-bw/2))),y:Math.max(2,Math.round(a.y-bh-sp)),w:bw,h:bh+sp},lid='l4u-blase-'+(bn++);
  K.leben({id:lid,rect:r,ebene:'oben',fps:2,male:function(g2){g2.drawImage(c,r.x,r.y,r.w,r.h)}});BL[key]=lid;BC[lid]=c;
  if(o.ms>0)setTimeout(function(){if(BL[key]===lid&&K)blaseWeg(key)},o.ms);if(o.fokus)K.fokus(wo,o.zoom);return true}}

// ── Eigene Schleife für Bewegtes unten (nur solange die Karte läuft) ──
L4U.takt=function(fn){TAKTE.push(fn);wecken()};
function takt(ts){raf=0;if(!K)return;if(!K.laeuft()){tLetzt=0;setTimeout(wecken,400);return}
 var dt=tLetzt?Math.min(.1,(ts-tLetzt)/1000):0;tLetzt=ts;for(var i=0;i<TAKTE.length;i++)TAKTE[i](dt,ts/1000);raf=root.requestAnimationFrame(takt)}
function wecken(){if(!raf&&K&&TAKTE.length&&root.requestAnimationFrame)raf=root.requestAnimationFrame(takt)}

// ── Figuren unten: SF5-Bildstreifen (L4LEUTE.bild) oder Ersatzbild; Lage (x, fy) setzt der Besitzer außerhalb von male ──
function ersatz(){if(ERS)return ERS;var c=L4U.leinwand(16,50),g=c.getContext('2d'),R=function(x,y,w,h,f){g.fillStyle=f;g.fillRect(x,y,w,h)};
 R(4,46,8,3,'rgba(0,0,0,.25)');R(5,30,2,16,'#7a5a3a');R(9,30,2,16,'#7a5a3a');R(4,14,8,17,'#6f8a86');R(4,28,8,3,'#4f625f');R(2,15,2,11,'#a07850');R(12,15,2,11,'#a07850');
 R(5,4,6,9,'#b58a5e');R(5,3,6,3,'#4a3424');R(6,8,1,1,'#2a1a10');R(9,8,1,1,'#2a1a10');ERS=c;return c}
L4U.figur=function(o){if(!K)return null;var f={id:o.id,x:Math.round(o.x),y:Math.round(o.fy),fy:Math.round(o.fy),bw:36,bh:96,col:8,row:0,b:o.bild||null,name:o.name||'',aus:false,art:'gladiator',gladiator:true,
  male:function(g){if(f.aus)return;var b=f.b,k=b&&b.k||1;if(b&&b.bild)g.drawImage(b.bild,f.col*b.cw,f.row*b.ch,b.cw,b.ch,f.x-b.ax*k,f.fy-b.ay*k,b.cw*k,b.ch*k);else g.drawImage(ersatz(),f.x-8,f.fy-49)},
  tippen:o.tippen||function(){if(f.name)L4U.hinweis(f.name+(o.text?' '+o.text:''))}};
 return K.figur(f)};

// ── Leute: wer laut Tagesplan gerade an diesem Ort ist (reine Rechnung aus L4PLAN, Bildstreifen aus SF5) ──
function seed(){if(L4U.seed!=null)return L4U.seed|0;var G=root.AT3SPIEL&&root.AT3SPIEL.glad;return G?G.wseed|0:0}
L4U.leute=function(kid){var d=KARTEN[kid],ort=d?d.ort:kid,LL=root.L4LEUTE,P=root.L4PLAN;if(!LL||!LL.liste)return[];var s=seed(),out=[];
 LL.liste().forEach(function(e){if(e.mode!=='drinnen')return;var z=e.tat==='keller'?'training-cellar':e.tat==='medicus'?'medicus':e.tat==='schlafen'&&P?P.lage(s,e.id,{},0).ziel:null;
  if(z===ort)out.push({id:e.id,name:e.name,tat:e.tat,bild:LL.bild(e.id)})});return out};

// ── Räume ──
function grund(d){return d.grund.map(function(r){return r.slice()})}
function lageLesen(id){var S=root.AT3SPIELSTAND,l=S&&S.untenLage?S.untenLage(id):null;if(!l&&LAGE[id])l=LAGE[id];return l||grund(KARTEN[id])}
function zelle(){return K.ZELLE}
function frei(T,x,y,ohne){if(!K||!T)return false;var px=x*FELD,py=y*FELD,w=T.w*FELD,h=T.h*FELD,Z=zelle(),gb=K.gehkarte.b;
 if(x<0||y<0||px+w>K.W||py+h>K.H)return false;
 for(var cy=py/Z;cy<(py+h)/Z;cy++)for(var cx=px/Z;cx<(px+w)/Z;cx++)if(BASIS_GK[cy*gb+cx]!==0)return false;   // nur Boden: keine Wand, kein Gang, keine Treppe
 for(var i=0;i<RAEUME.length;i++){var R=RAEUME[i];if(R===ohne)continue;var U=TYPEN[R.typ];if(x<R.x+U.w&&R.x<x+T.w&&y<R.y+U.h&&R.y<y+T.h)return false}
 return true}
L4U.frei=function(typ,x,y){return frei(TYPEN[typ],x,y,null)};
function fussVon(T,R){var f=T.fuss||{x:0,y:0,w:T.w*FELD,h:T.h*FELD},px=R.x*FELD,py=R.y*FELD;if(R.dreh)f={x:T.w*FELD-f.x-f.w,y:f.y,w:f.w,h:f.h};return{x:px+f.x,y:py+f.y,w:f.w,h:f.h}}
function spiegel(g,w,dreh){if(dreh){g.translate(w,0);g.scale(-1,1)}}
function raumAn(R,i){var T=TYPEN[R.typ],px=R.x*FELD,py=R.y*FELD,w=T.w*FELD,h=T.h*FELD,hoch=T.hoch||0;R.id='l4u-raum-'+i;R.fussR=fussVon(T,R);
 if(T.boden)R.bb=K.bild({id:R.id+'-boden',x:px,y:py,w:w,h:h,ebene:'hinten',flach:true,male:function(g){spiegel(g,w,R.dreh);T.boden(g,{dreh:R.dreh})}});
 R.bh=K.bild({id:R.id,x:px,y:py-hoch,w:w,h:h+hoch,fy:py+(T.fy!=null?T.fy:h),fuss:R.fussR,raum:R.typ,male:function(g){spiegel(g,w,R.dreh);T.male(g,{dreh:R.dreh,hoch:hoch})}});
 K.ort({id:R.id,name:T.name,sub:T.witz,rect:{x:px,y:py,w:w,h:h},tuer:{x:px+w/2,y:py+h},platzhalter:false});
 K.gehkarte.setze(R.fussR,2)}
function raumLage(R){var T=TYPEN[R.typ],px=R.x*FELD,py=R.y*FELD,hoch=T.hoch||0,h=T.h*FELD;gkZurueck(R.fussR);R.fussR=fussVon(T,R);
 if(R.bb){R.bb.x=px;R.bb.y=py;R.bb.fy=py+h}R.bh.x=px;R.bh.y=py-hoch;R.bh.fy=py+(T.fy!=null?T.fy:h);R.bh.fuss=R.fussR;
 var o=K.ortVon(R.id);if(o){o.rect={x:px,y:py,w:T.w*FELD,h:h};o.poly=[px,py,px+T.w*FELD,py,px+T.w*FELD,py+h,px,py+h];o.box=o.rect;o.tuer={x:px+T.w*FELD/2,y:py+h}}
 RAEUME.forEach(function(Q){K.gehkarte.setze(Q.fussR,2)});K.neuZeichnen()}
function gkZurueck(f){var Z=zelle(),gb=K.gehkarte.b,d=K.gehkarte.d;for(var cy=Math.max(0,Math.floor(f.y/Z));cy<=Math.floor((f.y+f.h)/Z)&&cy<K.gehkarte.h;cy++)for(var cx=Math.max(0,Math.floor(f.x/Z));cx<=Math.floor((f.x+f.w)/Z)&&cx<gb;cx++)d[cy*gb+cx]=BASIS_GK[cy*gb+cx]}
function raeumeWeg(){RAEUME.forEach(function(R){gkZurueck(R.fussR);K.entferne(R.id);K.entferne(R.id+'-boden')});RAEUME=[]}
function raeumeSetzen(l){if(!Array.isArray(l))return false;var neu=[];
 for(var i=0;i<l.length;i++){var e=l[i];if(!Array.isArray(e)||!TYPEN[e[0]]||!isFinite(e[1])||!isFinite(e[2]))return false;var R={typ:e[0],x:e[1]|0,y:e[2]|0,dreh:e[3]?1:0};
  RAEUME=neu;if(!frei(TYPEN[R.typ],R.x,R.y,null)){RAEUME=[];return false}neu.push(R)}
 RAEUME=neu;neu.forEach(raumAn);return true}
function raumVon(id){for(var i=0;i<RAEUME.length;i++)if(RAEUME[i].id===id)return RAEUME[i];return null}
L4U.raeume=function(){return RAEUME.map(function(R){return{id:R.id,typ:R.typ,x:R.x,y:R.y,dreh:R.dreh,fuss:R.fussR,fest:!!TYPEN[R.typ].fest}})};
function stand(){return RAEUME.map(function(R){return[R.typ,R.x,R.y,R.dreh]})}
function sichern(){if(!OFFEN)return;var id=OFFEN,st=stand(),g=grund(KARTEN[id]),gleich=JSON.stringify(st)===JSON.stringify(g),S=root.AT3SPIELSTAND;
 LAGE[id]=gleich?null:st;if(S&&S.untenLage)S.untenLage(id,gleich?null:st);return st}
// L4U.raum({karte, typ, x, y, dreh}): Raum dazusetzen (in Feldern). Offene Karte: sofort sichtbar, sonst in der gespeicherten Lage. false, wenn der Platz nicht frei ist.
L4U.raum=function(o){var d=o&&KARTEN[o.karte],T=o&&TYPEN[o.typ];if(!d||!T)return false;var e=[o.typ,o.x|0,o.y|0,o.dreh?1:0];
 if(K&&OFFEN===o.karte){if(!frei(T,e[1],e[2],null))return false;var R={typ:e[0],x:e[1],y:e[2],dreh:e[3]};RAEUME.push(R);raumAn(R,RAEUME.length-1+'-'+Date.now()%100000);sichern();K.neuZeichnen();return true}
 var l=lageLesen(o.karte).slice();l.push(e);LAGE[o.karte]=l;var S=root.AT3SPIELSTAND;if(S&&S.untenLage)S.untenLage(o.karte,l);return true};
// Für Werkzeuge und Tests: Raum versetzen wie mit dem Finger (prüft und rastet ein)
L4U.versetze=function(i,x,y){var R=RAEUME[i];if(!R||TYPEN[R.typ].fest||!frei(TYPEN[R.typ],x,y,R))return false;R.x=x;R.y=y;raumLage(R);sichern();return true};

// ── Greifen und Verschieben (langer Druck) wie SF4 ──
function treffer(x,y){var best=null;RAEUME.forEach(function(R){var T=TYPEN[R.typ];if(T.fest)return;var px=R.x*FELD,py=R.y*FELD;
 if(x>=px&&x<=px+T.w*FELD&&y>=py-(T.hoch||0)&&y<=py+T.h*FELD&&(!best||R.y>best.y))best=R});return best}
function anbinden(cv){if(!cv)return;var rahmen=cv.parentNode,uhrL=0,start=null,eigen=false;
 function lokal(e){var r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
 function abbrechenKern(id){eigen=true;try{cv.dispatchEvent(new root.PointerEvent('pointercancel',{pointerId:id,bubbles:true}))}catch(x){}eigen=false}
 rahmen.addEventListener('pointerdown',function(e){if(eigen||e.target!==cv||!K)return;if(start){clearTimeout(uhrL);start=null;return}
  var p=lokal(e),w=K.welt(p[0],p[1]),R=treffer(w.x,w.y);if(!R)return;start={id:e.pointerId,sx:p[0],sy:p[1]};
  uhrL=setTimeout(function(){if(!start||!K)return;greif={R:R,id:start.id,alt:[R.x,R.y],ox:w.x-R.x*FELD,oy:w.y-R.y*FELD,ok:true};start=null;abbrechenKern(greif.id);
   try{if(root.navigator&&root.navigator.vibrate)root.navigator.vibrate(15)}catch(x){}cv.style.cursor='grabbing';markeZeigen()},LANG)},true);
 rahmen.addEventListener('pointermove',function(e){if(eigen)return;if(start&&e.pointerId===start.id){var p=lokal(e);if(Math.hypot(p[0]-start.sx,p[1]-start.sy)>6){clearTimeout(uhrL);start=null}return}
  if(!greif||e.pointerId!==greif.id||!K)return;e.stopPropagation();e.preventDefault();var q=lokal(e),w=K.welt(q[0],q[1]),R=greif.R;
  var x=Math.round((w.x-greif.ox)/FELD),y=Math.round((w.y-greif.oy)/FELD);if(x===R.x&&y===R.y)return;
  greif.ok=frei(TYPEN[R.typ],x,y,R);R.x=x;R.y=y;raumLage(R);markeZeigen()},true);
 function hoch(e){if(eigen)return;if(start&&e.pointerId===start.id){clearTimeout(uhrL);start=null;return}if(!greif||e.pointerId!==greif.id||!K)return;e.stopPropagation();
  var G=greif,R=G.R;if(!G.ok||e.type==='pointercancel'){R.x=G.alt[0];R.y=G.alt[1];raumLage(R)}greif=null;cv.style.cursor='';markeWeg();
  if(R.x!==G.alt[0]||R.y!==G.alt[1])sichern();K.neuZeichnen()}
 rahmen.addEventListener('pointerup',hoch,true);rahmen.addEventListener('pointercancel',hoch,true);
 cv.addEventListener('contextmenu',function(e){if(greif||start)e.preventDefault()})}
function markeZeigen(){var R=greif&&greif.R;if(!R||!K)return;var T=TYPEN[R.typ];
 if(!MARKE)MARKE=K.leben({id:'l4u-marke',rect:{x:0,y:0,w:0,h:0},ebene:'oben',fps:.0001,male:function(g){if(!greif)return;var r=this.rect,c=greif.ok?'#9fe07a':'#e0533a';
  g.fillStyle=c;g.fillRect(r.x,r.y,8,2);g.fillRect(r.x,r.y,2,8);g.fillRect(r.x+r.w-8,r.y,8,2);g.fillRect(r.x+r.w-2,r.y,2,8);g.fillRect(r.x,r.y+r.h-2,8,2);g.fillRect(r.x,r.y+r.h-8,2,8);g.fillRect(r.x+r.w-8,r.y+r.h-2,8,2);g.fillRect(r.x+r.w-2,r.y+r.h-8,2,8)}});
 var r=MARKE.rect;r.x=R.x*FELD-2;r.y=R.y*FELD-(T.hoch||0)-2;r.w=T.w*FELD+4;r.h=T.h*FELD+(T.hoch||0)+4;K.neuZeichnen()}
function markeWeg(){if(MARKE&&K){K.entferne('l4u-marke')}MARKE=null}
})(typeof self!=='undefined'?self:this);
