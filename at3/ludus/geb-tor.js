// WAS DIE DATEI TUT: Das neue Haus Gate to the World (GEBAEUDE_FAHRPLAN.md, Schritt GB12): das Tor, das mitzählt. Zwei ungleiche Türme, dazwischen ein Fallgitter als Gebiss, darüber eine große Glocke mit Sprung.
// · raum = offene Wachstube im linken Turm (Würfel, Wettliste, Suppe, Schlüssel, Helm ohne Wache). vorn = Türme, Bogen, Dächer, Schilder. Der Torbogen ist wirklich offen (durchsichtig, 766 bis 836):
//   Figuren im Durchgang (Fuß unter 1376) laufen hinter Bogen und Zähnen, davor stehende davor. Durchgang, Mauer, Sperrflächen und Missionstafel bleiben, wie sie sind.
// · Groß (auch in der Übersicht): nur die Glocke. Sie holt aus, bleibt am Pfosten hängen (DONK) und fällt zurück.
// · Klein: Das Gebiss fällt ein Stück, sobald jemand durchgeht (L4.figuren im Durchgang, sonst alle 17 s von selbst), das Gegengewicht (der Sack „Last Guard“) steigt, die Winde holt beides Zahn für Zahn zurück, Staub.
//   Zählbrett klappt um, Wettliste, Würfel, Suppe, halbmaste Fahne, Laternen, Schild am Haken, Zettel aus dem Kasten „Last Words“, Wegweiser. Nachts klappern die Zähne vor Kälte, in der Wachstube brennt Licht, und vom Namen leuchtet nur noch „ate the world“.
// · Zahlen: Out und Back zählen Gladiatoren aus den echten Zügen (Ereignis at3:mission aus missionen.js, Hunde nicht) seit dem Öffnen des Spiels („This Shift“); Late = Out weniger Back. Ohne Weltkern stehen dort Wörter.
// Texte sprache/geb-tor-en.json. Nichts im Spielstand, kein Spielzufall. Notausschalter ?gb12=0.
(function(root){
'use strict';
var G=root.L4GEB,L4=root.L4,Z=G&&G.werk;if(!G||!Z)return;
var R=Z.R,al=Z.al,oval=Z.oval,linie=Z.linie,klein=Z.klein,kleinB=Z.kleinB,brett=Z.brett,shade=Z.shade,hs=Z.hs,O='#1f1710',TAU=Math.PI*2;
var M={x:660,y:1128,w:288,h:254,fy:1376,fuss:{x:700,y:1320,w:202,h:56}};
var FY=1376,BL=766,BR=836,CX=801,BK=1312,BOR=35;      // Bogen: links, rechts, Mitte, Kämpferhöhe, Radius
var LT=[700,766],RT=[836,902],GOLD=['#d9ab3c','#8e6a22','#fbe39a'],STAHL=['#97a4a8','#5d6a70','#dfe9ea','#3c464b'],BEIN=['#f3e8c6','#cdb884','#fffbe6'];
var BASIS=null;
function gross(g,s,cx,y,f,c){g.save();g.translate(Math.round(cx-kleinB(s)*f/2),y);g.scale(f,f);klein(g,s,0,0,c,'left');g.restore()}
function tafel(g,cx,y,L,F,c,s,b){var w=0;L.forEach(function(z){w=Math.max(w,kleinB(z))});w=b||w+8;brett(g,Math.round(cx-w/2),y,w,L.length*7+3,c,s);L.forEach(function(z,i){klein(g,z,cx+1,y+2+i*7,F[i])});return w}
function bogenY(x){var d=x+.5-CX;return Math.round(BK-Math.sqrt(Math.max(0,BOR*BOR-d*d)))}
function nagel(g,x,y){R(g,x,y,2,2,O);R(g,x,y,1,1,STAHL[0])}

// ── Mauerwerk: Steine mit eigener Farbe, heller Oberkante, dunkler Fuge ──
// GB14: mit einer Pause je Lage; stein() malt alles auf einmal
function stein(g,x0,y0,x1,y1,P,h,s,lo){var r=steinG(g,x0,y0,x1,y1,P,h,s,lo);while(!r.next().done);}
function* steinG(g,x0,y0,x1,y1,P,h,s,lo){var y,r=0,x,w,c,a,e;R(g,x0,y0,x1-x0,y1-y0,P[3]);for(y=y0;y<y1;y+=h,r++){x=x0-(r&1?5:0)-hs(r+s)*3|0;for(var i=0;x<x1;i++){w=9+hs(i*3.1+r*7.7+s)*8|0;a=Math.max(x0,x);e=Math.min(x1,x+w-1);if(e-a>1){var k=hs(i*5.3+r*2.9+s),H=Math.min(h-1,y1-y);
  if(k<(lo||.03)){R(g,a,y,e-a,H,'#2a2220')}else{c=shade(P[(k*3)|0],.86+.26*hs(i+r*13+s));R(g,a,y,e-a,H,c);R(g,a,y,e-a,1,shade(c,1.22));R(g,a,y+H-1,e-a,1,shade(c,.8));if(hs(k*91)>.75)R(g,a+2+hs(k*7)*(e-a-4),y+2,2,1,shade(c,.7))}}x+=w}yield}}
var LILA=['#8d86a0','#7b7490','#9c94ac','#4a4458'],ZIEGEL=['#b4563c','#9c4632','#c56a48','#542820'],SAND=['#d2c6a2','#c0b28c','#ddd2b2','#6a6046'];
function rund(g,x0,x1,y0,y1){for(var i=0;i<7;i++){al(g,.05+.02*i,function(){R(g,x1-i-1,y0,1,y1-y0,'#0c0814');});if(i<4)al(g,.16-.04*i,function(){R(g,x0+i,y0,1,y1-y0,'#fff4d8')})}}

// ══════ Raum: die Wachstube ohne Wache ══════
var ST={x0:706,x1:746,y0:1306,y1:1375};
function stubeY(x){var d=(x+.5-726)/20;return Math.round(ST.y0+9-9*Math.sqrt(Math.max(0,1-d*d)))}
function liste(g,k,H){var x=709,y=1313;R(g,x-1,y-1,20,33,O);for(var i=0;i<32;i++){var d=k&&i>13?Math.round(Math.sin((i-13)*.16+k*1.7)*(i-13)*.13):0;R(g,x+d,y+i,18,1,i===0?'#fffbe6':i>28&&k?'#d6c79c':'#efe2bc');if(d>0)R(g,x-1,y+i,d,1,'#4a3422')}
 klein(g,H.t('wette0'),x+9,y+2,'#a02a1c');R(g,x+2,y+8,14,1,'#a02a1c');['wette1','wette2','wette3'].forEach(function(n,i){var d=k&&i?Math.round(Math.sin(i*1.4+k*1.7)):0;klein(g,H.t(n),x+9+d,y+10+i*6,'#3a2818');if(i===2)R(g,x+1+d,y+24,16,1,'#c0281c')});R(g,x+8,y-2,2,2,'#b8322a')}
function wuerfel(g,x,y,n){R(g,x-1,y-1,7,7,O);R(g,x,y,5,5,'#f7f0da');R(g,x,y+4,5,1,'#c9bb94');if(n===0){R(g,x+1,y+1,3,2,O);R(g,x+2,y+3,1,1,O);R(g,x+2,y+1,1,1,'#f7f0da')}else if(n===1)R(g,x+2,y+2,1,1,'#b8322a');else{R(g,x+1,y+1,1,1,O);R(g,x+3,y+3,1,1,O);if(n>2){R(g,x+3,y+1,1,1,O);R(g,x+1,y+3,1,1,O)}}}
function schale(g,k){var x=737,y=1349;oval(g,x,y+2,7,4,O);oval(g,x,y+2,6,3,'#a8582c');R(g,x-6,y,13,2,'#c9743c');oval(g,x,y,5,1,'#7a9a3a');if(k===1)oval(g,x-1,y,2,1,'#b4cc5a');if(k===2){oval(g,x-1,y-1,2,2,O);oval(g,x-1,y-1,1,1,'#fffbe6');R(g,x-1,y-1,1,1,O)}if(k===3)R(g,x-3,y-1,1,1,'#d8ea8a');linie(g,x+3,y,x+7,y-7,O,2);linie(g,x+3,y,x+6,y-7,'#c09258',1)}
var RAUM=[
 function*(g){R(g,ST.x0-2,ST.y0-2,ST.x1-ST.x0+4,ST.y1-ST.y0+3,'#1a120e');yield* steinG(g,ST.x0,ST.y0,ST.x1,1364,['#6a5238','#5c462e','#775c3e','#33241a'],7,9);al(g,.45,function(){R(g,ST.x0,ST.y0,40,9,'#0d0806')});al(g,.25,function(){R(g,ST.x0,ST.y0+9,40,7,'#0d0806')})},
 function(g){      // Speer ohne Besitzer, Schlüsselbrett (ein Schlüssel ist ein Knochen), Hocker mit Helm: die Wache fehlt
  linie(g,744,1364,741,1312,'#8c6740',2);R(g,732,1319,13,2,O);R(g,733,1319,11,1,'#b98a54');[[734,0],[738,1],[742,2]].forEach(function(p){R(g,p[0],1321,1,3,GOLD[0]);if(p[1]===1){R(g,p[0]-1,1324,3,2,BEIN[0]);R(g,p[0],1326,1,5,BEIN[0]);R(g,p[0]-1,1331,3,2,BEIN[1])}else{oval(g,p[0],1325,1,1,GOLD[0]);R(g,p[0],1327,1,5,GOLD[0]);R(g,p[0]+1,1330,1,2,GOLD[0])}});
  oval(g,737,1340,5,5,O);oval(g,737,1340,4,4,STAHL[0]);R(g,734,1340,8,4,O);R(g,735,1340,6,3,STAHL[1]);R(g,736,1341,1,1,O);R(g,739,1341,1,1,O);R(g,737,1333,1,3,'#b8322a')},
 function(g,H){liste(g,0,H)},
 function(g,H){      // Theke mit Würfeln und Suppe
  R(g,ST.x0,1351,40,5,O);R(g,ST.x0,1352,40,3,'#c08a52');R(g,ST.x0,1352,40,1,'#eec48a');for(var x=ST.x0,i=0;x<ST.x1;x+=8,i++){R(g,x,1356,7,19,shade('#8a5a34',.85+.25*hs(i*3)));R(g,x,1356,1,19,'#b57c4a')}
  brett(g,ST.x0+2,1358,36,15,'#efe2bc',31);klein(g,H.t('mittag1'),727,1360,'#3a2818');klein(g,H.t('mittag2'),727,1366,'#a02a1c');wuerfel(g,711,1346,0);wuerfel(g,720,1346,0);schale(g,0)}
];

// ══════ Türme, Bogen, Dächer ══════
function spitzdach(a,b){return function(g){for(var r=a;r<b;r++){var y=1146+r*7,q=(r+1)/10,w=4+Math.round(34*Math.pow(q,.82)),cx=733+Math.round((1-q)*(1-q)*-15);for(var x=cx-w-(r&1)*3;x<cx+w;x+=8){var k=hs(r*31+x*1.7),v=(x-cx)/w,c=shade(k>.9?'#9a5a2c':'#c8922c',(.8+.28*k)*(1.1-.32*v)),l=7+(hs(r*7+x)*4|0);if(k<.05){R(g,x,y,8,7,'#1a120e');R(g,x+1,y+4,6,1,'#5d4028');continue}
   R(g,x-1,y,9,l+1,O);R(g,x,y,7,l,c);R(g,x,y,7,1,shade(c,1.3));R(g,x,y+l-1,7,1,shade(c,.7));if(k>.6)R(g,x+2+k*3,y+2,1,l-3,shade(c,.78))}}}}
function zinnen(g){[[834,1228,13,12],[850,1231,11,9],[865,1227,13,13],[892,1229,12,11]].forEach(function(z,i){R(g,z[0]-1,z[1]-1,z[2]+2,z[3]+2,O);stein(g,z[0],z[1],z[0]+z[2],z[1]+z[3],ZIEGEL,6,i*7+3);R(g,z[0],z[1],z[2],1,'#e08a64')});      // zwischen 878 und 892 fehlt eine Zinne: dort liegt jetzt ein Kissen
 oval(g,885,1236,6,4,O);oval(g,885,1236,5,3,'#c04a7a');R(g,882,1234,4,1,'#ee8ab0')}
var VORN=[
 function(g){      // Linker Turm: hoch, lila Stein, Fuß verbreitert
  R(g,LT[0]-1,1212,67,94,O);R(g,LT[0]-1,1305,6,72,O);R(g,ST.x1,1305,20,72,O);stein(g,LT[0],1212,LT[1],1305,LILA,7,3)},
 function(g){stein(g,LT[0],1305,ST.x0-2,FY,LILA,7,5);stein(g,ST.x1+2,1305,LT[1],FY,LILA,7,6);for(var x=ST.x0-2;x<ST.x1+2;x++){var y=x<ST.x0||x>=ST.x1?1316:stubeY(x);if(y>1305)R(g,x,1305,1,y-1305,Math.floor((x-704)/6)&1?'#b9b0c8':'#a49bb6');R(g,x,y,1,1,O)}R(g,ST.x0-2,1312,2,64,O);R(g,ST.x1,1312,2,64,O)},
 function(g){rund(g,LT[0],LT[1],1212,1305);rund(g,LT[0],ST.x0-2,1305,FY);R(g,LT[0]-3,1370,8,7,O);stein(g,LT[0]-2,1371,ST.x0-2,FY,LILA,5,8);
  // Fenster der Wachstube oben, vergittert, damit niemand hineinwill
  R(g,712,1222,17,21,O);R(g,714,1224,13,17,'#17101c');[716,720,724].forEach(function(x){R(g,x,1224,1,17,STAHL[1])});R(g,711,1242,19,3,O);R(g,712,1242,17,2,'#c0b6cc')},
 function(g){      // Rechter Turm: gedrungen, Backstein, mit Brettern geflickt
  R(g,RT[0]-1,1238,68,139,O);stein(g,RT[0],1238,RT[1],1306,ZIEGEL,6,11)},function(g){stein(g,RT[0],1306,RT[1],FY,ZIEGEL,6,14)},
 function(g){rund(g,RT[0],RT[1],1238,FY);zinnen(g);R(g,RT[0]-3,1237,72,4,O);R(g,RT[0]-2,1238,70,2,'#d27a56')},
 function(g){      // Mittelstück mit durchsichtigem Bogen, Bogensteine sind Backenzähne
  R(g,BL,1240,BR-BL,72,O);stein(g,BL,1241,BR,1312,SAND,7,21)},
 function(g){for(var x=BL;x<BR;x++){var y=bogenY(x);g.clearRect(x,y,1,FY-y+1);R(g,x,y,1,Math.min(6,FY-y),'#2e251c');R(g,x,y-1,1,2,O)}
  for(var i=0;i<11;i++){var a=Math.PI+(i+.5)*Math.PI/11,cx=CX+Math.cos(a)*39,cy=BK+Math.sin(a)*39,c=i%4===1?'#e9dcb4':'#d6c79e';oval(g,cx,cy,5,4,O);oval(g,cx,cy,4,3,c);R(g,cx-2,cy-2,3,1,'#fffbe6')}},
 function(g){      // Zahnstümpfe unten an den Pfosten: der Durchgang 784 bis 824 bleibt frei
  [[767,9,11],[776,6,7],[826,9,9]].forEach(function(z,i){R(g,z[0]-1,FY-z[2]-1,z[1]+1,z[2]+2,O);for(var y=0;y<z[2];y++){var e=y<2?1:0;R(g,z[0]+e,FY-z[2]+y,z[1]-1-2*e,1,y<2?BEIN[2]:BEIN[i===1?1:0])}});R(g,BL,FY-3,16,4,'#a83e46');R(g,825,FY-3,11,4,'#a83e46');R(g,BL,FY-3,16,1,'#d8707a');R(g,825,FY-3,11,1,'#d8707a')},
 spitzdach(0,4),spitzdach(4,7),spitzdach(7,10),
 function(g){for(var x=694;x<768;x+=1)if(hs(x*1.3)>.15)al(g,.4,function(){R(g,x,1223+(hs(x)*3|0),1,2,'#120c18')});oval(g,718,1143,4,4,O);oval(g,718,1143,3,3,GOLD[0]);R(g,716,1141,2,2,GOLD[2]);
  R(g,744,1178,12,10,O);R(g,745,1179,10,8,'#7a9aa8');R(g,745,1179,10,1,'#b8d0d8');nagel(g,746,1181);nagel(g,752,1184)},      // Knauf, Blechflicken
 function(g){      // Glockenstuhl: zwei Pfosten, Balken, zerrupftes Dächlein
  Z.pfosten(g,764,1172,1246,6,2,0);Z.pfosten(g,832,1172,1246,6,5,0);linie(g,770,1200,780,1184,O,4);linie(g,771,1200,780,1185,'#8c6740',2);linie(g,832,1200,822,1184,O,4);linie(g,831,1200,822,1185,'#8c6740',2);
  for(var r=0;r<3;r++){var w=[18,31,45][r],y=1152+r*6;for(var x=CX-w;x<CX+w;x+=8){var k=hs(r*17+x),c=shade(k>.8?'#8a5a34':'#4f7d4a',.82+.32*k),l=6+(hs(x*3+r)*4|0);if(k<.06){R(g,x,y,7,5,'#16100c');continue}R(g,x-1,y-1,9,l+2,O);R(g,x,y,7,l,c);R(g,x,y,7,1,shade(c,1.35))}}},
 function(g,H){brett(g,CX-43,1171,87,10,'#e4cfa0',61);klein(g,H.t('glocke'),CX+1,1173,'#8e231d');
  R(g,824,1214,14,2,STAHL[2]);R(g,824,1216,14,1,STAHL[1]);R(g,838,1211,2,8,GOLD[0]);R(g,840,1213,7,4,'#7a3a2a');R(g,847,1213,2,4,GOLD[0])},      // Schwert im rechten Pfosten: daran bleibt sie hängen
 function(g,H){      // Namensbrett
  var w=2*kleinB(H.t('name'))+12;brett(g,CX-w/2,1243,w,16,'#27365a',71);R(g,CX-w/2+2,1245,w-4,1,GOLD[1]);R(g,CX-w/2+2,1256,w-4,1,GOLD[1]);gross(g,H.t('name'),CX+1,1247,2,'#0f1628');gross(g,H.t('name'),CX,1246,2,GOLD[2]);
  var a=H.t('gruss1'),b=H.t('gruss2'),q=kleinB(a)+kleinB(b)+4,x=836-q;brett(g,x-4,1261,q+8,9,'#efe2bc',43);klein(g,a,x,1263,'#2f1c0e','left');klein(g,b,x+kleinB(a)+4,1263,'#b8322a','left')},
 function(g,H){tafel(g,733,1284,[H.t('bon1'),H.t('bon2')],['#2f1c0e','#a02a1c'],'#d2ae70',52);
  // Kratzstriche der Heimkehrer an der Wand: weit unten, wo man noch kriechen konnte
  for(var i=0;i<5;i++)R(g,751+i*2,1360-(i===4?1:0),1,i===4?3:6,'#d8d0e4')},
 function(g,H){var y=1262;R(g,840,y-1,59,43,O);R(g,841,y,57,41,'#5e4630');R(g,841,y,57,1,'#a07a4c');klein(g,H.t('schicht'),870,y+2,'#f3e2b8');zahlFeld(g,null,1);nagel(g,842,y+2);nagel(g,895,y+2)},
 function(g,H){      // Kasten für letzte Worte
  brett(g,844,1310,54,16,'#efe2bc',83);klein(g,H.t('worte1'),872,1312,'#2f1c0e');klein(g,H.t('worte2'),872,1319,'#a02a1c');R(g,855,1328,32,21,O);R(g,856,1329,30,19,'#3f7a5a');R(g,856,1329,30,1,'#7ab890');R(g,884,1330,2,18,'#285440');R(g,860,1334,22,4,O);R(g,861,1335,20,2,'#0a0806');nagel(g,870,1342);R(g,869,1344,4,2,GOLD[0])},
 function(g,H){tafel(g,855,1355,[H.t('zaehne1'),H.t('zaehne2')],['#f5ecd0','#f3c95a'],'#8e231d',22);
  // Zahnbürste: ein Besen, dem man die Arbeit ansieht
  linie(g,891,1374,894,1340,O,4);linie(g,892,1374,895,1340,'#c09258',2);R(g,889,1328,11,14,O);for(var i=0;i<9;i++)R(g,890+i,1329+(hs(i)*3|0),1,12,i&1?'#f5ecd0':'#8ac4d4');R(g,891,1332,3,2,'#c4452f');brett(g,877,1366,24,9,'#d2ae70',19);klein(g,H.t('buerste'),889,1368,'#2f1c0e')},
 function(g,H){R(g,889,1130,4,108,O);R(g,890,1131,2,106,'#b98a54');R(g,890,1131,1,106,'#e8c48a');oval(g,891,1131,3,3,O);oval(g,891,1131,2,2,GOLD[0]);R(g,893,1134,1,50,'#cdb27a');tafel(g,906,1208,[H.t('mast1'),H.t('mast2')],['#f5ecd0','#e8b43a'],'#3a3048',37)},
 function(g,H){      // Zollkasten rechts vor der Mauer
  var x=908,y=1340;R(g,x-1,y-1,33,36,O);R(g,x,y,31,34,'#a8322a');R(g,x,y,31,2,'#e0705a');R(g,x+28,y,3,34,'#701c18');[y+9,y+28].forEach(function(v){R(g,x-1,v,33,3,O);R(g,x,v,31,2,GOLD[0])});R(g,x+8,y+4,15,3,O);R(g,x+12,y+14,8,11,O);oval(g,x+15,y+17,2,2,GOLD[0]);R(g,x+15,y+18,1,5,GOLD[0]);
  tafel(g,925,1314,[H.t('zoll1'),H.t('zoll2'),H.t('passend')],['#2f1c0e','#a02a1c','#5a4a30'],'#efe2bc',66,44);
  [[904,1373,4],[941,1372,3]].forEach(function(p){oval(g,p[0],p[1],p[2],2,O);oval(g,p[0],p[1]-1,p[2]-1,1,'#efe2bc')})},      // danebengeworfene Reue
 function(g){      // Ausleger für das Schild rechts, Laternenhaken links
  R(g,901,1262,42,4,O);R(g,901,1263,41,2,'#7d5834');linie(g,902,1276,914,1265,O,3);linie(g,903,1276,914,1266,'#8c6740',1);laterne(g,696,1296);laterne(g,906,1294)},
 function(g,H){      // Wegweiser links: zwei Wege, ein Ziel
  Z.pfosten(g,682,1300,1375,5,3,2);brett(g,668,1350,30,9,'#c4a06a',91);klein(g,H.t('weg1'),684,1352,'#2f1c0e');for(var i=0;i<5;i++)R(g,667-i+3,1350+i,1,9-2*i,'#c4a06a');oval(g,690,1373,8,2,'#3f5a28')},
 function basis(g){var c=L4._leinwand(M.w,M.h);c.getContext('2d').drawImage(g.canvas,0,0);BASIS=c},
 function(g,H){gebiss(g,0,true);sack(g,0,H);wegschild(g,0,H)}      // Ruhelage: vollständig auch ohne kleine Teile
];
function laterne(g,x,y){R(g,x-4,y,9,2,O);R(g,x,y-4,1,4,O);R(g,x-5,y+2,11,15,O);R(g,x-4,y+3,9,2,STAHL[1]);R(g,x-3,y+5,7,9,'#e8a03a');R(g,x-1,y+8,3,5,'#fff0b0');R(g,x-4,y+14,9,2,STAHL[1])}

// ══════ Bewegtes, gemalt ══════
// Gebiss: Eisenplatte, Zahnfleisch, acht Zähne; d = so tief gefallen. Nur im Bogen sichtbar
var ZAHN=[[768,8,13,0],[776,9,15,0],[785,7,12,1],[792,9,16,0],[801,8,15,2],[809,8,7,3],[817,9,14,0],[826,8,13,1]];
function gebiss(g,d,ruhe){g.save();g.beginPath();for(var x=BL;x<BR;x++){var y0=bogenY(x)+(ruhe?5:4);if(y0<1376)g.rect(x,y0,1,70)}g.clip();var y=1288+d,i;
 R(g,BL,1270,70,y-1270,'#2a3034');for(x=BL+3;x<BR;x+=8){R(g,x,1270,3,y-1270,STAHL[1]);R(g,x,1270,1,y-1270,STAHL[0])}for(i=y-7;i>1268;i-=9){R(g,BL,i,70,3,O);R(g,BL,i,70,2,STAHL[1]);for(x=BL+4;x<BR;x+=8)R(g,x,i,1,1,STAHL[2])}
 ZAHN.forEach(function(z,n){var c=z[3]===1?['#dcc36c','#a88a34','#f4e6a0']:z[3]===2?GOLD:BEIN;for(var j=-1;j<=z[2]+1;j++){var e=Math.max(0,Math.round((j-z[2]*.45)/(z[2]*.55)*(z[1]/2-1)));R(g,z[0]+e-1,y+6+j,z[1]-2*e+1,1,O)}
   for(j=0;j<=z[2];j++){e=Math.max(0,Math.round((j-z[2]*.45)/(z[2]*.55)*(z[1]/2-1)));var w=z[1]-1-2*e;if(w<1)continue;R(g,z[0]+e,y+6+j,w,1,c[0]);R(g,z[0]+e+w-1,y+6+j,1,1,c[1]);if(j<z[2]*.6)R(g,z[0]+e+1,y+6+j,1,1,c[2])}
   if(n===3){R(g,z[0]+3,y+13,3,3,'#3a2418')}if(n===6){R(g,z[0]+2,y+12,1,4,'#8a6a3a');R(g,z[0]+3,y+15,2,1,'#8a6a3a')}if(n===1)R(g,z[0]+2,y+17,4,1,'#b8322a')});
 R(g,BL,y-1,70,9,O);R(g,BL,y,70,7,'#c4525c');R(g,BL,y,70,2,'#ee929a');R(g,BL,y+6,70,1,'#8e2e38');ZAHN.forEach(function(z){R(g,z[0]+1,y+6,z[1]-3,2,'#c4525c');R(g,z[0]+z[1]-1,y+7,1,2,'#8e2e38')});
 linie(g,790,y+12,812,y+15,'#cdb27a',1);g.restore()}
// Gegengewicht: ein Sack mit Stiefeln. Steigt, wenn das Gebiss fällt
function sack(g,d,H){var x=756,y=1318-d;R(g,x,1300,2,Math.max(1,y-1300),O);R(g,x,1300,1,Math.max(1,y-1300),'#cdb27a');oval(g,x,y+16,9,13,O);oval(g,x,y+16,8,12,'#a88a5c');oval(g,x-2,y+12,4,7,'#c4a878');R(g,x-4,y,9,6,O);R(g,x-3,y+1,7,4,'#b8986a');R(g,x-4,y+4,9,2,'#8e231d');
 R(g,x-11,y+9,21,15,O);R(g,x-10,y+10,20,13,'#efe2bc');klein(g,H.t('gewicht1'),x+1,y+11,'#3a2818');klein(g,H.t('gewicht2'),x+.4,y+17,'#a02a1c');
 [[-6,0],[1,1]].forEach(function(p){R(g,x+p[0],y+27,5,7,O);R(g,x+p[0]+1,y+27,3,5,'#5e3a22');R(g,x+p[0]+(p[1]?1:-1),y+32,6,3,O);R(g,x+p[0]+(p[1]?1:0),y+32,4,2,'#7a4e2e')})}
function wegschild(g,k,H){var w=31,dy=[0,1,2,1][k],x=666;for(var i=-1;i<=w;i++){var y=1328+Math.round(dy*(i-w/2)/9);R(g,x+i,y-1,1,18,O);if(i>=0&&i<w){R(g,x+i,y,1,16,'#d2ae70');R(g,x+i,y,1,1,'#f5dca4');R(g,x+i,y+15,1,1,'#8a6a3c')}}klein(g,H.t('weg2'),x+w/2+1,1330,'#2f1c0e');klein(g,H.t('weg3'),x+w/2+1,1337,'#a02a1c');nagel(g,683,1326)}
// Glocke, einmal gerade gemalt, dann gedreht. Drehpunkt CX, 1183
var GP=1183;
function glocke(g,H){var x,y,w,c;function breit(y){var u=(y-1190)/40;return u<.12?10+u*40:u<.75?15+Math.pow((u-.12)/.63,2)*5:20+Math.pow((u-.75)/.25,1.5)*5}
 R(g,CX-4,1181,9,9,O);R(g,CX-3,1182,7,8,STAHL[1]);R(g,CX-1,1184,3,3,O);
 for(y=1188;y<1232;y++){w=Math.round(breit(Math.max(1190,Math.min(1230,y))));R(g,CX-w-1,y,2*w+3,1,O)}
 for(y=1190;y<1230;y++){w=Math.round(breit(y));for(x=-w;x<=w;x++){var v=x/w;c=v<-.8?'#8e6428':v<-.55?'#e8bc58':v<-.3?'#fbe39a':v<.2?'#cf9a3c':v<.6?'#a87628':'#76501c';R(g,CX+x,y,1,1,c)}}
 [1199,1201,1221].forEach(function(y){w=Math.round(breit(y));R(g,CX-w,y,2*w+1,1,'#6a4516')});R(g,CX-26,1227,53,3,O);R(g,CX-25,1227,51,2,'#dba844');R(g,CX-25,1227,20,1,'#fbe39a');
 al(g,.55,function(){[[-17,1210,3,6],[13,1204,3,4],[-8,1223,6,2],[16,1218,3,5]].forEach(function(p){R(g,CX+p[0],p[1],p[2],p[3],'#4f9a7a')})});
 var S=[[9,1230],[8,1226],[11,1222],[6,1217],[9,1212],[5,1207],[7,1203]];for(var i=1;i<S.length;i++){linie(g,CX+S[i-1][0]-1,S[i-1][1],CX+S[i][0]-1,S[i][1],O,i<4?3:2)}linie(g,CX+10,1222,CX+15,1219,O,1);R(g,CX+7,1227,5,4,'#120c08');
 for(i=0;i<3;i++){R(g,CX+3,1208+i*6,11,3,O);R(g,CX+4,1209+i*6,9,1,'#f0b8a0')}      // Pflaster über dem Sprung
 linie(g,CX-20,1199,CX-13,1206,'#efeade',1);linie(g,CX-20,1206,CX-12,1200,'#efeade',1);
 linie(g,CX-6,1200,CX-7,1203,'#cdb27a',1)}
function anhaenger(g,a,H){var s=H.t('neu'),b=kleinB(s)+4,x=Math.round(CX-7*Math.cos(a)-20*Math.sin(a)),y=Math.round(GP+20*Math.cos(a)-7*Math.sin(a));linie(g,x,y-2,x,y+5,'#5d4a2a',1);R(g,x-b/2-1,y+5,b+2,9,O);R(g,x-b/2,y+6,b,7,'#fffbe6');klein(g,s,x+1,y+7,'#2a6a3a')}
function kloeppel(g,a){var x=CX-Math.sin(a)*20,i;for(i=0;i<5;i++)R(g,CX+(x-CX)*i/5,1230+i,2,1,O);oval(g,x,1235,4,3,O);oval(g,x,1235,3,2,BEIN[0]);R(g,x-2,1235,1,1,O);R(g,x+1,1235,1,1,O)}      // Klöppel: ein kleiner Schädel
var WI=[-.24,-.2,-.16,-.12,-.08,-.04,0,.04,.08,.12,.16,.2,.24],GTK=11.6;
// Ablauf: ausholen, steckenbleiben am Schwert, zittern, zurückfallen, ausschwingen
function glockenLage(t){var u=((t%GTK)+GTK)%GTK,a;if(u<4)a=-Math.sin(u*2.4)*(.03+u*.05);else if(u<4.25)a=.02+(u-4)*.9;else if(u<6.4)a=.22+(Math.floor(u*11)&1&&(u<4.8||u>5.7)?.03:0);else a=.22*Math.exp(-(u-6.4)*.75)*Math.cos((u-6.4)*2.9);return Math.max(-.24,Math.min(.24,a))}
function glockenBild(t){return Math.max(0,Math.min(12,Math.round(glockenLage(t)/.04)+6))}

// ── Zählbrett ──
var RAUS=0,HEIM=0,ECHT=false,NEUZAHL=-99,STUPS=0;
function quelle(){var S=root.AT3SPIEL;return !!(S&&S.glad&&root.L4MISSION)}
function zaehle(d){if(!d||d.art==='dog-hatz'||!d.ids)return;if(d.phase==='aus')RAUS+=d.ids.length;else if(d.phase==='heim')HEIM+=d.ids.length;else return;STUPS++}
if(root.addEventListener)root.addEventListener('at3:mission',function(e){zaehle(e.detail)});
function zahlFeld(g,H,leer,seite){var y=1271;R(g,843,y,53,30,O);[0,1].forEach(function(i){R(g,844,y+1+i*15,51,13,'#1d2622');R(g,844,y+1+i*15,51,1,'#3a4a42');R(g,844,y+7+i*15,51,1,'#121815')});if(leer){R(g,850,y+5,10,1,'#d8d2bc');R(g,850,y+20,14,1,'#d8d2bc');return}
 var A,B;if(!seite){[[H.t('raus'),ECHT?H.t('zahl',{n:RAUS}):H.t('rausWort'),'#f3c95a'],[H.t('heim'),ECHT?H.t('zahl',{n:HEIM}):H.t('heimWort'),'#f0705a']].forEach(function(z,i){klein(g,z[0],847,y+5+i*15,'#d8d2bc','left');var w=kleinB(z[1]),f=ECHT&&w*2<28?2:1;gross(g,z[1],893-w*f/2,y+(f===2?3:5)+i*15,f,z[2])});return}
 if(!ECHT||!RAUS){A=H.t('ruhig1');B=H.t('ruhig2')}else if(RAUS>HEIM){A=H.t('spaet');B=H.t('zahl',{n:RAUS-HEIM})}else{A=H.t('alle1');B=H.t('alle2')}
 [A,B].forEach(function(s,i){var f=kleinB(s)*2<49?2:1;gross(g,s,870,y+(f===2?3:5)+i*15,f,i?'#f0705a':'#f5ecd0')})}

// ══════ Wer geht durch? Das Gebiss merkt es ══════
var FALL=-99,VON=0,DRIN={},LT0=-1;
function imDurchgang(f){return f&&f.sicht!==false&&f.x>BL+4&&f.x<BR-4&&f.y>1318&&f.y<1394}
function schau(t){var F=L4.figuren(),i,f,neu=false,N={};if(t<LT0-.5){FALL=-99;DRIN={}}LT0=t;for(i=0;i<F.length;i++){f=F[i];if(imDurchgang(f)){N[f.id]=1;if(!DRIN[f.id])neu=true}}DRIN=N;if(STUPS){STUPS=0;neu=true;NEUZAHL=t}if(neu&&t-FALL>1.6){VON=tiefe(t);FALL=t}
 if(t-FALL>8&&t%17<.3)FALL=t}      // niemand da: es übt
// Takt der Teile: in Ruhe seltener. Danach bleiben sie noch wach, denn L4 rundet die Zeit eines Teils auf seinen Takt ab (GB5)
var PT={};function takt(id,f){var p=PT[id],T,i;if(!p){T=G.teile();for(i=0;i<T.length;i++)if(T[i].id==='gb12-'+id)p=PT[id]=T[i]}if(p&&p.fps!==f)p.fps=f}
function wach(t){var an=t-FALL<6.2;takt('gebiss',an||G.nacht()?20:10);takt('sack',an?20:4);takt('staub',an&&t-FALL<2?15:4)}
// In der Übersicht schwingt die Glocke nur beim Hängenbleiben und Zurückfallen, mit fünf Bildern je Sekunde
function glockeFolge(t){var fern=L4.kamera().z<G.NAH,u=((t%GTK)+GTK)%GTK;if(!fern){takt('glocke',12);return glockenBild(t)}var an=u>3&&u<9.4;takt('glocke',an?4:1.2);return u>3.2&&u<8.7?glockenBild(t):6}
function tiefe(t){var u=t-FALL;if(u<0||u>5.4)return 0;if(u<.14)return Math.round(VON+(16-VON)*Math.pow(u/.14,2));if(u<.42)return Math.round(16-5*Math.sin((u-.14)/.28*Math.PI));if(u<1.5)return 16;var s=(u-1.5)/.48,n=Math.floor(s);return Math.max(0,16-n*2-(s-n<.3?0:s-n<.45?3:2))}
function klappern(t){return t%6.1<2.3&&t-FALL>5.5?(Math.floor(t*11)&1)*2:0}

function leben(H){var jobs=[];
 function streifen(q,n,male,auf){var c=H.blatt(q[2]*n,q[3]);for(var k=0;k<n;k++)(function(k){H.bau(function(){var g=c.getContext('2d');g.save();g.beginPath();g.rect(k*q[2],0,q[2],q[3]);g.clip();g.translate(k*q[2]-q[0],-q[1]);if(auf&&BASIS)g.drawImage(BASIS,M.x,M.y);male(g,k,H);g.restore()})})(k);return c}
 function teil(id,q,n,fps,rang,male,folge,o){o=o||{};var c=streifen(q,n,male,o.auf);jobs.push(function(){H.teil({id:id,gross:!!o.gross,rang:rang,fps:fps,rect:{x:q[0],y:q[1],w:q[2],h:q[3]},male:function(g,t){var k=folge(t);if(k>=0)g.drawImage(c,k*q[2],0,q[2],q[3],q[0],q[1],q[2],q[3])}})})}
 var GB=null;H.bau(function(){GB=L4._leinwand(70,64);var g=GB.getContext('2d');g.translate(35-CX,4-GP);glocke(g,H)});
 teil('glocke',[CX-36,1180,73,60],13,12,0,function(g,k,H){var a=WI[k];g.imageSmoothingEnabled=false;g.save();g.translate(CX,GP);g.rotate(-a);g.translate(-CX,-GP);kloeppel(g,-a*1.6);g.drawImage(GB,CX-35,GP-4);g.restore();anhaenger(g,a,H)},glockeFolge,{gross:true});
 teil('gebiss',[BL,1277,70,54],17,20,0,function(g,k){gebiss(g,k)},function(t){schau(t);wach(t);var d=tiefe(t);if(!d&&H.nacht())d=klappern(t);return d});
 teil('sack',[745,1300,21,54],9,20,1,function(g,k,H){sack(g,k*2,H)},function(t){return Math.min(8,Math.round(tiefe(t)/2))},{auf:true});
 teil('weg',[662,1324,37,23],4,6,8,function(g,k,H){wegschild(g,k,H)},function(t){var u=t%9.4;return u<1.6?[1,2,1,0,3,2,1,0,1,0][Math.floor(u*6)]:0},{auf:true});
 teil('liste',[707,1310,22,37],4,7,5,function(g,k,H){liste(g,k,H)},function(t){var u=t%7.7;return u<3?1+Math.floor(t*6)%3:0},{auf:true});
 teil('suppe',[729,1340,17,14],4,5,6,function(g,k){schale(g,k)},function(t){return[0,1,0,3,0,1,2,2,2,1,0,0,3,0][Math.floor(t*2.3)%14]});
 // Würfel würfeln allein. Sie fallen immer gleich
 teil('wuerfel',[708,1338,21,14],6,12,4,function(g,k){var h=[0,3,6,5,2,0][k];wuerfel(g,711+(k===2?1:0),1346-h,k?1+k%3:0);wuerfel(g,720-(k===3?1:0),1346-[0,5,3,6,1,0][k],k?1+(k+1)%3:0)},function(t){var u=(t+2)%5.3;return u<.9?1+Math.floor(u*12)%5:0},{auf:true});
 // Fahne auf halbmast: rutscht manchmal noch ein Stück tiefer
 var FW=34,FH=30,FN=8,cf=H.blatt(FW*FN,FH);for(var k=0;k<FN;k++)(function(k){H.bau(function(){var g=cf.getContext('2d');for(var i=0;i<30;i++){var o=3+Math.round(Math.sin(i*.27-k/FN*TAU)*(.4+i*.08)),h=20-(i>24?(i*7%5):0);R(g,k*FW+i,o,1,h+2,O);R(g,k*FW+i,o+1,1,h,shade(i>9&&i<19?'#efe6cc':'#3b8a86',1+.16*Math.cos(i*.27-k/FN*TAU)));if(i===22)R(g,k*FW+i,o+12,1,5,'#c4452f')}for(i=0;i<5;i++){R(g,k*FW+11+i,8+i*2+Math.round(Math.sin((11+i)*.27-k/FN*TAU)),2,2,'#b8322a');if(i!==2)R(g,k*FW+15-i,8+i*2+Math.round(Math.sin((15-i)*.27-k/FN*TAU)),2,2,'#b8322a')}})})(k);
 jobs.push(function(){H.teil({id:'fahne',rang:2,fps:10,rect:{x:892,y:1160,w:36,h:44},male:function(g,t){var u=t%14.3,s=u<9?0:u<9.3?(u-9)*30:u<11.5?9:Math.max(0,9-(u-11.5)*4);g.drawImage(cf,(Math.floor(t*9)%FN)*FW,0,FW,FH,893,1162+Math.round(s),FW,FH)}})});
 // Laternen
 [[696,1296],[906,1294]].forEach(function(p,i){teil('licht'+i,[p[0]-3,p[1]+5,7,9],4,7,7,function(g,k){R(g,p[0]-3,p[1]+5,7,9,['#e8a03a','#d8882c','#f0b04a','#dc9234'][k]);var h=[5,7,6,4][k];R(g,p[0]-1+(k===3?1:0),p[1]+14-h,3,h,'#fff0b0')},function(t){return[0,1,2,0,3,1,2,3][Math.floor(t*7+i*3)%8]})});
 // Schild am Haken
 teil('risiko',[901,1264,45,36],5,9,3,function(g,k,H){var c=L4._leinwand(42,27),q=c.getContext('2d'),d=k-2,x;q.translate(-902,-1269);brett(q,904,1271,38,23,'#8e231d',29);klein(q,H.t('risiko1'),924,1273,'#f5ecd0');klein(q,H.t('risiko2'),924,1280,'#f5ecd0');klein(q,H.t('risiko3'),924,1287,'#f3c95a');[909,936].forEach(function(x){R(g,x,1266,1,7,STAHL[1])});for(x=0;x<42;x++)g.drawImage(c,x,0,1,27,902+x,1269+Math.round((x-21)*d/14),1,27)},function(t){return Math.max(0,Math.min(4,Math.round(2+2.2*Math.sin(t*1.9)*(.45+.55*Math.sin(t*.41+1)))))});
 // Letzte Worte: Zettel kommt heraus, wird gelesen, wird verschluckt
 teil('worte',[858,1333,26,15],7,8,5,function(g,k,H){if(!k)return;var h=[0,3,6,9,9,6,3][k],s=H.t('autsch'),w=kleinB(s)+4;R(g,871-w/2-1,1336,w+2,h+1,O);R(g,871-w/2,1336,w,h,'#fffbe6');g.save();g.beginPath();g.rect(860,1336,24,h);g.clip();klein(g,s,871,1336+h-7,'#a02a1c');g.restore()},function(t){var u=(t+4)%8.9;return u<.4?1+Math.floor(u*8):u<4?4:u<4.4?5+Math.min(1,Math.floor((u-4)*6)):0},{auf:true});
 // Zählbrett: vorn Out und Back, hinten der Kommentar
 var cz=[H.blatt(53,30),H.blatt(53,30)],stand='';
 function malZahl(){ECHT=quelle();var s=[ECHT,RAUS,HEIM].join();if(s===stand)return;stand=s;cz.forEach(function(c,i){var g=c.getContext('2d');g.save();g.translate(-843,-1271);zahlFeld(g,H,0,i);g.restore()})}
 H.bau(malZahl);
 jobs.push(function(){H.teil({id:'zahl',rang:0,fps:12,rect:{x:843,y:1271,w:53,h:30},male:function(g,t){malZahl();var n=t-NEUZAHL,u=n>=0&&n<9?n:t%9.6,s=u<5.6?0:u<9.2?1:0,f=u<5.6?1:u<6?Math.abs(1-(u-5.6)*5):u<9.2?1:u<9.6?Math.abs(1-(u-9.2)*5):1;if(u>=5.6&&u<5.8)s=0;if(u>=9.2&&u<9.4)s=1;
   if(f<1){g.fillStyle=O;g.fillRect(843,1271,53,30)}var h=Math.max(1,Math.round(15*f));for(var i=0;i<2;i++)g.drawImage(cz[s],0,i*15,53,15,843,1271+i*15+((15-h)>>1),53,h)}})});
 // Staub und DONK
 jobs.push(function(){H.teil({id:'staub',rang:3,fps:15,rect:{x:762,y:1296,w:78,h:46},male:function(g,t){var u=t-FALL-.12;if(u<0||u>1.1)return;for(var i=0;i<16;i++){var s=hs(i*3.3),x=769+s*62+(hs(i)-.5)*u*16,y=1300+hs(i*7)*8+u*(14+hs(i*5)*14);g.fillStyle=i%3?'#d8cbb0':'#9a8a70';g.fillRect(Math.round(x),Math.round(y),u<.5?3:2,u<.6?2:1)}}});
  H.teil({id:'donk',rang:4,fps:12,rect:{x:826,y:1184,w:36,h:42},male:function(g,t){var u=((t%GTK)+GTK)%GTK-4.25,i;if(u<0||u>1.5)return;if(u<.4)for(i=0;i<8;i++){var a=-1.4+i*.4,r=4+u*32;g.fillStyle=i&1?'#fff0b0':'#f09a2c';g.fillRect(Math.round(838+Math.cos(a)*r*.7),Math.round(1212+Math.sin(a)*r*.7),2,2)}var y=Math.round(1202-Math.min(1,u*1.6)*12),s=H.t('donk');[[-1,0],[1,0],[0,-1],[0,1]].forEach(function(o){klein(g,s,846+o[0],y+o[1],O)});klein(g,s,846,y,'#fbe39a')}})});
 // Nacht: Licht in der Wachstube und im Fenster
 var cn=H.blatt(66,160);H.bau(function(){var g=cn.getContext('2d');g.translate(-700,-1216);al(g,.2,function(){R(g,ST.x0,ST.y0+8,40,38,'#ffb040')});for(var i=5;i>0;i--)al(g,.09,function(){oval(g,726,1338,i*4-1,i*5,'#ffc860')});R(g,714,1224,13,17,'#f0a83c');R(g,717,1228,7,11,'#ffe08a');[716,720,724].forEach(function(x){R(g,x,1224,1,17,'#3a2418')});R(g,729,1343,3,8,O);R(g,730,1345,1,6,'#fffbe6');R(g,729,1341,2,4,'#ffd870')});
 // Nachts leuchten nur noch die Buchstaben, die die Wahrheit sagen
 function schrift(g,k,H){var s=H.t('name'),x=CX-kleinB(s),i;R(g,733,1244,136,14,'#141c34');R(g,735,1245,132,1,GOLD[1]);R(g,735,1256,132,1,GOLD[1]);for(i=0;i<s.length;i++){var an=!k||!(i===0||i===5||i===6);if(an)gross(g,s[i],x+kleinB(s[i])-1,1246,2,'#8a4a14');gross(g,s[i],x+kleinB(s[i]),1246,2,an?'#ffe88a':'#2c3a60');x+=2*kleinB(s[i])+2}}
 teil('leuchtschrift',[733,1243,136,16],2,8,1,schrift,function(t){if(!H.nacht())return -1;var u=t%8.6;return u<1.1||u>1.3&&u<1.4||u>1.7&&u<1.8?0:1},{auf:true});
 jobs.push(function(){H.teil({id:'nacht',rang:1,fps:5,rect:{x:700,y:1216,w:66,h:160},male:function(g,t){if(!H.nacht())return;var a=g.globalAlpha;g.globalAlpha=a*(.82+.18*Math.sin(t*3.1)*Math.sin(t*5.7));g.drawImage(cn,700,1216);g.globalAlpha=a}});
  H.teil({id:'nachtschein',rang:2,fps:5,rect:{x:680,y:1286,w:246,h:36},male:function(g,t){if(!H.nacht())return;var a=g.globalAlpha,f=1+.14*Math.sin(t*6.3)*Math.sin(t*2.1);g.globalAlpha=a*.13*f;[[696,1306],[906,1304]].forEach(function(p){oval(g,p[0],p[1],15,15,'#ffc050');oval(g,p[0],p[1],10,10,'#ffc050')});g.globalAlpha=a}})});
 H.bau(function(){jobs.forEach(function(f){f()});if(BASIS)BASIS.width=0;BASIS=null})}

var da=G.melde({id:'gate',masse:M,raum:RAUM,vorn:VORN,leben:leben,
 schilder:['name','gruss1','gruss2','glocke','neu','donk','risiko1','risiko2','risiko3','schicht','raus','heim','rausWort','heimWort','spaet','ruhig1','ruhig2','alle1','alle2','zahl','bon1','bon2','mittag1','mittag2','suppe','wette0','wette1','wette2','wette3','gewicht1','gewicht2','zoll1','zoll2','passend','worte1','worte2','autsch','zaehne1','zaehne2','buerste','mast1','mast2','weg1','weg2','weg3']});
// Antippfläche und Anker (Name, Sprechblase) reichen jetzt bis Dach und Glocke; Grundfläche, Tür und Wege bleiben
(function(){var o=da&&L4.ortVon('gate');if(!o)return;o.poly=[644,1391,644,1282,700,1282,700,1220,694,1212,714,1144,766,1152,844,1152,844,1230,902,1230,902,1262,957,1262,957,1391];o.box={x:644,y:1144,w:313,h:247};o.anker={x:801,y:1150}})();
root.L4TORHAUS={M:M,ZAHN:ZAHN,GTK:GTK,da:da,tiefe:tiefe,schau:schau,imDurchgang:imDurchgang,glockenBild:glockenBild,bogenY:bogenY,zaehle:zaehle,stand:function(){return{raus:RAUS,heim:HEIM,echt:ECHT,fall:FALL}}};      // Tests und Werkzeuge
})(typeof self!=='undefined'?self:this);
