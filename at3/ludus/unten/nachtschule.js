// WAS DIE DATEI TUT: Nachtarbeit, Schritt NA4 (NACHTARBEIT_FAHRPLAN.md): die Nachtschule self.L4NACHTSCHULE. Eigene Karte 'night-school' unter Tage (L4U) hinter einer verschlossenen Tür
// links neben der Treppe des Trainingskellers (tuer(K), gerufen von keller.js). Vier Bereiche mit je vier Plätzen, in denen echte Gladiatoren üben:
// · nlocks „The Door That Hates You“: acht Türen. Der Dietrich hebt Stift um Stift, die Feder springt im selben Bild, in dem die Tür aufgeht; dahinter ist immer etwas Enttäuschendes
//   (Ziegelwand, noch eine Tür, ein Boxhandschuh). Die achte Tür ist nur mit Kreide an die Wand gemalt, das hat ihm keiner gesagt.
// · nfloor „Aunt Floor“: vier Bahnen Dielen (still, knarrt, schreit), Schnur mit Glöckchen, Tante aus Stroh im Schaukelstuhl. Ihr Klappschild zeigt das Gehör (zz .. ?? !!), bei !! wirft sie das Nudelholz.
// · nbeds „Sleeping Beauties“: sechs Strohpuppen im Bett, eine schnarcht über einen Blasebalg, eine trägt das Nachthemd des Drillmeisters. Leise: Fähnchen DEAD. Laut: Sie sitzt senkrecht im Bett.
// · nroof „The Way Down“: Hausfassade. Zwei klettern aufs Dach und springen (der Heuhaufen steht einen Schritt daneben), zwei nehmen das Fenster und landen in den Rosen.
// Für NA10: schloss(art, g, x, y, w, o) zeichnet eines der fünf Schlösser nah (SCHLOSS = riegel, knoten, bronze, eisen, meister) in einen Kasten B × H = 160 × 120, w 0 zu … 1 offen: bis 0,8 heben sich
//   die Stifte, danach springen Riegel und Feder. o (darf fehlen): {t: Sekunden für Zittern und Tropfen, klemmt: 0…1 Dietrich rutscht ab}. Reine Zeichnung, kein Zustand, Spielbilder (keine Anleitung).
// · Wer übt: Bereiche nlocks … nroof aus L4KPLAN.verteile (NA5). Kennt der Plan sie noch nicht, kommen die Assassinen, die gerade trainieren. Ist niemand dran, macht je Bereich einer Überstunden.
// · Abläufe sind Generatoren (yield = nächstes Bild), jeder mit eigenem Tempo. Bewegungen aus vorhandenen Übungsstreifen (L4LEUTE.uebung), nach links gespiegelt gezeichnet.
// · Kosten: je Figur ein drawImage, Bewegtes vorgezeichnet in kleinen Kästen, Hallen außer Sicht stehen still. Beim Verlassen alles frei. Nichts im Spielstand, kein Spielzufall.
// Texte sprache/unten-nachtschule-en.json. Notausschalter ?na4=0 (auch ?na=0, ?ug=0): keine Tür, keine Karte.
(function(root){
'use strict';
var KE=root.L4KELLER,U=root.L4U,L4=root.L4,B=root.L4UBAU,D=root.document;if(!KE||!U||!B||!KE.malen)return;
if(/[?&](na|na4|ug|ug1)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var Z=KE.malen,R=Z.R,hs=Z.hs,KREIDE=Z.KREIDE,STROH=Z.STROH,O='#24160c',MASS=L4.MASS,KW=1024,KH=752,TX=null,KK=null,uhr=0,nr=0,PI=Math.PI;
var HOLZ=['#7a5630','#8a6338','#6b4d2c','#94703f'],EI=['#1c1d21','#3a3b41','#5b5d65','#8b8e97','#c3c7cf'],BZ=['#3a2410','#7a4f1c','#a8742c','#d2a044','#f3d383'],GR='#4f8a78';
function T(k){return TX&&TX[k]!=null?TX[k]:k}
var zuletzt={};function aus(k){var a=T(k);if(!Array.isArray(a))return a;var i=hs(nr++,k.length,871)*a.length|0;if(i===zuletzt[k])i=(i+1)%a.length;zuletzt[k]=i;return a[i]}
function zf(){return hs(nr++,7,872)}      // nur fürs Bild, kein Spielzufall
function von(a,b){return a+(b-a)*zf()}
function kl(v,a,b){return v<a?a:v>b?b:v}
function LU(){return root.L4LEUTE||null}
function neu(w,h){var c=U.leinwand(w,h),g=c.getContext('2d');g.imageSmoothingEnabled=false;return[c,g]}
function roh(w,h){var c=D.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d');g.imageSmoothingEnabled=false;return[c,g]}
function strich(g,x0,y0,x1,y1,c,d){var n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(var i=0;i<=n;i++)R(g,Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),d||1,d||1,c)}
function scheibe(g,x,y,r,c,ry){ry=ry||r;for(var d=-ry;d<=ry;d++){var b=Math.round(r*Math.sqrt(Math.max(0,1-d*d/((ry+.4)*(ry+.4)))));if(b>0)R(g,x-b,y+d,2*b,1,c)}}
function schein(g,x,y,r,c,f){for(var s=4;s>=1;s--){var q=r*s/4;for(var d=-Math.round(q*f);d<=q*f;d+=2){var h=Math.round(q*Math.sqrt(Math.max(0,1-Math.pow(d/(q*f),2))));if(h>0)R(g,x-h,y+d,2*h,2,c)}}}
function text(g,t,x,y,c,al,px){Z.schrift(g,t,x,y,px||9,c,al)}

// ══════════════════════ Fünf Schlösser, nah (160 × 120) ══════════════════════
var SB=160,SH=120,SCHLOSS=['riegel','knoten','bronze','eisen','meister'];
function stift(w,n,i){return kl(w/.8*n-i,0,1)}      // wie weit Stift i schon oben ist
function auf(w){return kl((w-.8)/.2,0,1)}
function bretter(g,f,s){for(var i=0;i<5;i++){var x=i*32;R(g,x,0,32,SH,O);R(g,x+1,0,30,SH,f[(i+s)%f.length]);R(g,x+1,0,2,SH,'rgba(255,225,170,.13)');R(g,x+28,0,3,SH,'rgba(0,0,0,.18)');
  for(var k=0;k<9;k++){var gx=x+5+(hs(i,k,s)*20|0),gy=hs(k,i,s+1)*110|0;R(g,gx,gy,1,10+(hs(i,k,s+2)*26|0),'rgba(30,16,8,.32)')}var ay=18+(hs(i,3,s)*80|0);if(i%2){scheibe(g,x+15,ay,4,'rgba(40,22,10,.55)',5);scheibe(g,x+15,ay,2,'rgba(20,10,5,.6)',3)}}}
function niete(g,x,y,f){R(g,x-2,y-2,5,5,f[0]);R(g,x-1,y-2,3,4,f[2]);R(g,x-1,y-2,2,1,f[4])}
function platte(g,x,y,w,h,f,s){R(g,x-1,y+2,w+4,h+2,'rgba(0,0,0,.4)');R(g,x,y,w,h,f[0]);R(g,x+1,y+1,w-2,h-2,f[2]);R(g,x+1,y+1,w-2,2,f[3]);R(g,x+1,y+1,2,h-2,f[3]);R(g,x+1,y+h-3,w-2,2,f[1]);R(g,x+w-3,y+1,2,h-2,f[1]);
 for(var i=0;i<w*h/90;i++){var q=hs(i,1,s);R(g,x+4+(hs(i,2,s)*(w-10)|0),y+4+(hs(i,3,s)*(h-9)|0),2+(q*4|0),1,q>.5?f[1]:f[3])}}
// Fenster ins Schloss: Stifte mit Federn, darunter der Gang für den Dietrich
function einblick(g,x,y,w,h,n,u,f){R(g,x-2,y-2,w+4,h+4,f[0]);R(g,x-2,y-2,w+4,1,f[4]);R(g,x,y,w,h,'#0e0b0a');R(g,x,y+h-9,w,9,'#1d1713');R(g,x,y+h-9,w,1,'#000');
 for(var i=0;i<n;i++){var sx=Math.round(x+w*(i+.5)/n),e=stift(u,n,i),hy=Math.round(e*9),oy=y+h-13-hy,fl=Math.max(5,oy-y-9);
  for(var k=0;k<5;k++){var fy=y+1+Math.round(k*fl/5);R(g,sx-3+(k&1),fy,6,1,EI[4]);R(g,sx-3+(k&1)*5,fy+1,1,Math.max(1,Math.round(fl/5)-1),EI[2])}      // Feder drückt sich zusammen
  R(g,sx-4,oy-9,8,8,BZ[0]);R(g,sx-3,oy-8,6,6,BZ[3]);R(g,sx-3,oy-8,2,6,BZ[4]);R(g,sx-3,oy,6,9,EI[0]);R(g,sx-2,oy,4,8,EI[3]);R(g,sx-2,oy,1,8,EI[4]);R(g,sx-1,oy+8,2,1,EI[3]);
  if(e>=1)R(g,sx-4,y+h-22,8,1,'#9fe07a')}}      // sitzt: grüner Strich
// Dietrich: von rechts unten herein, Spitze unter dem Stift, an dem gerade gearbeitet wird
function dietrich(g,x,y,w,h,n,u,o){var ph=kl(u/.8*n,0,n-.001),i=ph|0,e=ph-i,t=o.t||0,kk=o.klemmt||0,zi=u>0&&u<.8?Math.round(Math.sin(t*23)*.7):0,weg=Math.round(auf(u)*70);
 var tx=Math.round(x+w*(i+.5+Math.min(0,(e-.15)*2)*.6)/n)+weg+kk*6,ty=y+h-4-Math.round(e*9*(1-kk))+zi,hx=SB+14+weg,hy=Math.min(SH-6,y+h+16)+zi;
 strich(g,tx+2,ty+4,hx,hy+4,'rgba(0,0,0,.35)',3);strich(g,tx,ty,tx+3,ty+4,EI[0],4);strich(g,tx+3,ty+3,hx,hy,EI[0],5);strich(g,tx+1,ty+1,tx+4,ty+4,EI[4],2);strich(g,tx+4,ty+4,hx,hy+1,EI[3],3);strich(g,tx+4,ty+4,hx,hy+1,EI[4],1);
 var gx=Math.max(tx+34,SB-30+weg),k=(gx-tx)/(hx-tx),gy=ty+(hy-ty)*k;for(var q=0;q<30;q+=5){var yy=Math.round(gy+q*(hy-ty)/(hx-tx));R(g,gx+q,yy-3,6,11,'#3a2013');R(g,gx+q,yy-2,5,9,q%10?'#8a5a34':'#74472a');R(g,gx+q,yy-2,5,2,'#b07c4c')}      // Griff mit Lederwickel
 if(kk>.1){for(q=0;q<5;q++)R(g,tx+3+Math.round(Math.cos(q*1.3)*kk*14),ty-Math.round(Math.abs(Math.sin(q*1.9))*kk*14),2,1,q&1?'#fff2b0':'#f0a83c')}}
// Die Feder springt heraus: Bogen nach oben, dreht sich
function feder(g,x,y,u){if(u<=0)return;var px=x+u*46,py=y-Math.sin(Math.min(1,u*1.05)*PI*.8)*62,a=u*9;for(var k=0;k<9;k++){var q=(k-4)*3,s=(k&1?3:-3);var X=px+Math.cos(a)*q-Math.sin(a)*s,Y=py+Math.sin(a)*q+Math.cos(a)*s;if(k)strich(g,vx,vy,X,Y,EI[0],3);var vx=X,vy=Y}
 for(k=0;k<9;k++){q=(k-4)*3;s=(k&1?3:-3);X=px+Math.cos(a)*q-Math.sin(a)*s;Y=py+Math.sin(a)*q+Math.cos(a)*s;if(k)strich(g,vx,vy,X,Y,k&1?EI[4]:EI[3],1);vx=X;vy=Y}}
function seil(g,p,d,s){var l=0;for(var pass=0;pass<2;pass++){l=0;for(var i=0;i+1<p.length;i++){var a=p[i],b=p[i+1],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])));for(var k=0;k<n;k++){var x=Math.round(a[0]+(b[0]-a[0])*k/n),y=Math.round(a[1]+(b[1]-a[1])*k/n);l++;
  if(!pass)R(g,x-(d>>1)-1,y-(d>>1)-1,d+2,d+2,'#2a1a0c');else{var c=((l+(s|0))>>2)%3;R(g,x-(d>>1),y-(d>>1),d,d,c===0?'#8a6f42':c===1?'#c8a868':'#b08f55');if(c===1)R(g,x-(d>>1),y-(d>>1),d-1,1,'#e6cd92')}}}}}
function bogen(cx,cy,rx,ry,a0,a1,n){var o=[];for(var i=0;i<=n;i++){var a=a0+(a1-a0)*i/n;o.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry])}return o}
function glocke(g,x,y,sw,socke){var d=Math.round(sw*3);R(g,x-1,y-4,2,5,'#c8a868');for(var i=0;i<11;i++){var b=i<3?3+i:i<9?5+(i>>2):8,q=x+Math.round(d*i/11);R(g,q-b-1,y+i,2*b+2,1,BZ[0]);R(g,q-b,y+i,2*b,1,BZ[2]);R(g,q-b+1,y+i,2,1,BZ[4]);R(g,q+b-2,y+i,2,1,BZ[1])}
 var kx=x+Math.round(sw*5);if(socke){R(g,kx-3,y+10,7,9,O);R(g,kx-2,y+10,5,8,'#8e2a1c');R(g,kx-2,y+12,5,1,'#e9e2cf');R(g,kx-2,y+15,8,3,'#8e2a1c');R(g,kx+4,y+15,2,3,'#e9e2cf')}else{R(g,kx-1,y+11,3,3,BZ[0]);R(g,kx,y+11,1,2,BZ[3])}}
