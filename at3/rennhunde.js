// WAS DIE DATEI TUT: Hunderennen auf der Karte (AT3 Schritt N12k2c1, Hauptkern): die gefangenen Hunde des Zwingers laufen die Spuren des Dog Track (rennbahn.js punkt),
// jeder in seiner Spur, mit Startnummer-Decke in der Farbe aus 1.0 (hunderennen.js JACKET, auf die nächste Farbe der AT3-64-Palette gelegt). Die Lage rechnet die Karte
// aus der Weltuhr (wie die Meute der Hatz): dasselbe Rennen wie im Weltkern (rennen.js rennen mit Feld und Seed aus der Frage „rennen“), einmal je Rennen nachgerechnet,
// dann je Bild nur nachgeschlagen. 10 s vor dem Start stehen die Hunde in den Boxen, nach dem Ziel bis zum Ende der Siegerehrung am Ziel, sonst im Zwinger (unsichtbar).
// Antippen eines Hunds zeigt die Rennhundkarte (Spur, Quote, Siege, Rennwerte, Platz), Antippen der Bahn die Objektkarte mit Rennen und Wetten (rennen.js zeile).
// Leistung (Regel 14, Thomas: „Hunde nur im Sichtbereich bewegen“): nur Rennbahnen im Bild werden gerechnet und gezeichnet (Rechteck-Test zuerst), die Rennrechnung
// erst, wenn eine Bahn im Bild ist; Frage an den Weltkern einmal je Sekunde, solange eine Bahn im Bild oder ihre Karte offen ist, sonst alle 5 s. Nichts je Weltgröße.
// Bilder: ein vorgezeichnetes Hundebild der eigenen Meute (weltkarte.js meuteBild) mit 6 Decken, einmal gemalt. Notausschalter ?n12k2c=0.
(function(root){
'use strict';
var AUS=/[?&]n12k2c=0/.test(root.location&&root.location.search||'');
var JACKET=['#c8302a','#2a55b8','#efe9da','#1d1d1d','#e2781e','#e6c23a'];      // 1.0 hunderennen.js JACKET (Spur 6 dort gestreift: hier gelb)
var O=null, LA=null, D=null, T=null, SIG={}, BILDER=null, sicht=false, fragt=false, letzt=0, karteId=null, HUNDE=[];
function RN(){return root.AT3RENNEN}
function RB(){return root.AT3RENNBAHN}
function bahnen(){var S=root.AT3SPIEL,k=S&&S.komplett;return k&&k.bauten?k.bauten.filter(function(b){return b.id==='racetrack'&&b.fertig}):[]}
function laden(){return Promise.all([O.skript('rennbahn-daten.js','AT3RENNBAHNDATEN')]).then(function(){return Promise.all([O.skript('rennbahn.js','AT3RENNBAHN'),O.skript('rennen.js','AT3RENNEN'),T||O.json('sprache/rennen-en.json').then(function(j){T=j})])})}
function fragen(){if(fragt||!O.kern||!O.kern.leute)return;fragt=true;letzt=Date.now();
 laden().then(function(){return(root.AT3SPIEL.rennFrage||O.kern.leute)({frage:'rennen'})}).then(function(d){fragt=false;D=d&&d.rennen||null;if(LA)LA.plan()},function(e){fragt=false;console.warn('Rennen:',e)})}
function takt(){if(AUS)return;var B=bahnen();if(!B.length){D=null;HUNDE=[];return}var j=Date.now();if(sicht||karteId?j-letzt>=1000:j-letzt>=5000)fragen()}
// Rennen einmal je (Bahn, Nummer) nachrechnen, erst wenn die Bahn im Bild ist
function spuren(x){if(!x.f||x.f.length<RN().MIN_FELD||!x.seed)return null;var key=x.a+':'+x.nr+':'+x.seed;if(SIG[x.a]&&SIG[x.a].key===key)return SIG[x.a];
 var R=RN().rennen(x.f,x.seed);SIG[x.a]={key:key,R:R};return SIG[x.a]}
// Lage eines Hunds bei Weltuhr tk (½ Feld versetzt wie rennbahngaeste.js): {x, y (Welt), r (Richtung), lauf} oder null (im Zwinger)
function lage(x,k,tk,S){var RNM=RN(),rel=tk-x.start,L=RB();if(rel<-RNM.BOXEN_VOR||rel>=RNM.SIEG_ENDE-RNM.START)return null;
 var f=0,lauf=false;if(rel>0&&S){var tr=S.R.lanes[k].trace,i=rel*RNM.FPS/20,i0=Math.min(tr.length-1,Math.floor(i)),i1=Math.min(tr.length-1,i0+1),s=tr[i0]+(tr[i1]-tr[i0])*(i-Math.floor(i));
  var ln=L.laenge(x.dreh,k);f=Math.min(ln,s/RNM.DIST*ln);lauf=f<ln&&i1>i0&&tr[i1]>tr[i0]}
 var p=L.punkt(x.dreh,k,f),B=L.lage(x.dreh);if(!p)return null;return{x:x.x+p.x/16+(B.w&1?0:.5),y:x.y+p.y/16+(B.h&1?0:.5),r:p.r,lauf:lauf}}
function naechste(pal,hex){var w=[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)],b=pal[0],bd=1e9;
 pal.forEach(function(c){var d=(c[0]-w[0])*(c[0]-w[0])+(c[1]-w[1])*(c[1]-w[1])+(c[2]-w[2])*(c[2]-w[2]);if(d<bd){bd=d;b=c}});return'rgb('+b.join(',')+')'}
function bilder(A){if(BILDER)return BILDER;var B=A.bild(),pal=A.pal();BILDER=JACKET.map(function(hex){var c=document.createElement('canvas');c.width=B.w;c.height=B.h;var q=c.getContext('2d');q.imageSmoothingEnabled=false;
  q.drawImage(B.c,0,0);q.fillStyle=naechste(pal,hex);q.fillRect(Math.round(B.w/2)-2,Math.round(B.h/2)-2,4,3);return{c:c,w:B.w,h:B.h,ax:B.ax,ay:B.ay}});return BILDER}
// Höhe auf der Rennbahn: das Ganzbild steht auf der Höhe seines Ankerfelds (Mitte, wie komplettbau.js fest); Hunde und Zuschauer darauf stehen auf derselben Höhe,
// sonst schweben oder versinken sie, wo das Gelände unter der langen Bahn nicht eben ist. null = nicht auf einer Rennbahn
function hoehe(A,x,y){if(!D||!D.rn||!RB())return null;for(var a=0;a<D.rn.length;a++){var r=D.rn[a],L=RB().lage(r.dreh);if(!L)continue;var dx=x-r.x;dx-=Math.round(dx/A.WX)*A.WX;
  if(dx>=0&&dx<L.w&&y>=r.y&&y<r.y+L.h)return A.hoeheBei(A.umX(Math.floor(r.x+(L.w>>1))),Math.floor(r.y+(L.h>>1)))}return null}
// ── Zeichnen (weltkarte.js ruft je Bild): true = Hunde laufen im Bild (weiter zeichnen) ──
function malen(A,CX,CY,Z,W,H){LA=A;HUNDE=[];sicht=false;if(AUS||!D||!D.rn||!RN()||!RB())return false;var cam=A.cam(),tk=A.tick(),g=A.g,geht=false,BI=null,t=performance.now();
 for(var a=0;a<D.rn.length;a++){var x=D.rn[a],L=RB().lage(x.dreh);if(!L)continue;
  var mx=x.x+L.w/2,my=x.y+L.h/2;mx+=Math.round((cam.x-mx)/A.WX)*A.WX;var bsx=((mx-my)*32-CX)/Z+W/2,bsy=((mx+my)*16-cam.z*8-CY)/Z+H/2,rr=(Math.max(L.w,L.h)*32+64)/Z;
  if(bsx<-rr||bsx>W+rr||bsy<-rr||bsy>H+rr)continue;      // Bahn nicht im Bild: nichts rechnen
  sicht=true;if(!x.f||x.f.length<RN().MIN_FELD)continue;var S=x.seed?spuren(x):null;
  for(var k=0;k<x.f.length;k++){var p=lage(x,k,tk,S);if(!p)continue;var X=p.x;X+=Math.round((cam.x-X)/A.WX)*A.WX;var h=A.hoeheBei(A.umX(Math.floor(x.x+(L.w>>1))),Math.floor(x.y+(L.h>>1)));if(h==null)h=cam.z;
   var sx=((X-p.y)*32-CX)/Z+W/2,sy=((X+p.y)*16-h*8-CY)/Z+H/2-(p.lauf&&((Math.floor(t/90)+k)&1)?1:0);if(sx<-40||sx>W+40||sy<-40||sy>H+48)continue;
   if(p.lauf)geht=true;if(!BI)BI=bilder(A);var B=BI[k%BI.length];g.drawImage(B.c,Math.round(sx-B.ax/Z),Math.round(sy-B.ay/Z),Math.max(1,Math.round(B.w/Z)),Math.max(1,Math.round(B.h/Z)));
   HUNDE.push({sx:sx,sy:sy,x:x,k:k,lauf:p.lauf,wx:p.x,wy:p.y})}}
 return geht}
function bei(A,cx,cy){var cv=A.cv,r=cv.getBoundingClientRect(),f=cv.width/(r.width||1),px=(cx-r.left)*f,py=(cy-r.top)*f,best=null,bd=22*f*f*22;
 HUNDE.forEach(function(e){var dx=e.sx-px,dy=e.sy-6*f/A.zf()-py,d=dx*dx+dy*dy;if(d<bd){bd=d;best=e}});return best?{x:best.x,k:best.k,lauf:best.lauf}:null}
// ── Karten ──
function fuell(s,o){return String(s||'').replace(/\{(\w+)\}/g,function(m,k){return o[k]!=null?o[k]:m})}
function hundKarte(h){if(!T)return;var x=h.x,d=x.f[h.k],e=O.esc,id='rennhund:'+d.id;O.angetippt(id);
 var s='<b>'+e(fuell(T['hk.titel'],{name:d.name}))+'</b><br>'+e(fuell(T['hk.lauf'],{spur:h.k+1,quote:((x.q[h.k]||0)/10).toFixed(1),sieg:x.sieg&&x.sieg[d.id]|0}))+'<br>'+
  e(fuell(T['hk.werte'],{tempo:d.tempo,ausdauer:d.ausdauer,stufe:d.stufe}))+'<br>';
 if(x.sg>=0&&x.seed){var S=spuren(x);if(S)s+=e(fuell(T['hk.platz'],{platz:S.R.lanes[h.k].place,n:x.f.length}))+'<br>'}
 s+='<span class="leise">'+e(h.lauf?T['hk.laeuft']:x.ph===RN().PH_EIN?T['hk.box']:T['hk.fang'])+'</span>';O.el().innerHTML=s;O.sprich(d.name+'. '+(h.lauf?T['hk.laeuft']:T['hk.fang']));
 root.AT3SPIEL.rennhund={id:d.id,spur:h.k+1,quote:x.q[h.k],tempo:d.tempo,ausdauer:d.ausdauer};return true}
// Objektkarte der Bahn (Bild rennbahn-hund*): Rennen, Feld mit Quoten, Wetten, letzte Auszahlung; einmal je Sekunde neu, solange sie offen ist
function karte(id,html){if(AUS||!/^rennbahn-hund(-hinten)?(-i)?$/.test(id)||!bahnen().length)return;karteId=id;var erst=true;
 (function neu(){if(O.angetippt()!==id){if(karteId===id)karteId=null;return}laden().then(function(){return(root.AT3SPIEL.rennFrage||O.kern.leute)({frage:'rennen'})}).then(function(d){
   if(O.angetippt()!==id)return;D=d&&d.rennen||D;var z=d&&RN().zeile(d.rennen,T);if(!z)return;O.el().innerHTML=html+'<br>'+z.html;root.AT3SPIEL.rennen=d.rennen;if(erst){erst=false;O.sprich(z.text)}setTimeout(neu,1000)})
  .catch(function(e){console.warn('Rennen:',e)})})()}
function start(o){if(AUS||O)return;O=o;if(o.karte&&o.karte.rennhunde)o.karte.rennhunde({malen:malen,bei:bei,hoehe:hoehe});setInterval(takt,1000);takt()}
root.AT3RENNHUNDE={start:start,karte:karte,hundKarte:hundKarte,lage:lage,spuren:spuren,zustand:function(){return{d:D,sicht:sicht,hunde:HUNDE.length,laufen:HUNDE.filter(function(h){return h.lauf}).length,liste:HUNDE.map(function(h){return{sx:h.sx,sy:h.sy,wx:h.wx,wy:h.wy,id:h.x.f[h.k].id,spur:h.k+1,lauf:h.lauf}})}},aus:function(){return AUS}};
})(typeof self!=='undefined'?self:this);
