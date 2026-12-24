// WAS DIE DATEI TUT: Ochsen am Markt (MARKT_FAHRPLAN.md, Schritt MV7b1): self.L4OCHSEN. Anbindestelle mit fünf Ringen, Tränke und Krippe; die Zugtiere aus dem Stall (ochsenstall.js, MV7a)
// stehen dort angebunden, kauen, schlagen nach Fliegen, spielen mit den Ohren, werfen den Kopf, schnauben, fressen und saufen. Kommt eine Ochsenfuhre (fuhren.js, zieher {art:'ochse'}),
// holt ein Stallknecht genau das gewählte Rind vom Ring, führt es über die Straße zum gewählten Karren, stellt es rückwärts vors Querholz, legt das Joch auf und knüpft die Stricke.
// Das Rind zieht an, der Karren ruckt und rollt (karrenplatz.js rechnet den Karren, hier wird das Gespann davor gesetzt). Heim genauso: ausspannen, zurück an den Ring, saufen.
// · Zeichnungen aus dem Stier-Editor (stier.js, stier-koepfe.js, stier-zug.js, dort unverändert): je Rind und Richtung ein Bildstreifen, gezeichnet in einem Hintergrundkern
//   (Blob-Worker, OffscreenCanvas), 16 Richtungen, davon 9 gezeichnet und 7 gespiegelt, 8 Schritte und ein Stand; am Ring 27 Bilder mit sechs kleinen Bewegungen. Mit Joch in Zughaltung.
//   Je Bild: Kopf (für den Strick) und Jochenden (für die Zugstricke zum Querholz). Bis ein Streifen da ist, steht ein Ersatzbild (Regel 20).
// · Ein Rind hat genau einen Ort: Ring, unterwegs auf dem Platz oder fort. Paar: zwei Rinder nebeneinander am Doppeljoch. Wer nicht an einen der fünf Ringe passt, kommt aus dem Stall.
// · Niemand läuft durch Rinder: kunden.js und karrenplatz.js fragen andere(), das Gespann wartet, wenn vorn jemand geht (wie die Zieher in MV5).
// · MV7b2: Stall und Pferch. Jedes Rind im Stall hat einen Platz daheim (fünf Boxen, Riesen im Pferch mit zwei Plätzen): dort steht es schräg zur Gasse, frisst, legt sich hin
//   (nachts oft, müde fast immer) und steht langsam wieder auf (Bilder 'box' aus dem Stier-Editor: hinlegen, liegen, aufstehen). Morgens um sechs holt ein Stallknecht die Zugtiere
//   nacheinander an die Ringe (weckt, wer liegt; Müde bleiben liegen), abends um sieben zurück, rückwärts in die Box. Wer nicht hinschaut oder wenn die Runde der Uhr hinterherhinkt
//   (ab halb neun), steht alles sofort an seinem Platz. Fuhren holen das Rind auch aus der Box und bringen es nachts dorthin zurück.
// · Antippen eines Rinds: Tierkarte (Name, Rasse, Form, Werte aus MV7a, Narben aus den echten Daten) mit Put him to work / Let him rest, The Snip (mit Rückfrage) und Umziehen
//   (Befehle ostArbeit, ostSchnitt, ostUmzug aus ochsenstall.js); Tafel „Employee of the Month“ am Stall (immer derselbe Ochse) öffnet die Stallliste mit allen Rindern.
//   Notausschalter ?mv7b2=0: wie MV7b1 (nur Zugtiere am Ring, kurze Karte, kein Pferch).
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
// MV7b2: Plätze daheim. Boxen (Blick schräg nach vorn aus der Box, rückwärts hinein), Pferch für Riesen (zwei Plätze, Tor im Westen). tx: vor der Box auf der Stallgasse, kx/ky: Knecht
var STY=1762,GASSE=KGY+2,PX=1411,TORY=1937,TORI=1468;
var PEN={x0:1446,x1:1590,y0:1866,y1:1986,ty0:1922,ty1:1952};
var BOXEN=M.stall.boxen.map(function(b,i){var ne=i%2===0;return{art:'box',nr:i+1,x:b.x+(ne?-7:7),y:STY,ne:ne,th:ne?Math.PI/4:3*Math.PI/4,tx:b.x,kx:b.x+(ne?28:-28),ky:1808}});
var PFERCH=[{x:1494,y:1896,ne:true},{x:1546,y:1952,ne:false}].map(function(p,i){return{art:'pen',nr:i+1,x:p.x,y:p.y,ne:p.ne,th:p.ne?Math.PI/4:3*Math.PI/4,tx:PX,kx:PX-4,ky:TORY+14}});
function ausHeim(P){return P.art==='box'?[[P.x,P.y],[P.tx,1808],[P.tx,GASSE]]:[[P.x,P.y],[TORI,TORY],[PX,TORY]]}      // bis vor die Box (Stallgasse) oder vor das Tor
function heimRein(P){return P.art==='box'?null:[[PX,TORY],[TORI,TORY],[P.x,P.y]]}      // Pferch: vorwärts hinein. Box: vor der Box wenden, rückwärts hinein (einparken)
function westen(P,r){return P.art==='box'&&r.sx<1140}      // Box zu Ring 1 und 2: um das Westende des Balkens, sonst um das Ostende
function wegZumRing(P,r){var A=ausHeim(P),X=westen(P,r)?OX:PX;if(P.art==='box')A.push([X,GASSE]);A.push([X,GR],[r.sx+(r.ne?-6:6),GR],[r.sx,r.sy]);return A}
function wegVomRing(r,P){var X=westen(P,r)?OX:PX,A=[[r.sx,r.sy],[r.sx+(r.ne?-6:6),GR],[X,GR]];if(P.art==='box')A.push([X,GASSE],[P.tx,GASSE]);else A.push([PX,TORY]);return A}
function wegHin(start,ring,H,P){var P0=start?[[start.x,start.y]]:[];if(ring){P0.push([start.x+(ring.ne?-6:6),GR],[OX,GR],[OX,1856])}else if(P){P0=ausHeim(P);if(P.art==='pen')P0.push([PX,KGY+4])}else P0.push([start.x,KGY+4]);
 P0.push([740,KGY+2],[H.ex,KGY+2],[H.ex,H.ey]);return P0}
function wegHeim(H,ring,P){var A=[[H.x,H.y],[H.ex,H.ey],[H.ex,KGY+2],[740,KGY+2]];if(ring)A.push([OX,1856],[OX,GR],[ring.sx+(ring.ne?-6:6),GR],[ring.sx,ring.sy]);
 else if(P){if(P.art==='box')A.push([P.tx,GASSE]);else A.push([PX,KGY+2],[PX,TORY],[TORI,TORY],[P.x,P.y])}else A.push([STALL.x,KGY+4],[STALL.x,STALL.y-30]);return A}
function wegKnecht(ring,P){return ring?[[KOMMT.x,KOMMT.y],[KOMMT.x,GR],[ring.kx,GR],[ring.kx,ring.ky]]:P?(P.art==='box'?[[KOMMT.x,KOMMT.y],[P.kx,KOMMT.y],[P.kx,P.ky]]:[[KOMMT.x,KOMMT.y],[P.kx,KOMMT.y],[P.kx,P.ky]]):[[KOMMT.x,KOMMT.y],[STALL.x+20,KOMMT.y]]}
// Wege in Bodenpunkten (y durch K), damit Schritte zum Boden passen
function bahn(P){var G=P.map(function(p){return[p[0],p[1]/K]}),l=[0],s=0;for(var i=1;i<G.length;i++){s+=Math.hypot(G[i][0]-G[i-1][0],G[i][1]-G[i-1][1]);l.push(s)}return{g:G,l:l,len:s}}
function auf(b,d){var G=b.g,n=G.length-1,i=1;if(d<=0)i=1;else if(d>=b.len)i=n;else while(b.l[i]<d)i++;var a=G[i-1],c=G[i],u=Math.max(0,Math.min(1,(d-b.l[i-1])/((b.l[i]-b.l[i-1])||1)));
 return{x:a[0]+(c[0]-a[0])*u,y:(a[1]+(c[1]-a[1])*u)*K,h:Math.atan2(c[1]-a[1],c[0]-a[0])}}
// Lage eines Punkts am Karren (längs a, quer b, Höhe c) wie karrenplatz.js punkt()
function amKarren(Z,a,b,c){var co=Math.cos(Z.h),si=Math.sin(Z.h);return[Z.x+(Z.ds||0)+a*co-b*si,Z.y+(a*si+b*co)*K-c]}
function richtung(h){return((Math.round(h/(TAU/16))%16)+16)%16}
function spiegel(i){var c=Math.cos(i*TAU/16);return c<-1e-6?(24-i)%16:-1}      // -1: wird selbst gezeichnet, sonst Nummer der gezeichneten Richtung (gespiegelt)
var GEO={BOXEN:BOXEN,PFERCH:PFERCH,PEN:PEN,PX:PX,GASSE:GASSE,TORY:TORY,ausHeim:ausHeim,westen:westen,heimRein:heimRein,wegZumRing:wegZumRing,wegVomRing:wegVomRing,BAL:BAL,TR:TR,RINGE:RINGE,POSTEN:POSTEN,KOMMT:KOMMT,STALL:STALL,ZP:ZP,vorKarren:vorKarren,winkel:winkel,lageVor:lageVor,wegHin:wegHin,wegHeim:wegHeim,wegKnecht:wegKnecht,bahn:bahn,auf:auf,amKarren:amKarren,richtung:richtung,spiegel:spiegel};
if(NODE){module.exports=GEO;return}

