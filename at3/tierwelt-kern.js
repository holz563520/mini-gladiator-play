// WAS DIE DATEI TUT: Tierkern von Arena Theory 3.0 (Schritt T2, 07.12.2026): eigener Hintergrundkern für das Verhalten der Wildtiere im Sichtbereich (tierwelt.js).
// Bekommt vom Hauptkern (tierwelt-karte.js) einmal die Erde (wie Bild-, Orts- und Marktkern), die Tiere des Fensters (wildsicht.js, nur bei Änderung) und
// höchstens 5× je Sekunde den Blick (Rechteck in Feldern, Weltuhr, Störer); rechnet bis zu dieser Weltuhr und schickt die Lagen der aktiven Tiere zurück.
// Begehbar: Biom passt zur Art (tiere.js Maske; Probearten: alles Land außer Fels, Schnee, Eis), kein Wasser, kein Ortsplatz (außer Arten, die bei Menschen leben).
// Die Kartenstücke dafür rechnet der Kern selbst aus Seed und Erde (weltgen.js, wie der Bildkern), nur die, in denen aktive Tiere laufen, höchstens 64 gemerkt.
// Kosten (Regel 14): nur Sichtbares, nichts hängt an der Weltgröße. Spielzustand ändert sich hier nie (nichts gespeichert, Weltkern unberührt, Regel 13).
// Fällt der Kern aus oder fehlt Worker, stehen die Tiere wie in T1b still. Notausschalter ?t2=0 (wird gar nicht erst gestartet).
importScripts('weltgen.js'+self.location.search,'tierkatalog.js'+self.location.search,'tiere.js'+self.location.search,'tierwelt.js'+self.location.search);
var G=self.AT3WG, TI=self.AT3TIERE, TW=self.AT3TW;
var ST=64, FF=ST*ST, SX=9600, SY=4800, WX=SX*ST, WY=SY*ST, MAXST=64;
var A=null, seed=0, gen=-1, ST_C=new Map(), P=null, S=null, MASKE=[], MENSCH=[], stUs=0, stN=0;
var LAND=0;[2,3,4,5,6,7,13,14,15,16,17].forEach(function(b){LAND|=1<<b});
function json(u){var x=new XMLHttpRequest();x.open('GET',u+self.location.search,false);x.send();if(x.status!==200&&x.status!==0)throw new Error(u+' '+x.status);return JSON.parse(x.responseText)}
function vorbereiten(){if(P)return;var tw=json('daten/tierwelt.json');if(self.AT3TIERKAT)try{tw=self.AT3TIERKAT.mischeWelt(tw)}catch(x){}   // T4: Katalogarten
 var D=TI.D(),ids=D.arten.map(function(s){return s.id}),pro=Object.keys((tw.probe&&tw.probe.arten)||{});
 MASKE=D.arten.map(function(s){return s.mask});MENSCH=D.arten.map(function(s){return s.mensch});
 pro.forEach(function(){MASKE.push(LAND);MENSCH.push(false)});P=TW.daten(tw,ids.concat(pro));S=TW.neu(P)}
function stueck(cx,cy){var k=cx*8192+cy,b=ST_C.get(k);if(b){ST_C.delete(k);ST_C.set(k,b);return b}if(!A)return null;var t=performance.now();
 b=G.ausschnitt(A,cx,cy,ST_C.size>=MAXST?(function(){var o=ST_C.keys().next().value,ob=ST_C.get(o);ST_C.delete(o);return ob})():new Uint8Array(G.GEL_BYTES));
 G.gelaende({seed:seed,cx:cx,cy:cy,daten:b});ST_C.set(k,b);stUs+=(performance.now()-t)*1000;stN++;return b}
function frei(x,y,a){if(y<0||y>=WY)return false;x%=WX;if(x<0)x+=WX;var p=stueck(x>>6,y>>6);if(!p)return false;var q=((y&63)<<6)|(x&63),bi=p[FF*2+q];
 if(!(MASKE[a]&(1<<bi)))return false;if(p[FF*3+q]===6&&!MENSCH[a])return false;return true}
self.onmessage=function(e){var d=e.data;try{
 if(d.art==='welt'){A=G.ansicht(d.buf.buffer);seed=d.seed>>>0;gen=d.gen;ST_C.clear();if(S){S.A.clear();S.merk.clear()}}
 else if(d.art==='wild'){vorbereiten();TW.wild(S,d.buf)}
 else if(d.art==='blick'){vorbereiten();var out=TW.takt(S,d.b,d.st||[],d.tick,frei);
  self.postMessage({art:'lagen',n:d.n,tick:S.tick,buf:out,us:S.us,aktiv:S.n,schritte:S.schritte,sprung:S.sprung,stuecke:ST_C.size,stUs:stN?Math.round(stUs/stN):0,
   probe:Object.keys(P.nach).length},[out.buffer])}
}catch(x){self.postMessage({art:'fehler',text:String(x&&x.message||x)})}};
