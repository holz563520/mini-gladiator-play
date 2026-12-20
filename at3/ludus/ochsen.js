// WAS DIE DATEI TUT: Ochsen am Markt (MARKT_FAHRPLAN.md, Schritt MV7b1): self.L4OCHSEN. Anbindestelle mit fünf Ringen, Tränke und Krippe; die Zugtiere aus dem Stall (ochsenstall.js, MV7a)
// stehen dort angebunden, kauen, schlagen nach Fliegen, spielen mit den Ohren, werfen den Kopf, schnauben, fressen und saufen. Kommt eine Ochsenfuhre (fuhren.js, zieher {art:'ochse'}),
// holt ein Stallknecht genau das gewählte Rind vom Ring, führt es über die Straße zum gewählten Karren, stellt es rückwärts vors Querholz, legt das Joch auf und knüpft die Stricke.
// Das Rind zieht an, der Karren ruckt und rollt (karrenplatz.js rechnet den Karren, hier wird das Gespann davor gesetzt). Heim genauso: ausspannen, zurück an den Ring, saufen.
// · Zeichnungen aus dem Stier-Editor (stier.js, stier-koepfe.js, stier-zug.js, dort unverändert): je Rind und Richtung ein Bildstreifen, gezeichnet in einem Hintergrundkern
//   (Blob-Worker, OffscreenCanvas), 16 Richtungen, davon 9 gezeichnet und 7 gespiegelt, 8 Schritte und ein Stand; am Ring 27 Bilder mit sechs kleinen Bewegungen. Mit Joch in Zughaltung.
//   Je Bild: Kopf (für den Strick) und Jochenden (für die Zugstricke zum Querholz). Bis ein Streifen da ist, steht ein Ersatzbild (Regel 20).
// · Ein Rind hat genau einen Ort: Ring, unterwegs auf dem Platz oder fort. Paar: zwei Rinder nebeneinander am Doppeljoch. Wer nicht an einen der fünf Ringe passt, kommt aus dem Stall.
// · Niemand läuft durch Rinder: kunden.js und karrenplatz.js fragen andere(), das Gespann wartet, wenn vorn jemand geht (wie die Zieher in MV5).
// · Antippen eines Rinds: kurze Karte (Name, Rasse, Form, was es gerade tut). Die volle Tierkarte mit Knöpfen kommt mit MV7b2.
// Texte sprache/ochsen-en.json. Nichts im Spielstand. Notausschalter ?mv7b=0 (auch ?mv7b1=0, ?mv=0, ?mv5=0): Datei wird nicht geladen, Ochsenfuhren laufen dann ohne Bild wie in MV7a.
// Werkzeug tools/mv-ochsen.cjs, Test tests/at3-mv7b1.cjs. Node: Lage, Wege und Geometrie.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,M=root.L4MARKT||(NODE?require('./markt.js'):null),KG=root.L4KARREN||(NODE?require('./karrenplatz.js'):null);if(!M||!KG)return;
var TAU=Math.PI*2,K=KG.K,L=KG.L,RP=1,KS=52/81,ZP=14,VG=46,VK=70;      // ZP: halber Abstand im Paar, VG: Schritt des Rinds (Bodenpunkte je Sekunde), VK: Knecht allein
// ══════ Anbindestelle und Wege (auch Node) ══════
var BAL={x0:880,x1:1388,y:1898,h:22},TR={x0:892,x1:1378,y:1909,h:8},GR=1966,OX=872,KGY=1844;      // Balken, Tränke, Ringgasse, Weg östlich der Straße, Karrengasse
var POSTEN=[880,980,1080,1180,1280,1388];
var RINGE=M.ringe.map(function(r,i){var ne=i%2===0;return{nr:r.nr,x:r.x,y:BAL.y-BAL.h+8,th:ne?-Math.PI/4:-3*Math.PI/4,ne:ne,sx:r.x+(ne?-24:24),sy:1936,kx:r.x+(ne?16:-16),ky:1925}});
var KOMMT={x:1404,y:1848},STALL={x:1250,y:1848};      // der Knecht kommt um das Ende des Balkens; Rinder ohne Ring kommen aus dem Stall
// Platz im Geschirr am Karren nr (Karren steht, Deichsel nach rechts). hinten: Rumpf bis Mitte (Feldpunkte), n Tiere, i welches, d: Winkel gegen die Deichsel.
// Große Rinder stehen schräg zur Karrengasse hin (d bis 3/8 π), damit Kopf und Hörner nicht bis an den nächsten Karren reichen. e: Punkt 13 vor dem Platz (von dort rückwärts hinein)
function lageVor(x,y,a,b,d){return[x+a*Math.cos(d)-b*Math.sin(d),y+(a*Math.sin(d)+b*Math.cos(d))*K]}
function vorKarren(nr,i,n,hinten,d){var p=KG.PLATZ[nr-1],b=n>1?(i?ZP:-ZP):0;d=d||0;var c=lageVor(p.x+L,p.y,hinten+5,b,d),e=lageVor(p.x+L,p.y,hinten+18,b,d);return{x:c[0],y:c[1]+2,b:b,th:d,oben:p.oben,ex:e[0],ey:e[1]+2}}
function winkel(hinten,vorn){var r=hinten+5+vorn;for(var k=0;k<4;k++)if(r*Math.cos(k*Math.PI/8)<=86)return k*Math.PI/8;return 3*Math.PI/8}
// Weg vom Ring (oder Stall) bis vor den Karren, in Feldpunkten; danach dreht das Rind nach rechts und tritt 13 Punkte zurück
function wegHin(start,ring,H){var P=[[start.x,start.y]];if(ring)P.push([start.x+(ring.ne?-6:6),GR]);else P.push([start.x,KGY+4]);
 if(ring)P.push([OX,GR],[OX,1856]);P.push([740,KGY+2],[H.ex,KGY+2],[H.ex,H.ey]);return P}
function wegHeim(H,ring){var P=[[H.x,H.y],[H.ex,H.ey],[H.ex,KGY+2],[740,KGY+2]];if(ring)P.push([OX,1856],[OX,GR],[ring.sx+(ring.ne?-6:6),GR],[ring.sx,ring.sy]);else P.push([STALL.x,KGY+4],[STALL.x,STALL.y-30]);return P}
function wegKnecht(ring){return ring?[[KOMMT.x,KOMMT.y],[KOMMT.x,GR],[ring.kx,GR],[ring.kx,ring.ky]]:[[KOMMT.x,KOMMT.y],[STALL.x+20,KOMMT.y]]}
// Wege in Bodenpunkten (y durch K), damit Schritte zum Boden passen
function bahn(P){var G=P.map(function(p){return[p[0],p[1]/K]}),l=[0],s=0;for(var i=1;i<G.length;i++){s+=Math.hypot(G[i][0]-G[i-1][0],G[i][1]-G[i-1][1]);l.push(s)}return{g:G,l:l,len:s}}
function auf(b,d){var G=b.g,n=G.length-1,i=1;if(d<=0)i=1;else if(d>=b.len)i=n;else while(b.l[i]<d)i++;var a=G[i-1],c=G[i],u=Math.max(0,Math.min(1,(d-b.l[i-1])/((b.l[i]-b.l[i-1])||1)));
 return{x:a[0]+(c[0]-a[0])*u,y:(a[1]+(c[1]-a[1])*u)*K,h:Math.atan2(c[1]-a[1],c[0]-a[0])}}
// Lage eines Punkts am Karren (längs a, quer b, Höhe c) wie karrenplatz.js punkt()
function amKarren(Z,a,b,c){var co=Math.cos(Z.h),si=Math.sin(Z.h);return[Z.x+(Z.ds||0)+a*co-b*si,Z.y+(a*si+b*co)*K-c]}
function richtung(h){return((Math.round(h/(TAU/16))%16)+16)%16}
function spiegel(i){var c=Math.cos(i*TAU/16);return c<-1e-6?(24-i)%16:-1}      // -1: wird selbst gezeichnet, sonst Nummer der gezeichneten Richtung (gespiegelt)
var GEO={BAL:BAL,TR:TR,RINGE:RINGE,POSTEN:POSTEN,KOMMT:KOMMT,STALL:STALL,ZP:ZP,vorKarren:vorKarren,winkel:winkel,lageVor:lageVor,wegHin:wegHin,wegHeim:wegHeim,wegKnecht:wegKnecht,bahn:bahn,auf:auf,amKarren:amKarren,richtung:richtung,spiegel:spiegel};
if(NODE){module.exports=GEO;return}