var NAH={
 // Holzriegel: drei Fallklötze, darunter der Riegel mit Kerben
 riegel:function(g,w,o){var u=auf(w),i;bretter(g,HOLZ,3);[[8,12],[8,100],[148,14],[146,102]].forEach(function(p){niete(g,p[0],p[1],EI)});
  text(g,T('nah.riegel')[0],20,99,'rgba(24,12,5,.75)');R(g,18,103,22,1,'#1b0e06');text(g,T('nah.riegel')[1],45,99,'rgba(24,12,5,.75)');for(i=0;i<9;i++)R(g,112+i*3+(i>4?3:0),98,1,9,'rgba(235,205,150,.55)');R(g,110,102,17,1,'rgba(235,205,150,.55)');      // so viele waren schon hier
  var bx=22-Math.round(u*44)-Math.round(w*4),by=62;R(g,132,54,24,30,O);R(g,133,55,22,28,'#5c3e21');R(g,133,55,22,2,'#94703f');R(g,136,61,20,16,'#0c0705');      // Schließblech am Rahmen
  R(g,bx,by+4,126,18,'rgba(0,0,0,.4)');R(g,bx,by,126,17,O);R(g,bx+1,by+1,124,15,'#a77b45');R(g,bx+1,by+1,124,3,'#cda063');R(g,bx+1,by+12,124,4,'#7c5529');for(i=0;i<12;i++)R(g,bx+6+i*10,by+5+(hs(i,1,31)*6|0),7,1,'rgba(60,34,14,.45)');
  for(i=0;i<5;i++){R(g,bx+108+i*3,by+1+(i&1),2,3,'#5c3a1b');R(g,bx+107+i*3,by+13,2,2,'#5c3a1b')}      // Zahnabdrücke
  for(i=0;i<3;i++){var kx=bx+34+i*20;R(g,kx,by,11,7,O);R(g,kx+1,by,9,6,'#3a2412')}
  [30,112].forEach(function(x){R(g,x,by-8,9,35,EI[0]);R(g,x+1,by-7,7,33,EI[1]);R(g,x+1,by-7,2,33,EI[3]);niete(g,x+4,by-4,EI);niete(g,x+4,by+23,EI)});
  R(g,46,14,70,45,O);R(g,47,15,68,43,'#6b4d2c');R(g,47,15,68,2,'#a98048');R(g,50,18,62,40,'#120b06');      // Gehäuse, aufgeschnitten
  for(i=0;i<3;i++){var e=stift(w,3,i),x2=66-4+i*20-6,y2=40-Math.round(e*11);for(var k=0;k<4;k++){var fy=19+Math.round(k*(y2-20)/4);R(g,x2+1+(k&1)*2,fy,7,1,'#c8a868')}R(g,x2-1,y2-1,13,27-Math.round(0),O);R(g,x2,y2,11,24,'#94703f');R(g,x2,y2,11,2,'#cda063');R(g,x2,y2,2,24,'#b58a50');R(g,x2+3,y2+8,5,1,'#5c3a1b');if(e>=1)R(g,x2,y2+11,11,1,'#9fe07a')}
  dietrich(g,48,26,60,40,3,w,o);feder(g,96,30,u)},
 // Zelt: ein Knoten, der sich aufzieht, vier Glöckchen, eines trägt eine Socke
 knoten:function(g,w,o){var u=auf(w),t=o.t||0,i,x,y,spalt=Math.round(u*20);
  for(y=0;y<SH;y+=2)for(x=0;x<SB;x+=4)R(g,x,y,4,2,['#a08a62','#97815a','#a8926a','#8f7a54'][(hs(x>>3,y>>2,41)*2+hs(x,y,42)*2.2|0)%4]);
  [18,56,104,140].forEach(function(q,j){for(var y=0;y<SH;y+=1){var s=Math.round(Math.sin(y/19+j)*3);R(g,q+s,y,5,1,'rgba(50,34,16,.20)');R(g,q+s+5,y,3,1,'rgba(255,240,205,.16)')}});
  R(g,79-spalt,0,3+2*spalt,SH,'#0d0906');if(spalt>2){text(g,T('nah.knoten')[1],80,100,'rgba(200,180,140,'+(u*.8)+')','center');R(g,79-spalt,0,2,SH,'#d3bd8c');R(g,80+spalt,0,2,SH,'#6b5838')}
  for(y=4;y<SH;y+=9){R(g,71-spalt,y,5,2,'#e6d7ac');R(g,86+spalt,y+3,5,2,'#e6d7ac')}      // grobe Naht
  R(g,10,84,34,24,'#5a4526');R(g,11,85,32,22,'#7c6238');for(i=0;i<6;i++){R(g,9,86+i*4,3,1,'#e6d7ac');R(g,42,86+i*4,3,1,'#e6d7ac')}text(g,T('nah.knoten')[0],27,91,'#2a1a0c','center');
  for(x=0;x<SB;x+=1){var d=Math.sin(x/SB*PI)*9;R(g,x,Math.round(8+d),1,3,x%6<3?'#c8a868':'#8a6f42')}
  [24,58,102,136].forEach(function(q,j){var b=(o.klemmt||0)*Math.sin(t*26+j*2)*.9+Math.sin(t*1.7+j*1.9)*.10+(w>0&&w<.8?Math.sin(t*9+j)*.06:0);glocke(g,q,Math.round(12+Math.sin(q/SB*PI)*9)+3,b,j===2)});
  // Knoten: zwei Schlaufen werden kleiner, die Enden länger
  var r=1-kl(w/.82,0,1),cx=80,cy=66,L=19*r,E=1-r;
  seil(g,[[0,58],[34,60],[62-spalt,64]].concat(u<1?[[cx-4,cy]]:[]),7,0);seil(g,(u<1?[[cx+4,cy]]:[]).concat([[98+spalt,64],[128,60],[160,57]]),7,2);
  if(r>.05){seil(g,bogen(cx-8-L*.62,cy-3,3+L*.75,4+L*.55,.3,2*PI+.2,18),6,1);seil(g,bogen(cx+8+L*.62,cy-3,3+L*.75,4+L*.55,PI-.2,-PI-.3,18),6,3)}
  seil(g,[[cx-5-spalt,cy+2],[cx-11-E*7-spalt,cy+16+E*8],[cx-8-E*10-spalt,cy+20+E*24]],5,1);seil(g,[[cx+5+spalt,cy+2],[cx+10+E*6+spalt,cy+15+E*9],[cx+13+E*7+spalt,cy+19+E*22]],5,3);
  if(u<.5){R(g,cx-9,cy-7,18,15,'#2a1a0c');for(i=0;i<16;i++)R(g,cx-8+i,cy-6,1,13,(i>>1)%3===0?'#8a6f42':(i>>1)%3===1?'#d8bb7c':'#b08f55');R(g,cx-8,cy-6,16,2,'#e6cd92');R(g,cx-8,cy+5,16,2,'#7c6238')}
  var ph=w/.8*4,zug=Math.round((ph-(ph|0))*10)*(w<.8?1:0),ax=cx+16+zug+Math.round(u*60),ay=cy+4+Math.round(zug*.4)+(w>0&&w<.8?Math.round(Math.sin(t*21)*.7):0);      // Ahle mit Haken
  strich(g,ax+4,ay+6,168+u*60,112,'rgba(0,0,0,.3)',3);strich(g,ax-7,ay-4,ax,ay+1,EI[0],4);strich(g,ax,ay,168+u*60,106,EI[0],5);strich(g,ax-6,ay-3,ax,ay+1,EI[4],2);strich(g,ax,ay+1,168+u*60,107,EI[3],3);strich(g,ax,ay+1,168+u*60,107,EI[4],1);
  for(i=0;i<34;i+=5){var hx=126+i+Math.round(u*60),hy=Math.round(ay+(hx-ax)*(106-ay)/(168-ax+u*60));R(g,hx,hy-3,6,11,'#3a2013');R(g,hx,hy-2,5,9,i%10?'#8a5a34':'#74472a');R(g,hx,hy-2,5,2,'#b07c4c')}},
 // Villa: rote Täfelung, Bronzeplatte mit Lorbeer, drei Stifte, Falle rechts
 bronze:function(g,w,o){var u=auf(w),i;R(g,0,0,SB,SH,'#4a1712');R(g,6,6,148,108,'#2c0d0a');R(g,8,8,144,104,'#7a2419');R(g,8,8,144,2,'#a84a34');R(g,8,8,2,104,'#93372a');for(i=0;i<34;i++)R(g,10+(hs(i,1,51)*136|0),12+(hs(i,2,51)*96|0),6+(hs(i,3,51)*16|0),1,i&1?'rgba(30,6,4,.28)':'rgba(255,170,130,.10)');
  R(g,14,14,132,1,'#d2a044');R(g,14,105,132,1,'#d2a044');R(g,14,14,1,92,'#d2a044');R(g,145,14,1,92,'#d2a044');
  var fx=136-Math.round(u*22);R(g,132,48,26,24,BZ[0]);R(g,133,49,24,22,BZ[1]);R(g,136,52,21,16,'#0e0705');R(g,fx-10,53,28,14,BZ[0]);R(g,fx-9,54,26,12,BZ[3]);R(g,fx-9,54,26,3,BZ[4]);R(g,fx-9,63,26,2,BZ[1]);
  platte(g,28,20,102,80,BZ,53);for(i=0;i<26;i++){var q=hs(i,4,54);Z.fleck(g,32+(hs(i,5,54)*92|0),q>.5?92:27,2,i,GR)}R(g,30,88,22,7,'rgba(79,138,120,.6)');R(g,104,24,22,5,'rgba(79,138,120,.55)');
  for(i=0;i<9;i++){var a=PI*.15+i*.18;[1,-1].forEach(function(s){var lx=79+s*Math.cos(a)*42,ly=60+Math.sin(a)*32;R(g,Math.round(lx)-3,Math.round(ly)-1,6,3,BZ[1]);R(g,Math.round(lx)-2,Math.round(ly)-2,4,2,BZ[4])})}      // Lorbeer für den, der draußen steht
  [[34,26],[124,26],[34,94],[124,94]].forEach(function(p){niete(g,p[0],p[1],BZ)});
  einblick(g,52,32,54,38,3,w,BZ);scheibe(g,79,82,5,BZ[0]);R(g,77,82,4,10,BZ[0]);scheibe(g,79,82,3,'#0e0705');R(g,78,83,2,8,'#0e0705');text(g,T('nah.bronze'),79,22,'#4a2c0c','center');
  dietrich(g,52,32,54,38,3,w,o);feder(g,92,40,u)},
 // Vorhängeschloss an Ketten: vier Stifte, der Bügel springt. Jemand ölt es
 eisen:function(g,w,o){var u=auf(w),t=o.t||0,i,k;bretter(g,['#4d3a26','#57422c','#443321'],7);R(g,0,34,SB,22,EI[0]);R(g,0,35,SB,20,EI[1]);R(g,0,35,SB,2,EI[2]);for(i=0;i<30;i++)R(g,hs(i,1,61)*156|0,38+(hs(i,2,61)*14|0),2+(i%4),1,i%3?'#6b3a20':'#8a4c28');[10,34,126,150].forEach(function(x){niete(g,x,45,EI)});
  function kette(x0,y0,x1,y1,n){for(var i=0;i<n;i++){var x=Math.round(x0+(x1-x0)*i/(n-1)),y=Math.round(y0+(y1-y0)*i/(n-1)+Math.sin(i/(n-1)*PI)*5);if(i&1){R(g,x-6,y-2,13,5,EI[0]);R(g,x-5,y-1,11,3,EI[3]);R(g,x-5,y-1,11,1,EI[4])}else{R(g,x-7,y-5,15,11,EI[0]);R(g,x-6,y-4,13,9,EI[2]);R(g,x-6,y-4,13,2,EI[3]);R(g,x-3,y-2,7,5,EI[0])}}}
  kette(-4,18,56,24+u*8,6);kette(164,16,104,24+u*8,6);
  var by=44+Math.round(u*7),bh=Math.round(u*13),dr=Math.round(u*12);      // Bügel
  function buegel(d,c){for(var a=0;a<=20;a++){var q=PI+PI*a/20,x=80+Math.cos(q)*23+dr*(a/20),y=30-bh+Math.sin(q)*20;R(g,Math.round(x-d/2),Math.round(y-d/2),d,d,c)}R(g,57-(d>>1),30-bh,d,by-26+bh,c);R(g,103+dr-(d>>1),30-bh,d,u>0?14:by-26,c)}
  buegel(11,EI[0]);buegel(8,EI[2]);buegel(3,EI[4]);
  platte(g,38,by,84,66,EI,63);for(i=0;i<16;i++){var x=42+(hs(i,1,64)*74|0),y=by+5+(hs(i,2,64)*56|0);R(g,x,y,3+(i&3),2,'#7a4325');R(g,x+1,y+2,1,2+(i&3),'#5c301a')}[[44,6],[115,6],[44,59],[115,59]].forEach(function(p){niete(g,p[0],by+p[1],EI)});
  einblick(g,50,by+8,60,33,4,w,EI);scheibe(g,80,by+51,5,EI[0]);R(g,78,by+51,5,11,EI[0]);R(g,79,by+49,3,12,'#050505');text(g,T('nah.eisen'),58,by+49,'#15161a','center');
  var tr=(t*.45)%1;R(g,118,by+18,3,20,'rgba(240,215,120,.35)');R(g,119,by+20,1,16,'rgba(255,245,190,.6)');if(tr<.8)R(g,119,by+38+Math.round(tr*tr*50),2,3,'#e8c860');      // Öl
  dietrich(g,50,by+8,60,33,4,w,o);feder(g,92,by+10,u)},
 // Meisterschloss: eine Maske aus Stahl und Gold. Die Zähne sind die Stifte, die Zunge ist der Riegel
 meister:function(g,w,o){var u=auf(w),t=o.t||0,i,a;R(g,0,0,SB,SH,'#15171d');for(i=0;i<7;i++){R(g,i*24-6,0,1,SH,'#272b35');R(g,0,i*20+4,SB,1,'#272b35')}for(i=0;i<40;i++)R(g,hs(i,1,71)*158|0,hs(i,2,71)*118|0,3,1,i&1?'#20242e':'#0d0e12');
  function rad(x,y,r,n,w0,f){for(var i=0;i<n;i++){var a=w0+i/n*2*PI;R(g,Math.round(x+Math.cos(a)*(r+2))-2,Math.round(y+Math.sin(a)*(r+2))-2,5,5,f[0]);R(g,Math.round(x+Math.cos(a)*(r+2))-1,Math.round(y+Math.sin(a)*(r+2))-1,3,3,f[2])}scheibe(g,x,y,r+1,f[0]);scheibe(g,x,y,r,f[2]);scheibe(g,x-1,y-1,r-3,f[3]);scheibe(g,x,y,Math.max(2,r-5),f[1]);for(i=0;i<4;i++){var q=w0+i*PI/2;strich(g,x,y,x+Math.cos(q)*(r-3),y+Math.sin(q)*(r-3),f[0],2)}}
  var dre=w*7;rad(16,22,13,10,dre,EI);rad(142,20,15,12,-dre*.8,EI);rad(12,96,11,9,-dre,BZ);rad(148,94,12,10,dre*1.1,BZ);
  for(var y=0;y<112;y++){var b=y<16?34+Math.round(Math.sqrt(256-(16-y)*(16-y))):y<66?50:Math.max(24,50-Math.round((y-66)*(y-66)/70)),q=y>78?Math.round(u*0):0;R(g,80-b-1,4+y+q,2*b+2,1,O);R(g,80-b,4+y,2*b,1,EI[2]);R(g,80-b,4+y,5,1,EI[4]);R(g,80-b+5,4+y,6,1,EI[3]);R(g,80+b-8,4+y,8,1,EI[1])}
  R(g,42,4,76,4,BZ[3]);R(g,42,8,76,2,BZ[1]);R(g,76,6,8,38,BZ[0]);R(g,77,6,6,37,BZ[3]);R(g,77,6,2,37,BZ[4]);for(i=0;i<12;i++)R(g,73-(i>>1),36+i,14+(i>>1)*2,1,i>9?BZ[1]:BZ[3]);R(g,70,46,4,2,O);R(g,86,46,4,2,O);      // Nase
  [[54,30],[106,30]].forEach(function(p,j){scheibe(g,p[0],p[1],13,O,11);scheibe(g,p[0],p[1],11,'#07080a',9);rad(p[0],p[1],5,7,dre*(j?-2:2)+Math.sin(t*.8)*.2,BZ);R(g,p[0]-1,p[1]-1,3,3,u>.3?'#9fe07a':'#d8452c');      // Augen: Zahnräder
   var br=Math.round(w<.8?w*4:-u*9);for(var i=0;i<26;i++)R(g,p[0]-13+i,p[1]-14+Math.round((j?i:25-i)*-.16)+br+4,1,4,i%2?BZ[3]:BZ[2])});
  [[36,62,0],[124,62,1]].forEach(function(p){scheibe(g,p[0],p[1],7,BZ[0]);scheibe(g,p[0],p[1],6,BZ[3]);scheibe(g,p[0],p[1]-1,2,'#0a0605');R(g,p[0]-1,p[1],2,4,'#0a0605');text(g,T('nah.meister')[p[2]],p[0]+(p[2]?-1:1),p[1]+9,BZ[4],'center')});      // zwei falsche Schlüssellöcher
  var ki=Math.round(u*16);R(g,46,60,68,40+ki-12,O);R(g,48,62,64,36+ki-12,'#0a0506');
  if(u>0){var zl=Math.round(u*26);R(g,64,78,32,zl+4,O);R(g,65,78,30,zl+3,'#8e2a1c');R(g,65,78,30,2,'#c4553c');R(g,79,80,2,zl,'#6d1f15');R(g,65,78+zl,30,3,'#6d1f15')}      // Zunge = Riegel
  for(i=0;i<5;i++){var e=stift(w,5,i),x=50+i*12.4|0,yh=61-Math.round(e*0),l=17-Math.round(e*9);R(g,x,yh,11,l+1,O);R(g,x+1,yh,9,l,'#d8cba2');R(g,x+1,yh,3,l,'#f6eed0');R(g,x+8,yh,2,l,'#a39468');if(i===3)R(g,x+1,yh,9,l,BZ[3]);if(e>=1)R(g,x+1,yh+l-1,9,1,'#9fe07a')}
  R(g,44,90+ki-6,72,18,O);R(g,45,91+ki-6,70,16,EI[2]);R(g,45,91+ki-6,70,2,EI[4]);R(g,45,103+ki-6,70,4,EI[1]);for(i=0;i<5;i++){R(g,51+i*12,85+ki-6,9,6,O);R(g,52+i*12,85+ki-6,7,6,'#cfc095')}R(g,74,95+ki-6,12,9,BZ[0]);R(g,75,96+ki-6,10,7,BZ[3]);      // Kiefer
  dietrich(g,48,50,62,36,5,w,o);feder(g,96,64,u)}};
function schloss(art,g,x,y,w,o){var f=NAH[art]||NAH.riegel;g.save();g.beginPath();g.rect(x,y,SB,SH);g.clip();g.translate(x,y);f(g,kl(+w||0,0,1),o||{});g.restore()}

// ══════════════════════ Lage ══════════════════════
var HALLE={nlocks:{x:32,y:190,w:560,h:140,hoch:150},nfloor:{x:32,y:492,w:464,h:156,hoch:126},nbeds:{x:552,y:548,w:440,h:176,hoch:126},nroof:{x:640,y:262,w:352,h:130,hoch:226}},IDS=Object.keys(HALLE);
var STEIG={x:52,w:56},BG={x:52,w:56};      // Treppe hinauf (Wand der Schlösser), Bogen zur Tante
function tx(i){return 180+i*53}      // Mitte der Tür i
var TW=36,TH=70,WY=190,SY=199;
var BAHN=[526,554,582,610],BX=134,BB=29,BN=10,SCHNUR=BX+BB*5,TANTE={x:462,fy:578};
function bx(i){return 608+i*68}
var BKOPF=556,BFUSS=618,BETTY=590;
var FA={x:692,w:180,dach:74,boden:262,seil:702,tuer:748,fen:816,sill:170},KREUZ=[908,304],HEU=[956,310],ROSE=[822,302],MOND=[664,96];
var BEREICHE={
 nlocks:{x:32,y:190,w:560,h:140,plaetze:[0,2,4,6].map(function(i){return[tx(i)-31,SY,0]})},
 nfloor:{x:32,y:492,w:464,h:156,plaetze:BAHN.map(function(y){return[BX-14,y,0]})},
 nbeds:{x:552,y:548,w:440,h:176,plaetze:[0,2,3,5].map(function(i){return[bx(i)-34,BETTY,0]})},
 nroof:{x:640,y:262,w:352,h:130,plaetze:[[FA.seil-10,272,0],[668,300,0],[FA.tuer-34,286,0],[FA.tuer+14,314,0]]}};
var GAENGE=[{p:[[80,200],[80,268],[320,264],[530,264],[610,300],[660,336],[960,346]],b:74},{p:[[80,268],[80,330],[80,500],[80,560]],b:56},{p:[[80,560],[110,634],[300,634],[470,628],[530,640],[600,668],[960,672]],b:62}];
var NETZ={knoten:[['oben',80,150],['a0',80,262],['a1',220,262],['a2',330,262],['a3',450,262],['a4',530,264],['a5',612,300],['r0',660,334],['r1',760,344],['r2',900,350],['c0',80,330],['c1',80,512],['f0',98,560],['f1',104,632],['f2',300,634],['f3',470,630],['g0',530,642],['b0',600,664],['b1',730,668],['b2',860,668],['b3',960,668]].map(function(k){return{id:k[0],x:k[1],y:k[2]}}),
 kanten:[['oben','a0'],['a0','a1'],['a1','a2'],['a2','a3'],['a3','a4'],['a4','a5'],['a5','r0'],['r0','r1'],['r1','r2'],['a0','c0'],['c0','c1'],['c1','f0'],['f0','f1'],['f1','f2'],['f2','f3'],['f3','g0'],['g0','b0'],['b0','b1'],['b1','b2'],['b2','b3']]};
var G=B.grundriss({w:KW,h:KH,seed:204,hallen:IDS.map(function(k){return HALLE[k]}),gaenge:GAENGE});

// ══════════════════════ Boden (einmal gebacken) ══════════════════════
function dielenArt(b,i){var q=hs(b,i,881);return i===5?0:q<.42?0:q<.76?1:2}      // still, knarrt, schreit; unter der Schnur immer still
function dieleMalen(g,x,y,b,i){var h=26,c=['#7a5a34','#6b4d2c','#84633a','#735331'][hs(b,i,882)*4|0],a=dielenArt(b,i),k;R(g,x,y,BB,h,'#1a0f07');R(g,x+1,y+1,BB-2,h-2,c);R(g,x+1,y+1,BB-2,1,'rgba(255,225,170,.22)');R(g,x+1,y+h-3,BB-2,2,'rgba(0,0,0,.25)');
 for(k=0;k<4;k++)R(g,x+3+(hs(b*9+i,k,883)*6|0),y+4+k*5+(hs(k,i,884)*2|0),12+(hs(b+k,i,885)*8|0),1,'rgba(30,16,8,.3)');R(g,x+2,y+3,2,2,EI[3]);R(g,x+BB-4,y+3,2,2,EI[3]);R(g,x+2,y+h-6,2,2,a===2?'#8a4c28':EI[3]);R(g,x+BB-4,y+h-6,2,2,EI[3]);
 if(a===2){strich(g,x+8,y+7,x+14,y+13,'#20120a');strich(g,x+14,y+13,x+11,y+20,'#20120a');strich(g,x+14,y+13,x+22,y+15,'#20120a')}else if(a===1)R(g,x+6,y+h-5,14,1,'#20120a');if(hs(b,i,886)>.8)scheibe(g,x+18,y+9,3,'rgba(40,22,10,.6)',2)}
var GRUND={
 nlocks:function(g,r,b){var i;Z.flaeche(g,140,196,584,262,891,['#4a2620','#552c24','#43211c'],Z.kasten(140,198,444,58),b);R(g,146,204,432,1,'rgba(210,160,68,.4)');R(g,146,250,432,1,'rgba(210,160,68,.4)');      // Läufer, abgewetzt vor jeder Tür
  for(i=0;i<8;i++){Z.fleck(g,tx(i)-30,204,9,i,'rgba(150,120,90,.28)');for(var k=0;k<5;k++){var x=tx(i)-40+(hs(i,k,892)*46|0),y=208+(hs(k,i,892)*34|0);R(g,x,y,5,1,EI[3]);R(g,x+5,y-1,1,2,EI[2])}}      // abgebrochene Dietriche
  [[214,238],[402,230],[520,242]].forEach(function(p){R(g,p[0],p[1],9,2,BZ[2]);R(g,p[0]-4,p[1]-2,5,6,BZ[2]);R(g,p[0]-3,p[1]-1,2,3,'#3a201a');R(g,p[0]+6,p[1]+2,2,2,BZ[2])});text(g,T('kreide.schluessel'),386,240,'rgba(216,208,190,.75)')},
 nfloor:function(g,r,b){R(g,BX-4,BAHN[0]-24,BB*BN+8,120,'#120a05');BAHN.forEach(function(y,l){for(var i=0;i<BN;i++)dieleMalen(g,BX+i*BB,y-20,l,i)});
  BAHN.forEach(function(y,l){for(var i=0;i<BN;i++)if(dielenArt(l,i)===2&&hs(l,i,893)>.35){var t=T('kreide.dielen');text(g,t[(l*3+i)%t.length],BX+i*BB+BB/2,y-3,'rgba(226,220,204,.72)','center')}});
  Z.umriss(g,BX+BB*7+12,BAHN[2]-8,'rgba(226,220,204,.8)');Z.flaeche(g,426,552,494,604,894,['#5a2f4a','#673655','#4d2840'],Z.oval(462,580,34,21),b)},
 nbeds:function(g,r,b){var i,k;for(var j=0;j<6;j++)for(var x=560,q=0;x<984;q++){var w=Math.min(40+(hs(j,q,895)*44|0),984-x),y=550+j*13;R(g,x,y,w,13,'#1c1109');R(g,x,y,w-1,12,['#54391f','#5f4326','#4a321b'][hs(j,q,896)*3|0]);R(g,x,y,w-1,1,'rgba(255,220,160,.08)');R(g,x+4,y+5+(q&1)*3,w-10,1,'rgba(0,0,0,.2)');x+=w}
  for(i=0;i<6;i++){var c=[['#6d2a22','#83392d'],['#2f4a5c','#3b5d73'],['#5c4a1e','#75602a']][i%3];Z.flaeche(g,bx(i)-26,622,bx(i)+26,640,897+i,c,Z.oval(bx(i),631,25,8),b)}
  [[bx(1)+16,634],[bx(4)-20,636]].forEach(function(p){[0,8].forEach(function(d){R(g,p[0]+d,p[1],5,9,O);R(g,p[0]+d+1,p[1]+1,3,7,'#a8604a');R(g,p[0]+d+1,p[1]+1,3,3,'#5a2a1e')})});for(k=0;k<26;k++)R(g,570+(hs(k,1,898)*400|0),628+(hs(k,2,898)*70|0),3,1,k%3?'#d9d3c4':STROH[k%4]);
  text(g,T('kreide.betten'),772,700,'rgba(216,208,190,.7)','center')},
 nroof:function(g,r,b){Z.flaeche(g,648,266,984,384,899,['#4e4a48','#585350','#454140'],Z.kasten(648,262,336,124),b);for(var i=0;i<90;i++){var x=654+(hs(i,1,900)*322|0),y=270+(hs(i,2,900)*106|0);R(g,x,y,9,5,'#2f2c2b');R(g,x+1,y,7,4,['#6a6561','#5e5a57','#75706b'][i%3]);R(g,x+1,y,7,1,'rgba(200,215,255,.16)')}
  Z.linie(g,KREUZ[0]-9,KREUZ[1]-6,KREUZ[0]+9,KREUZ[1]+6,'#8e2a1c',3,1);Z.linie(g,KREUZ[0]+9,KREUZ[1]-6,KREUZ[0]-9,KREUZ[1]+6,'#8e2a1c',3,2);Z.umriss(g,880,352,'rgba(226,220,204,.75)');Z.umriss(g,950,360,'rgba(226,220,204,.55)',true);Z.fleck(g,884,352,6,3,Z.BLUT);
  text(g,T('kreide.sprung')[0],KREUZ[0]-14,KREUZ[1]+10,'rgba(226,220,204,.8)','center');text(g,T('kreide.sprung')[1],760,358,'rgba(226,220,204,.6)','center')}};
