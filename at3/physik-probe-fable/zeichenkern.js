// WAS DIE DATEI TUT: Physik-Probe (Fable-Vergleich, nur Testseite at3/physik-probe-fable.html): ein Zeichenkern. Lädt wie der Kampfkern (kampfkern.js) die
// UNVERÄNDERTEN Dateien aus 1.0 ohne Bildschirm und malt einen Teil der Kämpfer mit dem alten Zeichner (arena.js drawGladiator über M.renderLudusActors,
// einfache Figuren über M.renderSimpleFigure) auf eine OffscreenCanvas. Zurück geht je Bild EIN ImageBitmap (Lehre aus GROSSE_KAEMPFE_AUFTRAG.md: wenige neue Bilder,
// keine kleinen Zeichenflächen). Art „streifen“: jede Figur in einer Zelle, der Hauptkern setzt sie sortiert zusammen. Art „ebene“: Figuren stehen schon an ihrem
// Platz auf einer Ebene so groß wie die Bühne. Art „direkt“: der Kern malt auf eine eigene sichtbare Ebene über der Bühne (transferControlToOffscreen), nichts wird geschickt. Das Spiel lädt diese Datei nie. Kein Kampfzufall, kein Spielstand.
'use strict';
var G=self,V=(G.location.search.match(/[?&]v=([^&]+)/)||[])[1]||'';
var DATEIEN=['data','household','management','scout','sim','benchmark','school','weapon-art','arena'];
var RAF=typeof G.requestAnimationFrame==='function'?G.requestAnimationFrame.bind(G):null,direkt=null;      // das echte Bildsignal des Kerns, bevor arena-headless es ersetzt
var ZUSTAND=['idle','move','guard','attack'],FELD=8,M=null,leute=[],flaeche=null,akteure=[],eins=[null];
function lade(){var t0=performance.now();importScripts('../../arena-headless.js?v='+V);
 var d=G.document,ce=d.createElement;d.createElement=function(x){return x==='canvas'?new OffscreenCanvas(1,1):ce.apply(d,arguments)};      // Waffenbilder malen sich auf eine echte Fläche
 DATEIEN.forEach(function(n){importScripts('../../'+n+'.js?v='+V)});M=G.MG;M.s.started=true;M.persist=function(){return true};return performance.now()-t0}
function akteur(i){return akteure[i]||(akteure[i]={g:null,team:0,ammo:0,energy:100,index:i,baseX:0,baseY:0,down:false,fallSide:-1,id:'pp-'+i,cool:0,x:0,y:0,z:0,a:0,state:'idle',moveSpeed:0,phase:0,swingKind:'slash',swing:0,closeCombat:true})}
// Ein Bild: d.f = Float32Array, je Figur FELD Werte [Nummer des Kämpfers, x, y, Blickwinkel, Zustand, Schrittphase, Schlag 0–1, Team]
function male(d){var t0=performance.now(),dir=d.art==='direkt',c=dir?direkt:flaeche,f=d.f,n=f.length/FELD,i,j,a,s=d.s/.6,einfach=d.einfach,streifen=d.art==='streifen';
 if(dir){if(c.width!==d.W||c.height!==d.H){c.width=d.W;c.height=d.H}}else if(!c||c.width!==d.W||c.height!==d.H)c=flaeche=new OffscreenCanvas(d.W,d.H);
 var k=c.getContext('2d');k.imageSmoothingEnabled=false;k.setTransform(1,0,0,1,0,0);k.clearRect(0,0,d.W,d.H);
 for(i=0;i<n;i++){j=i*FELD;a=akteur(i);a.g=leute[f[j]%leute.length];a.a=f[j+3];a.state=ZUSTAND[f[j+4]]||'idle';a.moveSpeed=f[j+4]===1?40:0;a.phase=f[j+5];a.swing=f[j+6];a.team=f[j+7];
  var x=streifen?(i%d.spalten)*d.cw+d.ax:f[j+1],y=streifen?Math.floor(i/d.spalten)*d.ch+d.ay:f[j+2];
  k.setTransform(s,0,0,s,x,y);a.x=0;a.y=0;
  if(einfach){k.scale(.6,.6);M.renderSimpleFigure(k,a)}else{eins[0]=a;M.renderLudusActors(k,eins)}}
 k.setTransform(1,0,0,1,0,0);if(dir){G.postMessage({t:'bild',nr:d.nr,ms:performance.now()-t0,n:n});return}
 var bild=c.transferToImageBitmap(),ms=performance.now()-t0;      // Zeit mit dem Fertigstellen des Bilds
 G.postMessage({t:'bild',nr:d.nr,bild:bild,ms:ms,n:n},[bild])}
G.onmessage=function(e){var d=e.data;try{
 if(d.t==='lade'){var ms=lade();G.postMessage({t:'bereit',ms:ms})}
 else if(d.t==='leute'){leute=d.gs;G.postMessage({t:'leute',n:leute.length})}
 else if(d.t==='flaeche'){direkt=d.canvas;G.postMessage({t:'flaeche'})}
 else if(d.t==='bild'){if(d.art==='direkt'&&RAF)RAF(function(){try{male(d)}catch(err){G.postMessage({t:'fehler',text:String(err&&err.stack||err).slice(0,400),nr:d.nr})}});else male(d)}
}catch(err){G.postMessage({t:'fehler',text:String(err&&err.stack||err).slice(0,400),nr:d.nr})}};