// ══════ Hauptkern ══════
var L4=root.L4,D=root.document,W=M.werk,LK=KG.leutchen;if(!L4||!D||!W||!LK)return;
if(/[?&](mv7b1?|mv7a)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',TX=null;
var R=W.R,al=W.al,oval=W.oval,linie=W.linie,brett=W.brett,hs=W.hs,shade=W.shade,O=W.O,klein=W.klein;
var E={bytes:0,saetze:0,ms:0,fehler:'',worker:false,schrittMax:0,seilMax:0,jobs:0,ab:0,heim:0},ZN=77713;function zf(){ZN=(ZN*16807)%2147483647;return ZN/2147483647}
function hh(s){var h=2166136261,i;s=String(s);for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h>>>0}
function t(k,p){var s=TX&&TX[k];if(s==null)return k;if(Array.isArray(s))s=s[(zf()*s.length)|0];return String(s).replace(/\{(\w+)\}/g,function(m,n){return p&&p[n]!=null?p[n]:m})}
function ESC(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

// ── Anbindestelle: Balken auf sechs Pfosten, fünf Ringe, Tränke und Krippe davor. Witze: geschienter Pfosten, Parkschild, verbogener Ring 5, Kreidestrich, Suppe ──
L4.bild({id:'mv7b-balken',x:BAL.x0-30,y:BAL.y-BAL.h-46,w:BAL.x1-BAL.x0+60,h:BAL.h+52,fy:BAL.y,fuss:{x:BAL.x0,y:BAL.y-6,w:BAL.x1-BAL.x0,h:6},male:function(g){var X0=BAL.x0-30,Y0=BAL.y-BAL.h-46,i,x,y=BAL.y-BAL.h;g.translate(-X0,-Y0);
 W.schatten(g,(BAL.x0+BAL.x1)/2,BAL.y+1,(BAL.x1-BAL.x0)/2+10,3,.3);
 POSTEN.forEach(function(px,j){W.pfosten(g,px-3,y-4,BAL.y,6,j*5+1,j===1?2:(j&1?-1:1));R(g,px-4,y-6,8,2,'#a07a4c')});
 // Balken: zwei Stücke, in der Mitte überlappt und mit Seil gebunden; Kerben, wo Stricke scheuern
 x=BAL.x0-6;[[BAL.x0-6,1140],[1128,BAL.x1+6]].forEach(function(s,j){brett(g,s[0],y-1+j,s[1]-s[0],6,['#7d5834','#6b4a2c'][j],j*9+3)});W.seil(g,1128,y-3,14,4);
 RINGE.forEach(function(r,j){for(i=0;i<5;i++)R(g,r.x-9+i*4+hs(i+j)*2,y+4,2,1,'#4d361f');var b=j===4;      // Ring: Eisen, Ring 5 aufgebogen
  R(g,r.x-1,y+3,3,2,'#3d3934');for(i=0;i<14;i++){var w=i/14*TAU,rx=b?3:3.4,ry=b?5.2:3.4;R(g,Math.round(r.x+Math.cos(w)*rx),Math.round(r.y+Math.sin(w)*ry+(b?1:0)),1,1,i<7?'#6b655d':'#2b2824')}});
 // Pfosten 2 geschient: drei Wicklungen Seil, eine Latte, ein Zettel
 brett(g,POSTEN[1]+3,y+1,3,BAL.h-3,'#8c6740',41,{ohneNagel:1});for(i=0;i<3;i++)W.seil(g,POSTEN[1]-3,y+3+i*6,10,1);W.zettel(g,POSTEN[1]+9,y-15,['THE KNOT HOLDS.','THE RAIL: MOSTLY.'],5);
 // Parkschild am ersten Pfosten
 W.pfosten(g,BAL.x0-21,y-32,BAL.y,4,7,-1);W.schild(g,BAL.x0-19,y-38,'OX PARKING',7,{s:3,w:64,schief:-.03});W.schild(g,BAL.x0-17,y-25,'Chariots will be eaten.',5,{s:8,farbe:'#a3763f',schief:.02});
 // Ring 5: Kreide auf dem Balken. Kreidestriche am letzten Pfosten
 klein(g,'NO. 5: ASK THE OX',1330,y-6,'#e8e4d4');klein(g,'DAYS WITHOUT',BAL.x1+14,y-20,'#e8e4d4');klein(g,'STAMPEDE:',BAL.x1+14,y-14,'#e8e4d4');klein(g,'0',BAL.x1+6,y-8,'#e8e4d4');linie(g,BAL.x1+3,y-4,BAL.x1+9,y-9,'#e8e4d4',1);klein(g,'1',BAL.x1+13,y-8,'#e8e4d4')}});
L4.gehkarte.setze({x:BAL.x0-24,y:BAL.y-8,w:BAL.x1-BAL.x0+48,h:16},2);
// Tränke und Krippe: ein langer Trog in Abschnitten, Wasser und Heu im Wechsel, einer heißt SOUP
L4.bild({id:'mv7b-trog',x:TR.x0-4,y:TR.y-TR.h-20,w:TR.x1-TR.x0+8,h:TR.h+24,fy:TR.y,fuss:{x:TR.x0,y:TR.y-5,w:TR.x1-TR.x0,h:5},male:function(g){var X0=TR.x0-4,Y0=TR.y-TR.h-20,i,k,y=TR.y-TR.h;g.translate(-X0,-Y0);
 W.schatten(g,(TR.x0+TR.x1)/2,TR.y+1,(TR.x1-TR.x0)/2+4,2,.32);brett(g,TR.x0,y,TR.x1-TR.x0,TR.h,'#5d4028',17);brett(g,TR.x0-2,y-2,TR.x1-TR.x0+4,3,'#8c6740',23);
 RINGE.forEach(function(r,j){var a=r.x-46,b=r.x+46,wa=j%2===0;R(g,a,y,2,TR.h,'#3a2a18');
  if(wa){for(k=a+3;k<b-1;k++){R(g,k,y+1,1,3,hs(k)>.8?'#8fa0a4':'#4a6670');if(hs(k*3)>.93)R(g,k,y+1,2,1,'#d6e0de')}R(g,a+20+j*3,y+1,9,1,'#c9a65a');if(j===2){for(i=0;i<3;i++)R(g,a+52+i*3,y+2,1,1,'#5f7a3a')}}
  else for(i=0;i<70;i++){var x=a+3+hs(i+j*31)*86,yy=y-2+hs(i*3+j)*4;for(k=0;k<5;k++)R(g,x+k*(hs(i)>.5?1:-1),yy+k*.5,1,1,['#e6cd86','#c9a65a','#a98440'][i%3])}});
 W.schild(g,980,y-18,'SOUP',6,{s:5,schief:.04,farbe:'#8a6236'});W.zettel(g,1160,y-17,['DRINKING WATER','(ALSO BATHS)'],5);
 for(i=0;i<5;i++){var x2=TR.x0+40+i*97;R(g,x2,TR.y-1,3,2,'#3a2a18')}}});
// Boden davor: Hufspuren bis zur Straße, Strohreste, zwei Fladen, einer mit Fußabdruck
L4.bild({id:'mv7b-boden',ebene:'hinten',x:840,y:1912,w:560,h:72,male:function(g){g.translate(-840,-1912);var i,k;
 for(i=0;i<60;i++){var x=880+i*8.3,y=GR-3+Math.sin(i*.7)*2+(i&1?4:-2);al(g,.32,function(){oval(g,x,y,2,1.2,'#3a2614')})}
 RINGE.forEach(function(r,j){for(i=0;i<9;i++){var x=r.sx-14+hs(i+j*9)*28,y=1930+hs(i*5+j)*16;al(g,.28,function(){oval(g,x,y,2.2,1.3,'#3a2614')})}for(i=0;i<22;i++){var hx=r.sx-24+hs(i*7+j)*48,hy=1924+hs(i+j*3)*30;for(k=0;k<4;k++)R(g,hx+k,hy+k*.4,1,1,['#e6cd86','#c9a65a'][i&1])}});
 [[1004,1958,0],[1236,1952,1]].forEach(function(f){oval(g,f[0],f[1],6,3,'#4a3620');oval(g,f[0]-1,f[1]-1,4,2,'#5d4528');R(g,f[0]-2,f[1]-2,2,1,'#6f5a38');if(f[2]){R(g,f[0]-3,f[1]-1,7,2,'#2e2214');R(g,f[0]-4,f[1],2,1,'#2e2214')}})}});

// ══════ Bilder der Rinder: Hintergrundkern ══════
function zeichnerKern(G){
 function neu(S,D,th,zug){var a=S.actor(D,'stand');a.SH=S.shapeOf(D);S.step(a,0,0);a.th=a.thH=a.thT=th;a.fs=-1;var t=0,i;if(zug){a.hl=0;a.aq=0}for(i=0;i<45;i++){t+=1/30;S.step(a,1/30,t);a.th=a.thT=th}return{a:a,t:t}}
 function punkte(S,Z,a,t,k,dk,zug){var D=a.cat,SH=a.SH,sz=S.szOf(D,SH),R=S.rig(a,t),c=Math.cos(R.th),s=Math.sin(R.th),nl=R.hcx-R.nbx,hx=R.nbx*c+nl*Math.cos(R.thH),hz=R.nbx*s+nl*Math.sin(R.thH),r1=function(v){return Math.round(v*10)/10},
   o={k:[r1(k*sz*hx),r1(k*sz*(R.hcy+dk*hz))]};
  if(zug&&Z){R.SHneckW=SH.neckW*SH.bulk;var Y=Z.yokePoints(a,R,sz),v=Z.view(0,0,k,R.th,dk),P=function(x,y,z){var p=Z.P(v,x,y,z);return[r1(p[0]),r1(p[1])]};o.j=P(Y.x,Y.y,-Y.half).concat(P(Y.x,Y.y,Y.half),P(Y.x,Y.y,0))}return o}
 function satz(d,leinwand){var S=G.STIER,Z=S.Z,D=S.create(d.rasse,d.seed>>>0,d.form),k=d.k,dk=d.dk,th=d.th,F=[],Mt=[],Wd=320,Hd=260,OX=160,OY=180,zug=d.satz==='zug',clips={},n0,i;
  function bild(a,t){var c=leinwand(Wd,Hd),g=c.getContext('2d');g.imageSmoothingEnabled=false;try{if(zug){var v=Z.view(OX,OY,k,a.th,dk),weg=Math.sin(a.th)<-.002;if(weg)Z.drawYoke(g,a,v,t);S.draw(g,a,OX,OY,k,1,{time:t,dk:dk,back:true,noShadow:true});if(!weg)Z.drawYoke(g,a,v,t)}
   else S.draw(g,a,OX,OY,k,1,{time:t,dk:dk,back:true,noShadow:true})}catch(x){}F.push(c);Mt.push(punkte(S,Z,a,t,k,dk,zug))}
  var r=neu(S,D,th,zug),a=r.a,t=r.t;
  function lauf(n,dt){for(var j=0;j<n;j++){t+=dt;if(zug&&a.go){a.hl=Z.HALTUNG.hl;a.aq=Z.HALTUNG.aq}S.step(a,dt,t);a.th=a.thT=th}}
  var SH=a.SH,sz=S.szOf(D,SH),R0=S.rig(a,t),hinten=Math.round(-(R0.hx-12*SH.rump)*sz*k/d.rp*10)/10;
  if(d.satz==='ring'){clips.ruhe=[0];bild(a,t);
   [['tail',4,1.7],['ears',3,1.8],['toss',4,1.5],['snort',3,1.3]].forEach(function(e){n0=F.length;S.expr(a,e[0],t);for(var j=0;j<e[1];j++){lauf(Math.max(1,Math.round(e[2]/e[1]*30)),1/30);bild(a,t)}clips[e[0]]=F.slice(n0).map(function(x,j){return n0+j});lauf(20,1/30)});
   n0=F.length;S.head(a,'graze');for(i=0;i<4;i++){lauf(10,1/30);bild(a,t)}lauf(6,1/30);bild(a,t);lauf(6,1/30);bild(a,t);clips.fressen=F.slice(n0).map(function(x,j){return n0+j});S.head(a,'up')}
  else{clips.stand=[F.length];bild(a,t);S.go(a,'walk');lauf(140,1/60);var c0=a.cyc,ox0=a.ox,oz0=a.oz,f=0;n0=F.length;
   for(i=0;i<1200&&f<6;i++){lauf(1,1/240);if(a.cyc>=c0+f/6){bild(a,t);f++}}while(a.cyc<c0+1&&i<2400){lauf(1,1/240);i++}
   clips.geh=F.slice(n0).map(function(x,j){return n0+j});clips.schritt=Math.max(8,Math.round(Math.hypot(a.ox-ox0,a.oz-oz0)*sz*k/d.rp*10)/10)}
  // jedes Bild knapp beschnitten und nebeneinander gelegt (spart gut die Hälfte gegenüber einem gemeinsamen Rahmen)
  var FR=[],sx=0,hm=1;F.forEach(function(c){var p=c.getContext('2d').getImageData(0,0,Wd,Hd).data,x,y,x0=Wd,y0=Hd,x1=0,y1=0;for(y=0;y<Hd;y++)for(x=0;x<Wd;x++)if(p[(y*Wd+x)*4+3]>20){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
   if(x1<x0){x0=OX-2;x1=OX+2;y0=OY-2;y1=OY}x0-=1;y0-=1;x1+=2;y1+=2;FR.push({x0:x0,y0:y0,sx:sx,w:x1-x0,h:y1-y0,ax:OX-x0,ay:OY-y0});sx+=x1-x0;hm=Math.max(hm,y1-y0)});
  var out=leinwand(Math.max(1,sx),hm),o=out.getContext('2d');F.forEach(function(c,j){var f=FR[j];o.drawImage(c,f.x0,f.y0,f.w,f.h,f.sx,0,f.w,f.h);delete f.x0;delete f.y0});
  return{c:out,bw:sx,bh:hm,fr:FR,n:F.length,clips:clips,m:Mt,hinten:hinten}}
 G.MV7BZ={satz:satz}}
function zeichnerQuelle(){var b=new URL('../../',SKRIPT||root.location.href).href,v=V?'?v='+V:'';return 'self.window=self;\n'+
 'importScripts('+JSON.stringify(b+'stier.js'+v)+','+JSON.stringify(b+'stier-koepfe.js'+v)+','+JSON.stringify(b+'stier-zug.js'+v)+');\n'+
 '('+zeichnerKern.toString()+')(self);\n'+
 'onmessage=function(e){var d=e.data,t0=performance.now();try{var r=self.MV7BZ.satz(d,function(w,h){return new OffscreenCanvas(w,h)}),b=r.c.transferToImageBitmap();delete r.c;r.id=d.id;r.bild=b;r.ms=performance.now()-t0;postMessage(r,[b])}catch(x){postMessage({id:d.id,fehler:String(x&&x.message||x)})}}'}
var WK=null,WK_AUS=false,AUF={},WARTE=[],LAUF=0,HAUPT=false,HLADE={};
function worker(){if(WK||WK_AUS)return WK;try{if(!root.OffscreenCanvas)throw 0;var u=URL.createObjectURL(new Blob([zeichnerQuelle()],{type:'text/javascript'}));WK=new Worker(u);URL.revokeObjectURL(u);E.worker=true;
  WK.onmessage=function(e){var d=e.data||{},A=AUF[d.id];LAUF=Math.max(0,LAUF-1);delete AUF[d.id];if(A){if(d.bild)satzDa(A,d,d.bild);else if(!A.weg){E.fehler=d.fehler;A.T.fehl=1}}weiter()};
  WK.onerror=function(e){if(e&&e.preventDefault)e.preventDefault();E.fehler='worker '+(e&&e.message||'');WK_AUS=true;E.worker=false;try{WK.terminate()}catch(x){}WK=null;LAUF=0;WARTE=Object.keys(AUF).map(function(k){return AUF[k]}).concat(WARTE);AUF={};weiter()}}catch(x){WK_AUS=true;WK=null}return WK}
function weiter(){while(WARTE.length&&LAUF<2){var A=WARTE.shift();if(A.weg||A.T.weg)continue;if(worker()){AUF[A.id]=A;LAUF++;WK.postMessage(A.d);continue}WARTE.unshift(A);HAUPT=true;break}}
function hauptZeichnen(){if(!HAUPT||!WARTE.length)return;var fehlt=['stier','stier-koepfe','stier-zug'].filter(function(n){return !HLADE[n]&&!(n==='stier'&&root.STIER)});
 if(fehlt.length){var n=fehlt[0];if(HLADE[n]===undefined){HLADE[n]=0;var s=D.createElement('script');s.src=BASIS+'../../'+n+'.js'+(V?'?v='+V:'');s.onload=function(){HLADE[n]=1};s.onerror=function(){HLADE[n]=1;E.fehler='load '+n};D.head.appendChild(s)}return}
 var A=WARTE.shift();if(A.weg||A.T.weg)return;if(!root.MV7BZ)zeichnerKern(root);var t0=root.performance.now();try{var r=root.MV7BZ.satz(A.d,W.leinwand);r.ms=root.performance.now()-t0;satzDa(A,r,r.c)}catch(x){E.fehler=String(x);A.T.fehl=1}}
function satzDa(A,r,b){var T=A.T;if(A.weg){if(b&&b.close)b.close();return}if(A.key==='zug0'&&r.fr&&r.fr[r.clips.stand[0]]){var F0=r.fr[r.clips.stand[0]];A.o.vorn=F0.w-F0.ax}T.b=b;T.fr=r.fr;T.bytes=r.bw*r.bh*4;T.n=r.n;T.clips=r.clips;T.m=r.m;T.ms=r.ms;E.saetze++;E.ms+=r.ms||0;E.bytes+=T.bytes;if(r.hinten>10)A.o.hinten=r.hinten;A.o.neu=true}
// Satz eines Rinds: art 'ring' (Blick zum Balken) oder 'geh'/'zug' je Richtung 0–15 (gespiegelte holen sich die gezeichnete)
var GEN=0;function satz(o,art,i){var key=art==='ring'?'ring':art+i,T=o.s[key];if(T)return T;
 var th=art==='ring'?-Math.PI/4:i*TAU/16;T=o.s[key]={fehl:0};
 var A={T:T,o:o,key:key,id:o.nr+':'+key+':'+(++GEN),d:{rasse:o.rasse,form:o.form,seed:o.seed,satz:art==='ring'?'ring':art,th:th,k:KS*RP,dk:K,rp:RP}};A.d.id=A.id;WARTE.push(A);weiter();return T}
function frei(o,nur){Object.keys(o.s).forEach(function(k){if(nur&&k.indexOf(nur)!==0)return;var T=o.s[k];if(T.b){E.bytes-=T.bytes;if(T.b.close)T.b.close()}else T.weg=1;delete o.s[k]});WARTE.forEach(function(A){if(A.o===o&&(!nur||!A.T.b&&!o.s[A.key]))A.weg=1})}
// Welcher Streifen für Richtung i: {T, sp (gespiegelt)}
function streif(o,art,i){var m=spiegel(i);return{T:satz(o,art,m<0?i:m),sp:m>=0}}

// ══════ Rinder ══════
var OCHS={},LISTE=[],PROBE=null,HOLT=0,ZULETZT=-99,UHR=0,REDE=0;
function kern(){if(PROBE)return PROBE;var S=root.AT3SPIEL;return S&&S.kern?S.kern():null}
function holen(){var k=kern();if(!k||!k.ochsen||HOLT)return;HOLT=1;ZULETZT=UHR;k.ochsen().then(function(r){HOLT=0;liste((r&&r.tiere)||[])},function(e){HOLT=0;E.fehler='ochsen '+e})}
function liste(T){var da={};T.filter(function(x){return x&&x.zug&&(x.wohnt==='stall'||x.wohnt==='pen'||x.wohnt==='road')&&x.rasse}).forEach(function(x){da[x.nr]=1;var o=OCHS[x.nr];
  if(!o){o=OCHS[x.nr]={nr:x.nr,id:x.id,s:{},st:'nirgends',x:-999,y:-999,h:0,weg:0,clip:'ruhe',cf:0,ct:0,warte:1+zf()*3,ring:-1,hinten:0,fig:null,joch:false,bf:0}}
  if(o.rasse&&(o.rasse!==x.rasse||o.form!==x.form))frei(o);o.rasse=x.rasse;o.form=x.form;o.seed=hh(x.id);o.name=x.name;o.rasseName=x.rasseName;o.formName=x.formName;o.wohnt=x.wohnt;o.karre=x.karre;o.muede=x.muede;o.liegt=x.liegt;o.daten=x;if(!o.hinten)o.hinten=hintenSchaetzung(x)});
 Object.keys(OCHS).forEach(function(n){if(!da[n]){var o=OCHS[n];if(o.job)return;wegOchs(o)}});
 LISTE=Object.keys(OCHS).map(function(n){return OCHS[n]}).sort(function(a,b){return a.nr-b.nr});ringe()}
function hintenSchaetzung(x){return x.riese?40:32}
function wegOchs(o){frei(o);if(o.fig)L4.entferne(o.fig.id);delete OCHS[o.nr]}
// Ringe verteilen: wer daheim ist, behält seinen Ring; Neue nehmen den ersten freien
function ringe(){var belegt={};LISTE.forEach(function(o){if(o.ring>=0&&o.wohnt!=='road')belegt[o.ring]=o});LISTE.forEach(function(o){if(o.wohnt==='road'){if(!o.job){o.st='fort';o.ring=o.ring}return}
  if(o.ring<0)for(var i=0;i<5;i++)if(!belegt[i]){belegt[i]=o;o.ring=i;break}
  if(o.st==='nirgends'||o.st==='fort'&&!o.job){if(o.ring>=0)anRing(o);else{o.st='stall';o.x=o.y=-999}}});
 LISTE.forEach(function(o){if(o.ring>=0&&belegt[o.ring]!==o&&!o.job)o.ring=-1})}
function anRing(o){var r=RINGE[o.ring];ringLeben(o);o.neu=true;o.st='ring';o.x=r.sx;o.y=r.sy;o.h=r.th;o.ringNe=r.ne;o.clip='ruhe';o.cf=0;o.warte=1+zf()*4;o.joch=false;figur(o)}
var NIE=1e-6;function ringLeben(o){var r=RINGE[o.ring];if(o.rl&&o.rl.ring===o.ring)return;if(o.rl)L4.entferne(o.rl.id);o.rr={x:r.sx-70,y:r.sy-104,w:140,h:118};o.rl=L4.leben({id:'mv7b-ring-'+o.nr,ebene:'sortiert',fy:r.sy+o.nr*.001,fps:NIE,rect:o.rr,male:function(g){if(o.st==='ring')ochsMalen(g,o)}});o.rl.ring=o.ring}
// Figur je Rind. male: Strick hinten, Rind, Strick vorn
var SCHATT=null;function schattenBild(){var c=W.leinwand(120,40),g=c.getContext('2d');g.globalAlpha=.2;oval(g,60,20,42,14,'#1d160c');g.globalAlpha=.24;oval(g,60,20,34,10,'#1d160c');return c}
function figur(o){if(o.fig)return;o.fig=L4.figur({id:'mv7b-ochse-'+o.nr,art:'karren',x:o.x,y:o.y,fy:o.y,bw:70,bh:96,unten:34,tw:34,th:40,male:function(g){if(o.st!=='ring')ochsMalen(g,o)},tippen:function(){oeffne(o)}})}
function setze(o){var f=o.fig;if(o.neu&&o.rr){L4.neuStelle(o.rr)}o.neu=false;if(!f)return;if(o.st==='fort'||o.st==='stall'||o.st==='nirgends'){f.x=f.y=f.fy=-999;return}f.x=Math.round(o.x);f.y=Math.round(o.y);f.fy=Math.round(o.y)+(o.vor||0)+o.nr*.001;
 if(o.st==='ring'){f.bw=f.bh=f.unten=1;f.x=Math.round(o.x);f.fy=Math.round(o.y)+.001;return}var e=o.ext;if(e){f.bw=Math.ceil(Math.max(-e[0],e[1]))+2;f.bh=Math.ceil(-e[2])+2;f.unten=Math.ceil(e[3])+3}else{f.bw=70;f.bh=96;f.unten=34}}
// Bild jetzt: Satz, Bildnummer, Spiegel
function jetztBild(o){var T,sp=false,f=0,i=richtung(o.h);
 if(o.st==='ring'){T=satz(o,'ring');sp=!o.ringNe;var c=T.clips&&T.clips[o.clip];f=c?c[Math.min(c.length-1,o.cf)]:0}
 else{if(!o.joch)i=(Math.round(i/2)*2)%16;var s=streif(o,o.joch?'zug':'geh',i);T=s.T;sp=s.sp;if(T.clips){var gn=T.clips.geh.length;if(o.geht)f=T.clips.geh[((Math.floor(o.weg/T.clips.schritt*gn)%gn)+gn)%gn];else if(o.lehnt)f=T.clips.geh[2];else f=T.clips.stand[0]}}
 return{T:T,f:f,sp:sp}}
function pkt(B,j,which){var m=B.T.m&&B.T.m[B.f];if(!m)return null;var w=B.sp&&which!=='k'&&which<2?1-which:which,p=which==='k'?m.k:m.j?[m.j[w*2],m.j[w*2+1]]:null;if(!p)return null;return[B.sp?-p[0]:p[0],p[1]]}
function ochsMalen(g,o){var B=jetztBild(o),T=B.T,x=Math.round(o.x),y=Math.round(o.y)+(o.hub||0),i,s0=SCHATT||(SCHATT=schattenBild()),co=0,si=0;
 o.bild=B;var S=seile(o,B,x,y);S.forEach(function(s){if(!s.vorn)seil(g,s)});
 var hc=Math.cos(o.h),hn=Math.sin(o.h),hl=o.hinten||30,off=hl*.12;g.save();g.translate(x+hc*off,y+1+hn*off*K);g.transform(hc,hn*K,-hn,hc*K,0,0);g.scale(hl*2.3/80,hl*.95/26);g.drawImage(s0,-60,-20);g.restore();      // Schatten liegt längs unter dem Körper (Boden mit K gestaucht), auch schräg: alle vier Hufe stehen darauf
 
 var F=T.b&&T.fr[B.f];if(F){if(B.sp){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(T.b,F.sx,0,F.w,F.h,-F.ax,y-F.ay,F.w,F.h);g.restore()}else g.drawImage(T.b,F.sx,0,F.w,F.h,x-F.ax,y-F.ay,F.w,F.h)}
 else ersatz(g,o,x,y);
 S.forEach(function(s){if(s.vorn)seil(g,s)});var l=F?(B.sp?-(F.w-F.ax):-F.ax):-30,r2=F?(B.sp?F.ax:F.w-F.ax):30,tp=F?-F.ay:-50,bt=F?F.h-F.ay:6;
 S.forEach(function(s){[[s.x0,s.y0],[s.x1,s.y1]].forEach(function(p){l=Math.min(l,p[0]-x);r2=Math.max(r2,p[0]-x);tp=Math.min(tp,p[1]-y-2);bt=Math.max(bt,p[1]-y+(s.d||0)+3)})});o.ext=[l-2,r2+2,tp-4,Math.max(bt,8)]}
// Ersatzbild (Regel 20): dunkle Gestalt mit Hörnern, bis der Streifen da ist
function ersatz(g,o,x,y){var c=Math.cos(o.h),s=Math.sin(o.h),l=30*Math.abs(c)+12,h=(18+10*Math.abs(s));oval(g,x,y-h,l,9,'#2e241a');oval(g,x+c*l*.9,y-h-6,6,5,'#3a2c20');R(g,x+c*l*.9-6,y-h-14,2,4,'#cfc2a0');R(g,x+c*l*.9+4,y-h-14,2,4,'#cfc2a0');
 for(var i=0;i<4;i++)R(g,x-l*.6+i*l*.4,y-h+6,3,h-6,'#2a2016')}
// Stricke: vom Ring zum Kopf (am Ring), vom Knecht zum Kopf (führen), von den Jochenden zum Querholz (Gespann)
function seile(o,B,x,y){var S=[],k=pkt(B,0,'k');if(o.st==='ring'&&k){var r=RINGE[o.ring];S.push({x0:r.x,y0:r.y+3,x1:x+k[0],y1:y+k[1],d:Math.max(1,6-Math.abs(r.x-x-k[0])*.05),vorn:false})}
 if(o.fuehrt&&o.fuehrt.q&&!o.fuehrt.q.aus&&k){var q=o.fuehrt.q,h=o.fuehrt.hand||[q.dir?-7:7,-24],hx=q.x+h[0],hy=q.y+h[1];S.push({x0:hx,y0:hy,x1:x+k[0],y1:y+k[1],d:Math.max(1,Math.min(9,18-Math.hypot(hx-x-k[0],hy-y-k[1])*.35)),vorn:q.y>o.y})}
 if(o.zug&&o.zug.Z&&o.joch){var Z=o.zug.Z,j0=pkt(B,0,0),j1=pkt(B,0,1);if(j0&&j1){var hub=Math.round((Z.b||0)-(Z.hub||0)),n=o.zug.n,qb=n>1?(o.zug.i?[3,19]:[-19,-3]):[-19,19];
   [[j0,qb[0]],[j1,qb[1]]].forEach(function(e,w){if(!o.zug.seil[w])return;var a=amKarren(Z,L,e[1],21),sx=a[0],sy=a[1]+hub,ex=x+e[0][0],ey=y+e[0][1],tief=(L*Math.sin(Z.h)+e[1]*Math.cos(Z.h));
    var l=Math.hypot(ex-sx,ey-sy);E.seilMax=Math.max(E.seilMax,l);S.push({x0:sx,y0:sy,x1:ex,y1:ey,d:o.zug.straff?.6:3.5,vorn:tief>(L*Math.sin(Z.h)),dick:1})})}
  if(n>1&&o.zug.i===1&&o.zug.paar&&o.zug.paar.bild){var p2=o.zug.paar,B2=p2.bild,m0=pkt(B,0,2),m1=pkt(B2,0,2);if(m0&&m1)S.push({x0:x+m0[0],y0:y+m0[1],x1:Math.round(p2.x)+m1[0],y1:Math.round(p2.y)+m1[1],d:0,balken:1,vorn:true})}}
 return S}
function seil(g,s){var n=Math.max(2,Math.ceil(Math.hypot(s.x1-s.x0,s.y1-s.y0)/2.6)),i;if(s.balken){linie(g,s.x0,s.y0,s.x1,s.y1,O,3);linie(g,s.x0,s.y0-1,s.x1,s.y1-1,'#8a5e30',2);linie(g,s.x0,s.y0-1,s.x1,s.y1-1,'#b0844a',1);return}
 for(i=0;i<=n;i++){var u=i/n,x=s.x0+(s.x1-s.x0)*u,y=s.y0+(s.y1-s.y0)*u+Math.sin(u*Math.PI)*s.d;if(s.dick){g.fillStyle=(i>>1)&1?'#8a7448':'#5a4628';g.fillRect(Math.round(x),Math.round(y),2,2)}else{g.fillStyle=(i>>1)&1?'#a88f62':'#7a6440';g.fillRect(Math.round(x),Math.round(y),2,1)}}}

// ── Am Ring: eigene Zeit je Tier, sechs kleine Bewegungen ──
var CLIPS=[['tail',.3,1.7],['ears',.18,1.8],['fressen',.27,0],['toss',.1,1.5],['snort',.15,1.3]];
function amRing(o,dt){var T=satz(o,'ring');if(!T.clips)return;if(o.clip==='ruhe'){o.warte-=dt;if(o.warte>0)return;var w=zf(),s=0,c='tail';for(var i=0;i<CLIPS.length;i++){s+=CLIPS[i][1];if(w<s){c=CLIPS[i][0];break}}o.clip=c;o.cf=0;o.ct=0;o.kau=c==='fressen'?3+zf()*4:0;o.runter=true;o.neu=true;return}
 var L2=T.clips[o.clip],n=L2.length;o.ct+=dt;
 if(o.clip==='fressen'){var tf=.3,cf0=o.cf;if(o.runter&&o.cf<3){if(o.ct>tf){o.ct=0;o.cf++}}else if(o.runter){o.kau-=dt;if(o.ct>.38){o.ct=0;o.cf=o.cf===4?5:4}if(o.kau<=0){o.runter=false;o.cf=3}}else{if(o.ct>tf){o.ct=0;o.cf--;if(o.cf<0)ruhe(o)}}if(o.cf!==cf0)o.neu=true;return}
 var d=CLIPS.filter(function(c){return c[0]===o.clip})[0][2]/n;if(o.ct>d){o.ct=0;o.cf++;o.neu=true;if(o.cf>=n)ruhe(o)}}
function ruhe(o){o.clip='ruhe';o.cf=0;o.warte=2+zf()*6;o.neu=true}

// ══════ Gespann: ein Auftrag je Karren ══════
var JOBS={};
function knecht(J){if(J.kq)return J.kq;var q=J.kq=LK.neu(-(30+J.nr),'mv7b-knecht-'+J.nr,function(){if(J.ox[0])oeffne(J.ox[0])});q.nr=J.nr;q.aus=true;['werfen','tragen'].forEach(function(u){LK.streifen(q,u,false)});return q}
function knechtWeg(J){if(J.kq){LK.weg(J.kq);J.kq=null}}
function sage(q,k,p,ms){if(!q||q.aus||UHR<REDE)return;var s=t(k,p);if(!s||s===k)return;LK.sage(q,s,ms||2300);REDE=UHR+(ms||2300)/1000+.6}
function hast(){var k=kern(),Z=k&&k.zustand,f=20*(Z&&Z.tempo||1);return f>50?1.45:f>30?1.2:1}
function neuerJob(Z,heim){if(heim)Z.ochsSofort=false;var nrs=Z.ochs.nrs,J={nr:Z.nr,Z:Z,nrs:nrs,ab:Z.ochs.ab,ox:[],st:heim?'dran':'kommt',t:0,kq:null};E.jobs++;
 nrs.forEach(function(n,i){var o=OCHS[n];if(!o){o=OCHS[n]={nr:n,id:'w'+n,s:{},st:'nirgends',x:-999,y:-999,h:0,weg:0,clip:'ruhe',cf:0,ct:0,warte:2,ring:-1,hinten:32,fig:null,joch:false,rasse:'maremmana',form:'ox',seed:n*7919,name:(Z.ochs.namen||[])[i]||'Ox',rasseName:'',formName:'Ox'};LISTE.push(o)}
  if(o.job&&o.job!==J)o.job.ox=o.job.ox.filter(function(x){return x!==o});o.job=J;o.i=i;J.ox.push(o);figur(o);vorbestellen(o,heim?'zug':'')});
 if(heim){J.delta=dWinkel(J);J.ox.forEach(function(o){o.joch=true;anhaengen(J,o);o.st='dran'});var q=knecht(J);q.aus=false;J.st='dran';E.heim++}
 else{var q2=knecht(J);var o0=J.ox[0],r=o0.ring>=0?RINGE[o0.ring]:null;q2.pf=bahn(wegKnecht(r));q2.d=0;q2.aus=false;q2.halt=['joch',0];var s=auf(q2.pf,0);q2.x=s.x;q2.y=s.y}
 JOBS[Z.nr]=J;return J}
function vorbestellen(o,nur){for(var i=0;i<16;i++){if(nur!=='geh')streif(o,'zug',i);if(nur!=='zug'&&!(i&1))streif(o,'geh',i)}}
function anhaengen(J,o){var n=J.ox.length;o.zug={Z:J.Z,n:n,i:o.i,seil:[true,true],straff:false,paar:n>1?J.ox[1-o.i]:null};o.vor=1}
// Lage im Geschirr aus dem Karren
function amGeschirr(o){var z=o.zug,Z=z.Z,b=z.n>1?(z.i?ZP:-ZP):0,d=z.dc||0,q=amKarren(Z,L,0,0),p=lageVor(q[0],q[1],o.hinten+5,b,Z.h+d);o.x=p[0];o.y=p[1]+2;o.h=Z.h+d}
function dWinkel(J){var w=0;J.ox.forEach(function(o){w=Math.max(w,winkel(o.hinten||30,o.vorn||(o.hinten||30)*1.7))});return w}
function dJetzt(J,Z){var d=J.delta||0;if(Z.ph==='fort')return d*Math.max(0,1-(Z.d||0)/70);if(Z.ph==='heim'){if(!Z.faehrt||!Z.B)return 0;return d*Math.max(0,1-(Z.B.len-Z.d)/70)}return d}
// Sofort fertig im Joch (wer zu spät hinschaut, oder wenn die Szene abkürzt)
function sofort(J){J.delta=dWinkel(J);J.ox.forEach(function(o){o.joch=true;anhaengen(J,o);o.zug.dc=J.delta;o.st='dran';o.geht=false;o.fuehrt=null;amGeschirr(o);o.zug.straff=false});var q=knecht(J);q.aus=false;q.halt=null;J.st='dran';J.t=0}
function jobAus(J,heimZumRing){J.ox.forEach(function(o){o.neu=true;frei(o,heimZumRing?'zug':'');o.job=null;o.zug=null;o.fuehrt=null;o.geht=false;o.joch=false;o.vor=0;if(heimZumRing&&o.ring>=0)anRing(o);else if(heimZumRing){o.st='stall';o.x=o.y=-999}else o.st='fort';setze(o)});knechtWeg(J);delete JOBS[J.nr]}
// Gehen auf einer Bahn: Rind folgt, schaut voraus, wartet höchstens 10 s auf andere
function vorne(o,b,d,v){var A=andere2(o),s,p;for(s=.2;s<1.3;s+=.25){var dd=d+s*v;if(dd>b.len)break;p=auf(b,dd);for(var i=0;i<A.length;i++)if(KG.stoss(p.x,p.y,A[i],s,22,9)&&!KG.stoss(o.x,o.y,A[i],0,22,9))return false}return true}
function andere2(o){var A=[],j=o.job?o.job.nr:-9;try{A=KG.mitKunden().filter(function(x){return x.ochs!==o.nr&&!(x.job&&x.job===j)})}catch(e){}return A}
function gehen(o,b,dt,v,rueck){if(!o.bb||o.bb!==b){o.bb=b;o.d=0;o.wt=0;o.blick=0}o.blick-=dt;if(o.blick<=0&&!rueck){o.blick=.25;o.frei=o.wt>10||vorne(o,b,o.d,v)}if(!o.frei&&!rueck){o.wt+=dt;o.geht=false;return false}
 var alt=o.d;o.d=Math.min(b.len,o.d+v*dt);var p=auf(b,o.d);o.x=p.x;o.y=p.y;o.weg+=(o.d-alt)*(rueck?-1:1);o.geht=true;var zh=rueck?p.h+Math.PI:p.h;o.h=dreh(o.h,zh,dt*3.2);return o.d>=b.len}
function dreh(h,z,m){var d=z-h;d-=Math.round(d/TAU)*TAU;return h+Math.max(-m,Math.min(m,d))}
function drehen(o,z,dt){var a=o.h;o.h=dreh(o.h,z,dt*1.6);o.weg+=Math.abs(o.h-a)*20;o.geht=Math.abs(o.h-a)>1e-4;var d=z-o.h;d-=Math.round(d/TAU)*TAU;return Math.abs(d)<.02}
// Knecht: läuft eine Bahn ab, führt, arbeitet
function kGehen(q,b,dt,v){var alt=q.d||0;q.d=Math.min(b.len,alt+v*dt);var p=auf(b,q.d),px=q.x;q.x=p.x;q.y=p.y;q.weg=(q.weg||0)+(q.d-alt);q.pose=q.halt?'tragen':'gehen';if(Math.abs(q.x-px)>.05)q.dir=q.x<px?1:0;q.b=q.halt?(Math.floor(q.weg/4)%8):(Math.floor(q.weg/4)&7);return q.d>=b.len}
function kZu(q,x,y,dt,v){var dx=x-q.x,dy=y-q.y,l=Math.hypot(dx,dy),s=v*dt;q.pose=q.halt?'tragen':'gehen';if(Math.abs(dx)>1)q.dir=dx<0?1:0;q.weg=(q.weg||0)+Math.min(s,l);q.b=Math.floor(q.weg/4)&7;if(l<=s){q.x=x;q.y=y;return true}q.x+=dx/l*s;q.y+=dy/l*s;return false}
function kArbeit(q,dt,dir){q.pose='werfen';q.dir=dir;q.ab=(q.ab||0)+dt*9;q.b=1+(Math.floor(q.ab)%4)}
function kStehe(q,dir){q.pose=(UHR*.5+q.nr)%3<1?'umschauen':'stehen';q.b=Math.floor(UHR+q.nr)&1;if(dir!=null)q.dir=dir}
function hand(q){return[q.dir?-6:6,-25]}
// Einen Schritt im Auftrag
function jobSchritt(J,dt){var Z=J.Z,q=J.kq,v=VG*hast(),i;J.t+=dt;
 if(q&&q.m&&q.m.g&&!(q.m.s.tragen&&q.m.s.werfen)){LK.streifen(q,'tragen',false);LK.streifen(q,'werfen',false)}      // Streifen erst bestellbar, wenn die Figurdaten da sind; ohne sie gleitet der Knecht im Stand-Bild
 // Weltkern und Szene: Karren schon fort, wieder daheim oder auf dem Heimweg
 if(J.st!=='los'&&J.st!=='heimweg'&&J.st!=='bindet'&&J.st!=='kgeht'){if(!Z.ochs){jobAus(J,true);return}if(Z.ph==='weg'){jobAus(J,false);return}}
 switch(J.st){
 case'kommt':      // Knecht kommt mit dem Joch auf dem Kopf zum Ring (oder zum Stall)
  if(Z.ochsSofort||Z.ph==='fort'||Z.ph==='heim'){Z.ochsSofort=false;sofort(J);break}
  if(kGehen(q,q.pf,dt,VK*hast())){J.st='bindet';J.t=0;sage(q,'kommt')}break;
 case'bindet':var o0=J.ox[0];kArbeit(q,dt,o0.ringNe?1:0);if(J.t>1.0){J.ox.forEach(function(o,k){var r=o.ring>=0?RINGE[o.ring]:null,H=vorKarren(J.nr,k,J.ox.length,o.hinten,dWinkel(J));if(!r){o.x=STALL.x;o.y=STALL.y-30;o.h=Math.PI/2}
    o.bh=bahn(wegHin(r?{x:o.x,y:o.y}:{x:STALL.x,y:STALL.y-30},r,H));o.delta=H.th;o.neu=true;o.H=H;o.st=k?'wartet':'dreht';o.ring=r?o.ring:o.ring;o.fuehrt=k?null:{q:q};o.lag=k*1.4});
   q.halt=['joch',0];J.delta=J.ox[0].delta;J.st='fuehrt';J.t=0}break;
 case'fuehrt':var fertig=true;J.ox.forEach(function(o,k){if(o.st==='wartet'){o.lag-=dt;if(o.lag<=0&&(k===0||J.ox[0].d>58))o.st='dreht';fertig=false;return}
   if(o.st==='dreht'){var p1=auf(o.bh,4);if(drehen(o,p1.h,dt)){o.st='geht';o.bb=null;frei(o,'ring')}fertig=false;return}
   if(o.st==='geht'){if(gehen(o,o.bh,dt,v))o.st='parkt';fertig=false;return}
   if(o.st==='parkt'){if(drehen(o,o.H.th,dt)){o.st='zurueck';o.bz=bahn([[o.x,o.y],[o.H.x,o.H.y]]);o.bb=null;o.geht=false}fertig=false;return}
   if(o.st==='zurueck'){if(gehen(o,o.bz,dt,16,true)){o.st='steht';o.geht=false;o.x=o.H.x;o.y=o.H.y;o.h=o.H.th}fertig=false;return}if(o.st!=='steht')fertig=false});
  // Knecht vorneweg, Strick in der Hand; am Karren tritt er zur Seite
  var a=J.ox[0];if(a.st==='dreht'||a.st==='geht'){var dq=Math.min(a.bh.len,(a.d||0)+30),p=auf(a.bh,dq),sx=Math.sin(p.h)*14,sy=Math.max(0,-Math.cos(p.h))*14*K+4;kZu(q,p.x+sx,p.y+sy,dt,v*1.35);if(a.st==='geht'&&a.d<a.bh.len-30&&zf()<dt*.05)sage(q,'fuehrt')}
  else{var s2=amKarren({x:a.H.x,y:a.H.y-2,h:a.H.th},50,20,0);if(kZu(q,s2[0],s2[1],dt,VK))kStehe(q,1)}
  if(fertig){J.st='joch';J.t=0;J.ox.forEach(function(o){o.fuehrt=null});sage(q,'joch')}break;
 case'joch':      // Joch auflegen (1,2 s), dann die Stricke links und rechts
  var o1=J.ox[0],n=J.ox.length,nah=n>1?J.ox[1]:o1,pn=amKarren({x:nah.x,y:nah.y-2,h:nah.h},12,16,0),qb=amKarren(Z,L,n>1?19:19,0);
  if(J.t<1.2){if(kZu(q,pn[0],pn[1],dt,VK))kArbeit(q,dt,1);if(J.t>.9&&q.halt){q.halt=null;J.ox.forEach(function(o){o.joch=true;anhaengen(J,o);o.zug.dc=J.delta||0;o.zug.seil=[false,false]})}}
  else if(J.t<2.4){if(kZu(q,qb[0]+3,qb[1]+4,dt,VK))kArbeit(q,dt,0);if(J.t>2.2)J.ox.forEach(function(o){if(o.zug)o.zug.seil[1]=true})}
  else if(J.t<3.4){var qf=amKarren(Z,L,-12,0);if(kZu(q,qf[0]+2,qf[1]+6,dt,VK))kArbeit(q,dt,0);if(J.t>3.2)J.ox.forEach(function(o){if(o.zug)o.zug.seil[0]=true;frei(o,'geh')})}
  else{var vor=amKarren({x:o1.x,y:o1.y-2,h:o1.h},46,20,0);if(kZu(q,vor[0],vor[1],dt,VK)){kStehe(q,1);J.st='dran';J.t=0;J.ox.forEach(function(o){o.st='dran'});sage(q,'fertig')}}
  J.ox.forEach(function(o){if(o.zug)amGeschirr(o)});break;
 case'dran':      // im Geschirr: Lage aus dem Karren, Schritte aus dem Weg, der Knecht geht am Kopf mit
  Z.ochsBereit=true;var roll=Z.ph==='fort'||Z.ph==='heim'&&Z.faehrt,zieht=Z.ph==='greift'&&Z.t>1.5;
  var dc=dJetzt(J,Z);J.ox.forEach(function(o){var ax=o.x,ay=o.y;o.zug.dc=dc;amGeschirr(o);var dw=Math.hypot(o.x-ax,(o.y-ay)/K);if(roll&&dw<20)o.weg+=dw;o.geht=roll&&Z.v>2;o.lehnt=zieht||roll&&!o.geht;o.zug.straff=zieht||roll;o.hub=zieht?Math.round(Math.sin(J.t*9)*.6):0;if(roll&&zf()<dt*2.5)staub(o)});
  if(zieht&&!J.gesagt){J.gesagt=1;sage(q,'zieht')}
  var f=J.ox[J.ox.length-1],ks=amKarren({x:f.x,y:f.y-2,h:f.h},46,20,0);if(roll){var px=q.x;q.x=ks[0];q.y=ks[1];q.weg=(q.weg||0)+Math.hypot(q.x-px,0)+Z.v*dt*.6;q.pose='gehen';q.dir=Math.cos(Z.h)<-.2?1:Math.cos(Z.h)>.2?0:q.dir;q.b=Math.floor(q.weg/4)&7}
  else if(Z.ph==='heim'&&!Z.faehrt){q.x=ks[0];q.y=ks[1];kStehe(q)}else if(Z.ph!=='abladen'){if(kZu(q,ks[0],ks[1],dt,VK))kStehe(q,Math.cos(Z.h)<0?1:0)}
  if(Z.ph==='abladen'||Z.ph==='gehen'||Z.ph==='da'&&J.heimDa){J.st='los';J.t=0;sage(q,'heim')}if(Z.ph==='heim')J.heimDa=1;break;
 case'los':      // ausspannen: Stricke, Joch, dann vor und heim
  if(J.t===dt)J.ox.forEach(function(o){vorbestellen(o,'geh');satz(o,'ring')});
  var o2=J.ox[0],n2=J.ox.length,qf2=amKarren({x:KG.PLATZ[J.nr-1].x,y:KG.PLATZ[J.nr-1].y,h:0},L,-12,0),qn=amKarren({x:KG.PLATZ[J.nr-1].x,y:KG.PLATZ[J.nr-1].y,h:0},L,19,0);
  J.ox.forEach(function(o){if(o.zug&&o.st==='dran'){o.zug.straff=false;o.geht=false;o.lehnt=false}});
  if(J.t<1.0){if(kZu(q,qf2[0]+2,qf2[1]+6,dt,VK))kArbeit(q,dt,0);if(J.t>.8)J.ox.forEach(function(o){if(o.zug)o.zug.seil[0]=false})}
  else if(J.t<2.0){if(kZu(q,qn[0]+3,qn[1]+4,dt,VK))kArbeit(q,dt,0);if(J.t>1.8)J.ox.forEach(function(o){if(o.zug)o.zug.seil[1]=false})}
  else if(J.t<3.1){var nah2=n2>1?J.ox[1]:o2,pn2=amKarren({x:nah2.x,y:nah2.y-2,h:nah2.h},12,16,0);if(kZu(q,pn2[0],pn2[1],dt,VK))kArbeit(q,dt,1);if(J.t>2.9&&!q.halt){q.halt=['joch',0];J.ox.forEach(function(o){o.joch=false;o.zug=null;o.vor=0})}}
  else{J.ox.forEach(function(o,k){var r=o.ring>=0?RINGE[o.ring]:null;o.H=vorKarren(J.nr,k,n2,o.hinten,J.delta||0);o.x=o.H.x;o.y=o.H.y;o.h=o.H.th;o.bh=bahn(wegHeim(o.H,r));o.bb=null;o.st=k?'wartet':'geht';o.lag=k*1.2;o.fuehrt=k?null:{q:q}});J.st='heimweg';J.t=0}break;
 case'heimweg':var alle=true;J.ox.forEach(function(o,k){if(o.st==='wartet'){o.lag-=dt;if(o.lag<=0&&J.ox[0].d>58)o.st='geht';alle=false;return}
   if(o.st==='geht'){if(gehen(o,o.bh,dt,v)){o.st=o.ring>=0?'dreht':'weg';if(o.st==='weg'){o.st='stall';o.x=o.y=-999;setze(o)}else alle=false}else alle=false;return}
   if(o.st==='dreht'){var r=RINGE[o.ring];o.geht=false;if(drehen(o,r.th,dt))o.st='steht';else alle=false}});
  var b0=J.ox[0];if(b0.st==='geht'){var dq2=Math.min(b0.bh.len,(b0.d||0)+30),p2=auf(b0.bh,dq2);kZu(q,p2.x+Math.sin(p2.h)*14,p2.y+Math.max(0,-Math.cos(p2.h))*14*K+4,dt,v*1.35)}else if(b0.ring>=0){var r0=RINGE[b0.ring];if(kZu(q,r0.kx,r0.ky,dt,VK))kStehe(q,r0.ne?1:0)}
  if(alle){J.st='bindet2';J.t=0}break;
 case'bindet2':var o3=J.ox[0];kArbeit(q,dt,o3.ringNe?1:0);if(J.t>1){J.ox.forEach(function(o){o.job=null;o.fuehrt=null;if(o.ring>=0){anRing(o);o.clip='fressen';o.cf=0;o.ct=0;o.kau=4+zf()*3;o.runter=true}});J.st='kgeht';J.t=0;q.pf=bahn(wegKnecht(o3.ring>=0?RINGE[o3.ring]:null).slice().reverse());q.d=0;sage(q,'fertig2')}break;
 case'kgeht':if(J.t<dt*1.5)J.ox.forEach(function(o){frei(o,'zug');frei(o,'geh')});if(kGehen(q,q.pf,dt,VK)){knechtWeg(J);delete JOBS[J.nr]}break}
 if(q&&J.kq){LK.setze(q)}}
// Staub hinter den Hufen (die Teile des Karrenplatzes)
function staub(o){var c=Math.cos(o.h),s=Math.sin(o.h);if(KG.wirf)KG.wirf(o.x-c*18,o.y-s*18*K,1,'staub',-c)}

// ── Fragt man nach anderen (kunden.js, karrenplatz.js) ──
function andere(){var A=[];LISTE.forEach(function(o){if(!o.fig||o.st==='fort'||o.st==='stall'||o.st==='nirgends'||o.st==='dran')return;var c=Math.cos(o.h),s=Math.sin(o.h);
  [-1,0,1].forEach(function(k){A.push({rx:17,ry:8,wer:'ochse '+o.nr,ochs:o.nr,job:o.job?o.job.nr:0,pos:function(t2){var v=o.geht?VG:0,d=Math.min((o.bb?o.bb.len:0)-(o.d||0),v*t2),x=o.x+c*d,y=o.y+s*d*K;return{x:x+c*k*24,y:y+s*k*24*K}}})})});
 Object.keys(JOBS).forEach(function(n){var q=JOBS[n].kq;if(q&&!q.aus&&JOBS[n].st!=='dran')A.push({rx:12,ry:6,wer:'knecht '+n,ochs:-1,job:+n,pos:function(){return{x:q.x,y:q.y}}})});return A}

// ── Takt (aus karrenplatz.js schritt, gleiche Uhr) ──
function schritt(dt){var t0=root.performance.now();UHR+=dt;if(UHR-ZULETZT>4)holen();hauptZeichnen();
 var Zs=KG.zug();Zs.forEach(function(Z){var J=JOBS[Z.nr];if(!J&&Z.ochs){if(Z.ph==='kommt'||Z.ph==='laedt'||Z.ph==='greift')neuerJob(Z,false);else if(Z.ph==='heim')neuerJob(Z,true)}});
 Object.keys(JOBS).forEach(function(n){jobSchritt(JOBS[n],dt)});
 LISTE.forEach(function(o){if(o.st==='ring'&&!o.job)amRing(o,dt);setze(o)});
 var ms=root.performance.now()-t0;E.schrittMax=Math.max(E.schrittMax,ms);E.n=(E.n|0)+1;E.summe=(E.summe||0)+ms;if(ms>2)E.ueber2=(E.ueber2|0)+1;if(ms>2&&!E.lang)E.lang=Object.keys(JOBS).map(function(n){return JOBS[n].st}).join()}

// ══════ Antippen: kurze Karte ══════
function kartEl(){return D.querySelector('#ludus4 .l4rahmen > .l4karte')||D.querySelector('#ludus4 .l4karte')}
function oeffne(o){var e=kartEl();if(!e||!TX)return;var J=o.job,st=o.st==='ring'?'ring':J&&(J.st==='kommt'||J.st==='bindet'||J.st==='fuehrt'||J.st==='joch')?'hin':o.st==='dran'?(J&&J.Z.ph==='heim'?'heimzug':'dran'):J&&(J.st==='los'||J.st==='heimweg'||J.st==='bindet2')?'aus':o.st;
 var d=o.daten||{},h='<button class="l4zu" aria-label="Close">×</button><b>'+ESC(o.name)+'</b><br><span class="leise">'+ESC((o.rasseName||'')+' · '+(o.formName||''))+'</span>';
 h+='<p class="satz">'+ESC(t('st.'+st,{n:J?J.nr:o.karre||'?'}))+'</p>';
 if(d.kmTag!=null)h+='<dl class="mv5dl"><dt>'+ESC(t('last'))+'</dt><dd>'+ESC(t('einheiten',{n:d.last}))+'</dd><dt>'+ESC(t('tempo'))+'</dt><dd>'+ESC(t('km',{n:d.kmAllein}))+'</dd><dt>'+ESC(t('muede'))+'</dt><dd>'+ESC(t(d.muede>=50?'m.hoch':d.muede>=20?'m.mittel':'m.niedrig'))+'</dd></dl>';
 h+='<p class="leise">'+ESC(t('spaeter'))+'</p>';e.innerHTML=h;e.hidden=false;e.dataset.id='mv7b-ochse';var z=e.querySelector('.l4zu');if(z)z.onclick=function(){e.hidden=true;if(L4.karteZu)L4.karteZu()}}

if(root.fetch)root.fetch(BASIS+'../sprache/ochsen-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j},function(e){E.fehler='texts '+e});

root.L4OCHSEN=Object.assign(GEO,{schritt:schritt,andere:andere,mess:E,texte:function(){return TX},probe:function(k){PROBE=k;ZULETZT=-99;holen()},holen:holen,
 ochsen:function(){return LISTE},jobs:function(){return JOBS},jetztBild:jetztBild,satz:satz,streif:streif,seile:function(o){return o.bild?seile(o,o.bild,Math.round(o.x),Math.round(o.y)):[]},
 bereit:function(){return WARTE.length===0&&LAUF===0},probeGespann:function(g,Z,o,n,i,dc){o.joch=true;o.st='dran';o.zug={Z:Z,n:n||1,i:i||0,seil:[true,true],straff:true,paar:null,dc:dc||0};amGeschirr(o);ochsMalen(g,o);return o},probeMalen:ochsMalen,uhr:function(){return UHR},liste:liste,zeichnerKern:zeichnerKern,oeffne:oeffne});
})(typeof self!=='undefined'?self:this);