var LICHT=[[134,206,46,0],[578,204,40,0],[330,214,120,1],[122,506,46,0],[300,560,150,1],[470,540,60,0],[566,566,34,0],[776,590,190,1],[976,568,44,0],[700,300,90,1],[850,320,110,1],[980,280,44,0]];
function boden(g,x,y,w,h){platten(g,x,y,w,h);var b=[x,y,x+w,y+h];IDS.forEach(function(k){var r=HALLE[k];if(r.x>=b[2]||r.x+r.w<=b[0]||r.y>=b[3]||r.y+r.h<=b[1])return;GRUND[k](g,r,b);for(var i=0;i<5;i++){var q=12+i*11;R(g,r.x,r.y,q,r.h,'rgba(6,6,14,.07)');R(g,r.x+r.w-q,r.y,q,r.h,'rgba(6,6,14,.07)');R(g,r.x,r.y+r.h-q*.6,r.w,q*.6,'rgba(6,6,14,.07)')}});
 if(y<366&&y+h>306)for(var i=0;i<6;i++){var e=1-i/6;R(g,BG.x+i,310+i*6,BG.w-2*i,6,'#0d0a0c');R(g,BG.x+i+1,310+i*6,BG.w-2*i-2,4,'rgb('+Math.round(22+62*e)+','+Math.round(20+56*e)+','+Math.round(22+52*e)+')')}
 LICHT.forEach(function(l){if(l[1]+l[2]<y||l[1]-l[2]>y+h||l[0]+l[2]<x||l[0]-l[2]>x+w)return;schein(g,l[0],l[1],l[2],l[3]?'rgba(110,150,235,.045)':'rgba(255,170,80,.06)',.55)})}
var platten=B.bodenMaler(G,{pfuetzen:[[500,312,7],[60,612,6],[640,712,8]],stufen:{x:STEIG.x,w:STEIG.w,y:WY,n:3},knochen:[[566,318],[470,642]]});

// ══════════════════════ Wände und Schilder ══════════════════════
function schildAn(K,id,x,y,mx){var t=T('ort.'+id),m=roh(4,4)[1],w,h,z;m.font='9px "AT3 Text",monospace';z=Z.umbruch(m,t.sign,mx-18);w=0;z.forEach(function(q){w=Math.max(w,m.measureText(q).width+18)});m.font='14px "AT3 Text",monospace';w=Math.ceil(Math.max(w,m.measureText(t.name).width+22));h=25+z.length*11;x=Math.round(x-w/2);
 K.bild({id:'na4-schild-'+id,x:x,y:y-12,w:w,h:h+16,ebene:'hinten',flach:true,male:function(g){[12,w-14].forEach(function(k,j){for(var i=0;i<12;i+=3)R(g,k+(i&1),i,2,2,j?'#55565c':'#6a6b71')});R(g,2,14+h,w-4,2,'rgba(0,0,0,.35)');Z.brett(g,0,12,w,h,IDS.indexOf(id)+13,[20]);
  g.textAlign='center';g.textBaseline='top';g.font='14px "AT3 Text",monospace';g.fillStyle='#3a1f0e';g.fillText(t.name,w/2+1,17);g.fillStyle='#fbe9bd';g.fillText(t.name,w/2,16);g.font='9px "AT3 Text",monospace';g.fillStyle='#1a0d05';z.forEach(function(q,i){g.fillText(q,w/2,33+i*11)})}})}
function waende(K){IDS.forEach(function(id,i){var r=HALLE[id],P=Object.create(K),tr=id==='nlocks'?STEIG:id==='nfloor'?BG:null;P.bild=function(b){if(id==='nfloor'&&/-nische$/.test(b.id))b.id=b.id.replace('-nische','-bogen');return K.bild(b)};
  B.gewoelbe(P,{id:'na4-wand-'+id,x:r.x,w:r.w,fy:r.y,hoch:r.hoch,seed:61+i*5,treppe:tr?{x:tr.x,w:tr.w,hoehe:Math.round(MASS*1.5),stufen:id==='nlocks'?9:6}:null,fackeln:{nlocks:[134,582],nfloor:[122],nbeds:[566],nroof:[982]}[id],schild:null,kreide:id==='nlocks'?[]:[],loecher:id==='nbeds'?[]:[r.x+r.w-9]});
  K.ort({id:'na4-'+id,name:T('ort.'+id).name,sub:T('ort.'+id).sub,sign:T('ort.'+id).sign,flach:true,platzhalter:false,rect:{x:r.x,y:r.y-r.hoch,w:r.w,h:r.h+r.hoch},tuer:{x:r.x+r.w/2,y:r.y+60},anker:{x:r.x+r.w/2,y:r.y-60}})});
 moebel(K);schildAn(K,'nlocks',360,40,330);schildAn(K,'nfloor',270,392,240);schildAn(K,'nbeds',772,446,300);schildAn(K,'nroof',932,132,112);
 K.ort({id:'na4-treppe',name:T('ort.treppe').name,sub:T('ort.treppe').sub,platzhalter:false,rect:{x:STEIG.x,y:WY-78,w:STEIG.w,h:88},tuer:{x:80,y:214},anker:{x:80,y:100}});
 [[BG,322,172],[STEIG,WY-70,74]].forEach(function(q){K.gehkarte.setze({x:q[0].x-22,y:q[1],w:42,h:q[2]},2);K.gehkarte.setze({x:q[0].x+q[0].w-20,y:q[1],w:42,h:q[2]},2)})}

// Was sonst noch herumsteht: Werktisch mit Schlössern, Fass voll abgebrochener Hoffnung, Karren mit Ersatzpuppen
function sperr(K,x,y,w,h){K.gehkarte.setze({x:x-L4.RAND,y:y-4,w:w+2*L4.RAND,h:h+8},2)}
function moebel(K){var x=424,y=318;
 K.bild({id:'na4-werktisch',x:x-4,y:y-46,w:124,h:50,fy:y,fuss:{x:x,y:y-12,w:114,h:12},male:function(g){var i,k;R(g,2,44,118,4,'rgba(0,0,0,.4)');[8,104].forEach(function(p){R(g,p,24,8,24,O);R(g,p+1,24,6,23,'#5c3e21');R(g,p+1,24,1,23,'#8a6338')});R(g,2,18,118,9,O);R(g,3,19,116,7,'#7a5630');R(g,3,19,116,2,'#b08a55');for(i=0;i<9;i++)R(g,8+i*12,22+(i&1),7,1,'rgba(30,16,8,.4)');
   R(g,12,33,92,3,O);R(g,12,33,92,1,'#8a6338');[[20,28,EI],[38,27,BZ],[74,28,EI],[88,26,BZ]].forEach(function(p){R(g,p[0],p[1],8,33-p[1],p[2][0]);R(g,p[0]+1,p[1]+1,6,32-p[1],p[2][2])});      // Fach darunter
   [[10,EI,0],[31,BZ,1],[52,EI,1],[73,BZ,0]].forEach(function(p,j){var X=p[0],f=p[1],u=p[2]?3:0;R(g,X+3,3-u,9,8,f[0]);R(g,X+4,4-u,7,7,f[3]);R(g,X+6,6-u,3,6,'#2a1a10');R(g,X,8,15,11,f[0]);R(g,X+1,9,13,9,f[2]);R(g,X+1,9,13,1,f[4]);R(g,X+6,12,3,2,'#050505');R(g,X+7,13,1,4,'#050505')});      // vier Übungsschlösser, zwei schon offen
   R(g,96,6,3,12,'#efe8d6');R(g,94,16,8,3,EI[2]);R(g,97,2,1,4,'#f6c24a');R(g,96,3,3,2,'#e0661c');R(g,106,11,9,7,O);R(g,107,12,7,5,'#a85f35');for(k=0;k<4;k++)R(g,107+k*2,5+(k&1)*2,1,7-(k&1)*2,EI[3])}});sperr(K,x,y-10,114,10);
 K.leben({id:'na4-tischkerze',rect:{x:x+82,y:y-52,w:26,h:22},fps:8,ebene:'sortiert',fy:y+.5,male:function(g,t){var f=(t*8|0)%4,a=x+93;schein(g,a,y-43,11,'rgba(255,180,80,.05)',.8);R(g,a,y-46-(f===1?2:f===2?1:0),2,5,'#e0661c');R(g,a,y-43,2,2,'#fbe7a0')}});
 K.bild({id:'na4-fass',x:548,y:282,w:34,h:42,fy:320,fuss:{x:551,y:310,w:28,h:10},male:function(g){var i,b;R(g,1,36,32,5,'rgba(0,0,0,.4)');for(i=0;i<11;i++)strich(g,8+i*2,14,5+(hs(i,1,996)*24|0),hs(i,2,996)*8|0,i%3?EI[3]:BZ[3],1);for(i=0;i<27;i++){b=12+Math.round(Math.sin(i/27*PI)*3);R(g,17-b-1,12+i,2*b+2,1,O);R(g,17-b,12+i,2*b,1,i%2?'#7a5630':'#71502c');R(g,17-b,12+i,3,1,'#a98048');R(g,17+b-4,12+i,4,1,'#4f361c')}R(g,3,16,28,3,EI[1]);R(g,3,33,28,3,EI[1]);R(g,3,16,28,1,EI[3]);R(g,3,33,28,1,EI[3]);Z.brett(g,3,20,28,12,3);text(g,T('fass'),17,21,'#1a0d05','center')}});sperr(K,551,310,28,10);
 K.bild({id:'na4-karren',x:866,y:664,w:104,h:54,fy:714,fuss:{x:876,y:700,w:84,h:12},male:function(g){var i,k;R(g,8,47,90,6,'rgba(0,0,0,.4)');
   [[16,20,0],[40,14,1],[62,20,2]].forEach(function(p){for(k=0;k<14;k++){R(g,p[0]-1,p[1]+k,27,1,O);R(g,p[0],p[1]+k,25,1,k%5===2?'#8d7443':k<3?'#cfb07a':'#b5925e')}for(k=0;k<6;k++)R(g,p[0]+22+(k&1),p[1]+2+k*2,7,1,STROH[k%4])});      // Ersatzpuppen, gestapelt wie Feuerholz
   [[8,17],[34,8]].forEach(function(p){scheibe(g,p[0]+6,p[1]+7,8,O);scheibe(g,p[0]+6,p[1]+7,7,'#c9a873');strich(g,p[0]+2,p[1]+4,p[0]+5,p[1]+7,'#1d120a');strich(g,p[0]+5,p[1]+4,p[0]+2,p[1]+7,'#1d120a');strich(g,p[0]+8,p[1]+4,p[0]+11,p[1]+7,'#1d120a');strich(g,p[0]+11,p[1]+4,p[0]+8,p[1]+7,'#1d120a');R(g,p[0]+4,p[1]+10,5,1,'#1d120a')});
   R(g,4,30,88,13,O);for(k=0;k<3;k++){R(g,5,31+k*4,86,4,HOLZ[k]);R(g,5,31+k*4,86,1,'rgba(255,225,170,.25)')}strich(g,91,33,103,26,O,4);strich(g,91,33,102,27,'#8a6338',2);[24,72].forEach(function(c){scheibe(g,c,43,9,O);scheibe(g,c,43,7,'#8a6338');scheibe(g,c,43,5,'#2a1a10');for(k=0;k<4;k++)strich(g,c-Math.cos(k*.8)*6,43-Math.sin(k*.8)*6,c+Math.cos(k*.8)*6,43+Math.sin(k*.8)*6,'#a98048',1);scheibe(g,c,43,2,EI[2])});Z.brett(g,30,32,36,11,5);text(g,T('karren'),48,33,'#1a0d05','center')}});sperr(K,872,700,96,10);
 K.ort({id:'na4-ort-tisch',name:T('ort.tisch').name,sub:T('ort.tisch').sub,platzhalter:false,rect:{x:x,y:y-44,w:114,h:46},tuer:{x:x+50,y:y+8},anker:{x:x+50,y:y-48}});K.ort({id:'na4-ort-fass',name:T('ort.fass').name,sub:T('ort.fass').sub,platzhalter:false,rect:{x:550,y:282,w:30,h:40},tuer:{x:540,y:300},anker:{x:565,y:280}});K.ort({id:'na4-ort-karren',name:T('ort.karren').name,sub:T('ort.karren').sub,platzhalter:false,rect:{x:868,y:668,w:96,h:48},tuer:{x:850,y:690},anker:{x:915,y:662}})}

// ══════════════════════ Lose Teile (Vorrat 56) ══════════════════════
var TM=56,te=[],tn=0,KAST=[];for(var ti=0;ti<TM;ti++)te.push({x:0,y:0,vx:0,vy:0,bo:0,le:0,a:'',s:0,h:0});
function wirf(h,a,x,y,bo,n,ri,st){st=st||1;for(var i=0;i<n&&(tn<TM||a==='feder');i++){var p=tn<TM?te[tn++]:te[i],q=zf(),z=zf(),leicht=a==='daune'||a==='blatt'||a==='staub';p.a=a;p.h=h;p.s=q*255|0;p.x=x+(q-.5)*10;p.y=y+(z-.5)*8;p.bo=bo+(zf()-.4)*12;p.vx=((ri||0)*(30+q*50)+(z-.5)*(leicht?50:90))*st;p.vy=-(leicht?14+z*46:50+z*95)*st;p.le=a==='staub'?.4+z*.4:a==='funke'?.25+z*.3:2.4+q*2}}
function liegt(p){return p.vy===0&&p.y>=p.bo}
function teileTakt(dt){for(var i=0;i<tn;i++){var p=te[i];p.le-=dt;if(p.le<=0){te[i]=te[--tn];te[tn]=p;i--;continue}if(p.a==='staub'){p.x+=p.vx*dt;p.y+=p.vy*dt;continue}if(liegt(p))continue;var l=p.a==='daune'||p.a==='blatt'||p.a==='stroh';p.vy+=(l?95:340)*dt;if(l){p.vx*=1-1.8*dt;if(p.vy>(p.a==='daune'?22:40))p.vy=p.a==='daune'?22:40;p.x+=Math.sin(uhr*4+p.s)*14*dt}p.x+=p.vx*dt;p.y+=p.vy*dt;
   if(p.y>=p.bo){p.y=p.bo;if(p.a==='feder'&&p.vy>50){p.vy*=-.55;p.vx*=.7}else{p.vx=p.vy=0}}}
 KAST.forEach(function(k){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(var i=0;i<tn;i++){var p=te[i];if(p.h===k.h&&(liegt(p)?1:0)===k.l){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y)}}var r=k.r;if(x1<x0){r.x=r.y=-99;r.w=r.h=0}else{r.x=x0-8;r.y=y0-8;r.w=x1-x0+16;r.h=y1-y0+16}})}
function teilMalen(g,p,t){var x=Math.round(p.x),y=Math.round(p.y),w=liegt(p)?0:(t*12+p.s|0)&3,k;
 if(p.a==='feder'){for(k=0;k<4;k++)if(w&1)R(g,x-3+k*2,y-1+(k&1)*2,2,1,k&1?EI[4]:EI[3]);else R(g,x-1+(k&1)*2,y-3+k*2,1,2,k&1?EI[4]:EI[3])}
 else if(p.a==='daune'){R(g,x-2,y,5,1,'#f4f1e6');R(g,x-1,y+(w&1?1:-1),3,1,'#d5d0c2')}
 else if(p.a==='stroh'){var c=STROH[p.s&3];if(w&1)R(g,x,y-2,1,4,c);else R(g,x-2,y,5,1,c)}
 else if(p.a==='blatt'){R(g,x-1,y,3,2,p.s%4===0?'#b8323c':'#4f7a3a');R(g,x,y,1,1,p.s%4===0?'#e0606a':'#7fae58')}
 else if(p.a==='funke')R(g,x,y,2,1,p.s&1?'#fff2b0':'#f0a83c');
 else if(p.a==='staub'){var r=p.le>.4?3:5;R(g,x-r,y-1,2*r,2,'rgba(190,175,150,'+(p.le>.3?.3:.14)+')');R(g,x-r+2,y-2,2*r-4,4,'rgba(190,175,150,.14)')}
 else R(g,x,y,w&1?1:3,w&1?3:1,p.s&1?'#c79a5c':'#8a6338')}
function teileAn(K){KAST=[];IDS.forEach(function(h){[0,1].forEach(function(l){var r={x:-99,y:-99,w:0,h:0};KAST.push({h:h,l:l,r:r});K.leben({id:'na4-teile-'+h+l,rect:r,fps:l?3:30,ebene:l?'sortiert':'oben',fy:HALLE[h].y+3,male:function(g,t){for(var i=0;i<tn;i++)if(te[i].h===h&&(liegt(te[i])?1:0)===l)teilMalen(g,te[i],t)}})})})}

// ══════════════════════ Sprechblase und Geräuschwörter ══════════════════════
var BLASE=null,redePause=0,LAUTE=[];
// SPR4a: neue Blase (L4U.ruf), der Zipfel hängt am Kopf, auch beim Schleichen, Klettern und Fallen. Notausschalter ?spr4a=0
function kopfVon(m){return m._kopf||(m._kopf=function(){if(M[m.id]!==m||m.f.aus)return null;var a=m.dreh?m.achse||0:0,h=MASS-8-a;return{x:m.f.x+Math.sin(m.dreh)*h,y:m.yy-m.hoch-a-Math.cos(m.dreh)*h-8}})}
function blaseAn(K){if(U.blaseNeu&&U.blaseNeu('spr4a'))BLASE={neu:true,h:null,bis:0,r:{x:-99,y:-99,w:0,h:0}};else{var c=U.leinwand(330,110);BLASE={c:c,bis:0,r:{x:-99,y:-99,w:0,h:0}};BLASE.l=K.leben({id:'na4-blase',rect:BLASE.r,fps:4,ebene:'oben',male:function(g){var r=BLASE.r;if(r.w)g.drawImage(c,0,0,r.w*2,r.h*2,r.x,r.y,r.w,r.h)}})}
 LAUTE=[0,1,2,3].map(function(i){var l={c:U.leinwand(96,26),t:9,r:{x:-99,y:-99,w:0,h:0},w:0};K.leben({id:'na4-laut-'+i,rect:l.r,fps:30,ebene:'oben',male:function(g){if(l.r.w){g.globalAlpha=l.t>.8?.5:1;g.drawImage(l.c,0,0,l.w*2,26,l.r.x,l.r.y,l.w,13);g.globalAlpha=1}}});return l})}
