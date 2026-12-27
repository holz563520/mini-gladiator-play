// WAS DIE DATEI TUT: Physik-Probe, ein Zeichenkern (Worker). Lädt arena.js unverändert, bekommt den Stand des Kampfs geschickt und malt nur seinen Streifen Figuren auf ein durchsichtiges Bild.
// Je Bild geht genau EIN ImageBitmap zurück (Lehre aus GROSSE_KAEMPFE_AUFTRAG.md: wenige große Bilder statt vieler kleiner). Nur Testseite, das Spiel lädt diese Datei nie.
'use strict';
var Q=new URLSearchParams(location.search),V=Q.get('v')||'';self.window=self;
importScripts('../../arena-headless.js?v='+V,'laden.js?v='+V);
var F=new OffscreenCanvas(+Q.get('w')||1040,+Q.get('h')||720);F.getBoundingClientRect=function(){return{left:0,top:0,width:+Q.get('w')||1040,height:+Q.get('h')||720}};F.addEventListener=function(){};F.style={};F.dataset={};F.classList={add:function(){},remove:function(){},toggle:function(){}};
// „rechner“: Der Kern malt die Bildpunkte selbst. „chip“: Er gibt die Befehle an den Grafikchip weiter, den sich alle Kerne teilen.
var C=F.getContext('2d',{willReadFrequently:Q.get('art')!=='chip'});
var ge=document.getElementById,ce=document.createElement;document.getElementById=function(i){return i==='arenaCanvas'?F:ge(i)};document.createElement=function(t){return t==='canvas'?new OffscreenCanvas(1,1):ce(t)};
var los=PPROBE.fange();PPROBE.liste(Q.get('neu')==='1').forEach(function(n){importScripts('../../'+n+'.js?v='+V)});los();
var M=self.MG,S=M.s,meine=null,menge=false;PPROBE.einrichten();M.renderTest.arena=false;M.renderTest.effects=false;
M.battleHidden=function(a){return meine?!meine.has(a.id):false};
// Dieser Anschluss kommt nach dem Boden und vor den Figuren: Alles bis hier wird wieder durchsichtig
M.battleUnderlay=function(c){c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,F.width,F.height);c.restore()};
onmessage=function(e){var t0=performance.now(),d=e.data;try{
 if(d.art==='kampf'){menge=false;d.b.paused=false;/* bei Pause ließe arena.js Bilder aus */d.b._von=[];d.b.actors.forEach(function(a){PPROBE.schnell(a);PPROBE.schnell(a.g)});S.battle=d.b;M.setZoom(1);postMessage({art:'da'});return}
 if(d.art==='menge'){menge=true;meine=null;PPROBE.menge(d.n,d.teil,d.teile);Object.assign(M.renderTest,d.rt||{});postMessage({art:'da',n:S.battle.actors.length});return}
 var b=S.battle;if(menge)PPROBE.mengeSchritt(b,d.t/1000);else{PPROBE.uebernimm(b,d.acts);Object.assign(b,d.rest);meine=new Set(d.meine)}
 Object.assign(M.renderTest,d.rt||{});PPROBE.uhr(d.t);var t1=performance.now();M.limbs=[];b.groundWeapons=[];b.dropped=[];M.renderBattle();
 var tm=performance.now(),bild=F.transferToImageBitmap(),t2=performance.now();postMessage({art:'bild',nr:d.nr,bild:bild,ein:t1-t0,mal:t2-t1,raus:t2-tm},[bild]);
}catch(x){postMessage({art:'fehler',text:String(x&&x.stack||x)})}};
postMessage({art:'bereit'});
