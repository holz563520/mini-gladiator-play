// WAS DIE DATEI TUT: Doktor Hirnhammer klein im Raster der Gladiatoren und die Arme und Hände von Doktor und Valeria (MEDICUS_FAHRPLAN.md, KH6d; Ausnahme von der Regel Originalfiguren, von Thomas am 28.12.2026 ausdrücklich erlaubt): self.L4POSSEFIG.
// · Ein Punkt der Zeichnung = ein Figurenpunkt (MASS 0,6 Weltpunkte), auch beim Drehen: dreh() dreht Punkt für Punkt in Schritten von 5 Grad, neige() verschiebt Zeilen. Nichts wird schräg gestempelt.
// · Doktor: unten(phase 0–8, 8 = steht), rumpf(), kopf(ruhe|auf|schreck|voll|zu); Fuß bei 0, Hals HALS, Schultern SCHULTER. Glatze mit zwei Haaren, weiße Haarwolken, Stirnspiegel, Schnauzer, blutiger Kittel mit Finger in der Tasche, rote Pumps.
// · arm(g, schulter, hand, o) → Ellbogen: Schulterkappe, Oberarm, Ellbogen, Unterarm und Handgelenk als Form wie in PK1a, vier Töne, dunkler Rand, Ärmel mit Falten, die am Arm mitgehen. Der Ellbogen zeigt immer nach unten außen und wandert stetig (ellbogen()).
// · hand(g, x, y, o): o.griff = Winkel des Griffs (vier Finger und Daumen liegen darum) oder null (offene Hand in Richtung des Unterarms).
// · Großaufnahmen: gross (Faust), aermel (Arm oder Ärmel), flach (Hand auf dem Tisch), pinzette (Nadelhand), feilhand, glied (Glied des Mannes). Gleiche Angaben wie in kh-posse.js.
// Teile einmal gemalt, frei() gibt alles zurück. Werkzeug tools/kh6d-figuren.cjs, Test tests/at3-kh6d.cjs. Notausschalter ?kh6d=0 (kh-posse.js).
(function(root){
'use strict';
var M=.6,RAND='#33372b',PI=Math.PI,abs=Math.abs,max=Math.max,min=Math.min,rund=Math.round,flo=Math.floor;
var HAUT=['#f6dcc0','#e9c5a3','#c99d7a','#a67a5a'],TUCH=['#fbf8ee','#ece8dc','#d0c9b8','#a59d8b'],HAAR=['#ffffff','#efece2','#cfcabb','#a39d8c'],HOLZ=['#7a6450','#5a4a3a','#3d3026'],STAHL=['#f4f8f4','#cfd9d8','#a9b2b4','#6d777a'],BLUT=['#b8382f','#8f2a24','#5a1712'],ROT=['#ff5a64','#c0202c','#7a0f1a'],DUNKEL='#2a1a14';
var W=64,H=116,OX=32,OY=110,MERK={},DREH=[],MACH=null;
function leinwand(w,h){return MACH?MACH(w,h):Object.assign(root.document.createElement('canvas'),{width:w,height:h})}
// Ausgemusterte kleine Leinwände wiederverwenden, statt laufend neue anzulegen
var POOL=[];function nimm(w,h){var c=POOL.pop();if(!c)return leinwand(w,h);c.width=w;c.height=h;return c}
function weg(c){c.width=c.height=0;POOL.push(c)}
function hs(a,b){var v=Math.sin(a*127.1+(b||0)*311.7)*43758.5453;return v-flo(v)}
function kl(v,a,b){return v<a?a:v>b?b:v}
function weich(v){v=kl(v,0,1);return v*v*(3-2*v)}
var ZF={};function zahl(c){var v=ZF[c];if(v)return v;var n=parseInt(c.slice(1,7),16);return ZF[c]=(255<<24|(n&255)<<16|(n>>8&255)<<8|n>>16)>>>0}
function teil(name,male){if(MERK[name]&&MERK[name].width)return MERK[name];      // Breite 0: der Etagenwechsel hat alle Leinwände geleert
 var c=leinwand(W,H),g=c.getContext('2d'),m={},k,a,x,y;
 male(function(px,py,w,h,f){px=rund(px);py=rund(py);for(var j=0;j<h;j++)for(var i=0;i<w;i++)m[(px+i+OX)+','+(py+j+OY)]=f});
 for(k in m){a=k.split(',');x=+a[0];y=+a[1];g.fillStyle=RAND;g.fillRect(x-1,y,3,1);g.fillRect(x,y-1,1,3)}for(k in m){a=k.split(',');g.fillStyle=m[k];g.fillRect(+a[0],+a[1],1,1)}return MERK[name]=c}

// ══════ Doktor ══════
function bein(P,hx,fx,heb,hinten){var o=-28,u=-5-heb,T=hinten?[HAUT[2],HAUT[2],HAUT[3]]:[HAUT[0],HAUT[1],HAUT[2]],y,v,x,w;
 for(y=o;y<=u;y++){v=(y-o)/(u-o);x=rund(hx+(fx-hx)*v+(heb?Math.sin(v*3.14)*2:0));w=v<.3?5:v<.45?4:v<.75?5:3;P(x-(w>>1),y,w,1,T[1]);P(x-(w>>1),y,1,1,T[2]);if(w>3)P(x+(w>>1)-1,y,1,1,T[0]);if(v>.36&&v<.44)P(x-1,y,2,1,T[2]);if(v>.5&&(y*7+hx)%5===0)P(x-(w>>1)+(y&1),y,1,1,HAUT[3])}      // knochige Knie, Haare an der Wade
 var R=hinten?[ROT[1],ROT[2],ROT[2]]:ROT;P(fx-2,u+1,4,1,T[1]);P(fx-3,u+2,7,2,R[1]);P(fx+3,u+3,3,1,R[1]);P(fx-2,u+2,3,1,R[0]);P(fx-3,u+4,2,2,R[2]);P(fx+1,u+4,5,1,R[2])}
function unten(ph){return teil('d-unten'+ph,function(P){var g=ph<8,L=[0,1].map(function(k){var f=ph/8*2*PI+k*PI;return g?{x:rund(Math.sin(f)*7),h:rund(max(0,Math.cos(f))*3),hx:k?3:-3}:{x:k?6:-5,h:0,hx:k?4:-4}}),v=g&&L[0].x>L[1].x?0:1;bein(P,L[1-v].hx,L[1-v].x,L[1-v].h,g);bein(P,L[v].hx,L[v].x,L[v].h,false)})}
// Kittel: schmale hängende Schultern, kleiner Bauch, unten ausgefranst
function breite(y){return y<-65?5:y<-64?8:y<-62?10:y<-58?11:y<-50?10.5:y<-44?10+(y+50)*.12:y<-38?10.7:10.7+(y+38)*.18}
function rumpf(){return teil('d-rumpf',function(P){var y,x,b,l,r,c,i;
 for(y=-66;y<=-25;y++){b=breite(y);l=-rund(b);r=rund(b);for(x=l;x<r;x++){if(y>-28&&hs(x,3)>.45+(-25-y)*.28)continue;c=x<l+2?TUCH[3]:x<l+4?TUCH[2]:x>=r-1?TUCH[2]:TUCH[1];
  // Falten von der Knopfleiste und unter dem Bauch
  if(y>-46&&(x===-6||x===7)&&hs(x,y>>2)>.2)c=TUCH[2];if(y>-46&&(x===-5||x===8))c=TUCH[0];if(y>-61&&y<-56&&x>4&&x<8)c=TUCH[0];if(abs(y+44-x*.3)<.6&&x>-7&&x<0)c=TUCH[2];if(y>-31&&(x*3+40)%7===0)c=TUCH[2];P(x,y,1,1,c)}}
 // Hals, Hemdkragen, Revers
 P(-3,-69,6,4,HAUT[2]);P(-3,-66,6,1,HAUT[3]);P(-2,-65,5,2,HAUT[1]);P(-1,-63,3,1,HAUT[2]);
 for(i=0;i<6;i++){P(-5+i*.6,-66+i,2,1,TUCH[0]);P(-6+i*.7,-65+i,1,1,TUCH[3]);P(4-i*.5,-66+i,2,1,TUCH[2]);P(6-i*.6,-65+i,1,1,TUCH[3])}
 // Knopfleiste mit Backenzähnen
 P(0,-60,3,34,HOLZ[1]);P(0,-60,1,34,HOLZ[0]);P(2,-60,1,34,HOLZ[2]);for(y=-57;y<-28;y+=7){P(0,y,2,2,'#f0e8d0');P(1,y+1,1,1,'#b8a888')}
 // Brusttasche: Skalpell und ein Finger, der nicht seiner ist
 P(5,-59,1,4,STAHL[1]);P(7,-58,2,3,'#c9a184');P(7,-58,1,1,'#f2ecd6');P(4,-55,6,5,TUCH[2]);P(4,-55,6,1,TUCH[3]);P(9,-54,1,4,TUCH[3]);P(6,-53,1,3,BLUT[1]);
 // Blut: Spritzer, ein Handabdruck, verschmierter Saum
 for(i=0;i<20;i++){x=rund(-8+hs(i,5)*16);y=rund(-60+hs(i,6)*31);if(x>-2&&x<4)continue;P(x,y,1+(hs(i,7)>.7),1,BLUT[i%3?1:0])}
 P(-8,-41,3,3,BLUT[1]);for(i=0;i<3;i++)P(-8+i,-43+(i&1),1,2,BLUT[1]);P(-7,-38,1,3,BLUT[0]);P(5,-34,4,2,BLUT[1]);P(6,-36,2,2,BLUT[0]);P(6,-32,1,4,BLUT[1])})}
// Kopf in Bildpunkten um den Fußpunkt; runde Glatze (KR), links und rechts Haarwolken
function kopf(mi){return teil('d-kopf-'+mi,function(P){var y,h,i,s,x,voll=mi==='voll',wild=mi==='schreck';
 // Haar hinten: Wolken mit abstehenden Strähnen
 for(y=-88;y<=-65;y++){var v=(y+88)/23,b=rund(9+5.5*Math.sin(kl(v*1.15+.12,0,1)*PI)),z=[0,2,1,-1,1,0,2][(y+90)%7];var i0=y>-73?3:0;P(-b-z,y,b+z-i0,1,HAAR[2]);P(i0,y,b+[1,-1,0,2,0,1,-1][(y+91)%7]-i0,1,HAAR[1])}      // unter dem Kinn offen: kein Vollbart
 for(i=0;i<9;i++){y=-86+i*2.3;h=[1,3,2,4,3,3,4,2,1][i];P(-13-(h>>1),y,h+2,1,HAAR[i&1?1:2]);P(-11,y+1,3,1,HAAR[3]);P(11,y,h,1,HAAR[i&1?0:1]);P(10,y+1,2,1,HAAR[2])}
 for(i=0;i<5;i++){P(-12+(i&1)*2,-84+i*4,3,2,HAAR[1]);P(-12+(i&1)*2,-84+i*4,2,1,HAAR[0]);P(9+(i&1),-85+i*4,3,2,HAAR[0])}
 if(wild)for(i=0;i<4;i++){P(-17-(i&1),-86+i*5,3,1,HAAR[1]);P(14+(i&1),-87+i*5,3,1,HAAR[1])}
 for(y=-72;y<=-65;y++){P(-3,y,6,1,HAUT[3]);P(1,y,2,1,HAUT[2])}      // Hals zwischen den Haaren
 // Gesicht: rund wie KR1, oben Glatze
 for(y=-92;y<=-71;y++){h=y<-91?4:y<-90?6:y<-88?7:y<-76?8:y<-73?7:y<-72?6:4;P(-h,y,h*2,1,HAUT[1]);P(-h,y,2,1,HAUT[2]);if(y<-83)P(h-3,y,2,1,HAUT[0])}
 P(-3,-91,4,1,HAUT[0]);P(-4,-90,3,1,HAUT[0]);P(4,-91,1,3,'#8a4a40');P(3,-90,3,1,'#8a4a40');      // Naht auf der Stirn
 P(-2,-95,1,3,HAAR[1]);P(-3,-96,1,2,HAAR[1]);P(1,-94,1,2,HAAR[1]);P(2,-96,1,2,HAAR[2]);      // zwei letzte Haare
 // Stirnband mit Spiegel
 P(-8,-87,16,2,'#4a3d30');P(-8,-87,16,1,HOLZ[1]);P(-2,-90,7,7,STAHL[3]);P(-1,-90,5,7,STAHL[2]);P(-2,-89,7,5,STAHL[2]);P(-1,-89,5,5,STAHL[1]);P(0,-88,3,3,STAHL[0]);P(-1,-89,2,1,STAHL[0]);P(3,-85,1,1,STAHL[3]);
 // Augen: beide schielen zur Nase. Brauen buschig weiß
 var au=mi==='zu',a=wild?-1:0;[[-6,0],[2,1]].forEach(function(e){var X=e[0],q=e[1];if(au){P(X,-79,4,1,DUNKEL);P(X,-80,4,1,HAUT[2])}else if(voll){P(X,-82,4,2,HAUT[2]);P(X,-80,4,2,'#f0dfc8');P(X,-80,4,1,DUNKEL);P(X+(q?2:0),-79,2,1,'#2d6a8a');P(X,-78,4,1,'#c98a78')}
  else{P(X,-82+a,4,4-a,'#fdf7ea');P(X,-83+a,4,1,DUNKEL);P(X+(q?0:2),-81+(wild?0:0),2,2,'#2d6a8a');P(X+(q?0:3),-80,1,1,'#14222e');P(X,-78,4,1,HAUT[2])}
  y=-84+(wild?-2:voll||au?1:0);P(X-1,y+(q?0:0),5,1,HAAR[q?0:1]);P(X-(q?0:1),y+1,q?4:5,1,HAAR[2]);P(q?X+4:X-2,y-1,1,2,HAAR[1])});
 // Säufernase
 P(-1,-81,2,3,HAUT[2]);P(-1,-81,1,3,HAUT[1]);P(-2,-78,4,3,voll?'#d2453c':'#d98a72');P(-2,-78,2,1,voll?'#f4a090':'#f0b09a');P(-1,-75,3,1,voll?'#a8322c':'#a8674e');if(voll){P(-3,-78,6,3,'#d2453c');P(-2,-78,2,1,'#ffb8a8');P(-2,-75,4,1,'#a8322c');P(-7,-77,3,2,'#e58a76');P(4,-77,3,2,'#d97a66')}else{P(-7,-77,2,1,'#e0a48c');P(5,-77,2,1,'#e0a48c')}
 // Mund unter dem Schnauzer
 var offen=mi==='auf'||wild;if(offen){P(-3,-73,7,wild?4:3,'#4a1414');P(-2,-73,1,1,'#f6f1df');P(1,-73,2,1,'#f6f1df');P(3,-73,1,1,'#e0b02a');P(-1,wild?-70:-71,3,1,'#b8504a')}else if(voll){P(-3,-73,7,2,'#4a1414');P(-2,-73,2,1,'#f6f1df');P(2,-73,1,1,'#e0b02a');P(0,-72,3,1,'#b8504a')}else{P(-4,-73,8,3,'#4a1414');P(-3,-72,2,1,'#f6f1df');P(0,-72,1,1,'#f6f1df');P(2,-72,1,1,'#e0b02a')}      // Zahnlücken und ein Goldzahn
 P(-4,-70,8,1,HAUT[2]);P(-3,-69,6,1,HAUT[3]);
 // Schnauzer: zwei Schwingen, Spitzen nach oben
 y=offen?-75:-75;P(-7,y+1,6,2,HAAR[1]);P(1,y+1,7,2,HAAR[1]);P(-7,y+2,6,1,HAAR[2]);P(1,y+2,6,1,HAAR[2]);P(-9,y-1,2,3,HAAR[1]);P(7,y-1,2,3,HAAR[0]);P(-10,y-2,1,2,HAAR[1]);P(9,y-2,1,2,HAAR[1]);P(-5,y+1,2,1,HAAR[0]);P(3,y+1,3,1,HAAR[0]);P(-9,y+1,1,1,HAAR[3])})}

// Zeilen verschieben statt drehen: unten fest, oben weit * (Höhe über fest) Punkte
function neige(g,c,x,y,ox,oy,fest,k,klein){var m=M,h=c.height,j=0;g.imageSmoothingEnabled=false;while(j<h){var s=rund(k*max(0,fest-(j-oy))),e=j+1;while(e<h&&rund(k*max(0,fest-(e-oy)))===s)e++;g.drawImage(c,0,j,c.width,e-j,x+(s-ox)*m,y+(j-oy)*m,c.width*m,(e-j)*m);j=e}}
// Punktgenau gedreht um (px, py) in Schritten von 5 Grad, die letzten 36 Bilder gemerkt
function dreh(name,c,w,px,py){var n=rund(w/(PI/36));n=(n%72+72)%72;var k=name+'|'+n,i,e;for(i=DREH.length-1;i>=0;i--)if(DREH[i].k===k&&DREH[i].q===c&&DREH[i].c.width){e=DREH.splice(i,1)[0];DREH.push(e);return e}
 var R=0,q=c.getContext('2d').getImageData(0,0,c.width,c.height),S=new Uint32Array(q.data.buffer),x,y;for(y=0,i=0;y<c.height;y++)for(x=0;x<c.width;x++,i++)if(S[i])R=max(R,Math.hypot(x+.5-px,y+.5-py));R=Math.ceil(R)+1;
 var b=2*R,z=nimm(b,b),g=z.getContext('2d'),I=g.createImageData(b,b),D=new Uint32Array(I.data.buffer),co=Math.cos(n*PI/36),si=Math.sin(n*PI/36);for(y=0,i=0;y<b;y++)for(x=0;x<b;x++,i++){var u=x+.5-R,v=y+.5-R,X=flo(u*co+v*si+px),Y=flo(-u*si+v*co+py);if(X>=0&&Y>=0&&X<c.width&&Y<c.height)D[i]=S[Y*c.width+X]}
 g.putImageData(I,0,0);e={k:k,q:c,c:z,r:R};DREH.push(e);while(DREH.length>36){var a=DREH.shift();weg(a.c)}return e}
// Teil c mit Drehpunkt (px, py) an die Stelle x, y (Weltpunkte)
function setze(g,name,c,x,y,w,px,py){g.imageSmoothingEnabled=false;x=rund(x/M)*M;y=rund(y/M)*M;if(abs(w)<PI/72){g.drawImage(c,x-px*M,y-py*M,c.width*M,c.height*M);return}var d=dreh(name,c,w,px,py);g.drawImage(d.c,x-d.r*M,y-d.r*M,2*d.r*M,2*d.r*M)}

// ══════ Arme ══════
var AW=150,AFL=null,AG=null,AI=null,AU=null,NR=new Uint8Array(AW*AW),FA=new Uint32Array(AW*AW);
function flaeche(){if(AFL&&AFL.width)return;AFL=leinwand(AW,AW);AG=AFL.getContext('2d',{willReadFrequently:true});AI=AG.createImageData(AW,AW);AU=new Uint32Array(AI.data.buffer)}
// Fertige Arme und Hände merken (höchstens 70 kleine Bilder): dieselbe Haltung wird nur noch kopiert
var ALT=new Map();
function merk(g,key,x0,y0,male){var e=ALT.get(key);if(e&&e.c.width){ALT.delete(key);ALT.set(key,e)}else{e=male();ALT.set(key,e);if(ALT.size>70){var k=ALT.keys().next().value,a=ALT.get(k);weg(a.c);ALT.delete(k)}}
 g.imageSmoothingEnabled=false;g.drawImage(e.c,x0+e.l*M,y0+e.o*M,e.c.width*M,e.c.height*M);return e}
// Kasten der Rechenfläche mit Umriss versehen und als kleines Bild zurückgeben {c, l, o}; weg(i) = innere Kante statt Umriss
function raus(l,o,r,u,rand,innen){var x,y,i,R=zahl(rand);l=max(1,l-1);o=max(1,o-1);r=min(AW-2,r+1);u=min(AW-2,u+1);
 for(y=o;y<=u;y++)for(x=l,i=y*AW+l;x<=r;x++,i++)AU[i]=NR[i]?FA[i]:NR[i-1]||NR[i+1]||NR[i-AW]||NR[i+AW]?innen&&innen(x,y)||R:0;
 AG.putImageData(AI,0,0,l,o,r-l+1,u-o+1);var e={c:nimm(r-l+1,u-o+1),l:l,o:o};e.c.getContext('2d').drawImage(AFL,l,o,r-l+1,u-o+1,0,0,r-l+1,u-o+1);
 for(y=o;y<=u;y++)for(x=l,i=y*AW+l;x<=r;x++,i++){NR[i]=0;AU[i]=0}return e}
// Der Ellbogen will nach unten außen. Zeigt der Arm selbst dorthin, wird er im Bild gerade und klappt danach stetig auf die andere Seite: nie ein Sprung
function ellbogen(s,h,l1,l2,seite){var dx=h[0]-s[0],dy=h[1]-s[1],d=Math.hypot(dx,dy)||.01,m=min(d,l1+l2-.01),ux=dx/d,uy=dy/d,a=(l1*l1-l2*l2+m*m)/(2*m),q=Math.sqrt(max(0,l1*l1-a*a)),c=kl((-uy*seite*.55+ux*.85)*2.1,-1,1);if(d<1){a=0;q=l1}return[s[0]+ux*a-uy*q*c,s[1]+uy*a+ux*q*c,c]}
var FORM={kittel:{l:[23.5,23.5],o:[[3.7,4.2,4,3.6,3.5],[3.8,4.4,3.9,3.7,3.5]],u:[[3.5,3.8,3.5,3.2,3.6],[3.5,3.6,3.4,3.2,3.6]],hand:.84,gelenk:2.2,beuge:.6},
 // Valeria (Thomas 29.12.2026): schlanke, glatte Arme, hängend liegt das Handgelenk auf Höhe des Schritts. Vorher 19 + 19 Punkte lang und mit Bizeps
 schwester:{l:[12,11.5],o:[[2.3,2.4,2.2,2,1.9],[2.3,2.4,2.2,2,1.9]],u:[[1.9,2,1.8,1.6,1.4],[1.9,2,1.8,1.6,1.4]],aermel:.42,gelenk:1.4,beuge:0,glatt:1}};
function lies(A,t){t=kl(t,0,1)*4;var i=min(3,flo(t));return A[i]+(A[i+1]-A[i])*(t-i)}
// o: {form, seite −1 links | 1 rechts im Bild, haut, tuch, rand}. s, h in Weltpunkten. → {e: Ellbogen in Weltpunkten, w: Richtung des Unterarms}
function arm(g,s,h,o){flaeche();var F=FORM[o.form],mx=AW>>1,x0=rund(s[0]/M)*M-mx*M,y0=rund(s[1]/M)*M-mx*M,S=[mx+.5,mx+.5],Z=[(h[0]-x0)/M,(h[1]-y0)/M],d=Math.hypot(Z[0]-S[0],Z[1]-S[1]),L=F.l[0]+F.l[1]-.3;if(d>L){Z=[S[0]+(Z[0]-S[0])*L/d,S[1]+(Z[1]-S[1])*L/d]}Z=[rund(Z[0]*2)/2,rund(Z[1]*2)/2];
 var e=merk(g,[o.form,o.seite,o.haut[1],Z].join(),x0,y0,function(){return armMalen(S,Z,o)});return{e:[x0+e.E[0]*M,y0+e.E[1]*M],w:e.w,h:[x0+Z[0]*M,y0+Z[1]*M]}}
function armMalen(S,Z,o){
 var F=FORM[o.form],E=ellbogen(S,Z,F.l[0],F.l[1],o.seite),HA=o.haut.map(zahl),TU=(o.tuch||o.haut).map(zahl),bl=BLUT.map(zahl),kit=o.form==='kittel',x,y,i,k,
  G=[[S,E],[E,Z]].map(function(q){var a=q[1][0]-q[0][0],b=q[1][1]-q[0][1],l=Math.hypot(a,b)||.01;return{x:q[0][0],y:q[0][1],l:l,ex:a/l,ey:b/l}}),A=G[0],B=G[1],cs=A.ex*B.ex+A.ey*B.ey,flex=kl((1-cs)/1.4,0,1),dr=A.ex*B.ey-A.ey*B.ex>=0?1:-1/* +1: gebeugt zur +n-Seite */;
 var l=AW,t=AW,r=0,u=0;[S,E,Z].forEach(function(p){l=min(l,flo(p[0]-8));t=min(t,flo(p[1]-8));r=max(r,flo(p[0]+8));u=max(u,flo(p[1]+8))});l=max(1,l);t=max(1,t);r=min(AW-2,r);u=min(AW-2,u);
 for(k=0;k<2;k++){var q=G[k],nx=-q.ey,ny=q.ex,lx=nx*.55-ny*.83,W0=k?F.u:F.o,innen=dr>0?0:1/* Tabelle der Innenseite */;
  for(y=t;y<=u;y++)for(x=l;x<=r;x++){var a=x+.5-q.x,b=y+.5-q.y,U=a*q.ex+b*q.ey,V=a*nx+b*ny,v=U/q.l,w;if(U<-5.2||U>q.l+(k?.4:4.4))continue;
   var inn=V*dr>0,T=W0[inn?0:1];w=lies(T,v);if(!k&&inn)w+=F.beuge*flex*Math.exp(-(v-.52)*(v-.52)*22);if(kit&&k&&v>F.hand)w=F.gelenk;
   if(U<0){if(Math.hypot(U,V)>T[0]+(k?0:.3))continue}else if(U>q.l){if(k||Math.hypot(U-q.l,V)>T[4])continue}else if(abs(V)>w)continue;
   var n=kl(V/w,-1,1),li=n*lx+(U<0?-.2*q.ey:0),st=kit?!(k&&v>F.hand):!k&&v<F.aermel,C=st?TU:HA,c=li<-.72?3:li<-.3?2:li>.3&&li<.86?0:1;
   if(st&&kit){// Ärmel: Falten sammeln sich in der Armbeuge, eine lange läuft von der Schulter, Bündchen
    if(k){if(v>F.hand-.1)c=v>F.hand-.045?3:c===0?1:c;else if(U<9&&inn){var f=(U-n*dr*2.2+20)%3.4;if(f<1)c=3;else if(f<2)c=0}else if(abs(n*dr+.25)<.12&&v>.3&&v<.7)c=2}else{if(q.l-U<8&&inn){f=(q.l-U-n*dr*2.2+20)%3.4;if(f<1)c=3;else if(f<2)c=0}else if(abs(n*dr+.1+v*.5)<.11&&v>.16&&v<.62)c=2;if(U<2&&c===1)c=0}
    if(k&&v>.3&&hs(flo(U/2),flo(V/2)+9)>.86){FA[i=y*AW+x]=bl[hs(flo(U/2),3)>.5?0:1];NR[i]=1;continue}}
   else if(st){if(v>F.aermel-.06)c=3;else if(c===1&&v<.12)c=0}
   else if(!F.glatt){// Haut: Bizeps und Speiche als weiche Wölbung, Falte in der Beuge
    if(!k&&c===1&&abs(v-.55)<.16&&n*dr>.15&&n*dr<.7)c=lx*dr>0?0:2;if(!k&&v>.36&&v<.8&&abs(n*dr-.02)<.13&&flex>.2)c=2;if(k&&U<1.6&&inn&&flex>.25)c=3;if(k&&c===1&&v>.12&&v<.5&&n*dr<-.1&&n*dr>-.6&&lx*dr<0)c=0;if(k&&v>.93)c=2}
   i=y*AW+x;FA[i]=C[c];NR[i]=1}}
 var e,ka=zahl((o.tuch||o.haut)[3]);e=raus(l,t,r,u,o.rand||RAND,function(X,Y){var a=X-S[0],b=Y-S[1];return a*a+b*b<46&&a*o.seite<2.5&&b>-4?ka:0});e.E=E;e.w=Math.atan2(B.ey,B.ex);return e}

// ══════ Hände ══════ o: {haut, rand, nagel, griff: Winkel des Griffs | null, w: Richtung des Unterarms, klein, seite}
function hand(g,x,y,o){flaeche();var mx=AW>>1,q=PI/36,zu=o.griff!=null,a=zu?rund(o.griff/q):null,w=rund((o.w==null?PI/2:o.w)/q);merk(g,['h',o.haut[1],o.nagel,o.klein?1:0,o.seite,a,w].join(),rund(x/M)*M-mx*M,rund(y/M)*M-mx*M,function(){return handMalen({haut:o.haut,rand:o.rand,nagel:o.nagel,klein:o.klein,seite:o.seite,griff:zu?a*q:null,w:w*q})})}
function handMalen(o){var mx=AW>>1,T=o.haut.map(zahl),NA=zahl(o.nagel||'#f2dcc4'),zu=o.griff!=null,w=o.w==null?PI/2:o.w,ax,ay,px,py,K=o.klein?.7:1,X,Y,i,c;
 if(zu){ax=Math.cos(o.griff);ay=Math.sin(o.griff);px=-ay;py=ax;if(px*Math.cos(w)+py*Math.sin(w)<0){px=-px;py=-py}if(ay>0||ay===0&&ax<0){ax=-ax;ay=-ay}}else{px=Math.cos(w);py=Math.sin(w);ax=-py;ay=px}
 var L=4.4*K,B=3.5*K,ds=o.seite>0?-1:1;
 for(Y=-10;Y<=10;Y++)for(X=-10;X<=10;X++){var u=(X*ax+Y*ay)/1,v=X*px+Y*py,q=null;
  if(zu){// Faust: oben am Griff der Daumen, darunter vier Finger, die vorn herumgreifen
   var au=abs(u),av=abs(v);if(au<=L&&av<=B&&!(au>L-1.1&&av>B-1.1)){var f=(u+L)/(2*L)*4,fr=f-flo(f);q=v>-.9?(v>B-1.2?2:fr<.3&&f>.5?3:v<.5?0:1):(v<-B+1?2:1);if(o.nagel&&v>B-1.7&&fr>.3)q=9;if(u>L-1.2&&q<2)q=2}
   var tu=(u+L*.62)/1.7,tv=(v-.5)/3.1;if(tu*tu+tv*tv<=1)q=tu>.45?3:v>2?9:tu<-.3?0:1}
  else{// offene Hand: Ballen, Finger, abgespreizter Daumen
   var e=(v-.6)/3.3/K,n=u/3/K;if(e*e+n*n<=1)q=n*ds>.5?2:e<-.2?1:0;if(v>2&&v<=6.8*K-abs(u)*.45&&abs(u)<=2.9*K){f=(u+2.9*K)/1.95;q=f-flo(f)<.34&&v>3.2&&f>.5?3:v>5.6?9:1}var a=u*ds+3.3*K,b=v-1.4;if(q==null&&abs(a+b*.35)<1.2&&b>-1.6&&b<2.9)q=1}
  if(q!=null){i=(Y+mx)*AW+X+mx;FA[i]=q===9?NA:T[q];NR[i]=1}}
 return raus(mx-11,mx-11,mx+11,mx+11,o.rand||RAND)}

// ══════ Großaufnahmen ══════ Punkte der Bühne (232 × 138)
var O='#1a110b';
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(rund(x),rund(y),max(1,rund(w)),max(1,rund(h)))}
// Form aus Zeilen: fn(x, y) → Farbe oder null, mit Rand
function form(g,x0,y0,x1,y1,fn,rand){flaeche();x0=flo(x0);y0=flo(y0);var w=min(FW,Math.ceil(x1)-x0+1),h=min(FH,Math.ceil(y1)-y0+1),a=FN,x,y,c,i,o,R=zahl(rand||O);if(!FC2||!FC2.width){FC2=leinwand(FW,FH);FG=FC2.getContext('2d',{willReadFrequently:true});FI=FG.createImageData(FW,FH);FU=new Uint32Array(FI.data.buffer)}
 for(y=0;y<h;y++)for(x=0,i=y*FW;x<w;x++,i++){c=fn(x0+x+.5,y0+y+.5);a[i]=c?zahl(c):0}
 for(y=0;y<h;y++)for(x=0,i=y*FW;x<w;x++,i++)FU[i]=a[i]||(x&&a[i-1]||x<w-1&&a[i+1]||y&&a[i-FW]||y<h-1&&a[i+FW]?R:0);
 FG.putImageData(FI,0,0,0,0,w,h);g.imageSmoothingEnabled=false;g.drawImage(FC2,0,0,w,h,x0,y0,w,h)}
var FW=340,FH=260,FN=new Uint32Array(FW*FH),FC2=null,FG=null,FI=null,FU=null;
// Fertige Stücke merken (höchstens 30): male(k) malt mit dem Nullpunkt bei ax, ay in eine Leinwand w × h, danach nur noch kopieren
var GROSS=[];
function stueck(g,key,x,y,w,h,ax,ay,male){var i,e=null,k;for(i=GROSS.length-1;i>=0;i--)if(GROSS[i].k===key&&GROSS[i].c.width){e=GROSS.splice(i,1)[0];break}
 if(!e){e={k:key,c:nimm(w,h)};k=e.c.getContext('2d');k.translate(ax,ay);male(k)}GROSS.push(e);while(GROSS.length>30)weg(GROSS.shift().c);g.drawImage(e.c,rund(x)-ax,rund(y)-ay)}
// Arm oder Ärmel vom Handgelenk (x, y) nach hinten (x1, y1): Handgelenk schmal, Unterarm gewölbt, bei Stoff Bündchen und Falten. b = Breite wie bisher
function aermel(g,x,y,x1,y1,b,T){if(T[0]==='#f6f3ea'){var l=Math.hypot(x1-x,y1-y)||1,k=(l+70)/l;x1=x+(x1-x)*k;y1=y+(y1-y)*k}      // Stoff reicht immer bis aus dem Bild
 var dx=rund((x1-x)/3)*3,dy=rund((y1-y)/3)*3;stueck(g,['a',dx,dy,b,T[1]].join(),x,y,abs(dx)+2*b+12,abs(dy)+2*b+12,rund(b+6-min(0,dx)),rund(b+6-min(0,dy)),function(k){aermelMalen(k,0,0,dx,dy,b,T)})}
function aermelMalen(g,x,y,x1,y1,b,T){var dx=x1-x,dy=y1-y,l=Math.hypot(dx,dy)||1,ex=dx/l,ey=dy/l,nx=-ey,ny=ex,li=nx*-.45+ny*-.89,stoff=T[0]==='#f6f3ea'||T===TUCH,r=b*.85+3;
 form(g,min(x,x1)-r,min(y,y1)-r,max(x,x1)+r,max(y,y1)+r,function(X,Y){var a=X-x,c=Y-y,u=a*ex+c*ey,v=a*nx+c*ny,t=u/l;if(u<-2||u>l+3)return null;var h=stoff?b*(.5+.13*weich(t*1.6)+.018*Math.sin(u*.42+(v>0?1:3))):b*(.36+.26*Math.sin(kl(t*1.35+.12,0,1)*PI*.62)+(v>0?.05:0)*Math.sin(t*3.1));if(stoff&&u<6)h=b*.56;if(abs(v)>h)return null;
  var n=v/h,q=n*(li>0?1:-1),k=q<-.66?3:q<-.24?2:q>.28&&q<.82?0:1;
  if(stoff){if(u<6)return u>4.6?T[3]:k===0?T[0]:k===3?T[2]:T[1];var f=(u+n*7+hs(3,b)*4)%17;if(u>9&&f<1.6&&n>-.75&&n<.55)k=3;else if(u>9&&f<4&&n>-.6&&n<.45)k=max(0,k-1);if(hs(flo(u/3),flo(v/3)+4)>.955&&u<l*.7)return u%2<1?BLUT[0]:BLUT[1]}
  else{if(u<5&&k===1)k=2;if(abs(n+.12-t*.2)<.05&&t>.25&&t<.8)k=2}
  return T[k]})}
// Große Faust um einen waagrechten Griff: Handrücken mit Knöcheln, vier runde Finger mit Gliedern, Daumen seitlich darum. seite: wohin der Daumen zeigt (sonst zur Bildmitte)
function gross(g,x,y,T,nagel,kl_,seite){seite=seite||(x<116?1:-1);stueck(g,['g',T[1],nagel,kl_,seite].join(),x,y,60,44,30,16,function(k){grossMalen(k,0,0,T,nagel,kl_,seite)})}
function grossMalen(g,x,y,T,nagel,kl_,seite){var b=kl_?6.2:7.4,h=kl_?17:20,i;x=rund(x);y=rund(y);seite=seite||(x<116?1:-1);var br=2*b;
 form(g,x-br-6,y-13,x+br+6,y+4,function(X,Y){var u=(X-x)/(br+1),v=(Y-y+3)/9.5;if(u*u*u*u+v*v>1)return null;var kn=((X-x+br)%b)/b;if(v>-.2&&v<.45&&kn>.3&&kn<.72)return T[0];if(v>-.55&&kn<.14)return T[2];return v<-.55?T[0]:u*seite>.8||v>.6?T[2]:T[1]});
 // Daumen unter dem Griff hervor
 form(g,x+seite*(br+1)-6,y-6,x+seite*(br+1)+6,y+13,function(X,Y){var a=(X-x-seite*(br-.5-max(0,Y-y-2)*.25))/4.3,c=(Y-y-3)/8.6;if(a*a+c*c*c*c>1)return null;if(c>.5&&abs(a)<.62)return nagel||'#f2dcc4';return a*seite>.35?T[2]:a*seite<-.5?T[0]:T[1]});
 [0,3,1,2].forEach(function(i){var fx=x-br+b*(i+.5),hh=h-[1.5,0,.3,3][i];form(g,fx-b/2-1,y-5,fx+b/2+1,y+hh-2,function(X,Y){var a=(X-fx)/(b/2-.1),c=Y-y+4;if(abs(a)>1)return null;if(c<1.5&&abs(a)>.6)return null;if(c>hh-3&&a*a+Math.pow((c-hh+3)/3,2)>1)return null;if(c>hh)return null;
  if(c>hh-6.5&&abs(a)<.62)return nagel?(a<-.15&&c<hh-3.5?'#f08a90':nagel):(c<hh-5.5?T[2]:'#f2dcc4');if(abs(c-7)<.8||abs(c-hh*.62)<.6)return T[2];if(abs(c-8)<.7||c<2.5)return T[0];return a<-.42?T[0]:a>.5?T[3]:a>.2?T[2]:T[1]},c3(T[3]))})}
function c3(c){return c&&O}
function kugel(g,x0,y0,x1,y1,r0,r1,T,o){o=o||{};var dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,ex=dx/l,ey=dy/l,nx=-ey,ny=ex,s=nx*-.4+ny*-.9>=0?1:-1,r=max(r0,r1)+1;form(g,min(x0,x1)-r,min(y0,y1)-r,max(x0,x1)+r,max(y0,y1)+r,function(X,Y){var a=X-x0,b=Y-y0,u=a*ex+b*ey,v=a*nx+b*ny,t=kl(u/l,0,1),w=r0+(r1-r0)*t;if(o.gelenk)w+=.7*Math.exp(-Math.pow((t-.5)*7,2));if(Math.hypot(u-t*l,v)>w)return null;var q=v/w*s;if(o.nagel&&t>.8&&q>-.1&&q<.85&&u<l+r1*.6)return o.nagel;if(o.gelenk&&(abs(t-.48)<.035||abs(t-.56)<.02)&&abs(q)<.7)return T[2];return q<-.6?T[3]:q<-.2?T[2]:q>.3&&q<.82?T[0]:T[1]})}
// Linke Hand flach auf dem Tisch, Finger nach rechts, Daumen in seine Endlage (dx, dy)
function flach(g,T,dx,dy,rot){dx=rund(dx/2)*2;dy=rund(dy/2)*2;stueck(g,['f',dx,dy].join(),0,0,150,124,0,0,function(k){flachMalen(k,T,dx,dy,rot)})}
function flachMalen(g,T,dx,dy,rot){[3,2,1,0].forEach(function(i){var y=78+i*10.5;kugel(g,92,y,[133,139,136,126][i],y+[-3,-1,1,3][i],6,4.6,T,{gelenk:1,nagel:'#f2dcc4'})});
 form(g,40,66,106,118,function(X,Y){var a=(X-73)/31,b=(Y-93)/23;if(Math.pow(abs(a),2.6)+Math.pow(abs(b),2.6)>1)return null;for(var i=0;i<4;i++){var k=Math.hypot((X-96)/3.6,(Y-78-i*10.5)/3.4);if(k<.6)return T[0];if(k<1)return T[1]}if(X>66&&X<94&&abs(((Y-73+(94-X)*.12)%10.5)-5)<.7)return T[2];return b>.62?T[3]:b>.3?T[2]:b<-.5?T[0]:T[1]});kugel(g,70,80,dx,dy,9,7.5,T.map(function(c){return rot(c)}),{gelenk:1})}
// Zwei Finger halten die Nadel bei (x, y), Hand rechts darüber
function pinzette(g,x,y,T){stueck(g,'p',x,y,64,62,4,50,function(k){pinzetteMalen(k,0,0,T)})}
function pinzetteMalen(g,x,y,T){[[30,-14,14,-4],[33,-20,20,-9],[34,-27,24,-15]].reverse().forEach(function(f){kugel(g,x+f[0],y+f[1],x+f[2],y+f[3],5,4,T,{gelenk:1})});form(g,x+16,y-42,x+52,y-4,function(X,Y){var a=(X-x-35)/15,b=(Y-y+24)/14;if(a*a+b*b>1)return null;return b>.5||a>.7?T[2]:b<-.45?T[0]:T[1]});kugel(g,x+27,y-18,x+5,y-1,5.2,4,T,{gelenk:1,nagel:'#f2dcc4'});kugel(g,x+20,y-27,x+3,y-7,4.6,3.8,T,{gelenk:1,nagel:'#f2dcc4'})}
// Valerias linke Hand, Finger nach oben, rote Nägel
function feilhand(g,T,nagel){stueck(g,'v',0,0,116,130,0,0,function(k){feilhandMalen(k,T,nagel)})}
function feilhandMalen(g,T,nagel){[0,3,1,2].forEach(function(i){kugel(g,73+i*6.6,104,71+i*7.4,[88,82,83,90][i],3.4,2.6,T,{gelenk:1});form(g,67+i*7.4,[80,73,74,82][i],75+i*7.4,[90,84,85,92][i],function(X,Y){var a=(X-71-i*7.4)/2.4,b=(Y-[86,80,81,88][i])/5.5;return a*a+b*b>1?null:a<-.1&&b<0?'#f08a90':nagel})});
 form(g,64,98,100,124,function(X,Y){var a=(X-82)/15,b=(Y-111)/12;if(Math.pow(abs(a),2.5)+Math.pow(abs(b),2.5)>1)return null;return b>.55?T[2]:a<-.55?T[0]:abs(a-.1+b*.4)<.07?T[2]:T[1]});kugel(g,93,116,103,101,4.4,3.2,T,{gelenk:1,nagel:nagel})}
// Glied des Mannes quer durchs Bild, links zum Körper. Gleiche Angaben wie glied() in kh-posse.js: Unterarm mit Muskel und Sehnen oder Schienbein mit Wade, Hand oder Fuß am Ende
function glied(g,x0,x1,cy,d,T,o){var z=rund(o.zuck||0),h=rund(d*1.3)+6,b=rund(x1-x0),k0=[b,d,T[1],o.bein?1:0,o.ende?1:0].join();stueck(g,'l'+k0,x0,cy,b+12,2*h,4,h,function(k){gliedMalen(k,0,b,0,d,T,{bein:o.bein,ende:o.ende,nur:'arm'})});
 // nur Hand oder Fuß zucken: eigenes Stück
 if(o.ende)stueck(g,'e'+k0+','+z,x1-64,cy,76,2*h,0,h,function(k){k.translate(64-b,0);gliedMalen(k,0,b,0,d,T,{bein:o.bein,ende:o.ende,zuck:z,nur:'ende'})})}
function gliedMalen(g,x0,x1,cy,d,T,o){var h=d/2,ende=x1-(o.ende?o.bein?46:52:0),z=o.zuck||0,L=max(1,ende-x0);
 if(o.nur!=='ende')form(g,x0,cy-h*1.2-1,ende+(o.ende?o.bein?18:6:2),cy+h*1.2+1,function(X,Y){var t=(X-x0)/L,v=Y-cy,ob=h*(o.bein?.86+.1*Math.sin(t*3):.9+.14*Math.sin(kl(t*1.25,0,1)*PI)-.1*t),un=h*(o.bein?.82+.3*Math.sin(kl(t*1.3+.1,0,1)*PI)-.12*t:.9+.12*Math.sin(kl(t*1.5+.1,0,1)*PI)-.08*t);var n=v<0?v/ob:v/un;if(abs(n)>1)return null;
  var k=n>.72?3:n>.34?2:n<-.38&&n>-.84?0:1;if(o.bein){if(abs(n+.2)<.05&&t>.1&&t<.85)k=0;else if(abs(n+.08)<.045&&t<.85)k=2}else if(abs(n-.06-t*.22)<.035&&t>.15&&t<.72||t>.72&&abs(abs(n)-.16)<.03)k=2;
  if(hs(flo(X/2)*1.7,flo(Y/3))>(o.bein?.93:.975)&&n>-.8&&n<.8)k=min(3,k+1);return T[k]})
 if(o.nur==='arm')return;if(o.ende&&!o.bein){[3,0,2,1].forEach(function(i){var y=cy-h*.62+i*h*.42;kugel(g,ende+22,y,ende+[42,48,46,38][i]+(i&1?z:-z),y+(i-1.5)*1.6,4.9,3.9,T,{gelenk:1,nagel:'#e8c8a8'})});
  form(g,ende-4,cy-h-2,ende+34,cy+h+2,function(X,Y){var a=(X-ende-13)/17,b=(Y-cy)/(h*.93);if(Math.pow(abs(a),3)+Math.pow(abs(b),2.6)>1)return null;for(var i=0;i<4;i++)if(Math.hypot(X-ende-25,Y-cy+h*.62-i*h*.42)<2.4)return T[0];if(X>ende+4&&X<ende+23&&abs((Y-cy+h*.62+h*.21)%(h*.42)-.8)<.7)return T[2];return b>.66?T[3]:b>.3?T[2]:b<-.5?T[0]:T[1]});kugel(g,ende+4,cy-h*.62,ende+25,cy-h*1.18-z,6,4.4,T,{gelenk:1,nagel:'#e8c8a8'})}
 if(o.ende&&o.bein){var fx=ende+20;[[0,4.6],[1,3.6],[2,3.4],[3,3.1],[4,2.8]].reverse().forEach(function(q){kugel(g,fx-3+q[0]*3.6,cy-h*1.15+q[0]*1.4+z,fx-5+q[0]*4.4,cy-h*1.62+q[0]*2.6+z,q[1]+.4,q[1],T,{nagel:'#e8d8b0'})});
  form(g,ende-6,cy-h*1.4+z-2,ende+44,cy+h+4+z,function(X,Y){var v=(Y-cy-z+h*1.35)/(h*2.3);if(v<0||v>1)return null;var l=fx-9+5*Math.sin(v*PI),w=22-3*Math.sin(v*PI)+(v>.75?4*(1-Math.pow((v-.87)/.13,2)):0),a=(X-l)/w;if(a<0||a>1||v>.9&&Math.pow((a-.5)*2,4)+Math.pow((v-.9)/.1,2)>1)return null;return a>.82?T[3]:a>.6?T[2]:v>.86?T[2]:a<.24?T[0]:abs(a-.42)<.05&&v<.5?T[2]:T[1]})}}
root.L4POSSEFIG={MASS:M,W:W,H:H,OX:OX,OY:OY,RAND:RAND,HAUT:HAUT,TUCH:TUCH,HALS:-68,SCHULTER:[[-8.5,-61],[8.5,-61]],HUEFTE:-26,MIENEN:['ruhe','auf','schreck','voll','zu'],LANG:{kittel:47*M,schwester:(FORM.schwester.l[0]+FORM.schwester.l[1])*M},unten:unten,rumpf:rumpf,kopf:kopf,neige:neige,setze:setze,dreh:dreh,arm:arm,ellbogen:ellbogen,FORM:FORM,hand:hand,
 gross:gross,aermel:aermel,flach:flach,pinzette:pinzette,feilhand:feilhand,glied:glied,kugel:kugel,
 mit:function(fn){if(MACH!==fn){frei();MACH=fn}},frei:frei};
function frei(){for(var k in MERK)MERK[k].width=MERK[k].height=0;MERK={};DREH.forEach(function(d){d.c.width=d.c.height=0});DREH=[];GROSS.forEach(function(d){d.c.width=d.c.height=0});GROSS=[];ALT.forEach(function(e){e.c.width=e.c.height=0});ALT.clear();POOL=[];if(FC2){FC2.width=FC2.height=0;FC2=FG=FI=FU=null}if(AFL){AFL.width=AFL.height=0;AFL=AG=AI=AU=null}}
})(typeof self!=='undefined'?self:this);