function sage(m,k,immer){if(!m.sicht||!sicht(m.halle)||redePause>0&&!immer)return;redePause=5+zf()*4;blase(m.f.x,m.yy-m.hoch-MASS-10,aus(k),2.7,kopfVon(m))}
function blase(x,y,t,s,wer){if(BLASE.neu){if(BLASE.h)BLASE.h.zu();BLASE.h=U.ruf(wer||{x:x,y:y+10},t,{ms:(s||2.6)*1000});BLASE.bis=uhr+(s||2.6);return}
 var S=2,g=BLASE.c.getContext('2d'),i;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,330,110);g.font=(9*S)+'px "AT3 Text",monospace';var z=Z.umbruch(g,t,140*S).slice(0,3),mx=0;z.forEach(function(q){mx=Math.max(mx,g.measureText(q).width)});
 var w=Math.ceil(mx/S)+12,h=z.length*11+8,q=w>>1;g.scale(S,S);R(g,1,0,w-2,h,'#3a2616');R(g,0,1,w,h-2,'#3a2616');R(g,2,1,w-4,h-2,'#f3e2b8');R(g,1,2,w-2,h-4,'#f3e2b8');R(g,q-3,h-1,6,2,'#3a2616');R(g,q-2,h+1,4,2,'#3a2616');R(g,q-1,h+3,2,1,'#3a2616');R(g,q-2,h-2,4,2,'#f3e2b8');R(g,q-1,h,2,2,'#f3e2b8');
 g.setTransform(1,0,0,1,0,0);g.font=(9*S)+'px "AT3 Text",monospace';g.textBaseline='top';g.textAlign='left';g.fillStyle='#2a1a10';for(i=0;i<z.length;i++)g.fillText(z[i],6*S,(4+i*11)*S);var r=BLASE.r;r.x=kl(Math.round(x-q),2,KW-w-2);r.y=Math.max(2,Math.round(y-h-5));r.w=w;r.h=h+5;BLASE.bis=uhr+(s||2.6);BLASE.l._fi=-1}
function laut(x,y,t,c){var l=LAUTE[0],i;for(i=1;i<4;i++)if(LAUTE[i].t>l.t)l=LAUTE[i];var g=l.c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,96,26);g.font='18px "AT3 Text",monospace';l.w=Math.min(48,Math.ceil(g.measureText(t).width/2)+3);g.textBaseline='top';g.textAlign='left';g.fillStyle='#160d07';[[0,2],[4,2],[2,0],[2,4]].forEach(function(p){g.fillText(t,p[0]+1,p[1]+2)});g.fillStyle=c||'#f3e2b8';g.fillText(t,3,4);l.t=0;l.x=Math.round(x-l.w/2);l.y=y}
function lauteTakt(dt){LAUTE.forEach(function(l){if(l.t<1.1){l.t+=dt;l.r.x=l.x+Math.round(Math.sin(l.t*14)*2*Math.max(0,1-l.t));l.r.y=Math.round(l.y-l.t*16);l.r.w=l.w;l.r.h=13}else if(l.r.w){l.r.x=l.r.y=-99;l.r.w=l.r.h=0}})}

// ══════════════════════ Figuren ══════════════════════
var M={},SL={},SICHT={};IDS.forEach(function(h){SL[h]=[null,null,null,null]});
var STREIF={nlocks:function(){return['kaemmen','feilschen']},nfloor:function(){return['deichsel','feilschen']},nbeds:function(){return['deichsel','kaemmen','feilschen']},nroof:function(p){return p<2?['klettern','deichsel','feilschen']:['klimmzug','feilschen']}};
function sicht(h){return !!SICHT[h]}
function mann(e){var f=U.figur({id:'na4-m-'+e.id,name:e.name,bild:e.bild,x:-999,fy:-999}),m=M[e.id]={id:e.id,e:e,f:f,x:-999,y:-999,yy:-999,hoch:0,links:0,dreh:0,dx:0,kante:null,u:null,col:8,S:{},dt:0,g:null,halle:null,platz:0,sicht:true,lauf:0,stern:0,hand:null,eile:.88+hs(e.id,3,901)*.26,spruch:hs(e.id,1,901),tun:'geht'};
 f.pid=e.id;f.male=function(g,t){if(f.aus)return;var b=f.b,x=f.x,y=m.yy-m.hoch;if(!b||!b.bild)return;var k=b.k||1,w=b.cw,h=b.ch;
  if(m.hoch>3&&!m.kante&&!m.schattenlos)R(g,x-8,m.yy-1,17,3,'rgba(0,0,0,.28)');
  g.save();if(m.kante){g.beginPath();g.rect(m.kante[0],m.kante[1],m.kante[2],m.kante[3]);g.clip()}g.translate(x,y);if(m.dreh){g.translate(0,-m.achse);g.rotate(m.dreh);g.translate(0,m.achse)}if(m.links)g.scale(-1,1);
  g.drawImage(b.bild,f.col*w,0,w,h,-b.ax*k,-b.ay*k,w*k,h*k);if(m.hand&&b.hand){var q=b.hand[f.col];if(q)m.hand(g,q[0],q[1])}g.restore();
  if(m.stern>0)for(var j=0;j<3;j++){var a=t*5+j*2.1,sx=x+m.dreh*-24,sy=y-(Math.abs(m.dreh)>.8?22:MASS+2);R(g,Math.round(sx+Math.cos(a)*11),Math.round(sy+Math.sin(a)*3),2,2,j?'#f0d878':'#fff6d0')}};
 f.tippen=function(){U.hinweis(m.e.name+' '+(m.e.extra&&m.spruch>.5?T('tipp.extra'):wahl('tipp.'+m.tun,m.spruch)))};return m}
function wahl(k,s){var a=T(k);return Array.isArray(a)?a[s*a.length|0]:a}
// Haltung u (Übungsstreifen) und Bild; fehlt der Streifen noch, steht oder geht der Grundstreifen
function halt(m,u,col){m.u=u;m.col=col}
function zeig(m){var f=m.f,b=m.u&&m.S[m.u]||null,L=LU();if(b)f.col=m.col;else{b=L&&L.bild?L.bild(m.id):m.e.bild;f.col=m.u?(m.u==='deichsel'?(m.col>>1)&7:8):m.col}
 f.b=b;f.aus=!!m.weg;f.x=Math.round(m.x+m.dx);m.yy=Math.round(m.y);f.fy=m.y+(m.vor||0);var k=b&&b.k||1,re=b&&b.bild?Math.ceil(Math.max(b.ax,b.cw-b.ax)*k):30,ho=b&&b.bild?Math.ceil(b.ay*k):60;
 if(m.dreh){f.bw=Math.max(re,ho)+8;f.bh=m.hoch+ho+18;f.unten=Math.round(-m.hoch)+Math.max(12,re+6)}else{f.bw=re+(m.hand?10:2)+(m.stern>0?4:0);f.bh=Math.max(0,m.hoch)+ho+8;f.unten=m.schattenlos||m.kante?Math.round(-m.hoch)+8:10}if(m.vor){f.bh+=Math.max(0,m.vor);f.unten-=m.vor}f.tw=14;f.th=Math.max(0,m.hoch)+54}
function streifen(m){var L=LU();if(!L||!L.uebung)return;STREIF[m.halle](m.platz).forEach(function(u,i){var b=L.uebung(m.id,u,0,i);m.S[u]=b&&b.bild&&b.n===12?b:null})}
function frei(m){var L=LU();if(L&&L.uebungFrei)[0,1,2].forEach(function(i){L.uebungFrei(m.id,i)});m.S={}}
function weg(m){for(var h in SL)for(var i=0;i<4;i++)if(SL[h][i]===m)SL[h][i]=null;frei(m);KK&&KK.entferne(m.f.id);delete M[m.id]}

// ── Bausteine der Abläufe ──
function* warte(m,s){while(s>0){s-=m.dt;yield}}
function* bilder(m,u,F,s){for(var i=0;i<F.length;i++){halt(m,u,F[i]);yield* warte(m,typeof s==='number'?s:s[i])}}
function* geh(m,x,y,v){v=v||44;for(;;){var dx=x-m.x,dy=y-m.y,d=Math.hypot(dx,dy),s=v*m.dt*m.eile;if(d<=s||d<.3){m.x=x;m.y=y;halt(m,null,8);return}m.x+=dx/d*s;m.y+=dy/d*s;m.lauf+=s;if(Math.abs(dx)>1)m.links=dx<0?1:0;halt(m,null,Math.floor(m.lauf/5)&7);yield}}
// Schleichen: gebückt, Arme nach hinten, ein Bild je 2,6 Punkte, damit die Füße nicht rutschen; je(m) wird bei jedem Bild gefragt, true = stehen bleiben
function* schleich(m,x,y,v,je){for(;;){var dx=x-m.x,dy=y-m.y,d=Math.hypot(dx,dy),q=(m.lauf/2.6)%6,s=(v||26)*m.dt*m.eile*(q>1.5&&q<4?1.5:.55);if(d<=s||d<.3){m.x=x;m.y=y;return false}m.x+=dx/d*s;m.y+=dy/d*s;m.lauf+=s;if(Math.abs(dx)>1)m.links=dx<0?1:0;halt(m,'deichsel',Math.floor(m.lauf/2.6)%12);if(je&&je(m))return true;yield}}
function* erschrecken(m,s){m.hoch=0;for(var t=0;t<s;t+=m.dt){halt(m,'feilschen',8);m.hoch=t<.22?Math.sin(t/.22*PI)*9:0;m.dx=t>.22?((uhr*24|0)&1?1:-1):0;yield}m.dx=0;m.hoch=0}
// umfallen, liegen, aufstehen
function* umfallen(m,ri,lieg){m.achse=6;for(var t=0;t<.32;t+=m.dt){m.dreh=ri*1.5*Math.pow(t/.32,2);m.x+=ri*34*m.dt;halt(m,'feilschen',8);yield}m.dreh=ri*1.5;m.stern=1;wirf(m.halle,'staub',m.x+ri*18,m.y-3,m.y,4,0,.8);yield* warte(m,lieg);m.stern=0;for(t=0;t<.45;t+=m.dt){m.dreh=ri*1.5*(1-t/.45);yield}m.dreh=0;halt(m,'feilschen',4)}

// ══════════════════════ The Door That Hates You ══════════════════════
var TUERART=['riegel','knoten','bronze','eisen','meister','riegel','eisen','kreide'],TUEREN=[];
function ziegel(g,x,y,w,h,s){R(g,x,y,w,h,'#20130e');for(var j=0;j*6<h;j++)for(var i=-1;i*11<w;i++){var bx=i*11+(j&1?5:0),x0=Math.max(0,bx),x1=Math.min(w,bx+10);if(x1>x0)R(g,x+x0,y+j*6,x1-x0,Math.min(5,h-j*6),['#7a3f2c','#8a4a34','#6b3626','#94553c'][hs(i,j,s)*4|0])}R(g,x,y,w,5,'rgba(0,0,0,.45)');R(g,x,y,4,h,'rgba(0,0,0,.35)')}
function blatt(i){var c=roh(TW,TH),g=c[1],a=TUERART[i],k,y;
 function holz(f){for(var k=0;k<4;k++){R(g,k*9,0,9,TH,O);R(g,k*9+(k?0:1),1,8,TH-1,f[k%f.length]);R(g,k*9+1,1,1,TH-1,'rgba(255,225,170,.18)');for(var q=0;q<5;q++)R(g,k*9+2+(hs(k,q,i+911)*5|0),4+(hs(q,k,i+912)*58|0),1,5+(q&3)*2,'rgba(24,12,5,.4)')}}
 function band(y,f){R(g,0,y,TW,6,f[0]);R(g,1,y+1,TW-2,4,f[1]);R(g,1,y+1,TW-2,1,f[3]);[5,17,29].forEach(function(x){R(g,x,y+2,2,2,f[4])})}
 if(i===0){holz(['#7a5a34','#6b4d2c','#84633a']);R(g,0,14,TW,5,O);R(g,1,15,TW-2,3,'#94703f');R(g,0,52,TW,5,O);R(g,1,53,TW-2,3,'#94703f')}
 else if(i===1){for(y=0;y<TH;y++){R(g,0,y,TW,1,(y>>2)%2?'#a08a62':'#97815a');[8,18,27].forEach(function(x,j){var s=Math.round(Math.sin(y/9+j)*1.5);R(g,x+s,y,2,1,'rgba(50,34,16,.35)');R(g,x+s+2,y,1,1,'rgba(255,240,205,.3)')})}for(k=0;k<9;k++)R(g,2+k*4,TH-2-(k&1)*2,3,2+(k&1)*2,'#6b5838');R(g,0,0,TW,3,'#8e2a1c');for(y=5;y<TH;y+=6)R(g,3,y,1,3,'#e6d7ac')}
 else if(i===2){R(g,0,0,TW,TH,'#2c0d0a');R(g,1,1,TW-2,TH-1,'#7a2419');[[5,6,26,24],[5,36,26,28]].forEach(function(q){R(g,q[0],q[1],q[2],q[3],'#4a1712');R(g,q[0]+1,q[1]+1,q[2]-2,q[3]-2,'#8c2f21');R(g,q[0]+1,q[1]+1,q[2]-2,1,'#b85a40');R(g,q[0]+4,q[1]+4,q[2]-8,1,BZ[3]);R(g,q[0]+4,q[1]+q[3]-5,q[2]-8,1,BZ[3])});R(g,1,1,1,TH-1,'#a84a34')}
 else if(i===3){holz(['#4d3a26','#57422c','#443321']);band(8,EI);band(31,EI);band(56,EI)}
 else if(i===4){R(g,0,0,TW,TH,EI[0]);R(g,1,1,TW-2,TH-1,EI[1]);for(k=0;k<6;k++)for(y=0;y<11;y++)R(g,3+k*6,4+y*6,2,2,(k+y)&1?EI[2]:EI[3]);R(g,5,18,26,34,EI[0]);R(g,6,19,24,32,EI[2]);R(g,6,19,24,2,EI[4]);R(g,9,25,6,4,'#d8452c');R(g,21,25,6,4,'#d8452c');R(g,16,27,4,9,BZ[3]);R(g,10,39,16,7,'#0a0506');for(k=0;k<4;k++)R(g,11+k*4,39,3,3,'#d8cba2')}
 else if(i===5){holz(['#6d6a4a','#7b7754','#615e42']);g.fillStyle='#120b06';[[14,10,3,5],[20,10,3,5],[13,12,11,4],[15,16,7,2],[17,18,3,2]].forEach(function(q){g.fillRect(q[0],q[1],q[2],q[3])});for(k=0;k<16;k++)R(g,2+k*2,50-k,3,3,O);for(k=0;k<16;k++)R(g,2+k*2,51-k,3,1,'#94703f')}
 else if(i===6){holz(['#6b4d2c','#5f4326']);for(k=0;k<5;k++){y=5+k*13;R(g,1,y,13,10,EI[0]);R(g,2,y+1,11,8,[EI[2],BZ[2],EI[1],BZ[3],EI[2]][k]);R(g,2,y+1,11,1,EI[4]);R(g,6,y+3,3,3,'#050505');R(g,7,y+5,1,3,'#050505')}}
 return c[0]}
function dahinter(g,i,x,y){var k;ziegel(g,x,y,TW,TH,i+921);var ka='rgba(235,228,210,.9)';
 if(i===1)text(g,T('dahinter')[1],x+19,y+28,ka,'center');
 else if(i===2)T('dahinter')[2].split(' ').forEach(function(q,j){text(g,q,x+19,y+16+j*11,ka,'center')});
 else if(i===3){R(g,x+12,y+20,16,16,O);R(g,x+13,y+21,14,14,'#0a0706')}
 else if(i===4){R(g,x+8,y+30,22,40,O);R(g,x+9,y+31,20,39,'#7a5a34');R(g,x+9,y+31,1,39,'#a98048');R(g,x+18,y+31,1,39,O);R(g,x+12,y+48,6,7,EI[3]);R(g,x+14,y+50,2,3,'#050505');text(g,T('dahinter')[4],x+19,y+15,ka,'center')}
 else if(i===5){R(g,x+3,y+46,31,24,O);R(g,x+4,y+47,29,23,'#7a5a34');R(g,x+4,y+47,29,2,'#a98048');scheibe(g,x+18,y+51,8,'#0a0706',3);R(g,x+27,y+36,3,10,'#efe8d6');R(g,x+28,y+33,1,3,'#f6c24a');text(g,T('dahinter')[5],x+19,y+12,ka,'center')}
 else if(i===6){R(g,x+10,y+26,17,15,EI[0]);R(g,x+11,y+27,15,13,BZ[3]);R(g,x+11,y+27,15,2,BZ[4]);scheibe(g,x+18,y+33,3,'#050505');R(g,x+17,y+34,3,5,'#050505');text(g,T('dahinter')[6],x+19,y+48,ka,'center')}}
function tuerenAn(K){TUEREN=[];
 K.bild({id:'na4-tuerrahmen',x:tx(0)-30,y:WY-TH-26,w:tx(7)-tx(0)+60,h:TH+26,ebene:'hinten',flach:true,male:function(g){for(var i=0;i<8;i++){var x=tx(i)-tx(0)+30-TW/2,y=26,k,n=T('tuer')[i];
   if(i<7){R(g,x-5,y-6,TW+10,TH+6,'#1a1512');for(k=0;k<6;k++){R(g,x-4,y+k*12,4,11,k%2?'#7a6a5a':'#6e604f');R(g,x+TW,y+k*12,4,11,k%2?'#6e604f':'#857463')}for(k=0;k<4;k++)R(g,x-4+k*11,y-5,10,5,k%2?'#857463':'#7a6a5a');dahinter(g,i,x,y)}
   else{for(k=0;k<3;k++){Z.linie(g,x+k%2,y+TH,x,y+2,KREIDE,2,k);Z.linie(g,x,y+k%2,x+TW,y+1,KREIDE,2,k+3);Z.linie(g,x+TW,y,x+TW-k%2,y+TH,KREIDE,2,k+6)}Z.linie(g,x+4,y+8,x+30,y+7,'rgba(207,201,186,.6)',1,4);Z.linie(g,x+5,y+36,x+31,y+35,'rgba(207,201,186,.6)',1,5);R(g,x+6,y+40,7,1,KREIDE);R(g,x+6,y+47,7,1,KREIDE);R(g,x+6,y+40,1,8,KREIDE);R(g,x+12,y+40,1,8,KREIDE);R(g,x+9,y+43,1,3,KREIDE);for(k=0;k<22;k++)R(g,x+4+(hs(k,1,931)*16|0),y+37+(hs(k,2,931)*14|0),2,1,'rgba(207,201,186,.35)')}      // Kreidetür, am Schloss schon ganz verschmiert
   g.font='9px "AT3 Text",monospace';var w=Math.ceil(g.measureText(n).width)+8;R(g,x+TW/2-w/2,y-23,w,14,O);R(g,x+TW/2-w/2+1,y-22,w-2,12,i%2?'#94703f':'#8a6338');R(g,x+TW/2-w/2+1,y-22,w-2,1,'#c0965c');text(g,n,x+TW/2,y-20,'#1a0d05','center')}}});
 for(var i=0;i<8;i++)(function(i){var X=tx(i)-TW/2,Y=WY-TH,A={i:i,art:TUERART[i],p:0,klemmt:0,auf:0,ziel:0,ruck:0,banner:0};TUEREN.push(A);if(i===7){A.takt=function(){};return}
  var st=neu(TW*5,TH),b=blatt(i),k;[1,.82,.58,.34,.14].forEach(function(q,j){var w=Math.round(TW*q),x=j*TW+TW-w;st[1].drawImage(b,0,0,TW,TH,x,0,w,TH);if(j){R(st[1],x,0,w,TH,'rgba(0,0,0,'+j*.12+')');R(st[1],x-2>=j*TW?x-2:x,0,2,TH,'#c0965c');R(st[1],x-2>=j*TW?x-2:x,0,2,TH,'rgba(0,0,0,.25)')}});
  A.l=K.leben({id:'na4-tuer-'+i,rect:{x:X-2,y:Y,w:TW+4,h:TH},fps:1,ebene:'sortiert',fy:WY+.5,male:function(g){var j=kl(Math.round(A.auf*4),0,4),s=A.auf<.05?A.ruck:0;g.drawImage(st[0],j*TW,0,TW,TH,X+s,Y,TW,TH);
   if(j<2&&i!==6){var lx=X+3+s,ly=Y+38,a=A.art;if(j)lx+=TW-Math.round(TW*.82);      // Schloss am Blatt: Riegel wandert mit dem Fortschritt
    if(a==='riegel'){R(g,lx-1,ly,13,5,O);R(g,lx-Math.round(A.p*5),ly+1,11,3,'#cda063');R(g,lx+2,ly-2,2,9,EI[2]);R(g,lx+8,ly-2,2,9,EI[2])}
    else if(a==='knoten'){var d=Math.round(A.p*4);R(g,lx,ly,12,3,'#c8a868');R(g,lx+3+(d>>1),ly-3+(d>>1),6-d,8-d,'#8a6f42');R(g,lx+3,ly+3,1,4+d,'#c8a868');R(g,lx+8,ly+3,1,5+d,'#c8a868');[0,5,10].forEach(function(q,z){var w=A.klemmt>0?(uhr*20+z|0)&1:0;R(g,lx+q+w,ly-9,3,3,BZ[3]);R(g,lx+q+1,ly-6,1,1,BZ[1])})}
    else{var f=a==='bronze'?BZ:a==='meister'?BZ:EI;R(g,lx,ly-2,11,12,f[0]);R(g,lx+1,ly-1,9,10,f[3]);R(g,lx+1,ly-1,9,1,f[4]);R(g,lx+4,ly+2,3,3,'#050505');R(g,lx+5,ly+4,1,3,'#050505');R(g,lx+1,ly+8-Math.round(A.p*8),1,Math.round(A.p*8),'#9fe07a')}}}});
  A.takt=function(dt){var v=A.ziel>A.auf?7:3.2,alt=A.auf;A.auf+=kl(A.ziel-A.auf,-v*dt,v*dt);if(alt>0&&A.auf===0&&A.ziel===0){A.p=0;A.ruck=2;wirf('nlocks','staub',tx(i),WY-4,WY+4,3,0,.7)}else if(A.ruck)A.ruck=0;if(A.klemmt>0)A.klemmt=Math.max(0,A.klemmt-dt*2.2);A.l.fps=A.auf!==A.ziel||A.ruck||A.klemmt>0?30:A.auf||A.p?8:1}})(i);
 // Spruchband über der ersten Tür, Boxhandschuh hinter der vierten
 var bn=neu(108,16),t=T('dahinter')[0];R(bn[1],0,0,108,16,O);R(bn[1],1,1,106,14,'#efe4c4');R(bn[1],1,13,106,2,'#cbbd94');text(bn[1],t,54,4,'#8e2a1c','center');for(var k=0;k<12;k++)R(bn[1],k*9+3,14,4,2,'#cbbd94');var BR={x:tx(0)-54,y:WY-TH-8,w:108,h:34};
 var A0=TUEREN[0];A0.bl=K.leben({id:'na4-band',rect:BR,fps:1,ebene:'sortiert',fy:WY+2,male:function(g){var q=A0.banner;if(q<=0)return;var h=Math.round(18*Math.min(1,q)),w=Math.round(Math.sin(uhr*3)*1.2);R(g,BR.x+8,BR.y,1,h,'#c8a868');R(g,BR.x+99,BR.y,1,h+w,'#c8a868');for(var j=0;j<12;j++)g.drawImage(bn[0],j*9,0,9,16,BR.x+j*9,BR.y+h-2+Math.round(w*j/11+Math.sin(j/11*PI)*2),9,16)}});
 var HR={x:tx(3)-62,y:WY-62,w:70,h:34},A3=TUEREN[3];A3.faust=0;A3.hl=K.leben({id:'na4-faust',rect:HR,fps:1,ebene:'sortiert',fy:SY+2,male:function(g){var q=A3.faust;if(q<=.02)return;var x1=tx(3)+2,y1=WY-42,l=Math.round(q*40),n=6,j;for(j=0;j<n;j++){var a=x1-l*j/n,b=x1-l*(j+1)/n,s=j&1?5:-5;strich(g,a,y1+s,b,y1-s,EI[0],3);strich(g,a,y1-s,b,y1+s,EI[0],3);strich(g,a,y1+s,b,y1-s,EI[4],1);strich(g,a,y1-s,b,y1+s,EI[3],1)}
   var x=x1-l;scheibe(g,x-7,y1,9,O);scheibe(g,x-7,y1,8,'#a93226');scheibe(g,x-9,y1-3,4,'#d8604c');R(g,x-1,y1-6,6,12,O);R(g,x,y1-5,4,10,'#e9e2cf');R(g,x-11,y1+3,7,1,'#6d1f15')}});
 for(i=0;i<8;i++)K.ort({id:'na4-tuer-'+i,name:T('ort.tuer')[i][0],sub:T('ort.tuer')[i][1],platzhalter:false,rect:{x:tx(i)-20,y:WY-TH-24,w:40,h:TH+24},tuer:{x:tx(i),y:SY+10},anker:{x:tx(i),y:WY-TH-26}})}
