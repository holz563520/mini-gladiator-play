// WAS DIE DATEI TUT: Haltungen der echten 1.0-Figuren für die Überraschungen der Nachtarbeit (NA18, NACHTARBEIT_FAHRPLAN.md), läuft im Kampfkern (KK.nachtbild, erst beim ersten Bild geladen).
// · male(M, {gs:[{id, g, posen:[Haltung …], kleid:{…}}] (höchstens 6), hund:{rasse, seed, posen:[{mode, t, tail, face}]}}, G) → {bilder:[{id, bild, cw, ch, ax, ay, k, n, punkte:[{m, o, k, b}]}|null …], hund:{…}|null}
//   Ein Streifen je Person, alle Haltungen nebeneinander, nach rechts gewandt (nach links spiegelt, wer zeichnet), zwei Bildpunkte je Weltpunkt wie die Räume (k = 0,5). punkte = Hand vorn, Hand hinten, Kopf, Brust in Weltpunkten vom Fuß.
// · Haltung: t tiefer, l Vorlage, n Neigung, r/f Füße [x, y, Zehe], m/o Hände, v 1 = hinterer Unterarm vor dem Rumpf, k [Kopf drehen, x, y], a Augen zu, w weh|wut|ruf, d/e Ding in der vorderen/hinteren Hand, dw/ew sein Winkel,
//   gang Schritt 0–1, liegt 1. Alles in Einheiten der 1.0-Figur (Fuß 0, Hüfte −30, Schulter −49).
// · kleid: hemd (Farbe), kopf (kapuze, sack, helm, krone, muetze, maske, zylinder, band, tuch2), farbe, tuch (Kleidfarbe), umhang (Farbe), schuhe 1, wurst 1, knie 1 (Verband), fan 1 (Schal), nackt 1.
// Waffe, Schild und Helm der eigenen Leute fehlen nur im Bild. Kein Spielzufall, nichts im Spielstand. Muster: ludus/dieb-figur.js (TD2). Tiere: der echte Hund aus hund.js.
(function(root){
'use strict';
var O='#1c120c',P=Math.PI,SS=2,ZW=170,ZH=150,AX=85,AY=118;
var W0={t:0,l:0,n:0,r:[7,0,0],f:[-7,0,0],m:[13,-31],o:[-10,-31],v:0,k:[0,0,0]};
function hell(c,f){var n=parseInt(String(c).slice(1),16);return'rgb('+[n>>16,n>>8&255,n&255].map(function(v){return Math.max(0,Math.min(255,Math.round(v*f)))}).join()+')'}

// ── Dinge in der Hand: Ursprung = Hand, Waffen und Stiele zeigen nach rechts (+x), dw dreht ──
function dinge(x){
 function R(a,y,w,h,f){x.fillStyle=f;x.fillRect(a,y,w,h)}
 function K(a,y,w,h,f){R(a-1,y-1,w+2,h+2,O);R(a,y,w,h,f);R(a,y,w,Math.min(1.5,h/3),hell(f,1.28))}
 function poly(Q,f){x.beginPath();Q.forEach(function(p,i){x[i?'lineTo':'moveTo'](p[0],p[1])});x.closePath();x.fillStyle=f;x.fill();x.strokeStyle=O;x.lineWidth=1.8;x.lineJoin='round';x.stroke()}
 function rund(a,y,r,f,q){x.beginPath();x.ellipse(a,y,r,q||r,0,0,P*2);x.fillStyle=f;x.fill();x.strokeStyle=O;x.lineWidth=1.8;x.stroke()}
 var D={
 dolch:function(){K(-6,-2,8,4,'#6d4a2c');K(2,-5,3,10,'#c99a3c');poly([[5,-3],[22,-2],[28,0],[22,2],[5,3]],'#c4ccd2');R(6,-1.5,16,1.4,'#f2f6f8')},
 apfel:function(){rund(4,-5,6,'#c23a2c');R(1,-8,3,2,'#ee8a72');R(4,-14,1.6,4,'#5a3a20')},
 besen:function(){K(-30,-1.5,66,3,'#a47a46');K(34,-7,6,14,'#7a2f22');for(var i=0;i<8;i++)poly([[40,-7+i*1.8],[58-(i%3)*2,-13+i*3.4],[58-(i%2)*3,-9+i*3.4]],i&1?'#d8b260':'#b98f45')},
 schinken:function(){K(-8,-2.5,15,5,'#efe4c8');rund(-9,-3,3.4,'#f6efdc');rund(-9,3,3.4,'#f6efdc');poly([[5,-5],[14,-12],[27,-13],[35,-5],[34,6],[25,13],[13,11],[5,5]],'#a34a35');poly([[24,-12],[34,-5],[33,6],[25,12],[28,3],[25,-3]],'#e8a08a');R(12,-8,10,2.4,'#cf7a60');rund(29,0,3,'#f3ead2')},
 biss:function(){D.schinken();x.save();x.globalCompositeOperation='destination-out';[[34,-10],[38,-2],[36,7]].forEach(function(q){x.beginPath();x.arc(q[0],q[1],6,0,P*2);x.fill()});x.restore()},
 wurst:function(){for(var i=0;i<4;i++){x.save();x.translate(4+i*4,8+i*9);x.rotate(.9+(i&1)*.5);rund(0,0,7,'#a8472f',3.6);R(-4,-2,5,1.3,'#dd8a6a');x.restore()}},
 bueste:function(){poly([[-13,20],[13,20],[10,14],[-10,14]],'#8f8a94');poly([[-15,14],[-12,5],[-4,2],[4,2],[13,6],[15,14]],'#d8d3da');R(-4,-3,8,6,'#c9c4cd');poly([[-8,-20],[6,-21],[9,-12],[12,-8],[9,-5],[8,0],[1,3],[-7,0],[-9,-10]],'#eeeaf0');for(var i=0;i<6;i++)rund(-8+i*2.8,-20-(i%2)*1.6,2.8,i&1?'#cfcad4':'#f8f6fa');R(3,-12,4,1.6,O);R(4,-10,2,1.4,'#a9a4b0');R(3,-3.4,6,1.4,O);R(-6,8,6,1.4,'#b9b3bf');R(3,9,7,1.4,'#b9b3bf')},
 kruecke:function(){K(-3,0,4,46,'#a47a46');K(-10,-4,18,5,'#7a4f2c');K(-6,16,10,3.5,'#7a4f2c')},
 feder:function(){x.save();x.rotate(-.9);poly([[0,0],[6,-2],[26,-7],[36,-3],[28,4],[8,2]],'#f3efe2');R(4,-.8,28,1.4,'#b9b096');poly([[0,0],[-7,1],[1,2.4]],'#2a2438');x.restore()},
 karte:function(){poly([[-4,-12],[14,-15],[30,-10],[31,12],[14,8],[-3,12]],'#e6d3a0');R(13,-14,1.4,22,'#b79a63');x.strokeStyle='#a83a2a';x.lineWidth=2;x.setLineDash([3,2]);x.beginPath();x.moveTo(1,6);x.lineTo(9,-3);x.lineTo(18,2);x.lineTo(25,-4);x.stroke();x.setLineDash([]);R(22,-7,2,7,'#a83a2a');R(19.5,-4.5,7,2,'#a83a2a')},
 beutel:function(){poly([[-5,3],[5,3],[13,14],[10,24],[-10,24],[-13,14]],'#94603a');R(-8,12,4,7,'#c08a54');K(-6,0,12,4,'#e2c886');rund(3,15,3.6,'#f2cf5a')},
 muenze:function(){rund(4,-7,5,'#f0c648');R(2.5,-10,2,6,'#fff3b8')},
 schluessel:function(){x.beginPath();x.arc(0,8,8,0,P*2);x.strokeStyle=O;x.lineWidth=5;x.stroke();x.strokeStyle='#c9a24a';x.lineWidth=2.4;x.stroke();[-.5,.1,.7].forEach(function(w){x.save();x.translate(0,15);x.rotate(w);K(-1.2,0,2.6,15,'#d9b45a');K(1.6,9,4,2.4,'#d9b45a');K(1.6,13,4,2.4,'#d9b45a');x.restore()})},
 kreide:function(){K(-1,-9,4,9,'#f8f6ee')},
 hut:function(){poly([[-14,5],[14,5],[8,0],[6,-12],[-6,-12],[-8,0]],'#2b2632')},
 speer:function(){K(-34,-1.6,84,3.2,'#8a6238');poly([[50,-5],[66,0],[50,5]],'#c4ccd2');K(46,-3.5,5,7,'#c99a3c')},
 zettel:function(){poly([[-2,-14],[13,-13],[12,3],[-3,2]],'#efe4c4');R(1,-10,8,1.5,'#7a5a3a');R(1,-6,8,1.5,'#7a5a3a');R(1,-2,5,1.5,'#7a5a3a')},
 marke:function(){poly([[-1,-13],[13,-13],[13,1],[-1,1]],'#efe4c4');R(3,-10,3,8,'#a83a2a');R(7,-10,3,8,'#a83a2a')},
 loeffel:function(){K(-4,-1.5,22,3,'#a47a46');rund(22,0,6,'#8a6238',4.6)},
 topf:function(){rund(0,6,11,'#4a4d58',9);K(-12,-3,24,3.5,'#6c707c')},
 blume:function(){K(-6,-2,12,11,'#b3643f');K(-8,-4,16,3.4,'#cf7a50');R(-.8,-20,1.8,16,'#4f7a3c');poly([[0,-10],[8,-15],[4,-8]],'#5f8f48');poly([[0,-12],[-8,-17],[-4,-9]],'#5f8f48');for(var i=0;i<5;i++)rund(Math.cos(i*1.257)*5,-22+Math.sin(i*1.257)*5,3.4,'#e8647a');rund(0,-22,3,'#f6d873')},
 hammer:function(){K(-4,-1.5,24,3,'#8a6238');K(18,-7,8,14,'#7d8088')}
 };
 return D}

// ── Kleidung ──
function kleiden(x,K0,I,F,p){
 function R(a,y,w,h,f){x.fillStyle=f;x.fillRect(a,y,w,h)}
 function poly(Q,f,r){x.beginPath();Q.forEach(function(q,i){x[i?'lineTo':'moveTo'](q[0],q[1])});x.closePath();x.fillStyle=f;x.fill();if(r!==0){x.strokeStyle=O;x.lineWidth=1.8;x.lineJoin='round';x.stroke()}}
 return{R:R,poly:poly,
 hinten:function(){var c=I.chest,w=F.weh||0;if(K0.umhang){var f=K0.umhang;poly([[c.x-7,c.y-6],[c.x+5,c.y-6],[4,-12],[-10-w*13,-5-w*10],[-20-w*24,-7-w*21],[-17-w*11,-28-w*10]],f);poly([[c.x-6,c.y],[c.x-2,c.y],[-9-w*13,-8-w*12],[-13-w*16,-10-w*14]],hell(f,.72),0)}},
 hemd:function(){if(K0.schuerze){var s0=I.chest;poly([[s0.x-1,s0.y-2],[s0.x+9,s0.y-3],[12,-28],[13,-9],[-4,-9],[-2,-28]],'#efe6d0');R(-11,-30,24,2.6,'#c9bb98');R(4,-24,7,6,'#d8cbaa');R(-2,-10,14,1.6,'#c23a2c')}if(!K0.hemd)return;var c=I.chest,f=K0.hemd,b=F.sitz?-14:-9;poly([[c.x-9,c.y-6],[c.x+8,c.y-6],[c.x+11,c.y+6],[12+(F.sitz?9:0),b],[-12,b],[c.x-11,c.y+6]],f);[[-6,.5],[0,.75],[6,.6]].forEach(function(q){R(q[0]+c.x*.4,c.y+12,1.4,(b-c.y-14)*q[1]+4,hell(f,.78))});R(-11,b-3,22+(F.sitz?8:0),1.6,hell(f,.72));poly([[c.x-4,c.y-7],[c.x+6,c.y-7],[c.x+2,c.y]],hell(f,.7),0);if(K0.herz)for(var i=0;i<5;i++){var a=-8+i*7%17,y=c.y+6+i*5;R(a,y,2.6,2.6,'#d0455a');R(a+3,y,2.6,2.6,'#d0455a');R(a+1,y+2,3.6,2.4,'#d0455a')}},
 kopf:function(){var X=I.head.x,Y=I.head.y,k=K0.kopf,f=K0.farbe||'#2a2834',i;
  if(k==='kapuze'){poly([[X-7,Y+13],[X-12,Y+6],[X-12,Y-6],[X-7,Y-14],[X+1,Y-17],[X+9,Y-11],[X+11,Y-4],[X+6,Y-6],[X-1,Y-6],[X-4,Y],[X-3,Y+8],[X+3,Y+12]],f);R(X-9.5,Y-5,2,13,hell(f,1.5));R(X-4,Y-13,7,1.6,hell(f,1.5));R(X-1,Y+4,11,7.6,f);R(X-1,Y+4,11,1.6,hell(f,1.5))}
  else if(k==='maske'){R(X-7,Y+3.6,16,8,O);R(X-6,Y+4.6,14.4,6,f);R(X-6,Y+4.6,14.4,1.6,hell(f,1.4));poly([[X-7,Y+5],[X-14,Y+9],[X-12,Y+13],[X-6,Y+9]],f)}
  else if(k==='sack'){poly([[X-11,Y+14],[X-12,Y-6],[X-15,Y-13],[X-8,Y-12],[X,Y-14],[X+8,Y-12],[X+15,Y-14],[X+12,Y-6],[X+12,Y+14]],'#b89a60');for(i=0;i<16;i++)R(X-10+(i*7%21),Y-9+(i*5%21),1.8,1.8,i%3?'#9c8049':'#d2b67c');R(X-9.5,Y-7,2.2,18,'#d2b67c');R(X-11,Y+10,23,2,'#7a5f34');poly([[X-12,Y+10],[X-18,Y+7],[X-18,Y+14]],'#8f7543');
   if(!K0.richtig){R(X-1,Y-2,11,2,'#9c8049');R(X-11,Y-4,5,6,O);R(X-10,Y+4,3,2,'#8f7543')}else[[-3],[5]].forEach(function(q){R(X+q[0]-2,Y-3,6,6,O);R(X+q[0],Y-1.6,3,3,'#f8f0dc');R(X+q[0]+1.4,Y-1,1.6,2,O)})}
  else if(k==='helm'){poly([[X-11,Y+6],[X-11,Y-6],[X-6,Y-12],[X+5,Y-12],[X+11,Y-6],[X+11,Y-2],[X-3,Y-2],[X-4,Y+8]],'#9aa3ad');R(X-6,Y-10,10,2,'#dfe6ec');R(X-10,Y-3.6,21,2.4,'#c99a3c');poly([[X-8,Y-12],[X-4,Y-20],[X+6,Y-20],[X+9,Y-11],[X,Y-14]],'#b23a2e');for(i=0;i<4;i++)R(X-4+i*3,Y-19,1.3,5,'#e06a52')}
  else if(k==='krone'){poly([[X-10,Y-4],[X-13,Y-16],[X-6,Y-10],[X-1,Y-19],[X+4,Y-10],[X+12,Y-16],[X+10,Y-4]],'#e0b84a');R(X-9,Y-6.4,18,2,'#fbe49a');R(X-2,Y-10,3.6,3.6,'#c23a2c');R(X-8,Y-9,2.6,2.6,'#4a8fc0');R(X+5,Y-9,2.6,2.6,'#4a8fc0')}
  else if(k==='muetze'){poly([[X-10,Y-5],[X-9,Y-12],[X-2,Y-19],[X-12,Y-22],[X-20,Y-15],[X-19,Y-8],[X-23,Y-7],[X-22,Y-17],[X-13,Y-26],[X+3,Y-22],[X+10,Y-12],[X+10,Y-5]],K0.farbe||'#5f7f9f');R(X-10,Y-7,20,3.4,'#efe6d0');x.beginPath();x.arc(X-20,Y-5,4,0,P*2);x.fillStyle='#efe6d0';x.fill();x.strokeStyle=O;x.lineWidth=1.6;x.stroke()}
  else if(k==='band'){R(X-10,Y-7,20,4.6,O);R(X-9,Y-6,18,2.8,f);poly([[X-9,Y-6],[X-19,Y-3],[X-17,Y+2],[X-9,Y-2]],f)}
  else if(k==='zylinder'){poly([[X-15,Y-5],[X-15,Y-9],[X-9,Y-9],[X-10,Y-28],[X+9,Y-28],[X+8,Y-9],[X+15,Y-9],[X+15,Y-5]],f);R(X-8.6,Y-13,17,3.4,'#6a6478');R(X-7,Y-26,2,13,hell(f,1.8))}
  if(k==='tuch2'){poly([[X-10,Y+1],[X-11,Y-6],[X-5,Y-13],[X+4,Y-13],[X+10,Y-7],[X+10,Y-3],[X-4,Y-4]],'#c23a2c');[[-6,-9],[0,-11],[5,-8],[-1,-7]].forEach(function(q){R(X+q[0],Y+q[1],2,2,'#f3ecd8')});poly([[X-9,Y-2],[X-18,Y-5],[X-16,Y+2]],'#c23a2c');poly([[X-9,Y],[X-15,Y+8],[X-10,Y+7]],'#c23a2c')}
  if(K0.fan){var c=I.chest;R(c.x-10,c.y-8,20,6,O);for(i=0;i<5;i++)R(c.x-9+i*3.8,c.y-7,3.8,4.4,i&1?'#f3ecd8':'#b8322a');for(i=0;i<5;i++)R(c.x+3,c.y-3+i*4,5.4,4,i&1?'#f3ecd8':'#b8322a')}
  if(F.schweiss)[[-14,-9,0],[14,-12,1],[17,-3,0]].forEach(function(q,j){if((j+F.schweiss)%2)return;x.beginPath();x.moveTo(X+q[0],Y+q[1]-4);x.lineTo(X+q[0]+2.6,Y+q[1]+1);x.lineTo(X+q[0]-2.6,Y+q[1]+1);x.closePath();x.fillStyle='#9fd6f4';x.fill();x.fillRect(X+q[0]-2.6,Y+q[1]+.6,5.2,2.4)});
  if(F.kau){R(X+8,Y+5,4.4,4.6,O);R(X+7.4,Y+5.8,4,3,I.haut)}
  if(F.traene){R(X+7,Y+2,2.4,4,'#9fd6f4');R(X+7.6,Y+7+F.traene*2,2,3,'#9fd6f4')}
  if(F.zu===1){R(X+2.4,Y+.6,6,2,O)}      // ein Auge zu
  if(F.sterne)[[-3.4],[4]].forEach(function(q){var a=X+q[0],b=Y+1;R(a-2.8,b-1,6,2,'#ffe07a');R(a-.9,b-3,2,6,'#ffe07a')})},
 kette:function(){if(!K0.wurst)return;var c=I.chest,i;for(i=0;i<9;i++){var u=i/8,a=c.x-11+22*u,y=c.y-4+Math.sin(u*P)*21;x.save();x.translate(a,y);x.rotate(Math.cos(u*P)*1.15);R(-3.7,-3.2,7.4,6.4,O);R(-2.8,-2.3,5.6,4.6,'#b04c32');R(-2,-2,3,1.4,'#e59a78');x.restore()}},
 schuhe:function(an){if(!K0.schuhe&&!K0.knie)return;['l','r'].forEach(function(s){var f=an&&an[s+'f'],kn=an&&an[s+'_kn'];if(!f)return;if(K0.schuhe){var d=s==='l'?.78:1,c=hell('#d8322c',d);poly([[f.x-7,f.y+4],[f.x-7,f.y-6],[f.x-1,f.y-7],[f.x+4,f.y-3],[f.x+14,f.y-6],[f.x+17,f.y-1],[f.x+16,f.y+4]],c);R(f.x-7,f.y+3,24,2.4,'#f3d383');R(f.x-1,f.y-5,5,5,'#f6d045');R(f.x+.4,f.y-3.6,2.2,2.2,O);R(f.x+9,f.y-3.6,4,1.6,'#ffb0a0')}
   if(K0.knie&&s==='r'&&kn){R(kn.x-6,kn.y-6,13,13,O);for(var i=0;i<4;i++)R(kn.x-5,kn.y-5+i*2.8,11,2.4,i&1?'#d8cfb8':'#f3ecd8');R(kn.x-1,kn.y-2,5,4,'#c23a2c');R(kn.x+1,kn.y+2,2,4,'#a02a20')}})}}}

function person(M,e,G,nr){var g=JSON.parse(JSON.stringify(e.g)),b=g.body||{},K0=e.kleid||{},k,i,PO=e.posen.map(function(q){return Object.assign({},W0,q)}),n=PO.length;for(k in b)if(b[k])b[k].fracture=false;
 var ar=!K0.nackt&&!K0.hemd&&g.enemyGear&&g.enemyGear.armor||{},a2={};for(k in ar)if(k!=='helm')a2[k]=ar[k];g.equipment={weapon:null,secondary:null,shield:null,armor:{}};g.enemyGear={weapon:null,secondary:null,shield:null,armor:a2};if(K0.tuch)g.tuch=K0.tuch;if(g.tuch){g.appearance=Object.assign({},g.appearance,{cloth:g.tuch})}
 var ap=g.appearance||{},c=new G.OffscreenCanvas(ZW*SS*n,ZH*SS),x=c.getContext('2d',{willReadFrequently:true}),I=null,F=null,nah=0,pk=[],alt={sm:M.skillMoves,fd:M.figureDecor,lt:M.layerTap},D=dinge(x),offen=0;x.imageSmoothingEnabled=false;
 function ding(name,h,w){if(!name||!D[name])return;x.save();x.translate(h.x,h.y);x.rotate(w||0);D[name]();x.restore()}
 function faust(h,fern){x.fillStyle=O;x.fillRect(h.x-3.6,h.y-3.2,7.2,6.4);x.fillStyle=fern?ap.shade||'#7a5a3a':ap.skin||'#b89066';x.fillRect(h.x-2.6,h.y-2.2,5.2,4.4)}
 function dreh(){var h=I.head,q=F.k;x.translate(h.x+q[1],h.y+10+q[2]);x.rotate(q[0]);x.translate(-h.x,-h.y-10)}
 M.layerTap=function(t){if(offen&&t!=='head'){x.restore();offen=0}if(t==='head'&&I&&!offen){I.k.hemd();x.save();dreh();offen=1}};
 M.figureDecor=function(a,p){var m;if(p.layer==='back'){I={head:{x:p.head.x,y:p.head.y},chest:{x:p.chest.x,y:p.chest.y},haut:ap.skin||'#b89066'};I.k=kleiden(x,K0,I,F,p);I.k.hinten();if(F.h)ding(F.h,{x:p.chest.x-6,y:p.chest.y+8},F.hw||0);return}
  if(p.layer!=='front'||!I||!p.mainHand)return;if(offen){x.restore();offen=0}I.k.schuhe(p.anchors);I.k.kette();x.save();dreh();I.k.kopf();x.restore();
  if(F.e){ding(F.e,p.offHand,F.ew);faust(p.offHand,!F.v)}if(F.d){ding(F.d,p.mainHand,F.dw);faust(p.mainHand)}else if(K0.kopf||K0.wurst)faust(p.mainHand);
  m=x.getTransform();var wo=function(q){return[Math.round(((m.a*q.x+m.c*q.y+m.e)/SS-nah*ZW-AX)*10)/10,Math.round(((m.b*q.x+m.d*q.y+m.f)/SS-AY)*10)/10]};pk[nah]={m:wo(p.mainHand),o:wo(p.offHand),k:wo({x:p.head.x+F.k[1],y:p.head.y+F.k[2]}),b:wo(p.chest)}};
 M.skillMoves={active:true,motion:function(a,q,r){r.lean+=F.l;r.tilt+=F.n;return r},evade:function(){return{lift:F.t-1.5,feet:{r:{x:F.r[0]-14,y:F.r[1],toe:F.r[2]||0},l:{x:F.f[0]+13,y:F.f[1],toe:F.f[2]||0}}}},pose:function(a,q){var A={x:F.m[0],y:F.m[1]},B={x:F.o[0],y:F.o[1]};return q.hand==='l'?{main:B,off:A,angle:0}:{main:A,off:B,angle:0}}};var SM=M.skillMoves;
 try{for(i=0;i<n;i++){F=PO[i];nah=i;I=null;offen=0;M.skillMoves=F.gang!=null||F.liegt?null:SM;var ex=F.liegt?{down:true,fallSide:-1,state:'idle',kneeDuration:99,kneeTimer:0,noNav:true,eyesClosed:true}:F.gang!=null?{state:'move',moveSpeed:40,phase:F.gang*2*P}:{state:'guard',practice:true,closeCombat:true,armFront:!!F.v,eyesClosed:!!F.a,facePain:F.w==='weh'?1:0,shoutTimer:F.w==='ruf'?1:0,wut:F.w==='wut'};
   x.save();x.setTransform(1,0,0,1,0,0);x.beginPath();x.rect(i*ZW*SS,0,ZW*SS,ZH*SS);x.clip();x.setTransform(SS,0,0,SS,(i*ZW+AX)*SS,AY*SS);
   try{M.renderLudusActors(x,[Object.assign({g:g,team:0,ammo:0,energy:100,index:0,seed:nr,baseX:0,baseY:0,x:0,y:0,a:0,down:false,fallSide:-1,id:'nu-'+e.id,cool:0,phase:0,moveSpeed:0,dressings:{},bloodMarks:{},embedded:[],hit:0,stagger:0,fallTimer:0},ex)])}finally{if(offen){x.restore();offen=0}x.restore()}}}
 finally{M.skillMoves=alt.sm;M.figureDecor=alt.fd;M.layerTap=alt.lt}
 return Object.assign(eng(G,c,n,ZW*SS,ZH*SS,AX*SS,AY*SS),{id:e.id,punkte:pk})}
// Gemeinsamer Kasten um alle Haltungen
function eng(G,c,n,cw,ch,ax,ay){var d=c.getContext('2d').getImageData(0,0,c.width,ch).data,W=c.width,x0=ax-2,x1=ax+2,y0=ay-2,y1=ay+1,x,y,r;for(y=0;y<ch;y++)for(x=0;x<W;x++)if(d[(y*W+x)*4+3]>20){r=x%cw;if(r<x0)x0=r;if(r>x1)x1=r;if(y<y0)y0=y;if(y>y1)y1=y}
 x0&=~1;y0&=~1;var w=(x1-x0+2)&~1,h=(y1-y0+2)&~1,t=new G.OffscreenCanvas(w*n,h),g=t.getContext('2d');for(x=0;x<n;x++)g.drawImage(c,x*cw+x0,y0,Math.min(w,cw-x0),Math.min(h,ch-y0),x*w,0,Math.min(w,cw-x0),Math.min(h,ch-y0));c.width=c.height=1;return{bild:t.transferToImageBitmap(),cw:w,ch:h,ax:ax-x0,ay:ay-y0,k:1/SS,n:n}}
// ── Der echte Hund (hund.js) ── Maßstab wie die Menschen im Raum (0,6)
function hund(G,h){var DOG=G.DOG;if(!DOG||!DOG.draw)return null;var D=DOG.create(DOG.BREEDS.some(function(b){return b.id===h.rasse})?h.rasse:'hirtenhund',h.seed>>>0),cw=300,ch=190,ax=150,ay=160,n=h.posen.length,c=new G.OffscreenCanvas(cw*n,ch),x=c.getContext('2d',{willReadFrequently:true}),sh=DOG.shapeOf&&DOG.shapeOf(D),au=sh&&sh.tailUp,ac=sh&&sh.tailCurl;
 try{h.posen.forEach(function(p,i){if(sh){sh.tailUp=(au||0)+(p.tail||0);sh.tailCurl=(ac||0)+(p.curl||0)}var d={dog:D,P:DOG.params(D),id:'nu'+i,g:{dead:false,name:D.name},team:0,mode:p.mode||'stand',clock:p.t||1,duration:9,cyc:0,moveSpeed:0,wounds:[],gore:{},bleed:{},mouthBlood:0,energy:100,hit:0,z:0,spray:[],a:0,down:false,raceStretch:1};
   if(DOG.forgetPose)DOG.forgetPose('nu'+i);x.save();x.beginPath();x.rect(i*cw,0,cw,ch);x.clip();DOG.draw(x,d,i*cw+ax,ay,.6*SS,1,{time:p.t||1,noShadow:true,pool:false});x.restore()})}finally{if(sh){sh.tailUp=au;sh.tailCurl=ac}}
 return Object.assign(eng(G,c,n,cw,ch,ax,ay),{id:'hund',name:D.name})}
function male(M,w,G){var mr=Math.random,s=7,L=[],f='';try{Math.random=function(){s=s*16807%2147483647;return s/2147483647};L=(w.gs||[]).slice(0,6).map(function(e,i){try{return e&&e.g?person(M,e,G,i):null}catch(x){f=String(x&&x.stack||x);return null}});if(w.hund)try{L.push(hund(G,w.hund))}catch(x){f=String(x&&x.stack||x);L.push(null)}}finally{Math.random=mr}return{bilder:L,fehler:f}}
root.AT3NACHTFIGUR={male:male};if(typeof module!=='undefined'&&module.exports)module.exports={male:male};
})(typeof self!=='undefined'?self:globalThis);
