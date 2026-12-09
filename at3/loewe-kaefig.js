// WAS DIE DATEI TUT: Gefangene Löwen in der Tierschau mit echtem Bild (AT3, LOEWE_FAHRPLAN.md L3b4, Regel 24: Tiere nur fangen, nie kaufen). Gefangen wird über den
// Wildfang am Zwinger (T3a, wildfang.js: Fallen auf die Wildlöwen der Savanne aus L3b3, gefangene Löwen als Katzen in z.tsc.tiere, Käfig „katze“ nach
// daten/wildfang.json); diese Datei ersetzt in Menagerie und Beastrium (N12k3, tierschau.js malen) das Ersatzbild der Katze durch den Löwen selbst: Massai-Löwe der
// neuen Katze aus dem Seed des gefangenen Tiers (Fell und Mähne je Löwe verschieden), im Kampfkern vorgezeichnet (loewenblatt.js, AT3-64, Frage lblatt), nach
// rechts und links, einmal je Löwe. Bis das Bild da ist, bleibt das Ersatzbild der Tierschau (Regel 20).
// Welche Katze ein Löwe ist: heute fängt AT3 als Katze nur den Löwen (wildfang.json kaefig: loewe → katze). Bringt T4 weitere Katzen, muss die Tierschau die Art
// mitgeben (sorte „loewe“ oder wa); beides wird hier schon beachtet. Geschlecht: weib aus dem Eintrag, sonst Löwin (der Wildfang schont das Leittier, Bestandsschonung).
// Läuft nur auf dem Hauptkern, lädt erst beim ersten gefangenen Löwen im Bild (tierschau.js). Kosten: Bild je Löwe einmal im Kampfkern (Millisekunden), danach nur
// Nachschlagen; nichts je Bild außer dem Zeichnen, nichts hängt an der Weltgröße. Notausschalter ?l3b4=0 (Ersatzbild).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]l3b4=0/.test(root.location.search||''));
function hh(s){var h=2166136261,i;s=String(s);for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h>>>0}
function istLoewe(t){return !!t&&typeof t.id==='string'&&(t.sorte==='loewe'||(t.sorte==null&&t.art==='katze'))}
function weib(t){return t.weib===0||t.leit===1?0:1}
function schluessel(t){return (t.seed>>>0)+':'+weib(t)}
// Käfigbild (tierschau.js malen): {c, w, h, ax, ay} oder null (dann Ersatzbild). A = Zeichenschnittstelle der Karte (pal, plan)
var BILD={}, WARTE=[], HOLT=false, FEHL=0;
function kaefigBild(A,t,links){if(AUS||!istLoewe(t))return null;var k=schluessel(t),B=BILD[k];if(B&&B.fertig)return B.b[links?1:0]||B.b[0];
 if(!B){BILD[k]={fertig:false,id:t.id};WARTE.push({k:k,t:t,A:A})}holen();return null}
function anschluss(){var S=root.AT3SPIEL&&root.AT3SPIEL.lf;if(root.AT3Kampf)return Promise.resolve(root.AT3Kampf);return S?S.anschluss():Promise.reject(new Error('kein Kampfkern'))}
function holen(){if(HOLT||!WARTE.length||FEHL>3)return;HOLT=true;var q=WARTE.shift(),S=root.AT3SPIEL&&root.AT3SPIEL.lf,t0=performance.now();
 anschluss().then(function(KA){return KA.lblatt({seed:(q.t.seed>>>0)||hh(q.t.id),weib:weib(q.t)},'',S?S.V:'')}).then(function(R){var pal=q.A.pal();
  BILD[q.k]={fertig:true,id:q.t.id,ms:Math.round(performance.now()-t0),b:(R.bilder||[]).map(function(X){var c=document.createElement('canvas');c.width=X.w;c.height=X.h;var g=c.getContext('2d'),im=g.createImageData(X.w,X.h),D=im.data;
   for(var i=0;i<X.p64.length;i++){var n=X.p64[i];if(n===255||!pal[n])continue;D[i*4]=pal[n][0];D[i*4+1]=pal[n][1];D[i*4+2]=pal[n][2];D[i*4+3]=255}g.putImageData(im,0,0);
   return{c:c,w:X.w,h:X.h,ax:X.ax,ay:X.ay}})};HOLT=false;if(q.A.plan)q.A.plan();holen()},
  function(e){FEHL++;delete BILD[q.k];HOLT=false;console.warn('L3b4 Löwenbild:',e);setTimeout(holen,2000)})}
function zustand(){var R={};for(var k in BILD)if(BILD[k].fertig&&BILD[k].b[0])R[BILD[k].id]={w:BILD[k].b[0].w,h:BILD[k].b[0].h,ms:BILD[k].ms};return{bilder:R,warte:WARTE.length,fehl:FEHL}}
// L3b: Artname auf der Tierkarte (tierschau.js): Löwe „Lion“ (Mähnenlöwe, Leittier), Löwin „Lioness“, sonst null (dann wie bisher „Cat“). Spiel nur Englisch
function artName(t){if(AUS||!istLoewe(t))return null;return weib(t)?'Lioness':'Lion'}
var API={AUS:AUS,istLoewe:istLoewe,weib:weib,kaefigBild:kaefigBild,zustand:zustand,artName:artName};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.AT3LOEWEKAEFIG=API;
})(typeof self!=='undefined'?self:this);