function pick(g,x,y){R(g,x+2,y-1,7,2,EI[0]);R(g,x+2,y-1,7,1,EI[4]);R(g,x+8,y-3,1,2,EI[4]);R(g,x-1,y-1,3,3,'#8a5a34')}
var FUMMEL=[[5,.1],[6,.09],[7,.1],[6,.07],[5,.08],[6,.12],[7,.07],[8,.13],[7,.08]];
function* knacker(m){var a=2*m.platz,k=0,i;m.k=k;for(;;){var A=TUEREN[a+k],x=tx(a+k)-31,n={riegel:3,knoten:4,bronze:3,eisen:4,meister:5,kreide:4}[A.art],versuch=0;m.tun='schloss';yield* geh(m,x,SY,36);m.links=0;halt(m,'feilschen',4);yield* warte(m,.3+zf()*.5);if(zf()<.3)sage(m,A.i===7?'schloss.kreide':'schloss.vor');
  while(A.p<.8-1e-6){m.hand=pick;var ziel=(Math.round(A.p/.8*n)+1)/n*.8,ab=A.p,dau=.9+zf()*.8,t=0,j=0,s=0;      // ein Stift
   while(t<dau){var F=FUMMEL[j%FUMMEL.length];halt(m,'kaemmen',F[0]);s+=m.dt;if(s>F[1]){s=0;j++;if(A.i<7&&j%4===0)A.ruck=1}t+=m.dt;A.p=ab+(ziel-ab)*Math.min(1,t/dau)*.96;yield}
   if(zf()<(A.art==='meister'?.26:.17)&&versuch++<3){A.klemmt=1;A.p=Math.max(0,ab-(ab>0?.8/n:0));A.p=Math.round(A.p/.8*n)/n*.8;m.hand=null;wirf('nlocks','splitter',m.x+22,SY-27,SY+4,3,-1,.6);wirf('nlocks','funke',m.x+22,SY-27,SY,4,0,.6);sage(m,'schloss.ab');yield* bilder(m,'feilschen',[2,3,2,3],[.14,.4,.14,.5]);yield* warte(m,.2)}
   else{A.p=ziel;wirf('nlocks','funke',m.x+21,SY-27,SY,2,0,.4);yield* bilder(m,'kaemmen',[8],.16)}}
  m.hand=null;
  if(A.i===7){A.p=0;yield* bilder(m,'feilschen',[0,1,0,1],.16);sage(m,'schloss.klemmt');halt(m,'kaemmen',3);for(i=0;i<5;i++){yield* bilder(m,'kaemmen',[3,4],[.1,.1]);wirf('nlocks','staub',m.x+24,SY-34,SY,1,0,.5)}yield* bilder(m,'feilschen',[6,7],[.3,1.1]);k=0;continue}
  A.p=1;A.ziel=1;wirf('nlocks','feder',m.x+22,SY-32,SY+16,1,A.i%2?1:-1,1.25);wirf('nlocks','funke',m.x+22,SY-30,SY,5,0,.8);      // Feder und Tür im selben Bild
  if(A.i===3){halt(m,'feilschen',8);yield* warte(m,.22);A.faust=.01;while(A.faust<1){A.faust=Math.min(1,A.faust+m.dt*11);yield}laut(m.x-4,SY-66,T('laut.bumm'),'#f0a83c');wirf('nlocks','splitter',m.x+2,SY-44,SY+6,4,-1,.7);A.zurueck=1;yield* umfallen(m,-1,1.5);sage(m,'schloss.faust')}
  else{yield* erschrecken(m,.75);if(A.i===0)A.zeigt=1;if(zf()<.75)sage(m,'schloss.auf');yield* bilder(m,'feilschen',[2,3,2],[.2,.5,.2]);yield* bilder(m,'feilschen',[6,7],[.25,1.2])}
  A.ziel=0;A.zeigt=0;yield* warte(m,.35);k=1-k;m.k=k}}
function tuerenTakt(dt){TUEREN.forEach(function(A){A.takt(dt)});var A=TUEREN[0],B0=TUEREN[3];A.banner=kl(A.banner+(A.zeigt?dt*6:-dt*4),0,1);A.bl.fps=A.banner>0?20:1;if(B0.zurueck){B0.faust=Math.max(0,B0.faust-dt*1.1);if(!B0.faust)B0.zurueck=0}B0.hl.fps=B0.faust>0?30:1}

// ══════════════════════ Aunt Floor ══════════════════════
var TA=null;      // Tante: Gehör 0–3, Schaukel, Nudelholz
function tanteAn(K){var x=TANTE.x,fy=TANTE.fy,c=neu(76*5,84),i;
 function malen(g,ox,nick){var X=ox+38,Y=78,k,y;R(g,X-26,Y-2,52,4,'rgba(0,0,0,.3)');var a=nick;g.save();g.translate(X,Y-2);g.rotate(a);g.translate(-X,-(Y-2));
  for(k=-24;k<=24;k++)R(g,X+k,Y-6+Math.round(k*k/110)*-1,2,3,k%5?'#6b4426':O);      // Kufen
  R(g,X+8,Y-52,4,48,O);R(g,X+9,Y-51,2,46,'#8a5f35');R(g,X+12,Y-56,3,30,'#6b4426');R(g,X+6,Y-58,10,4,O);R(g,X+7,Y-57,8,2,'#a07040');for(k=0;k<4;k++)R(g,X+9,Y-50+k*7,6,2,'#a07040');R(g,X-14,Y-26,28,4,O);R(g,X-13,Y-25,26,2,'#a07040');R(g,X-14,Y-24,3,18,O);R(g,X-13,Y-23,1,16,'#8a5f35');
  for(y=0;y<24;y++){var b=9+(y>>2);R(g,X-b-5,Y-28+y,2*b+4,1,O);R(g,X-b-4,Y-28+y,2*b+2,1,(y>>2)%2?'#6d3a5c':'#7c4569');R(g,X-b-4,Y-28+y,3,1,'#96587f')}for(k=0;k<9;k++)R(g,X-18+k*3,Y-5,1,3+(k&1)*2,STROH[k%4]);      // Rock
  for(y=0;y<18;y++){b=y<4?6+y:10;R(g,X-b,Y-45+y,2*b,1,O);R(g,X-b+1,Y-45+y,2*b-2,1,'#b5925e');R(g,X-b+1,Y-45+y,3,1,'#d0ad78')}R(g,X-9,Y-40,17,12,'#efe8d6');R(g,X-9,Y-40,17,1,'#cfc6ae');R(g,X-5,Y-36,4,4,'#c9a24a');      // Leib, Schürze mit Fleck
  for(k=0;k<5;k++)R(g,X-20+(k&1),Y-36+k,6,1,STROH[k%4]);R(g,X-15,Y-38,7,4,'#8b6b40');g.restore()}
 [-.10,-.05,0,.05,.10].forEach(function(a,i){malen(c[1],i*76,a)});
 var kp=neu(3*30,32);[0,1,2].forEach(function(i){var g=kp[1],X=i*30+15,y,b;for(y=0;y<19;y++){b=y<2?6+y:y<14?9:9-(y-13);R(g,X-b-1,9+y,2*b+2,1,O);R(g,X-b,9+y,2*b,1,'#b5925e');R(g,X-b,9+y,3,1,'#d0ad78');R(g,X+b-3,9+y,3,1,'#8b6b40')}      // Kopf mit Haube und Dutt
   R(g,X-4,0,9,6,O);R(g,X-3,1,7,5,'#c9c4bb');for(y=0;y<8;y++){b=7+(y>>1);R(g,X-b-1,5+y,2*b+2,1,O);R(g,X-b,5+y,2*b,1,y>5?'#cfc6ae':'#f4efe0')}for(b=0;b<7;b++)R(g,X-11+b*3+(b>3?1:0),12+(b&1),3,2,'#f4efe0');
   if(i===0){R(g,X-6,18,4,1,'#1d120a');R(g,X+2,18,4,1,'#1d120a');R(g,X-3,24,5,1,'#1d120a')}else{[-5,3].forEach(function(q){R(g,X+q-1,16,5,5,'#1d120a');R(g,X+q,16,3,4,'#fbf3d8');R(g,X+q+(i===2?1:0),17,i===2?1:2,2,i===2?'#c4281c':'#1d120a')});if(i===2){strich(g,X-8,13,X-2,16,'#1d120a',2);strich(g,X+7,13,X+2,16,'#1d120a',2);R(g,X-4,23,8,4,'#1d120a');R(g,X-3,23,1,2,'#fbf3d8');R(g,X+2,23,1,2,'#fbf3d8')}else R(g,X-1,24,3,2,'#1d120a')}
   R(g,X-1,19,3,4,'#a8604a');R(g,X-9,27,18,2,'#8e2a1c')});
 TA={g:0,t:0,ruhe:0,wippe:0,holz:null,z:0,gehoert:214,blick:0,opfer:null};
 TA.l=K.leben({id:'na4-tante',rect:{x:x-44,y:fy-92,w:88,h:98},fps:15,ebene:'sortiert',fy:fy,male:function(g){var a=TA.g>=2?0:Math.sin(uhr*(TA.g?1.2:2.1)),i=kl(Math.round(a*2)+2,0,4),n=(i-2)*.05,kx=x-1+Math.round(n*62),ky=fy-73-(TA.g===3?3:0),h=TA.g===0?0:TA.g===3?2:1;g.drawImage(c[0],i*76,0,76,84,x-38,fy-78,76,84);
   g.drawImage(kp[0],h*30,0,30,32,kx-15-(TA.g?2:0),ky+(TA.g===0?1+Math.round(Math.sin(uhr*2.1)):0),30,32);if(!TA.holz){var hx=x-20+Math.round(n*36),hy=fy-42-(TA.g===3?16:TA.g===2?6:0);nudel(g,hx,hy,TA.g===3?1.2:.5)}}});
 K.gehkarte.setze({x:x-34,y:fy-14,w:62,h:20},2);
 K.leben({id:'na4-holz',rect:TA.hr={x:-99,y:-99,w:0,h:0},fps:30,ebene:'oben',male:function(g){var q=TA.holz;if(q&&TA.hr.w){if(q.z==='heim')for(var i=0;i<14;i++){var u=i/14;R(g,Math.round(q.x+(x-18-q.x)*u),Math.round(q.y+(fy-40-q.y)*u+Math.sin(u*PI)*6),1,1,'#c8ad74')}nudel(g,q.x,q.y,q.a)}}});
 // Klappschild mit dem Gehör, Zähltafel
 var kc=neu(44,30),TB=neu(92,31);TA.schild=function(){var g=kc[1],t=T('gehoer')[TA.g];R(g,0,0,44,30,O);R(g,1,1,42,28,'#94703f');R(g,3,3,38,24,'#1b1c1a');R(g,3,14,38,1,'#000');text(g,t,22,4,['#8fb4e8','#e8dfc4','#f0c04a','#e8543c'][TA.g],'center',20);K.neuStelle('na4-gehoer')};K.bild({id:'na4-gehoer',x:442,y:430,w:44,h:30,ebene:'hinten',flach:true,img:kc[0]});TA.schild();
 TA.tafel=function(){var g=TB[1];R(g,0,0,92,31,O);R(g,1,1,90,29,'#7a5a34');R(g,3,3,86,25,'#1f211f');text(g,T('tafel.tante')[0],7,6,KREIDE);text(g,String(TA.gehoert),85,6,'#f3dfa8','right');text(g,T('tafel.tante')[1],7,17,KREIDE);text(g,'0',85,17,'#f3dfa8','right');K.neuStelle('na4-tafel-tante')};K.bild({id:'na4-tafel-tante',x:138,y:448,w:92,h:31,ebene:'hinten',flach:true,img:TB[0]});TA.tafel();
 K.bild({id:'na4-gestickt',x:356,y:444,w:74,h:36,ebene:'hinten',flach:true,male:function(g){R(g,0,0,74,36,O);R(g,1,1,72,34,'#a07040');R(g,4,4,66,28,'#efe8d6');for(var i=0;i<11;i++){R(g,5+i*6,5,3,2,i&1?'#8e2a1c':'#4f7a3a');R(g,5+i*6,29,3,2,i&1?'#4f7a3a':'#8e2a1c')}T('gestickt').forEach(function(q,i){text(g,q,37,9+i*10,'#6d1f15','center')})}});
 K.ort({id:'na4-ort-tante',name:T('ort.tante').name,sub:T('ort.tante').sub,platzhalter:false,rect:{x:x-28,y:fy-72,w:56,h:76},tuer:{x:x,y:fy+24},anker:{x:x,y:fy-76}});
 // Schnur mit Glöckchen, je Bahn ein Stück (sonst läge sie über oder unter dem Falschen)
 TA.schnur=BAHN.map(function(y,l){var s={a:0};s.l=K.leben({id:'na4-schnur-'+l,rect:{x:SCHNUR-7,y:y-22,w:14,h:32},fps:1,ebene:'sortiert',fy:y+6,male:function(g){var w=Math.round(Math.sin(uhr*30+l)*s.a*3),i;if(l===0){R(g,SCHNUR-2,y-22,4,14,O);R(g,SCHNUR-1,y-22,2,13,'#8a6338')}for(i=0;i<28;i++){var d=Math.round(Math.sin(i/28*PI)*w);R(g,SCHNUR+d,y-15+i,1,1,i&2?'#c8ad74':'#8d7443')}var q=SCHNUR+w;R(g,q-3,y-1,7,6,BZ[0]);R(g,q-2,y-2,5,6,BZ[3]);R(g,q-2,y-2,1,5,BZ[4]);R(g,q-w+0,y+4,2,2,BZ[1]);if(l===3){R(g,SCHNUR-2,y-4,4,14,O);R(g,SCHNUR-1,y-4,2,13,'#8a6338')}}});return s});
 // Diele unter dem Fuß: gibt nach
 TA.diele=BAHN.map(function(y,l){var d={i:-1,t:0,art:0,alt:-1},bl=neu(BB*BN,26);for(var i=0;i<BN;i++)dieleMalen(bl[1],i*BB,0,l,i);d.r={x:-99,y:-99,w:0,h:0};K.leben({id:'na4-diele-'+l,rect:d.r,fps:30,ebene:'sortiert',fy:y-19,male:function(g){if(d.i<0)return;var x=BX+d.i*BB,s=d.t<.08?1:d.art===2&&d.t<.5?3+((uhr*40|0)&1):2;R(g,x,y-20,BB,26,'#0a0502');g.drawImage(bl[0],d.i*BB,0,BB,25-s,x,y-20+s,BB,25-s);R(g,x+1,y-20+s,BB-2,1,'rgba(255,225,170,.35)')}});return d})}
function nudel(g,x,y,a){var c=Math.cos(a),s=Math.sin(a),p=function(d){return[x+c*d,y+s*d]},e=p(-13),f=p(13),h=p(-8),k=p(8);strich(g,e[0]-1,e[1]-1,f[0]-1,f[1]-1,O,4);strich(g,h[0]-2,h[1]-2,k[0]-2,k[1]-2,O,7);strich(g,e[0],e[1],f[0],f[1],'#8a5f35',2);strich(g,h[0]-1,h[1]-1,k[0]-1,k[1]-1,'#c79a5c',5);strich(g,h[0]-1,h[1]-1,k[0]-1,k[1]-1,'#e8c890',1)}
function hoeren(m,n){var alt=TA.g;TA.g=Math.min(3,TA.g+n);TA.ruhe=4.5;TA.gehoert+=1;TA.tafel();if(TA.g!==alt)TA.schild();if(TA.g===3&&!TA.holz&&m){TA.opfer=m;TA.holz={z:'flug',t:0,x:TANTE.x-20,y:TANTE.fy-58,a:1.2,x0:TANTE.x-20,y0:TANTE.fy-58,x1:m.x+4,y1:m.y-44};blase(TANTE.x,TANTE.fy-78,aus('tante.wirft'),2.2)}}
function tanteTakt(dt){if(TA.ruhe>0&&!TA.holz){TA.ruhe-=dt;if(TA.ruhe<=0&&TA.g>0){TA.g=TA.g===3?1:TA.g-1;TA.ruhe=TA.g?3.2:0;TA.schild()}}var q=TA.holz,r=TA.hr;TA.l.fps=TA.g===2?4:15;
 if(q){q.t+=dt;if(q.z==='flug'){var u=Math.min(1,q.t/.5);q.x=q.x0+(q.x1-q.x0)*u;q.y=q.y0+(q.y1-q.y0)*u-Math.sin(u*PI)*26;q.a-=dt*22;if(u>=1){q.z='faellt';q.t=0;var m=TA.opfer;if(m&&M[m.id]&&m.halle==='nfloor'){m.getroffen=1;laut(m.x,m.y-64,T('laut.bonk'),'#f0a83c');wirf('nfloor','splitter',m.x+2,m.y-46,m.y+4,4,-1,.8)}q.vy=-70;q.bo=(m?m.y:q.y1+44)+3}}
  else if(q.z==='faellt'){q.vy+=360*dt;q.x+=26*dt;q.y+=q.vy*dt;q.a+=dt*8;if(q.y>q.bo){q.y=q.bo;q.a=0;q.z='liegt';q.t=0;wirf('nfloor','staub',q.x,q.bo,q.bo,2,0,.6)}}
  else if(q.z==='liegt'){if(q.t>.9){q.z='heim';q.t=0;q.x0=q.x;q.y0=q.y}}else{u=Math.min(1,q.t/1.5);u=u*u;q.x=q.x0+(TANTE.x-20-q.x0)*u;q.y=q.y0+(TANTE.fy-42-q.y0)*u+Math.round(Math.sin(q.t*26))*(u<.8?1:0);q.a=Math.sin(q.t*13)*.3;if(u>=1){TA.holz=null;TA.g=1;TA.ruhe=2.6;TA.schild()}}
  if(TA.holz){r.x=q.z==='heim'?Math.min(q.x,TANTE.x-20)-18:q.x-18;r.y=Math.min(q.y,q.z==='heim'?TANTE.fy-44:q.y)-18;r.w=q.z==='heim'?Math.abs(q.x-TANTE.x+20)+36:36;r.h=q.z==='heim'?Math.abs(q.y-TANTE.fy+42)+44:36}else{r.x=r.y=-99;r.w=r.h=0}}
 TA.schnur.forEach(function(s){if(s.a>0){s.a=Math.max(0,s.a-dt*.9);s.l.fps=30}else s.l.fps=1});TA.diele.forEach(function(d,l){d.t+=dt;var r=d.r;if(d.i<0){r.x=r.y=-99;r.w=r.h=0}else{r.x=BX+d.i*BB;r.y=BAHN[l]-20;r.w=BB;r.h=26}})}
