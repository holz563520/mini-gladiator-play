// WAS DIE DATEI TUT: Das neue Haus Ludus (GEBAEUDE_FAHRPLAN.md, Schritt GB8), self.L4GEBLUDUS nur für Tests. Billigster Wohnraum mit schönster Fassade: unten Stall, oben hat der Lanista für sich angebaut.
// · Schiefer Turm aus Anbauten: Strohhaus, darauf Bretterbude (Kochtopf, Tür ins Nichts), darauf Zelt, ganz oben ein goldenes Zimmer mit Balkon. Leitern statt Treppen.
// · Innen (RAUM, TURMRAUM) und Vorderseite (VORN, TURMVORN) getrennt: Strohlager, halbe Stalltür mit Leiter, Stützen unter dem Turm, Lot mit Skala.
// · Eine Uhr (ablauf) treibt alles: Der Essenskorb fährt voll hinauf, sein Gewicht zieht den Turm nach links, oben wird geschmatzt und Knochen fliegen, dann fällt der Korb leer herunter und der Turm schwingt zurück.
//   Der Turm (großes Teil, auch in der Übersicht) ist EIN Bild, das in waagrechten Streifen versetzt wird; NEIGE ist die zuletzt gemalte Neigung, alles am Turm hängt daran (vers).
//   Bis er angemeldet ist, steht er als festes Bild gb8-turm da. Nachts ruht der Korb, dafür wird oben der Nachttopf geleert (Do Not Look Up).
// · Der Lanista ist nur die Originalfigur auf dem Feld: oben sieht man nie jemanden, nur was herausfliegt.
// · Auf dem Dach über dem Namensschild dreht sich groß die erste Münze aus dem Intro (vorn der Sieger, ADHVC VIVIT · VICTOR, hinten der Schädel, VIXIT), langsam, auch in der Übersicht. Bildstreifen ludus-muenze.png aus der Prägung des Films (tools/gb8-muenze.cjs). Aus mit ?gb8m=0.
// Texte sprache/geb-ludus-en.json. Nichts im Spielstand. Notausschalter ?gb8=0. Werkzeug tools/gb-haus.cjs gb8, Test tests/at3-gb8.cjs.
(function(root){
'use strict';
var L4=root.L4,G=root.L4GEB,Z=G&&G.werk;if(!L4||!Z||!Z.R||!Z.klein)return;
var R=Z.R,al=Z.al,oval=Z.oval,linie=Z.linie,klein=Z.klein,kleinB=Z.kleinB,brett=Z.brett,seil=Z.seil,shade=Z.shade,hs=Z.hs,O=Z.O,PI=Math.PI;
var MASSE={x:1178,y:612,w:366,h:217,fy:829,fuss:{x:1181,y:767,w:361,h:62}},X=MASSE.x,Y=MASSE.y,W=MASSE.w,HH0=MASSE.h;
var T0={x:1392,y:612,w:150,h:146},UNTEN=757;      // Turmbild; unter UNTEN steht er fest
var STROH=['#c9a146','#b38a36','#dcb95c','#9a742c','#c0983f'],LEHM='#9cbcc4',BUDE='#5f9470',GOLD='#f0bd38',EISEN=['#3a3a40','#6b6b73'],KREIDE='#e6e0d0',HOLZ='#8a6038';
function blatt(w,h){return L4._leinwand(w,h)}
function gross(g,s,cx,y,f,c){g.save();g.translate(Math.round(cx-kleinB(s)*f/2),Math.round(y));g.scale(f,f);klein(g,s,0,0,c,'left');g.restore()}
// Schief, aber scharf: Spalten um ganze Punkte versetzt statt gedreht
function schief(g,x,y,w,h,k,male){var c=blatt(w+6,h+6),q=c.getContext('2d'),i=0;q.translate(3,3);male(q);while(i<w+6){var d=Math.round((i-3-w/2)*k),j=i;while(j<w+6&&Math.round((j-3-w/2)*k)===d)j++;g.drawImage(c,i,0,j-i,h+6,x-3+i,y-3+d,j-i,h+6);i=j}c.width=0}
function tafel(g,x,y,w,zl,o){o=o||{};var h=zl.length*7+4,k=o.k||0;schief(g,x,y,w,h,k,function(q){brett(q,0,0,w,h,o.f||'#d9b36e',o.s||5,{ohneNagel:1})});
 zl.forEach(function(s,i){var c=o.rot===i?'#a02a1c':o.c||'#2f1c0e',bx=Math.round(x+w/2-kleinB(s)/2);for(var j=0;j<s.length;j++){var b=kleinB(s[j]);klein(g,s[j],bx,y+3+i*7+Math.round((bx+b/2-x-w/2)*k),c,'left');bx+=b+1}})}

// ══════ Uhr ══════ ein Umlauf: laden, hinauf, essen, fallen, liegen
var UMLAUF=26,AUF=4,OBEN=12,FALL=18,BODEN=19;
var KO=652,KU=834;      // Oberkante des Korbs oben und unten
function uhr(t){return ((t+2)%UMLAUF+UMLAUF)%UMLAUF}
function korbY(t){if(nacht())return KU;var u=uhr(t);if(u<AUF)return KU;if(u<OBEN){var q=(u-AUF)/(OBEN-AUF)*9,n=Math.floor(q),f=Math.min(1,(q-n)*1.7);return KU+(KO-KU)*(n+f*f*(3-2*f))/9}
 if(u<FALL)return KO;if(u<BODEN){var v=(u-FALL)/(BODEN-FALL);return KO+(KU-KO)*v*v}var s=u-BODEN;return s<.9?KU-Math.abs(Math.sin(s*PI/.3))*9*Math.exp(-s*3.2):KU}
function voll(t){var u=uhr(t);return u<AUF?Math.max(0,Math.min(3,Math.floor(u/1.1))):u<FALL?3:0}
var RUHE=8;      // so schief steht er, wenn nichts zieht
function neige(t){if(nacht())return Math.round(RUHE+1.6*Math.sin(t*.5));var u=uhr(t);if(u<AUF)return RUHE;if(u<OBEN){var q=(u-AUF)/(OBEN-AUF);return Math.round(RUHE-14*q+1.2*Math.sin(q*9*2*PI)*q)}
 if(u<FALL)return -6+(Math.floor(t*4)%5===0?1:0);return Math.round(RUHE-14*Math.exp(-(u-FALL)*.8)*Math.cos((u-FALL)*4.4))}
function schmatzt(t){var u=uhr(t);return !nacht()&&u>OBEN+.4&&u<FALL-.3}
var NEIGE=RUHE,HX=null;function nacht(){return HX?HX.nacht():false}
// Schilder bleiben in sich gerade: ihre Zeilen (STARR) verschieben sich gemeinsam
var STARR=[[639,656],[657,672],[689,705],[727,738],[742,757]];
function versatz(n,y){if(y>=UNTEN)return 0;for(var i=0;i<5;i++)if(y>=STARR[i][0]&&y<STARR[i][1]){y=(STARR[i][0]+STARR[i][1])/2;break}return Math.round(n*Math.pow((UNTEN-y)/110,1.2))}
function vers(y){return versatz(NEIGE,y)}
// Turmbild in Streifen gleicher Verschiebung
function kippen(g,c,n){var y=T0.y,e=T0.y+T0.h;while(y<e){var d=versatz(n,y),j=y+1;while(j<e&&versatz(n,j)===d)j++;g.drawImage(c,0,y-T0.y,T0.w,j-y,T0.x+d,y,T0.w,j-y);y=j}}

// Dazu fest eingebacken: alles am Turm fällt nach rechts ab (Spalten um ganze Punkte versetzt), so steht er wirklich schief
function dreh(x){return Math.round((x-1466)*.055)}
function drehen(g,c,x,y,w,h,zx,zy){for(var i=0;i<w;){var d=dreh(x+i),j=i+1;while(j<w&&dreh(x+j)===d)j++;g.drawImage(c,i,0,j-i,h,zx+i,zy+d,j-i,h);i=j}}
// ══════ Stroh ══════ Büschel in Lagen, jede liegt auf der tieferen; Enden ungleich
function first(x){return 703+5*Math.sin(PI*(x-1200)/330)+2*Math.sin(x*.05)}
function traufe(x){return 762+4*Math.sin(PI*(x-1185)/350)}
var LAGEN=6;
function lage(g,r,xa,xb){for(var x=xa;x<xb;x+=2){var l=1208-26*(r+.5)/LAGEN;if(x<l+hs(x*1.9+r)*7-3||x>1538)continue;var a=first(x),h=(traufe(x)-a)/LAGEN,y0=Math.round(a+r*h-2),k=hs(x*1.3+r*17),y1=Math.round(a+(r+1)*h+1+k*4),c=STROH[(hs(x*.7+r*5)*5)|0];
  c=shade(c,.86+.05*r+.12*hs((x>>4)+r*3));R(g,x,y1,2,4,'#4a3212');R(g,x,y0,2,y1-y0,c);R(g,x,y0,1,3+k*3,shade(c,1.22));R(g,x+(k>.5?1:0),y1-3-k*3,1,3,shade(c,.68));if(k>.95)R(g,x,y1,1,3,shade(c,1.1))}}
function halm(g,x,y,l,c){R(g,x,y,l,1,c);R(g,x+l-1,y-1,1,1,c)}
function haufen(g,x,y,w,h,s){for(var i=0;i<w;i++){var u=i/w,t=Math.round(h*Math.sqrt(Math.sin(PI*Math.min(.98,u+.01)))*(.8+.25*hs(i+s)));R(g,x+i,y-t-1,1,2,O);R(g,x+i,y-t,1,t,STROH[(hs(i*3+s)*5)|0]);if(hs(i*7+s)>.6)R(g,x+i,y-t*.6,2,1,'#8a6624');if(hs(i*5+s)>.8)R(g,x+i,y-t-2,1,2,'#e6c566')}}

// ══════ Unten: Stall ══════
var LAGER=[1198,777,110,52],TUER=[1364,779,40,50],STUETZ=[1434,777,94,52];
function bohlen(g,x,y,w,h,c,s){R(g,x,y,w,h,O);for(var i=0,q=0;q<w;i++){var b=Math.min(w-q,7+(hs(s+i)*5|0)),f=shade(c,.8+.35*hs(s+i*3));R(g,x+q,y,b-1,h,f);R(g,x+q,y,1,h,shade(f,1.2));if(hs(s+i*7)>.5)R(g,x+q+2,y+hs(i+s)*h*.7,1,h*.2,shade(f,.7));if(hs(s+i*5)>.7)oval(g,x+q+b/2,y+h*hs(s+i*2),1,1,shade(f,.55));q+=b}}
function lager(g,i){var x=[1200,1235,1270][i],f=['#a8433c','#4562a0','#7d8a46'][i],k;      // Strohlager: Haufen, Sack als Kissen, Decke voller Löcher
 haufen(g,x,828,34,15,i*9);R(g,x+2,811,10,7,O);R(g,x+3,812,8,5,'#d8c89a');R(g,x+3,812,8,1,'#f4e8c0');R(g,x+6,814,3,1,'#8a7448');
 for(k=0;k<19;k++){var y=Math.round(812+Math.abs(k-8)*.25+hs(k+i)*1.2);R(g,x+13+k,y-1,1,1,O);R(g,x+13+k,y,1,9+((k*7+i)%4),shade(f,k%6===0?.7:1));R(g,x+13+k,y,1,1,shade(f,1.5))}R(g,x+18,816,4,3,'#c9a046');R(g,x+25,819,3,2,'#c9a046');R(g,x+20,822,5,3,shade(f,1.35))}
function sandale(g,x,y,c){R(g,x-1,y,9,3,O);R(g,x,y,7,2,c||'#a8703a');R(g,x+4,y-3,1,3,c||'#a8703a');R(g,x+2,y-2,4,1,'#6a4020')}
function leiter(g,x,y0,y1,o){o=o||{};var n=0;for(var y=y0;y<y1;y++){R(g,x-1,y,4,1,O);R(g,x+8,y,4,1,O);R(g,x,y,2,1,'#c08a4c');R(g,x+9,y,2,1,'#96652f')}for(y=y0+4;y<y1-1;y+=6,n++){if(o.fehlt===n)continue;if(o.knochen===n){R(g,x+1,y-1,9,4,O);R(g,x+1,y,9,2,'#f0e8cc');continue}R(g,x+2,y,7,3,O);R(g,x+2,y,7,2,'#d8a460')}}
var RAUM=[
 function(g){bohlen(g,LAGER[0],LAGER[1],LAGER[2],LAGER[3],'#6e4c34',3);al(g,.4,function(){R(g,LAGER[0],LAGER[1],LAGER[2],9,'#140c08')});R(g,1198,822,110,7,'#4a3216');for(var i=0;i<60;i++)R(g,1198+hs(i)*106,822+hs(i*3)*6,4,1,STROH[i%5])},
 function(g,H){klein(g,H.t('schlaeft'),1226,787,KREIDE);klein(g,H.t('passt'),1276,787,'#f0b050');linie(g,1294,794,1261,795,'#f0b050',1);for(var i=0;i<19;i++){var q=Math.floor(i/5),x=1204+q*13+(i%5)*2;if(i%5===4)linie(g,x-9,803,x-1,797,KREIDE,1);else R(g,x,797,1,6,KREIDE)}      // 19 Striche, vier Betten
  R(g,1262,799,40,3,O);R(g,1262,799,40,2,'#a8743e');[1265,1274,1284,1294].forEach(function(x,i){R(g,x,802,1,3,EISEN[1]);if(i!==2){R(g,x-2,804,5,5,O);R(g,x-1,805,3,3,['#c8b088','','','#9a9aa2'][i]||'#c06a4a')}})},
 function(g){lager(g,0)},function(g){lager(g,1)},function(g){lager(g,2)},
 function(g){      // Leiter nach oben, Licht kommt nur von dort
  R(g,TUER[0],TUER[1],TUER[2],TUER[3],'#160d08');for(var i=0;i<5;i++)R(g,1372+i,779,24-i*2,10+i*7,['#2c1c0e','#3a2612','#4a3116','#5e4019','#7a551f'][i]);leiter(g,1379,779,829,{fehlt:3,knochen:5});halm(g,1367,826,7,STROH[2]);halm(g,1393,827,6,STROH[0])},
 function(g){bohlen(g,STUETZ[0],STUETZ[1],STUETZ[2],STUETZ[3],'#54402f',8);al(g,.45,function(){R(g,STUETZ[0],STUETZ[1],STUETZ[2],8,'#140c08')});R(g,1434,822,94,7,'#40301c');for(var i=0;i<30;i++)R(g,1434+hs(i*2)*88,823+hs(i*5)*5,4,1,STROH[i%5])},
 function(g,H){var i,y;      // Was den Turm hält: Balken auf dem Gesetz, Krücke, Säulenstumpf auf Tellern
  linie(g,1441,808,1450,777,O,7);linie(g,1442,808,1451,777,'#b07c44',5);linie(g,1442,808,1451,777,'#dca868',1);
  [[1435,816,20,7,'#8a2f2a'],[1437,809,17,6,'#3f6a88']].forEach(function(b){R(g,b[0]-1,b[1]-1,b[2]+2,b[3]+2,O);R(g,b[0],b[1],b[2],b[3],b[4]);R(g,b[0]+b[2]-3,b[1]+1,3,b[3]-2,'#f0e4c0');R(g,b[0],b[1],b[2],1,shade(b[4],1.5))});klein(g,H.t('gesetz'),1444,817,'#ffe9b0');
  for(i=0;i<5;i++){R(g,1459-i%2,819-i*3,13+i%2*2,3,O);R(g,1460-i%2,819-i*3,11+i%2*2,2,['#e6e0d0','#c8d4d8','#e8c8a8','#e6e0d0','#b8c8a8'][i])}
  R(g,1460,784,11,22,O);for(i=0;i<5;i++)R(g,1461+i*2,784,1,21,i&1?'#8f8a7c':'#ddd6c2');R(g,1458,803,15,4,O);R(g,1459,804,13,2,'#e8e2d0');R(g,1458,780,15,5,O);R(g,1459,781,13,3,'#e8e2d0')},
 function(g,H){      // Lot: zeigt, wie schief es heute ist
  R(g,1478,779,49,50,O);R(g,1479,780,47,48,'#2c3a34');R(g,1479,780,47,1,'#c09258');R(g,1479,780,1,48,'#8a6236');R(g,1525,780,1,48,'#8a6236');klein(g,H.t('lehnen1'),1502,783,KREIDE);klein(g,H.t('lehnen2'),1502,790,'#f0b050');
  R(g,1481,812,14,2,'#5fae5a');R(g,1496,812,12,2,'#e6b13c');R(g,1509,812,15,2,'#d8412f');klein(g,H.t('lot1'),1488,816,'#9ad08a');klein(g,H.t('lot2'),1502,816,'#f0d070');klein(g,H.t('lot3'),1517,816,'#ff8a70')}
];

// ══════ Unten: Vorderseite ══════
function lehm(g,x,y,w,h,s){R(g,x,y,w,h,LEHM);for(var i=0;i<w*h/20;i++){var k=hs(s+i*1.7);R(g,x+hs(s+i)*(w-5),y+hs(s+i*3.3)*(h-2),1+k*5,1+(k>.8?1:0),shade(LEHM,k>.6?1.1:k>.25?.9:.76))}}
function flechtwerk(g,x,y,w,h){R(g,x-1,y-1,w+2,h+2,shade(LEHM,.5));R(g,x,y,w,h,'#6a4a28');for(var r=0;r<h;r+=3)for(var q=0;q<w;q+=4)R(g,x+q,y+r,Math.min(4,w-q),2,((q>>2)+(r/3|0))&1?'#c0965a':'#946a38')}
function balken(g,x,y,w,h,s){brett(g,x,y,w,h,'#74502e',s)}
function gaube(g,x,licht){var i,y=714;      // Dachfenster im Stroh
 R(g,x-3,y-2,36,33,O);R(g,x-2,y-1,34,31,HOLZ);R(g,x-2,y-1,34,1,shade(HOLZ,1.5));R(g,x,y+2,30,26,licht?'#4a3044':'#2c3a4a');for(i=-6;i<37;i+=2){var u=Math.abs(i-15)/21,yy=Math.round(y-10+u*u*7),l=6+hs(i+x)*4;R(g,x+i,yy+l,2,2,'#5a3f16');R(g,x+i,yy,2,l,STROH[(hs(i*3+x)*5)|0]);R(g,x+i,yy,1,2,'#f4dc8c')}}
function laden(g,x,w,s){if(w<2){R(g,x,717,2,25,O);return}R(g,x-1,716,w+2,27,O);R(g,x,717,w,25,s?'#c8503a':'#3f86a0');for(var i=0;i<5;i++)R(g,x+1,719+i*5,Math.max(1,w-2),2,s?'#8a2f22':'#285a6e');R(g,x,717,w,1,s?'#f08a6a':'#7cc0d4');if(w>9)oval(g,x+w/2,728,2,2,s?'#f4c8a0':'#bfe4ec')}
function eimerMeer(g,k){var i,x=1216,N=k>3;k&=3;      // Meerblick: ein Eimer, darin Papierschiff
 R(g,1212,717,30,25,'#2c3a4a');R(g,1212,717,30,14,N?'#1c2444':'#7fc0d8');oval(g,1236,721,2,2,N?'#f4f0dc':'#ffe9a0');if(N){R(g,1235,719,2,3,'#1c2444');[[1214,719],[1221,718],[1229,723]].forEach(function(p){R(g,p[0],p[1],1,1,'#cfd8f0')})}R(g,1212,729,30,2,N?'#5a5a6a':'#e8d8a0');
 R(g,x-1,727,24,16,O);for(i=0;i<6;i++)R(g,x+i*4-(i>5?1:0),728,3.6,14,i&1?'#a87a48':'#8a6236');R(g,x,732,22,2,EISEN[1]);R(g,x,739,22,2,EISEN[1]);R(g,x,727,22,2,N?'#1f3f6a':'#2f7fa8');for(i=0;i<22;i+=2)R(g,x+i,726+(((i>>1)+k)%4<2?1:0),2,1,'#c8f0f4');
 var b=[0,1,1,0][k];R(g,x+7+k,723+b,9,3,O);R(g,x+8+k,723+b,7,2,'#fbf4dc');R(g,x+11+k,718+b,1,5,O);R(g,x+12+k,719+b,3,3,'#fbf4dc')}
var FRAN=[];for(var fi=0;fi<61;fi++)FRAN.push(1+(hs(fi*1.9)*5|0));
var VORN=[
 function(g){lehm(g,1187,770,130,59,1)},function(g){lehm(g,1306,770,60,59,2);lehm(g,1403,770,32,59,3);lehm(g,1526,770,12,59,4)},
 function(g){[LAGER,TUER,STUETZ].forEach(function(o){g.clearRect(o[0],o[1],o[2],o[3])});flechtwerk(g,1313,812,18,12);flechtwerk(g,1410,796,14,20);flechtwerk(g,1188,802,7,18);linie(g,1345,776,1341,788,'#4e6a72',1);linie(g,1341,788,1347,796,'#4e6a72',1)},
 function(g){[[1194,772,4,57],[1306,772,5,57],[1359,774,5,55],[1404,774,5,55],[1430,772,4,57],[1527,772,5,57]].forEach(function(b,i){balken(g,b[0],b[1],b[2],b[3],i*7+2)});balken(g,1187,771,350,4,3)},
 function(g){for(var x=1187,i=0;x<1537;i++){var w=9+(hs(i*3)*9|0),c=shade('#96907e',.75+.4*hs(i));w=Math.min(w,1537-x);var frei=x+w>1364&&x<1404;if(!frei){R(g,x,824,w,5,O);R(g,x,825,w-1,4,c);R(g,x,825,w-1,1,shade(c,1.3))}x+=w}},
 function(g,H){      // Trog: Frühstücksraum. Halbe Stalltür mit Hausregel
  R(g,1284,816,24,13,O);R(g,1285,817,22,11,'#8a6236');R(g,1285,817,22,2,'#c09258');R(g,1287,819,18,3,'#7a8a3a');R(g,1291,818,3,2,'#c8d060');oval(g,1300,818,2,1,'#f0e8cc');
  R(g,1363,806,42,23,O);bohlen(g,1364,807,40,22,'#a8743e',21);R(g,1364,807,40,2,'#e0b070');tafel(g,1365,810,38,[H.t('zahlen1'),H.t('zahlen2')],{f:'#efe2b8',rot:1,k:-.03});oval(g,1400,808,1,1,'#e0c050')},
 function(g){      // Bank, darunter das kleinste Zimmer
  brett(g,1311,812,46,3,'#b07c44',4);R(g,1314,816,4,13,O);R(g,1315,816,2,12,'#7a5430');R(g,1350,816,4,13,O);R(g,1351,816,2,12,'#7a5430');sandale(g,1328,809,'#a8703a')}
].concat([0,1,2,3,4,5].reduce(function(a,r){return a.concat([0,1,2].map(function(q){return function(g){lage(g,r,1180+q*120,1300+q*120)}}))},[]),[
 function(g){var x,i;      // Firstwulst mit Schnüren, Flicken, Moos, Vogelnest ohne Vogel
  for(x=1204;x<1538;x+=2){var y=Math.round(first(x))-5;R(g,x,y-1,2,8,O);R(g,x,y,2,6,shade(STROH[(hs(x)*5)|0],1.1));if(hs(x*3)>.7)R(g,x,y-2,1,2,'#e6c566')}for(i=0;i<11;i++){x=1212+i*30;linie(g,x,first(x)-5,x+7,first(x)+2,'#6a4420',2);linie(g,x+7,first(x)-5,x,first(x)+2,'#6a4420',2)}
  for(i=0;i<26;i++){x=1200+hs(i*4)*190;R(g,x,715+hs(i*7)*40,3+hs(i)*5,2,i&1?'#7d9444':'#93a852')}
  R(g,1252,752,16,9,O);R(g,1253,753,14,7,'#8d8d86');R(g,1253,753,14,1,'#c8c8c0');R(g,1255,755,1,1,O);R(g,1264,755,1,1,O)},
 function(g){gaube(g,1212,0);gaube(g,1278,1)},
 function(g){      // Quiet Room: Bett, Kerze, Ohrstöpsel aus zwei Korken
  R(g,1278,717,30,25,'#4a3044');for(var i=0;i<30;i+=6)R(g,1278+i,717,1,25,'#5e3e56');R(g,1281,733,25,9,O);R(g,1282,734,23,4,'#e8dcc0');R(g,1288,734,17,7,'#7d4b86');R(g,1288,734,17,1,'#b07ab8');R(g,1301,724,3,7,'#f4ead0');R(g,1300,730,5,2,EISEN[1]);R(g,1284,726,3,4,'#c8955a');R(g,1290,726,3,4,'#c8955a');R(g,1283,730,12,1,'#8a6236')},
 function(g,H){tafel(g,1207,745,42,[H.t('meer')],{f:'#3f86a0',c:'#eefaff',s:9,k:.02});tafel(g,1266,745,46,[H.t('ruhig')],{f:'#e8dcc0',s:12})},
 function(g,H){R(g,1330,700,3,14,O);R(g,1331,700,1,14,HOLZ);R(g,1378,700,3,14,O);R(g,1379,700,1,14,HOLZ);
  schief(g,1313,710,84,36,.03,function(q){brett(q,0,0,84,36,'#7a3f2a',61);R(q,2,2,80,1,'#c87a50');R(q,2,33,80,1,'#4a2014');gross(q,H.t('name'),43,5,3,O);gross(q,H.t('name'),42,4,3,'#ffe9b0');klein(q,H.t('unter1'),42,21,'#f0d0a0');klein(q,H.t('unter2'),42,28,'#ff9a70')})},
 function(g){[1192,1398].forEach(function(x,i){if(i)return;R(g,x-1,664,5,96,O);R(g,x,665,3,94,'#8c6740');R(g,x,665,1,94,'#c09058');R(g,x-3,663,9,3,O);seil(g,x,672,3,3)})}
]);

// ══════ Turm ══════ innen, dann vorn; alles auf ein eigenes Blatt
function streifenStoff(g,x,y0,y1,w,c){R(g,x,y0,w,y1-y0,c);R(g,x,y0,1,y1-y0,shade(c,1.18));R(g,x+w-1,y0,1,y1-y0,shade(c,.74))}
function goldstueck(g,x,y,w,h){R(g,x-1,y-1,w+2,h+2,O);R(g,x,y,w,h,GOLD);R(g,x,y,w,1,'#fff2a8');R(g,x,y+h-1,w,1,'#a8741c');if(w<h){R(g,x,y,1,h,'#ffe070');R(g,x+w-1,y,1,h,'#b8801e')}}
var BUDE0=[1412,1524,706,752],TOPFLOCH=[1420,712,50,32],NICHTS=[1494,712,20,36];
var TURMRAUM=[
 function(g){var o=TOPFLOCH,i;bohlen(g,o[0],o[1],o[2],o[3],'#4a3428',31);R(g,o[0],740,o[2],4,'#2a1c14');      // Küche: Feuer, Regal mit Gewürzen und einem Helm als Schüssel
  R(g,1422,722,16,3,O);R(g,1422,722,16,2,'#a8743e');[['#c85a3a',1423],['#7a9a4a',1427],['#d8c050',1431]].forEach(function(p){R(g,p[1],717,4,5,O);R(g,p[1]+.5,718,3,4,p[0])});R(g,1435,718,3,4,'#f0e8cc');
  R(g,1457,714,1,8,EISEN[1]);R(g,1455,721,6,8,O);R(g,1456,722,4,6,'#e0a070');R(g,1457,726,2,5,'#f0e8cc');R(g,1465,714,1,6,EISEN[1]);R(g,1463,719,4,9,O);R(g,1464,720,2,7,'#b8c0c0')},
 function(g){var o=NICHTS;R(g,o[0],o[1],o[2],o[3],'#7fb4cc');R(g,o[0],o[1],o[2],18,'#a4d0de');R(g,1497,718,8,2,'#eef8fa');R(g,1504,724,8,2,'#eef8fa')},
 function(g){R(g,1450,668,38,34,'#3a2030');for(var i=0;i<38;i+=5)R(g,1450+i,668,2,34,'#4c2c3e');linie(g,1450,680,1468,690,'#c8a878',2);linie(g,1468,690,1487,680,'#c8a878',2);for(i=0;i<34;i++){var y=682+Math.sin(PI*i/34)*8;R(g,1452+i,y,1,5,i%8<4?'#c86a4a':'#e0b868');R(g,1452+i,y,1,1,'#f4d8a0')}R(g,1468,668,1,4,EISEN[1]);R(g,1465,671,7,8,O);R(g,1466,672,5,6,'#ffd060');R(g,1468,673,1,4,'#fff6d0')},
 function(g){R(g,1450,628,46,28,'#4a1420');for(var i=0;i<46;i+=4)R(g,1450+i,628,2,28,'#5e1a28');R(g,1462,632,22,12,O);R(g,1463,633,20,10,GOLD);R(g,1465,635,16,6,'#8ab0a0');R(g,1470,634,6,1,'#fff2a8')}      // goldener Spiegel: er zeigt nur den Balkon
];
var TURMVORN=[
 function(g){var x,i;      // Bude aus Brettern verschiedener Häuser
  R(g,1411,705,114,48,O);for(x=1412,i=0;x<1524;i++){var w=Math.min(1524-x,6+(hs(i*3)*5|0)),c=[BUDE,'#6fa47e','#558563',BUDE,'#a88a4e','#7aa88a'][(hs(i*7)*6)|0],u=(hs(i*5)*4|0)-1;c=shade(c,.86+.25*hs(i));R(g,x,706,w-1,46+u,c);R(g,x,706,1,46+u,shade(c,1.25));R(g,x+w-1,706,1,46,O);if(hs(i)>.4)R(g,x+2,712+hs(i*2)*30,1,7,shade(c,.7));R(g,x+2,709,1,1,'#1d1a17');R(g,x+2,748,1,1,'#1d1a17');x+=w}},
 function(g){[TOPFLOCH,NICHTS].forEach(function(o){g.clearRect(o[0],o[1],o[2],o[3])})},
 function(g){balken(g,1417,743,56,4,5);balken(g,1417,709,56,3,6);balken(g,1417,712,3,32,8);balken(g,1470,712,3,32,9);[[1491,709,3,42],[1514,709,3,42]].forEach(function(b){brett(g,b[0],b[1],b[2],b[3],'#c8503a',b[0])});brett(g,1491,709,26,3,'#c8503a',7);R(g,1492,748,24,3,O);R(g,1492,748,24,2,'#e0b070')},
 function(g){balken(g,1404,752,124,5,14);[1408,1440,1476,1510].forEach(function(x){R(g,x,752,2,5,EISEN[0])})},
 function(g){var r,x;      // Schindeldach der Bude, drei Reihen, schief
  for(r=0;r<3;r++)for(x=1404+(r&1)*4;x<1530;x+=8){var y=Math.round(694+r*4+(x-1404)*.035),s=r*31+x,c=hs(s)>.9?'#6a8a9a':shade('#a8483a',.78+.45*hs(s*2.3));if(hs(s*1.7)<.04)continue;R(g,x,y,8,8,O);R(g,x,y,7,6+(r===2?hs(s*4)*4|0:0),c);R(g,x,y,7,1,shade(c,1.4))}},
 function(g){var x,y,i;      // Zelt: orange und elfenbein, unten ausgefranst, Flicken
  for(x=1418;x<1520;x++){var u=(x-1469)/51,o=Math.round(664+Math.pow(Math.abs(u),1.7)*26),l=700+Math.round(1.5*Math.sin(x*.5))+(hs(x>>2)*3|0),c=(Math.floor((u*(1.15))*5+50)&1)?'#e8853a':'#f4e6c0';R(g,x,o-1,1,l-o+2,O);R(g,x,o,1,l-o,c);R(g,x,o,1,2,shade(c,1.2));if(x%9===0)R(g,x,o+3,1,l-o-4,shade(c,.8));R(g,x,l-3,1,3,shade(c,.72))}
  R(g,1417,690,2,13,O);R(g,1519,690,2,13,O)},
 function(g){for(var y=668;y<702;y++){var b=Math.min(19,4+(y-668)*.62);g.clearRect(Math.round(1469-b),y,Math.round(b*2),1)}linie(g,1465,667,1449,701,O,2);linie(g,1473,667,1488,701,O,2);linie(g,1463,667,1446,701,'#c8602a',2);linie(g,1475,667,1490,701,'#c8602a',2);
  R(g,1497,682,10,9,O);R(g,1498,683,8,7,'#6a8ab0');[1499,1502,1505].forEach(function(x){R(g,x,682,1,1,'#fff');R(g,x,690,1,1,'#fff')});R(g,1428,694,7,6,'#7a3a2a')},
 function(g){balken(g,1430,651,82,5,22);R(g,1434,656,3,10,O);R(g,1435,656,1,10,HOLZ);R(g,1505,656,3,12,O);R(g,1506,656,1,12,HOLZ);linie(g,1436,664,1446,657,O,3);linie(g,1436,664,1446,657,HOLZ,1);linie(g,1505,666,1496,657,O,3);linie(g,1505,666,1496,657,HOLZ,1)},
 function(g){var i,x;      // goldenes Zimmer: vorn Gold, an den Rändern sieht man das Brett darunter
  R(g,1442,625,60,28,O);for(i=0;i<58;i++){x=1443+i;var c=(i%10<1)?'#b8801e':i%10<3?'#ffe27a':GOLD;R(g,x,626,1,26,c)}for(i=0;i<16;i++){x=1443+(hs(i)*8|0)+(i&1?49:0);R(g,x,630+hs(i*3)*20,2+hs(i*5)*3,2+hs(i*2)*3,i%3?'#8a5a34':'#6a4426')}
  for(var y=630;y<652;y++){var b=y<638?Math.round(11*Math.sqrt(Math.max(0,1-Math.pow((638-y)/9,2)))):11;g.clearRect(1472-b,y,b*2,1)}for(i=0;i<=16;i++){var a=PI*i/16;oval(g,1471.5-Math.cos(a)*12,638-Math.sin(a)*9,1,1,i&1?'#fff2a8':'#c8901e')}goldstueck(g,1457,638,2,14);goldstueck(g,1484,638,2,14);
  [1447,1494].forEach(function(q){goldstueck(g,q,629,3,22)})},
 function(g){var i,b;      // Kuppel mit Lorbeerkranz und Münze
  R(g,1439,622,66,4,O);R(g,1440,623,64,2,GOLD);R(g,1440,623,64,1,'#fff2a8');for(i=0;i<8;i++){b=Math.round(27*Math.sqrt(1-Math.pow((8-i)/8.6,2)));R(g,1472-b-1,614+i,b*2+2,1,O);R(g,1472-b,614+i,b*2,1,i<2?'#ffe98a':GOLD);R(g,1472-b,614+i,Math.max(2,b*.4),1,'#ffe98a');R(g,1472+b*.45,614+i,b*.5,1,'#c08a22')}for(i=0;i<5;i++)if(i!==2)R(g,1452+i*10,616+Math.abs(i-2)*2,1,7-Math.abs(i-2)*2,'#a8741c');for(i=0;i<9;i++){var a=-.9+i*(PI+1.8)/8;oval(g,1472-Math.cos(a)*7,619+Math.sin(a)*4,1,1,i&1?'#4a8a3a':'#6ab04a')}},
 function(g,H){var x,i;      // Balkon: Brüstung mit Pokalen als Säulen, links Löwenfuß
  goldstueck(g,1430,640,84,3);goldstueck(g,1428,652,88,4);for(i=0,x=1433;x<1512;x+=7,i++){R(g,x-1,643,5,9,O);R(g,x,643,3,2,'#ffe98a');R(g,x+1,645,1,4,GOLD);R(g,x,649,3,3,'#c8901e')}
  R(g,1429,656,4,3,GOLD);R(g,1511,656,4,3,GOLD)},
 function(g){brett(g,1409,633,34,3,'#d8a23a',41);linie(g,1430,645,1420,636,O,3);linie(g,1430,645,1420,636,GOLD,1);oval(g,1412,637,4,4,O);oval(g,1412,637,3,3,'#e0b050');oval(g,1412,637,1,1,O)},      // Ausleger mit Rolle
 function(g){leiter(g,1478,704,752,{fehlt:4,knochen:2});leiter(g,1504,656,703,{fehlt:2})}
];
// Schilder am Turm: nach dem Drehen gemalt, damit kein Buchstabe zerreißt
var TURMTAFELN=[function(g,H){tafel(g,1445,643,58,[H.t('arbeit')],{f:'#8a1f2a',c:'#ffe9a0',s:2,k:.055})},function(g,H){tafel(g,1448,658,45,[H.t('penthouse')],{f:'#2f5a70',c:'#fff0c0',s:3,k:.055})},
 function(g,H){tafel(g,1419,690,51,[H.t('waende')],{f:'#efe2b8',s:4,k:.02})},function(g,H){tafel(g,1416,743,61,[H.t('wer')],{f:'#d9b36e',rot:0,s:15,k:.055})}];

// ══════ Laube ══════ schmales Bretterdach auf Pfosten (vor allen, die darunter stehen)
var PF=[1189,1313,1424,1528],LAUBE={id:'laube',x:1183,y:750,w:357,h:107,fy:855,fuss:{x:1183,y:847,w:357,h:8}};
var LAUBENTEILE=[
 function(g){for(var x=1185,i=0;x<1538;i++){var w=Math.min(1538-x,7+(hs(i*3+2)*7|0)),c=shade(['#9a6c40','#87603a','#a87a4a','#7a6a58'][(hs(i*5)*4)|0],.85+.3*hs(i)),y=757+Math.round(1.5*Math.sin(x*.03)),l=17+(hs(i*9)*5|0);
  if(i===37||i===19)l=9;R(g,x-1,y-1,w+1,l+2,O);R(g,x,y,w-1,l,c);R(g,x,y,w-1,1,shade(c,1.35));R(g,x,y+l-1,w-1,1,shade(c,.6));if(hs(i*4)>.4)R(g,x+2,y+3,1,l-7,shade(c,.75));R(g,x+(w>>1)-1,y+4,1,1,'#1d1a17');if(hs(i*13)>.86)R(g,x+1,y+2,w-3,3,'#8ea05a');x+=w}},
 function(g){al(g,.3,function(){R(g,1187,778,350,3,'#1a120a')});for(var i=0;i<46;i++){var x=1188+hs(i*3)*345;halm(g,x,757+hs(i)*3,4+hs(i*7)*6,STROH[i%5])}},
 function(g){var i,x=1502;      // Loch im Vordach, genau unter der Tür ins Nichts. Eine Sandale ist noch da
  oval(g,x,766,8,5,O);oval(g,x,766,7,4,'#1c120c');[[1494,762],[1508,763],[1497,770],[1506,770]].forEach(function(p,i){linie(g,p[0],p[1],p[0]+(i&1?-3:3),p[1]+(i<2?3:-3),'#d8a868',1)});sandale(g,1512,757,'#c88a4a')},
 function(g,H){tafel(g,1461,757,32,[H.t('schritt1'),H.t('schritt2')].slice(0,0).concat([]),{});},
 function(g){PF.forEach(function(px,i){var y;for(y=774;y<855;y++){var d=i===2?Math.round((855-y)*.03):0;R(g,px+d-1,y,8,1,O);R(g,px+d,y,6,1,'#6f4c2c');R(g,px+d,y,2,1,'#a87844');R(g,px+d+5,y,1,1,'#4b321c')}R(g,px-3,850,12,6,O);R(g,px-2,851,10,4,['#8d8a7c','#a5583c','#8d8a7c','#5a7a8a'][i]);R(g,px-2,851,10,1,'#c4c0ae')});
  seil(g,1424,796,8,3);seil(g,1313,790,6,2);linie(g,1319,786,1329,777,O,4);linie(g,1319,786,1329,777,'#9a6c3c',2);linie(g,1422,790,1412,778,O,4);linie(g,1422,790,1412,778,'#9a6c3c',2)},
 function(g,H){tafel(g,1330,756,82,[H.t('vermieter1'),H.t('vermieter2')],{f:'#3a2018',c:'#ffd870',s:23})},
 function(g,H){tafel(g,1430,825,54,[H.t('korb1'),H.t('korb2')],{f:'#e8d7a6',rot:1,s:27,k:.03})}
];
LAUBENTEILE[3]=function(g,H){tafel(g,1451,756,38,[H.t('schritt1'),H.t('schritt2')],{f:'#c8503a',c:'#fff0d0',s:19,k:.03})};

// ══════ Münze ══════ s Seite und n Bilder des Streifens, x Mitte, y oben; UM Sekunden je Drehung. Von vorn und hinten dreht sie sich langsamer. Neu gemalt wird nur so oft, wie das Bild wechselt
var MUENZE={s:72,n:36,x:1355,y:631,um:12,an:!/[?&]gb8m=0(?![0-9])/.test(root.location&&root.location.search||''),bild:null};
function muenzBild(t){var w=((t/MUENZE.um)%1+1)%1;w-=.35*Math.sin(w*4*PI)/(4*PI);return Math.round(w*MUENZE.n)%MUENZE.n}
if(MUENZE.an&&root.Image)MUENZE.bild=(function(){var q=root.document&&root.document.currentScript&&root.document.currentScript.src||'';return new Promise(function(ok){var im=new root.Image();im.onload=function(){ok(im)};im.onerror=function(){ok(null)};im.src=q.replace(/geb-ludus\.js/,'ludus-muenze.png')})})();else MUENZE.an=false;

// ══════ Bewegtes ══════
function korb(g,x,y,n){var i;R(g,x-10,y+6,21,13,O);for(i=0;i<19;i++)for(var r=0;r<10;r+=2)R(g,x-9+i,y+7+r,1,2,((i>>1)+(r>>1))&1?'#d8a45c':'#a87438');R(g,x-10,y+6,21,3,O);R(g,x-9,y+6,19,2,'#e8bc78');
 if(n>0){oval(g,x-3,y+2,6,5,O);oval(g,x-3,y+2,5,4,'#b85a2c');oval(g,x-5,y+1,2,2,'#e89a5a');R(g,x-10,y-1,4,3,O);R(g,x-10,y,4,1,'#fff4dc')}if(n>1){R(g,x+4,y-5,5,12,O);R(g,x+5,y-3,3,9,'#4a7a4a');R(g,x+5,y-5,3,2,'#c89a5a');R(g,x+5,y,3,3,'#f0e4c0')}if(n>2){for(i=0;i<6;i++)oval(g,x-1+(i%3)*2,y+2+(i/3|0)*2,1,1,i&1?'#7a3a8a':'#a05ab0')}
 R(g,x-10,y+6,21,1,O);R(g,x-9,y+7,19,2,'#e8bc78')}
function knochen(g,x,y,k){if(k&1){R(g,x-4,y-1,9,3,O);R(g,x-3,y,7,1,'#fbf4dc');R(g,x-4,y-1,2,3,'#fbf4dc');R(g,x+3,y-1,2,3,'#fbf4dc')}else{R(g,x-1,y-4,3,9,O);R(g,x,y-3,1,7,'#fbf4dc');R(g,x-1,y-4,3,2,'#fbf4dc');R(g,x-1,y+3,3,2,'#fbf4dc')}}
function vorhang(g,k){for(var i=0;i<24;i++){var o=Math.round(Math.sin(i*.8+k*1.6)*(k>3?1.5:.8)),sp=k>3?Math.abs(i-12)<2:0;if(sp)continue;var y=638-Math.round(8*Math.sqrt(Math.max(0,1-Math.pow((i-11.5)/12,2))));R(g,1460+i,y,1,640-y,i%4===0?'#7a1420':i%4===2?'#d83a48':'#b02434');R(g,1460+i,638+o*.6,1,1,'#ffe27a')}R(g,1458,640,28,3,GOLD);R(g,1458,640,28,1,'#fff2a8')}
function topf(g,k){var i;[[1434,'#d8501c'],[1440,'#f0902c'],[1446,'#d8501c'],[1452,'#f0902c']].forEach(function(p,j){var h=3+((k+j)%3)*2;R(g,p[0],742-h,4,h,p[1]);R(g,p[0]+1,743-h*.6,2,h*.5,'#ffe28a')});
 oval(g,1445,732,13,8,O);oval(g,1445,732,12,7,'#4a4a52');oval(g,1441,731,4,4,'#6e6e78');R(g,1431,724,29,4,O);R(g,1432,725,27,2,'#7a7a84');oval(g,1445,725,11,2,'#7ab83a');var b=[0,1,2,1][k];oval(g,1439+b,724,2,1+(k&1),'#b4e060');oval(g,1451-b,724,1+(k===2?1:0),1,'#c8f070');
 var y=721+[0,1,1,0][k];R(g,1448,y-4,3,8,O);R(g,1449,y-3,1,6,'#e8b890');R(g,1446,y-6,8,3,O);R(g,1447,y-5,6,1,'#c88a4a');linie(g,1433,726,1427,713,EISEN[1],1);linie(g,1457,726,1463,713,EISEN[1],1)}      // ein Schuh ragt heraus, noch am Knöchel
var TUERW=[19,15,10,5];
function tuerblatt(g,k){if(k>3){k-=4;R(g,1494,712,20,36,'#1c2444');R(g,1494,734,20,14,'#141a34');R(g,1497,717,1,1,'#cfd8f0');R(g,1501,726,1,1,'#cfd8f0')}var w=TUERW[k];R(g,1513-w,711,w+1,38,O);R(g,1514-w,712,w-1,36,'#d8a838');R(g,1514-w,712,1,36,'#f8dc88');for(var i=1;i<3;i++)if(w>8)R(g,1514-w+i*w/3,712,1,36,'#9a6c1e');R(g,1514-w,718,w-1,2,EISEN[0]);R(g,1514-w,740,w-1,2,EISEN[0]);R(g,1515-w,729,2,2,O)}
// Knechte am Haus: q Kasten, n Einzelbilder, male(g, k), folge(t) → k, tempo fps; turm = hängt am Turm (durchsichtig), sonst deckend aus dem fertigen Haus geschnitten
var KIPP=[-1,-.5,0,.5,1];
function schwing(n,s,ph){return function(t){return Math.round((Math.sin(t*s+ph)+Math.sin(t*s*.37+ph*2)*.5)/1.5*(n-1)/2+(n-1)/2)}}
// Zwei Läden streiten: rot schlägt, blau schlägt zurück, dann treffen sie sich
var STREIT=[[14,3],[3,14],[14,9],[9,14],[15,15],[12,15],[15,12]],SF=[0,2,0,3,1,3,4,5,4,6,4,6,1];
function streit(t){var u=(t+3)%9;tempo('laeden',nacht()?.5:u<2.6||u>8.6||(u>4.8&&u<5.8)?10:1.5);return nacht()?4:u<2.6?SF[Math.floor(u*5)%13]:u<5?0:u<5.6?3:1}
var TUERS=schwing(4,1.3,.5);
var TEILE=[
 {id:'vorhang',turm:1,q:[1458,626,28,18],n:6,ruhe:0,fps:6,rang:0,male:vorhang,folge:function(t){tempo('vorhang',schmatzt(t)?6:2);return schmatzt(t)?3+Math.floor(t*7)%3:Math.floor(t*2)%3}},
 {id:'topf',turm:1,q:[1426,712,40,33],n:4,ruhe:0,fps:4,rang:1,male:topf,nach:function(g){klein(g,HX.t('eintopf'),1446,730,'#e4f0cc')},folge:function(t){return Math.floor(t*4)%4}},
 {id:'tuer',turm:1,q:[1493,710,23,40],n:8,ruhe:2,fps:4,rang:2,male:tuerblatt,folge:function(t){return TUERS(t)+(nacht()?4:0)}},
 {id:'laeden',q:[1241,714,37,30],n:7,ruhe:0,fps:10,rang:1,folge:streit,male:function(g,k){var a=STREIT[k][0],b=STREIT[k][1];laden(g,1243,a,0);laden(g,1276-b,b,1);if(k===4){R(g,1258,712,1,3,'#fff6c0');R(g,1254,715,2,1,'#fff6c0');R(g,1262,715,2,1,'#fff6c0')}}},
 {id:'meer',q:[1212,716,30,27],n:8,ruhe:0,fps:2,rang:3,folge:function(t){return Math.floor(t*2)%4+(nacht()?4:0)},male:eimerMeer},
 {id:'miete',q:[1317,776,45,36],n:5,ruhe:2,fps:4,rang:2,folge:schwing(5,1.1,1),male:function(g,k){var d=KIPP[k];linie(g,1327,776,1325+d*2,783,'#cdb27a',1);linie(g,1353,776,1355+d*2,783,'#cdb27a',1);tafel(g,Math.round(1321+d*2),783,38,[HX.t('miete1'),HX.t('miete2'),HX.t('miete3')],{f:'#f0e2b8',rot:2,s:9,k:d*.05})}},
 {id:'lot',q:[1480,796,45,16],n:9,ruhe:8,fps:6,rang:1,folge:function(t){var u=uhr(t);tempo('lot',u>FALL&&u<FALL+4?8:u>AUF&&u<OBEN?3:1);return Math.max(0,Math.min(8,Math.round((NEIGE+6)/1.6)))},male:function(g,k){var x=1486+k*4;R(g,1498,796,9,2,'#c09258');linie(g,1502,797,x,803,'#e8dcc0',1);R(g,x-2,802,5,6,O);R(g,x-1,803,3,3,'#f0c050');R(g,x,806,1,4,'#f0c050')}},
 {id:'maus',q:[1319,816,36,13],n:4,ruhe:0,fps:6,rang:4,folge:function(t){var u=(t+5)%11;tempo('maus',u>7.5&&u<10?6:2);return u<8?0:u<8.3?1:u<9?2:u<9.6?3:u<9.8?1:0},male:function(g,k){oval(g,1325,827,5,6,O);R(g,1320,829,12,5,O);oval(g,1325,827,4,5,'#0c0806');if(k<2){var w=[7,3][k];R(g,1322,822,w,7,'#c8503a');R(g,1322,822,w,1,'#f08a6a');R(g,1322+w-1,825,1,1,'#ffe070')}if(k===2)R(g,1328,827,4,2,'#f0d060');R(g,1331,818,24,7,O);R(g,1332,819,22,5,'#efe2b8');g.save();klein(g,HX.t('maus'),1343,819,'#7a2a1c');g.restore()}}
];
var HB=null,TB=null,TF=null,TK=null,KA=null,WA=null,DA=null,NA=null,FERTIG=false;      // HB Haus ohne Bewegtes, TB Turm ohne, TF Turm mit Ruhelage
function ruhen(g,turm){TEILE.forEach(function(T){if(!!T.turm===turm)T.male(g,T.ruhe||0)})}
var VB=null,gebaut=false;
function auf(c,b,f,H){var g=c.getContext('2d');g.save();g.imageSmoothingEnabled=false;g.translate(-b.x,-b.y);f(g,H);g.restore()}
var raum=RAUM.map(function(f){return function(g,H){HX=H;f(g,H)}}).concat(function(g,H){if(gebaut){TURMRAUM.forEach(function(f){f(g,H)})}else gebaut=true});      // Prüfbild „Raum ohne Vorderwand“: auch die Turmzimmer
var vorn=[function(g,H){HX=H;VB=blatt(W,HH0);VB.getContext('2d').imageSmoothingEnabled=false}].concat(VORN.map(function(f){return function(g,H){auf(VB,MASSE,f,H)}}),
 function(g){g.drawImage(VB,X,Y)},function(){VB.width=0;VB=null;HB=blatt(W,HH0)},function(g){HB.getContext('2d').drawImage(g.canvas,0,0)},TEILE.filter(function(T){return !T.turm}).map(function(T){return function(g){T.male(g,T.ruhe||0)}}));
// Turm: Innen- und Vorderblatt, zusammen TB; TF mit Ruhelage ist zugleich das feste Ersatzbild
function bilder(H){var c=null,t=[];t.push(function(){TB=H.blatt(T0.w,T0.h);c=blatt(T0.w,T0.h)});TURMRAUM.forEach(function(f){t.push(function(){auf(TB,T0,f,H)})});TURMVORN.forEach(function(f){t.push(function(){auf(c,T0,f,H)})});
 t.push(function(){TB.getContext('2d').drawImage(c,0,0)},function(){var u=c.getContext('2d');u.clearRect(0,0,T0.w,T0.h);u.drawImage(TB,0,0)},function(){var z=TB.getContext('2d');z.clearRect(0,0,T0.w,T0.h);drehen(z,c,T0.x,T0.y,T0.w,T0.h,0,0);c.width=0});
 TURMTAFELN.forEach(function(f){t.push(function(){auf(TB,T0,f,H)})});t.push(function(){TF=H.blatt(T0.w,T0.h);TF.getContext('2d').drawImage(TB,0,0)});TEILE.filter(function(T){return T.turm}).forEach(function(T){t.push(function(){auf(TF,T0,function(g){amTurm(g,T,T.ruhe||0,0)},H)})});
 t.push(function(g){kippen(g,TF,RUHE)});
 return[{id:'turm',x:T0.x,y:T0.y,w:T0.w,h:T0.h,fy:829.005,fuss:{x:1412,y:706,w:112,h:46},male:t},Object.assign({male:LAUBENTEILE},LAUBE)]}
function amTurm(g,T,k,dx){var q=T.q,b=blatt(q[2],q[3]),z=b.getContext('2d');z.translate(-q[0],-q[1]);T.male(z,k);drehen(g,b,q[0],q[1],q[2],q[3],q[0]+dx,q[1]);b.width=0;if(T.nach)T.nach(g)}
function streifen(H,T){var q=T.q,c=T.c=H.blatt(q[2]*T.n,q[3]);for(var k=0;k<T.n;k++)(function(k){H.bau(function(){var g=c.getContext('2d');g.save();g.beginPath();g.rect(k*q[2],0,q[2],q[3]);g.clip();g.translate(k*q[2]-q[0],-q[1]);if(T.turm)amTurm(g,T,k,0);else{g.drawImage(HB,X,Y);T.male(g,k)}g.restore()})})(k)}
function teilVon(id){var L=G.teile();for(var i=0;i<L.length;i++)if(L[i].id==='gb8-'+id)return L[i];return null}
function tempo(id,f){var p=T1[id]||(T1[id]=teilVon(id));if(p&&p.fps!==f)p.fps=f}var T1={};
function leben(H){HX=H;TEILE.forEach(function(T){streifen(H,T)});
 H.bau(function(){DA=H.blatt(30*10,34);var g=DA.getContext('2d');for(var k=0;k<10;k++){g.save();g.beginPath();g.rect(k*30,0,30,34);g.clip();g.translate(k*30,0);for(var i=0;i<4;i++){var p=(k/10+i/4)%1,x=11+p*7+Math.sin(p*6+i*2)*3,y=32-p*27,r=1.5+p*4;g.globalAlpha=.75*(1-p)*Math.min(1,p*8);oval(g,x,y,r,r,i&1?'#8fc04a':'#a8d868');oval(g,x-r*.3,y-r*.3,r*.5,r*.4,'#dcf4a8')}g.restore()}});
 // Nacht: Stall dunkel, nur unter dem Turm glimmt es
 H.bau(function(){NA=H.blatt(342,54);var g=NA.getContext('2d');g.translate(-1192,-777);al(g,.66,function(){[LAGER,TUER,STUETZ].forEach(function(o){R(g,o[0],o[1],o[2],o[1]+o[3]>829?52:o[3],'#0a0c22')})});
  g.clearRect(1363,806,42,23);R(g,1246,803,3,6,'#f4ead0');R(g,1244,808,7,2,EISEN[1]);al(g,.16,function(){oval(g,1247,802,22,16,'#f8b050');oval(g,1247,802,13,10,'#ffd070')});R(g,1247,800,1,3,'#fff0a0')});
 var HT=H;function teil(o){HT.bau(function(){HT.teil(o)})}
 H.bau(function(){TK=HT.blatt(T0.w+10,T0.h);TK.n=null});
 // Korb in sechs Zuständen: 0 leer mit Zettel, 1 bis 3 voller, 4 leer ohne Zettel, 5 leer mit Knochen und Zettel
 H.bau(function(){KA=HT.blatt(30*6,28);var g=KA.getContext('2d');for(var k=0;k<6;k++){g.save();g.beginPath();g.rect(k*30,0,30,28);g.clip();g.translate(k*30+14,6);korb(g,0,0,k>3?0:k);if(k===5)knochen(g,-3,3,0);if(k===0||k===5){R(g,-13,11,27,9,O);R(g,-12,12,25,7,'#fbf4dc');R(g,-12,12,25,1,'#fff');klein(g,HX.t('mehr'),1,13,'#a02a1c')}g.restore()}});
 // Der Turm: ein Bild, bei neuer Neigung in Streifen versetzt. Weit weg und in Ruhe selten neu malen
 teil({id:'turm-neigt',gross:true,rang:0,fps:8,fy:829.01,rect:{x:T0.x-7,y:T0.y,w:T0.w+10,h:T0.h},male:function(g,t){var n=neige(t),u=uhr(t),v=T1.vorhang||(T1.vorhang=teilVon('vorhang')),fern=!v||!v.zu;
  NEIGE=n;tempo('turm-neigt',fern?(u>=FALL&&u<FALL+2.6&&!nacht()?2.5:u>=AUF&&u<OBEN&&!nacht()?.7:u>=OBEN&&u<FALL?1:.3):nacht()?1:u<AUF?.5:u<OBEN?5:u<FALL?3:u<FALL+3.4?8:.5);
   var q=n+(fern?100:0);if(TK.n!==q){TK.n=q;var z=TK.getContext('2d');z.setTransform(1,0,0,1,0,0);z.clearRect(0,0,TK.width,TK.height);z.translate(7-T0.x,-T0.y);kippen(z,fern?TF:TB,n)}g.drawImage(TK,T0.x-7,T0.y)}});
 HT.bau(function(){L4.entferne('gb8-turm')});      // ab jetzt steht der bewegte Turm da
 TEILE.forEach(function(T,i){var q=T.q,w=q[2],h=q[3],m=T.turm?16:0;teil({id:T.id,rang:T.rang,fps:T.fps,fy:829.02+i*.001,rect:{x:q[0]-m/2,y:q[1],w:w+m+(m?4:0),h:h},male:function(g,t){var k=T.folge(t);if(!T.turm){g.drawImage(T.c,k*w,0,w,h,q[0],q[1],w,h);return}
   for(var y=0;y<h;){var d=vers(q[1]+y),j=y+1;while(j<h&&vers(q[1]+j)===d)j++;g.drawImage(T.c,k*w,y,w,j-y,q[0]+d,q[1]+y,w,j-y);y=j}}})});
 teil({id:'dampf',rang:2,fps:6,fy:829.04,rect:{x:1428,y:690,w:46,h:34},male:function(g,t){g.drawImage(DA,(Math.floor(t*6)%10)*30,0,30,34,1434+vers(712),690,30,34)}});
 // Korb am Seil: vor der Laube, neben dem dritten Pfosten
 teil({id:'korb',rang:0,fps:12,fy:856,rect:{x:1391,y:634,w:36,h:222},male:function(g,t){var N=nacht(),y=Math.round(korbY(t)),u=uhr(t),n=N?0:voll(t),ox=1412+vers(637),zug=!N&&u>=AUF&&u<BODEN+1,x=Math.round(ox+(1410-ox)*(y-637)/(KU-637)+(zug?Math.sin(t*2.6)*(y-640)/200:0));tempo('korb',N||u<AUF?2:u>BODEN+1.2?.5:u>=OBEN&&u<FALL?2:u<OBEN?10:15);
  for(var a=640,n0=Math.abs(x-ox)+1,e=y-2,i0=0;i0<n0;i0++){var b=Math.round(640+(e-640)*(i0+1)/n0),sx=ox+(x>ox?i0:-i0);R(g,sx,a,2,b-a,'#3a2814');R(g,sx,a,1,b-a,'#d8bc84');a=b}linie(g,x,y-3,x-8,y+6,'#b89458',1);linie(g,x,y-3,x+8,y+6,'#b89458',1);
  if(!N&&u>OBEN+1)n=u>OBEN+4.4?0:u>OBEN+2.8?1:2;var k=N?0:n?n:u>=FALL?5:u>OBEN?4:4;g.drawImage(KA,k*30,0,30,28,x-14,y-6,30,28);
  if(u>=BODEN&&u<BODEN+.7&&!N){var s=(u-BODEN)/.7;al(g,1-s,function(){for(var i=0;i<6;i++)oval(g,1410+(i-2.5)*(3+s*3),853-s*4*hs(i),1+s,1+s*.6,'#e0c490')})}}});
 // Was vom Balkon kommt: bei Tag Knochen, bei Nacht der Nachttopf
 teil({id:'wurf',rang:1,fps:12,fy:829.05,rect:{x:1396,y:626,w:112,h:128},male:function(g,t){var i,s;if(!nacht()){var u=uhr(t)-OBEN-1.2,an=u>0&&u<6;tempo('wurf',an?12:1.5);if(!an)return;
    for(i=0;i<4;i++){s=u-i*1.25;if(s<0||s>1.05)continue;var x=1470+vers(640)-s*(38+i*7),y=638-s*46+s*s*150;if(y>748||x<1402)continue;knochen(g,Math.round(x),Math.round(y),Math.floor(t*9+i))}return}
   var v=t%14;tempo('wurf',v<3?12:2);if(v>3)return;var d=vers(642);if(v<2){R(g,1500+d-6,638,9,7,O);R(g,1500+d-5,639,7,5,'#f4ead0');R(g,1500+d-8,640,3,3,GOLD)}
   if(v>.5&&v<2.6)for(i=0;i<16;i++){s=v-.5-i*.08;if(s<0||s>.72)continue;var py=644+s*30+s*s*170;if(py>752)continue;R(g,1495+d-s*8+hs(i)*3,py,2,3,i%3?'#d8d850':'#f4f0a0')}}});
 // Wäsche zwischen Mast und Turm: strafft sich, wenn er sich neigt
 var ST=[['#c8bca0',10,11],['g',22,13],['#8f7a9a',9,14],['#c87a5a',12,10],['s',16,14],['#a8b890',10,12]];
 var WN=6,WX=[];(function(){var x=0;ST.forEach(function(S){WX.push(x);x+=S[1]})})();
 function stoff(g,S,k0,i){var b=S[1],w=S[2],gold=S[0]==='g';for(var k=0;k<b;k++){if(S[0]==='s'&&k>5&&k<10)continue;var o=Math.sin(k0/WN*2*PI+k*.35+i*2)*1.1,l=w+Math.round(o)-(gold&&Math.abs(k-11)<2?5:0),c=gold?(k%5===0?'#c8901e':GOLD):S[0]==='s'?'#d8d0c0':S[0];R(g,k,2,1,l,o>.4?shade(c,1.15):c);R(g,k,2+l,1,1,O)}
  R(g,0,0,2,3,'#a87438');R(g,b-2,0,2,3,'#a87438');if(gold){R(g,2,3,18,2,'#fff2a8');[6,11,16].forEach(function(q){R(g,q,6,2,2,'#a02a3a')})}else if(S[0]!=='s')R(g,(b>>1)-1,7,3,3,'#1c140c')}
 HT.bau(function(){WA=HT.blatt(80,20*WN);var g=WA.getContext('2d');for(var k=0;k<WN;k++)ST.forEach(function(S,i){g.save();g.translate(WX[i],k*20);stoff(g,S,k,i);g.restore()})});
 teil({id:'waesche',rang:1,fps:5,fy:829.045,rect:{x:1193,y:662,w:240,h:48},male:function(g,t){var x0=1195,y0=669,x1=1415+vers(700),y1=684,h=8-(x1-1421)*.55+Math.sin(t*1.7),x=x0,i;
   function seilY(x){var u=(x-x0)/(x1-x0);return Math.round(y0+(y1-y0)*u+h*4*u*(1-u))}while(x<x1){var y=seilY(x),e=x+4;while(e<x1&&seilY(e)===y)e+=4;e=Math.min(e,x1);R(g,x,y,e-x,1,'#4a3820');R(g,x,y-1,e-x,1,'#d8c08c');x=e}
   for(i=0;i<6;i++){var bx=1212+i*31,b=ST[i][1];g.drawImage(WA,WX[i],((Math.floor(t*5)+i*2)%WN)*20,b,20,bx,seilY(bx+b/2)-2,b,20)}}});
 // Stroh rieselt vom Dach, mehr wenn der Turm schwingt
 teil({id:'halme',rang:3,fps:9,fy:857,rect:{x:1300,y:764,w:90,h:92},male:function(g,t){var u=uhr(t),a=u>=FALL&&u<FALL+3?u-FALL:u>7&&u<10?u-7:-1,n=u>=FALL?9:4;if(nacht())a=-1;tempo('halme',a<0?1:6);if(a<0)return;
   for(var i=0;i<n;i++){var v=a/(1.7+hs(i)*1.2)-hs(i*4)*.15;if(v<0||v>1)continue;var x=1306+hs(i*3+n)*72+Math.sin(v*9+i)*4,y=766+v*88,f=Math.floor(t*4+i)&1;R(g,x,y,f?5:3,1,STROH[i%3]);if(!f)R(g,x+2,y+1,2,1,'#8a6624')}}});
 // Die Münze aus dem Intro steht auf einer Spindel über dem Namensschild, vor der Wäscheleine
 if(MUENZE.an)MUENZE.bild.then(function(im){if(!im)return;var S=MUENZE.s,c=null;HT.bau(function(){c=HT.blatt(S*MUENZE.n,S);c.getContext('2d').drawImage(im,0,0)});
  teil({id:'muenze',gross:true,rang:0,fps:4,fy:829.08,rect:{x:MUENZE.x-S/2,y:MUENZE.y,w:S,h:S+7},male:function(g,t){var v=T1.vorhang||(T1.vorhang=teilVon('vorhang')),x=MUENZE.x,u=MUENZE.y+S;tempo('muenze',v&&v.zu?4:2);
   linie(g,x-22,u+1,x-5,u+4,O,3);linie(g,x+20,u+1,x+4,u+4,O,3);linie(g,x-21,u+2,x-5,u+5,HOLZ,1);linie(g,x+21,u+2,x+5,u+5,HOLZ,1);R(g,x-7,u+1,14,6,O);R(g,x-6,u+2,12,4,GOLD);R(g,x-6,u+2,12,1,'#fff2a8');R(g,x-6,u+5,12,1,'#a8741c');R(g,x-3,u-2,6,4,O);R(g,x-2,u-2,4,4,EISEN[1]);
   g.drawImage(c,muenzBild(t)*S,0,S,S,x-S/2,MUENZE.y,S,S)}})});
 // Nacht: Stall dunkel, oben brennt jede Kerze, die unten fehlt
 teil({id:'nacht',rang:9,fps:1,fy:829.06,rect:{x:1192,y:777,w:342,h:54},male:function(g){if(nacht())g.drawImage(NA,1192,777)}});
 teil({id:'licht',rang:2,fps:5,fy:829.07,rect:{x:1424,y:614,w:112,h:90},male:function(g,t){if(!nacht())return;var k=hs(Math.floor(t*5)),d=vers(642),i;al(g,.2+k*.08,function(){oval(g,1472+d,642,24,17,'#ffc040');oval(g,1472+d,642,15,12,'#ffe890')});
   for(i=0;i<10;i++){var x=1434+i*8+vers(638);R(g,x,636,2,4,'#fff4dc');R(g,x,633+((i+Math.floor(t*5))%3?0:1),2,3,i&1?'#ffd050':'#fff0a0')}al(g,.3,function(){oval(g,1469+vers(676),676,9,9,'#ffb040')})}});
 // KO8 (KOMITEE_FAHRPLAN.md): Kellerfenster des Komitees im Gras vor dem Strohlager. Bild 0 dunkel, 1 bis 7 Kerzenschein mit Schatten der Streitenden; warmer Schein auf dem Boden. Brennt, solange L4KOLEBEN.licht() es sagt
 var KE=null,KW=70,KH=36;HT.bau(function(){KE=HT.blatt(KW*8,KH);var g=KE.getContext('2d');for(var k=0;k<8;k++){g.save();g.beginPath();g.rect(k*KW,0,KW,KH);g.clip();g.translate(k*KW,0);kellerfenster(g,k);g.restore()}});
 teil({id:'keller',rang:1,fps:6,fy:851,rect:{x:1227,y:830,w:KW,h:KH},male:function(g,t){var K=root.L4KOLEBEN,an=!!K&&K.licht(HX.stunde());tempo('keller',an?6:1);g.drawImage(KE,(an?KELLERFOLGE[Math.floor(t*6)%KELLERFOLGE.length]:0)*KW,0,KW,KH,1227,830,KW,KH)}});
 HT.bau(function(){HB.width=0;HB=null;FERTIG=true})}
// Niedriges Bogenfenster aus Bruchstein, halb im Boden: Gitter, Spinnwebe, Unkraut, ein vergessener Krug
var KELLERFOLGE=[1,1,2,1,3,3,2,1,4,4,4,2,1,2,5,5,5,1,2,1,6,6,3,1,2,7,7,7,2,1];
function kellerfenster(g,k){var x,y,i,m=35,b=17,GL=['#b8641c','#e8962c','#ffc654','#fff0ae'],ST=['#8f8878','#7a7365','#a39b88','#67604f'];
 if(k){for(i=3;i>0;i--)al(g,.1+(k&1)*.02,function(){for(y=0;y<13;y++){var w=(12+y*1.7)*(.5+i*.2);R(g,Math.round(m-w),22+y,Math.round(w*2),1,'#ffb040')}})}
 al(g,.3,function(){R(g,m-22,21,46,3,'#1c2010')});
 for(i=0;i<=10;i++){var a=PI*i/10,X=Math.round(m-Math.cos(a)*19),Y=Math.round(20-Math.sin(a)*15);R(g,X-4,Y-3,8,7,O);R(g,X-3,Y-2,6,5,ST[(i*7)%4]);R(g,X-3,Y-2,6,1,'#c2baa4');R(g,X+1,Y+1,1,1,'#565042')}
 for(y=6;y<21;y++){var h=Math.round(Math.sqrt(Math.max(0,1-Math.pow((20-y)/14,2)))*b);R(g,m-h,y,2*h,1,O);if(h>1)R(g,m-h+1,y,2*h-2,1,k?GL[y<9?0:y<12?1:y<17?2:3]:y<12?'#0b0908':'#15110e')}
 if(k){R(g,m-9,15,1,5,'#fff');R(g,m+8,16,1,4,'#fff');      // zwei Kerzen
  // Schatten: Hut mit Feder, erhobene Faust, Heiligenschein, hohe Kragen
  var S='#4a1e08';if(k===2||k===5){R(g,m-6,13,12,2,S);R(g,m-3,9,6,5,S);R(g,m+2,8,1,3,S);R(g,m-3,15,6,6,S)}if(k===3){R(g,m-13,12,5,5,S);R(g,m-14,17,8,4,S);R(g,m-6,10,2,8,S);R(g,m-7,9,4,3,S)}
  if(k===4){R(g,m+4,12,5,5,S);R(g,m+2,17,9,4,S);R(g,m+2,9,9,1,S)}if(k===5){R(g,m+9,13,4,4,S);R(g,m+8,17,6,4,S)}if(k===6){R(g,m-4,12,5,5,S);R(g,m-7,11,2,8,S);R(g,m+2,11,2,8,S);R(g,m-5,17,8,4,S)}if(k===7){[-12,-2,7].forEach(function(q,i){R(g,m+q,13-i%2,5,5,S);R(g,m+q-1,18-i%2,7,3,S);R(g,m+q+5,9,2,8,S)})}}
 else{R(g,m-14,14,5,1,'#5a5a58');R(g,m-12,12,1,5,'#4a4a48');R(g,m-15,17,3,1,'#4a4a48');R(g,m+5,17,1,1,'#c8d040');R(g,m+8,17,1,1,'#c8d040')}      // Spinnwebe, zwei Augen
 for(i=-12;i<=12;i+=6){R(g,m+i-1,6+Math.abs(i)/3,3,15-Math.abs(i)/3,O);R(g,m+i,7+Math.abs(i)/3,1,13-Math.abs(i)/3,k?'#8a6a44':EISEN[1])}R(g,m-16,13,32,2,O);R(g,m-15,13,30,1,k?'#8a6a44':EISEN[1]);
 R(g,m-22,20,44,4,O);R(g,m-21,20,42,2,'#a39b88');R(g,m-21,22,42,1,'#67604f');R(g,m-6,20,1,3,'#565042');R(g,m+9,20,1,3,'#565042');if(k)R(g,m-15,20,30,1,'#ffd27a');
 for(i=0;i<13;i++){var q=i<7?m-27+i*1.5:m+16+(i-7)*2;R(g,q,18+(i*5)%4,1,6-(i*5)%4,i%3?'#5f7a34':'#7c9a44')}
 R(g,m+23,15,8,9,O);R(g,m+24,16,6,7,'#a85c34');R(g,m+24,16,2,7,'#c87a4a');R(g,m+25,13,4,3,O);R(g,m+26,14,2,2,'#7a3f22');R(g,m+27,18,1,3,O)}
var SCHILDER=['name','unter1','unter2','meer','ruhig','miete1','miete2','miete3','vermieter1','vermieter2','zahlen1','zahlen2','schritt1','schritt2','eintopf','wer','penthouse','waende','arbeit','korb1','korb2','mehr','lehnen1','lehnen2','lot1','lot2','lot3','schlaeft','passt','gesetz','maus'];
if(G.melde({id:'ludus',masse:MASSE,raum:raum,vorn:vorn,bilder:bilder,leben:leben,schilder:SCHILDER})){
 // Antippen und Rahmen folgen dem Turm; Grundfläche, Tür und Anker bleiben
 (function(){var o=L4.ortVon('ludus'),b=o&&o.box,q=o&&o.rect;if(!q||!b)return;var r=q.x+q.w,u=q.y+q.h;o.poly=[q.x,q.y+28].concat(MUENZE.an?[1322,q.y+28,1322,MUENZE.y+8,1388,MUENZE.y+8,1388,q.y+28]:[],[1396,q.y+28,1396,T0.y,r,T0.y,r,u,q.x,u]);o.box={x:b.x,y:T0.y,w:b.w,h:b.y+b.h-T0.y}})();
 root.L4GEBLUDUS={MUENZE:MUENZE,muenzBild:muenzBild,uhr:uhr,korbY:korbY,neige:neige,versatz:versatz,voll:voll,streit:streit,TEILE:TEILE,neigung:function(){return NEIGE},fertig:function(){return FERTIG},UHR:{UMLAUF:UMLAUF,AUF:AUF,OBEN:OBEN,FALL:FALL,BODEN:BODEN}}}
})(typeof self!=='undefined'?self:this);