// ══════ Hauptkern ══════
var L4=root.L4,D=root.document,W=M.werk,LK=KG.leutchen;if(!L4||!D||!W||!LK)return;
if(/[?&](mv7b1?|mv7a)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',TX=null;
var R=W.R,al=W.al,oval=W.oval,linie=W.linie,brett=W.brett,hs=W.hs,shade=W.shade,O=W.O,klein=W.klein;
var E={bytes:0,saetze:0,ms:0,fehler:'',worker:false,schrittMax:0,seilMax:0,jobs:0,ab:0,heim:0},ZN=77713;function zf(){ZN=(ZN*16807)%2147483647;return ZN/2147483647}
function hh(s){var h=2166136261,i;s=String(s);for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h>>>0}
var GESAGT={};function t(k,p){var s=TX&&TX[k];if(s==null)return k;if(Array.isArray(s))s=root.L4MARKT&&L4MARKT.stapel?L4MARKT.stapel(GESAGT,k,s,zf):s[(zf()*s.length)|0];return String(s).replace(/\{(\w+)\}/g,function(m,n){return p&&p[n]!=null?p[n]:m})}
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
 klein(g,'NO. 5: ASK THE OX',1306,y-6,'#e8e4d4');      // MV7b2: Strichliste auf einem Brett am Balken statt frei in der Luft (die Rinder liefen hindurch)
 var tx=1378;brett(g,tx-21,y-24,42,22,'#4f3722',97);W.seil(g,tx-3,y-27,6,1);klein(g,'DAYS WITHOUT',tx,y-21,'#e8e4d4');klein(g,'STAMPEDE:',tx,y-15,'#e8e4d4');klein(g,'0',tx-4,y-9,'#e8e4d4');linie(g,tx-7,y-5,tx-1,y-10,'#e8e4d4',1);klein(g,'1',tx+4,y-9,'#e8e4d4')}});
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

// ══════ MV7b2: Pferch für die Riesen (Zaun aus dicken Stämmen, Eisenbänder, ein frisch ersetzter Balken), Tafel „Employee of the Month“ am Stall ══════
var B2=!/[?&]mv7b2=0(?![0-9])/.test(root.location&&root.location.search||'');
if(B2){(function(){var P=PEN,X0=P.x0,X1=P.x1,Y0=P.y0,Y1=P.y1,HOLZ=['#6b4a2c','#5d4028','#7d5834','#64472b'];
 function stamm(g,x,y,w,h,s,c){brett(g,x,y,w,h,c||HOLZ[s%4],s,{ohneNagel:1});for(var i=0;i<w;i+=7+(hs(s+i)*6|0))R(g,x+i,y+(hs(i+s)>.5?0:h-1),2,1,'#3a2614')}
 function band(g,x,y,h){R(g,x-1,y,4,h,'#2b2824');R(g,x,y,2,h,'#5d5850');R(g,x,y,1,1,'#9a6a3a')}
 // Boden: zertrampelter Matsch, eine Suhle, Stroh, Hufspuren, eine Pfütze, ein abgebrochenes Hornende
 L4.bild({id:'mv7b2-pferch-boden',ebene:'hinten',x:X0-8,y:Y0-6,w:X1-X0+16,h:Y1-Y0+14,male:function(g){g.translate(-(X0-8),-(Y0-6));var i,k;
  al(g,.22,function(){oval(g,(X0+X1)/2,(Y0+Y1)/2+4,(X1-X0)/2-4,(Y1-Y0)/2-6,'#3a2614')});
  for(i=0;i<900;i++){var x=X0+hs(i*1.3)*(X1-X0),y=Y0+4+hs(i*2.7+5)*(Y1-Y0-6),n=W.noise(x*.08,y*.12);if(n<.45)continue;R(g,x,y,1,1,n>.7?'#4a3520':'#6b5236')}
  al(g,.5,function(){oval(g,1556,1904,20,8,'#3a2a18')});al(g,.6,function(){oval(g,1556,1903,15,5,'#2a1d10')});for(i=0;i<26;i++){var a=i/26*TAU;R(g,1556+Math.cos(a)*22,1904+Math.sin(a)*9,2,1,'#b59a6a')}
  oval(g,1474,1960,11,4,'#3c5058');oval(g,1473,1959,8,2.6,'#5d7884');R(g,1468,1958,3,1,'#c9d8da');
  for(i=0;i<40;i++){var hx=X0+10+hs(i*7)*(X1-X0-20),hy=Y0+10+hs(i*3+1)*(Y1-Y0-16);al(g,.35,function(){oval(g,hx,hy,2.4,1.4,'#2a1a0c');oval(g,hx+4,hy+1,2.4,1.4,'#2a1a0c')})}
  for(i=0;i<70;i++){var sx=X0+6+hs(i+91)*(X1-X0-12),sy=Y0+6+hs(i*5+3)*(Y1-Y0-10);for(k=0;k<5;k++)R(g,sx+k*(hs(i)>.5?1:-1),sy+k*.5,1,1,['#e6cd86','#c9a65a','#a98440'][i%3])}
  R(g,1520,1962,5,2,'#e8dcc0');R(g,1524,1961,3,1,'#c8b890');R(g,1519,1963,2,1,'#8a7a5a')}});      // Hornspitze im Matsch: niemand gibt etwas zu
 // Rückwand des Pferchs: dicke Pfosten, je drei Stämme, Eisenbänder, ein heller neuer Stamm, Raufe, Messpfosten, ausgehöhlter Stamm als Trog
 L4.bild({id:'mv7b2-pferch-hinten',x:X0-14,y:Y0-58,w:X1-X0+28,h:72,fy:Y0,fuss:{x:X0,y:Y0-6,w:X1-X0,h:6},male:function(g){g.translate(-(X0-14),-(Y0-58));var i,j,PO=[X0,1494,1542,X1];
  W.schatten(g,(X0+X1)/2,Y0+1,(X1-X0)/2+6,3,.3);
  for(j=0;j<3;j++)for(i=0;i<3;i++){var a=PO[i]+4,b=PO[i+1]-2,y=Y0-32+j*10+(i===1&&j===2?1:0),c=i===2&&j===1?'#c9a46a':null;stamm(g,a,y,b-a,6,i*7+j*3+1,c);if(i===0)band(g,a+14,y-1,8)}
  W.zettel(g,1466,Y0-52,['NEW.','(AGAIN.)'],5);W.zettel(g,1506,Y0-58,['IN. OUT.','(MOSTLY OUT)'],5);
  PO.forEach(function(px,k){W.pfosten(g,px-4,Y0-44-(k===2?6:0),Y0,9,k*11+2,k&1?1:-1);R(g,px-5,Y0-45-(k===2?6:0),11,2,'#a07a4c');band(g,px-4,Y0-24,3);band(g,px-4,Y0-12,3)});
  ['BIG','BIGGER','NO.'].forEach(function(t2,k){R(g,1536,Y0-38+k*10,3,1,'#e8e4d4');klein(g,t2,1526,Y0-40+k*10,'#e8e4d4')});      // Messpfosten
  brett(g,1502,Y0-28,30,4,'#7d5834',61);brett(g,1504,Y0-16,26,4,'#6b4a2c',63);for(i=0;i<5;i++)linie(g,1505+i*6,Y0-26,1507+i*5.6,Y0-14,'#a07a4c',1);for(i=0;i<40;i++){var hx=1505+hs(i+5)*26,hy=Y0-27-hs(i*3)*6;for(j=0;j<5;j++)R(g,hx+j*(hs(i)>.5?1:-1),hy+j*.7,1,1,['#e6cd86','#c9a65a','#a98440'][i%3])}
  brett(g,X0+10,Y0-6,40,7,'#5d4028',71);R(g,X0+12,Y0-5,36,2,'#4a6670');R(g,X0+16,Y0-5,9,1,'#8fa0a4');W.zettel(g,1546,Y0-30,['SNACK','(FOR HIM)'],5)}});
 L4.gehkarte.setze({x:X0-6,y:Y0-8,w:X1-X0+12,h:8},2);
 // Westseite mit Tor (Kette am Torpfosten), Ostseite: Stämme laufen nach vorn, im Bild senkrecht
 function seite(id,x,ya,yb,fy,s,tor){L4.bild({id:id,x:x-18,y:ya-48,w:36,h:yb-ya+52,fy:fy,fuss:{x:x-3,y:fy-4,w:6,h:4},male:function(g){g.translate(-(x-18),-(ya-48));var j;
   stamm(g,x-2,ya-30,5,yb-ya+20,s,HOLZ[s%4]);for(j=0;j<3;j++)R(g,x-3,yb-30+j*10,7,2,'#3a2614');
   [ya,yb].forEach(function(py,k){W.pfosten(g,x-4,py-44-(tor&&k===tor-1?8:0),py,9,s*5+k,k?1:-1);R(g,x-5,py-45-(tor&&k===tor-1?8:0),11,2,'#a07a4c');band(g,x-4,py-24,3)});
   if(tor===2){for(j=0;j<8;j++)R(g,x+5+(j&1),yb-40+j*3,2,2,j&1?'#4d4840':'#77716a')}
   if(tor===1){R(g,x-8,ya-30,4,3,'#2b2824');R(g,x-7,ya-29,2,1,'#77716a');}}});L4.gehkarte.setze({x:x-4,y:ya,w:8,h:yb-ya},2)}
 seite('mv7b2-pferch-w1',X0,Y0,P.ty0,P.ty0,3,2);seite('mv7b2-pferch-w2',X0,P.ty1,Y1,Y1,8,1);seite('mv7b2-pferch-o',X1,Y0,Y1,Y1,13,0);
 // Vorderseite: zwei Stämme, damit man hineinsieht. Ein Stamm mit Delle in Hornform, geschient. Schild für die Großen
 L4.bild({id:'mv7b2-pferch-vorn',x:X0-14,y:Y1-46,w:X1-X0+28,h:52,fy:Y1+2,fuss:{x:X0,y:Y1-4,w:X1-X0,h:6},male:function(g){g.translate(-(X0-14),-(Y1-46));var i,j,PO=[X0,1494,1542,X1];
  W.schatten(g,(X0+X1)/2,Y1+2,(X1-X0)/2+6,3,.32);
  for(j=0;j<2;j++)for(i=0;i<3;i++){var a=PO[i]+4,b=PO[i+1]-2,y=Y1-24+j*11;stamm(g,a,y,b-a,6,i*5+j*9+41);if(i===1&&j===0){for(var k=0;k<9;k++)R(g,a+18+k,y+1+Math.round(Math.sin(k/8*Math.PI)*2),1,2,'#3a2614');W.seil(g,a+14,y-1,4,4);W.seil(g,a+30,y-1,4,4)}}
  PO.forEach(function(px,k){W.pfosten(g,px-4,Y1-34,Y1,9,k*13+5,k&1?-1:1);R(g,px-5,Y1-35,11,2,'#a07a4c');band(g,px-4,Y1-16,3)});
  W.schild(g,1470,Y1-30,'BIG ONES',7,{s:11,w:46,schief:-.02});W.zettel(g,1548,Y1-28,['THE FENCE HAS','BEEN INFORMED.'],5)}});
 L4.gehkarte.setze({x:X0-6,y:Y1-6,w:X1-X0+12,h:8},2)})()}
