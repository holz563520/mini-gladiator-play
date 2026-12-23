// WAS DIE DATEI TUT: Großaufnahme von Tullius Offkey (BD8, BARDE_FAHRPLAN.md), self.AT3BARDEBILD im Kampfkern: welker Lorbeerkranz mit fehlendem Blatt, gezwirbelter Schnurrbart, Spitzbart,
// lila Umhang mit nur einem Ärmel, Pfahl dahinter, Hals der Laute „The Widow“ davor. Farben wie die Figur auf dem Feld (tools/bd-bild.cjs).
// Gesicht, Mund, Augen und Gesten bleiben die aus 1.0 (face-shots.js, gesicht.js); alles Eigene sind Varianten nach PV0 (portraitbild.js), die nur er bekommt (g.pb.pv, Anteil 0).
// Geladen von nahaufnahme.js mit dem ersten Bild einer Figur, die g.barde trägt ({ap: Aussehen aus ludus/barde.js}). Jede Ebene wird einmal vorgezeichnet. Der Mund (y 50 bis 57) bleibt frei.
// BD14: g.barde.wer 'G' = Gluttonius (Kochmütze, rote Locken, Fass, Löffel, Fliegen), 'D' = Dormius (Schlafmütze mit Bommel, Bart, Decke, Harfe). Ohne wer ist es Tullius wie bisher.
(function(root){
'use strict';
var PV=['barde:haar','barde:bart','barde:kranz','barde:umhang','barde:pfahl'],DA=false;
var TUCH='#6b3459',LICHT='#8a4a74',DUNKEL='#4a2440',BESATZ='#d9ceaa',HOLZ='#76532f';
function kopf(Z,mitte){return function(x,y,w,h,c){Z.r(mitte+x,Z.ky(y),w,h,c)}}
// Kranz: Reif und Blätter von den Schläfen zur Stirn, eines fehlt, eines hängt
function kranz(Z){if(Z.ebene!=='kopf')return;var R=kopf(Z,Z.x0),x,i,F=[['#a9853c','#c8b260','#7d6028'],['#7f7a38','#a39c50','#56532a'],['#93702f','#b8964a','#6a4f20']];
 for(x=-30;x<=30;x++){var y=12-Math.round(Math.sqrt(Math.max(0,1-x*x/961))*7);R(x,y,1,3,'#2c1f12');R(x,y,1,2,'#5a4424')}
 function blatt(bx,by,s,k,h){var C=F[k%3],n,b;for(n=0;n<11;n++){b=[1,2,3,4,4,4,3,3,2,1,1][n];var px=bx+s*Math.round(n*.55),py=h?by+n:by-n;R(px-(b>>1)-1,py,b+2,1,'#241a0e');R(px-(b>>1),py,b,1,C[0]);R(px-(b>>1),py,1,1,C[1]);if(n>1&&n<9)R(px,py,1,1,C[2])}}
 for(i=0;i<5;i++)[-1,1].forEach(function(s){if(s>0&&i===2){R(s*17,2,1,5,'#241a0e');R(s*17,3,1,3,'#6a5228');return}      // hier blieb nur der Stiel
  if(s<0&&i===4){blatt(-29,13,-1,1,true);return}blatt(s*(3+i*6.4),[4,5,6,9,13][i],s,i+(s>0?1:0))});
 R(-2,4,4,4,'#241a0e');R(-1,4,2,3,'#8a2a1e');R(-1,4,1,1,'#c4553f')}
// Schnurrbart mit hochgedrehten Spitzen und dünner Spitzbart; beides bewegt sich mit dem Gesicht
function bart(Z){if(Z.ebene!=='kopf')return;var R=kopf(Z,Z.fx),D='#33231a',M='#4b3524',H='#7a5c40',x,y;
 for(x=1;x<=15;x++){y=x<9?45+Math.round(x*.28):47-Math.round((x-9)*.15);var d=x<4?3:x<9?3:2;[-1,1].forEach(function(s){R(s*x-(s<0?1:0),y,1,d,M);R(s*x-(s<0?1:0),y+d-1,1,1,D);if(x%3===1)R(s*x-(s<0?1:0),y,1,1,H)})}
 [[16,45],[17,44],[18,42],[18,41],[17,40],[16,40]].forEach(function(p){R(p[0],p[1],1,2,D);R(-p[0]-1,p[1],1,2,D)});
 for(y=61;y<=80;y++){var w=y<64?5-(64-y):Math.max(1,Math.round(5-(y-64)*.27));R(-w,y,w*2,1,M);R(-w,y,1,1,D);R(w-1,y,1,1,D);if(y%3&&w>1)R(-w+2,y,1,1,H)}R(0,81,1,2,D)}
// Umhang: über der einen Schulter ganz, an der anderen ausgerissen, darunter die nackte Schulter; Kragen aus altem Pelz, Schnalle aus Messing
function umhang(Z){if(Z.ebene==='rumpf'){var r=Z.r,X=Z.x0,y,x,h;
  for(y=78;y<104;y++){h=Math.min(80,Math.ceil(30+(y-78)*4.2));r(X-h,y,h*2,1,Z.haut);r(X+Math.round(h*.45),y,Math.round(h*.55),1,Z.schatten);r(X-h,y,1,1,'#3a2418');r(X+h-1,y,1,1,'#3a2418');
   var bis=X+30-Math.round((y-78)*1.15)+[0,2,1,3,0,1][y%6];r(X-h,y,bis-X+h,1,TUCH);r(X-h,y,Math.round(h*.3),1,LICHT);r(bis-3,y,3,1,DUNKEL);r(bis,y,1,1,'#22150c');r(X-h,y,1,1,'#22150c')}
  [[-58,92,12],[-44,86,18],[-27,90,14],[-12,94,10]].forEach(function(f){r(X+f[0],f[1],2,f[2],DUNKEL);r(X+f[0]+2,f[1]+1,1,f[2]-1,LICHT)});
  r(X-50,96,7,6,'#22150c');r(X-49,97,5,5,'#6f6a4e');r(X-49,97,5,1,'#8d8766');      // Flicken
  for(x=-32;x<=30;x+=4){y=79+Math.round(Math.sqrt(Math.max(0,1-x*x/1100))*9);r(X+x-1,y-1,6,6+((x>>2)&1)*2,'#22150c');r(X+x,y,4,4+((x>>2)&1)*2,(x>>2)&1?'#c1b48c':BESATZ);r(X+x+1,y,1,3,'#f1e8c8')}
  r(X+17,88,10,10,'#22150c');r(X+18,89,8,8,'#b08a3c');r(X+18,89,8,2,'#e7c670');r(X+20,91,4,4,'#5a3d10')}
 // Hals der Laute (ein abgebrochener Speerschaft) mit Wirbeln, schräg vor der nackten Schulter
 if(Z.ebene==='vorn'){var i,q=Z.r;function P(t){return[124+t*24,104-t*50]}
  for(i=0;i<=60;i++){var p=P(i/60);q(p[0]-4,p[1],9,2,'#22150c')}for(i=0;i<=60;i++){p=P(i/60);q(p[0]-3,p[1],7,1,HOLZ);q(p[0]-3,p[1],2,1,'#b98a52');q(p[0]+3,p[1],1,1,'#4a3119');[-1,0,2].forEach(function(s){q(p[0]+s,p[1],1,1,'#e6dcc0')})}
  for(i=1;i<6;i++){p=P(i/8);q(p[0]-3,p[1],7,1,'#d8ac3c')}
  [[.78,-1],[.86,1],[.93,-1],[.99,1]].forEach(function(w){var a=P(w[0]),b=a[0]+(w[1]<0?-11:5);q(b,a[1]-1,8,4,'#22150c');q(b+1,a[1],6,2,'#c9b78c');q(w[1]<0?b:b+5,a[1]-1,3,4,'#8a3a26')})}}
// Hintergrund: Nachthimmel wäre gelogen, also Bretterschatten, der Pfahl mit Kerben und der Ring mit der Kette
function pfahl(Z){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,d;for(y=0;y<104;y++){r(0,y,160,1,y<62?'#4b4a3a':'#5a4a30')}
 for(x=0;x<160;x+=5){d=4+((x*7)%11);r(x,62-d,5,d,(x/5)%2?'#39442a':'#43502f')}for(y=66;y<104;y+=6)for(x=(y%12)*2;x<160;x+=23)r(x,y,9,1,'#6b5938');
 for(y=0;y<104;y++){d=Math.round(Math.sin(y*.05)*2);r(20+d,y,22,1,'#22150c');r(21+d,y,20,1,(y*7%23)<3?'#5c3f24':HOLZ);r(21+d,y,3,1,'#a07a48');r(37+d,y,4,1,'#4a3119')}
 for(y=8;y<70;y+=6){d=Math.round(Math.sin(y*.05)*2);r((y-8)/6%5===4?22+d:26+d,y,(y-8)/6%5===4?17:9,2,'#2f1d0e')}
 r(18,78,26,7,'#22150c');r(19,79,24,5,'#6a6a62');r(19,79,24,1,'#a5a298')}
function anmelden(P){if(DA)return;DA=true;var mini={tuch:TUCH,hut:null,ton:null},karte={tuch:null,hut:null,akzent:null},V=function(id,feld,zeichne,o){P.variante(Object.assign({id:id,stand:'*',feld:feld,anteil:0,mini:mini,karte:karte,zeichne:zeichne},o||{}))};
 V('barde:haar','haar',function(){},{style:3});V('barde:bart','bart',bart,{beard:0});V('barde:kranz','kopf',kranz);V('barde:umhang','kleidung',umhang);V('barde:pfahl','hintergrund',pfahl)}
// ── BD14: Gluttonius (G) und Dormius (D) ── gleiche Bauart, eigene Varianten. Feste Regel (BARDE_FAHRPLAN.md): dreckig, aber komisch, nie Rippen, hohle Wangen, kahle Köpfe oder gestreifte Kleidung
var O='#22150c';
function oval(R,cx,cy,rx,ry,c){for(var y=-ry;y<=ry;y++){var w=Math.round(rx*Math.sqrt(Math.max(0,1-y*y/(ry*ry+.01))));if(w>0)R(cx-w,cy+y,w*2,1,c)}}
// Runde, volle Backen
function backen(R,haut,rot,hell){[-1,1].forEach(function(s){oval(R,s*17,43,8,7,haut);oval(R,s*17,43,6,4,rot);R(s*17-4,40,3,1,hell)})}
function dreck(R,L){L.forEach(function(d){R(d[0],d[1],d[2],1,'#7a5a3c');R(d[0]+1,d[1]+1,Math.max(1,d[2]-2),1,'#8b6a49')})}
// Rote Locken quellen unter der Mütze hervor
function lockenG(Z){if(Z.ebene!=='kopf')return;var R=kopf(Z,Z.x0),L=[[-29,14,6],[-33,21,7],[-34,30,6],[-32,38,5],[-24,9,5]];L.forEach(function(l,i){[-1,1].forEach(function(s){var x=s*(-l[0]),y=l[1]+(s>0?i%2:0);oval(R,x,y,l[2]+1,l[2]+1,O);oval(R,x,y,l[2],l[2],'#a8431c');oval(R,x-1,y-1,l[2]-2,l[2]-2,'#c75a26');R(x-2,y-2,3,1,'#e58a48');R(x+1,y+2,2,1,'#7a2c12')})})}
// Zerknautschte Kochmütze: Band, drei Bäusche, einer hängt zur Seite; Suppenflecken
function muetzeG(Z){if(Z.ebene!=='kopf')return;var R=kopf(Z,Z.x0);[[-17,-4,15,11],[15,-5,17,11],[0,-9,17,10],[27,2,12,8]].forEach(function(b){oval(R,b[0],b[1],b[2]+1,b[3]+1,O)});[[27,2,12,8],[-17,-4,15,11],[15,-5,17,11],[0,-9,17,10]].forEach(function(b,i){oval(R,b[0],b[1],b[2],b[3],i?'#d9cfb2':'#b9ad8d');oval(R,b[0]-2,b[1]-2,b[2]-4,b[3]-4,i?'#e9e1c8':'#cbbf9e')});
 [[-8,-6,9],[7,-7,10],[20,-1,7]].forEach(function(f){for(var i=0;i<f[2];i++)R(f[0]+(i>>2),f[1]+i,1,1,'#a89b7b')});R(-14,-3,28,8,'#d9cfb2');R(-31,5,62,10,O);R(-30,6,60,8,'#d9cfb2');R(-30,6,60,2,'#efe8d2');R(-30,12,60,2,'#b0a382');[[-19,8,6],[9,9,9],[22,7,3]].forEach(function(f){R(f[0],f[1],f[2],3,'#a9824a');R(f[0]+1,f[1]+3,2,2,'#a9824a')});oval(R,-13,-5,4,3,'#b98f52');R(-14,-6,3,2,'#c9a468')}
// Kartoffelnase, Dreck, Dreitagebart, Suppe am Kinn
function gesichtG(Z){if(Z.ebene!=='kopf')return;var R=kopf(Z,Z.fx),x,y;backen(R,Z.haut,'#d58a68','#e2a37e');oval(R,0,38,7,5,'#94482f');oval(R,0,38,6,4,'#c4674a');oval(R,-1,37,4,2,'#d6805f');R(-3,36,2,1,'#eaa585');R(-3,41,2,1,'#6a2c1c');R(2,41,2,1,'#6a2c1c');
 for(y=60;y<=69;y++)for(x=-17+Math.max(0,y-63);x<=17-Math.max(0,y-63);x++)if((x*7+y*13)%5===0)R(x,y,1,1,'#8a5638');dreck(R,[[-23,43,8],[14,46,9],[11,28,6]]);R(6,61,3,4,'#c79a4a');R(7,65,2,3,'#c79a4a');R(6,61,1,2,'#e8c77c')}
// Ein Fass an Hosenträgern: nackte, runde Schultern, Seile darüber, Dauben mit Eisenreif
function fassG(Z){var r=Z.r,X=Z.x0,y,x,h;if(Z.ebene==='rumpf'){for(y=78;y<104;y++){h=Math.min(80,Math.ceil(33+Math.sqrt((y-77)/26)*42));r(X-h,y,h*2,1,Z.haut);r(X+Math.round(h*.5),y,Math.round(h*.5),1,Z.schatten);r(X-h,y,1,1,O);r(X+h-1,y,1,1,O)}
  [[-52,87,10],[36,90,8],[-22,84,6]].forEach(function(d){r(X+d[0],d[1],d[2],2,'#8a6547');r(X+d[0]+2,d[1]+2,d[2]-4,1,'#8a6547')});
  [-1,1].forEach(function(s){for(y=79;y<96;y++){x=X+s*Math.round(30+(y-79)*.35);r(x-4,y,9,1,O);r(x-3,y,7,1,(y>>1)%3?'#8d7442':'#b79a5e');r(x-3,y,1,1,'#cdb478')}})}
 if(Z.ebene==='vorn'){for(x=-47;x<47;x++){y=93-Math.round(Math.sqrt(1-x*x/2300)*3)+(x%11===0?1:0);r(X+x,y,1,11,x%12===0?'#3a2412':x<-28?'#a5743f':x>26?'#6b4622':'#8b5e30');r(X+x,y,1,1,'#c79758');r(X+x,y+5,1,4,'#3c3b38');r(X+x,y+5,1,1,'#8d8a80')}r(X-48,91,1,13,O);r(X+47,91,1,13,O);
  [-1,1].forEach(function(s){r(X+s*36-3,93,7,6,O);r(X+s*36-2,94,5,4,'#b08a3c');r(X+s*36-2,94,5,1,'#e7c670')})
  // Suppenlöffel ragt aus dem Fass, drei treue Fliegen
  ;for(y=70;y<96;y++){r(X+45+((96-y)>>3),y,4,1,O);r(X+46+((96-y)>>3),y,2,1,'#b9b4a4')}oval(r,X+50,64,7,9,O);oval(r,X+50,64,6,8,'#8f8b7e');oval(r,X+49,63,4,6,'#c3beae');r(X+46,59,2,4,'#f0ecdf');
  [[-52,30],[-61,52],[47,22]].forEach(function(f,i){var fx=X+f[0],fy=f[1];r(fx-2,fy-2,3,2,'#dfe6e4');r(fx+1,fy-3,3,2,'#b9c6c6');r(fx-1,fy,4,3,'#1b1815');r(fx+(i%2?3:-2),fy+1,1,1,'#7a2c12')})}}
// Dormius: graue Strähnen bis auf die Schultern, struppiger Bart, schwere Lider, Tränensäcke
function haarD(Z){if(Z.ebene!=='kopf')return;var R=kopf(Z,Z.x0),i,y;for(i=0;i<7;i++)[-1,1].forEach(function(s){var x=s*(25+i*1.5),l=58+(i*11%9)*2-i*3;for(y=14+i;y<l;y++){var w=Math.round(Math.sin(y*.25+i)*1);R(x+w-1,y,4,1,O)}});for(i=0;i<7;i++)[-1,1].forEach(function(s){var x=s*(25+i*1.5),l=57+(i*11%9)*2-i*3;for(y=14+i;y<l;y++){var w=Math.round(Math.sin(y*.25+i)*1);R(x+w,y,2,1,i%3===0?'#a8a08c':i%3===1?'#8b8474':'#6f695b')}})}
function bartD(Z){if(Z.ebene!=='kopf')return;var R=kopf(Z,Z.fx),x,y,l;backen(R,Z.haut,'#c99a7e','#dcb496');for(x=-22;x<=22;x++){var a=Math.abs(x);l=a>18?60:a>13?68:80-Math.round(a*.5)+(x*5%4);y=a>18?44:a>12?52:60;for(;y<l;y++)R(x,y,1,1,y>l-2?O:(x*3+y)%7===0?'#b9b19c':(x+(y>>2))%3===0?'#6f695b':'#8b8474')}
 for(x=-14;x<=14;x++){a=Math.abs(x);if(a<2)continue;y=45+Math.round(a*.22);R(x,y,1,4+(x&1),(x%3)?'#8b8474':'#aaa28e');R(x,y+4+(x&1),1,1,'#5d574a')}
 [-1,1].forEach(function(s){for(x=0;x<11;x++)R(s*(8+x)-(s<0?1:0),35-(x<2||x>8?1:0),1,2,x%3?'#a57f72':'#8d6860')});dreck(R,[[13,40,7],[-20,42,5]]);[-1,1].forEach(function(s){for(x=0;x<14;x++)R(s*(6+x)-(s<0?1:0),20-(x>4?1:0)+(x>10?2:0),1,3,(x&1)?'#a8a08c':'#827b6b')})}
// Blaue Schlafmütze, der Zipfel fällt zur Seite, am Ende die Bommel
function muetzeD(Z){if(Z.ebene!=='kopf')return;var R=kopf(Z,Z.x0),y,x,i;for(y=-13;y<8;y++){var w=Math.round(30*Math.sqrt(Math.max(0,1-Math.pow((8-y)/23,2))));R(-w-1,y,w*2+2,1,O);R(-w,y,w*2,1,'#3f5f8c');R(-w,y,Math.round(w*.5),1,'#5478a6');R(w-Math.round(w*.4),y,Math.round(w*.4),1,'#2e4668')}
 for(i=0;i<=44;i++){var u=i/44;x=14+Math.round(28*Math.sin(u*1.57));y=-9+Math.round(u*u*44);w=Math.round(11-u*7);oval(R,x,y,w+1,w,O)}for(i=0;i<=44;i++){u=i/44;x=14+Math.round(28*Math.sin(u*1.57));y=-9+Math.round(u*u*44);w=Math.round(10-u*7);oval(R,x,y,w,w-1,'#3f5f8c');R(x-w+1,y-1,2,2,'#5478a6')}for(y=-12;y<7;y++){w=Math.round(29*Math.sqrt(Math.max(0,1-Math.pow((8-y)/23,2))));R(-w,y,Math.round(w*1.5),1,'#3f5f8c');R(-w,y,Math.round(w*.5),1,'#5478a6')}for(i=0;i<9;i++)R(9+(i>>1),-3+i,1,1,'#2e4668');
 oval(R,42,40,7,7,O);oval(R,42,40,6,6,'#cfc5a8');oval(R,41,39,4,4,'#e9e1c8');[[38,37],[44,42],[41,44],[45,37]].forEach(function(p){R(p[0],p[1],1,1,'#a89b7b')});R(-31,6,62,8,O);R(-30,7,60,6,'#cfc5a8');R(-30,7,60,2,'#e9e1c8');for(x=-28;x<29;x+=5)R(x,11,2,2,'#a89b7b');
 R(-20,-5,9,8,O);R(-19,-4,7,6,'#8a6a45');R(-18,-6,1,2,'#d9ceaa');R(-14,-6,1,2,'#d9ceaa')}
// Löchrige Decke über dem Nachthemd (Suppenfleck), links lehnt die Harfe
function deckeD(Z){var r=Z.r,X=Z.x0,y,x,h,i;if(Z.ebene==='rumpf'){for(y=78;y<104;y++){h=Math.min(80,Math.ceil(28+(y-78)*3.6));r(X-h,y,h*2,1,'#5d6b4c');r(X-h,y,Math.round(h*.3),1,'#76865f');r(X+Math.round(h*.6),y,Math.round(h*.4),1,'#445038');r(X-h,y,1,1,O);r(X+h-1,y,1,1,O);
   var b=Math.max(3,27-Math.round((y-78)*.55));r(X-b-1,y,b*2+2,1,O);r(X-b,y,b*2,1,'#cdc4a6');r(X-b,y,4,1,'#e3dbc0')}
  for(y=78;y<88;y++){h=Math.round(15*Math.sqrt(Math.max(0,1-Math.pow((y-78)/10,2))));r(X-h,y,h*2,1,Z.haut)}
  oval(r,X+3,95,7,4,'#a9824a');oval(r,X+2,94,4,2,'#bd9860');r(X+8,98,2,5,'#a9824a');
  [[-50,95,6,4],[48,93,5,4],[-34,88,3,2],[60,101,5,3]].forEach(function(l){oval(r,X+l[0],l[1],l[2]+1,l[3]+1,'#39442f');oval(r,X+l[0],l[1],l[2],l[3],'#cdc4a6')});r(X+30,88,10,8,O);r(X+31,89,8,6,'#8a4a35');r(X+31,89,8,1,'#a9634a')}
 if(Z.ebene==='vorn'){      // Harfe: heller Bogen, Hals und fünf Saiten
  for(i=0;i<=70;i++){var u=i/70;x=12+Math.round(Math.sin(u*2.6)*9);y=103-Math.round(u*66);r(x-3,y,8,2,O)}for(i=0;i<=70;i++){u=i/70;x=12+Math.round(Math.sin(u*2.6)*9);y=103-Math.round(u*66);r(x-2,y,6,1,'#d9ceaa');r(x-2,y,2,1,'#f1e8c8');r(x+3,y,1,1,'#a3966f')}
  for(i=0;i<=30;i++){x=14+i;y=37+Math.round(Math.sin(i/30*3.1)*-4)+Math.round(i*.35);r(x,y-1,2,7,O)}for(i=0;i<=30;i++){x=14+i;y=37+Math.round(Math.sin(i/30*3.1)*-4)+Math.round(i*.35);r(x,y,2,4,'#d9ceaa');r(x,y,2,1,'#f1e8c8')}
  for(i=0;i<5;i++){x=22+i*5;y=40+Math.round(i*1.6);r(x,y,1,104-y,i%2?'#efe6cc':'#cbbf9e');r(x-1,y-2,3,3,'#8a3a26')}}}
// Derselbe Pfahl, bei G links nach außen gerückt, bei D gleich hinter dem Kopf
function pfahlX(px){return function(Z){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,d;for(y=0;y<104;y++)r(0,y,160,1,y<62?'#4b4a3a':'#5a4a30');for(x=0;x<160;x+=5){d=4+((x*7)%11);r(x,62-d,5,d,(x/5)%2?'#39442a':'#43502f')}for(y=66;y<104;y+=6)for(x=(y%12)*2;x<160;x+=23)r(x,y,9,1,'#6b5938');
 for(y=0;y<104;y++){d=Math.round(Math.sin(y*.05)*2);r(px+d,y,22,1,O);r(px+1+d,y,20,1,(y*7%23)<3?'#5c3f24':HOLZ);r(px+1+d,y,3,1,'#a07a48');r(px+17+d,y,4,1,'#4a3119')}for(y=8;y<70;y+=6)r(px+6,y,9,2,'#2f1d0e');r(px-2,78,26,7,O);r(px-1,79,24,5,'#6a6a62');r(px-1,79,24,1,'#a5a298')}}
var WER={G:{pv:['bardeg:haar','bardeg:bart','bardeg:kopf','bardeg:fass','bardeg:pfahl'],style:0,h:172,w:88,saat:77,tuch:'#8b5e30'},D:{pv:['barded:haar','barded:bart','barded:kopf','barded:decke','barded:pfahl'],style:3,h:200,w:78,saat:412,tuch:'#5d6b4c'}},DA2=false;
function anmelden2(P){if(DA2)return;DA2=true;var mini={tuch:null,hut:null,ton:null},karte={tuch:null,hut:null,akzent:null},V=function(id,feld,zeichne,o){P.variante(Object.assign({id:id,stand:'*',feld:feld,anteil:0,mini:mini,karte:karte,zeichne:zeichne},o||{}))};
 V('bardeg:haar','haar',lockenG,{style:0});V('bardeg:bart','bart',gesichtG,{beard:0});V('bardeg:kopf','kopf',muetzeG);V('bardeg:fass','kleidung',fassG);V('bardeg:pfahl','hintergrund',pfahlX(8));
 V('barded:haar','haar',haarD,{style:3});V('barded:bart','bart',bartD,{beard:0});V('barded:kopf','kopf',muetzeD);V('barded:decke','kleidung',deckeD);V('barded:pfahl','hintergrund',pfahlX(112))}
function richte2(g,P,o){var a=g.barde.ap||{};if(P)anmelden2(P);g.appearance=Object.assign({},a,{style:o.style,beard:0,cloth:o.tuch,faceSeed:o.saat});g.ganz=false;g.height=o.h;g.weight=o.w;g.pb={stand:'buerger',haltung:'normal',pv:o.pv};g.bardeDa=1;return g}
// g kommt fertig vom Hauptkern (ganz: kampfkern.js lässt es unverändert) und wird hier, einmal, zu Tullius
function richte(g,P){if(g.barde&&WER[g.barde.wer])return richte2(g,P,WER[g.barde.wer]);var a=g.barde&&g.barde.ap||{};if(P)anmelden(P);g.appearance=Object.assign({},a,{style:3,beard:0,cloth:TUCH,faceSeed:a.faceSeed||SAAT});g.ganz=false;g.height=190;g.weight=60;g.pb={stand:'buerger',haltung:'normal',pv:PV};g.bardeDa=1;return g}
var SAAT=259;      // schmal, lange Nase, schwere Lider
root.AT3BARDEBILD={richte:richte,PV:PV};
})(typeof self!=='undefined'?self:this);