function* schleicher(m){var l=m.platz,y=BAHN[l],D0=TA.diele[l],hin=1,vorn=m.frisch;m.frisch=0;if(vorn){m.x=BX+[150,30,215,95][l]+zf()*20;hin=l&1;m.y=y}else yield* geh(m,BX-14,y,44);for(;;){m.links=hin?0:1;halt(m,'feilschen',hin?9:4);yield* warte(m,.5+zf()*.9);if(zf()<.35)sage(m,'diele.vor');var ueber=false,ziel=hin?BX+BB*BN-6:BX-14;m.tun='diele';
  for(;;){var halt0=yield* schleich(m,ziel,y,25,function(){var i=Math.floor((m.x-BX+(hin?4:-4))/BB);if(i<0||i>=BN)i=-1;if(i!==D0.i){D0.i=i;D0.t=0;D0.art=i<0?0:dielenArt(l,i);if(i>=0)return true}if(!ueber&&Math.abs(m.x-SCHNUR)<16&&(hin?m.x<SCHNUR:m.x>SCHNUR)){ueber=true;m.steig=1;return true}return !!m.getroffen});
   if(!halt0)break;
   if(m.getroffen){m.getroffen=0;yield* umfallen(m,-1,1.7);sage(m,'diele.holz');yield* bilder(m,'feilschen',[6,7],[.2,.7]);continue}
   if(m.steig){m.steig=0;var x0=m.x,x1=SCHNUR+(hin?15:-15),haengt=zf()<.22,t=0;while(t<.62){t+=m.dt;var u=Math.min(1,t/.62);m.x=x0+(x1-x0)*u;m.hoch=Math.sin(u*PI)*13;halt(m,'deichsel',u<.5?3:9);if(haengt&&u>.5){haengt=false;TA.schnur[l].a=1;laut(SCHNUR,y-26,T('laut.kling'),'#f3d383');hoeren(m,1);sage(m,'diele.schnur')}yield}m.hoch=0;D0.i=-1;continue}
   var a=D0.art;if(a===1&&zf()<.6){laut(m.x,y-MASS-8,aus('laut.knarrt'));wirf('nfloor','staub',m.x,y,y+2,1,0,.5);yield* warte(m,.35);if(zf()<.12)hoeren(m,1)}
   else if(a===2&&zf()<.6){laut(m.x,y-MASS-12,aus('laut.schreit'),'#e8543c');wirf('nfloor','staub',m.x,y,y+2,3,0,.7);if(zf()<.62)hoeren(m,1);yield* erschrecken(m,.9);if(m.getroffen)continue;if(zf()<.5)sage(m,'diele.schrei');halt(m,'feilschen',9);yield* warte(m,.35)}}
  D0.i=-1;if(hin){sage(m,'diele.da');yield* bilder(m,'feilschen',[8,1,8,1],[.2,.18,.2,.4])}hin=1-hin}}

// ══════════════════════ Sleeping Beauties ══════════════════════
var BETT=[],HK=26;
function bettenAn(K){K.gehkarte.setze({x:552,y:544,w:440,h:80},2);      // zwischen die Betten geht nur, wer dort übt (er liegt im Bild über beiden)
 BETT=[];var kr=roh(26,26);Z.kopf(kr[1]);var KO=neu(26*8,26);      // 0–5 schlafende Köpfe, 6 wach (gemeinsam), 7 tot
 for(var i=0;i<8;i++){var g=KO[1],x=i*26;g.drawImage(kr[0],x,0);R(g,x+7,11,12,4,'#b5925e');R(g,x+8,16,9,5,'#a17f4e');      // Gesicht neu: Augen zu
  if(i<6){R(g,x+7,13,4,1,'#1d120a');R(g,x+14,13,4,1,'#1d120a');R(g,x+8,14,1,1,'#1d120a');R(g,x+17,14,1,1,'#1d120a');R(g,x+10,18,i===1?6:4,i===1?3:1,'#1d120a')}else if(i===6){R(g,x+6,10,6,6,'#1d120a');R(g,x+7,11,4,4,'#fbf3d8');R(g,x+9,12,1,2,'#1d120a');R(g,x+13,10,6,6,'#1d120a');R(g,x+14,11,4,4,'#fbf3d8');R(g,x+15,12,1,2,'#1d120a');R(g,x+10,18,6,4,'#1d120a')}else{[7,14].forEach(function(q){strich(g,x+q,11,x+q+3,14,'#1d120a');strich(g,x+q+3,11,x+q,14,'#1d120a')});R(g,x+10,18,5,1,'#1d120a');R(g,x+13,19,3,4,'#a8433a')}
  if(i===0){R(g,x+3,0,20,8,O);R(g,x+4,1,18,6,'#3b5d73');R(g,x+4,6,18,2,'#e9e2cf');strich(g,x+20,3,x+24,9,'#3b5d73',3);R(g,x+22,10,4,4,'#e9e2cf')}else if(i===2||i===3){for(var k=0;k<5;k++){R(g,x+3+k*4,2+(k&1),4,5,O);R(g,x+4+k*4,3+(k&1),3,3,i===2?'#d9b36a':'#8e2a1c')}}else if(i===4){R(g,x+3,9,20,5,'#1d120a');R(g,x+4,10,18,3,'#6d3a5c')}else if(i===5){R(g,x+4,1,18,7,O);R(g,x+5,2,16,5,'#c9c4bb');[5,10,15].forEach(function(q){R(g,x+q,4,4,3,'#e0dcd2')});R(g,x+6,12,5,4,EI[3]);R(g,x+7,13,3,2,'#cfe0ea');R(g,x+14,12,5,4,EI[3]);R(g,x+15,13,3,2,'#cfe0ea');R(g,x+11,13,3,1,EI[3])}}
 for(i=0;i<6;i++)(function(i){var X=bx(i),A={i:i,z:'schlaeft',t:0,hoch:0,tief:0,atem:zf()*6,fahne:0,wer:null,glocke:0};BETT.push(A);var F=[['#6d2a22','#83392d','#9c4a3a'],['#4a6b4a','#5a7f58','#74996e'],['#3b5d73','#4a7088','#648aa0'],['#5a3a68','#6d4880','#875f9a'],['#8a6a2c','#a07d38','#b8954c'],['#5c5a55','#6e6b65','#86827a']][i];
  K.bild({id:'na4-bett-'+i,x:X-24,y:BKOPF-24,w:48,h:48,fy:BKOPF+12,fuss:{x:X-22,y:BKOPF-4,w:44,h:14},male:function(g){var k,reich=i===2||i===3;R(g,1,2,46,28,O);R(g,2,3,44,26,HOLZ[i%4]);R(g,2,3,44,2,'#b08a55');for(k=0;k<5;k++)R(g,8+k*8,7,1,20,'rgba(24,12,5,.45)');[0,43].forEach(function(x){R(g,x,0,5,34,O);R(g,x+1,1,3,32,'#94703f');R(g,x,-1,5,3,reich?BZ[3]:'#a98048')});R(g,3,22,42,26,O);R(g,4,23,40,25,'#d9d3c4');R(g,4,23,40,1,'#f4f1e6');for(k=0;k<6;k++)R(g,4+(k%2)*37,28+k*3,4,1,STROH[k%4]);
    R(g,8,19,32,15,'#8a8577');R(g,9,18,30,14,'#efece0');R(g,9,18,30,2,'#ffffff');R(g,10,29,28,2,'#c9c4b4');R(g,14,24,3,1,'#c9c4b4');if(i===4)R(g,30,26,5,3,'rgba(142,42,28,.5)')}});      // Kopfteil, Matratze, Kissen
  // Vorderer Teil: Decke hebt und senkt sich, Fußteil
  var dc=neu(48*3,56);[0,1,2].forEach(function(q){var g=dc[1],x=q*48,y,k,o=8-q*2;for(y=o;y<44;y++){var bu=y<20?Math.round(q*.8):0;R(g,x+3-bu,y,42+2*bu,1,O);R(g,x+4-bu,y,40+2*bu,1,F[(y+(hs(y>>2,q,i+941)*2|0))%7<2?0:1]);R(g,x+4-bu,y,3,1,F[2]);R(g,x+40+bu,y,3,1,F[0])}R(g,x+4,o,40,5,'#efece0');R(g,x+4,o+4,40,1,'#b8b3a4');
    for(y=o+9;y<42;y+=8)for(k=0;k<5;k++)if((k+(y>>3))&1){R(g,x+6+k*8,y,7,7,F[2]);if(hs(k,y,i+942)>.6){R(g,x+7+k*8,y+1,5,5,'#c9b48c');R(g,x+7+k*8,y+1,1,5,'#8a7446')}}      // Flickendecke
    [[15,36],[29,36]].concat(i===3?[[8,38],[37,38]]:[]).forEach(function(p){scheibe(g,x+p[0],p[1],5,F[2],4);scheibe(g,x+p[0],p[1]+1,4,F[1],3)});      // Füße; Bett vier hat zwei Paar zu viel
    R(g,x+1,41,46,14,O);R(g,x+2,42,44,12,HOLZ[(i+1)%4]);R(g,x+2,42,44,2,'#b08a55');R(g,x+2,51,44,2,'rgba(0,0,0,.3)');[1,42].forEach(function(p){R(g,x+p,37,5,18,O);R(g,x+p+1,38,3,16,'#94703f')});if(i===3){R(g,x+9,36,4,3,'#c9a873');R(g,x+36,36,4,3,'#c9a873')}});
  A.l=K.leben({id:'na4-decke-'+i,rect:{x:X-24,y:BKOPF+6,w:48,h:58},fps:6,ebene:'sortiert',fy:BFUSS,male:function(g){var q=A.z==='tot'?0:A.z==='wach'?0:kl(Math.round(1+Math.sin(uhr*(i===1?1.9:1.3)+A.atem)*1.2),0,2);g.drawImage(dc[0],q*48,0,48,56,X-24,BKOPF+7,48,56)}});
  // Puppe: Kopf auf dem Kissen; wach fährt sie an einer Feder hoch
  A.k=K.leben({id:'na4-puppe-'+i,rect:{x:X-22,y:BKOPF-56,w:44,h:78},fps:6,ebene:'sortiert',fy:BKOPF+13,male:function(g){var h=Math.round(A.hoch*30),y=BKOPF-10-h+A.tief,q=A.z==='wach'?6:A.z==='tot'?7:i,k,wa=A.z==='wach'&&A.t<.5?((uhr*30|0)&1?1:-1):0;
    if(h>1){for(k=0;k<h;k+=4){strich(g,X-(k&4?5:-5),BKOPF+14-k,X+(k&4?5:-5),BKOPF+10-k,EI[0],3);strich(g,X-(k&4?5:-5),BKOPF+13-k,X+(k&4?5:-5),BKOPF+9-k,k&4?EI[4]:EI[3],1)}}      // Feder unter dem Hemd
    var ry=y+22,kr2=i===4?'#f4efe0':'#c9a873';for(k=0;k<14+(h>1?0:0);k++){var b=k<3?7+k*2:12;R(g,X-b-1,ry+k,2*b+2,1,O);R(g,X-b,ry+k,2*b,1,kr2);if(i===4){R(g,X-1,ry+k,2,1,'#c4281c')}else if(k%4===1)R(g,X-b+2,ry+k,2*b-5,1,'#a17f4e')}
    if(i===4){R(g,X-9,ry,18,2,'#c4281c');R(g,X-10,ry+5,8,6,'#c4281c');text(g,T('bett.monogramm'),X-6,ry+4,'#f4efe0','center',7)}
    g.drawImage(KO[0],q*26,0,26,26,X-13+wa,y,26,26);if(q>5&&i===4){R(g,X-10+wa,y+5,20,3,'#6d3a5c')}if(q>5&&i===0){R(g,X-10+wa,y,20,7,'#3b5d73');R(g,X-10+wa,y+6,20,2,'#e9e2cf')}
    if(A.fahne>0){var fh=Math.round(A.fahne*17);R(g,X+17,BKOPF-22-fh,2,fh+6,'#8a6338');R(g,X-8,BKOPF-24-fh,27,11,O);R(g,X-7,BKOPF-23-fh,25,9,'#efe4c4');text(g,T('bett.tot'),X+6,BKOPF-22-fh,'#8e2a1c','center')}}});
  A.takt=function(dt){A.t+=dt;var z=A.z==='wach'?1:0;if(z)A.hoch=A.t<1.9?1+Math.cos(A.t*17)*Math.exp(-A.t*3.4)*-.55*(A.t>.06?1:2):Math.max(0,1-(A.t-1.9)/.5);else A.hoch=0;if(A.z==='wach'&&A.t>2.4){A.z='schlaeft';A.t=0}if(A.z==='tot'){A.tief=Math.min(3,A.t*30);A.fahne=kl(A.t>.35?(A.t-.35)*5:0,0,1);if(A.t>4.2){A.fahne=kl(1-(A.t-4.2)*3,0,1);if(A.t>4.7){A.z='schlaeft';A.t=0}}}else{A.tief=0;A.fahne=0}if(A.glocke>0)A.glocke=Math.max(0,A.glocke-dt*.7);A.k.fps=A.z==='schlaeft'?2:30;A.l.fps=A.z==='schlaeft'?5:10};
  K.gehkarte.setze({x:X-24,y:BKOPF-8,w:48,h:BFUSS-BKOPF+10},2);
  K.ort({id:'na4-bett-ort-'+i,name:T('ort.bett')[i][0],sub:T('ort.bett')[i][1],platzhalter:false,rect:{x:X-22,y:BKOPF-24,w:44,h:88},tuer:{x:X,y:BFUSS+20},anker:{x:X,y:BKOPF-30}})})(i);
 // Namensbretter mit Weckglocke
 K.bild({id:'na4-bettnamen',x:570,y:502,w:416,h:18,ebene:'hinten',flach:true,male:function(g){for(var i=0;i<6;i++){var t=T('bett.namen')[i],x=bx(i)-570;g.font='9px "AT3 Text",monospace';var w=Math.ceil(g.measureText(t).width)+10;R(g,x-w/2,2,w,14,O);R(g,x-w/2+1,3,w-2,12,i%2?'#8a6338':'#94703f');R(g,x-w/2+1,3,w-2,1,'#c0965c');text(g,t,x,5,'#1a0d05','center')}}});
 // Blasebalg am Bett des Schnarchers: Gewicht zieht, Balg atmet, Zs steigen
 var X1=bx(1),bg=neu(24*4,30);[0,1,2,3].forEach(function(q){var g=bg[1],x=q*24,h=6+q*4,k;R(g,x+1,26,22,3,O);R(g,x+2,27,20,1,'#8a6338');for(k=0;k<h;k++){var b=k%4<2?9:7;R(g,x+12-b-1,25-k,2*b+2,1,O);R(g,x+12-b,25-k,2*b,1,k%4<2?'#8a4a34':'#5c2f20')}R(g,x+1,25-h-3,22,4,O);R(g,x+2,25-h-2,20,2,'#a98048');R(g,x+10,25-h-5,4,3,EI[3])});
 var BA=K.leben({id:'na4-balg',rect:{x:X1+18,y:BKOPF-58,w:30,h:94},fps:10,ebene:'sortiert',fy:BKOPF+34,male:function(g){var s=Math.sin(uhr*1.9+BETT[1].atem),q=kl(Math.round(1.5+s*1.6),0,3),x=X1+22,y=BKOPF+5;R(g,x+11,BKOPF-40,1,y-BKOPF+40+22-q*4-6,'#c8ad74');R(g,x+2,BKOPF-42,20,4,O);R(g,x+3,BKOPF-41,18,2,'#8a6338');g.drawImage(bg[0],q*24,0,24,30,x,y,24,30);R(g,x-4,y+22,6,3,O);R(g,x-4,y+23,6,1,BZ[3])}});
 for(i=0;i<3;i++)(function(i){var c=neu(12,12);text(c[1],'Z',1,1,'#160d07','left',10+i);text(c[1],'Z',0,0,'#a9c4f0','left',10+i);var r={x:X1,y:BKOPF-30,w:12,h:12};K.leben({id:'na4-zz-'+i,rect:r,fps:12,ebene:'oben',male:function(g){if(BETT[1].z!=='schlaeft')return;g.globalAlpha=r.al;g.drawImage(c[0],r.x,r.y);g.globalAlpha=1}});ZZ.push(r);r.i=i})(i);
 // Zähltafel und gemaltes Fenster
 var tc=neu(92,31);ZB={n:[3,412]};ZB.neu=function(){var g=tc[1];R(g,0,0,92,31,O);R(g,1,1,90,29,'#7a5a34');R(g,3,3,86,25,'#1f211f');[0,1].forEach(function(j){text(g,T('tafel.betten')[j],7,6+j*11,KREIDE);text(g,String(ZB.n[j]),85,6+j*11,'#f3dfa8','right')});K.neuStelle('na4-tafel-betten')};K.bild({id:'na4-tafel-betten',x:884,y:456,w:92,h:31,ebene:'hinten',flach:true,img:tc[0]});ZB.neu();
 K.bild({id:'na4-fenster',x:584,y:444,w:50,h:52,ebene:'hinten',flach:true,male:function(g){schein(g,25,24,26,'rgba(120,160,245,.10)',1);R(g,4,2,42,44,O);R(g,5,3,40,42,'#8a6338');R(g,8,6,34,36,'#1a2748');for(var i=0;i<12;i++)R(g,9+(hs(i,1,951)*31|0),8+(hs(i,2,951)*20|0),1,1,'#dfe8ff');scheibe(g,31,15,6,'#e6e2c4');scheibe(g,29,14,5,'#1a2748');R(g,8,34,34,8,'#101a33');R(g,12,29,9,6,'#101a33');R(g,26,31,12,4,'#101a33');R(g,24,6,2,36,'#8a6338');R(g,8,23,34,2,'#8a6338');R(g,40,40,6,10,'#1a2748');R(g,42,46,2,5,'#1a2748');text(g,T('fenster'),25,46,'rgba(216,208,190,.8)','center',7)}})}      // gemalt, die Farbe läuft noch
