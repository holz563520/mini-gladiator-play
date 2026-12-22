// WAS DIE DATEI TUT: Großaufnahme von Tullius Offkey (BD8, BARDE_FAHRPLAN.md), self.AT3BARDEBILD im Kampfkern: welker Lorbeerkranz mit fehlendem Blatt, gezwirbelter Schnurrbart, Spitzbart,
// lila Umhang mit nur einem Ärmel, Pfahl dahinter, Hals der Laute „The Widow“ davor. Farben wie die Figur auf dem Feld (tools/bd-bild.cjs).
// Gesicht, Mund, Augen und Gesten bleiben die aus 1.0 (face-shots.js, gesicht.js); alles Eigene sind Varianten nach PV0 (portraitbild.js), die nur er bekommt (g.pb.pv, Anteil 0).
// Geladen von nahaufnahme.js mit dem ersten Bild einer Figur, die g.barde trägt ({ap: Aussehen aus ludus/barde.js}). Jede Ebene wird einmal vorgezeichnet. Der Mund (y 50 bis 57) bleibt frei.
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
// g kommt fertig vom Hauptkern (ganz: kampfkern.js lässt es unverändert) und wird hier, einmal, zu Tullius
function richte(g,P){var a=g.barde&&g.barde.ap||{};if(P)anmelden(P);g.appearance=Object.assign({},a,{style:3,beard:0,cloth:TUCH,faceSeed:a.faceSeed||SAAT});g.ganz=false;g.height=190;g.weight=60;g.pb={stand:'buerger',haltung:'normal',pv:PV};g.bardeDa=1;return g}
var SAAT=259;      // schmal, lange Nase, schwere Lider
root.AT3BARDEBILD={richte:richte,PV:PV};
})(typeof self!=='undefined'?self:this);