var MONAT={name:null};
// Der Name steht immer ganz da: passt „JAN NAME“ in eine Zeile (58 Punkte), dreimal wie gehabt, sonst einmal groß in zwei Zeilen, darunter die drei Monate
function namensZeilen(name){var s=String(name).toUpperCase().trim(),i=s.indexOf(' ');return M.kleinB('MAR '+s)<=56?[s]:i<0?[s,'']:[s.slice(0,i),s.slice(i+1)]}
function monatMalen(name){var x0=1058,y0=1672,w=68,h=70;L4.bild({id:'mv7b2-monat',x:x0,y:y0,w:w,h:h,fy:y0+h-2,fuss:{x:x0+w/2-3,y:y0+h-6,w:6,h:6},male:function(g){g.translate(-x0,-y0);var cx=x0+w/2,i;
  W.schatten(g,cx,y0+h-2,12,3,.32);W.pfosten(g,cx-2,y0+38,y0+h-2,4,17,1);brett(g,x0+3,y0+2,w-6,42,'#4a3320',81);R(g,x0+5,y0+4,w-10,38,'#2e3a2c');R(g,x0+5,y0+4,w-10,1,'#475644');
  klein(g,'EMPLOYEE',cx,y0+6,'#f0e6c8');klein(g,'OF THE MONTH',cx,y0+12,'#f0e6c8');var n=null,tg=Math.floor((kern()&&kern().zustand?kern().zustand.tick|0:0)/12000/30)+1;
  if(name)n=namensZeilen(name);
  var MN=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];if(name){var m3=[0,1,2].map(function(i){return MN[((tg+i+9)%12+12)%12]});if(n.length>1){n.forEach(function(s,i){klein(g,s,cx,y0+20+i*6,'#f4d66e')});klein(g,m3.join(' '),cx-3,y0+20+n.length*6+2,'#cfc6a8')}else for(i=0;i<3;i++)klein(g,m3[i]+' '+n[0],cx,y0+20+i*7,i===2?'#f4d66e':'#cfc6a8');R(g,x0+w-12,y0+36,7,4,'#b8402e');R(g,x0+w-10,y0+40,3,3,'#8a2a1e')}
  else{klein(g,'POSITION OPEN',cx,y0+21,'#cfc6a8');klein(g,'SINCE FOREVER',cx,y0+27,'#cfc6a8')}
  W.zettel(g,x0+8,y0+46,name?['AGAIN.']:['APPLY: STABLE'],5)}})}
// Immer derselbe Ochse: der mit der kleinsten Nummer (der erste, der je geschnitten wurde und noch lebt)
function monat(){if(!B2)return;var n=null;ALLE.filter(function(x){return x.form==='ox'}).sort(function(a,b){return a.nr-b.nr}).slice(0,1).forEach(function(x){n=x.name});if(n===MONAT.name&&MONAT.da)return;MONAT.name=n;MONAT.da=1;monatMalen(n)}
if(B2){monatMalen(null);MONAT.da=0;L4.figur({id:'mv7b2-monat-tipp',art:'karren',x:1092,y:1740,fy:1740,bw:1,bh:1,unten:1,tw:30,th:62,male:function(){},tippen:function(){liste2()}})}