var ZZ=[],ZB=null;
function bettenTakt(dt){BETT.forEach(function(A){A.takt(dt)});ZZ.forEach(function(r){var u=(uhr*.36+r.i/3)%1;r.x=bx(1)+8+Math.round(u*20+Math.sin(u*9)*4);r.y=BKOPF-22-Math.round(u*38);r.al=u<.12?u*8:1-u*.8})}
function dolch(g,x,y){R(g,x-1,y-2,4,5,O);R(g,x,y-1,2,3,'#8a5a34');R(g,x-3,y+3,8,2,O);R(g,x-2,y+3,6,1,'#c79a5c');R(g,x-1,y+5,4,10,O);R(g,x,y+5,2,9,'#d9b478');R(g,x,y+5,1,9,'#f0d8a4')}      // Holzdolch, Spitze nach unten
var STICH=[[0,.16],[11,.1],[0,.32],[1,.05],[3,.035],[5,.035],[6,.42],[7,.2],[8,.2]];
function* meuchler(m){var i,A,weit=0;for(;;){A=null;for(i=0;i<6;i++){var q=BETT[(i*5+(hs(nr++,m.id,961)*6|0))%6];if(!q.wer&&q.z==='schlaeft'){A=q;break}}if(!A){halt(m,'feilschen',9);yield* warte(m,.5);continue}A.wer=m;m.tun='bett';
  var gx=bx(A.i)-34;if(m.y<640&&Math.abs(m.x-gx)>4)yield* schleich(m,m.x,650+m.platz*9,30);if(Math.abs(m.x-gx)>4)yield* schleich(m,gx,650+m.platz*9,38);while(m.y>BETTY+.5){m.vor=m.y<BFUSS+8?BFUSS+9-m.y:0;m.links=0;halt(m,'deichsel',Math.floor(m.lauf/2.6)%12);m.lauf+=26*m.dt;m.y=Math.max(BETTY,m.y-26*m.dt*m.eile);yield}m.vor=BFUSS+9-m.y;m.links=0;
  halt(m,'kaemmen',7);yield* warte(m,.35+zf()*.6);if(zf()<.3)sage(m,'bett.vor');m.hand=dolch;var laut0=zf()<.36;      // zielen, ausholen, stehen bleiben, zustechen
  for(i=0;i<STICH.length;i++){halt(m,'kaemmen',STICH[i][0]);if(i===6){if(laut0){A.z='wach';A.t=0;A.glocke=1;ZB.n[1]++;ZB.neu();laut(bx(A.i),BKOPF-54,aus('laut.wach'),'#e8543c');wirf('nbeds','daune',bx(A.i),BKOPF-6,BKOPF+24,5,0,1);yield* warte(m,.07);break}A.z='tot';A.t=0;ZB.n[0]++;ZB.neu();wirf('nbeds','daune',bx(A.i)-4,BKOPF-4,BKOPF+26,7,0,1);wirf('nbeds','stroh',bx(A.i)-4,BKOPF-2,BKOPF+26,4,-1,.6)}yield* warte(m,STICH[i][1]*(i===2?.8+zf()*.8:1))}
  m.hand=null;if(laut0){yield* erschrecken(m,1);sage(m,'bett.laut',zf()<.5);yield* bilder(m,'feilschen',[6,7,6],[.2,.9,.2])}else{if(zf()<.5)sage(m,'bett.leise');yield* bilder(m,'feilschen',[0,1,0,1],[.2,.16,.16,.3])}
  while(m.y<BFUSS+12){m.vor=Math.max(0,BFUSS+9-m.y);halt(m,'deichsel',Math.floor(m.lauf/2.6)%12);m.lauf+=30*m.dt;m.y+=30*m.dt*m.eile;yield}m.vor=0;yield* schleich(m,gx,650+m.platz*9,34);A.wer=null;weit++;if(weit%3===0){m.links=zf()<.5?1:0;halt(m,'feilschen',4);yield* bilder(m,'feilschen',[4,5,4,5],.2)}}}

// ══════════════════════ The Way Down ══════════════════════
var FS=null;
function fassadeAn(K){var x=FA.x,w=FA.w,y0=40,h=FA.boden-y0;
 K.bild({id:'na4-fassade',x:x-10,y:y0,w:w+24,h:h,ebene:'hinten',flach:true,male:function(g){var i,j,k,X=10,DY=FA.dach-y0,Y,q;R(g,X+w,DY+20,8,h-DY-20,'rgba(0,0,0,.35)');
   for(Y=DY+14;Y<h;Y+=2)for(i=0;i<w;i+=4)R(g,X+i,Y,4,2,['#7e8298','#878ba2','#757990','#8f93aa'][(hs(i>>4,Y>>3,971)*2+hs(i,Y,972)*2.2|0)%4]);      // Putz im Mondlicht
   for(i=0;i<11;i++){var fx=X+6+(hs(i,1,973)*(w-40)|0),fy=DY+30+(hs(i,2,973)*(h-DY-60)|0);if(fx>X+w-104&&fy>DY+92)continue;for(j=0;j<3;j++)for(k=0;k<3-(j&1);k++){R(g,fx+k*9+(j&1)*4,fy+j*5,8,4,'#6b3a30');R(g,fx+k*9+(j&1)*4,fy+j*5,8,1,'#8a5044')}}
   R(g,X,DY+92,w,9,'#2a1c14');R(g,X,DY+93,w,6,'#5c4330');R(g,X,DY+93,w,1,'#8a6a4c');[0,w-8].forEach(function(p){R(g,X+p,DY+14,8,h-DY-14,'#2a1c14');R(g,X+p+1,DY+14,6,h-DY-14,'#5c4330');R(g,X+p+1,DY+14,1,h-DY-14,'#8a6a4c')});[[8,46,40,92],[w-9,48,w-40,92]].forEach(function(p){strich(g,X+p[0],DY+p[1],X+p[2],DY+p[3],'#2a1c14',6);strich(g,X+p[0]+1,DY+p[1],X+p[2]+1,DY+p[3],'#5c4330',4)});
   for(j=3;j>=0;j--)for(i=-1;i<w/9+1;i++){q=hs(i,j,974);var tx0=X-6+i*9+(j&1)*4,ty=DY-8+j*7;if(tx0<X-9||tx0>X+w+3)continue;if(j===3&&q<.12)continue;R(g,tx0,ty,9,9+(j===3?(q*4|0):0),'#1d1520');R(g,tx0+1,ty,7,8+(j===3?(q*4|0):0),['#5a4250','#65495a','#4f3a47','#70525f'][q*4|0]);R(g,tx0+1,ty,7,1,'rgba(190,205,255,.30)')}      // Dach, Traufe ausgefranst
   R(g,X-4,DY+20,w+8,3,'rgba(0,0,0,.4)');R(g,X+30,DY-26,16,22,'#2a1c14');R(g,X+31,DY-25,14,20,'#6b3a30');for(j=0;j<4;j++)R(g,X+31,DY-21+j*5,14,1,'#3a201a');R(g,X+28,DY-29,20,4,'#4a4550');
   // Tür (offen, dahinter dunkel mit Licht)
   var tx1=FA.tuer-x+X-15;R(g,tx1-4,h-66,38,66,'#2a1c14');R(g,tx1,h-62,30,62,'#0d0a10');for(i=0;i<4;i++)R(g,tx1+4+i*3,h-60+i*4,22-i*6,60-i*4,'rgba(255,170,80,.07)');R(g,tx1-4,h-66,38,3,'#8a6a4c');R(g,tx1-6,h-4,42,4,'#8f93aa');T('fassade.tuer').forEach(function(s,i){R(g,tx1+36,h-46+i*11,32,11,O);R(g,tx1+37,h-45+i*11,30,10,'#94703f');text(g,s,tx1+52,h-44+i*11,'#1a0d05','center')});
   // linkes Fenster: Kerzenlicht, Blumentopf; rechtes Fenster (Ausstieg)
   [[748,1],[FA.fen,0]].forEach(function(p){var fx=p[0]-x+X-15,fy=FA.sill-y0-36;R(g,fx-3,fy-3,36,40,'#2a1c14');R(g,fx,fy,30,36,p[1]?'#c98a3a':'#17131c');if(p[1]){R(g,fx+4,fy+4,22,28,'#e8b254');R(g,fx+14,fy,2,36,'#4a331c');R(g,fx,fy+16,30,2,'#4a331c');R(g,fx+4,fy+27,8,9,O);R(g,fx+5,fy+28,6,8,'#a85f35');R(g,fx+7,fy+21,2,7,'#4f7a3a');R(g,fx+5,fy+19,5,3,'#b8323c')}else for(var i=0;i<3;i++)R(g,fx+4+i*3,fy+6+i*3,22-i*6,30-i*3,'rgba(255,170,80,.10)');R(g,fx-6,fy+36,42,5,'#2a1c14');R(g,fx-5,fy+36,40,3,'#8a6a4c')});
   schein(g,X+56,DY+76,26,'rgba(255,180,90,.05)',1);T('fassade.wand').forEach(function(s,i){text(g,s,X+w-50,DY+122+i*10,'rgba(40,20,26,.75)','center')})}});
 FS={laden:0,ziel:0,seil:0,heu:0,rose:0,n:[88,3],last:0};
 // Fensterläden, Wäscheleine
 K.leben({id:'na4-laden',rect:{x:FA.fen-34,y:FA.sill-40,w:68,h:42},fps:12,ebene:'sortiert',fy:FA.boden+.5,male:function(g){var y=FA.sill-36,b=Math.round(15*(1-FS.laden)),a=Math.round(FS.laden*15);[0,1].forEach(function(s){var w=b>1?b:0,x=s?FA.fen+15-w:FA.fen-15;if(w){R(g,x,y,w,36,O);R(g,x+1,y+1,w-1,34,'#3f5a4a');for(var i=0;i<6;i++)R(g,x+1,y+3+i*5,w-1,1,'#25362c')}if(a>2){x=s?FA.fen+15:FA.fen-15-a;R(g,x,y,a,36,O);R(g,x+1,y+1,a-2,34,'#4a6a57');for(i=0;i<6;i++)R(g,x+1,y+3+i*5,a-2,1,'#2c4034')}})}});
 K.leben({id:'na4-kletterseil',rect:{x:FA.seil-6,y:FA.dach-10,w:14,h:FA.boden-FA.dach+14},fps:12,ebene:'sortiert',fy:FA.boden+1,male:function(g){var n=FA.boden-FA.dach+6;for(var i=0;i<n;i+=2){var d=Math.round(Math.sin(i/26+uhr*2.4)*FS.seil*i/n*2.4);R(g,FA.seil+d-1,FA.dach-6+i,4,2,'#2a1a0c');R(g,FA.seil+d,FA.dach-6+i,2,2,(i>>1)%3?'#c8ad74':'#8d7443');if(i%28===26)R(g,FA.seil+d-2,FA.dach-6+i,6,4,'#a98c57')}}});
 // Mond aus Blech an einem Seil, dahinter eine Kerze
 var mo=neu(44,44),g=mo[1];schein(g,22,22,21,'rgba(200,215,255,.09)',1);scheibe(g,22,22,15,O);scheibe(g,22,22,14,'#c9cbbe');scheibe(g,20,20,11,'#e9e7d2');[[16,16,3],[26,24,4],[18,28,2]].forEach(function(p){scheibe(g,p[0],p[1],p[2],'#b9baa8')});R(g,30,14,3,3,EI[2]);R(g,12,26,2,2,EI[2]);text(g,T('mond'),22,30,'#6b6c60','center',7);
 K.leben({id:'na4-mond',rect:{x:MOND[0]-28,y:20,w:56,h:MOND[1]+6},fps:12,ebene:'sortiert',fy:FA.boden+.2,male:function(g){var s=Math.round(Math.sin(uhr*.9)*4);strich(g,MOND[0],20,MOND[0]+s,MOND[1]-16,'#8d7443');g.drawImage(mo[0],MOND[0]+s-22,MOND[1]-22);R(g,MOND[0]+s+11,MOND[1]+8+((uhr*7|0)&1),2,3,'#f6c24a')}});
 // Heuhaufen (ein Schritt zu weit rechts), Rosenbusch
 var hc=neu(62*2,50);[0,1].forEach(function(q){var g=hc[1],i;R(g,q*62+4,44,54,5,'rgba(0,0,0,.35)');for(i=0;i<46;i++){var u=i/22.5-1,hh=Math.pow(Math.max(0,1-u*u),.62)*(q?33:39);R(g,q*62+31+Math.round(u*27),46-Math.round(hh),2,Math.round(hh),'#8f6c2c')}for(i=0;i<620;i++){var u=hs(i,1,981)*2-1,v=hs(i,2,981),hh=Math.pow(1-u*u,.62)*(q?33:39);R(g,q*62+31+Math.round(u*28)-3,46-Math.round(v*hh),4+(i&3),1,v*hh>hh-6?STROH[i&1]:u>.35?STROH[2+(i&1)]:STROH[(i*7)%3])}R(g,q*62+40,8+(q?6:0),2,38,'#6b4426');R(g,q*62+36,6+(q?6:0),10,3,EI[2]);[36,40,44].forEach(function(p){R(g,q*62+p,(q?6:0),2,7,EI[3])})});
 FS.hl=K.leben({id:'na4-heu',rect:{x:HEU[0]-32,y:HEU[1]-50,w:64,h:54},fps:2,ebene:'sortiert',fy:HEU[1],male:function(g){g.drawImage(hc[0],FS.heu>0?62:0,0,62,50,HEU[0]-31,HEU[1]-47+(FS.heu>.8?2:0),62,50)}});K.gehkarte.setze({x:HEU[0]-34,y:HEU[1]-14,w:66,h:18},2);
 K.bild({id:'na4-heuschild',x:HEU[0]-22,y:HEU[1]-6,w:50,h:26,fy:HEU[1]+14,fuss:{x:HEU[0]-3,y:HEU[1]+8,w:6,h:6},flach:true,male:function(g){R(g,20,10,4,14,O);R(g,21,10,2,13,'#8a6338');Z.brett(g,0,0,48,13,3)
   ;text(g,T('heu'),24,2,'#1a0d05','center')}});
 var rc=neu(56*2,32);[0,1].forEach(function(q){var g=rc[1],i,x=q*56;R(g,x+3,27,50,4,'rgba(0,0,0,.35)');for(i=0;i<150;i++){var u=hs(i,1,983)*2-1,v=hs(i,2,983),hh=Math.sqrt(1-u*u)*(q?19:24);R(g,x+28+Math.round(u*24)-2,28-Math.round(v*hh),4,3,['#2f4d2a','#3d6335','#4f7a3a','#25401f'][i%4])}for(i=0;i<11;i++){u=hs(i,3,983)*2-1;v=.35+hs(i,4,983)*.6;hh=Math.sqrt(1-u*u)*(q?18:23);var rx=x+28+Math.round(u*22),ry=27-Math.round(v*hh);R(g,rx-2,ry-2,5,5,'#5c141c');R(g,rx-1,ry-2,3,4,'#c23a48');R(g,rx-1,ry-2,1,1,'#ee8a92')}for(i=0;i<14;i++)R(g,x+6+i*3,20+(hs(i,5,983)*7|0),1,2,'#d9d3a4')});
 FS.rl=K.leben({id:'na4-rosen',rect:{x:ROSE[0]-29,y:ROSE[1]-32,w:58,h:36},fps:2,ebene:'sortiert',fy:ROSE[1],male:function(g){var s=FS.rose>0?((uhr*26|0)&1?1:-1):0;g.drawImage(rc[0],FS.rose>.6?56:0,0,56,32,ROSE[0]-28+s,ROSE[1]-28,56,32)}});K.gehkarte.setze({x:ROSE[0]-26,y:ROSE[1]-10,w:52,h:14},2);
 K.bild({id:'na4-rosenschild',x:ROSE[0]-46,y:ROSE[1]+5,w:92,h:24,fy:ROSE[1]+23,fuss:{x:ROSE[0]-2,y:ROSE[1]+19,w:4,h:4},flach:true,male:function(g){R(g,44,10,4,13,O);R(g,45,10,2,12,'#8a6338');Z.brett(g,3,0,86,13,5);text(g,T('rosen'),46,2,'#1a0d05','center')}});
 var tc=neu(92,31);FS.tafel=function(){var g=tc[1];R(g,0,0,92,31,O);R(g,1,1,90,29,'#7a5a34');R(g,3,3,86,25,'#1f211f');[0,1].forEach(function(j){text(g,T('tafel.dach')[j],7,6+j*11,KREIDE);text(g,String(FS.n[j]),85,6+j*11,'#f3dfa8','right')});K.neuStelle('na4-tafel-dach')};K.bild({id:'na4-tafel-dach',x:886,y:206,w:92,h:31,ebene:'hinten',flach:true,img:tc[0]});FS.tafel();
 [['heu',HEU,46],['rosen',ROSE,30]].forEach(function(p){K.ort({id:'na4-ort-'+p[0],name:T('ort.'+p[0]).name,sub:T('ort.'+p[0]).sub,platzhalter:false,rect:{x:p[1][0]-28,y:p[1][1]-p[2],w:56,h:p[2]+4},tuer:{x:p[1][0],y:p[1][1]+22},anker:{x:p[1][0],y:p[1][1]-p[2]-4}})});
 K.ort({id:'na4-ort-mond',name:T('ort.mond').name,sub:T('ort.mond').sub,platzhalter:false,rect:{x:MOND[0]-18,y:MOND[1]-18,w:36,h:36},tuer:{x:MOND[0],y:300},anker:{x:MOND[0],y:MOND[1]-20}})}
function dachTakt(dt){FS.laden+=kl(FS.ziel-FS.laden,-3*dt,8*dt);FS.seil=Math.max(0,FS.seil-dt*.7);if(FS.heu>0)FS.heu=Math.max(0,FS.heu-dt*.4);if(FS.rose>0)FS.rose=Math.max(0,FS.rose-dt*.5);FS.hl.fps=FS.heu>0?15:1;FS.rl.fps=FS.rose>0?30:1}
// fallen: aus (x0, Höhe) nach (x1, y1); Schwerkraft, Drehung
function* fall(m,x1,y1,hoch0,vx0,dreh,u,col,bis){bis=bis||0;var x0=m.x,y0=m.y,h=hoch0,v=vx0,t=0,g=430,T0=(v+Math.sqrt(v*v+2*g*(hoch0-bis)))/g;m.achse=24;m.schattenlos=0;while(t<T0){t+=m.dt;var q=Math.min(1,t/T0);h=hoch0+v*t-g*t*t/2;m.x=x0+(x1-x0)*q;m.y=y0+(y1-y0)*q;m.hoch=Math.max(0,h-(y1-m.y));m.dreh=dreh*q*q;halt(m,u,typeof col==='function'?col(t):col);yield}m.hoch=bis;m.x=x1;m.y=y1}
var ROH=FA.boden+4-FA.dach;      // Höhe des Dachs über dem Fußpunkt am Seil
function* springer(m){for(;;){m.tun='dach';yield* geh(m,FA.seil-10,FA.boden+6+m.platz*3,40);while(FS.kletternd&&FS.kletternd!==m)yield* bilder(m,'feilschen',[9,1,0],.4);FS.kletternd=m;m.y=FA.boden+4;m.links=0;halt(m,'feilschen',9);yield* warte(m,.35);
  var t=0,b=0;m.schattenlos=1;while(m.hoch<ROH){b+=m.dt*8.2*m.eile;var c=Math.floor(b)%12,z=c%6;halt(m,'klettern',c);m.hoch=Math.min(ROH,m.hoch+m.dt*(z<4?34:9)*m.eile);FS.seil=1;yield}      // Zug um Zug
  FS.kletternd=null;yield* bilder(m,'klettern',[5],.15);yield* schleich(m,FA.x+60+zf()*20,m.y,30);if(zf()<.45){sage(m,'dach.oben');halt(m,'feilschen',9);yield* warte(m,.7)}while(FS.springt)yield* bilder(m,'feilschen',[4,9],.35);FS.springt=m;yield* schleich(m,FA.x+FA.w-10,m.y,30);
  yield* bilder(m,'feilschen',[9,2,9,3],[.45,.3,.35,.35]);if(zf()<.6)sage(m,'dach.sprung');yield* bilder(m,'feilschen',[4,7],[.15,.25]);
  var heu=zf()<.27,x1=heu?HEU[0]-2:KREUZ[0],y1=heu?HEU[1]+1:KREUZ[1];FS.n[0]++;FS.tafel();
  if(heu){yield* fall(m,x1,HEU[1]-.5,ROH+HEU[1]-m.y,95,PI,'feilschen',8,26);FS.heu=1;FS.n[1]++;FS.tafel();FS.springt=null;wirf('nroof','stroh',HEU[0],HEU[1]-36,HEU[1]+8,16,0,1.3);m.hoch=26;m.dreh=PI;m.achse=24;m.schattenlos=1;      // kopfüber im Heu, nur die Beine schauen heraus
   m.kante=[HEU[0]-40,HEU[1]-90,80,90-32];for(t=0;t<2;t+=m.dt){halt(m,'klettern',Math.floor(t*9)%12);m.dreh=PI+Math.sin(t*8)*.08;m.vor=1;yield}m.kante=null;m.dreh=0;m.hoch=0;m.schattenlos=0;m.vor=0;m.x=HEU[0]-36;m.y=HEU[1]+4;wirf('nroof','stroh',m.x,m.y-30,m.y+4,6,-1,.6);sage(m,'dach.heu');yield* bilder(m,'feilschen',[8,1,8,1],.18)}
  else{yield* fall(m,x1,y1,ROH+y1-m.y,95,-1.5,'feilschen',8);FS.springt=null;m.dreh=-1.5;m.achse=6;m.stern=1;laut(x1,y1-40,T('laut.platsch'),'#f0a83c');wirf('nroof','staub',x1,y1-2,y1,7,0,1.2);wirf('nroof','splitter',x1,y1-3,y1+5,4,0,.8);for(t=0;t<.3;t+=m.dt){m.hoch=Math.sin(t/.3*PI)*7;yield}m.hoch=0;halt(m,'feilschen',3);yield* warte(m,1.2);sage(m,'dach.daneben');yield* warte(m,.5);m.stern=0;for(t=0;t<.5;t+=m.dt){m.dreh=-1.5*(1-t/.5);yield}m.dreh=0;yield* bilder(m,'feilschen',[2,3,6],[.2,.6,.6])}
  yield* geh(m,x1-14,y1+30,40);yield* geh(m,700,336,46)}}
