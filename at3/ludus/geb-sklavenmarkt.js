// WAS DIE DATEI TUT: Das neue Haus Slave Market (GEBAEUDE_FAHRPLAN.md, Schritt GB9): ein heruntergekommenes Theater. Gaius hält sich für einen großen Künstler, verspottet wird nur er und seine Gier.
// · raum = Hinterbühne (Bretterwand, Schminktisch mit Spiegel „Portrait of the Artist“, Kasse mit Münzrohr, Garderobentür mit Stern, Kleiderstange mit lauter gleichen Purpurmänteln, sein Thron).
//   vorn (Hauptbild, Fuß hinten wie beim alten Podest) = Bühnenboden mit Kreidekreuzen und Kritikerklappe, Schnürboden mit ausgefranstem Dach, linker Vorhang gerafft, rechter Vorhang (Ruhelage).
//   bilder: Vorderteil (Fuß vorn wie beim alten Haus): Bühnenkante, Rampenlichter, Souffleurmuschel, Treppe, Säulen, Kopfbrett „Gaius presents“, Goldmasken, Volant, Scheinwerfer, Preistafel, Theaterzettel.
// · Groß (auch in der Übersicht): nur der rechte Vorhang (geht zu, klemmt, reißt am Flicken, springt auf). Klein: Applaus-Schild, Kasse schluckt und rülpst, Scheinwerfer sucht den Händler,
//   Lichtkreis auf seinem Platz, Rose am Faden, Souffleurzettel, Goldflocke, Stern, Rampenlichter, Spiegellampen, Besetzung (echte Zahl der Kandidaten des Tages, AT3SPIEL.glad.lot).
// · Nachts: drei Rampenlichter brennen, Spiegellampen, Kasse zu („Closed: counting“), Lichtkreis heller. Texte sprache/geb-sklavenmarkt-en.json. Nichts im Spielstand. Notausschalter ?gb9=0.
(function(root){
'use strict';
var G=root.L4GEB,L4=root.L4,Z=G&&G.werk;if(!G||!Z)return;
var R=Z.R,al=Z.al,oval=Z.oval,linie=Z.linie,klein=Z.klein,kleinB=Z.kleinB,brett=Z.brett,shade=Z.shade,hs=Z.hs,O='#1f1710',TAU=Math.PI*2;
// Hauptbild: Fuß hinten (Bühne, Figuren stehen dazwischen), Vorderteil: Fuß vorn wie das alte slave-market-vorn
var M={x:144,y:1018,w:402,h:236,fy:1170,fuss:{x:144,y:1166,w:402,h:4}},V={x:120,y:1024,w:442,h:248,fy:1272,fuss:{x:144,y:1250,w:402,h:22}},VF=1272.1;
var DX0=150,DX1=540,DY0=1170,DY1=1250,PH=18,TR={x:494,w:42},OX0=160,OX1=530,HY0=1044,HY1=1078,BASIS=null,BV=null;
var VEL=['#5e0d14','#86151e','#a8222b','#c8393c','#e0605a'],GOLD=['#d9ab3c','#8e6a22','#fbe39a','#6a4e1a'],PURP=['#6d3f80','#4a2858','#8f5aa3'],DACH='#3e3f78',PAP='#e9dcb6';
var PLATZ=[200,272,345,418,488];
function gross(g,s,cx,y,f,c){g.save();g.translate(Math.round(cx-kleinB(s)*f/2),y);g.scale(f,f);klein(g,s,0,0,c,'left');g.restore()}
function planken(g,x0,y0,x1,y1,s,F){for(var y=y0;y<y1;y+=6){for(var x=x0;x<x1;){var bl=Math.min(36+(hs(s+y+x)*56|0),x1-x),c=F[(hs(s+y*.7+x)*F.length)|0];R(g,x,y,bl,Math.min(5,y1-y),c);R(g,x,y,bl,1,shade(c,1.18));R(g,x+bl-1,y,1,5,shade(c,.62));if(hs(s*2+x+y)>.86)R(g,x+3+(hs(x)*20|0)%Math.max(1,bl-6),y+2,2,2,'#2a1d12');x+=bl}R(g,x0,y+5,x1-x0,1,'#2e1f12')}}
function stern(g,cx,cy,r,c,d){for(var y=-r;y<=r;y++)for(var x=-r;x<=r;x++){var a=Math.atan2(y,x)+d,q=Math.sqrt(x*x+y*y),k=r*(.5+.5*Math.pow(Math.abs(Math.cos(a*2.5)),3));if(q<=k+.3)R(g,cx+x,cy+y,1,1,q>k-1?O:y<0?c[2]:c[0])}}
function zettelPlatte(g,x,y,w,h,f){R(g,x-1,y-1,w+2,h+2,O);R(g,x,y,w,h,f||PAP);R(g,x,y,w,1,'#fff6da');R(g,x+w-2,y+h-2,2,2,'#b9a878')}

// ══════ Vorhang: Samt mit Falten, Goldfransen, Mottenlöcher, Flicken; riss = am Flicken aufgerissen, Ecke hängt ══════
function vorhang(g,xl,xr,o){o=o||{};var y0=1086,y1=1170,W=xr-xl,n=Math.max(3,Math.round(W/12)),px=xl+24,py=1122,x,y;
 for(x=xl;x<xr;x++){var u=(x-xl)/W,f=Math.sin(u*n*TAU+.6),c=VEL[f>.7?4:f>.25?3:f>-.3?2:f>-.75?1:0],yb=y1-3-Math.round(1.6*(1+Math.sin(u*n*TAU+.6))),top=y0;
  if(o.riss&&x<xl+12)top=y0+Math.round((12-(x-xl))*1.6);      // gerissene Ringe: die Ecke hängt
  R(g,x,top,1,yb-top,c);if(hs(x*1.3)>.8)R(g,x,top+4,1,yb-top-10,shade(c,1.08));
  R(g,x,yb,1,3,(x&1)?GOLD[0]:GOLD[1]);if(!(x%3))R(g,x,yb+3,1,1,GOLD[3])}
 for(y=y0;y<y1-3;y++){var t2=o.riss&&y<y0+19?Math.round((19-(y-y0))/1.6):0;R(g,xl+t2-1,y,2,1,O);R(g,xl+t2+1,y,1,1,VEL[4])}
 [[.3,30],[.55,52],[.8,20],[.62,70]].forEach(function(p){var mx=xl+Math.round(p[0]*W),my=y0+p[1];if(mx<xr-2){R(g,mx,my,2,1,'#2a0a0c');R(g,mx+1,my+1,1,1,'#2a0a0c')}});
 if(!o.riss){R(g,px-1,py-1,12,12,O);R(g,px,py,10,10,'#b4473c');R(g,px,py,10,1,'#d0685a');for(var i=0;i<10;i+=2){R(g,px+i,py-1,1,1,'#efe0c0');R(g,px+i,py+10,1,1,'#efe0c0');R(g,px-1,py+i,1,1,'#efe0c0');R(g,px+10,py+i,1,1,'#efe0c0')}}
 else{for(y=-7;y<=8;y++){var b=Math.round(5.5*Math.sqrt(Math.max(0,1-y*y/72))+(hs(y*3.1)*2|0));R(g,px+5-b-1,py+5+y,2*b+2,1,'#3a0e10');R(g,px+5-b,py+5+y,2*b,1,'#140a08')}
  for(i=0;i<7;i++)R(g,px+(hs(i*7)*12|0),py-3+(hs(i*3)*20|0),1,2,'#d0685a');R(g,px+3,py+14,4,4,'#b4473c')}}
// Linker Vorhang, mit einer rostigen Kette gerafft
function vorhangLinks(g){var y,x;for(y=1086;y<1170;y++){var w=y<1136?44-Math.round((y-1086)*.56):16+Math.round((y-1136)*.4),yb=1167;if(y>=yb){for(x=0;x<w;x++)R(g,OX0+x,y,1,1,(x&1)?GOLD[0]:GOLD[1])}else for(x=0;x<w;){var f=Math.sin(x/w*4*TAU+(y<1136?0:1.2)),c=VEL[f>.6?4:f>.1?3:f>-.5?2:1],e=x+1;while(e<w){var f2=Math.sin(e/w*4*TAU+(y<1136?0:1.2));if(VEL[f2>.6?4:f2>.1?3:f2>-.5?2:1]!==c)break;e++}R(g,OX0+x,y,e-x,1,c);x=e}R(g,OX0+w,y,1,1,O)}
 for(x=0;x<8;x++){R(g,OX0+14+x*2,1134+(x&1),2,2,O);R(g,OX0+14+x*2,1134+(x&1),1,1,'#8a5a3a')}R(g,OX0+30,1133,3,4,'#6a6b71')}

// ══════ Raum: Hinterbühne ══════
var RAUM=[
 function(g){      // Rückwand: dunkle Bretter, ein Stück gemalter Kulisse (ein Palast, von hinten), Seile vom Schnürboden
  for(var x=OX0;x<OX1;x+=7){var c=shade('#3a2818',.8+.35*hs(x));R(g,x,1080,7,90,c);R(g,x,1080,1,90,shade(c,1.3));R(g,x+6,1080,1,90,'#1a110a');if(hs(x*2)>.7)R(g,x+2,1100+(hs(x)*50|0),3,2,'#140c07')}
  R(g,OX0,1080,OX1-OX0,4,'#140c07');R(g,OX0,1166,OX1-OX0,4,'#241710');
  [[300,1080,1170],[374,1080,1120],[446,1080,1104]].forEach(function(s){R(g,s[0],s[1],1,s[2]-s[1],'#a08660');R(g,s[0]+1,s[1],1,s[2]-s[1],'#5d4a2a')});
  R(g,372,1118,5,6,'#7a6a4a');R(g,373,1119,3,4,'#9a8a62')},
 function(g,H){    // Schminktisch mit Purpurdecke, Töpfchen, Spiegel mit Goldrahmen und Lämpchen; Messingschild „Portrait of the Artist“
  R(g,204,1144,98,4,O);R(g,205,1145,96,2,'#7a4c2e');R(g,206,1148,3,22,'#4a2e1c');R(g,295,1148,3,22,'#4a2e1c');for(var x=209;x<295;x++){var d=3+Math.round(2*Math.sin(x*.4));R(g,x,1147,1,d,x%5?PURP[0]:PURP[1])}
  [[226,'#d23a3a'],[236,'#f0e6d0'],[246,GOLD[0]]].forEach(function(p){R(g,p[0]-1,1139,6,6,O);R(g,p[0],1140,4,4,p[1]);R(g,p[0],1140,4,1,shade(p[1],1.25))});
  R(g,208,1098,42,36,O);R(g,209,1099,40,34,GOLD[0]);R(g,209,1099,40,1,GOLD[2]);R(g,248,1099,1,34,GOLD[1]);R(g,212,1102,34,28,'#7f99a3');
  for(var i=0;i<28;i++)R(g,212+i,1102+i,i<26?3:1,1,'#b8ccd2');R(g,213,1103,33,1,'#a7bec6');
  // Lippenstift: Herz und Kussmünder auf dem Glas
  [[0,1],[1,0],[2,0],[3,1],[4,0],[5,0],[6,1],[0,2],[6,2],[1,3],[5,3],[2,4],[4,4],[3,5]].forEach(function(p){R(g,231+p[0],1108+p[1],1,1,'#c8242c')});
  [[218,1120],[238,1124]].forEach(function(p){R(g,p[0],p[1],4,1,'#c8242c');R(g,p[0]+1,p[1]+1,2,1,'#c8242c')});
  [[209,1104],[209,1118],[247,1104],[247,1118],[221,1098],[236,1098]].forEach(function(p,k){oval(g,p[0]+1,p[1]+1,2,2,O);oval(g,p[0]+1,p[1]+1,1,1,k===3?'#4a4a44':'#f4ecd0')});
  var s1=H.t('spiegel1'),s2=H.t('spiegel2'),w=Math.max(kleinB(s1),kleinB(s2))+5;R(g,229-w/2,1131,w+2,14,O);R(g,230-w/2,1132,w,12,GOLD[0]);R(g,230-w/2,1132,w,1,GOLD[2]);klein(g,s1,230,1133,'#3a2408');klein(g,s2,230,1139,'#3a2408')},
 function(g,H){    // Münzrohr aus dem Zuschauerraum, Schild „Box Office“ über der Kasse
  R(g,287,1080,6,30,O);R(g,288,1080,4,30,'#6a6b71');R(g,288,1080,1,30,'#a8aab0');R(g,285,1108,10,4,O);R(g,286,1109,8,2,'#55565c');
  var s=H.t('kasse'),w=kleinB(s)+6;brett(g,262,1116,w,9,'#2f2a4a',91);klein(g,s,262+w/2,1118,GOLD[0])},
 function(g,H){    // Garderobentür mit Stern und Zettel „Knock once. Pay twice.“
  R(g,315,1101,50,69,O);for(var x=316;x<364;x+=6){var c=shade(PURP[0],.85+.3*hs(x));R(g,x,1102,6,68,c);R(g,x,1102,1,68,shade(c,1.3));R(g,x+5,1102,1,68,PURP[1])}
  for(var y=1102;y<1110;y++)R(g,316,y,48,1,shade(PURP[0],.7));R(g,357,1140,4,4,O);R(g,358,1141,2,2,GOLD[2]);
  klein(g,H.t('tuer'),340,1121,GOLD[2]);var s1=H.t('ersatz1'),s2=H.t('ersatz2'),w=Math.max(kleinB(s1),kleinB(s2))+4;zettelPlatte(g,340-w/2,1128,w,13);klein(g,s1,340,1130,'#3a2818');klein(g,s2,340,1136,'#9a2a1c');R(g,339,1127,2,2,'#8a2a1e')},
 function(g,H){    // Kleiderstange: lauter gleiche Purpurmäntel; Schild „Wardrobe: all his“
  R(g,374,1104,64,3,O);R(g,375,1105,62,1,'#a8aab0');R(g,376,1107,2,63,O);R(g,434,1107,2,63,O);
  for(var k=0;k<5;k++){var x=380+k*11;R(g,x+4,1106,2,3,'#a8aab0');for(var y=0;y<40;y++){var b=4+Math.round(y*.12);R(g,x+5-b,1109+y,2*b+1,1,O);if(y<39)R(g,x+6-b,1109+y,2*b-1,1,y<3?PURP[2]:(y+k)%9<2?PURP[1]:PURP[0])}R(g,x+5,1110,1,24,PURP[1]);R(g,x+2,1110,7,2,GOLD[0])}
  var s1=H.t('garderobe1'),s2=H.t('garderobe2'),w=Math.max(kleinB(s1),kleinB(s2))+4;zettelPlatte(g,406-w/2,1152,w,13);klein(g,s1,406,1154,'#3a2818');klein(g,s2,406,1160,'#9a2a1c')},
 function(g,H){    // Sein Thron (hinter dem rechten Vorhang): vergoldeter Stuhl, Kissen, Plakette „Reserved: Gaius“
  R(g,452,1100,38,70,O);R(g,453,1101,36,42,GOLD[1]);R(g,456,1104,30,36,'#7a1d22');for(var y=1106;y<1138;y+=6)R(g,458,y,26,1,'#5e1418');R(g,453,1101,36,2,GOLD[2]);
  oval(g,471,1098,8,4,O);oval(g,471,1098,7,3,GOLD[0]);R(g,469,1094,4,3,GOLD[2]);R(g,450,1140,42,8,O);R(g,451,1141,40,6,PURP[0]);R(g,451,1141,40,1,PURP[2]);
  R(g,454,1148,4,22,GOLD[1]);R(g,484,1148,4,22,GOLD[1]);R(g,454,1148,1,22,GOLD[2]);
  var s1=H.t('thron1'),s2=H.t('thron2'),w=Math.max(kleinB(s1),kleinB(s2))+4;R(g,471-w/2-1,1150,w+2,14,O);R(g,471-w/2,1151,w,12,GOLD[0]);klein(g,s1,471,1152,'#3a2408');klein(g,s2,471,1158,'#3a2408')}];

// ══════ Hauptbild vorn: Boden, Schnürboden, linker Vorhang, dann Ruhelagen ══════
// Dach des Schnürbodens: flacher Giebel, Schindeln in Reihen, oben ausgefranst (Regel 23), ein paar fehlen
function firstY(x){return 1016+Math.round(Math.abs(x-345)/187*13)}
function dachReihe(r){return function(g){var y0=1014+r*6;for(var x=156+(r&1)*4;x<534;x+=8){var s=r*53+x,k=hs(s),f=firstY(x+4),y=Math.max(y0,f+(y0<f+6?Math.round(hs(s*3)*3):0)),h=y0+7-y;if(h<2||y0+6<f)continue;
  var c=shade(DACH,(.72+.38*k)*(1.1-.22*(x-156)/378)*(x<345?1.06:.94));if(k<.05&&r>1){R(g,x,y,8,h,'#120e1c');continue}R(g,x,y,8,h,O);R(g,x+1,y,6,h-1,c);R(g,x+1,y,6,1,shade(c,1.35));if(hs(s*1.9)>.8)R(g,x+2,y+2,3,1,shade(c,.7))}}}
var VORN=[
 function(g){planken(g,DX0,DY0,DX1,DY1,7,['#6e4e32','#7a5a3a','#664628','#82603c']);R(g,DX0,DY0,DX1-DX0,2,'#2e1f12');
  // Kreidekreuze auf den fünf Plätzen, Kritikerklappe
  PLATZ.forEach(function(x,i){al(g,.8,function(){linie(g,x-5,1192,x+5,1200,'#e8e0cc',1);linie(g,x+5,1192,x-5,1200,'#e8e0cc',1)})});
  R(g,222,1226,30,19,O);R(g,223,1227,28,17,'#5a3e24');for(var i=0;i<4;i++)R(g,223,1229+i*4,28,1,'#47301c');R(g,224,1228,3,3,'#6a6b71');R(g,247,1228,3,3,'#6a6b71');oval(g,237,1240,3,2,O);oval(g,237,1240,2,1,'#8a8c92')},
 function(g,H){klein(g,H.t('klappe'),237,1233,'#d8ccb0');
  // Faule Tomaten und ein Kohlkopf: das Publikum war da, einmal
  [[168,1238],[382,1192],[452,1240],[521,1200],[300,1186]].forEach(function(p,i){for(var k=0;k<9;k++){var a=k/9*TAU+i,r=3+(hs(i*7+k)*3|0);R(g,p[0]+Math.round(Math.cos(a)*r),p[1]+Math.round(Math.sin(a)*r*.6),2,1,'#8e1a14')}oval(g,p[0],p[1],3,2,'#b8281c');R(g,p[0]-1,p[1]-1,2,1,'#e0503a');if(i===1){R(g,p[0]+4,p[1]-3,2,2,'#3a6a2a')}});
  oval(g,196,1182,5,4,O);oval(g,196,1182,4,3,'#7aa04a');R(g,193,1180,3,1,'#a8c870');R(g,196,1179,1,6,'#5a8038')},
 function(g){      // Schnürboden: Seitenwände hinter dem Kopfbrett, darüber das ausgefranste Dach mit abblätternden Goldsternen und einem Lorbeerkranz
  R(g,156,1032,378,16,O);for(var x=157;x<533;x+=5)R(g,x,1033,5,15,shade('#4a3424',.8+.3*hs(x)));},
 dachReihe(0),dachReihe(1),dachReihe(2),dachReihe(3),dachReihe(4),dachReihe(5),function(g){for(var x=160;x<530;x+=3){var y=firstY(x);R(g,x,y-1,3,2,O);R(g,x,y,2,1,x%9?'#6a6ca8':'#8a8cc8')}},
 function(g){[[190,1030],[262,1036],[420,1028],[490,1036]].forEach(function(p,i){stern(g,p[0],p[1],3,i===2?['#8a8a7a','#5a5a50','#aaa89a']:GOLD,.3*i)});
  for(var a=0;a<20;a++){var w=a/19*Math.PI,x=345+Math.round(Math.cos(w)*15),y=1036-Math.round(Math.sin(w)*10);if(a===7)continue;R(g,x-2,y-1,4,3,O);R(g,x-1,y,2,1,a%3?GOLD[0]:GOLD[3])}R(g,343,1024,4,4,GOLD[2])},
 vorhangLinks,
 function basis(g){var c=L4._leinwand(M.w,M.h);c.getContext('2d').drawImage(g.canvas,0,0);BASIS=c},
 function(g){vorhang(g,440,OX1,{})},function(g){kasseMalen(g,0)},function(g){stern(g,340,1112,7,GOLD,0)}];

// ══════ Vorderteil: Kante, Rampe, Muschel, Treppe, Säulen, Kopfbrett, Masken, Volant, Scheinwerfer, Preistafel, Theaterzettel ══════
function maske(g,cx,cy,lacht){var r=13,y,x;for(y=-r;y<=r;y++){var b=Math.round(11*Math.sqrt(Math.max(0,1-y*y/(r*r))));R(g,cx-b-1,cy+y,2*b+3,1,O);for(x=-b;x<=b;x++)R(g,cx+x,cy+y,1,1,hs(x*7.3+y*3.1+cx)>.84?'#8a7e6a':x<-b+3||y<-r+3?GOLD[2]:x>b-3?GOLD[1]:GOLD[0])}
 [-5,5].forEach(function(d){var k=lacht?0:1;R(g,cx+d-3,cy-4-k,6,2+k,O);R(g,cx+d-2,cy-3,4,2,'#1a110a')});
 if(lacht){for(x=-7;x<=7;x++)R(g,cx+x,cy+2+Math.round(Math.sqrt(49-x*x)*.55),1,3,'#1a110a')}else{for(x=-6;x<=6;x++)R(g,cx+x,cy+8-Math.round(Math.sqrt(36-x*x)*.5),1,2,'#1a110a');R(g,cx+5,cy-1,2,5,'#9fd0e0');R(g,cx+5,cy+4,2,2,GOLD[0])}}
function lampeMalen(g,k){var cx=184,cy=1088,a=[-2.3,-2.0,-1.7,-1.4,-1.15][k]+Math.PI/2;R(g,cx-1,1078,3,6,O);R(g,cx,1078,1,6,'#6a6b71');R(g,cx-4,1083,9,3,O);
 var dx=Math.cos(a),dy=Math.sin(a);for(var i=-4;i<=6;i++)for(var j=-4;j<=4;j++){var x=Math.round(cx+dx*i-dy*j),y=Math.round(cy+dy*i+dx*j);R(g,x,y,1,1,Math.abs(j)>=4||i===-4?O:i>4?'#fff4c0':j<-1?'#a8aab0':'#6a6b71')}}
var VSTUECKE=[
 function(g){var x,y,s;for(y=DY1;y<DY1+PH;y+=6){for(x=DX0;x<DX1;){var bl=Math.min(50+(hs(y+x)*70|0),DX1-x),c=['#6a4a2c','#5e4026','#74522f'][(hs(y*.7+x)*3)|0];R(g,x,y,bl,5,c);R(g,x,y,bl,1,shade(c,1.18));x+=bl}R(g,DX0,y+5,DX1-DX0,1,'#2e1f12')}
  R(g,DX0,DY1,DX1-DX0,2,GOLD[1]);for(x=DX0;x<DX1;x+=4)if(hs(x*1.7)>.35)R(g,x,DY1,2,1,GOLD[0]);
  for(s=0;s<3;s++){var sy=DY1+s*6+2,sx=TR.x+s*2;R(g,sx,sy,TR.w,6,'#8e6e46');R(g,sx,sy,TR.w,2,'#b08a5a');R(g,sx,sy+5,TR.w,1,'#4a3420');R(g,sx+10,sy,22,4,'#8e2026');R(g,sx+10,sy,22,1,'#b8404a');if(s===1)R(g,sx+28,sy+1,4,3,'#8e6e46')}},
 function(g,H){var s1=H.t('kritik'),s2=H.t('erstattung');[[s1,205,93],[s2,412,71]].forEach(function(p,i){var w=kleinB(p[0])+6;brett(g,p[1]-w/2,1254,w,9,i?'#5a3a1e':'#3e2a3e',p[2]);klein(g,p[0],p[1],1256,i?'#f3e2b8':'#e8d8f0')})},
 function(g){      // Rampenlichter: Blechnäpfe mit Kerzenstummeln, die meisten aus
  [176,214,252,380,418,456].forEach(function(x,i){R(g,x-4,1244,9,6,O);R(g,x-3,1245,7,4,'#7a7c82');R(g,x-3,1245,7,1,'#b0b2b8');R(g,x-1,1240+(i%3),3,5-(i%3),'#efe6cc');R(g,x,1239+(i%3),1,1,O)})},
 function(g){      // Souffleurmuschel, das Gold blättert
  for(var y=0;y<20;y++){var b=Math.round(18*Math.sqrt(Math.max(0,1-Math.pow((20-y)/20,2))));R(g,308-b-1,1231+y,2*b+2,1,O);for(var x=-b;x<b;x++)R(g,308+x,1231+y,1,1,y<2?O:(x+18)%6===0?GOLD[1]:hs(x*3.3+y*1.7)>.86?'#7a6a52':y<5?GOLD[2]:GOLD[0])}
  R(g,298,1240,20,10,'#140c07');R(g,298,1240,20,1,O)},
 function(g){      // Säulen: rotes Tuch um Holz, Goldbänder, abgeplatzt
  [[144,0],[530,1]].forEach(function(p){var x0=p[0];R(g,x0-1,1046,18,224,O);for(var y=1046;y<1268;y+=2){var c=((y-1046)%40)<4?GOLD[0]:VEL[2];R(g,x0,y,16,2,c);R(g,x0,y,2,2,shade(c,1.25));R(g,x0+13,y,3,2,shade(c,.6));R(g,x0+3+((y*7)%9),y,1,2,shade(c,1.12))}
   for(var k=0;k<14;k++)R(g,x0+3+(hs(k*5.1+p[1]*9)*9|0),1050+(hs(k*2.3+p[1])*210|0),2+(k&1),2,'#6e5032');
   R(g,x0-3,1258,22,10,O);R(g,x0-2,1259,20,8,'#8a6a42');R(g,x0-2,1259,20,1,'#b08a5a')})},
 function(g){      // Volant: roter Samt mit Bögen und Goldquasten, an zwei Stellen ausgefranst
  for(var x=OX0;x<OX1;x++){var u=(x-OX0)%46,d=10+Math.round(5*Math.sin(u/46*Math.PI)),c=VEL[(x>>2)%3?2:3];if(x>286&&x<294)d-=3;R(g,x,HY1,1,d,c);R(g,x,HY1+d,1,2,(x&1)?GOLD[0]:GOLD[1]);if(u===0){R(g,x-1,HY1+d,3,6,O);R(g,x,HY1+d,1,5,GOLD[2])}}},
 function(g,H){    // Kopfbrett „Gaius presents“, Goldrahmen, darunter Untertitel mit Eigenlob; Applaus-Schild liegt flach obendrauf
  R(g,133,HY0-1,424,HY1-HY0+2,O);brett(g,134,HY0,422,HY1-HY0,PURP[1],37,{ohneNagel:true});R(g,136,HY0+2,418,2,GOLD[0]);R(g,136,HY1-4,418,2,GOLD[1]);
  gross(g,H.t('titel'),345,HY0+6,3,'#2a1630');gross(g,H.t('titel'),345,HY0+5,3,GOLD[0]);klein(g,H.t('untertitel'),345,HY1-11,GOLD[2]);
  R(g,318,HY0-4,54,4,O);R(g,319,HY0-3,52,2,'#4a3a2a');R(g,320,HY0-3,50,1,'#e8c860')},
 function(g,H){maske(g,140,1050,true);maske(g,548,1050,false);[[H.t('profit'),140],[H.t('reue'),548]].forEach(function(p){var w=kleinB(p[0])+4;R(g,p[1]-w/2-1,1064,w+2,9,O);R(g,p[1]-w/2,1065,w,7,GOLD[0]);klein(g,p[0],p[1],1066,'#3a2408')})},
 function(g,H){    // Preistafel an Ketten: keine Zahlen, nur Steigerung
  [470,520].forEach(function(x){for(var y=HY1;y<1098;y+=3)R(g,x,y,2,2,'#6a6b71')});var L=['preis1','preis2','preis3'].map(function(k){return H.t(k)}),w=Math.max.apply(null,L.map(kleinB))+6;
  brett(g,496-w/2,1097,w,22,'#2e2a26',57);L.forEach(function(s,i){klein(g,s,496,1100+i*6,i===2?'#f0a090':'#e8e0cc')})},
 function(g,H){    // Theaterzettel an der linken Säule: „Tonight: the same as yesterday.“
  zettelPlatte(g,120,1110,42,50);['heute1','heute2','heute3','heute4'].forEach(function(k,i){klein(g,H.t(k),141,1113+i*7,i===0?'#9a2a1c':'#3a2818')});R(g,122,1144,38,1,'#9a8a62');R(g,140,1109,2,2,'#8a2a1e')},
 function basisV(g){var c=L4._leinwand(V.w,V.h);c.getContext('2d').drawImage(g.canvas,0,0);BV=c},
 function(g){lampeMalen(g,0)}];

// ══════ Bewegtes ══════
var KASSE={x:260,y:1130,w:36,h:16};
function kasseMalen(g,k,H){var x=KASSE.x,y=KASSE.y,w=KASSE.w,auf=k===1||k===2||k===3,bauch=k===4?1:0;
 R(g,x-1-bauch,y-1,w+2+2*bauch,KASSE.h+2,O);R(g,x-bauch,y,w+2*bauch,KASSE.h,'#6e4a2c');R(g,x-bauch,y,w+2*bauch,1,'#9a6a40');R(g,x+4,y,3,KASSE.h,'#55565c');R(g,x+w-7,y,3,KASSE.h,'#55565c');
 R(g,x+11,y+5,14,6,'#2a1d12');R(g,x+12,y+6,12,4,'#3a2a1a');[[14,7],[20,7]].forEach(function(p){R(g,x+p[0],y+p[1],2,2,GOLD[0])});      // Schlitz mit Goldzähnen
 if(auf){var h=k===1?7:9;R(g,x-1,y-h-1,w+2,h+1,O);R(g,x,y-h,w,h-1,'#7e5634');R(g,x+2,y-3,w-4,3,'#140a06');for(var i=0;i<6;i++)R(g,x+4+i*5,y-2,2,2,GOLD[0])}
 else{R(g,x-1,y-4,w+2,4,O);R(g,x,y-3,w,3,'#7e5634');R(g,x,y-3,w,1,'#a4744a')}
 if(k===2)oval(g,290,1116,2,2,GOLD[2]);if(k===3)oval(g,x+w/2,y-6,2,2,GOLD[0]);
 if(k===5){[[300,1112,6],[306,1106,5],[296,1104,4]].forEach(function(p){oval(g,p[0],p[1],p[2],p[2]-1,'#d8d2c4');oval(g,p[0]-1,p[1]-1,p[2]-2,p[2]-2,'#f0ece2')});if(H)klein(g,H.t('rueps'),301,1102,'#6a4a2c')}
 if(k===6&&H){var s1=H.t('zu1'),s2=H.t('zu2'),w2=Math.max(kleinB(s1),kleinB(s2))+4;zettelPlatte(g,x+w/2-w2/2,y+2,w2,13);klein(g,s1,x+w/2,y+4,'#3a2818');klein(g,s2,x+w/2,y+10,'#9a2a1c')}}
var VPOS=[440,410,385,365,363,365,400,470,500];
function vorhangBild(t){var u=t%26;return u<7?0:u<7.5?1:u<8?2:u<8.4?3:u<10.4?(Math.floor(u*6)&1?4:3):u<12.5?5:u<13.2?6:u<13.7?7:u<16.5?8:u<17.2?7:0}
function applausMalen(g,k,H){var x=318,b=54;if(k===1||k===4){var h=k===4?11:8;for(var i=0;i<b;i++){var o=k===4?Math.round(i*.12):0;R(g,x+i,HY0-h-1+o,1,h+1,O);R(g,x+i,HY0-h+o,1,h-1,i%6?'#4a1418':'#e8c860')}return}
 if(k<2)return;R(g,x-1,HY0-18,b+2,18,O);R(g,x,HY0-17,b,16,k===3?'#4a1418':'#7a1d22');for(i=0;i<b;i+=4){R(g,x+i+1,HY0-17,1,1,'#f8e890');R(g,x+i+1,HY0-2,1,1,'#f8e890')}
 klein(g,H.t('applaus'),x+b/2+1,HY0-13,'#2a0a0c');klein(g,H.t('applaus'),x+b/2,HY0-14,'#ffe9a0');if(k===3)klein(g,H.t('applaus2'),x+b/2,HY0-7,'#e8e0cc')}
function applausBild(t){var u=t%17;return u<9?0:u<9.12?1:u<11?2:u<13.5?3:u<14.5?4:u<14.6?1:0}
function roseMalen(g,k,H){var y=[1116,1136,1154,1168,1180,1177][k];R(g,240,1088,1,y-1088,'#d8d2c4');R(g,240,y,1,10,'#3a6a2a');R(g,241,y+4,3,2,'#3a6a2a');oval(g,240,y-1,3,3,O);oval(g,240,y-1,2,2,'#8e1a24');R(g,239,y-2,2,1,'#c8343a');R(g,242,y+1,1,1,'#5e0d14');
 var s=H.t('rose'),w=kleinB(s)+4;zettelPlatte(g,236-w,y+2,w,7);klein(g,s,236-w/2,y+3,'#3a2818');R(g,236,y+5,4,1,'#d8d2c4')}
function roseBild(t){var u=t%21;return u<12?-1:u<14.5?Math.min(4,Math.floor((u-12)/.5)):u<17?(Math.floor(u*1.6)&1?5:4):u<18.5?Math.max(0,4-Math.floor((u-17)/.3)):-1}
function rolleMalen(g,k,H){var s=H.t('souffleur'),w=kleinB(s)+6,h=[4,9,11][k];R(g,308-w/2-1,1232-h,w+2,h,O);R(g,308-w/2,1233-h,w,h-1,PAP);R(g,308-w/2,1233-h,w,1,'#fff6da');if(k===2)klein(g,s,308,1224,'#9a2a1c');R(g,308-w/2-2,1229,3,3,'#c8b48a');R(g,308+w/2-1,1229,3,3,'#c8b48a')}
function rolleBild(t){var u=t%13;return u<8?-1:u<8.2?0:u<8.4?1:u<10.8?2:u<11?1:u<11.2?0:-1}
function sternBild(t){var u=t%19;return u<15?0:Math.floor((u-15)*6)%4}
function lampeBild(t){var u=t%11;return u<6?(Math.floor(u*1.3)%5===4?1:0):u<6.5?1:u<7.1?2:u<7.5?3:u<7.8?4:u<8.1?2:u<8.4?1:0}
var ANZ=null,GEFRAGT=-99;
function zahlHolen(){var t=Date.now();if(t-GEFRAGT<3000&&t>=GEFRAGT)return;GEFRAGT=t;var S=root.AT3SPIEL,z=S&&S.glad,l=z&&z.lot;ANZ=Array.isArray(l)?l.slice(0,5).filter(Boolean).length:null}
function besetzung(H){return ANZ==null?H.t('cast'):ANZ===0?H.t('cast')+' '+H.t('nurer'):H.t('cast')+' '+ANZ}

function leben(H){var B=BASIS,BVV=BV,jobs=[];
 // Streifen: basis 'haupt' = Hauptbild ohne Ruhelagen darunter, 'vorn' = Hauptbild und Vorderteil ohne Ruhelage, sonst durchsichtig
 function streifen(q,n,male,basis){var c=H.blatt(q[2]*n,q[3]);for(var k=0;k<n;k++)(function(k){H.bau(function(){var g=c.getContext('2d');g.save();g.beginPath();g.rect(k*q[2],0,q[2],q[3]);g.clip();g.translate(k*q[2]-q[0],-q[1]);
   if(basis){g.drawImage(B,M.x,M.y);if(basis==='vorn')g.drawImage(BVV,V.x,V.y)}male(g,k,H);g.restore()})})(k);return c}
 function teil(id,q,n,fps,rang,male,folge,o){o=o||{};var c=streifen(q,n,male,o.basis);jobs.push(function(){H.teil({id:id,gross:!!o.gross,rang:rang,fps:fps,fy:o.fy,rect:{x:q[0],y:q[1],w:q[2],h:q[3]},male:function(g,t){var k=folge(t);if(k>=0)g.drawImage(c,k*q[2],0,q[2],q[3],q[0],q[1],q[2],q[3])}})})}
 teil('vorhang',[358,1084,174,88],9,6,0,function(g,k){vorhang(g,VPOS[k],OX1,{riss:k>=5&&k<=8});if(k===4)R(g,VPOS[k]+2,1090,1,70,VEL[1]);if(k===5)for(var i=0;i<12;i++)R(g,366+(hs(i*5)*30|0),1088+(hs(i*9)*14|0),1,1,'#c8b48a')},vorhangBild,{gross:true,basis:'haupt'});
 teil('kasse',[256,1102,58,46],7,10,1,function(g,k){kasseMalen(g,k,H)},function(t){if(H.nacht())return 6;var u=t%9;return u<5?0:u<5.3?1:u<5.6?2:u<5.9?3:u<6.3?4:u<6.6?0:u<7.6?5:0},{basis:'haupt'});
 teil('applaus',[316,1024,58,22],5,10,0,applausMalen,applausBild,{fy:VF});
 teil('lampe',[170,1076,30,26],5,8,1,function(g,k){lampeMalen(g,k)},lampeBild,{fy:VF,basis:'vorn'});
 teil('rose',[188,1086,58,108],6,8,4,roseMalen,roseBild);
 teil('souffleur',[284,1218,48,16],3,10,3,rolleMalen,rolleBild,{fy:VF});
 teil('stern',[332,1104,17,17],4,8,6,function(g,k){stern(g,340,1112,7,GOLD,k*.31)},sternBild,{basis:'haupt'});
 // Lichtkreis: sucht den Händler auf seinem Platz (echte Figur sf6-haendler), ohne ihn wandert er suchend
 var sp=H.blatt(40,16);H.bau(function(){var g=sp.getContext('2d');for(var i=4;i>0;i--)al(g,.16,function(){oval(g,20,8,4+i*4,1+i*1.7,'#fff0a0')})});var ziel=null,zt=-9;
 jobs.push(function(){H.teil({id:'spot',rang:2,fps:10,fy:1241,rect:{x:92,y:1240,w:56,h:36},male:function(g,t){if(t-zt>1||t<zt){zt=t;ziel=null;var F=L4.figuren();for(var i=0;i<F.length;i++)if(F[i].id==='sf6-haendler'){var f=F[i];if(Math.abs(f.x-118)<26&&Math.abs(f.fy-1262)<12)ziel={x:f.x,y:f.fy};break}}
   var u=t%11,a=g.globalAlpha,x,y;if(ziel){x=ziel.x+Math.round(Math.sin(t*3)*1.2);y=ziel.y-1}else{x=120+Math.round(Math.sin(t*.9)*7);y=1258+Math.round(Math.sin(t*1.7)*4)}
   x=Math.max(112,Math.min(128,x));y=Math.max(1248,Math.min(1268,y));g.globalAlpha=a*(u>7.1&&u<7.9?.25:H.nacht()?1:.55);g.drawImage(sp,Math.round(x-20),Math.round(y-8));g.globalAlpha=a}})});
 // Goldflocke fällt von der Klagemaske an der Säule hinab
 jobs.push(function(){H.teil({id:'flocke',rang:7,fps:12,fy:VF,rect:{x:536,y:1060,w:22,h:210},male:function(g,t){var u=t%15;if(u<10)return;var v=Math.min(1,(u-10)/3.4),y=1062+Math.round(v*v*204),x=548+Math.round(Math.sin(u*4)*(v<1?5:0));g.fillStyle=Math.floor(u*8)&1?GOLD[2]:GOLD[0];g.fillRect(x,y,2,1)}})});
 // Rampenlichter: nachts brennen drei, am Tag qualmt einer
 var CUP=[176,214,252,380,418,456];
 jobs.push(function(){H.teil({id:'rampe',rang:3,fps:10,fy:VF,rect:{x:168,y:1220,w:300,h:26},male:function(g,t){var n=H.nacht();(n?[1,3,5]:[2]).forEach(function(c,i){var x=CUP[c],b=1240+c%3;
    if(n){var k=Math.floor(t*(7+i)+i*3)%4,h=[5,6,4,7][k],a=g.globalAlpha;g.globalAlpha=a*.22;oval(g,x,b-3,9,5,'#ffb850');g.globalAlpha=a;g.fillStyle='#c8541a';g.fillRect(x-1,b-h,3,h);g.fillStyle='#f09a2c';g.fillRect(x-1+(k&1),b-h-1,2,h);g.fillStyle='#fff0b0';g.fillRect(x,b-h+2,1,h-3)}
    else for(var j=0;j<6;j++){var v=(t*.6+j/6)%1;g.fillStyle=j&1?'#b8b2a4':'#8a8478';g.fillRect(x+Math.round(Math.sin(v*7+j)*2),b-3-Math.round(v*15),1,1)}})}});
  // Spiegellampen nachts, eine wackelt
  H.teil({id:'spiegel',rang:4,fps:6,rect:{x:205,y:1095,w:50,h:30},male:function(g,t){if(!H.nacht())return;var a=g.globalAlpha;[[210,1105],[210,1119],[248,1105],[222,1099],[237,1099]].forEach(function(p,i){var f=i===2?(Math.sin(t*9)>.2?1:.2):1;g.globalAlpha=a*.18*f;g.fillStyle='#ffe080';g.fillRect(p[0]-3,p[1]-3,8,8);g.globalAlpha=a*.35*f;g.fillRect(p[0]-1,p[1]-1,4,4);g.globalAlpha=a*f;g.fillStyle='#fff8d0';g.fillRect(p[0],p[1],2,2)});g.globalAlpha=a}})});
 // Besetzung: echte Zahl der Kandidaten des Tages, höchstens alle 3 s gefragt
 var tz=H.blatt(40,7),tn=-2;
 jobs.push(function(){H.teil({id:'besetzung',rang:2,fps:2,fy:VF,rect:{x:121,y:1150,w:40,h:7},male:function(g){zahlHolen();if(tn!==ANZ){tn=ANZ;var q=tz.getContext('2d');q.fillStyle=PAP;q.fillRect(0,0,40,7);klein(q,besetzung(H),20,1,'#9a2a1c')}g.drawImage(tz,121,1150)}})});
 H.bau(function(){jobs.forEach(function(f){f()});if(BASIS){BASIS.width=0;BASIS=B=null}if(BV){BV.width=0;BV=BVV=null}})}

var da=G.melde({id:'slave-market',masse:M,raum:RAUM,vorn:VORN,leben:leben,stand:function(){zahlHolen();return ANZ},
 bilder:function(){return[{id:'vorn',x:V.x,y:V.y,w:V.w,h:V.h,fy:V.fy,fuss:V.fuss,male:VSTUECKE}]},
 schilder:['titel','untertitel','applaus','applaus2','erstattung','kritik','klappe','heute1','heute2','heute3','heute4','cast','nurer','profit','reue','preis1','preis2','preis3','kasse','rueps','zu1','zu2',
  'spiegel1','spiegel2','tuer','ersatz1','ersatz2','garderobe1','garderobe2','thron1','thron2','souffleur','rose']});
// Antippfläche reicht bis zu Masken und Applaus-Schild, der Anker sitzt darüber; Grundfläche, Tür, Plätze, Treppe und Wege bleiben die alten
(function(){var o=da&&L4.ortVon('slave-market');if(!o)return;o.poly=[120,1276,120,1110,126,1036,318,1036,318,1026,372,1026,372,1036,562,1036,562,1276];o.box={x:120,y:1026,w:442,h:250};o.anker={x:345,y:1022}})();
})(typeof self!=='undefined'?self:this);
