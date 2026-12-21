// WAS DIE DATEI TUT: Das neue Haus Armoury (GEBAEUDE_FAHRPLAN.md, Schritt GB3): eine Bank für Waffen. Säulen, runde Tresortür, ein mannshohes Schwert steckt im Dach und trägt es inzwischen.
// · raum = Schalterraum hinter dem Gitter (Waffenhaken, Pult mit Hauptbuch und Abakus, Schwertspitze durch die Decke) und Tresorgang (Treppe, roter Läufer, Fackeln, Schließfächer), beides wie unten in
//   unten/waffenkammer.js. vorn = Dach, Giebel, Säulen, Mauer mit echten Löchern (LOCH), Schilder. BASIS merkt sich das Haus ohne die Ruhelagen, daraus entstehen deckende Bildstreifen.
// · Groß (auch in der Übersicht): nur das Schwert. Klein: Waage, Handrad, Riegel, Fahne, Kurstafel mit echter Stückzahl (Anfrage kammer/uebersicht, höchstens alle 30 s), Fackeln, Abakus, Buch, Klingen …
// · Nachts: Rollladen am Schalter (von innen sticht etwas durch) und warmes Licht aus dem Tresor. Texte sprache/geb-waffenkammer-en.json. Nichts im Spielstand. Notausschalter ?gb3=0.
(function(root){
'use strict';
var G=root.L4GEB,L4=root.L4,Z=G&&G.werk;if(!G||!Z)return;
var R=Z.R,al=Z.al,oval=Z.oval,linie=Z.linie,klein=Z.klein,kleinB=Z.kleinB,brett=Z.brett,schatten=Z.schatten,shade=Z.shade,hs=Z.hs,O='#1f1710',TAU=Math.PI*2;
var M={x:980,y:56,w:242,h:311,fy:364},MARM='#dccfae',DACH='#4b8c7a',GOLD=['#d9ab3c','#8e6a22','#fbe39a'],STAHL=['#97a4a8','#5d6a70','#dfe9ea','#3c464b'],ROT='#8e231d',NACHT='#262b40',BASIS=null;
var MX=1107,GT=160,GB=228,GH=93,V={x:1107,y:314,r:33},F={x:1006,y:265,w:48,h:58},T={x:1175,y:316,rx:25,ry:32},SW={x:1033,y:190};      // Giebel, Tresor, Schalterfenster, Türblatt, Schwert
var SAEULEN=[988,1057,1146,1201];
function gross(g,s,cx,y,f,c){g.save();g.translate(Math.round(cx-kleinB(s)*f/2),y);g.scale(f,f);klein(g,s,0,0,c,'left');g.restore()}
function giebel(y){return GH*(y-GT)/(GB-GT)}
function rund(r,dy){return Math.round(Math.sqrt(Math.max(0,r*r-dy*dy)))}
function messing(g,x,y,w,h){R(g,x-1,y-1,w+2,h+2,O);R(g,x,y,w,h,GOLD[0]);R(g,x,y,w,1,GOLD[2]);R(g,x,y+h-1,w,1,GOLD[1]);[[1,1],[w-2,1],[1,h-2],[w-2,h-2]].forEach(function(p){R(g,x+p[0],y+p[1],1,1,GOLD[1])})}
function quader(g,x0,y0,x1,y1,rh,rb,c,s){for(var y=y0,r=0;y<y1;y+=rh,r++)for(var x=x0-(r&1)*(rb/2),i=0;x<x1;i++){var b=rb-3+Math.floor(hs(s+r*7+i)*6),a=Math.max(x,x0),e=Math.min(x+b,x1),f=shade(c,.84+.26*hs(s+r*3.1+i*5.7)),h=Math.min(rh,y1-y);if(e-a>0){R(g,a,y,e-a,h,shade(c,.55));if(e-a>1&&h>1){R(g,a,y,e-a-1,h-1,f);R(g,a,y,e-a-1,1,shade(f,1.18));if(hs(s+r+i*9)>.72)R(g,a+(e-a)*.4,y+h*.5,3,1,shade(f,.75))}}x+=b}}

// ══════ Raum ══════
function flamme(g,x,y,k){var h=[7,8,6,9][k],d=[0,1,0,-1][k];R(g,x-2,y-h+2,5,h-1,'#c8541a');R(g,x-1+d,y-h,3,h,'#f09a2c');R(g,x+d,y-h+3,1,h-3,'#fff0b0')}
function fackel(g,x,y){R(g,x-3,y+1,7,3,O);R(g,x-2,y+1,5,2,'#6a6b71');R(g,x-1,y+4,3,8,O);R(g,x,y+4,1,7,'#6b4a2c')}
function schein(g,x,y,r){for(var i=5;i>0;i--)al(g,.07,function(){oval(g,x,y,r*i/5,r*i/5,'#f0a040')})}
function klinge(g,x,y,l,b,s){R(g,x-1,y-1,b+2,l+2,O);R(g,x,y,b,l,STAHL[0]);R(g,x,y,1,l,STAHL[2]);R(g,x+b-1,y,1,l,STAHL[1]);R(g,x,y+l,b,1,O);if(s)R(g,x,y+l-4,b,3,'#7a1d16')}
var WAFFEN=[
 function(g,x,y){R(g,x-1,y,5,7,O);R(g,x,y,3,6,'#7d4a2a');R(g,x-3,y+6,9,3,O);R(g,x-2,y+6,7,2,GOLD[0]);klinge(g,x,y+9,18,3)},
 function(g,x,y){R(g,x,y,3,30,O);R(g,x+1,y,1,29,'#a07040');R(g,x-4,y+3,6,11,O);R(g,x-3,y+4,5,9,STAHL[0]);R(g,x-3,y+4,1,9,STAHL[2]);R(g,x+3,y+5,4,7,O);R(g,x+3,y+6,3,5,STAHL[1])},
 function(g,x,y){R(g,x,y,3,31,O);R(g,x+1,y,1,30,'#8c6740');oval(g,x+1,y+5,5,5,O);oval(g,x+1,y+5,4,4,STAHL[1]);R(g,x-1,y+2,2,2,STAHL[2]);[[-6,5],[6,5],[1,-2]].forEach(function(p){R(g,x+p[0]+(p[0]>1?1:0),y+p[1],2,1,STAHL[2])})}];
var HAKEN=[[1020,277,0],[1045,277,1]];
function tresorRaum(g,f){for(var y=-V.r;y<=V.r;y++){var b=rund(V.r,y);f(y+V.y,V.x-b,2*b+1)}}
var RAUM=[
 function(g){quader(g,1000,256,1062,326,7,13,'#80715e',3);R(g,1000,256,62,3,'#2b2118');al(g,.35,function(){R(g,1000,259,62,4,'#120c08')})},
 function(g){      // Haken, Stange, Waffen mit Messingschildchen; einer fehlt: nur der Abdruck
  fackel(g,1011,279);schein(g,1011,276,17);R(g,1016,274,38,4,O);R(g,1016,275,38,2,'#94703f');HAKEN.forEach(function(p){WAFFEN[p[2]](g,p[0],p[1])});},
 function(g){      // Decke aufgebrochen, die Schwertspitze schaut herein; darunter ein Eimer für den Putz
  [[-7,4],[-5,8],[4,9],[7,5]].forEach(function(p){R(g,SW.x+p[0]-1,262,4,p[1],'#17100b')});R(g,SW.x-6,262,14,3,'#17100b');for(var i=0;i<22;i++){var b=i<13?5:Math.max(0,5-(i-12)*.6)|0;R(g,SW.x-b-1,262+i,2*b+3,1,O);if(b||i<21){R(g,SW.x-b,262+i,b+1,1,STAHL[2]);R(g,SW.x+1,262+i,b,1,STAHL[1])}}R(g,SW.x,284,1,2,O)},
 function(g){      // Pult des Verwalters: Buch, Abakus, Tinte wie unten, nur der Verwalter fehlt
  R(g,1000,322,62,4,'#40352a');R(g,1004,309,52,5,O);R(g,1004,310,52,3,'#7a4c2e');R(g,1004,310,52,1,'#b07a4a');R(g,1006,314,48,12,'#4a2e1c');for(var i=0;i<6;i++)R(g,1006+i*8,314,1,12,'#2c1d10');abakus(g,0);buch(g,0)},
 function(g){tresorRaum(g,function(y,x,w){R(g,x,y,w,1,'#1a120d')});quader(g,1074,281,1141,330,7,12,'#6b5f50',9);
  // Treppenschacht mit Bogen, Stufen hinab, roter Läufer mit Goldnaht wie in der Halle der Namen
  for(var i=0;i<34;i++){var o=Math.round(15-Math.sqrt(Math.max(0,17*17-Math.pow(i-16.5,2)))*.88);R(g,1090+i,291+o,1,58-o,'#0d0806');R(g,1090+i,289+o,1,2,i%6?'#9a8a72':'#4a3f33')}},
 function(g){var y=349,i;for(i=0;i<9;i++){var h=Math.max(3,8-i*.62)|0,w=28-i*1.6,q=1-i/11,c='rgb('+[150,134,112].map(function(k){return k*q|0}).join(',')+')';y-=h;R(g,MX-w,y,2*w+1,h,c);al(g,.5,function(){R(g,MX-w,y+h-1,2*w+1,1,'#0d0705')});al(g,.25,function(){R(g,MX-w,y,2*w+1,1,'#fff0cc')});
   var b=w*.5|0;R(g,MX-b,y,2*b+1,h,'rgb('+[168,40,32].map(function(k){return k*q|0}).join(',')+')');R(g,MX-b,y+h-2,2*b+1,2,'rgb('+[92,20,16].map(function(k){return k*q|0}).join(',')+')');R(g,MX-b+1,y,1,h-1,'rgb('+[224,178,60].map(function(k){return k*q|0}).join(',')+')');R(g,MX+b-1,y,1,h-1,'rgb('+[224,178,60].map(function(k){return k*q|0}).join(',')+')')}},
 function(g){      // Schließfächer: aus manchen schaut noch ein Griff
  [1077,1126].forEach(function(x,s){for(var r=0;r<5;r++)for(var c=0;c<2;c++){var xx=x+c*6,yy=300+r*7;R(g,xx,yy,6,7,O);R(g,xx+1,yy+1,4,5,hs(r*3+c+s*9)>.5?GOLD[0]:'#b58c34');R(g,xx+1,yy+1,4,1,GOLD[2]);R(g,xx+3,yy+3,1,2,O)}});
  fackel(g,1084,290);fackel(g,1130,290);schein(g,1084,288,12);schein(g,1130,288,12);R(g,1127,313,2,5,'#7d4a2a');R(g,1125,317,6,1,GOLD[1])},
 function(g,H){var s=H.t('abgang'),w=kleinB(s)+6;R(g,MX-w/2-1,282,w+2,9,O);R(g,MX-w/2,283,w,7,'#8a6236');R(g,MX-w/2,283,w,1,'#b98a54');klein(g,s,MX,284,'#f5e3b4')}
];

// ══════ Vorderseite ══════
// Alles malen, nur nicht in die Öffnungen: Zeile für Zeile, bleibt scharf
function LOCH(g){g.beginPath();for(var y=226;y<366;y++){var S=[];if(y>=F.y&&y<F.y+F.h)S.push([F.x,F.x+F.w]);var d=y-V.y;if(Math.abs(d)<=V.r){var b=rund(V.r,d);S.push([V.x-b,V.x+b+1])}var x=M.x;S.forEach(function(s){g.rect(x,y,s[0]-x,1);x=s[1]});g.rect(x,y,M.x+M.w-x,1)}g.clip()}
function dachRand(y){return 17*(1-(y-138)/92)}
function dachReihen(a,b){return function(g){for(var r=a;r<b;r++){var y=140+r*6,e=dachRand(y);for(var x=984+e+(r&1)*4;x<1217-e-4;x+=8){var s=r*71+x,k=hs(s),hell=hs(s*1.7),c=shade(DACH,(.78+.34*k)*(1.1-.24*(x-984)/233));if(k<.03){R(g,x,y,8,7,'#16110d');R(g,x+1,y+5,6,1,'#4a3524');continue}if(hell>.86)c=shade('#a0673c',.8+.3*k);R(g,x,y,9,8,shade(c,.42));R(g,x,y,8,7,c);R(g,x+1,y,6,1,shade(c,1.4));R(g,x,y+6,8,1,shade(c,.7));if(hell<.12)R(g,x+3,y+1,1,5,shade(c,1.5))}}}}      // Kupfer: manche Platte ist noch nicht grün
function rundschild(g,x,y,r,c){oval(g,x,y,r+1,r+1,O);oval(g,x,y,r,r,c);oval(g,x,y,r-2,r-2,shade(c,.78));R(g,x-r+3,y-r+4,4,1,shade(c,1.5));R(g,x,y-r+1,1,2*r-1,GOLD[1]);oval(g,x,y,2,2,GOLD[0]);R(g,x-1,y-1,1,1,GOLD[2])}
function saeule(g,x,s){var i,y,c=MARM;R(g,x-1,252,14,98,O);for(i=0;i<12;i++)R(g,x+i,258,1,86,shade(c,[1.18,1.24,.9,1.14,1.18,.84,1.06,1.08,.78,.94,.9,.66][i]));R(g,x-3,252,18,3,O);R(g,x-2,252,16,2,'#f6ecd0');R(g,x-1,255,14,3,shade(c,.92));R(g,x-1,257,14,1,GOLD[0]);R(g,x-3,343,18,8,O);R(g,x-2,344,16,3,shade(c,1.12));R(g,x-2,347,16,3,shade(c,.8));
 for(i=0;i<4;i++)R(g,x+hs(s+i)*8,264+hs(s*3+i)*72,1,3+hs(i)*6,shade(c,.6))}
function holzsaeule(g,x){saeule(g,x,9);[[262,12],[281,20],[312,18]].forEach(function(p,k){for(var y=0;y<p[1];y++){var a=Math.abs(Math.sin(y*.8+k))*3|0,b=12-(Math.abs(Math.cos(y*.7+k*2))*4|0);if(b-a>0){R(g,x+a,p[0]+y,b-a,1,hs(y+k*7)>.75?'#6d4a2a':'#8c6740');R(g,x+5,p[0]+y,1,1,'#4a2e1c');R(g,x+a,p[0]+y,1,1,'#5d4a30')}}});R(g,x+8,268,1,1,O);R(g,x+3,290,1,1,O)}
function gitter(g){[10,20,34,44].forEach(function(d){var x=F.x+d;R(g,x,F.y,3,F.h,O);R(g,x,F.y,2,F.h,'#55606a');R(g,x,F.y,1,F.h,'#b4c0c6')});R(g,F.x,293,F.w,3,O);R(g,F.x,293,F.w,2,'#55606a');R(g,F.x,293,F.w,1,'#b4c0c6')}
function tuerblatt(g){var y,b,i;for(y=-T.ry-1;y<=T.ry+1;y++){b=Math.round((T.rx+1)*Math.sqrt(Math.max(0,1-Math.pow(y/(T.ry+1.5),2))));R(g,T.x-b,T.y+y,2*b+7,1,O)}      // Dicke der Tür rechts
 for(y=-T.ry;y<=T.ry;y++){b=Math.round(T.rx*Math.sqrt(Math.max(0,1-Math.pow(y/(T.ry+.5),2))));R(g,T.x+b,T.y+y,5,1,y%6?STAHL[1]:STAHL[3]);R(g,T.x-b,T.y+y,2*b+1,1,shade(STAHL[0],1.1-.3*(y+T.ry)/(2*T.ry)));R(g,T.x-b,T.y+y,2,1,STAHL[2]);
  var q=Math.round((T.rx-5)*Math.sqrt(Math.max(0,1-Math.pow(y/(T.ry-5),2))));if(Math.abs(y)<T.ry-5){R(g,T.x-q-1,T.y+y,2*q+3,1,STAHL[3]);R(g,T.x-q,T.y+y,2*q+1,1,shade('#74838a',1.08-.3*(y+T.ry)/(2*T.ry)))}}
 for(i=0;i<14;i++){var a=i/14*TAU;R(g,T.x+Math.cos(a)*(T.rx-3)-1,T.y+Math.sin(a)*(T.ry-3)-1,2,2,STAHL[3]);R(g,T.x+Math.cos(a)*(T.rx-3)-1,T.y+Math.sin(a)*(T.ry-3)-1,1,1,STAHL[2])}
 for(i=0;i<9;i++){linie(g,T.x-14+hs(i)*24,T.y-18+hs(i*3)*36,T.x-12+hs(i)*24+hs(i*7)*5,T.y-19+hs(i*3)*36,'#a9b8bd',1)}      // Kratzer: jemand hat es mit der Hand versucht
 [296,332].forEach(function(y){R(g,1141,y-1,14,7,O);R(g,1142,y,12,5,GOLD[1]);R(g,1142,y,12,1,GOLD[2]);R(g,1147,y-2,3,9,O);R(g,1148,y-1,1,7,GOLD[0])})}
function tresorRing(g){var i,a,y;for(y=-39;y<=39;y++){var b=rund(39,y),c=Math.abs(y)<=V.r?rund(V.r,y):-1;[[MX-b,b-c],[MX+c+1,b-c]].forEach(function(s,k){if(c<0){if(k)return;s=[MX-b,2*b+1]}if(s[1]>0)R(g,s[0],V.y+y,s[1],1,O)})}
 for(y=-38;y<=38;y++){b=rund(38,y);c=Math.abs(y)<=V.r+1?rund(V.r+1,y):-1;var f=shade(STAHL[0],1.22-.5*(y+38)/76);if(c<0)R(g,MX-b,V.y+y,2*b+1,1,f);else{R(g,MX-b,V.y+y,b-c,1,shade(f,1.1));R(g,MX+c+1,V.y+y,b-c,1,shade(f,.86))}}
 for(i=0;i<20;i++){a=(i+.5)/20*TAU;R(g,MX+Math.cos(a)*36-1,V.y+Math.sin(a)*36-1,2,2,STAHL[3]);R(g,MX+Math.cos(a)*36-1,V.y+Math.sin(a)*36-1,1,1,STAHL[2])}}
function schuh(g,x,b,k){R(g,x-1,b-3,5,4,O);R(g,x+3,b-3-k,8,4,O);R(g,x,b-2,4,2,'#c07a42');R(g,x+4,b-2-k,6,2,'#c07a42');R(g,x,b-2,3,1,'#f0b070');R(g,x+4,b-2-k,5,1,'#f0b070');R(g,x-1,b-7,4,5,O);R(g,x,b-6,2,4,'#9a5a30');R(g,x+5,b-6-k,3,4,O);R(g,x+6,b-5-k,1,3,'#9a5a30')}
var VORN=[
 function(g){for(var y=138;y<234;y++){var e=dachRand(y);R(g,983+e,y,235-2*e,1,'#16302a')}},
 dachReihen(0,4),dachReihen(4,8),dachReihen(8,12),dachReihen(12,15),
 function(g){var i,x,y,e;      // First, Ortgang, ausgefranste Traufe, Schilde als Flicken
  for(x=1000;x<1200;x+=7){if(hs(x*3)<.07)continue;y=134-(hs(x)>.75?1:0);R(g,x,y,8,7,O);R(g,x+1,y+1,6,4,shade(DACH,1.12));R(g,x+1,y+1,6,1,shade(DACH,1.65))}
  for(i=0;i<16;i++){y=139+i*6;e=dachRand(y);[983+e,1213-e].forEach(function(x,s){var c=shade(DACH,(s?.85:1.25)*(.85+.3*hs(i*3+s)));R(g,x-2-hs(i+s)*2,y-1,8,8,O);R(g,x-1-hs(i+s)*2,y,6,6,c);R(g,x-1-hs(i+s)*2,y,6,1,shade(c,1.4))})}
 },
 function(g){var x;for(x=982;x<1218;x+=8){if(hs(x*2.3)<.1)continue;var l=2+(hs(x*1.9)*4|0);R(g,x,230,8,l+1,O);R(g,x+1,230,6,l,shade(DACH,.72))}
  rundschild(g,1056,184,8,'#a8362a');rundschild(g,1008,214,7,'#c9973a');R(g,1184,190,13,19,O);R(g,1185,191,11,17,'#8e231d');R(g,1185,191,11,1,'#d0594a');R(g,1190,191,1,17,GOLD[0]);R(g,1185,199,11,1,GOLD[0]);oval(g,1190,199,2,2,GOLD[0]);R(g,1187,203,2,3,O)},      // Scutum mit Loch
 function(g,H){      // Loch um das Schwert: aufgeworfene Platten, Risse; Schild daneben
  oval(g,SW.x,SW.y,14,5,O);oval(g,SW.x+1,SW.y,12,4,'#0d0806');[[-17,-3,8],[-12,-8,7],[8,-8,8],[12,-2,7]].forEach(function(p,i){R(g,SW.x+p[0],SW.y+p[1],p[2]+1,6,O);R(g,SW.x+p[0],SW.y+p[1],p[2],5,shade(DACH,.9+.15*i));R(g,SW.x+p[0],SW.y+p[1],p[2],1,shade(DACH,1.6))});
  linie(g,SW.x+12,SW.y+4,SW.x+20,SW.y+13,'#0d0806',1);linie(g,SW.x-10,SW.y+5,SW.x-14,SW.y+16,'#0d0806',1);linie(g,SW.x-14,SW.y+16,SW.x-10,SW.y+26,'#0d0806',1);linie(g,SW.x+2,SW.y+5,SW.x+4,SW.y+30,'#0d0806',1);
  R(g,1056,160,2,10,O);R(g,1094,158,2,8,O);brett(g,1047,142,57,17,'#d2ae70',51);klein(g,H.t('tragend1'),1076,145,'#2f1c0e');klein(g,H.t('tragend2'),1076,152,'#a02a1c')},
 function(g,H){      // Kurstafel: Schwerter steigen, Männer fallen
  R(g,1154,172,3,16,O);R(g,1155,172,1,15,'#8c6740');R(g,1189,172,3,26,O);R(g,1190,172,1,25,'#8c6740');R(g,1146,127,53,47,O);R(g,1147,128,51,45,'#8a6236');R(g,1147,128,51,1,'#c09258');R(g,1150,131,45,39,'#22302b');for(var i=0;i<6;i++)R(g,1151,142+i*5,43,1,'#2f4139');R(g,1152,140,1,28,'#c9d0c0');R(g,1152,168,41,1,'#c9d0c0');
  klein(g,H.t('schwerter'),1167,140,GOLD[2],'left');klein(g,H.t('maenner'),1155,162,'#ff8a78','left')},
 function(g){for(var y=GT;y<GB;y++){var b=giebel(y);R(g,MX-b,y,2*b+1,1,'#c6b791')}for(var i=0;i<130;i++){y=GT+10+Math.sqrt(hs(i*1.3))*(GB-GT-14);b=giebel(y)-8;if(b<2)continue;R(g,MX-b+hs(i*2.7)*(2*b-6),y,2+hs(i*4)*5,1,hs(i*7)>.5?'#d6c8a2':'#b3a37c')}al(g,.35,function(){for(y=GT+8;y<GT+20;y++){b=giebel(y)-6;R(g,MX-b,y,2*b+1,1,'#5a4c30')}})},
 function(g,H){var i,s;      // Gesims mit ungleichen Steinen, Zahnschnitt, abgebrochene Ecke
  for(s=-1;s<2;s+=2)for(i=0;i<24;i++){var x=MX+s*i*4,y=GT-3+i*4*(GB-GT)/GH;if(s>0&&i===20)continue;R(g,x-(s<0?4:0)-1,y-2,7,11,O);var c=shade('#eadfc0',(s<0?1.05:.88)*(.92+.14*hs(i*3+s)));R(g,x-(s<0?4:0),y-1,5,6,c);R(g,x-(s<0?4:0),y-1,5,1,'#fffbe6');R(g,x-(s<0?4:0),y+5,5,2,GOLD[i%3?0:1])}
  R(g,1012,226,190,3,O);
  R(g,MX-7,150,15,10,O);R(g,MX-6,151,13,8,MARM);R(g,MX-6,151,13,1,'#fffbe6');R(g,MX,112,3,39,O);R(g,MX+1,113,1,38,GOLD[0]);klein(g,H.t('erste'),MX+1,153,GOLD[1]);oval(g,MX+1,111,3,3,O);oval(g,MX+1,111,2,2,GOLD[0]);R(g,MX,110,1,1,GOLD[2]);
  var w=kleinB(H.t('wert'))+8;messing(g,MX-w/2,218,w,8);klein(g,H.t('wert'),MX,220,'#3a2408')},
 function(g,H){      // Fries mit dem Namen, darunter das Kleingedruckte
  R(g,983,228,236,25,O);R(g,984,229,234,16,NACHT);R(g,984,229,234,1,GOLD[2]);R(g,984,230,234,1,GOLD[0]);R(g,984,244,234,1,GOLD[1]);for(var i=0;i<40;i++)R(g,986+hs(i)*226,232+hs(i*3)*11,2+hs(i)*4,1,'#30374f');gross(g,H.t('bank'),1102,233,2,'#6a4a14');gross(g,H.t('bank'),1101,232,2,'#f3c95a');
  R(g,984,245,234,7,'#eadfc0');R(g,984,251,234,1,'#a3946c');klein(g,H.t('klein'),1101,246,'#54452c');[[984,3],[1214,4]].forEach(function(p){R(g,p[0],248,p[1],4,O)})},
 function(g){LOCH(g);quader(g,988,253,1214,302,9,20,MARM,21)},function(g){LOCH(g);quader(g,988,298,1214,351,9,20,shade(MARM,.95),33);al(g,.4,function(){R(g,988,253,226,3,'#3a2c18')});al(g,.25,function(){R(g,988,340,226,10,'#5a4a2c')})},
 function(g){tresorRing(g)},
 function(g){      // Stufen, ausgetreten und blank, Läufer bis vor die Matte
  [[985,357,232,7],[990,350,222,7]].forEach(function(s,k){R(g,s[0]-1,s[1]-1,s[2]+2,s[3]+1,O);for(var x=s[0],i=0;x<s[0]+s[2];i++){var w=Math.min(18+hs(i*3+k)*12,s[0]+s[2]-x),c=shade('#bfb18c',.86+.24*hs(i*5+k*7));R(g,x,s[1],w-1,s[3],c);R(g,x,s[1],w-1,2,shade(c,1.22));R(g,x,s[1]+s[3]-1,w-1,1,shade(c,.7));x+=Math.round(w)}});
  R(g,MX-16,345,33,12,O);R(g,MX-15,345,31,11,ROT);R(g,MX-15,349,31,1,'#c0463a');R(g,MX-15,354,31,2,'#5c1512');R(g,MX-13,345,1,11,GOLD[0]);R(g,MX+13,345,1,11,GOLD[0]);R(g,MX-4,347,5,2,'#5c1512')},
 function(g,H){var s=H.t('matte'),w=kleinB(s)+20,x=Math.round(MX-w/2);R(g,x-1,355,w+2,10,O);R(g,x,356,w,8,'#9a7440');for(var i=0;i<w;i+=2)R(g,x+i,356,1,8,'#87632f');for(i=0;i<8;i++){R(g,x-2,356+i,2,1,i&1?'#c09a58':O);R(g,x+w,356+i,2,1,i&1?O:'#c09a58')}klein(g,s,MX-4,357,'#24170c');al(g,.85,function(){linie(g,x+w-11,362,x+w-4,357,'#7a1d16',2);R(g,x+w-3,360,2,2,'#7a1d16')})},
 function(g){saeule(g,SAEULEN[0],1);saeule(g,SAEULEN[1],2);saeule(g,SAEULEN[2],3)},function(g){holzsaeule(g,SAEULEN[3])},
 function(g,H){      // Schalterfenster: Rahmen, Gitter, Messingschild, Sims
  R(g,F.x-4,F.y-4,F.w+8,4,O);R(g,F.x-4,F.y+F.h,F.w+8,4,O);R(g,F.x-4,F.y,4,F.h,O);R(g,F.x+F.w,F.y,4,F.h,O);R(g,F.x-3,F.y-3,F.w+6,2,GOLD[0]);R(g,F.x-3,F.y-3,2,F.h+5,GOLD[0]);R(g,F.x+F.w+1,F.y-3,2,F.h+5,GOLD[1]);R(g,F.x-3,F.y-3,F.w+6,1,GOLD[2]);
  gitter(g);R(g,F.x-6,F.y+F.h+1,F.w+11,5,O);R(g,F.x-5,F.y+F.h+2,F.w+9,3,'#f0e5c6');R(g,F.x-5,F.y+F.h+4,F.w+9,1,'#a3946c');var w=kleinB(H.t('schalter'))+5;messing(g,F.x+F.w/2-w/2,253,w,8);klein(g,H.t('schalter'),F.x+F.w/2,255,'#3a2408')},
 function(g,H){      // Schild über dem Tresor, Regeln wie unten – nur freundlicher
  var w=kleinB(H.t('einzahlung2'))+8;brett(g,MX-w/2,254,w,15,NACHT,61);klein(g,H.t('einzahlung1'),MX,256,GOLD[0]);klein(g,H.t('einzahlung2'),MX,262,'#f5ecd0');
  R(g,1143,254,59,31,O);R(g,1144,255,57,29,'#77766e');R(g,1144,255,57,1,'#a3a198');R(g,1146,257,53,25,'#2f2e2a');klein(g,H.t('regeln'),1172,257,GOLD[0]);R(g,1149,263,46,1,GOLD[1]);['regel1','regel2','regel3'].forEach(function(k,i){klein(g,H.t(k),1147,265+i*6,i===2?'#f0a090':'#d4cfbf','left')})},
 function(g){tuerblatt(g)},
 function(g,H){      // Anstehen: Kordel zwischen Messingpfosten, die Kunden sind nur noch Sandalen. Werbegeschenk rechts
  [[1004,356],[1053,356]].forEach(function(p){R(g,p[0]-3,p[1]-2,7,3,O);R(g,p[0]-2,p[1]-2,5,1,GOLD[1]);R(g,p[0]-1,p[1]-15,3,14,O);R(g,p[0],p[1]-14,1,12,GOLD[0]);oval(g,p[0],p[1]-16,2,2,O);oval(g,p[0],p[1]-16,1,1,GOLD[2])});
  
  for(var i=0;i<=46;i++){var y=344+Math.round(5*Math.sin(Math.PI*i/46));R(g,1005+i,y-1,1,4,O)}for(i=0;i<=46;i++){y=344+Math.round(5*Math.sin(Math.PI*i/46));R(g,1005+i,y,1,2,i%5?'#b8322a':'#7a1d16')}
  schuh(g,1006,361,0);schuh(g,1009,363,0);al(g,.75,function(){linie(g,1004,354,1018,362,'#efe8d8',1);linie(g,1018,354,1006,362,'#efe8d8',1);R(g,1011,353,1,10,'#efe8d8')});schuh(g,1023,361,0);schuh(g,1026,363,0);schuh(g,1040,361,0);
  var w=Math.max(kleinB(H.t('geschenk1')),kleinB(H.t('geschenk2')))+6,x=1218-w;R(g,x-1,350,w+2,15,O);R(g,x,351,w,13,'#e9dcb6');R(g,x,351,w,1,'#fff6da');klein(g,H.t('geschenk1'),x+w/2,352,'#3a2818');klein(g,H.t('geschenk2'),x+w/2,358,'#a02a1c');
  x-=10;oval(g,x,356,7,7,O);oval(g,x,356,6,6,STAHL[0]);R(g,x-7,357,15,6,O);R(g,x-6,357,13,5,STAHL[0]);R(g,x-3,357,7,2,O);R(g,x-1,357,2,7,O);R(g,x-4,351,3,1,STAHL[2]);R(g,x-1,346,3,4,O);R(g,x-3,347,7,2,'#b8322a');R(g,x+2,352,3,3,'#0d0806');R(g,x+5,350,1,1,STAHL[2])},
 function(g,H){var s=[H.t('marmor1'),H.t('marmor2')],w=kleinB(s[0])+5,x=1218-w;R(g,x-1,330,w+2,16,'#3a2a18');R(g,x,331,w,14,'#f1e6c4');R(g,x,331,w,1,'#fffbe6');klein(g,s[0],x+w/2,333,'#3a2818');klein(g,s[1],x+w/2,339,'#a02a1c');R(g,x+w/2,329,2,2,ROT)},
 function basis(g){var c=L4._leinwand(M.w,M.h);c.getContext('2d').drawImage(g.canvas,0,0);BASIS=c},
 function(g,H){goldlinie(g);kurve(g);tafelText(g,H,null)},function(g){waageMalen(g,1,0)},function(g){rad(g,0);riegel(g,2)},function(g,H){fahne(g,0);zinsen(g,2,H)},
 function(g){fach(g,0);tapp(g,0);flamme(g,1011,279,0);flamme(g,1084,290,0);flamme(g,1130,290,0);ueberGitter(g)}
];

// ══════ Bewegtes ══════ jedes Teil: Rechteck, Zahl der Einzelbilder, male(g, k, H)
// Schwert: Zeilen versetzt statt gedreht, bleibt scharf. a = Ausschlag oben in Punkten
function schwertMalen(g,a,teil){var cx=SW.x,u=SW.y+2,top=66,y;function sx(y){return cx+Math.round((u-y)/(u-top)*(7+a))}
 function zeile(y,l,r,c){R(g,sx(y)+l,y,r-l,1,c)}
 if(!teil){for(y=106;y<u;y++){zeile(y,-9,10,O);zeile(y,-8,9,STAHL[0]);zeile(y,-8,-5,STAHL[2]);zeile(y,-2,2,STAHL[1]);zeile(y,-2,-1,STAHL[3]);zeile(y,6,9,STAHL[1]);if((y*7)%31===0)zeile(y,-9,-7,O);if((y*5)%43===0)zeile(y,7,10,O)}
 for(y=168;y<u;y++)if(hs(y*3)>.35)zeile(y,-8+hs(y)*6,2+hs(y*2)*7,'#7f5a3a');return}      // Rost, wo der Regen steht
 for(y=97;y<107;y++){var b=y<99||y>104?24:26;zeile(y,-b-1,b+2,O);if(y>97&&y<106)zeile(y,-b,b+1,y<100?GOLD[2]:y<103?GOLD[0]:GOLD[1])}[-24,21].forEach(function(d){for(y=93;y<111;y++)zeile(y,d-1,d+5,O);for(y=94;y<110;y++)zeile(y,d,d+4,y<97?GOLD[2]:GOLD[0])});for(y=99;y<105;y++)zeile(y,-3,4,y<101?'#f08070':'#a8281e');
 for(y=76;y<97;y++){zeile(y,-5,6,O);zeile(y,-4,5,(y>>1)%3?'#6b3a24':'#a0683a');zeile(y,-4,-3,'#c08a5a')}for(y=66;y<77;y++){b=[4,6,7,8,8,8,8,8,7,6,4][y-66];zeile(y,-b-1,b+2,O);if(y>66&&y<76)zeile(y,-b,b+1,y<69?GOLD[2]:y<73?GOLD[0]:GOLD[1])}
 // Zwei Handschuhe halten noch fest. Der Rest ist gegangen.
 [[80,-8],[88,-7]].forEach(function(p,i){for(y=0;y<7;y++){zeile(p[0]+y,p[1],p[1]+16,O);if(y&&y<6)zeile(p[0]+y,p[1]+1,p[1]+15,(y&1)?'#8b979b':'#b9c4c4')}var L=i?31:22,li=i?6:-14;for(y=0;y<L;y++){var dx=Math.round(-a*.55*y/L+Math.sin(y*.35+i)*.6),b=y<5?8:8+(y>L*.6?1:0),x=sx(p[0]+3)+li+dx;R(g,x,p[0]+3+y,b+1,1,O);if(y===L-1)continue;R(g,x+1,p[0]+3+y,b-1,1,y<5?(y===2?GOLD[0]:'#8b979b'):y>L-6?'#7a1d16':i?'#3f5a78':'#4a6a48');if(y>=5)R(g,x+2,p[0]+3+y,1,1,y>L-6?'#a83a2c':i?'#6484a4':'#6f9468')}for(y=0;y<4;y++)R(g,sx(p[0]+3)+li+y*2+1+Math.round(-a*.55),p[0]+3+L,1,1+(y*7+i)%3,'#7a1d16')})}
function schwertLippe(g){R(g,SW.x-13,SW.y+2,27,6,O);[0,1,2].forEach(function(i){R(g,SW.x-12+i*9,SW.y+3-(i===1?1:0),8,5,shade(DACH,1+.12*i));R(g,SW.x-12+i*9,SW.y+3-(i===1?1:0),8,1,shade(DACH,1.6))})}
// Waage im Giebel: a = −1 (Sandale unten) bis 1 (Schwert unten), hopp = Sandale fliegt
function waageMalen(g,a,hopp){var y0=189,d=Math.round(a*7),i;R(g,MX-1,178,4,39,O);R(g,MX,179,2,37,GOLD[0]);R(g,MX-7,212,16,6,O);R(g,MX-6,213,14,4,GOLD[1]);R(g,MX-6,213,14,1,GOLD[0]);linie(g,MX-23,y0+d,MX+22,y0-d,O,5);linie(g,MX-22,y0+1+d,MX+23,y0+1-d,GOLD[0],3);linie(g,MX-22,y0+1+d,MX+23,y0+1-d,GOLD[2],1);oval(g,MX+.5,y0+2,5,5,O);oval(g,MX+.5,y0+2,4,4,GOLD[0]);R(g,MX-1,y0,2,2,GOLD[2]);
 [[-23,d],[24,-d]].forEach(function(p,k){var x=MX+p[0],y=y0+18+p[1];linie(g,x,y0+3+p[1],x-13,y,'#5a3e10',1);linie(g,x,y0+3+p[1],x+13,y,'#5a3e10',1);R(g,x-15,y,31,2,O);R(g,x-14,y,29,1,GOLD[2]);R(g,x-12,y+1,25,4,O);R(g,x-11,y+1,23,3,GOLD[1]);R(g,x-11,y+1,23,1,GOLD[0]);
  if(!k){R(g,x-14,y-6,6,5,O);R(g,x-13,y-5,4,3,'#a0683a');R(g,x-9,y-9,4,11,O);R(g,x-8,y-8,2,9,GOLD[0]);R(g,x-6,y-7,20,7,O);R(g,x-5,y-6,17,5,STAHL[0]);R(g,x-5,y-6,18,2,STAHL[2]);R(g,x-5,y-2,17,1,STAHL[1])}
  else{y-=hopp;R(g,x-11,y-5,23,5,O);R(g,x-10,y-4,21,3,'#c07a42');R(g,x-10,y-4,21,1,'#f0b070');for(i=0;i<4;i++){R(g,x-7+i*4,y-9+(i>2?2:0),3,6-(i>2?2:0),O);R(g,x-6+i*4,y-9+(i>2?2:0),1,5-(i>2?2:0),'#b8683a')}R(g,x-7,y-10,11,2,O);R(g,x-6,y-9,9,1,'#d88a4c')}})}
function rad(g,k){var i,a,x,y,d;for(y=-13;y<=13;y++)for(x=-12;x<=12;x++){d=Math.sqrt(x*x*1.12+y*y);if(d<13.2)R(g,T.x+x,T.y+y,1,1,d>12.2||d<8.4&&d>7.4?O:d>=8.4?(x+y<-6?GOLD[2]:x+y>9?GOLD[1]:GOLD[0]):'#56646b')}
 for(i=0;i<5;i++){a=(i+k/6)/5*TAU;linie(g,T.x-1,T.y-1,T.x+Math.cos(a)*8-1,T.y+Math.sin(a)*9-1,O,4);linie(g,T.x,T.y,T.x+Math.cos(a)*9,T.y+Math.sin(a)*10,GOLD[0],2)}for(i=0;i<5;i++){a=(i+k/6)/5*TAU;x=T.x+Math.cos(a)*12-1;y=T.y+Math.sin(a)*13-1;R(g,x-1,y-1,5,5,O);R(g,x,y,3,3,ROT);R(g,x,y,2,1,'#d8645a')}oval(g,T.x,T.y,4,4,O);oval(g,T.x,T.y,3,3,GOLD[0]);R(g,T.x-2,T.y-2,2,2,GOLD[2])}
function riegel(g,k){[-16,-5,6].forEach(function(d){var b=Math.round(T.rx*Math.sqrt(1-Math.pow(d/(T.ry+.5),2)))+T.x+5,l=[1,4,7][k];R(g,b,T.y+d-3,l+1,6,O);R(g,b,T.y+d-2,l,4,STAHL[0]);R(g,b,T.y+d-2,l,1,STAHL[2])})}
function fahne(g,k){for(var i=0;i<34;i++){var y=114+Math.round(Math.sin(i*.32-k/8*TAU)*i*.09),h=19-(i>27?Math.abs(i%6-3):0),s=1+.22*Math.cos(i*.32-k/8*TAU);R(g,MX+3+i,y-1,1,h+2,O);R(g,MX+3+i,y,1,h,shade(ROT,s*1.15));R(g,MX+3+i,y+2,1,1,shade(GOLD[0],s));R(g,MX+3+i,y+h-3,1,1,shade(GOLD[0],s));if(i>10&&i<20)R(g,MX+3+i,y+(i===15||i===16?4:7),1,i===15||i===16?11:2,'#f3d070')}}
function zinsen(g,k,H){var s=H.t('zinsen'),w=kleinB(s)+7,x=Math.round(F.x+F.w/2-w/2),d=[-2,-1,0,1,2][k];R(g,x+5,328,1,5,'#55606a');R(g,x+w-6,328,1,5,'#55606a');for(var i=0;i<w;i++){var o=Math.round((i-w/2)/w*d*1.6);R(g,x+i+d,331+o,1,11,O);if(i&&i<w-1){R(g,x+i+d,332+o,1,9,'#7a2a22');R(g,x+i+d,332+o,1,1,'#b85a4a')}}var q=x+4+d;for(i=0;i<s.length;i++){klein(g,s[i],q,334+Math.round((q-x-w/2)/w*d*1.6),'#f6dc92','left');q+=kleinB(s[i])+1}}
function abakus(g,k){R(g,1036,297,18,13,O);R(g,1037,298,16,12,'#6e4a2c');for(var i=0;i<3;i++){R(g,1037,300+i*4,16,1,'#c9a86a');for(var j=0;j<3;j++)R(g,1038+(j*3+((k+i*2)%4>1?5:0)+(j>1?1:0)),299+i*4,2,3,(i+j)&1?'#f0ead8':'#d8402f')}}
function buch(g,k){R(g,1008,304,25,6,O);R(g,1009,305,11,4,'#f3e8c6');R(g,1021,305,11,4,'#e2d3a4');R(g,1010,307,8,1,'#7a6a4a');R(g,1022,307,8,1,'#7a6a4a');if(k){var x=[0,1029,1024,1019,1013][k],h=[0,3,7,7,4][k];linie(g,1020,305,x,305-h,O,2);linie(g,1020,305,x,305-h,'#fffbe6',1)}}
function fach(g,k){var x=1083,y=321;R(g,x-6,y,6,7,O);R(g,x-5-k,y+1,5+(k?1:0),5,k?'#3a2610':GOLD[0]);if(k){R(g,x-6-k,y+1,5,5,GOLD[0]);R(g,x-6-k,y+1,5,1,GOLD[2]);R(g,x-4-k,y+3,1,2,O);R(g,x-1-k,y-k,2,2+k,STAHL[2])}else{R(g,x-5,y+1,4,1,GOLD[2]);R(g,x-3,y+3,1,2,O)}}
function tapp(g,k){schuh(g,1043,363,k)}
function ueberGitter(g){g.save();g.beginPath();g.rect(F.x,F.y,F.w,F.h);g.clip();gitter(g);g.restore()}
// Die Männerlinie: fällt aus der Tafel, über das Dach und von der Traufe
var KURVE=[[1155,141],[1159,145],[1162,143],[1167,152],[1171,149],[1176,159],[1180,157],[1186,170],[1188,181],[1194,187],[1198,205],[1203,209],[1208,229]];
function kurve(g){for(var i=1;i<KURVE.length;i++){var a=KURVE[i-1],b=KURVE[i];linie(g,a[0]-1,a[1]-1,b[0]-1,b[1]-1,O,4)}for(i=1;i<KURVE.length;i++){a=KURVE[i-1];b=KURVE[i];linie(g,a[0],a[1],b[0],b[1],'#f0503c',2)}}
function goldlinie(g){[[1155,158],[1161,156],[1166,158],[1174,152],[1181,153],[1191,147]].reduce(function(a,b){linie(g,a[0],a[1],b[0],b[1],GOLD[0],1);return b})}
function tafelText(g,H,n){klein(g,H.t('kurs')+(n==null?'':' '+n),1172,133,'#f0ead8')}
var ANZ=null,GEFRAGT=-99;
function zahlHolen(t){if(t-GEFRAGT<30&&t>=GEFRAGT)return;GEFRAGT=t;var S=root.AT3SPIEL,k=null;try{k=S&&S.kern&&S.kern()}catch(e){}if(!k||!k.glaDaten)return;k.glaDaten({kammer:{was:'uebersicht'}}).then(function(u){if(u&&typeof u.n==='number')ANZ=u.n},function(){})}
// Uhren: Einzelbild zu jeder Zeit, jede mit eigener Länge
function boee(t){var u=t%13.7;return u<8?.35+.3*Math.sin(t*.7):u<9?.35+.65*(u-8):u<11.6?1:Math.max(.35,1-(u-11.6)*.31)}
function schwertBild(t){var b=boee(t),v=Math.sin(t*1.9)*2.2*b+Math.sin(t*3.1+1)*1.2*b+(b>.9?(Math.floor(t*15)&1?1.3:-1.3):0);return Math.max(0,Math.min(8,Math.round(v+4)))}
var WA=[[1,0],[.7,0],[.4,0],[.1,0],[-.2,0],[-.45,0],[1,7],[1,11],[1,4],[.85,0]];
function waageBild(t){var u=t%11.3;if(u<5.2)return u%2.6<.35?9:0;if(u<8.6)return Math.min(5,Math.floor((u-5.2)*1.9)+(Math.sin(u*9)>.6?1:0));if(u<9.1)return u%.3<.15?4:5;u-=9.1;return u<.12?3:u<.25?6:u<.42?7:u<.56?8:u<.7?9:u<.82?0:u<.95?9:0}
function leben(H){var B=BASIS,jobs=[];
 function streifen(q,n,male,ueber,klar){var c=H.blatt(q[2]*n,q[3]);for(var k=0;k<n;k++)(function(k){[].concat(male).forEach(function(mal,i,A){H.bau(function(){var g=c.getContext('2d');g.save();g.beginPath();g.rect(k*q[2],0,q[2],q[3]);g.clip();g.translate(k*q[2]-q[0],-q[1]);if(!klar&&!i)g.drawImage(B,M.x,M.y);mal(g,k,H);if(ueber&&i===A.length-1)ueber(g);g.restore()})})})(k);return c}
 function teil(id,q,n,fps,rang,male,folge,o){o=o||{};var c=streifen(q,n,male,o.ueber,o.klar);jobs.push(function(){H.teil({id:id,gross:!!o.gross,rang:rang,fps:fps,rect:{x:q[0],y:q[1],w:q[2],h:q[3]},male:function(g,t){var k=folge(t);if(k>=0)g.drawImage(c,k*q[2],0,q[2],q[3],q[0],q[1],q[2],q[3])}})})}
 teil('schwert',[1000,64,78,134],9,9,0,[function(g,k){schwertMalen(g,k-4,0)},function(g,k){schwertMalen(g,k-4,1);schwertLippe(g)}],schwertBild,{gross:true,klar:true});
 teil('waage',[MX-42,174,86,47],10,12,0,function(g,k){waageMalen(g,WA[k][0],WA[k][1])},waageBild);
 teil('rad',[1159,299,33,35],6,12,1,function(g,k){rad(g,k)},function(t){var u=t%9.4;return u<1.8?Math.floor(u*11)%6:u<2.6?Math.floor(1.8*11)%6:u<3?5-Math.floor((u-2.6)*20)%6:u<5.4?1:u<6.6?5-Math.floor((u-5.4)*14)%6:0});
 teil('riegel',[1195,296,17,31],3,8,2,riegel,function(t){var u=t%9.4;return u<1.8?2:u<2?1:u<4.9?0:u<5.1?1:2});
 teil('fahne',[MX+3,107,36,32],8,9,1,fahne,function(t){return Math.floor(t*(6+3*boee(t)*.2))%8},{klar:false});
 teil('zinsen',[1000,328,62,15],5,8,4,zinsen,function(t){var b=boee(t+2);return Math.max(0,Math.min(4,Math.round(2+Math.sin(t*2.3)*2.2*b)))});
 teil('abakus',[1036,297,18,13],4,4,6,abakus,function(t){var u=t%7.7;return u<3?Math.floor(u*4)%4:0},{ueber:ueberGitter});
 teil('buch',[1008,296,26,14],5,9,7,buch,function(t){var u=(t+4)%8.9;return u<.55?1+Math.floor(u*7.2):0},{ueber:ueberGitter});
 teil('fach',[1074,319,10,10],3,6,8,fach,function(t){var u=(t+1)%12.1;return u<.3?1:u<2.2?2:u<2.4?1:0});
 teil('tapp',[1041,354,12,10],3,9,5,tapp,function(t){var u=t%5.3;return u<2.6?[0,1,2,1][Math.floor(u*8)%4]:0});
 [[1011,279,3],[1084,290,3],[1130,290,3]].forEach(function(p,i){teil('fackel'+i,[p[0]-4,p[1]-10,9,12],4,8,3,function(g,k){flamme(g,p[0],p[1],k)},function(t){return[0,1,3,2,1,0,2,3,1][Math.floor(t*(7+i)+i*3)%9]},i?null:{ueber:ueberGitter})});
 var kl=H.blatt(58,96),tf=H.blatt(43,6);H.bau(function(){var g=kl.getContext('2d');g.translate(-1152,-136);kurve(g)});
 // Tafel ohne rote Linie als Grund, die Linie wächst von links
 var gr=H.blatt(58,96);H.bau(function(){var g=gr.getContext('2d');g.translate(-1152,-136);g.drawImage(B,M.x,M.y);goldlinie(g)});var tn=-1;
 jobs.push(function(){H.teil({id:'kurs',rang:2,fps:8,rect:{x:1151,y:133,w:59,h:99},male:function(g,t){var u=t%14,p=u<9?u/9:u<12.6?1:0,w=Math.max(1,Math.round(58*p));zahlHolen(t);if(tn!==ANZ){tn=ANZ;var q=tf.getContext('2d');q.clearRect(0,0,43,6);q.fillStyle='#22302b';q.fillRect(0,0,43,6);q.save();q.translate(-1151,-133);tafelText(q,H,ANZ);q.restore()}
   g.drawImage(gr,1152,136);if(p)g.drawImage(kl,0,0,w,96,1152,136,w,96);g.drawImage(tf,1151,133);if(u>9&&u<12.6){var v=(u-9)%1.2;g.fillStyle='#f0503c';g.fillRect(1207,Math.min(229,226+Math.round(v*3)),2,2)}}})});
 // Klingen blitzen nacheinander, erst im Schalter, dann draußen am Türblatt
 var BL=[[1016,293],[1021,284],[1044,287],[1031,266],[1163,296],[1013,302]];
 jobs.push(function(){H.teil({id:'blitz',rang:3,fps:12,rect:{x:1006,y:260,w:164,h:46},male:function(g,t){var u=t%6.6,i=Math.floor(u/.7),v=u/.7-i,p=BL[i];if(!p||v>.62||p[0]<1060&&H.nacht())return;var l=v<.15?1:v<.4?3:2;g.fillStyle='#fffdf0';g.fillRect(p[0]-l,p[1],2*l+1,1);g.fillRect(p[0],p[1]-l,1,2*l+1)}});
  // Putz rieselt, wenn das Schwert arbeitet
  H.teil({id:'putz',rang:5,fps:12,rect:{x:1022,y:262,w:24,h:48},male:function(g,t){if(H.nacht())return;var b=boee(t-.4),n=b>.9?9:2;for(var i=0;i<n;i++){var v=(t*(.7+hs(i)*.5)+hs(i*3))%1;g.fillStyle=i%3?'#efe6cc':'#a99878';g.fillRect(Math.round(1026+hs(i*7)*16),Math.round(264+v*v*42),i%4?1:2,1)}}})});
 // Nacht: Rollladen, durch den es von innen sticht; Licht aus dem Tresor auf den Stufen
 var ql=[F.x,F.y,F.w,F.h],rl=streifen(ql,3,function(g,k){for(var y=0;y<F.h;y+=5){var c=shade('#5d6a62',.85+.25*hs(y));R(g,F.x,F.y+y,F.w,5,O);R(g,F.x,F.y+y,F.w,4,c);R(g,F.x,F.y+y,F.w,1,shade(c,1.4))}[[8,20],[40,40]].forEach(function(p){R(g,F.x+p[0],F.y+p[1],3,2,O)});R(g,F.x+2,F.y+14,F.w-4,23,O);R(g,F.x+3,F.y+15,F.w-6,21,'#e9dcb6');['zu1','zu2','zu3'].forEach(function(s,i){klein(g,H.t(s),F.x+F.w/2,F.y+17+i*6,i===2?'#a02a1c':'#2f1c0e')});
   if(k)klinge(g,F.x+29,F.y+42,k===1?5:12,4,k===2)},null,true),nl=H.blatt(100,96);H.bau(function(){var g=nl.getContext('2d');g.translate(-1057,-272);g.save();g.beginPath();tresorRaum(g,function(y,x,w){g.rect(x,y,w,1)});g.clip();for(var i=0;i<6;i++)al(g,.09,function(){oval(g,MX,300,34-i*5,34-i*5,'#ff9a30')});g.restore();for(i=0;i<20;i++)al(g,.24*(1-i/22),function(){R(g,MX-20-i*1.4,345+i,41+i*2.8,1,'#ffb850')})});
 jobs.push(function(){H.teil({id:'laden',rang:1,fps:6,rect:{x:F.x,y:F.y,w:F.w,h:F.h},male:function(g,t){if(!H.nacht())return;var u=t%8.3,k=u>6?(u<6.15?1:u<6.9?2:u<7?1:u<7.3?2:0):0;g.drawImage(rl,k*F.w,0,F.w,F.h,F.x,F.y,F.w,F.h)}});
  H.teil({id:'licht',rang:2,fps:6,rect:{x:1057,y:272,w:100,h:96},male:function(g,t){if(!H.nacht())return;var a=g.globalAlpha;g.globalAlpha=a*(.75+.25*Math.sin(t*7)*Math.sin(t*3.1));g.drawImage(nl,1057,272);g.globalAlpha=a}})});
 H.bau(function(){jobs.forEach(function(f){f()});if(BASIS){BASIS.width=0;BASIS=B=null}})}

var da=G.melde({id:'armoury',masse:M,raum:RAUM,vorn:VORN,leben:leben,stand:function(){return ANZ},
 schilder:['bank','erste','klein','tragend1','tragend2','wert','kurs','schwerter','maenner','einzahlung1','einzahlung2','schalter','zinsen','regeln','regel1','regel2','regel3','matte','marmor1','marmor2','geschenk1','geschenk2','abgang','zu1','zu2','zu3']});
// Antippfläche folgt dem Schwert, der Fahne und der Kurstafel, der Anker (Name, Sprechblase) sitzt über dem Giebel; Grundfläche, Tür und Wege bleiben
(function(){var o=da&&L4.ortVon('armoury');if(!o)return;o.poly=[983,364,983,228,1000,136,1016,136,1018,64,1066,64,1062,112,1106,112,1108,106,1144,108,1146,126,1199,126,1218,228,1218,364];o.box={x:983,y:64,w:235,h:300};o.anker={x:1101,y:104}})();
})(typeof self!=='undefined'?self:this);