function* fensterer(m){var x0=FA.fen,T0=FA.tuer;for(;;){m.tun='fenster';yield* geh(m,T0-34+(m.platz-2)*48,286+(m.platz-2)*28,42);while(FS.drin)yield* bilder(m,'feilschen',zf()<.3?[4,5,4,5]:zf()<.5?[9]:[1,0],.25+zf()*.3);FS.drin=m;yield* geh(m,T0,FA.boden+10,40);yield* geh(m,T0,FA.boden+2,24);
  m.kante=[T0-15,FA.boden-62,30,66];yield* geh(m,T0+34,FA.boden+2,30);m.weg=1;yield* warte(m,1.1+zf()*.8);      // durch die Tür, die Treppe hinauf
  FS.ziel=1;laut(x0,FA.sill-46,T('laut.klapp'));m.x=x0-4;m.y=FA.boden+4;m.schattenlos=1;m.kante=[x0-15,FA.sill-36,30,36];m.weg=0;m.links=0;var h1=FA.boden+4-FA.sill;for(var t=0;t<.5;t+=m.dt){m.hoch=h1-52+t/.5*32;halt(m,'feilschen',9);yield}m.hoch=h1-20;yield* bilder(m,'feilschen',[9,2,9],[.5,.35,.3]);if(zf()<.6)sage(m,'fenster.oben');yield* warte(m,.4);
  m.kante=null;m.x=x0-3;m.y=FA.boden+6;for(t=0;t<.3;t+=m.dt){m.hoch=h1-20-t/.3*27;halt(m,'klimmzug',4);yield}var hh=h1+2-47;m.hoch=hh;var dau=1.4+zf()*1.4;for(t=0;t<dau;t+=m.dt){halt(m,'klimmzug',[0,1,2,1,0,11][Math.floor(t*7)%6]);m.achse=47;m.dreh=Math.sin(t*5)*.10*Math.min(1,t);yield}m.dreh=0;      // hängt am Sims
  if(zf()<.7)sage(m,'fenster.haengt',true);yield* bilder(m,'klimmzug',[2,1,0],[.2,.15,.1]);FS.n[0]++;FS.tafel();yield* fall(m,ROSE[0]-2,ROSE[1]-2,hh+ROSE[1]-2-m.y,10,.25,'klimmzug',8);m.dreh=0;m.achse=24;FS.rose=1.4;wirf('nroof','blatt',ROSE[0],ROSE[1]-16,ROSE[1]+8,14,0,1.2);laut(ROSE[0],ROSE[1]-56,T('laut.au'),'#e8543c');FS.ziel=0;FS.drin=null;
  for(var i=0;i<4;i++){for(t=0;t<.3;t+=m.dt){m.hoch=Math.sin(t/.3*PI)*(20-i*3);halt(m,'feilschen',8);if(i>1){m.x+=m.dt*46;m.y+=m.dt*24}yield}wirf('nroof','blatt',m.x,m.y-12,m.y+6,2,0,.7)}m.hoch=0;sage(m,'fenster.rosen');yield* bilder(m,'feilschen',[6,7,6],[.2,.8,.2]);yield* geh(m,m.x+6,338,42)}}

// ══════════════════════ Wer übt hier ══════════════════════
var LAUF={nlocks:knacker,nfloor:schleicher,nbeds:meuchler,nroof:function(m){return m.platz<2?springer(m):fensterer(m)}},SCHICHT={slot:-1,t:-99},UEB=false;
// reine Einteilung: liste [{id, name, klasse, v:{bereich, platz}|null, da: trainiert gerade}] → {id: {b, p, extra}}; erst der Plan, dann übende Assassinen, dann je Bereich einer in Überstunden
function einteilen(l,kennt){var o={},voll={},n={nlocks:0,nfloor:0,nbeds:0,nroof:0},R0=['nlocks','nfloor','nbeds','nroof'];function hin(e,b,p,x){var i;if(p==null||p<0||p>3||voll[b+p]){p=-1;for(i=0;i<4&&p<0;i++)if(!voll[b+i])p=i}if(p<0)return false;voll[b+p]=1;n[b]++;o[e.id]={b:b,p:p,extra:!!x};return true}
 l=l.slice().sort(function(a,b){return a.id-b.id});l.forEach(function(e){if(e.v&&HALLE[e.v.bereich])hin(e,e.v.bereich,e.v.platz)});
 function leerste(){return R0.slice().sort(function(a,b){return n[a]-n[b]||R0.indexOf(a)-R0.indexOf(b)})[0]}
 if(!kennt)l.forEach(function(e){if(!o[e.id]&&e.da&&e.klasse==='Assassine')hin(e,leerste())});
 l.filter(function(e){return !o[e.id]&&!e.krank}).sort(function(a,b){return(b.klasse==='Assassine')-(a.klasse==='Assassine')||(a.da?1:0)-(b.da?1:0)||a.id-b.id}).forEach(function(e){var b=leerste();if(!n[b])hin(e,b,null,true)});return o}
function anwesend(){var L=LU(),P=root.L4PLAN,KP=root.L4KPLAN,q=L&&L.quelle?L.quelle():null;if(!q||!P)return null;var A=[],id,slot=Math.floor(q.uhr/P.SLOT);for(id in q.per)A.push({id:+id,z:q.per[id]});var S=P.alle(q.seed,A,q.uhr),tag=Math.floor(q.uhr/P.TAG),l=A.map(function(e){var z=e.z,p=KP&&KP.person&&z.ks?KP.person(e.id,z,tag):z;return{id:e.id,name:z.name||'Gladiator '+e.id,klasse:p.klasse||z.klasse,hp:z.hp,befehl:z.tb||null,schwach:p.schwach,waffe:p.waffe||null,nacht:p.nacht,da:!!(S[e.id]&&S[e.id].tat==='keller'),krank:!!(z.ruht||z.hp!=null&&z.hp<50)}}),kennt=!!(KP&&KP.NACHT&&!KP.ZU.nlocks);      // NA5: dieselbe Verteilung wie beim Lernen

 if(kennt)try{var v=KP.verteile(q.seed,slot,l.filter(function(e){return e.da}));l.forEach(function(e){e.v=v[e.id]||null})}catch(x){}return{slot:slot,l:l,kennt:kennt}}
function verteilen(sofort){if(UEB&&!sofort)return;var a=anwesend();if(!a||!sofort&&(a.slot===SCHICHT.slot||uhr-SCHICHT.t<30))return;SCHICHT.slot=a.slot;SCHICHT.t=uhr;besetzen(a.l,einteilen(a.l,a.kennt),sofort)}
function besetzen(l,o,sofort){var id,m;for(id in M){m=M[id];if(!o[id]||o[id].b!==m.halle||o[id].p!==m.platz){if(sofort||!sicht(m.halle))weg(m);else if(!m.geht)hinaus(m)}}
 l.forEach(function(e){var z=o[e.id];if(!z||M[e.id]&&!M[e.id].geht)return;if(M[e.id])weg(M[e.id]);var P=BEREICHE[z.b].plaetze[z.p],m=mann({id:e.id,name:e.name,extra:z.extra});m.halle=z.b;m.platz=z.p;SL[z.b][z.p]=m;if(sofort||!sicht(z.b)&&!sicht('nlocks')){m.x=P[0];m.y=P[1];m.frisch=1;m.g=LAUF[z.b](m)}else m.g=ankunft(m,P);zeig(m)})}
function* wegen(m,x,y){var p=KK.weg({x:m.x,y:m.y},{x:x,y:y})||[{x:x,y:y}];for(var i=1;i<p.length;i++)yield* geh(m,p[i].x,p[i].y,78)}
function* ankunft(m,P){m.x=80;m.y=150;m.tun='geht';yield* warte(m,hs(m.id,5,991)*3);yield* wegen(m,P[0],P[1]);yield* LAUF[m.halle](m)}
function hinaus(m){SL[m.halle][m.platz]=null;m.geht=1;m.tun='geht';BETT.forEach(function(A){if(A.wer===m)A.wer=null});['kletternd','springt','drin'].forEach(function(k){if(FS&&FS[k]===m)FS[k]=null});if(m.halle==='nfloor'&&TA)TA.diele[m.platz].i=-1;m.hand=m.kante=null;m.dreh=m.hoch=m.dx=m.stern=m.weg=m.schattenlos=0;m.vor=0;m.g=(function*(){yield* wegen(m,80,140);m.ende=1})()}

// ══════════════════════ Karte ══════════════════════
function sehen(K){var a=K.welt(0,0),c=K.kamera(),b=K.welt(c.cw,c.ch);IDS.forEach(function(h){var r=HALLE[h];SICHT[h]=r.x<b.x&&r.x+r.w>a.x&&r.y-r.hoch<b.y&&r.y+r.h>a.y})}
function anmelden(K){KK=K;uhr=0;tn=0;M={};ZZ=[];redePause=1.5;SCHICHT={slot:-1,t:-99};UEB=false;IDS.forEach(function(h){SL[h]=[null,null,null,null]});B.gehkarte(K,G,[{x:STEIG.x+16,y:WY-58,w:24,h:66}]);
 waende(K);tuerenAn(K);tanteAn(K);bettenAn(K);fassadeAn(K);K.wegnetz(NETZ);B.ratte(K,{id:'na4-ratte',x0:240,x1:480,fy:493,seed:6,periode:17});blaseAn(K);teileAn(K);
 // „Up“ und die Treppe führen zurück in den Trainingskeller, nicht gleich ins Freie
 var hoch=D.querySelector('#ludus4 .l4u[data-karte="night-school"] .l4u-hoch');if(hoch)hoch.onclick=zurueck;
 var L=LU();if(L&&L.liste&&L.uebungFrei)L.liste().forEach(function(e){[0,1,2].forEach(function(i){L.uebungFrei(e.id,i)})});
 sehen(K);verteilen(true);var seit=0;
 U.takt(function(dt){uhr+=dt;seit+=dt;redePause-=dt;if(L&&L.andrang)L.andrang.bild('unten',root.performance.now()/1000);sehen(K);if(seit>.5){seit=0;verteilen(false);if(L&&L.nahe){var c=K.kamera(),A=Object.keys(M).map(function(k){return M[k]});L.nahe(A.sort(function(a,b){return Math.abs(a.x-c.x)+Math.abs(a.y-c.y)-Math.abs(b.x-c.x)-Math.abs(b.y-c.y)}).map(function(m){return m.id}))}}
  if(sicht('nlocks'))tuerenTakt(dt);if(sicht('nfloor'))tanteTakt(dt);if(sicht('nbeds'))bettenTakt(dt);if(sicht('nroof'))dachTakt(dt);
  for(var id in M){var m=M[id];if(!m.geht&&!sicht(m.halle))continue;m.dt=dt;streifen(m);m.g.next();if(m.ende){weg(m);continue}zeig(m)}
  if(BLASE.r.w&&uhr>BLASE.bis){BLASE.r.x=BLASE.r.y=-99;BLASE.r.w=BLASE.r.h=0}lauteTakt(dt);teileTakt(dt);blattTakt()})}
var kommt=false;function zurueck(){for(var id in M)frei(M[id]);kommt=true;U.oeffne('keller')}

// ══════════════════════ Blatt mit dem Schloss in Nahansicht (lebt mit) ══════════════════════
var BL=null;
function karteEl(){return D.querySelector('#ludus4 .l4u .l4karte')}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function nahBlatt(id,name,sub,stand,knoepfe){var k=karteEl();if(!k)return;k.innerHTML='<button class="l4zu" aria-label="Close">×</button><b>'+esc(name)+'</b><br><span class="leise na4-sub">'+esc(sub)+'</span><canvas width="'+SB+'" height="'+SH+'" style="display:block;width:100%;max-width:320px;margin:6px 0;image-rendering:pixelated;border:3px solid var(--rand)"></canvas>'+(knoepfe||'');k.hidden=false;k.dataset.id=id;k.querySelector('.l4zu').onclick=function(){k.hidden=true;BL=null};BL={k:k,id:id,g:k.querySelector('canvas').getContext('2d'),stand:stand,t:-9};blattMalen()}
function blattMalen(){var s=BL.stand();schloss(s.art,BL.g,0,0,s.w,{t:jetzt(),klemmt:s.klemmt})}
function jetzt(){return root.performance.now()/1000}
function blattTakt(){if(!BL)return;if(BL.k.hidden||BL.k.dataset.id!==BL.id||!BL.g.canvas.isConnected){BL=null;return}var t=jetzt();if(t-BL.t<.032)return;BL.t=t;blattMalen()}
function kreideBild(s){return{art:'riegel',w:0,klemmt:0}}

// ══════════════════════ Tür im Trainingskeller (links neben der Treppe) ══════════════════════
var KT={x:41,y:76,w:36,h:52,w0:0,offen:false,an:false,klappe:0,ks:null};
function tuer(K){if(!TX)return;var q=KT;q.an=false;q.w0=q.offen?1:0;q.klappe=0;
 K.bild({id:'na4-kellertuer',x:q.x-5,y:q.y-26,w:q.w+10,h:q.h+26,ebene:'hinten',flach:true,male:function(g){var x=5,y=26,k;R(g,x-4,y-3,q.w+8,q.h+3,'#15100d');for(k=0;k<5;k++){R(g,x-4,y+k*13,3,12,'#6e604f');R(g,x+q.w+1,y+k*13,3,12,'#7a6a5a')}R(g,x,y,q.w,q.h,O);for(k=0;k<4;k++){R(g,x+k*9,y,8,q.h,['#33343f','#3b3d4a','#2d2e38'][k%3]);R(g,x+k*9,y,1,q.h,'#565a6c')}[2,22,42].forEach(function(b){R(g,x,y+b,q.w,5,EI[0]);R(g,x,y+b,q.w,3,EI[1]);R(g,x,y+b,q.w,1,EI[3]);[3,16,30].forEach(function(p){R(g,x+p,y+b+1,2,2,EI[4])})});
   R(g,x+9,y+10,18,8,EI[0]);R(g,x+24,y+25,9,12,EI[0]);R(g,x+25,y+26,7,10,BZ[3]);R(g,x+25,y+26,7,1,BZ[4]);R(g,x+27,y+28,3,3,'#050505');R(g,x+28,y+30,1,4,'#050505');
   for(k=0;k<7;k++)strich(g,x+20+(hs(k,1,995)*9|0),y+24+(hs(k,2,995)*14|0),x+22+(hs(k,3,995)*12|0),y+25+(hs(k,4,995)*14|0),'rgba(195,199,207,.35)');      // Kratzer rund ums Schloss
   Z.brett(g,0,0,q.w+10,23,7,[11]);T('keller.schild').forEach(function(s,i){text(g,s,(q.w+10)/2,2+i*11,'#1a0d05','center')})}});
 // Klappe in Augenhöhe: geht ab und zu auf, dahinter Kerzenschein, sonst nichts
 q.l=K.leben({id:'na4-klappe',rect:{x:q.x+9,y:q.y+10,w:18,h:8},fps:4,ebene:'sortiert',fy:128.2,male:function(g,t){var p=(t+3)%11,a=p<.3?p/.3:p<2.6?1:p<2.9?(2.9-p)/.3:0;a=Math.max(a,q.klappe);var b=Math.round(a*14);R(g,q.x+10,q.y+11,16,6,'#0a0605');if(b>2){R(g,q.x+10,q.y+11,b,6,'#c98a3a');R(g,q.x+10,q.y+12+((t*6|0)&1),b,3,'#f0c060')}R(g,q.x+10+b,q.y+11,16-b,6,EI[2]);R(g,q.x+10+b,q.y+11,16-b,1,EI[4])}});
 K.ort({id:'na4-kellertuer',name:T('ort.keller').name,sub:T('ort.keller').sub,sign:T('ort.keller').sign,platzhalter:false,rect:{x:q.x-4,y:q.y-26,w:q.w+8,h:q.h-14+26},tuer:{x:110,y:146},anker:{x:q.x+18,y:q.y-28}});
 U.takt(function(dt){if(q.klappe>0)q.klappe=Math.max(0,q.klappe-dt*.6);if(q.an){q.w0=Math.min(1,q.w0+dt/1.5);if(q.w0>=1){q.an=false;q.offen=true;setTimeout(function(){if(U.offen()==='keller')hinein()},420)}}blattTakt()})}
function hinein(){var L=LU();return U.oeffne('night-school')}
function kellerBlatt(){var q=KT;nahBlatt('na4-kellertuer',T('ort.keller').name,q.offen?T('keller.offen'):T('ort.keller').sub,function(){return{art:'eisen',w:q.w0,klemmt:q.ks&&jetzt()-q.ks<.5?1-(jetzt()-q.ks)*2:0}},'<p><button class="knopf klein na4-auf">'+esc(T(q.offen?'keller.hinein':'keller.knacken'))+'</button> <button class="knopf klein na4-klopf">'+esc(T('keller.klopfen'))+'</button></p>');
 var k=karteEl();if(!k)return;k.querySelector('.na4-auf').onclick=function(){if(q.offen)hinein();else if(!q.an){q.an=true;this.disabled=true}};k.querySelector('.na4-klopf').onclick=function(){q.klappe=1;q.ks=jetzt();if(!q.offen&&!q.an)q.w0=0;k.querySelector('.na4-sub').textContent=aus('keller.durchgefallen')}}
if(root.addEventListener){root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{},m;if(d.karte==='keller'&&d.id==='na4-kellertuer'){if(e.preventDefault)e.preventDefault();kellerBlatt();return}if(d.karte!=='night-school')return;BL=null;
  if(d.id==='na4-treppe'){if(e.preventDefault)e.preventDefault();zurueck();return}
  var hb=d.id.slice(4);if(BEREICHE[hb]&&root.L4TIPPEN&&root.L4TIPPEN.einteilung)root.L4TIPPEN.einteilung().then(function(W){if(W)return W.bereich(hb,karteEl(),d.id)}).catch(function(x){if(root.console)console.warn('NA5:',x)});      // NA5: Assign someone, wie in den Hallen des Kellers
  if((m=/^na4-tuer-(\d)$/.exec(d.id))&&+m[1]<7){if(e.preventDefault)e.preventDefault();var A=TUEREN[+m[1]],t=T('ort.tuer')[A.i];nahBlatt(d.id,t[0],t[1],function(){return{art:A.art,w:A.auf>0?.8+.2*Math.min(1,A.auf*1.4):A.p,klemmt:A.klemmt}})}});
 root.addEventListener('ludus4u:auf',function(e){if(kommt&&e.detail&&e.detail.id==='keller'){kommt=false;var K=U.instanz();if(K)K.fokus({x:150,y:150})}})}

function karteAn(){U.karte({id:'night-school',ort:'night-school',name:T('karte'),sign:T('spruch'),w:KW,h:KH,zoom:.95,fokus:{x:250,y:170},bandAb:4,boden:boden,anmelden:anmelden})}
root.L4NACHTSCHULE={BEREICHE:BEREICHE,SCHLOSS:SCHLOSS,SB:SB,SH:SH,schloss:schloss,tuer:tuer,einteilen:einteilen,G:G,NETZ:NETZ,HALLE:HALLE,TUERART:TUERART,dielenArt:dielenArt,LAUF:LAUF,
 leute:function(){return M},stand:function(){return{TUEREN:TUEREN,TA:TA,BETT:BETT,FS:FS,ZB:ZB,teile:tn,feder:te.slice(0,tn).filter(function(p){return p.a==='feder'}).length,SL:SL,KT:KT,uhr:uhr}},besetzen:function(l,o){UEB=true;besetzen(l,o,true)},
 bereit:(root.fetch?root.fetch(BASIS+'../../sprache/unten-nachtschule-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j;karteAn()}):Promise.reject(new Error('fetch'))).catch(function(e){if(root.console)console.warn('NA4 texts:',e)})};
})(typeof self!=='undefined'?self:this);
