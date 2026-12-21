// WAS DIE DATEI TUT: Das neue Haus Barracks (GEBAEUDE_FAHRPLAN.md, Schritt GB2), self.L4GEBKASERNE nur für Tests. Das schlechteste Gasthaus der Welt: Der Lanista nennt es Hotel und hat sich selbst einen Stern gegeben.
// · Durchhängendes Dach, von Speeren und einem Ruder gestützt, darauf HOTEL in Einzelbrettern; oben Zimmer hinter einem Geländer aus Krücken und Schwertern, unten Laube mit Markise.
// · Innen (RAUM) wie im Untergeschoss (unten/kaserne.js): Stein, Fackeln, Etagenbetten mit Flickendecken und Kreidenamen, Treppe hinab, Zähltafel mit denselben Zahlen (Betten und Bewohner echt, sonst ohne Zahl).
//   Oben das Versprechen, unten die Wahrheit: No Snoring / Snoring Is a Privilege, Fresh Towel / Shared, Rooms / Beds.
// · Bewegt: nachts hebt das Schnarchen die Ziegel (großes Teil, auch in der Übersicht), am Tag hüpfen sie, wenn eine Stütze rutscht und sich fängt. Dieselbe Uhr (rutsch) treibt Stütze, Ziegel und Staub.
//   Streifen (TEILE) sind deckend: Raum, Teil, Vorderwand davor; die Ruhelage steckt im festen Bild. RB, VB = Blätter in Hausgröße nur beim Vorzeichnen, danach freigegeben.
// Texte sprache/geb-kaserne-en.json. Nichts im Spielstand. Notausschalter ?gb2=0. Werkzeug tools/gb-haus.cjs gb2, Test tests/at3-gb2.cjs.
(function(root){
'use strict';
var L4=root.L4,G=root.L4GEB,Z=G&&G.werk;if(!L4||!Z||!Z.R||!Z.klein)return;
var R=Z.R,al=Z.al,oval=Z.oval,linie=Z.linie,klein=Z.klein,kleinB=Z.kleinB,brett=Z.brett,seil=Z.seil,shade=Z.shade,hs=Z.hs,O=Z.O,PI=Math.PI;
var MASSE={x:62,y:392,w:392,h:270,fy:660},X=MASSE.x,Y=MASSE.y,W=MASSE.w,H=MASSE.h;
var ROSA='#dc917a',DACH='#3d8580',WAND=['#5e5247','#675a4d','#54493f','#716253','#4c4239'],FUGE='#2c2520',HOLZ=['#6a4d2c','#4b3620','#24180e'],EISEN=['#3a3a40','#6b6b73'],KREIDE='#d8d2c4',STROH=['#a08c52','#8a7a4a','#b59f60','#6f6138'];
var DECKE=[['#a8433c','#d0685a','#6d2824'],['#3f7a58','#62a57c','#27513a'],['#4562a0','#6c8bcb','#2c406c'],['#c08a30','#e4b655','#7e5819'],['#7d4b86','#a872b2','#50305a']];
function blatt(w,h){return L4._leinwand(w,h)}
function gross(g,s,cx,y,f,c){g.save();g.translate(Math.round(cx-kleinB(s)*f/2),Math.round(y));g.scale(f,f);klein(g,s,0,0,c,'left');g.restore()}
// Schief, aber scharf: Spalten um ganze Punkte versetzt statt gedreht
function schief(g,x,y,w,h,k,male){var c=blatt(w+6,h+6),q=c.getContext('2d'),i=0;q.translate(3,3);male(q);while(i<w+6){var d=Math.round((i-3-w/2)*k),j=i;while(j<w+6&&Math.round((j-3-w/2)*k)===d)j++;g.drawImage(c,i,0,j-i,h+6,x-3+i,y-3+d,j-i,h+6);i=j}c.width=0}
// Brettschild mit Kleinschrift, Zeilen mittig
function tafel(g,x,y,w,zl,o){o=o||{};var h=zl.length*7+4,k=o.k||0;schief(g,x,y,w,h,k,function(q){brett(q,0,0,w,h,o.f||'#d9b36e',o.s||5,{ohneNagel:1})});
 zl.forEach(function(s,i){var c=o.rot===i?'#a02a1c':o.c||'#2f1c0e',bx=Math.round(x+w/2-kleinB(s)/2);for(var j=0;j<s.length;j++){var b=kleinB(s[j]);klein(g,s[j],bx,y+3+i*7+Math.round((bx+b/2-x-w/2)*k),c,'left');bx+=b+1}})}      // Buchstabe für Buchstabe versetzt, keiner zerreißt

// ══════ Dach ══════
function first(x){return 436+.07*(x-92)+19*Math.sin(PI*Math.max(0,Math.min(1,(x-92)/296)))}
function traufe(x){return 489+11*Math.sin(PI*(x-76)/362)}
var REIHEN=7,SX0=250,SX1=376;
function hub(x,r,k){if(!k||x<SX0||x>SX1)return 0;var u=(x+4-SX0)/(SX1-SX0);return Math.round(k*1.6*Math.pow(Math.max(0,Math.sin(PI*u)),.8)*(.45+.55*Math.sin(PI*(r+1.4)/8.5))*(.72+.5*hs(x*3.1+r*7)))}
function ziegelfarbe(s){var k=hs(s);return k>.965?'#b8603c':k>.92?'#6a9a86':k>.905?'#c9b27a':shade(DACH,.78+.4*hs(s*2.3))}
// Ziegel der Reihen a bis b zwischen xa und xb; k = Hub in Punkten (Schnarchen). Von oben nach unten, jede Reihe liegt auf der vorigen
function dach(g,xa,xb,a,b,k){for(var r=a;r<b;r++){var v=(r+.5)/REIHEN,l=92-16*v,rr=388+47*v;for(var x=72+((r&1)?4:0);x<440;x+=8){if(x<xa||x+8>xb||x<l-4||x>rr-3)continue;
  var y0=first(x+4),h=(traufe(x+4)-y0)/REIHEN,s=r*71+x,y=Math.round(y0+r*h)-hub(x,r,k),d=Math.max(0,hub(x,r,k));
  if(d>1){R(g,x,y+7,8,d,'#120a08');if(d>3)R(g,x+1,y+8,6,1,'#7a3c14')}
  if(hs(s*1.7)<.02){R(g,x,y,8,8,'#170f0c');R(g,x+1,y+5,6,1,'#4a3020');continue}
  var c=ziegelfarbe(s),hh=Math.ceil(h)+1;R(g,x,y,8,hh+1,shade(c,.36));R(g,x,y,7,hh,c);R(g,x,y,7,1,shade(c,1.38));R(g,x,y+hh-1,7,1,shade(c,.62));if(hs(s*5)>.93)R(g,x+2,y+3,4,2,'#8ea05a');
  if(r===REIHEN-1&&hs(s*2.9)>.12)R(g,x,y+8,7,1+(hs(s*4.1)*4|0),shade(c,.7))}}}
function firstziegel(g,xa,xb,k){for(var x=92;x<388;x+=8){if(x<xa||x+8>xb||hs(x*7.7)<.06)continue;var y=Math.round(first(x+4))-4-hub(x,0,k)-(hs(x)>.75?1:0),c=hs(x*3)>.86?'#b8603c':shade(DACH,1.1);R(g,x-1,y-1,10,7,O);R(g,x,y,8,5,c);R(g,x,y,8,1,shade(c,1.45))}}
function speerspitze(g,x,y){var i;R(g,x-1,y,4,12,O);R(g,x,y,2,12,'#8c6740');for(i=0;i<9;i++){var b=i<5?i*.7:4-(i-5)*.8;R(g,x+.5-b,y-9+i,b*2+1,1,i&1?'#c2cccc':'#aab6b8');R(g,x-.5-b,y-9+i,1,1,O);R(g,x+1.5+b,y-9+i,1,1,O)}R(g,x,y-8,1,7,'#f2f8f8');R(g,x-1,y+1,4,2,'#a8322c');R(g,x+3,y+2,3,1,'#a8322c');R(g,x+4,y+3,3,1,'#7a2420');
 R(g,x-4,y+10,3,3,'#170f0c');R(g,x+3,y+9,3,3,'#170f0c');R(g,x-5,y+8,3,2,shade(DACH,1.3));R(g,x+5,y+7,3,2,shade(DACH,1.2))}      // gesplitterte Ziegel um das Loch
function ruderblatt(g){var x,y;for(y=492;y<533;y++){x=302-Math.round((y-492)*.07);var b=y<497?5+(y-492)*.6:y>526?8-(y-526)*.9:8;R(g,x-b-1,y,b*2+2,1,O);R(g,x-b,y,b*2,1,'#d8a45c');R(g,x-b,y,2,1,'#f6d08c');R(g,x+b-2,y,2,1,'#9a6a34');if(y>505&&y<512)R(g,x-b,y,b*2,1,'#c93a3a')}R(g,300,512,1,14,'#9a6a34');}
// Das bewegte Stück samt allem, was darauf liegt
function dachStueck(g,k,teil){var x,y,m=4;if(teil!==2){if(k){for(x=SX0;x<SX1;x++){y=Math.round(first(x))-1;R(g,x,y,1,Math.round(traufe(x))-y,'#120a08')}}
 dach(g,SX0-8,SX1+8,0,m,k)}if(teil===1)return;dach(g,SX0-8,SX1+8,m,REIHEN,k);firstziegel(g,SX0-8,SX1+8,k);var h=hub(312,4,k);
 oval(g,340,479-h,11,10,O);oval(g,340,479-h,10,9,'#a8322c');oval(g,340,479-h,8,7,'#c9483a');R(g,332,478-h,17,2,'#e0b050');R(g,339,471-h,2,17,'#e0b050');oval(g,340,479-h,3,3,O);oval(g,340,479-h,2,2,'#d8dcd0');R(g,346,473-h,3,1,O);      // Schild als Flicken
 speerspitze(g,296,476-h);if(teil)ruderblatt(g)}

// ══════ Raum ══════
function stein(g,x0,x1,y0,y1,s){R(g,x0,y0,x1-x0,y1-y0,FUGE);for(var y=y0,r=0;y<y1;r++){var h=Math.min(y1-y,7+(hs(r+s)*3|0));for(var x=x0-(hs(r*3+s)*12|0),i=0;x<x1;i++){var w=12+(hs(r*7+i+s)*13|0),a=Math.max(x,x0),b=Math.min(x+w-1,x1);if(b>a){var c=shade(WAND[(hs(r*13+i*5+s)*5)|0],1.12);R(g,a,y,b-a,h-1,c);R(g,a,y,b-a,1,shade(c,1.22));if(hs(i*9+r+s)>.88)R(g,a+1,y+2,2,1,FUGE)}x+=w}y+=h}}
function bodenplatten(g,x0,x1){R(g,x0,622,x1-x0,18,FUGE);for(var r=0;r<3;r++)for(var x=x0-(r*9),i=0;x<x1;i++){var w=20+(hs(r*5+i+x0)*12|0),a=Math.max(x,x0),b=Math.min(x+w-1,x1),c=shade(WAND[(hs(r+i*3+x0)*5)|0],1.35);if(b>a){R(g,a,623+r*6,b-a,5,c);R(g,a,623+r*6,b-a,1,shade(c,1.2))}x+=w}for(i=0;i<(x1-x0)/6;i++)R(g,x0+hs(i+x0)*(x1-x0-4),624+hs(i*3)*14,3,1,STROH[i&3])}
function decke(g,x,y,w,n){var f=DECKE[n%5],i;for(i=0;i<w;i++){var u=i/w,o=Math.round(Math.sin(u*9+n)*.8-(u<.3?1:0));R(g,x+i,y-o,1,11+o,f[0]);R(g,x+i,y-o,1,2,f[1]);R(g,x+i,y+10,1,1+((i*7+n)%3),f[2])}
 R(g,x+6,y+3,7,6,DECKE[(n+2)%5][0]);R(g,x+6,y+3,7,1,DECKE[(n+2)%5][1]);R(g,x+20,y+2,8,5,DECKE[(n+3)%5][0]);[5,13].forEach(function(q){R(g,x+q,y+4,1,1,'#f0e6c8');R(g,x+q,y+7,1,1,'#f0e6c8')});R(g,x+19,y+4,1,1,'#f0e6c8');R(g,x+28,y+3,1,1,'#f0e6c8')}
// Pritsche wie unten: 57 lang, Kissen links, Name in Kreide am Seitenbrett, tot = durchgestrichen
function pritsche(g,x,b,n,name,tot){R(g,x-1,b-27,58,16,O);R(g,x,b-26,56,14,'#a89a78');R(g,x+1,b-25,14,12,'#8a7f62');R(g,x+2,b-25,12,10,'#e0d5b4');R(g,x+2,b-17,12,2,'#b8ab88');R(g,x+4,b-23,3,1,'#fffbe6');decke(g,x+16,b-25,40,n);
 R(g,x-1,b-13,59,9,O);R(g,x,b-12,57,7,'#7a5530');R(g,x,b-12,57,1,'#b08048');for(var i=0;i<6;i++)R(g,x+3+i*9,b-9+(i%3),5,1,'#5c3e20');klein(g,name,x+29,b-11,KREIDE);if(tot)linie(g,x+25-name.length*2,b-9,x+33+name.length*2,b-9,'#d8412f',1);
 [x+1,x+51].forEach(function(q){R(g,q,b-5,4,6,O);R(g,q+1,b-5,2,5,'#83633b')})}
function etagenbett(g,x,b,n,namen){pritsche(g,x,b,n,namen[0],namen[2]);pritsche(g,x,b-30,n+1,namen[1],namen[3]);[x-2,x+54].forEach(function(q){R(g,q-1,b-61,6,62,O);R(g,q,b-60,4,60,'#83633b');R(g,q,b-60,1,60,'#b08b58');R(g,q-1,b-62,6,3,'#9b7848')});for(var i=0;i<3;i++)R(g,x+44,b-9-i*8,10,2,'#c09058')}
function halter(g,x,y){al(g,.25,function(){oval(g,x,y-3,13,14,'#f3a04a')});al(g,.3,function(){oval(g,x,y-4,7,9,'#ffc86a')});R(g,x-2,y,5,3,O);R(g,x-1,y,3,2,EISEN[1]);R(g,x-1,y+2,3,9,O);R(g,x,y+2,1,8,'#8c6740')}
function flamme(g,x,y,k){var h=[9,11,8,10][k],d=[0,1,0,-1][k];for(var i=0;i<h;i++){var b=(1-i/h)*3.4;R(g,x+.5-b+d*i/h*2,y-i,b*2,1,i<2?'#e0601c':i<h*.6?'#f6a22c':'#ffe28a')}R(g,x,y-4,2,3,'#fff6cc')}
function eimer(g,x,b){R(g,x-1,b-14,16,15,O);for(var i=0;i<5;i++)R(g,x+i*3-(i>4?1:0),b-13,2.6,13,i&1?'#8a6236':'#9c7244');R(g,x,b-10,14,2,EISEN[1]);R(g,x,b-4,14,2,EISEN[1]);R(g,x,b-14,14,2,'#6aa6b4');R(g,x+2,b-14,5,1,'#d2f0f0')}
// Treppe hinab: Bögen wie im Gewölbe unten, jeder tiefer und dunkler, hinten Fackelschein. l = 0 bis 3
function treppe(g,l){var i,x,cx=329;R(g,304,584,50,76,'#0c0807');for(i=0;i<5;i++){var w=25-i*3.4,t=594+i*7,c=shade('#7d6c5a',(1-i*.15)*(.8+l*.06));for(x=-w;x<=w;x++){var d=Math.sqrt(Math.max(0,1-x*x/(w*w))),y=t+Math.round((1-d)*w*.5);R(g,cx+x,y,1,660-y,((x+40)|0)%6===0?FUGE:c)}for(x=-w+3;x<=w-3;x++){d=Math.sqrt(Math.max(0,1-x*x/((w-3)*(w-3))));y=t+4+Math.round((1-d)*w*.5);R(g,cx+x,y,1,660-y,'#120c0a')}
  for(var q=0;q<4;q++){var yy=t+16+q*11;if(yy<654){R(g,cx-w,yy,3,1,FUGE);R(g,cx+w-3,yy,3,1,FUGE)}}}
 for(i=0;i<16;i++){var v=(1-i/16)*(.45+l*.18);oval(g,cx,643,9-i*.5,13-i*.75,'rgb('+(40+190*v*i/16|0)+','+(22+96*v*i/16|0)+','+(12+30*v*i/16|0)+')')}
 for(i=0;i<5;i++){w=23-i*2.7;y=656-i*3;c=shade('#8d7c68',1-i*.13);R(g,cx-w,y,w*2,3,c);R(g,cx-w,y,w*2,1,shade(c,1.35))}}
var RAUM=[
 function(g){stein(g,84,200,569,624,3);bodenplatten(g,84,200)},function(g){stein(g,200,296,569,624,9);bodenplatten(g,200,296)},function(g){stein(g,366,434,569,624,14);bodenplatten(g,366,434);treppe(g,1)},
 function(g){al(g,.55,function(){R(g,84,569,350,7,'#0c0807')});etagenbett(g,92,639,0,['MAX','NERO',1,0])},function(g){etagenbett(g,152,639,2,['IVO','SOL',0,1])},
 function(g,H){pritsche(g,229,639,4,'REX',1);halter(g,213,588);      // Zähltafel, das eine Handtuch
  R(g,225,573,57,28,O);R(g,226,574,55,26,'#8a6236');R(g,227,575,53,24,'#27312c');R(g,226,574,55,1,'#c09258');
  for(var y=0;y<19;y++){var d=y>12?1:0;R(g,208+d,605+y,11,1,O);R(g,209+d,605+y,9,1,y===4||y===6?'#5a86b0':'#e6dcc0')}R(g,212,617,4,3,'#8a2a1c');R(g,212,602,1,3,EISEN[1]);klein(g,H.t('kreide1'),254,602,KREIDE);klein(g,H.t('kreide2'),268,608,KREIDE)},
 function(g,H){var i;      // Empfang: Schlüsselwand, Tresen mit Schwert, Klingel und Gästebuch
  R(g,389,574,39,5,O);R(g,390,575,37,3,'#a8743e');R(g,390,575,37,1,'#d8a064');
  R(g,372,616,60,24,O);for(i=0;i<8;i++){R(g,373+i*7,620,6,20,i&1?'#5d4a86':'#6a5698');R(g,373+i*7,620,1,20,'#8f7cc0')}brett(g,370,614,63,5,'#a8743e',9);R(g,374,626,54,1,'#d9ab4c');
  R(g,376,608,9,6,O);oval(g,380,611,4,3,'#d8a83c');R(g,378,609,3,1,'#fff0b0');R(g,376,613,9,1,'#8a6a24');R(g,380,606,1,2,O);
  R(g,389,607,19,8,O);R(g,390,608,8,6,'#f0e6c8');R(g,399,608,8,6,'#e2d6b2');for(i=0;i<2;i++){R(g,391,610+i*2,5,1,'#6a5a44');R(g,400,610+i*2,i?2:5,1,'#6a5a44')}R(g,404,613,3,1,'#a02a1c');
  R(g,418,590,3,24,O);R(g,419,602,1,12,'#dfe8e8');R(g,418,602,1,12,'#96a4a8');R(g,414,600,11,3,O);R(g,415,601,9,1,'#d8a83c');R(g,419,591,1,9,'#7a4c2a');oval(g,419,590,2,2,'#d8a83c');tafel(g,379,621,44,[H.t('abreise1'),H.t('abreise2')],{k:.03,s:12,f:'#e8d7a6',rot:1})},
 // Oben: vier Zimmer, keines hält, was das Schild verspricht
 function(g){var i,x;R(g,96,502,330,46,'#3a2420');for(i=0;i<330;i+=9){R(g,96+i,502,8,46,i%2?'#7a4a54':'#8a5660');if(hs(i)>.6)R(g,96+i,506+hs(i*3)*26,8,2,'#54323a')}al(g,.45,function(){R(g,96,502,330,6,'#120a08')})},
 function(g){var i,x=108;      // Flitterwochen: Herz am Kopfende, zwei Handschellen
  R(g,x,519,3,24,O);oval(g,x+7,517,6,6,O);oval(g,x+18,517,6,6,O);oval(g,x+7,517,5,5,'#c93a3a');oval(g,x+18,517,5,5,'#c93a3a');for(i=0;i<9;i++)R(g,x+3+i,519+i,20-i*2,1,'#c93a3a');R(g,x+4,514,3,2,'#f29a8a');linie(g,x+13,512,x+10,519,'#6d1a1a',1);linie(g,x+10,519,x+14,527,'#6d1a1a',1);
  R(g,x,526,54,20,O);R(g,x+1,527,52,4,'#e8dcc0');decke(g,x+14,528,38,0);R(g,x+2,525,12,6,O);R(g,x+3,526,10,4,'#fff6dc');
  [x+33,x+45].forEach(function(q,j){for(i=0;i<4;i++)R(g,q+(i&1),509+i*2,2,2,EISEN[1]);R(g,q-1,517,5,5,'#b8c0c0');R(g,q,518,3,3,'#8a5660')})},
 function(g){      // Economy: geschlafen wird über dem Seil
  R(g,224,516,64,1,'#5d4a2a');for(var x=0;x<64;x++)R(g,224+x,515+Math.round(5*Math.sin(PI*x/64)),1,2,x&2?'#dcc08a':'#a88a54');R(g,222,512,3,8,EISEN[1]);R(g,287,512,3,8,EISEN[1]);
  [[232,'#e0d5b4'],[250,'#c9b48a'],[268,'#d8a8a0']].forEach(function(p,i){R(g,p[0]-1,515+(i===1?2:0),14,9,O);R(g,p[0],516+(i===1?2:0),12,7,p[1]);R(g,p[0],516+(i===1?2:0),12,1,'#fffbe6');R(g,p[0]+5,514+(i===1?2:0),2,10,'#8a6a3a')})},
 function(g){      // Fließend Wasser: Fleck an der Decke, Hocker, Eimer
  oval(g,373,506,14,4,'#4a2c30');oval(g,373,505,9,3,'#2c1a1c');brett(g,364,537,20,3,'#8c6740',3);R(g,366,540,3,8,'#5d4028');R(g,379,540,3,8,'#5d4028');eimer(g,367,537);
  R(g,322,526,38,20,O);R(g,323,527,36,4,'#d8ccaa');decke(g,331,528,28,2);R(g,324,526,8,4,'#8d8d86');R(g,325,525,5,2,'#b9b9b0')},      // Kopfkissen: ein Stein
 function(g){R(g,394,508,30,38,'#0e1418');R(g,396,510,26,36,'#7fb2b8');R(g,396,510,26,12,'#a8d0d0');R(g,396,528,26,18,'#7b9a52');R(g,420,508,4,38,'#5d4028')}
];

// ══════ Vorderseite ══════ auf ein eigenes Blatt, Öffnungen danach ausgestanzt
var OBEN=[[104,507,64,40],[186,511,20,24],[222,507,68,40],[316,507,68,40],[394,508,30,39]],UNTEN=[[88,566,108,74],[206,566,84,74],[372,566,58,74]];
function putz(g,x,y,w,h,c,s){R(g,x,y,w,h,c);for(var i=0;i<w*h/22;i++){var k=hs(s+i*1.7);R(g,x+hs(s+i)*(w-5),y+hs(s+i*3.3)*(h-2),1+k*5,1+(k>.8?1:0),k>.6?shade(c,1.1):k>.25?shade(c,.9):shade(c,.78))}}
function ziegelfleck(g,x,y,w,h){R(g,x-1,y-1,w+2,h+2,shade(ROSA,.55));for(var r=0;r*4<h;r++)for(var q=-(r&1)*4;q<w;q+=8){var a=Math.max(0,q),b=Math.min(w,q+7);if(b>a)R(g,x+a,y+r*4,b-a,3,shade('#a2503a',.85+.35*hs(q+r*9)))}}
function loch(g,o){g.clearRect(o[0],o[1],o[2],o[3])}
function rahmen(g,o,c){var x=o[0],y=o[1],w=o[2],h=o[3];[[x-4,y-4,w+8,4],[x-4,y,4,h],[x+w,y,4,h]].forEach(function(r){R(g,r[0],r[1],r[2],r[3],O);R(g,r[0]+1,r[1]+1,Math.max(1,r[2]-2),Math.max(1,r[3]-(r[2]>r[3]?2:0)),c)});R(g,x-3,y-3,w+6,1,shade(c,1.5));R(g,x-3,y-3,1,h+3,shade(c,1.35))}
function speer(g,x0,y0,x1,y1){linie(g,x0-1,y0,x1-1,y1,O,5);linie(g,x0,y0,x1,y1,'#b07c44',3);linie(g,x0,y0,x1,y1,'#ecbc78',1);var a=(x1-x0)/(y1-y0);[518,521,524].forEach(function(y){R(g,x0+(y-y0)*a-1,y,5,2,'#c93a3a')})}
function stern(g,cx,cy,gold){var Z=['0000010000','0000111000','0000111000','1111111110','0111111100','0011111000','0011111000','0111011100','0110001100','1100000110'];if(!gold){Z.forEach(function(z,r){for(var i=0;i<10;i++)if(z[i]==='1'){R(g,cx-5+i,cy-5+r,1,1,Z[r-1]&&Z[r-1][i]==='1'?'#c9a070':'#5f3f22')}});R(g,cx,cy-1,1,1,O);return}
 Z.forEach(function(z,r){for(var i=0;i<10;i++)if(z[i]==='1')R(g,cx-6+i,cy-6+r,3,3,O)});Z.forEach(function(z,r){for(var i=0;i<10;i++)if(z[i]==='1')R(g,cx-5+i,cy-5+r,1,1,r<4?'#ffe06a':'#f2b52c')});R(g,cx-1,cy-3,1,3,'#fffbd8')}
var HOTEL=[['H',110,398,'#b8453a',-.05],['O',136,402,'#e0b050',.09],['T',162,400,'#4a78a8',-.03],['E',188,406,'#7a9a4a',0],['L',214,404,'#c8703a',.06]];
function lbrett(g,e){schief(g,e[1],e[2],22,28,e[4],function(q){brett(q,0,0,22,28,e[3],e[1]);if(e[0]==='O'){R(q,5,4,13,21,O);R(q,5,4,12,20,'#fff3cc');R(q,9,8,4,12,e[3]);[[5,4],[16,4],[5,23],[16,23]].forEach(function(p){R(q,p[0],p[1],1,1,e[3])})}else{gross(q,e[0],12,5,4,O);gross(q,e[0],11,4,4,'#fff3cc')}})}
var GELAENDER=['krueck','schwert','stab','knochen','stab','krueck','stab','schwert','knochen'];
function spross(g,x,a){R(g,x-1,533,4,14,O);if(a==='schwert'){R(g,x,536,2,11,'#c4d0d2');R(g,x,536,1,11,'#f4fafa');R(g,x-2,534,6,2,'#d8a83c')}else if(a==='knochen'){R(g,x,534,2,13,'#efe6c8');oval(g,x,534,2,1,'#efe6c8');oval(g,x+1,545,2,1,'#efe6c8')}else if(a==='krueck'){R(g,x,535,2,12,'#b0804a');R(g,x-3,533,8,2,'#c99a60')}else{R(g,x,533,2,14,'#8c6740');R(g,x,533,1,14,'#b98d58')}}
function sockel(g,a,b){for(var r=0;r<3;r++)for(var x=72-r*7,i=0;x<448;i++){var w=16+(hs(r*11+i*3)*14|0),p=Math.max(72,x),q=Math.min(448,x+w-1),y=641+r*6.5,c=shade('#97907c',.78+.42*hs(r*5+i));if(p>=a&&p<b&&q>p){R(g,p,y,q-p,6,c);R(g,p,y,q-p,1,shade(c,1.25));R(g,p,y+5,q-p,1,shade(c,.72));if(hs(i*7+r)>.88)R(g,p+2,y+3,4,2,'#728048')}x+=w}}
var VORN=[
].concat([0,1,2,3,4,5,6,7].map(function(i){return function(g){var o=i<4;putz(g,o?90+i*85:78+(i-4)*90,o?498:548,o?85:90,o?50:93,o?ROSA:shade(ROSA,.94),1+i*7)}}),[
 function(g){R(g,77,548,1,93,O);R(g,438,548,1,93,O);R(g,89,498,1,50,O);R(g,430,498,1,50,O);ziegelfleck(g,173,524,9,18);ziegelfleck(g,293,512,17,9);ziegelfleck(g,79,612,8,22);ziegelfleck(g,364,618,7,20);ziegelfleck(g,199,598,6,18);linie(g,212,505,209,516,'#6d3a30',1);linie(g,209,516,214,526,'#6d3a30',1);linie(g,432,580,434,600,'#6d3a30',1);
  al(g,.35,function(){R(g,90,498,340,8,'#2a1210')})},
 function(g){OBEN.concat(UNTEN).forEach(function(o){loch(g,o)});OBEN.forEach(function(o,i){rahmen(g,o,['#e0b050','#7a4c2a','#7a9a4a','#4a78a8','#7a4c2a'][i])})},
 function(g){UNTEN.forEach(function(o){var x=o[0],y=o[1],w=o[2];R(g,x-1,y,1,74,O);R(g,x+w,y,1,74,O);R(g,x-2,y+8,1,66,shade(ROSA,1.25));R(g,x+w+1,y+8,2,66,shade(ROSA,.62))})},
 function(g){var i,a,x,y;      // Torbogen zur Treppe: Bruchstein wie unten
  for(y=588;y<660;y++){var b=y<611?Math.round(23*Math.sqrt(Math.max(0,1-Math.pow((611-y)/23,2)))):23;g.clearRect(329-b,y,2*b,1)}
  for(i=0;i<7;i++)[300,352].forEach(function(x,s){var c=shade('#a29a84',.75+.4*hs(i*5+s*3));R(g,x-1,612+i*7,9,8,O);R(g,x,612+i*7,7,6,c);R(g,x,612+i*7,7,1,shade(c,1.28))});
  for(i=0;i<=14;i++){a=PI*i/14;x=329.5-Math.cos(a)*27;y=612-Math.sin(a)*27;var c=shade('#a29a84',.78+.4*hs(i*3));oval(g,x,y,4,4,O);oval(g,x,y,3,3,c);R(g,x-2,y-3,4,1,shade(c,1.3))}},
 function(g){sockel(g,72,200)},function(g){sockel(g,200,320)},function(g){sockel(g,320,448);R(g,71,640,378,1,O)},
 function(g){for(var y=641;y<660;y++)g.clearRect(306,y,46,1);for(var i=0;i<3;i++)[300,352].forEach(function(x){R(g,x-1,640+i*7,9,8,O);R(g,x,640+i*7,7,6,shade('#a29a84',.8+.3*hs(i*3+x)))})},
 function(g){brett(g,74,547,366,5,'#7a4c2a',17,{ohneNagel:1});var i,x;      // Balkon mit Geländer aus dem, was die Gäste daließen; rechts fehlt es
  for(i=0,x=94;x<388;x+=11,i++)spross(g,x,GELAENDER[i%9]);schief(g,90,529,300,4,.006,function(q){brett(q,0,0,300,3,'#a8743e',31)});R(g,388,528,3,3,O);R(g,391,531,4,1,'#d8a064')},
 function(g){var x,i;      // Markise, zu oft gewaschen
  for(i=0,x=74;x<440;x+=10,i++){var c=i&1?'#f0dfb4':'#d6a02e',l=16+(hs(i*3)*4|0);if(i===13||i===27)c='#8a5aa0';R(g,x-1,552,12,l+1,O);R(g,x,552,10,l,c);R(g,x,552,10,2,shade(c,.6));R(g,x,554,2,l-3,shade(c,1.16));R(g,x+8,552,2,l,shade(c,.78));R(g,x+2,552+l,6,2,c);R(g,x+2,554+l,6,1,O);if(hs(i*5)>.8){R(g,x+3,559,3,4,'#2a1a14')}if(hs(i*9)>.84){R(g,x+2,557,6,5,'#4a78a8');R(g,x+1,558,1,1,'#fff')}}
  al(g,.18,function(){for(i=0;i<30;i++)R(g,76+hs(i)*354,555+hs(i*3)*11,3+hs(i*7)*8,1,'#3a2414')})},
 function(g,H){      // Sprungbrett und Pool
  brett(g,416,542,36,4,'#d8b06a',29);R(g,446,541,6,1,'#fff0c0');tafel(g,397,511,26,[H.t('pool')],{f:'#e8f0ea',c:'#2a5a78',s:29});linie(g,410,524,410,531,'#c93a3a',1);R(g,408,529,5,1,'#c93a3a');R(g,409,530,3,1,'#c93a3a');
  R(g,428,641,23,19,O);for(var i=0;i<7;i++)R(g,429+i*3,643,3,16,i&1?'#8a6236':'#a87a48');R(g,429,648,21,2,EISEN[1]);oval(g,439,643,10,2,'#4a9ab0');R(g,433,642,6,1,'#c8f0f0');klein(g,H.t('tief'),440,652,'#f6e9c0');R(g,449,644,2,6,O)},
 function(g,H){tafel(g,304,572,50,[H.t('schnarchen')],{f:'#7d5834',c:'#ffe9b8',s:41,k:.03});R(g,310,568,1,4,'#cdb27a');R(g,347,568,1,4,'#cdb27a');      // dasselbe Brett wie unten an der Treppe
  tafel(g,364,642,50,[H.t('frei1'),H.t('frei2')],{f:'#8a6a42',c:'#2a190c',s:43,rot:1})},
 function(g){[[297,604],[361,604]].forEach(function(p){halter(g,p[0],p[1]);flamme(g,p[0],p[1],2)})},
 function(g){var x=238,i;      // Schuhe vor der Tür, ein Holzbein dabei
  [['#8a5a3a',0],['#6a3a24',9],['#8d7c50',26]].forEach(function(p){R(g,x+p[1]-1,634,9,7,O);R(g,x+p[1],637,7,3,p[0]);R(g,x+p[1],632,3,6,O);R(g,x+p[1],633,2,5,p[0]);R(g,x+p[1],637,7,1,shade(p[0],1.4))});R(g,x+18,624,5,17,O);R(g,x+19,625,3,6,'#c09058');R(g,x+20,631,1,9,'#e0b478');R(g,x+18,625,5,1,'#8a3a2a')},
],[0,1,2,3,4,5,6].map(function(r){return function(g){dach(g,60,460,r,r+1,0)}}),[
 function(g){firstziegel(g,60,460,0)},function(g){dachStueck(g,0,1)},function(g){dachStueck(g,0,2)},function(g,H){var i;      // Tür als Flicken: Zimmer 7. Kissen stopft das Loch rechts
  schief(g,218,459,24,36,.07,function(q){R(q,-1,-1,26,38,O);for(i=0;i<4;i++){R(q,i*6,0,6,36,i&1?'#8a3f34':'#9a4a3c');R(q,i*6,0,1,36,'#c06a54')}R(q,0,6,24,2,EISEN[1]);R(q,0,28,24,2,EISEN[1]);R(q,19,18,3,3,'#e0b84a');R(q,6,10,12,11,O);R(q,7,11,10,9,'#f0e2b8');klein(q,'7',12,13,'#2f1c0e')});
  R(g,392,476,20,12,O);R(g,393,477,18,10,'#e8dcc0');R(g,393,477,18,2,'#fffbe8');for(i=0;i<4;i++)R(g,395+i*4,479,1,8,'#b89a9a');[86,206,400].forEach(function(x,i){speerspitze(g,x,480+i*2)})},
 function(g){var i,x=80;      // Schornstein aus Töpfen und einem Nachttopf
  [[466,20,'#8e8c78'],[453,18,'#a5583c'],[440,19,'#8e8c78'],[427,16,'#c08a50']].forEach(function(p,i){var o=[0,1,-1,1][i];R(g,x+o-1,p[0]-14,p[1]+1,15,O);R(g,x+o,p[0]-13,p[1]-1,13,p[2]);R(g,x+o,p[0]-13,3,13,shade(p[2],1.3));R(g,x+o+p[1]-5,p[0]-13,4,13,shade(p[2],.66));R(g,x+o-2,p[0]-14,p[1]+3,3,O);R(g,x+o-1,p[0]-13,p[1]+1,1,shade(p[2],1.4))});
  R(g,97,416,5,8,O);R(g,97,418,3,4,'#c08a50');R(g,83,413,12,1,'#1a100c')},
 function(g){var i;      // Gestell der Leuchtschrift, die nie leuchtete
  brett(g,106,424,130,3,'#5d4028',51);brett(g,108,434,126,3,'#5d4028',53);[112,146,176,208,230].forEach(function(x){brett(g,x,420,3,Math.round(first(x))-416,'#6b4a2c',x)});HOTEL.forEach(function(e){if(e[0]!=='E')lbrett(g,e)})},
 function(g,H){schief(g,112,449,96,37,0,function(q){brett(q,0,0,96,37,'#8a5a30',61);R(q,2,2,92,1,'#d8a860');R(q,2,34,92,1,'#5a3818');gross(q,H.t('name'),49,5,2,O);gross(q,H.t('name'),48,4,2,'#ffe9b0');for(var i=1;i<5;i++)stern(q,16+i*16,22,false);klein(q,H.t('sterne'),48,29,'#f0d8a0')})},
 function(g){speer(g,96,546,102,498);speer(g,176,546,180,500);speer(g,214,546,210,502);speer(g,344,546,352,502);      // Stützen; das Ruder trägt den Rest
  linie(g,67,658,86,496,O,5);linie(g,68,658,87,496,'#9a6c3c',3);linie(g,68,658,87,496,'#d09a5c',1);seil(g,73,600,6,3)},
 function(g,H){tafel(g,134,533,50,[H.t('suite')],{f:'#c93a3a',c:'#ffe9c0',s:21,k:.02});tafel(g,187,530,54,[H.t('ruhe1'),H.t('ruhe2')],{k:-.02,s:8,f:'#c8d0b0',rot:1})},
 function(g,H){tafel(g,248,533,36,[H.t('economy')],{f:'#7a9a4a',c:'#fff6d8',s:23,k:.05});tafel(g,236,643,48,[H.t('fruehstueck1'),H.t('fruehstueck2')],{k:.03,s:3,rot:1})},
 function(g,H){tafel(g,312,533,59,[H.t('wasser')],{f:'#4a78a8',c:'#eef8ff',s:27,k:-.02});},
 function(g){var y;for(y=530;y<658;y++){var x=Math.round(290+(658-y)*.075);R(g,x-1,y,6,1,O);R(g,x,y,4,1,'#c08a4a');R(g,x,y,1,1,'#ecc07c');R(g,x+3,y,1,1,'#7e5426')}
  ruderblatt(g);seil(g,293,548,8,3);seil(g,291,606,7,2);R(g,286,657,13,3,'#5a5648')}
]);

// ══════ Bewegte Teile ══════ q = Rechteck, n Einzelbilder, male(g, k), folge(t) → k; innen: hinter der Vorderwand; ruhe = Bild im festen Haus
var KIPP=[-1,-.5,0,.5,1];
function schwing(n,tempo,ph){return function(t){return Math.round((Math.sin(t*tempo+ph)+Math.sin(t*tempo*.37+ph*2)*.5)/1.5*(n-1)/2+(n-1)/2)}}
var RUTSCH=11;function rutsch(t){return (t+4)%RUTSCH}      // 0 bis 1,2 rutscht sie, dann fängt sie sich
function stuetzBild(t){var u=rutsch(t);return u<1.2?1+Math.min(3,u/.3|0):u<1.35?2:0}
function schnarch(t){var u=((t+1.7)%4.4)/4.4;return u<.45?Math.round(7*Math.sin(PI/2*u/.45)):u<.6?7-(Math.floor(t*12)&1):u<.85?Math.max(0,Math.round(7*(1-(u-.6)/.25))-(Math.floor(t*12)&1)):0}
function dachBild(t){if(HH.nacht())return schnarch(t);var u=rutsch(t)-1.2;return u<0||u>1.3?0:u<.15?4:u<.3?2:u<.5?3:u<.7?1:u<.9?2:u<1.1?1:0}
var TEILE=[
 {id:'dach',gross:true,q:[240,440,146,72],n:8,fps:10,nackt:true,teile:2,male:dachStueck,folge:dachBild},
 {id:'treppe',innen:true,q:[304,588,50,72],n:4,ruhe:1,fps:5,rang:1,male:treppe,folge:function(t){var k=hs(Math.floor(t*5));return HH.nacht()?2+(k>.45?1:0):k>.7?1:0}},
 {id:'schluessel',innen:true,q:[386,576,44,24],n:5,ruhe:2,fps:7,rang:2,folge:schwing(5,1.9,1),male:function(g,k){for(var i=0;i<5;i++){var x=393+i*7,d=KIPP[k]*(i&1?-1:1)*1.6;if(i===3){R(g,x,578,1,2,EISEN[1]);continue}linie(g,x,578,x+d*.5,583,'#cdb27a',1);R(g,x-2+d,583,4,4,O);R(g,x-1+d,584,2,2,'#f0c850');R(g,x+d,587,1,6,'#f0c850');R(g,x+1+d,590,2,1,'#c08a28');R(g,x+1+d,592,2,1,'#c08a28')}}},
 {id:'laden',q:[169,508,40,32],n:4,ruhe:1,fps:9,rang:2,folge:function(t){var u=t%7.3;return u<1.6?[1,2,3,2,3,1,0,2][Math.floor(u*5)&7]:u>4&&u<4.5?2:1},male:function(g,k){var w=[17,13,8,3][k];R(g,186-w-1,508+k,w+1,20,O);R(g,186-w,509+k,w,18,'#c8703a');for(var i=0;i<4;i++)R(g,186-w+1,511+k+i*4,Math.max(1,w-2),1,'#7a3c1c');R(g,186-w,509+k,1,18,'#f0a868');
   R(g,206,509,5,20,O);R(g,206,510,4,18,'#c8703a');R(g,209,510,1,18,'#7a3c1c')}},
 {id:'stuetze',q:[372,496,24,54],n:5,fps:14,rang:1,folge:stuetzBild,male:function(g,k){speer(g,[384,386,388,390,392][k]-1,546,389,499);if(k>1)R(g,378,547,8,1,'#f0dca0')}},
 {id:'stern',q:[118,461,22,24],n:5,ruhe:3,fps:6,rang:1,folge:schwing(5,1.6,0),male:function(g,k){R(g,127,464,1,3,'#cdb27a');stern(g,128+Math.round(KIPP[k]*2.2),473+(k===2?0:-1),true);R(g,127,463,2,2,O)}},
 {id:'letter',q:[182,400,36,42],n:5,ruhe:4,fps:7,rang:2,folge:schwing(5,1.2,2),male:function(g,k){var e=HOTEL[3];lbrett(g,['E',e[1],e[2],e[3],.05+KIPP[k]*.13]);R(g,190,404,3,3,'#1d1a17')}},
 {id:'decke',q:[102,529,34,42],n:6,fps:6,rang:3,folge:function(t){return Math.floor(t*6)%6},male:function(g,k){for(var x=0;x<28;x++){var o=Math.round(Math.sin(x*.42-k*PI/3)*1.6),h=33+o+((x*5)%3),c=((x/7|0)&1)?'#7d4b86':'#d06a5a';R(g,105+x,530,1,h,shade(c,1+.12*Math.sin(x*.42-k*PI/3)));R(g,105+x,530+h,1,1,O);if(x%4<2)R(g,105+x,548,1,4,'#e4b655')}
   R(g,104,530,1,33,O);R(g,133,530,1,33,O);R(g,104,529,30,2,'#f0c8a0');R(g,116,535,5,5,'#2a1410');R(g,113,541,11,7,'#2a1410');R(g,114,548,3,9,'#2a1410');R(g,120,548,3,9,'#2a1410')}}      // Loch in Gästeform
];
var FA=null,RA=null,NA=null,ZE=null,HH=null,RB=null,VB=null;
function verschoben(f,g){g.save();g.translate(-X,-Y);f(g,HH);g.restore()}
function ruhen(g){TEILE.forEach(function(T){if(T.innen)T.male(g,T.ruhe||0)})}
// raum malt ins Haus (oder ins Prüfbild); beim ersten Mal bleibt eine Kopie ohne die bewegten Teile für die Streifen
var kopiert=false;
var raum=RAUM.map(function(f){return function(g,H){HH=H;f(g,H)}}).concat(function(g,H){if(!kopiert){kopiert=true;RB=blatt(W,H0());RB.getContext('2d').drawImage(g.canvas,0,0)}},function(g){ruhen(g);[[213,588]].forEach(function(p){flamme(g,p[0],p[1],2)})});
function H0(){return H}
var vorn=[function(g,H){HH=H;VB=blatt(W,H0());VB.getContext('2d').imageSmoothingEnabled=false}].concat(VORN.map(function(f){return function(){verschoben(f,VB.getContext('2d'))}}),function(g){g.drawImage(VB,X,Y)},TEILE.filter(function(T){return !T.nackt&&!T.innen}).map(function(T){return function(g){T.male(g,T.ruhe||0)}}));
function streifen(H,T){var q=T.q,c=T.c=H.blatt(q[2]*T.n,q[3]);for(var k=0;k<T.n;k++)for(var e=1;e<=(T.teile||1);e++)(function(k,e){H.bau(function(){var g=c.getContext('2d');g.save();g.beginPath();g.rect(k*q[2],0,q[2],q[3]);g.clip();g.translate(k*q[2]-q[0],-q[1]);
 if(!T.nackt){g.drawImage(RB,X,Y);if(!T.innen)g.drawImage(VB,X,Y)}T.male(g,k,T.teile?e:0);if(T.innen)g.drawImage(VB,X,Y);g.restore()})})(k,e)}
// Echte Zahlen wie auf der Zähltafel unten: Betten aus der Aufstellung, Bewohner aus dem Tagesplan. Ohne Quelle keine Zahl
function zaehle(){var K=root.L4KASERNE,LL=root.L4LEUTE,P4=root.L4PLAN,S=root.AT3SPIELSTAND,l,b=null,n=null,q,id;try{if(K&&K.TYP){l=K.lage&&K.lage().betten;if(!l){l=0;((S&&S.untenLage&&S.untenLage('kaserne'))||K.GRUND||[]).forEach(function(r){var t=K.TYP[r[0]];if(t&&t.betten)l+=t.betten.length})}b=l}
 q=LL&&LL.quelle?LL.quelle():null;if(q&&q.per&&P4){n=0;for(id in q.per)if(q.per[id]&&P4.lage(q.seed,+id,{},0).ziel==='barracks')n++}}catch(e){}return{betten:b,gaeste:n}}
function leben(H){HH=H;TEILE.forEach(function(T){streifen(H,T)});
 H.bau(function(){FA=H.blatt(16*4,16);for(var k=0;k<4;k++){var g=FA.getContext('2d');g.save();g.translate(k*16,0);flamme(g,7,14,k);g.restore()}
  ZE=H.blatt(9,9);var z=ZE.getContext('2d');R(z,0,0,9,9,O);R(z,1,1,7,2,'#fff3cc');R(z,5,3,2,1,'#fff3cc');R(z,3,4,3,1,'#fff3cc');R(z,2,5,2,1,'#fff3cc');R(z,1,6,7,2,'#fff3cc');z.clearRect(0,3,3,2);z.clearRect(6,5,3,1)});
 H.bau(function(){RA=H.blatt(44*12,60);var g=RA.getContext('2d');for(var k=0;k<12;k++){g.save();g.beginPath();g.rect(k*44,0,44,60);g.clip();g.translate(k*44,0);for(var i=0;i<5;i++){var p=(k/12+i/5)%1,x=14+p*14+Math.sin(p*7+i*2)*3*p,y=56-p*48,r=2+p*6;g.globalAlpha=.7*(1-p)*Math.min(1,p*8);oval(g,x,y,r,r,i&1?'#a39a90':'#bdb4a6');oval(g,x-r*.3,y-r*.3,r*.5,r*.5,'#e8e0d0')}g.restore()}});
 // Nacht: Öffnungen dunkel, Kerze im Fenster, Schein an Fackel, Treppe und Empfang bleibt frei
 H.bau(function(){NA=H.blatt(344,134);var g=NA.getContext('2d');g.translate(-90,-506);g.globalAlpha=.62;OBEN.concat(UNTEN).forEach(function(o){R(g,o[0],o[1],o[2],o[3],'#0a0c22')});g.globalAlpha=1;g.globalCompositeOperation='destination-out';
  [[213,586,30],[380,606,26]].forEach(function(p){for(var i=0;i<5;i++)al(g,.24,function(){oval(g,p[0],p[1],p[2]-i*5,p[2]-i*5,'#000')})});g.drawImage(VB,X,Y);TEILE.forEach(function(T){if(!T.innen&&!T.nackt)T.male(g,T.ruhe||0)});g.globalCompositeOperation='source-over';
  R(g,187,512,19,17,'#f0b24a');R(g,187,512,19,3,'#c87a28');R(g,195,523,3,6,'#fff0c8');R(g,196,519,1,4,'#fffbe0');R(g,187,520,19,1,'#c07a30')});
 var HT=H;H=Object.assign({},HT,{teil:function(o){HT.bau(function(){o.nach?o.nach(HT.teil(o)):HT.teil(o)})}});      // jede Anmeldung ein eigenes Häppchen
 TEILE.forEach(function(T,i){var q=T.q,w=q[2],h=q[3],p,l=null;H.teil({id:T.id,gross:T.gross,rang:T.rang||0,fps:T.fps,nach:function(x){l=x},rect:{x:q[0],y:q[1],w:w,h:h},male:function(g,t){
    if(T.gross){if(!p)G.teile().forEach(function(z){if(z.l===l)p=z});var fern=L4.kamera().z<G.NAH,N=HH.nacht();if(p)p.fps=fern?(N?4:2):N?10:rutsch(t)<2.6?12:4}      // weit weg und in der Ruhe selten neu malen
    var k=T.folge(t);if(T.nackt&&!k)return;g.drawImage(T.c,k*w,0,w,h,q[0],q[1],w,h)}})});
  [[213,588,6]].concat([[297,604,7],[361,604,8]]).forEach(function(p,i){H.teil({id:'fackel-'+i,rang:p[2]-3,fps:8,rect:{x:p[0]-7,y:p[1]-14,w:16,h:16},male:function(g,t){g.drawImage(FA,(hs(Math.floor(t*8)+i*9)*4|0)*16,0,16,16,p[0]-7,p[1]-14,16,16)}})});
  // Zahlen auf der Tafel
  var zt=-1e9,z={};H.teil({id:'zahlen',rang:0,fps:.3,rect:{x:226,y:574,w:56,h:26},male:function(g,t){if(Math.abs(t-zt)>4){zt=t;z=zaehle()}var a=[z.betten==null?H.t('tafel.betten0'):H.t('tafel.betten',{n:z.betten}),z.gaeste==null?H.t('tafel.gaeste0'):H.t('tafel.gaeste',{n:z.gaeste}),z.betten!=null&&z.gaeste>z.betten?H.t('tafel.voll'):H.t('tafel.frei')];a.forEach(function(s,i){klein(g,s,229,577+i*7,i===2?'#f0b050':KREIDE,'left')})}});
  // Tropfen: Decke, Eimer, über den Rand, zwei Stockwerke tiefer auf die Klingel am Empfang
  H.teil({id:'tropfen',rang:1,fps:15,rect:{x:368,y:506,w:20,h:112},male:function(g,t){var u=t%2.4,v;g.fillStyle='#bfe6ee';if(u<.4){v=u/.4;g.fillRect(374,Math.round(508+v*v*14),1,3)}else if(u<.6){g.fillRect(371,520,1,1);g.fillRect(377,519,1,1);g.fillRect(369,522,12,1)}
   if(u>.5&&u<1.1){g.fillRect(381,524,1,Math.round((u-.5)*30))}if(u>1.1&&u<1.5){v=(u-1.1)/.4;g.fillRect(380,Math.round(572+v*v*32),1,4)}else if(u>=1.5&&u<1.85){g.fillStyle='#fff0b0';g.fillRect(374,606,2,1);g.fillRect(385,606,2,1);g.fillRect(376,602,1,2);g.fillRect(384,602,1,2);g.fillRect(380,601,1,2)}}});
  // Flöhe ziehen um: von Decke zu Decke, in Bögen
  H.teil({id:'floehe',rang:5,fps:12,rect:{x:100,y:572,w:96,h:16},male:function(g,t){for(var i=0;i<6;i++){var u=(t*(.5+hs(i)*.4)+hs(i*3))%6;if(u>4)continue;var s=u%1,x=106+i*13+Math.floor(u)*8*(i&1?1:-1)+s*8*(i&1?1:-1);if(x<101||x>193)continue;R(g,x,584-Math.sin(PI*s)*(7+i%4),1,1,'#140c08')}}});
  // Der Koffer reist allein ab, überlegt es sich und kommt zurück
  H.teil({id:'koffer',rang:3,fps:12,fy:678,rect:{x:362,y:660,w:66,h:20},male:function(g,t){var u=(t+6)%17,x=408,geh=0;if(u<4){x=408-u*10;geh=1}else if(u<6.5){x=368+((u>5&&Math.floor(t*12)&1)?1:0)}else if(u<9.5){x=368+(u-6.5)*13.3;geh=1}x=Math.round(x);var h=geh&&Math.floor(t*8)&1;
   for(var i=0;i<4;i++)R(g,x+2+i*4,675-(geh&&((i+h)&1)?1:0),1,3,O);R(g,x,663-h,18,13,O);R(g,x+1,664-h,16,11,'#a8562c');R(g,x+1,664-h,16,1,'#e08a50');R(g,x+4,664-h,2,11,'#e0b050');R(g,x+12,664-h,2,11,'#e0b050');R(g,x+6,661-h,6,3,O);R(g,x+7,662-h,4,1,'#c98a50');R(g,x+7,667-h,4,5,'#f0e2b8')}});
  H.teil({id:'staub',rang:4,fps:14,rect:{x:352,y:500,w:60,h:58},male:function(g,t){if(HH.nacht())return;var u=rutsch(t)-1.2;if(u<0||u>1.2)return;for(var i=0;i<14;i++){var x=356+hs(i*3)*50,y=503+hs(i)*4+u*u*36*(.6+hs(i*7));if(y>555)continue;g.globalAlpha=.9*(1-u/1.2);R(g,x+Math.sin(u*5+i)*2,y,i%3?1:2,i%3?1:2,i&1?'#f0e0b8':'#b8d8cc')}g.globalAlpha=1}});
  H.teil({id:'nacht',rang:9,fps:.5,rect:{x:90,y:506,w:344,h:134},male:function(g){if(HH.nacht())g.drawImage(NA,90,506)}});
  function zz(id,x,y,w,h,n,ph){H.teil({id:id,rang:2,fps:8,fy:668,rect:{x:x,y:y,w:w,h:h},male:function(g,t){if(!HH.nacht())return;for(var i=0;i<n;i++){var u=((t+ph)/4.4+i/n)%1,s=5+Math.round(u*8);g.globalAlpha=u>.75?(1-u)*4:1;g.drawImage(ZE,0,0,9,9,Math.round(x+6+u*(w-24)+Math.sin(u*9+i)*4),Math.round(y+h-s-2-u*(h-s-6)),s,s)}g.globalAlpha=1}})}
  zz('zzz-dach',306,414,60,50,3,0);zz('zzz-treppe',316,574,40,70,2,2);
  H.teil({id:'rauch',rang:3,fps:7,ebene:'oben',rect:{x:76,y:356,w:44,h:60},male:function(g,t){g.drawImage(RA,(Math.floor(t*7)%12)*44,0,44,60,76,356,44,60)}});
  HT.bau(function(){[RB,VB].forEach(function(c){if(c)c.width=0});RB=VB=null})}
var SCHILDER=['name','sterne','fruehstueck1','fruehstueck2','ruhe1','ruhe2','abreise1','abreise2','suite','economy','wasser','pool','tief','schnarchen','frei1','frei2','kreide1','kreide2','tafel.betten','tafel.betten0','tafel.gaeste','tafel.gaeste0','tafel.voll','tafel.frei'];
if(G.melde({id:'barracks',masse:MASSE,raum:raum,vorn:vorn,leben:leben,schilder:SCHILDER})){
 // Antippen und Rahmen folgen dem höheren Dach mit der Leuchtschrift, Grundfläche, Tür und Anker bleiben
 (function(){var o=L4.ortVon('barracks'),b=o&&o.box,q=o&&o.rect;if(!q||!b)return;o.poly=[q.x,q.y,80,q.y,80,412,108,394,238,394,240,q.y,q.x+q.w,q.y,q.x+q.w,q.y+q.h,q.x,q.y+q.h];o.box={x:b.x,y:394,w:b.w,h:b.y+b.h-394}})();
 root.L4GEBKASERNE={zaehle:zaehle,schnarch:schnarch,hub:hub,TEILE:TEILE}}
})(typeof self!=='undefined'?self:this);