// ══════ Bilder der Rinder: Hintergrundkern ══════
function zeichnerKern(G){
 function neu(S,D,th,zug){var a=S.actor(D,'stand');a.SH=S.shapeOf(D);S.step(a,0,0);a.th=a.thH=a.thT=th;a.fs=-1;var t=0,i;if(zug){a.hl=0;a.aq=0}for(i=0;i<45;i++){t+=1/30;S.step(a,1/30,t);a.th=a.thT=th}return{a:a,t:t}}
 function punkte(S,Z,a,t,k,dk,zug){var D=a.cat,SH=a.SH,sz=S.szOf(D,SH),R=S.rig(a,t),c=Math.cos(R.th),s=Math.sin(R.th),nl=R.hcx-R.nbx,hx=R.nbx*c+nl*Math.cos(R.thH),hz=R.nbx*s+nl*Math.sin(R.thH),r1=function(v){return Math.round(v*10)/10},
   o={k:[r1(k*sz*hx),r1(k*sz*(R.hcy+dk*hz))]};
  if(zug&&Z){R.SHneckW=SH.neckW*SH.bulk;var Y=Z.yokePoints(a,R,sz),v=Z.view(0,0,k,R.th,dk),P=function(x,y,z){var p=Z.P(v,x,y,z);return[r1(p[0]),r1(p[1])]};o.j=P(Y.x,Y.y,-Y.half).concat(P(Y.x,Y.y,Y.half),P(Y.x,Y.y,0))}return o}
 function satz(d,leinwand){var S=G.STIER,Z=S.Z,D=S.create(d.rasse,d.seed>>>0,d.form),k=d.k,dk=d.dk,th=d.th,F=[],Mt=[],Wd=320,Hd=260,OX=160,OY=180,zug=d.satz==='zug',clips={},n0,i;
  function bild(a,t){var c=leinwand(Wd,Hd),g=c.getContext('2d');g.imageSmoothingEnabled=false;try{if(zug){var v=Z.view(OX,OY,k,a.th,dk),weg=Math.sin(a.th)<-.002,neu=Z.ST20C&&Z.jochOpt;      // ST20c: Joch zwischen Hals und Kopf (stier-zug.js)
    if(weg&&!neu)Z.drawYoke(g,a,v,t);S.draw(g,a,OX,OY,k,1,{time:t,dk:dk,back:true,noShadow:true,joch:neu?Z.jochOpt(a,v,t):null});if(!weg&&!neu)Z.drawYoke(g,a,v,t)}
   else S.draw(g,a,OX,OY,k,1,{time:t,dk:dk,back:true,noShadow:true})}catch(x){}F.push(c);Mt.push(punkte(S,Z,a,t,k,dk,zug))}
  var r=neu(S,D,th,zug),a=r.a,t=r.t;
  function lauf(n,dt){for(var j=0;j<n;j++){t+=dt;if(zug&&a.go){a.hl=Z.HALTUNG.hl;a.aq=Z.HALTUNG.aq}S.step(a,dt,t);a.th=a.thT=th}}
  var SH=a.SH,sz=S.szOf(D,SH),R0=S.rig(a,t),hinten=Math.round(-(R0.hx-12*SH.rump)*sz*k/d.rp*10)/10;
  if(d.satz==='ring'||d.satz==='box'){clips.ruhe=[0];bild(a,t);
   [['tail',4,1.7],['ears',3,1.8],['toss',4,1.5],['snort',3,1.3]].forEach(function(e){n0=F.length;S.expr(a,e[0],t);for(var j=0;j<e[1];j++){lauf(Math.max(1,Math.round(e[2]/e[1]*30)),1/30);bild(a,t)}clips[e[0]]=F.slice(n0).map(function(x,j){return n0+j});lauf(20,1/30)});
   n0=F.length;S.head(a,'graze');for(i=0;i<4;i++){lauf(10,1/30);bild(a,t)}lauf(6,1/30);bild(a,t);lauf(6,1/30);bild(a,t);clips.fressen=F.slice(n0).map(function(x,j){return n0+j});S.head(a,'up');
   if(d.satz==='box'){lauf(20,1/30);      // MV7b2: hinlegen (über den Kniefall), liegen (Schwanz, Ohren), aufstehen (Hinterhand zuerst), je ein Bild alle 0,3 s
    var ab=function(name,mode){var k=0;n0=F.length;S.pose(a,mode);for(i=0;i<600;i++){lauf(1,1/30);if(++k>=9){k=0;bild(a,t)}if(i>8&&a.mode===mode&&!S.moving(a))break}lauf(8,1/30);bild(a,t);clips[name]=F.slice(n0).map(function(x,j){return n0+j})};
    ab('hin','lie');clips.liegt=[F.length-1];[['tail',3,1.6,'ltail'],['ears',2,1.4,'lears']].forEach(function(e){n0=F.length;S.expr(a,e[0],t);for(var j=0;j<e[1];j++){lauf(Math.max(1,Math.round(e[2]/e[1]*30)),1/30);bild(a,t)}clips[e[3]]=F.slice(n0).map(function(x,j){return n0+j});lauf(24,1/30)});
    ab('auf','stand')}}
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
var GEN=0;function satz(o,art,i){var still=art==='ring'||art==='box',key=still?art:art+i,T=o.s[key];if(T)return T;
 var th=art==='ring'?-Math.PI/4:art==='box'?Math.PI/4:i*TAU/16;T=o.s[key]={fehl:0};
 var A={T:T,o:o,key:key,id:o.nr+':'+key+':'+(++GEN),d:{rasse:o.rasse,form:o.form,seed:o.seed,satz:art,th:th,k:KS*RP,dk:K,rp:RP}};A.d.id=A.id;WARTE.push(A);weiter();return T}
function frei(o,nur){Object.keys(o.s).forEach(function(k){if(nur&&k.indexOf(nur)!==0)return;var T=o.s[k];if(T.b){E.bytes-=T.bytes;if(T.b.close)T.b.close()}else T.weg=1;delete o.s[k]});WARTE.forEach(function(A){if(A.o===o&&(!nur||!A.T.b&&!o.s[A.key]))A.weg=1})}
// Welcher Streifen für Richtung i: {T, sp (gespiegelt)}
function streif(o,art,i){var m=spiegel(i);return{T:satz(o,art,m<0?i:m),sp:m>=0}}

// ══════ Rinder ══════
var OCHS={},LISTE=[],ALLE=[],LOG=[],KA=null,MELD=null,PROBE=null,HOLT=0,ZULETZT=-99,UHR=0,REDE=0;
function kern(){if(PROBE)return PROBE;var S=root.AT3SPIEL;return S&&S.kern?S.kern():null}
function holen(){var k=kern();if(!k||!k.ochsen||HOLT)return;HOLT=1;ZULETZT=UHR;k.ochsen().then(function(r){HOLT=0;LOG=(r&&r.log)||[];liste((r&&r.tiere)||[]);MELD=r&&r.meld||null;if(KA)kartNeu()},function(e){HOLT=0;E.fehler='ochsen '+e})}
function liste(T){var da={};ALLE=T.filter(function(x){return x&&x.rasse});
 T.filter(function(x){return x&&x.rasse&&(B2?x.wohnt==='stall'||x.wohnt==='pen'||x.wohnt==='road'&&x.zug:x.zug&&(x.wohnt==='stall'||x.wohnt==='pen'||x.wohnt==='road'))}).forEach(function(x){da[x.nr]=1;var o=OCHS[x.nr];
  if(!o){o=OCHS[x.nr]={nr:x.nr,id:x.id,s:{},st:'nirgends',x:-999,y:-999,h:0,weg:0,clip:'ruhe',cf:0,ct:0,warte:1+zf()*3,ring:-1,hinten:0,fig:null,joch:false,bf:0,heim:null,lieg:false}}
  if(o.rasse&&(o.rasse!==x.rasse||o.form!==x.form)){frei(o);o.neu=true}o.rasse=x.rasse;o.form=x.form;o.seed=hh(x.id);o.name=x.name;o.rasseName=x.rasseName;o.formName=x.formName;o.wohnt=x.wohnt;o.karre=x.karre;o.muede=x.muede;o.liegt=x.liegt;if(!(o.zug&&o.zug.Z))o.zug=x.zug;o.daten=x;if(!o.hinten)o.hinten=hintenSchaetzung(x)});
 Object.keys(OCHS).forEach(function(n){if(!da[n]){var o=OCHS[n];if(o.job)return;wegOchs(o)}});
 LISTE=Object.keys(OCHS).map(function(n){return OCHS[n]}).sort(function(a,b){return a.nr-b.nr});heime();ringe();monat()}
function hintenSchaetzung(x){return x.riese?40:32}
function wegOchs(o){frei(o);if(o.fig)L4.entferne(o.fig.id);if(o.rl)L4.entferne(o.rl.id);if(o.rr)L4.neuStelle(o.rr);if(RU.o===o)rundeAus();delete OCHS[o.nr]}
// MV7b2: jedes Rind im Stall hat einen Platz daheim, Box oder (Riesen) Pferch. Wer unterwegs ist, behält seinen Platz
function heime(){if(!B2)return;var bel={};LISTE.forEach(function(o){if(o.heim)bel[o.heim.art+o.heim.nr]=o});
 LISTE.forEach(function(o){var art=o.wohnt==='pen'?'pen':o.wohnt==='stall'?'box':o.heim?o.heim.art:null;if(o.heim&&art&&o.heim.art!==art){delete bel[o.heim.art+o.heim.nr];o.heim=null}
  if(!o.heim&&art){var L=art==='box'?BOXEN:PFERCH;for(var i=0;i<L.length;i++)if(!bel[art+L[i].nr]){o.heim=L[i];bel[art+L[i].nr]=o;break}}})}
// Tag oder Nacht nach der Spieluhr (500 Ticks je Stunde, 0 = Mitternacht): morgens um sechs an die Ringe, abends um sieben zurück
function stunde(){var k=kern(),Z=k&&k.zustand;return Z?((Z.tick|0)%12000)/500:12}
function istTag(){var h=stunde();return h>=6&&h<19}
function ziel(o){if(o.job)return null;if(o.zug&&o.ring>=0&&istTag()&&!(o.daten&&o.daten.liegt))return 'ring';return o.heim?'box':o.ring>=0&&o.zug?'ring':null}
// Ringe verteilen: nur Zugtiere; wer einen hat, behält ihn (auch unterwegs, für die Heimkehr); Neue nehmen den ersten freien
function ringe(){var belegt={};LISTE.forEach(function(o){if(!o.zug&&o.st!=='ring'&&!o.ru)o.ring=-1;if(o.ring>=0&&!belegt[o.ring])belegt[o.ring]=o});LISTE.forEach(function(o){if(o.wohnt==='road'){if(!o.job){o.st='fort'}return}
  if(o.ring<0&&o.zug)for(var i=0;i<5;i++)if(!belegt[i]){belegt[i]=o;o.ring=i;break}
  if(o.st==='nirgends'||o.st==='fort'&&!o.job||o.st==='stall'&&o.heim){var z=ziel(o);if(z==='ring')anRing(o);else if(z==='box')inBox(o,!istTag()&&zf()<.5||!!(o.daten&&o.daten.liegt));else{o.st='stall';o.x=o.y=-999}}});
 LISTE.forEach(function(o){if(o.ring>=0&&belegt[o.ring]!==o&&!o.job&&o.wohnt!=='road'){o.ring=-1;if(o.st==='ring')inBox(o,false)}})}
function anRing(o){var r=RINGE[o.ring];o.st='ring';platzLeben(o);o.neu=true;o.x=r.sx;o.y=r.sy;o.h=r.th;o.ringNe=r.ne;o.clip='ruhe';o.cf=0;o.warte=1+zf()*4;o.joch=false;o.lieg=false;figur(o)}
function inBox(o,liegend){var P=o.heim;if(!P){o.st='stall';o.x=o.y=-999;return}o.st='box';platzLeben(o);o.neu=true;o.x=P.x;o.y=P.y;o.h=P.th;o.joch=false;o.ct=0;o.cf=0;o.warte=1+zf()*4;o.lieg=!!liegend;o.clip=liegend?'liegt':'ruhe';figur(o)}
var NIE=1e-6;
// Ein Leben je Rind und Platz (Ring, Box, Pferch): nur neu gemalt, wenn sich das Bild ändert
function platzLeben(o){var box=o.st==='box',P=box?o.heim:RINGE[o.ring],key=box?P.art+P.nr:'r'+o.ring;if(o.rl&&o.rl.key===key)return;if(o.rl){L4.entferne(o.rl.id);if(o.rr)L4.neuStelle(o.rr)}
 var x=box?P.x:P.sx,y=box?P.y:P.sy,gr=o.daten&&o.daten.riese?1.4:1;o.rr={x:x-Math.round(75*gr),y:y-Math.round(106*gr),w:Math.round(150*gr),h:Math.round(122*gr)};
 o.rl=L4.leben({id:'mv7b-ring-'+o.nr,ebene:'sortiert',fy:y+o.nr*.001,fps:NIE,rect:o.rr,male:function(g){if(o.st==='ring'||o.st==='box')ochsMalen(g,o)}});o.rl.key=key}
// Figur je Rind. male: Strick hinten, Rind, Strick vorn
var SCHATT=null;function schattenBild(){var c=W.leinwand(120,40),g=c.getContext('2d');g.globalAlpha=.2;oval(g,60,20,42,14,'#1d160c');g.globalAlpha=.24;oval(g,60,20,34,10,'#1d160c');return c}
function figur(o){if(o.fig)return;o.fig=L4.figur({id:'mv7b-ochse-'+o.nr,art:'karren',x:o.x,y:o.y,fy:o.y,bw:70,bh:96,unten:34,tw:34,th:40,male:function(g){if(o.st!=='ring'&&o.st!=='box')ochsMalen(g,o)},tippen:function(){oeffne(o)}})}
function setze(o){var f=o.fig;if(o.neu&&o.rr){L4.neuStelle(o.rr)}o.neu=false;if(!f)return;if(o.st==='fort'||o.st==='stall'||o.st==='nirgends'){f.x=f.y=f.fy=-999;return}f.x=Math.round(o.x);f.y=Math.round(o.y);f.fy=Math.round(o.y)+(o.vor||0)+o.nr*.001;
 if(o.st==='ring'||o.st==='box'){f.bw=f.bh=f.unten=1;f.tw=o.lieg?40:34;f.th=o.lieg?26:40;f.x=Math.round(o.x)+(o.st==='box'?(o.heim.ne?8:-8):0);f.fy=Math.round(o.y)+(o.st==='box'?14:0)+.001;return}f.tw=34;f.th=40;var e=o.ext;if(e){f.bw=Math.ceil(Math.max(-e[0],e[1]))+2;f.bh=Math.ceil(-e[2])+2;f.unten=Math.ceil(e[3])+3}else{f.bw=70;f.bh=96;f.unten=34}}
// Bild jetzt: Satz, Bildnummer, Spiegel
function jetztBild(o){var T,sp=false,f=0,i=richtung(o.h);
 if(o.st==='ring'||o.st==='box'||o.weidet){var bx=o.st==='box';T=satz(o,bx?'box':'ring');sp=bx?!o.heim.ne:!o.ringNe;var c=T.clips&&T.clips[o.clip];f=c?c[Math.min(c.length-1,o.cf)]:0}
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
 if(o.losStrick&&k&&!(o.fuehrt&&o.fuehrt.q))S.push({x0:x+k[0]*.7,y0:y+4,x1:x+k[0],y1:y+k[1],d:1,vorn:true});      // MV11: der Strick schleift hinterher
 if(o.fuehrt&&o.fuehrt.q&&!o.fuehrt.q.aus&&k){var q=o.fuehrt.q,h=o.fuehrt.hand||[q.dir?-7:7,-24],hx=q.x+h[0],hy=q.y+h[1];S.push({x0:hx,y0:hy,x1:x+k[0],y1:y+k[1],d:Math.max(1,Math.min(9,18-Math.hypot(hx-x-k[0],hy-y-k[1])*.35)),vorn:q.y>o.y})}
 if(o.zug&&o.zug.Z&&o.joch){var Z=o.zug.Z,j0=pkt(B,0,0),j1=pkt(B,0,1);if(j0&&j1){var hub=Math.round((Z.b||0)-(Z.hub||0)),n=o.zug.n,qb=n>1?(o.zug.i?[3,19]:[-19,-3]):[-19,19];
   [[j0,qb[0]],[j1,qb[1]]].forEach(function(e,w){if(!o.zug.seil[w])return;var a=amKarren(Z,L,e[1],21),sx=a[0],sy=a[1]+hub,ex=x+e[0][0],ey=y+e[0][1],tief=(L*Math.sin(Z.h)+e[1]*Math.cos(Z.h));
    var l=Math.hypot(ex-sx,ey-sy);E.seilMax=Math.max(E.seilMax,l);S.push({x0:sx,y0:sy,x1:ex,y1:ey,d:o.zug.straff?.6:3.5,vorn:tief>(L*Math.sin(Z.h)),dick:1})})}
  if(n>1&&o.zug.i===1&&o.zug.paar&&o.zug.paar.bild){var p2=o.zug.paar,B2=p2.bild,m0=pkt(B,0,2),m1=pkt(B2,0,2);if(m0&&m1)S.push({x0:x+m0[0],y0:y+m0[1],x1:Math.round(p2.x)+m1[0],y1:Math.round(p2.y)+m1[1],d:0,balken:1,vorn:true})}}
 return S}
function seil(g,s){var n=Math.max(2,Math.ceil(Math.hypot(s.x1-s.x0,s.y1-s.y0)/2.6)),i;if(s.balken){linie(g,s.x0,s.y0,s.x1,s.y1,O,3);linie(g,s.x0,s.y0-1,s.x1,s.y1-1,'#8a5e30',2);linie(g,s.x0,s.y0-1,s.x1,s.y1-1,'#b0844a',1);return}
 for(i=0;i<=n;i++){var u=i/n,x=s.x0+(s.x1-s.x0)*u,y=s.y0+(s.y1-s.y0)*u+Math.sin(u*Math.PI)*s.d;if(s.dick){g.fillStyle=(i>>1)&1?'#8a7448':'#5a4628';g.fillRect(Math.round(x),Math.round(y),2,2)}else{g.fillStyle=(i>>1)&1?'#a88f62':'#7a6440';g.fillRect(Math.round(x),Math.round(y),2,1)}}}

// ── Am Ring und in der Box: eigene Zeit je Tier, kleine Bewegungen. In der Box legt es sich auch hin (nachts öfter, müde fast immer) und steht langsam wieder auf ──
var CLIPS=[['tail',.3,1.7],['ears',.18,1.8],['fressen',.27,0],['toss',.1,1.5],['snort',.15,1.3]],LCLIPS=[['ltail',.6,1.6],['lears',.4,1.4]];
function amRing(o,dt,art,still){var T=satz(o,art||'ring');if(!T.clips)return;if(o.clip==='ruhe'){if(still)return;o.warte-=dt;if(o.warte>0)return;
  if(art==='box'&&T.clips.hin&&zf()<lustLiegen(o)){hinlegen(o);return}
  var w=zf(),s=0,c='tail';for(var i=0;i<CLIPS.length;i++){s+=CLIPS[i][1];if(w<s){c=CLIPS[i][0];break}}o.clip=c;o.cf=0;o.ct=0;o.kau=c==='fressen'?3+zf()*4:0;o.runter=true;o.neu=true;return}
 var L2=T.clips[o.clip];if(!L2){ruhe(o);return}var n=L2.length;o.ct+=dt;
 if(o.clip==='fressen'){var tf=.3,cf0=o.cf;if(o.runter&&o.cf<3){if(o.ct>tf){o.ct=0;o.cf++}}else if(o.runter){o.kau-=dt;if(o.ct>.38){o.ct=0;o.cf=o.cf===4?5:4}if(o.kau<=0||still){o.runter=false;o.cf=3}}else{if(o.ct>tf){o.ct=0;o.cf--;if(o.cf<0)ruhe(o)}}if(o.cf!==cf0)o.neu=true;return}
 var d=CLIPS.filter(function(c){return c[0]===o.clip})[0];d=(d?d[2]:1.5)/n;if(o.ct>d){o.ct=0;o.cf++;o.neu=true;if(o.cf>=n)ruhe(o)}}
function ruhe(o){o.clip='ruhe';o.cf=0;o.warte=2+zf()*6;o.neu=true}
function lustLiegen(o){return o.daten&&o.daten.liegt?.75:istTag()?.06:.4}
function hinlegen(o){o.clip='hin';o.cf=0;o.ct=0;o.neu=true}
// Aufstehen: erst nachdenken (müde lange), dann Hinterhand zuerst, müde langsamer
function aufstehen(o){if(!o.lieg||o.clip==='auf')return;var m=o.daten&&o.daten.liegt;o.clip='auf';o.cf=0;o.ct=0;o.zoeg=m?3.5+zf()*4:.5+zf()*1.4;o.lahm=m?1.7:1;o.neu=true}
function amBox(o,dt,still){var T=satz(o,'box');if(!T.clips)return;var L=T.clips[o.clip];
 if(o.clip==='hin'||o.clip==='auf'){if(!L){o.lieg=o.clip==='hin';o.clip=o.lieg?'liegt':'ruhe';return}if(o.zoeg>0){o.zoeg-=dt;return}o.ct+=dt;if(o.ct>(o.clip==='auf'?.34*(o.lahm||1):.3)){o.ct=0;o.cf++;o.neu=true;
   if(o.cf>=L.length){if(o.clip==='hin'){o.lieg=true;o.clip='liegt';o.cf=0;o.warte=3+zf()*6;o.lz=0}else{o.lieg=false;ruhe(o);o.cf=0}}}return}
 if(o.lieg){o.lz=(o.lz||0)+dt;if(o.clip==='liegt'){if(still)return;o.warte-=dt;if(o.warte>0)return;
   if(!(o.daten&&o.daten.liegt)&&o.lz>(istTag()?25:90)&&zf()<.3){aufstehen(o);return}
   var w=zf(),c=w<.6?'ltail':'lears';o.clip=c;o.cf=0;o.ct=0;o.neu=true;return}
  if(!L){o.clip='liegt';return}o.ct+=dt;if(o.ct>(o.clip==='ltail'?1.6:1.4)/L.length){o.ct=0;o.cf++;o.neu=true;if(o.cf>=L.length){o.clip='liegt';o.cf=0;o.warte=3+zf()*7}}return}
 amRing(o,dt,'box',still)}

// ══════ Morgens und abends: ein Stallknecht bringt die Zugtiere an die Ringe und zurück in Box und Pferch (MV7b2) ══════
var RU={q:null,o:null,st:'frei',t:0,wart:2,von:null,z:null};
// Hinkt die Runde der Uhr hinterher (viele Tiere, schnelle Uhr), steht der Rest um halb neun bzw. halb neun abends schon da: der Knecht war schneller, als man schauen kann
function spaet(){var h=stunde();return h>=8.5&&h<19||h>=20.5||h<6}
function sicht(){try{var c=L4.kamera(),w=c.cw/2/c.z,h=c.ch/2/c.z;return c.z>.18&&c.x+w>1060&&c.x-w<1600&&c.y+h>1640&&c.y-h<2048}catch(e){return true}}
function abholort(o){return o.st==='ring'?RINGE[o.ring]:o.heim}
function kWeg(pl){return pl?wegKnecht(pl.art?null:pl,pl.art?pl:null):[[KOMMT.x,KOMMT.y]]}
function knechtPfad(von,nach){var A=kWeg(von).slice().reverse(),B=kWeg(nach);if(!von)A=[[KOMMT.x,KOMMT.y]];if(!nach)B=[[KOMMT.x,KOMMT.y]];return bahn(A.concat(B.slice(1)))}
function rundeKnecht(){if(RU.q)return RU.q;var q=RU.q=LK.neu(-40,'mv7b-knecht-r',function(){if(RU.o)oeffne(RU.o)});q.nr=6;q.aus=true;['werfen','tragen'].forEach(function(u){LK.streifen(q,u,false)});return q}
function rundeAus(){if(RU.o){RU.o.ru=false;RU.o.fuehrt=null}RU.o=null;if(RU.q){LK.weg(RU.q);RU.q=null}RU.st='frei';RU.wart=2;RU.von=null}
function sofortZiel(o,z){o.ru=false;o.fuehrt=null;o.geht=false;o.pk=null;frei(o,'geh');if(z==='ring')anRing(o);else inBox(o,!!(o.daten&&o.daten.liegt));o.neu=true}
function kandidaten(){return LISTE.filter(function(o){var z=ziel(o);return z&&!o.job&&(o.st==='ring'||o.st==='box')&&o.st!==z&&!(o.nicht>UHR)}).sort(function(a,b){return(a.st==='ring'?0:1)-(b.st==='ring'?0:1)||a.nr-b.nr})}
function rundeLos(o){var q=rundeKnecht(),ab=abholort(o);RU.o=o;o.ru=true;RU.z=ziel(o);vorbestellen(o,"geh");satz(o,RU.z==="ring"?"ring":"box");if(q.aus){q.aus=false;q.pf=knechtPfad(null,ab);var s0=auf(q.pf,0);q.x=s0.x;q.y=s0.y}else q.pf=knechtPfad(RU.von,ab);q.d=0;q.halt=null;RU.st='hin';RU.t=0}
function rundeSchritt(dt){var q=RU.q,o=RU.o,v=VG*1.3*hast(),vk=VK*1.5*hast();RU.t+=dt;
 if(q&&q.m&&q.m.g&&!(q.m.s.tragen&&q.m.s.werfen)){LK.streifen(q,'tragen',false);LK.streifen(q,'werfen',false)}
 if(RU.st==='frei'){RU.wart-=dt;if(RU.wart>0)return;RU.wart=1.5;var KD=kandidaten();if(!KD.length)return;
  if(!sicht()||spaet()){KD.forEach(function(x){sofortZiel(x,ziel(x))});return}rundeLos(KD[0]);sage(q=RU.q,istTag()?'morgen':'abend');LK.setze(RU.q);return}
 if(!q){RU.st='frei';return}
 if(o&&(o.job||!OCHS[o.nr])){o.ru=false;o.fuehrt=null;RU.o=o=null;RU.st='weiter'}
 if(RU.st!=='heim'&&RU.st!=='weiter'&&(!sicht()||spaet())){if(o)sofortZiel(o,RU.z);RU.o=null;kandidaten().forEach(function(x){sofortZiel(x,ziel(x))});rundeAus();return}      // wer wegschaut, verpasst es: alles steht sofort, wo es hingehört
 switch(RU.st){
 case'hin':if(kGehen(q,q.pf,dt,vk)){RU.st='bindet';RU.t=0;if(o.lieg){aufstehen(o);sage(q,'wecken',null,3200)}}break;
 case'bindet':var pl=abholort(o);kArbeit(q,dt,pl.ne?1:0);if(RU.t<.2)RU.t=Math.max(RU.t,.2);if(o.lieg||o.clip==='auf'){if(RU.t>18){o.nicht=UHR+90;o.ru=false;sage(q,'aufgeben',null,3000);RU.o=null;RU.von=pl;RU.st='weiter'}break}
  if(RU.t<1)break;var r=RINGE[o.ring];frei(o,o.st==='ring'?'ring':'box');
  o.bh=bahn(RU.z==='ring'?wegZumRing(o.heim,r):wegVomRing(r,o.heim).concat(o.heim.art==='pen'?heimRein(o.heim).slice(1):[]));o.ph='dreht';o.st='ru';o.bb=null;o.neu=true;o.fuehrt={q:q};o.pk=null;q.halt=null;RU.st='fuehrt';RU.t=0;break;
 case'fuehrt':var fertig=false;
  if(o.ph==='dreht'){var p1=auf(o.bh,4);if(drehen(o,p1.h,dt)){o.ph='geht';o.bb=null}}
  else if(o.ph==='geht'){if(gehen(o,o.bh,dt,v)){o.ph=RU.z==='ring'?'ringdreh':'park';o.geht=false}}
  else if(o.ph==='ringdreh'){o.geht=false;if(drehen(o,RINGE[o.ring].th,dt))fertig=true}
  else if(o.ph==='park'){if(parken(o,dt))fertig=true}
  if(o.ph==='dreht'||o.ph==='geht'){var dq=Math.min(o.bh.len,(o.d||0)+30),p=auf(o.bh,dq),sx=Math.sin(p.h)*14,sy=Math.max(0,-Math.cos(p.h))*14*K+4;kZu(q,p.x+sx,p.y+sy,dt,v*1.35);if(o.ph==='geht'&&zf()<dt*.04)sage(q,'fuehrt')}
  else{var ziel2=RU.z==='ring'?RINGE[o.ring]:o.heim;if(kZu(q,ziel2.kx,ziel2.ky,dt,vk))kStehe(q,ziel2.ne?1:0)}
  if(fertig){o.fuehrt=null;RU.st='knoten';RU.t=0}break;
 case'knoten':var z2=RU.z==='ring'?RINGE[o.ring]:o.heim;if(!kZu(q,z2.kx,z2.ky,dt,vk))break;kArbeit(q,dt,z2.ne?1:0);
  if(RU.t>1.1){o.ru=false;o.pk=null;frei(o,'geh');if(RU.z==='ring'){anRing(o);o.clip='fressen';o.cf=0;o.ct=0;o.kau=3+zf()*3;o.runter=true}else inBox(o,false);setze(o);sage(q,RU.z==='ring'?'angebunden':'zuhause');RU.von=z2;RU.o=null;RU.st='weiter';RU.t=0}break;
 case'weiter':if(RU.t<.6)break;if(spaet())kandidaten().forEach(function(x){sofortZiel(x,ziel(x))});var K2=kandidaten();if(K2.length)rundeLos(K2[0]);else{q.pf=knechtPfad(RU.von,null);q.d=0;RU.st='heim'}break;
 case'heim':if(kGehen(q,q.pf,dt,vk))rundeAus();break}
 if(RU.q)LK.setze(RU.q)}
// Einparken daheim: Box: vor der Box zur Gasse drehen, rückwärts hinein, schräg hinstellen. Pferch: am Platz nur noch drehen
function parken(o,dt){var P=o.heim;if(!o.pk)o.pk=P.art==='box'?'dreh':'ende';
 if(o.pk==='dreh'){if(drehen(o,Math.PI/2,dt)){o.pk='rueck';o.bz=bahn([[o.x,o.y],[P.x,P.y]]);o.bb=null;o.geht=false}return false}
 if(o.pk==='rueck'){if(gehen(o,o.bz,dt,26*hast(),true)){o.pk='ende';o.geht=false}return false}
 o.geht=false;if(drehen(o,P.th,dt)){o.pk=null;o.x=P.x;o.y=P.y;o.h=P.th;o.geht=false;return true}return false}

// ══════ Gespann: ein Auftrag je Karren ══════
var JOBS={};
function knecht(J){if(J.kq)return J.kq;var q=J.kq=LK.neu(-(30+J.nr),'mv7b-knecht-'+J.nr,function(){if(J.ox[0])oeffne(J.ox[0])});q.nr=J.nr;q.aus=true;['werfen','tragen'].forEach(function(u){LK.streifen(q,u,false)});return q}
function knechtWeg(J){if(J.kq){LK.weg(J.kq);J.kq=null}}
function sage(q,k,p,ms){if(!q||q.aus||UHR<REDE)return;var s=t(k,p);if(!s||s===k)return;LK.sage(q,s,ms||2300);REDE=UHR+(ms||2300)/1000+.6}
function hast(){var k=kern(),Z=k&&k.zustand,f=20*(Z&&Z.tempo||1);return f>50?1.45:f>30?1.2:1}
function neuerJob(Z,heim){Z.ochs.nrs.forEach(function(n){var o=OCHS[n];if(o&&o.ph==='frei'){o.weidet=false;o.losStrick=false;o.fuehrt=null;o.ph='';RU.o===o||sofortZiel(o,ziel(o)||'ring');o.ru=false}});      // MV11: zurück vom Ausflug
 if(heim)Z.ochsSofort=false;var nrs=Z.ochs.nrs,J={nr:Z.nr,Z:Z,nrs:nrs,ab:Z.ochs.ab,ox:[],st:heim?'dran':'kommt',t:0,kq:null};E.jobs++;
 nrs.forEach(function(n,i){var o=OCHS[n];if(!o){o=OCHS[n]={nr:n,id:'w'+n,s:{},st:'nirgends',x:-999,y:-999,h:0,weg:0,clip:'ruhe',cf:0,ct:0,warte:2,ring:-1,hinten:32,fig:null,joch:false,rasse:'maremmana',form:'ox',seed:n*7919,name:(Z.ochs.namen||[])[i]||'Ox',rasseName:'',formName:'Ox'};LISTE.push(o)}
  if(o.ru){sofortZiel(o,RU.z);if(RU.o===o){RU.o=null;RU.st=RU.q?'weiter':'frei'}}
  if(o.job&&o.job!==J)o.job.ox=o.job.ox.filter(function(x){return x!==o});o.job=J;o.i=i;J.ox.push(o);figur(o);vorbestellen(o,heim?'zug':'')});
 if(heim){J.delta=dWinkel(J);J.ox.forEach(function(o){o.joch=true;anhaengen(J,o);o.st='dran'});var q=knecht(J);q.aus=false;J.st='dran';E.heim++}
 else{var q2=knecht(J);var o0=J.ox[0],r=o0.st==='ring'&&o0.ring>=0?RINGE[o0.ring]:null;q2.pf=bahn(wegKnecht(r,!r&&o0.st==='box'?o0.heim:null));q2.d=0;q2.aus=false;q2.halt=['joch',0];var s=auf(q2.pf,0);q2.x=s.x;q2.y=s.y}
 JOBS[Z.nr]=J;return J}
function vorbestellen(o,nur){for(var i=0;i<16;i++){if(nur!=='geh')streif(o,'zug',i);if(nur!=='zug'&&!(i&1))streif(o,'geh',i)}}
function anhaengen(J,o){var n=J.ox.length;o.zug={Z:J.Z,n:n,i:o.i,seil:[true,true],straff:false,paar:n>1?J.ox[1-o.i]:null};o.vor=1}
// Lage im Geschirr aus dem Karren
function amGeschirr(o){var z=o.zug,Z=z.Z,b=z.n>1?(z.i?ZP:-ZP):0,d=z.dc||0,q=amKarren(Z,L,0,0),p=lageVor(q[0],q[1],o.hinten+5,b,Z.h+d);o.x=p[0];o.y=p[1]+2;o.h=Z.h+d}
function dWinkel(J){var w=0;J.ox.forEach(function(o){w=Math.max(w,winkel(o.hinten||30,o.vorn||(o.hinten||30)*1.7))});return w}
function dJetzt(J,Z){var d=J.delta||0;if(Z.ph==='fort')return d*Math.max(0,1-(Z.d||0)/70);if(Z.ph==='heim'){if(!Z.faehrt||!Z.B)return 0;return d*Math.max(0,1-(Z.B.len-Z.d)/70)}return d}
// Sofort fertig im Joch (wer zu spät hinschaut, oder wenn die Szene abkürzt)
function sofort(J){J.delta=dWinkel(J);J.ox.forEach(function(o){o.joch=true;anhaengen(J,o);o.zug.dc=J.delta;o.st='dran';o.geht=false;o.fuehrt=null;amGeschirr(o);o.zug.straff=false});var q=knecht(J);q.aus=false;q.halt=null;J.st='dran';J.t=0}
function jobAus(J,heimZumRing){J.ox.forEach(function(o){o.neu=true;frei(o,heimZumRing?'zug':'');o.job=null;o.zug=null;o.fuehrt=null;o.geht=false;o.joch=false;o.vor=0;if(heimZumRing){var z=ziel(o);if(z==='ring')anRing(o);else if(z==='box')inBox(o,false);else{o.st='stall';o.x=o.y=-999}}else o.st='fort';setze(o)});knechtWeg(J);delete JOBS[J.nr]}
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
 case'bindet':var o0=J.ox[0];kArbeit(q,dt,o0.st==='box'?(o0.heim.ne?1:0):o0.ringNe?1:0);J.ox.forEach(function(o){if(o.st==='box'&&o.lieg)aufstehen(o)});
  if(J.t>1.0&&J.ox.some(function(o){return o.st==='box'&&(o.lieg||o.clip==='auf')})){if(J.t<16)break;J.ox.forEach(function(o){o.lieg=false;o.clip='ruhe'})}      // müde: steht nicht sofort auf
  if(J.t>1.0){J.ox.forEach(function(o,k){var r=o.st==='ring'&&o.ring>=0?RINGE[o.ring]:null,P=!r&&o.st==='box'?o.heim:null,H=vorKarren(J.nr,k,J.ox.length,o.hinten,dWinkel(J));if(!r&&!P){o.x=STALL.x;o.y=STALL.y-30;o.h=Math.PI/2}
    o.bh=bahn(wegHin(r?{x:o.x,y:o.y}:{x:STALL.x,y:STALL.y-30},r,H,P));o.delta=H.th;o.neu=true;o.H=H;o.st=k?'wartet':'dreht';o.ring=r?o.ring:o.ring;o.fuehrt=k?null:{q:q};o.lag=k*1.4});
   q.halt=['joch',0];J.delta=J.ox[0].delta;J.st='fuehrt';J.t=0}break;
 case'fuehrt':var fertig=true;J.ox.forEach(function(o,k){if(o.st==='wartet'){o.lag-=dt;if(o.lag<=0&&(k===0||J.ox[0].d>58))o.st='dreht';fertig=false;return}
   if(o.st==='dreht'){var p1=auf(o.bh,4);if(drehen(o,p1.h,dt)){o.st='geht';o.bb=null;frei(o,'ring');frei(o,'box')}fertig=false;return}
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
  else{J.ox.forEach(function(o,k){var r=o.ring>=0&&o.zug&&istTag()&&!(o.daten&&o.daten.liegt)||o.ring>=0&&!o.heim?RINGE[o.ring]:null,P=!r?o.heim:null;o.zr=r;o.zp=P;o.pk=null;o.H=vorKarren(J.nr,k,n2,o.hinten,J.delta||0);o.x=o.H.x;o.y=o.H.y;o.h=o.H.th;o.bh=bahn(wegHeim(o.H,r,P));o.bb=null;o.st=k?'wartet':'geht';o.lag=k*1.2;o.fuehrt=k?null:{q:q}});J.st='heimweg';J.t=0}break;
 case'heimweg':var alle=true;J.ox.forEach(function(o,k){if(o.st==='wartet'){o.lag-=dt;if(o.lag<=0&&J.ox[0].d>58)o.st='geht';alle=false;return}
   if(o.st==='geht'){if(gehen(o,o.bh,dt,v)){o.st=o.zr?'dreht':o.zp?'parkt2':'weg';if(o.st==='weg'){o.st='stall';o.x=o.y=-999;setze(o)}else alle=false}else alle=false;return}
   if(o.st==='parkt2'){if(parken(o,dt))o.st='steht';else alle=false;return}
   if(o.st==='dreht'){var r=o.zr;o.geht=false;if(drehen(o,r.th,dt))o.st='steht';else alle=false}});
  var b0=J.ox[0];if(b0.st==='geht'){var dq2=Math.min(b0.bh.len,(b0.d||0)+30),p2=auf(b0.bh,dq2);kZu(q,p2.x+Math.sin(p2.h)*14,p2.y+Math.max(0,-Math.cos(p2.h))*14*K+4,dt,v*1.35)}else if(b0.zr||b0.zp){var r0=b0.zr||b0.zp;if(kZu(q,r0.kx,r0.ky,dt,VK))kStehe(q,r0.ne?1:0)}
  if(alle){J.st='bindet2';J.t=0}break;
 case'bindet2':var o3=J.ox[0],pl3=o3.zr||o3.zp;kArbeit(q,dt,pl3&&pl3.ne?1:0);if(J.t>1){J.ox.forEach(function(o){o.job=null;o.fuehrt=null;o.pk=null;if(o.zr){anRing(o);o.clip='fressen';o.cf=0;o.ct=0;o.kau=4+zf()*3;o.runter=true}else if(o.zp)inBox(o,!!(o.daten&&o.daten.liegt));o.zr=o.zp=null});J.st='kgeht';J.t=0;q.pf=bahn(wegKnecht(o3.zr||null,o3.zr?null:o3.zp).slice().reverse());q.d=0;sage(q,'fertig2')}break;
 case'kgeht':if(J.t<dt*1.5)J.ox.forEach(function(o){frei(o,'zug');frei(o,'geh')});if(kGehen(q,q.pf,dt,VK)){knechtWeg(J);delete JOBS[J.nr]}break}
 if(q&&J.kq){LK.setze(q)}}
// Staub hinter den Hufen (die Teile des Karrenplatzes)
function staub(o){var c=Math.cos(o.h),s=Math.sin(o.h);if(KG.wirf)KG.wirf(o.x-c*18,o.y-s*18*K,1,'staub',-c)}

// ── Fragt man nach anderen (kunden.js, karrenplatz.js) ──
function andere(){var A=[];LISTE.forEach(function(o){if(!o.fig||o.st==='fort'||o.st==='stall'||o.st==='nirgends'||o.st==='dran'||o.st==='box')return;var c=Math.cos(o.h),s=Math.sin(o.h);
  [-1,0,1].forEach(function(k){A.push({rx:17,ry:8,wer:'ochse '+o.nr,ochs:o.nr,job:o.job?o.job.nr:0,pos:function(t2){var v=o.geht?VG:0,d=Math.min((o.bb?o.bb.len:0)-(o.d||0),v*t2),x=o.x+c*d,y=o.y+s*d*K;return{x:x+c*k*24,y:y+s*k*24*K}}})})});
 Object.keys(JOBS).forEach(function(n){var q=JOBS[n].kq;if(q&&!q.aus&&JOBS[n].st!=='dran')A.push({rx:12,ry:6,wer:'knecht '+n,ochs:-1,job:+n,pos:function(){return{x:q.x,y:q.y}}})});return A}

// ── Takt (aus karrenplatz.js schritt, gleiche Uhr) ──
function schritt(dt){var t0=root.performance.now();UHR+=dt;if(UHR-ZULETZT>4)holen();hauptZeichnen();
 var Zs=KG.zug();Zs.forEach(function(Z){var J=JOBS[Z.nr];if(!J&&Z.ochs){if(Z.ph==='kommt'||Z.ph==='laedt'||Z.ph==='greift')neuerJob(Z,false);else if(Z.ph==='heim')neuerJob(Z,true)}});
 Object.keys(JOBS).forEach(function(n){jobSchritt(JOBS[n],dt)});rundeSchritt(dt);
 LISTE.forEach(function(o){if(o.st==='ring')amRing(o,dt,'ring',!!o.job||!!o.ru);else if(o.st==='box')amBox(o,dt,!!o.job||!!o.ru);setze(o)});
 var ms=root.performance.now()-t0;E.schrittMax=Math.max(E.schrittMax,ms);E.n=(E.n|0)+1;E.summe=(E.summe||0)+ms;if(ms>2)E.ueber2=(E.ueber2|0)+1;if(ms>2&&!E.lang)E.lang=Object.keys(JOBS).map(function(n){return JOBS[n].st}).join()}

// ══════ Antippen: Tierkarte (MV7b2) mit Werten, Narben und den Knöpfen; Stallliste über die Tafel am Stall ══════
function kartEl(){return D.querySelector('#ludus4 .l4rahmen > .l4karte')||D.querySelector('#ludus4 .l4karte')}
function zustand(o){var J=o.job;return o.st==='ring'?'ring':o.st==='box'?(o.lieg?(o.daten&&o.daten.liegt?'liegtM':'liegt'):o.heim.art==='pen'?'pen':'box'):o.st==='ru'?'ru':J&&(J.st==='kommt'||J.st==='bindet'||J.st==='fuehrt'||J.st==='joch')?'hin':o.st==='dran'?(J&&J.Z.ph==='heim'?'heimzug':'dran'):J&&(J.st==='los'||J.st==='heimweg'||J.st==='bindet2')?'aus':o.st}
function oeffne(o){if(!B2){kurz(o);return}var e=kartEl();if(e)e.dataset.id='mv7b-ochse';KA={nr:o.nr,frage:false,liste:false};kartNeu()}
function liste2(){var e=kartEl();if(e)e.dataset.id='mv7b-ochse';KA={nr:0,frage:false,liste:true};holen();kartNeu()}
function kurz(o){var e=kartEl();if(!e||!TX)return;var J=o.job,d=o.daten||{},h='<button class="l4zu" aria-label="Close">×</button><b>'+ESC(o.name)+'</b><br><span class="leise">'+ESC((o.rasseName||'')+' · '+(o.formName||''))+'</span>';
 h+='<p class="satz">'+ESC(t('st.'+zustand(o),{n:J?J.nr:o.karre||'?'}))+'</p>';if(d.kmTag!=null)h+='<dl class="mv5dl"><dt>'+ESC(t('last'))+'</dt><dd>'+ESC(t('einheiten',{n:d.last}))+'</dd><dt>'+ESC(t('tempo'))+'</dt><dd>'+ESC(t('km',{n:d.kmAllein}))+'</dd></dl>';
 e.innerHTML=h;e.hidden=false;e.dataset.id='mv7b-ochse';zuKnopf(e)}
function zuKnopf(e){var z=e.querySelector('.l4zu');if(z)z.onclick=function(){e.hidden=true;KA=null;if(L4.karteZu)L4.karteZu()}}
function offen(){var e=kartEl();return KA&&e&&!e.hidden&&e.dataset.id==='mv7b-ochse'}
// Narben: aus Fang, Fuhren, Bocken und dem Schnitt, fest je Tier (nichts erfunden, was den Daten widerspricht)
function narben(d){var h=hh(d.id||d.nr),L=[],F=TX&&TX.narbe||{};function n(k,p){var s=F[k];if(Array.isArray(s))s=s[h%s.length];if(s)L.push(String(s).replace(/\{(\w+)\}/g,function(m,q){return p&&p[q]!=null?p[q]:m}))}
 n('fang');if((d.fuhren|0)>=1)n('joch');if((d.fuhren|0)>=4)n('weg');if((d.gebockt|0)>0)n('bock',{n:d.gebockt});if(d.form==='ox'){var s2=null;LOG.forEach(function(x){if(x&&x.was==='snip'&&x.id===d.id&&s2==null)s2=x.tag});n('schnitt',{tag:s2!=null?s2+1:'?'})}
 if((d.hunger|0)>0)n('hunger');return L}
function ort(d,o){if(d.suche)return t('ort.suche');if(d.wohnt==='road')return t('ort.road',{n:d.karre||'?'});if(d.wohnt==='beastrium')return t('ort.beast');if(o&&o.st==='ring')return t('ort.ring',{n:o.ring+1});if(o&&o.heim)return t(o.heim.art==='pen'?'ort.pen':'ort.box',{n:o.heim.nr});return t('ort.stall')}
function wert(k,v){return '<dt>'+ESC(t(k))+'</dt><dd>'+v+'</dd>'}
function kartNeu(){var e=kartEl();if(!e||!TX||!KA)return;if(!e.hidden&&e.dataset.id&&e.dataset.id!=='mv7b-ochse'){KA=null;return}
 if(KA.liste){var L=ALLE.slice().sort(function(a,b){return a.nr-b.nr}),h='<button class="l4zu" aria-label="Close">×</button><b>'+ESC(t('stall.titel'))+'</b><br><span class="leise">'+ESC(t('stall.sub',{n:L.length}))+'</span>';
  h+=L.length?'<div class="mv7bliste">'+L.map(function(d){return'<button class="knopf klein" data-mv7b="tier" data-v="'+d.nr+'">'+ESC(d.name+' · '+d.rasseName+' · '+d.formName)+'<br><span class="leise">'+ESC(ort(d,OCHS[d.nr]))+'</span></button>'}).join('')+'</div>':'<p class="satz">'+ESC(t('stall.leer'))+'</p>';
  e.innerHTML=h;e.hidden=false;e.dataset.id='mv7b-ochse';zuKnopf(e);klicks(e);return}
 var d=null;ALLE.forEach(function(x){if(x.nr===KA.nr)d=x});var o=OCHS[KA.nr];if(!d&&o)d=o.daten;if(!d){e.hidden=true;KA=null;return}
 var weg=d.wohnt==='road'||o&&!!o.job,h='<button class="l4zu" aria-label="Close">×</button><div class="mv7bkopf"><canvas class="mv7bbild" width="120" height="84"></canvas><div><b>'+ESC(d.name)+'</b><br><span class="leise">'+ESC(d.rasseName+' · '+d.formName)+'</span><br><span class="leise">'+ESC(d.gruppe||'')+'</span></div></div>';
 h+='<p class="satz">'+ESC(d.suche?t('st.suche'):o?t('st.'+zustand(o),{n:o.job?o.job.nr:d.karre||'?'}):t(d.wohnt==='road'?'st.fort':'st.beast',{n:d.karre||'?'}))+'</p>';
 h+='<dl class="mv5dl">'+wert('k.ort',ESC(ort(d,o)))+wert('k.kampf',ESC(t('k.schaedel',{n:Math.min(5,d.skulls+(/[?&]tf(13)?=0(?![0-9])/.test(location.search)?0:1))})+' · '+t('k.joch',{n:d.yokes})))+wert('last',ESC(t('einheiten',{n:d.last})))+wert('k.weit',ESC(t('k.km2',{a:d.kmAllein,p:d.kmTag})))+
  wert('k.bock',ESC(t('k.jestunde',{n:d.bock})))+wert('k.erf',ESC(d.erf+' %'))+wert('muede',ESC(t(d.muede>=50?'m.hoch':d.muede>=20?'m.mittel':'m.niedrig')+' ('+d.muede+')'))+wert('k.heu',ESC(t('k.heuN',{n:d.heu})+(d.hunger?' · '+t('k.hungerN',{n:d.hunger}):'')))+
  wert('k.fuhren',ESC(t((d.gebockt|0)>0?'k.fuhrenN':(d.fuhren|0)>0?'k.fuhrenNie':'k.fuhren0',{n:d.fuhren|0,b:d.gebockt|0})))+wert('k.fang',ESC(t('k.tag',{n:(d.tag|0)+1})))+'</dl>';
 var N=narben(d);h+='<h4>'+ESC(t('k.narben'))+'</h4>'+(N.length?'<ul class="mv7bnarben">'+N.map(function(x){return'<li>'+ESC(x)+'</li>'}).join('')+'</ul>':'<p class="leise">'+ESC(t('k.keine'))+'</p>');
 if(KA.meld)h+='<p class="satz">'+ESC(KA.meld)+'</p>';
 if(KA.frage)h+='<p class="satz">'+ESC(t('snip.frage',{name:d.name}))+'</p><p>'+knopf('snipJa',t('snip.ja'),{k:'rot'})+' '+knopf('snipNein',t('snip.nein'))+'</p>';
 else{h+='<div class="mv5art">'+knopf('arbeit',t(d.zug?'b.ruhe':'b.arbeit'),{aus:weg||KA.wart})+(d.form==='bull'?knopf('snip',t('b.snip'),{aus:weg||KA.wart}):'')+
  knopf('umzug',t(d.wohnt==='beastrium'?'b.stall':'b.beast'),{aus:weg||KA.wart})+'</div>';if(weg)h+='<p class="leise">'+ESC(t('k.unterwegs'))+'</p>'}
 h+='<p>'+knopf('alle',t('b.alle'))+'</p>';e.innerHTML=h;e.hidden=false;e.dataset.id='mv7b-ochse';zuKnopf(e);klicks(e);bildchen(e.querySelector('.mv7bbild'),o)}
function knopf(a,txt,o){o=o||{};return'<button class="knopf klein'+(o.k?' '+o.k:'')+'" data-mv7b="'+a+'"'+(o.aus?' disabled':'')+'>'+ESC(txt)+'</button>'}
// Bildchen in der Karte: das echte Rind aus seinem Streifen (Ruhebild), sonst eine leere Box
function bildchen(c,o){if(!c)return;var g=c.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#d9c79a';g.fillRect(0,0,120,84);g.fillStyle='#b99a5e';g.fillRect(0,62,120,22);if(!o)return;
 var T=o.s.box&&o.s.box.b?o.s.box:o.s.ring&&o.s.ring.b?o.s.ring:o.s.geh4&&o.s.geh4.b?o.s.geh4:null;if(!T){satz(o,'box');setTimeout(function(){if(offen()&&KA.nr===o.nr)bildchen(c,o)},400);return}
 var F=T.fr[(T.clips.ruhe||T.clips.stand||[0])[0]],k=Math.min(1,74/F.h,110/F.w);g.drawImage(T.b,F.sx,0,F.w,F.h,Math.round(60-F.ax*k),Math.round(76-F.ay*k),Math.round(F.w*k),Math.round(F.h*k))}
function klicks(e){e.onclick=function(ev){var b=ev.target&&ev.target.closest&&ev.target.closest('[data-mv7b]');if(!b||b.disabled)return;ev.stopPropagation();var a=b.dataset.mv7b,d=null;ALLE.forEach(function(x){if(KA&&x.nr===KA.nr)d=x});
  if(a==='tier'){KA={nr:+b.dataset.v,frage:false};kartNeu();return}if(a==='alle'){KA={nr:0,liste:true};kartNeu();return}if(!d)return;
  if(a==='snip'){KA.frage=true;kartNeu();return}if(a==='snipNein'){KA.frage=false;KA.meld=t('snip.doch');kartNeu();return}
  if(a==='arbeit')senden('ostArbeit',{id:d.id,an:d.zug?0:1},d);else if(a==='snipJa'){KA.frage=false;senden('ostSchnitt',{id:d.id,ja:1},d)}else if(a==='umzug')senden('ostUmzug',{id:d.id,nach:d.wohnt==='beastrium'?'stall':'beastrium'},d)}}
function senden(art,w,d){var k=kern();if(!k||!k.befehl)return;var n0=MELD&&MELD.n|0||0;KA.wart=true;KA.n0=n0;KA.art=art;k.befehl(art,w);kartNeu();var tries=0;(function nach(){setTimeout(function(){HOLT=0;holen();tries++;setTimeout(function(){if(!KA)return;var m=MELD;
   if(m&&(m.n|0)>n0){KA.wart=false;KA.meld=m.ok?t('ok.'+art,{name:d.name}):t('g.'+(m.grund||'x'),{name:d.name});kartNeu()}else if(tries<6)nach();else{KA.wart=false;kartNeu()}},250)},250)})()}
if(D.head&&!D.getElementById('mv7b2Css')){var cs=D.createElement('style');cs.id='mv7b2Css';cs.textContent='#ludus4 .mv7bkopf{display:flex;gap:8px;align-items:center}#ludus4 .mv7bbild{width:120px;height:84px;image-rendering:pixelated;border:1px solid var(--rand);flex:none}#ludus4 .mv7bnarben{margin:2px 0 6px 16px;padding:0}#ludus4 .mv7bnarben li{margin:1px 0}#ludus4 .mv7bliste{display:flex;flex-direction:column;gap:4px;margin:6px 0;max-height:52vh;overflow:auto}#ludus4 .mv7bliste .knopf{text-align:left}';D.head.appendChild(cs)}

if(root.fetch)root.fetch(BASIS+'../sprache/ochsen-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j},function(e){E.fehler='texts '+e});

// MV11 (ludus/marktleben.js): Ein Zugtier macht sich vom Ring los. frei() = darf gerade, los(o) gibt es frei, danach führt die Szene es mit gehen/drehen/weiden, heim(o) bindet es wieder an.
// Braucht eine Fuhre das Rind, übernimmt neuerJob (o.job), die Szene merkt es und hört auf. ru hält Runde und Ringe fern
var AUSFLUG={frei:function(){return istTag()&&RU.st==='frei'?LISTE.filter(function(o){return o.st==='ring'&&!o.job&&!o.ru&&!o.neu&&!(o.daten&&o.daten.riese)&&o.muede<50&&satz(o,'ring').b}):[]},
 bestellen:function(o){vorbestellen(o,'geh')},bereit:function(o){for(var i=0;i<16;i+=2)if(!streif(o,'geh',i).T.b)return false;return true},
 los:function(o){o.ru=true;o.st='ru';o.ph='frei';o.bb=null;o.geht=false;o.losStrick=true;o.neu=true},da:function(o){return OCHS[o.nr]===o&&o.ru&&!o.job&&o.st==='ru'},
 gehen:function(o,b,dt,v){return gehen(o,b,dt,(v||VG)*hast())},drehen:drehen,weiden:function(o,an,ne){o.weidet=!!an;o.geht=false;if(an){o.ringNe=ne;o.h=ne?-Math.PI/4:-Math.PI*3/4;o.clip='fressen';o.cf=0;o.ct=0;o.kau=6;o.runter=true}},
 kauen:function(o,dt){amRing(o,dt,'ring',false)},fuehren:function(o,q){o.losStrick=false;o.fuehrt=q?{q:q}:null},
 heim:function(o){o.ru=false;o.fuehrt=null;o.weidet=false;o.losStrick=false;o.geht=false;if(OCHS[o.nr]!==o||o.job)return;frei(o,'geh');if(ziel(o)==='box')inBox(o,false);else anRing(o)},
 knecht:{gehen:kGehen,zu:kZu,arbeit:kArbeit,stehe:kStehe}};
root.L4OCHSEN=Object.assign(GEO,{namensZeilen:namensZeilen,ausflug:AUSFLUG,schritt:schritt,andere:andere,mess:E,texte:function(){return TX},probe:function(k){PROBE=k;ZULETZT=-99;if(!k){for(var n in JOBS){knechtWeg(JOBS[n]);JOBS[n].ox.forEach(function(o){o.job=null});delete JOBS[n]}rundeAus();liste([])}holen()},holen:holen,
 ochsen:function(){return LISTE},jobs:function(){return JOBS},jetztBild:jetztBild,satz:satz,streif:streif,seile:function(o){return o.bild?seile(o,o.bild,Math.round(o.x),Math.round(o.y)):[]},
 bereit:function(){return WARTE.length===0&&LAUF===0},runde:function(){return RU},istTag:istTag,karte:function(){return KA},stallListe:liste2,probeGespann:function(g,Z,o,n,i,dc){o.joch=true;o.st='dran';o.zug={Z:Z,n:n||1,i:i||0,seil:[true,true],straff:true,paar:null,dc:dc||0};amGeschirr(o);ochsMalen(g,o);return o},probeMalen:ochsMalen,uhr:function(){return UHR},liste:liste,zeichnerKern:zeichnerKern,oeffne:oeffne});
})(typeof self!=='undefined'?self:this);
