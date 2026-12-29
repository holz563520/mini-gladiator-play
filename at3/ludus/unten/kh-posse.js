// WAS DIE DATEI TUT: Die Operation am Annähtisch als Posse (MEDICUS_FAHRPLAN.md, Schritt KH6c): self.L4KHPOSSE. kh-tisch.js (KH6a) gibt ihr ab dem Hinlegen die Bühne; Buchung, Ergebnis, Fenster und Liegende bleiben dort.
// · Nummern: SCHLAF (Betäubung), SAEGE, TRAG, NAHT, AUS (Ausgang). Je Operation eine zufällige Nummer aus jeder Gruppe, nie zweimal hintereinander dieselbe (ZULETZT, nur im Speicher). Neue Nummer = ein Eintrag mehr:
//   {l: Sekunden, v: 1 = braucht Valeria, f(u, S)} mit u = Sekunden seit Beginn, S = {a, o: Liegende, c: Schnittstelle}. je(k, u0, fn) = einmal ab u0, sagt(k, u0, fn) = einmal, wartet aber, bis der letzte Satz gelesen ist.
// · Die Uhr der alten Szene läuft mit (F.t, Fenster in schritt()): Tests, Werkzeuge und Skip kennen nur sie. d.zeigt, SZ.glied, SZ.naht, SZ.faeden schaltet diese Datei an denselben Stellen.
// · Figuren mit Gelenken: Doktor aus den Originalpunkten von 1.0 (kh-posse.png, tools/kh6c-bilder.cjs), Valeria neu im Raster der Gladiatoren (kh-posse-valeria.js). Hände greifen wirklich: erst das Werkzeug, dann die Finger darüber.
// · KINO = Großaufnahmen (232 × 138 Weltpunkte) über dem Tisch: trinken, Daumen, Schuh, Rechnung, Säge, Beil, Ratte, Naht, Valeria. Geräusche kh-klang.js.
// · Ebenen: kh-posse-hinten (hinter dem Tisch), kh-posse-vorn (Arme, Werkzeug, Ratten), kh-posse-licht (Lampenkegel, Kamerablut), kh-posse-kino. Nur während der Szene, danach alles frei.
// · KH6d: Doktor klein, Arme und Hände aus kh-posse-figuren.js (FIG), Großaufnahme aus doktor-nah.js (kh-posse-2.png, tools/kh6d-bilder.cjs), Liegende aus liege-neu.js. Wer nicht hinreicht, beugt sich hin (vx, vy in folge()), der Arm wird nie länger. steht() malt beide auch vor und nach der Szene. Notausschalter ?kh6d=0 (Figuren wie in KH6c).
// Texte sprache/kh-posse-en.json. Notausschalter ?kh6c=0 (alte Szene), Ton ?khton=0. Werkzeug tools/kh6c-posse.cjs, Test tests/at3-kh6c.cjs.
(function(root){
'use strict';
var D0=root.document,U=root.L4U;if(!U||!D0)return;
var SUCHE=root.location&&root.location.search||'';if(/[?&](kh|kh6c)=0(?![0-9])/.test(SUCHE))return;
var SKRIPT=D0.currentScript&&D0.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),VQ=(SKRIPT.match(/\?v=[^&#]+/)||[''])[0];
var O='#1a110b',RAND='#1b2f2e',HOLZ=['#9a7a52','#7a5a3a','#5b4330','#3a2616'],EISEN=['#e2e8e6','#a9b2b4','#7d8789','#5f686a'],BLUT=['#d8574c','#b8382f','#8f2a24','#5a1712'],HAUTD=['#f6dcc0','#e9c5a3','#c99d7a','#a67a5a'],KITTEL=['#f6f3ea','#ece8dc','#c7c0ae','#9d9686'],KNO=['#f6efd8','#e2d6b4','#b8a982'],SCHR='"AT3 Text",monospace';
var KW=232,KH=138,PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs,max=Math.max,min=Math.min,rund=Math.round,flo=Math.floor;
var FIG=null,NEU=!/[?&]kh6d=0(?![0-9])/.test(SUCHE),PNG2=null,TX=null,DAT=null,PNG=null,E=null,K=null,F=null,SZ=null,Z=null,ZULETZT={},WUNSCH=null;
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(rund(x),rund(y),max(1,rund(w)),max(1,rund(h)))}
function Rf(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function strich(g,x0,y0,x1,y1,w,c){var n=max(1,Math.ceil(max(abs(x1-x0),abs(y1-y0))));for(var i=0;i<=n;i++)R(g,x0+(x1-x0)*i/n-w/2,y0+(y1-y0)*i/n-w/2,w,w,c)}
function oval(g,cx,cy,rx,ry,c){for(var y=-ry;y<=ry;y++){var h=rund(rx*Math.sqrt(max(0,1-y*y/((ry+.4)*(ry+.4)))));if(h>0)R(g,cx-h,cy+y,h*2,1,c)}}
function klemm(v,a,b){return v<a?a:v>b?b:v}
function weich(v){v=klemm(v,0,1);return v*v*(3-2*v)}
function lerp(a,b,k){return a+(b-a)*k}
function wahl(a){return a[flo(Math.random()*a.length)]}      // nur Sprüche, Nummern und Teilchen, kein Spielzufall
function hs(a,b){var v=sin(a*127.1+(b||0)*311.7)*43758.5453;return v-flo(v)}
function misch(c,z,k){function t(s){s=s.replace('#','');return[0,2,4].map(function(i){return parseInt(s.substr(i,2),16)})}var a=t(c),b=t(z);return'#'+a.map(function(v,i){return('0'+rund(v+(b[i]-v)*k).toString(16)).slice(-2)}).join('')}
function ton(n,o){var L=root.L4KHKLANG;if(L)L.spiel(n,o)}
function bein(w){return/^[lr](t|sh|f)$/.test(w)}

// ══════ Werkzeug und Kleinkram: einmal gemalt, mit Rand, Griff bei ax, ay ══════
var ST={};
function stueck(n,w,h,ax,ay,male){if(ST[n]&&ST[n].c.width)return ST[n];var a=U.leinwand(w,h),g=a.getContext('2d'),m={};male(function(x,y,b,t,c){x=rund(x);y=rund(y);for(var j=0;j<t;j++)for(var i=0;i<b;i++)m[(x+i)+','+(y+j)]=c});
 for(var k in m){var p=k.split(',');g.fillStyle=O;g.fillRect(+p[0]-1,+p[1],3,1);g.fillRect(+p[0],+p[1]-1,1,3)}for(k in m){p=k.split(',');g.fillStyle=m[k];g.fillRect(+p[0],+p[1],1,1)}return ST[n]={c:a,ax:ax,ay:ay}}
function setz(g,s,x,y,w,sx){if(!s)return;g.save();g.translate(rund(x),rund(y));if(w)g.rotate(w);if(sx)g.scale(sx,1);g.imageSmoothingEnabled=false;g.drawImage(s.c,-s.ax,-s.ay);g.restore()}
var W={
 stiel:function(){return stueck('stiel',8,26,4,21,function(P){P(3,2,2,22,HOLZ[1]);P(3,2,1,22,HOLZ[0])})},
 klotz:function(){return stueck('klotz',19,14,9,7,function(P){P(2,2,15,10,HOLZ[1]);P(2,2,15,3,HOLZ[0]);P(2,10,15,2,HOLZ[2]);P(2,2,2,10,HOLZ[2]);P(15,2,2,10,HOLZ[2]);P(7,5,5,1,HOLZ[2]);P(4,7,4,3,BLUT[2])})},
 hammer:function(){return stueck('hammer',19,34,9,29,function(P){P(8,10,3,22,HOLZ[1]);P(8,10,1,22,HOLZ[0]);P(2,2,15,10,HOLZ[1]);P(2,2,15,3,HOLZ[0]);P(2,10,15,2,HOLZ[2]);P(2,2,2,10,HOLZ[2]);P(15,2,2,10,HOLZ[2]);P(7,6,5,1,HOLZ[2]);P(4,7,4,3,BLUT[2])})},
 flasche:function(){return stueck('flasche',13,26,6,19,function(P){P(5,2,3,7,'#6f9a64');P(4,2,5,2,'#8a6644');P(3,9,7,2,'#5c8652');P(2,11,9,13,'#4a7344');P(3,11,2,12,'#8fb884');P(3,14,7,7,'#efe0b3');P(4,16,5,1,'#7a2018');P(4,18,4,1,'#7a2018')})},
 hals:function(){return stueck('hals',11,13,5,10,function(P){P(4,1,3,6,'#6f9a64');P(3,7,5,2,'#5c8652');P(2,8,1,3,'#5c8652');P(5,8,1,3,'#8fb884');P(7,8,1,2,'#5c8652')})},
 saege:function(){return stueck('saege',46,14,40,6,function(P){var i;P(3,3,32,6,EISEN[1]);P(3,3,32,1,EISEN[0]);P(3,7,32,1,EISEN[2]);for(i=0;i<16;i++)P(3+i*2,9,1,2,EISEN[2]);P(8,5,5,2,BLUT[2]);P(18,6,8,2,BLUT[1]);P(35,1,8,11,HOLZ[1]);P(35,1,8,2,HOLZ[0]);P(38,5,3,4,O)})},
 duo:function(){return stueck('duo',62,17,31,9,function(P){var i;P(6,7,50,5,EISEN[1]);P(6,7,50,1,EISEN[0]);P(6,10,50,1,EISEN[2]);for(i=0;i<25;i++)P(6+i*2,12,1,2,EISEN[2]);P(22,8,9,2,BLUT[2]);P(33,9,7,2,BLUT[1]);[2,56].forEach(function(x){P(x,1,4,14,HOLZ[1]);P(x,1,1,14,HOLZ[0]);P(x+3,1,1,14,HOLZ[2])})})},
 beil:function(){return stueck('beil',20,32,5,27,function(P){P(4,3,3,27,HOLZ[1]);P(4,3,1,27,HOLZ[0]);P(6,3,12,12,EISEN[1]);P(6,3,12,1,EISEN[0]);P(16,3,2,12,EISEN[0]);P(8,6,2,2,O);P(12,9,4,5,BLUT[2])})},
 pfanne:function(){return stueck('pfanne',17,34,8,30,function(P){P(7,16,3,16,EISEN[3]);P(3,2,11,14,'#3c4244');P(2,4,13,10,'#3c4244');P(4,4,9,10,'#565e60');P(5,5,3,2,'#7d8789')})},
 nadel:function(){return stueck('nadel',7,16,3,3,function(P){P(3,2,1,11,EISEN[0]);P(3,2,1,2,EISEN[1])})},
 schuh:function(){return stueck('schuh',20,15,6,5,function(P){P(2,2,6,4,'#c0202c');P(5,4,8,4,'#c0202c');P(10,6,8,3,'#c0202c');P(3,2,3,1,'#ff5a64');P(8,8,10,1,'#6a0c16');P(2,6,2,7,'#6a0c16')})},
 zahn:function(){return stueck('zahn',9,10,4,2,function(P){P(2,2,5,4,'#f2ecd6');P(2,6,2,2,'#e2d6b4');P(5,6,2,2,'#e2d6b4');P(3,2,3,1,'#ffffff')})},
 tasse:function(){return stueck('tasse',12,9,5,5,function(P){P(2,2,6,5,'#efe9da');P(2,2,6,1,'#9a5a3a');P(8,3,2,3,'#cfc6b0');P(3,6,4,1,'#cfc6b0')})},
 pinsel:function(){return stueck('pinsel',7,18,3,15,function(P){P(3,6,1,10,HOLZ[1]);P(2,2,3,4,'#d8c48a');P(2,1,3,1,'#f4e6b0')})},
 feile:function(){return stueck('feile',10,4,8,2,function(P){P(1,1,8,1,EISEN[0])})},
 loeffel:function(){return stueck('loeffel',7,20,3,16,function(P){P(3,7,1,11,EISEN[1]);P(2,2,3,5,EISEN[0])})},
 fisch:function(){return stueck('fisch',20,11,16,5,function(P){P(4,3,11,5,'#7fa0a8');P(4,3,11,2,'#a8c4c8');P(2,4,2,3,'#7fa0a8');P(15,2,3,2,'#5f8088');P(15,7,3,2,'#5f8088');P(5,4,1,1,O)})},
 knochen:function(){return stueck('knochen',34,8,30,4,function(P){P(4,3,26,2,KNO[1]);P(4,3,26,1,KNO[0]);P(2,2,3,2,KNO[0]);P(2,5,3,1,KNO[1]);P(29,2,3,2,KNO[0]);P(29,5,3,1,KNO[1])})},
 rolle:function(){return stueck('rolle',26,26,13,2,function(P){P(2,2,22,3,'#cbb583');P(4,5,18,19,'#efe0b3');for(var i=0;i<6;i++)P(6,7+i*3,8+(i*5)%6,1,'#7a5a3a');P(17,7,3,1,'#7a2018');P(17,13,3,1,'#7a2018')})},
 // Ratte von der Seite, Blick nach rechts: 0, 1 laufen, 2 sitzt und nagt
 ratte:function(i){return stueck('ratte'+i,27,15,13,12,function(P){var h=i===2?-2:0;P(6,6+h,12,5-h,'#6e645c');P(7,5+h,9,2,'#8a8076');P(5,8,2,3,'#6e645c');P(17,6+h,5,4,'#7a7068');P(18,4+h,2,2,'#c88a90');P(22,7+h,2,2,'#7a7068');P(23,8+h,1,1,'#e2a0a4');P(20,6+h,1,1,'#ff5a50');P(2,9,4,1,'#b88a80');P(0,i===1?7:8,3,1,'#b88a80');if(i===0){P(8,11,2,2,'#4a423c');P(16,11,2,1,'#4a423c')}else if(i===1){P(10,11,2,1,'#4a423c');P(14,11,2,2,'#4a423c')}else{P(8,11,3,1,'#4a423c');P(19,8,2,3,'#b88a80')}})}};

// ══════ Puppen ══════ Ziel z, Ist-Werte laufen weich nach. h = Hände in Weltpunkten (null = hängt)
function puppe(x,fy){return{x:x,fy:fy,senk:0,neig:0,kx:0,ky:0,kw:0,h:[[x-12,fy-24],[x+12,fy-24]],mi:'ruhe',vx:0,vy:0,z:{x:x,fy:fy,senk:0,neig:0,kx:0,ky:0,kw:0,h:[null,null]},tempo:14,ph:0,blut:[],da:true,halt:[null,null]}}
function ziel(p,o){for(var k in o)if(k==='mi')p.mi=o.mi;else p.z[k]=o[k]}
// KH6d: Reicht ein Arm nicht bis zum Ziel, beugt sich die Figur hin (vx, vy, weich); danach wird die Hand auf Armlänge begrenzt. breit = 11 Doktor, 8 Valeria
function schulter(p,i,dok){var S=(dok?FIG:root.L4VALERIA2).SCHULTER[i],m=.6;return[p.x+p.vx+S[0]*m+(dok?rund(sin(p.neig)*(FIG.HUEFTE-S[1]))*m:0),p.fy+(p.hoch||0)+p.senk+p.vy+S[1]*m]}
function folgeNeu(p,dt,breit){var z=p.z,k=1-Math.exp(-dt*p.tempo),d=z.x-p.x,v=(z.schnell||70)*dt,dok=breit>9,L=dok?FIG.LANG.kittel:FIG.LANG.schwester,i,j,s,e,l;p.geht=abs(d)>1.2||abs(z.fy-p.fy)>1.2;if(abs(d)<=v)p.x=z.x;else p.x+=v*(d<0?-1:1);d=z.fy-p.fy;p.fy+=abs(d)<=v?d:v*(d<0?-1:1);if(p.geht)p.ph+=dt*11;
 ['senk','neig','kx','ky','kw'].forEach(function(n){p[n]+=(z[n]-p[n])*k});
 var vx=0,vy=0,ox=p.vx,oy=p.vy,Q=[0,1].map(function(i){p.vx=p.vy=0;var s=schulter(p,i,dok);p.vx=ox;p.vy=oy;return z.h[i]&&[z.h[i][0]-s[0],z.h[i][1]-s[1]]});
 for(j=0;j<6;j++)for(i=0;i<2;i++)if(Q[i]){e=[Q[i][0]-vx,Q[i][1]-vy];l=Math.hypot(e[0],e[1]);if(l>L*.96){vx=klemm(vx+e[0]/l*(l-L*.96),-13,13);vy=klemm(vy+e[1]/l*(l-L*.96),0,dok?8:11)}}
 l=1-Math.exp(-dt*8);p.vx+=(vx-p.vx)*l;p.vy+=(vy-p.vy)*l;
 for(i=0;i<2;i++){var h=z.h[i]||[p.x+p.vx+(i?breit:-breit),p.fy+p.senk-(dok?24:18)+(p.geht?sin(p.ph+i*3)*3:0)],q=p.h[i];e=z.h[i]?k:min(1,k*1.4);q[0]+=(h[0]-q[0])*e;q[1]+=(h[1]-q[1])*e;s=schulter(p,i,dok);var dx=q[0]-s[0],dy=q[1]-s[1],w=Math.hypot(dx,dy);if(w>L){q[0]=s[0]+dx/w*L;q[1]=s[1]+dy/w*L}}}
function folge(p,dt,breit){if(FIG)return folgeNeu(p,dt,breit);var z=p.z,k=1-Math.exp(-dt*p.tempo),d=z.x-p.x,v=(z.schnell||70)*dt;p.geht=abs(d)>1.2||abs(z.fy-p.fy)>1.2;if(abs(d)<=v)p.x=z.x;else p.x+=v*(d<0?-1:1);d=z.fy-p.fy;p.fy+=abs(d)<=v?d:v*(d<0?-1:1);if(p.geht)p.ph+=dt*11;
 ['senk','neig','kx','ky','kw'].forEach(function(n){p[n]+=(z[n]-p[n])*k});
 for(var i=0;i<2;i++){var h=z.h[i]||[p.x+(i?breit:-breit),p.fy+p.senk-24+(p.geht?sin(p.ph+i*3)*3:0)],q=p.h[i],s=z.h[i]?k:min(1,k*1.4);q[0]+=(h[0]-q[0])*s;q[1]+=(h[1]-q[1])*s;
  var sx=p.x+(i?1:-1)*breit*.68+sin(p.neig)*28,sy=p.fy+p.senk-(breit>9?42:32),dx=q[0]-sx,dy=q[1]-sy,w=Math.hypot(dx,dy),m=breit>9?43:34;if(w>m){q[0]=sx+dx/w*m;q[1]=sy+dy/w*m}}}      // länger werden Arme nie, wer weiter will, muss hingehen
// Arm mit Ellbogen von der Schulter zur Hand; q = Punktgröße (Doktor 1, Valeria 0,6)
function arm(g,s,h,L,knick,dick,stoff,haut,ab,q,rand){var dx=h[0]-s[0],dy=h[1]-s[1],d=Math.hypot(dx,dy)||.1,l=max(L,d/1.98),a=Math.acos(klemm(d/2/l,-1,1))*knick+Math.atan2(dy,dx),e=[s[0]+cos(a)*l,s[1]+sin(a)*l],P=[],i,n=Math.ceil(l/q);
 for(i=0;i<=n;i++)P.push([lerp(s[0],e[0],i/n),lerp(s[1],e[1],i/n),i/n/2]);for(i=1;i<=n;i++)P.push([lerp(e[0],h[0],i/n),lerp(e[1],h[1],i/n),.5+i/n/2]);
 function m(p,b,v,c){Rf(g,rund((p[0]-b/2)/q)*q+v,rund((p[1]-b/2)/q)*q+v,b-2*v,b-2*v,c)}
 for(i=0;i<P.length;i++)m(P[i],dick+2*q,0,rand);for(i=0;i<P.length;i++){var st=P[i][2]<ab,T=st?stoff:haut;m(P[i],dick,0,T[2])}for(i=0;i<P.length;i++){T=P[i][2]<ab?stoff:haut;var x=rund((P[i][0]-dick/2)/q)*q,y=rund((P[i][1]-dick/2)/q)*q;Rf(g,x,y,dick-q,dick-q,T[1]);if(i%3)Rf(g,x+q,y,q,q,T[0])}}
// Faust: vier Finger liegen vorn über dem Griff, der Daumen darüber
function faust(g,x,y,haut,q,rand,naegel){x=rund(x/q)*q;y=rund(y/q)*q;function P(a,b,w,h,c){Rf(g,x+a*q,y+b*q,w*q,h*q,c)}P(-3,-3,7,7,rand);P(-4,-2,9,5,rand);P(-3,-2,7,5,haut[1]);P(-3,-2,7,1,haut[0]);P(-3,2,7,1,haut[2]);for(var i=0;i<3;i++)P(-2+i*2,-1,1,3,haut[2]);if(naegel)for(i=0;i<4;i++)P(-3+i*2,2,1,1,naegel)}
// ══════ KH6d: neue Figuren ══════ p = Puppe, t = Uhr
function koerperD(g,d,t,voll){var A=FIG,m=.6,sw=voll?sin(t*2.1)*1.6:0,x=rund((d.x+d.vx+sw)/m)*m,y=rund((d.fy+(d.hoch||0)+d.senk+d.vy+(d.geht?-abs(sin(d.ph))*1.4:sin(t*2)*.4))/m)*m,k=sin(d.neig),i,b;
 if(!d.hoch&&d.vy+d.senk<3){R(g,d.x-9,d.fy-1,18,3,'rgba(0,0,0,.35)');g.drawImage(A.unten(d.geht?flo(d.ph*1.1)%8:8),x-A.OX*m,y-A.OY*m,A.W*m,A.H*m)}A.neige(g,A.rumpf(),x,y,A.OX,A.OY,A.HUEFTE,k);
 for(i=0;i<d.blut.length;i++){b=d.blut[i];var by=-14+b[1],bx=b[0]*.8+rund(k*max(0,A.HUEFTE-by/m))*m;Rf(g,x+rund(bx/m)*m,y+rund(by/m)*m,b[2]*m,b[3]*m,BLUT[1+(i&1)])}
 var hx=x+rund(k*(A.HUEFTE-A.HALS))*m+d.kx,hy=y+(A.HALS+2)*m+d.ky,mi=d.mi;if(mi==='ruhe'&&voll)mi='voll';if(mi==='ruhe'&&(t%3.7)<.13)mi='zu';A.setze(g,'d-'+mi,A.kopf(mi),hx,hy,d.neig+d.kw+(voll?sin(t*3.3)*.09:0),A.OX,A.OY+A.HALS+2);d.kopf=[hx,hy-6]}
function koerperV(g,v,t){var A=root.L4VALERIA2,m=.6,x=rund((v.x+v.vx)/m)*m,y=rund((v.fy+v.senk+v.vy+(v.geht?-abs(sin(v.ph))*.9:sin(t*1.8)*.3))/m)*m,mi=v.mi;function s(c,g2){(g2||g).drawImage(c,x-A.OX*m,y-A.OY*m,A.W*m,A.H*m)}function kopfteil(n,c,g2){FIG.setze(g2||g,'v-'+n,c,x+v.kx,y+v.ky-58*m,v.kw,A.OX,A.OY-58)}
 g.imageSmoothingEnabled=false;R(g,v.x-9,v.fy-1,18,3,'rgba(0,0,0,.35)');if(mi==='ruhe'&&(t%4.3)<.14)mi='lider';s(A.unten(v.geht?flo(v.ph*1.1)%8:8));s(A.rumpf());kopfteil(mi,A.kopf(mi));v.nach=function(g2){g2.imageSmoothingEnabled=false;s(A.bueste(),g2);kopfteil('locken',A.locken(),g2)};v.kopf=[x+v.kx,y-68*m]}
// Winkel des Griffs unter der Hand: aus dem Werkzeug, das sie gerade hält, oder aus dem Glied; null = offene Hand
var QUER={feile:1,fisch:1,knochen:1,saegeZu:1,rolle:1};
function griffVon(h){var i,d,k,G=SZ&&SZ.glied;for(i=0;i<Z.dinge.length;i++){d=Z.dinge[i];if(d.n==='duo'){if(abs(abs(h[0]-d.x)-28)<6&&abs(h[1]-d.y)<9)return-PI/2;continue}if(d.n==='zahn')return h===Z.D.h[1]?-PI/2:null;if(!d.s||abs(h[0]-d.x)>(d.n==='rolle'?14:7)||abs(h[1]-d.y)>7)continue;for(k in W)if(W[k]===d.s)return(d.w||0)+(QUER[k]?0:-PI/2)}
 return G&&Math.hypot(h[0]-G.x,h[1]-G.y)<13?G.w+PI/2:null}
function armeNeu(g,p,dok,nur){var A=root.L4VALERIA2,o=dok?{form:'kittel',haut:FIG.HAUT,tuch:FIG.TUCH}:{form:'schwester',haut:A.HAUT,tuch:A.KLEID},i;p.w=p.w||[];for(i=0;i<2;i++)if(nur==null||nur===i){o.seite=i?1:-1;p.w[i]=FIG.arm(g,schulter(p,i,dok),p.h[i],o).w}}
function haendeNeu(g,p,dok,griffe){var A=root.L4VALERIA2;for(var i=0;i<2;i++)FIG.hand(g,p.h[i][0],p.h[i][1],{haut:dok?FIG.HAUT:A.HAUT,nagel:dok?null:A.ROT[1],klein:!dok,seite:i?1:-1,w:p.w&&p.w[i],griff:griffe?griffe[i]:griffVon(p.h[i])})}
// Beide stehen vor und nach der Szene am Tisch (kh-tisch.js) oder anderswo: wer = 'doktor' | 'valeria', p = {x, fy, dir, pose, ph}, t = Uhr. → false, solange nichts geladen ist
var STEHT={};
function steht(g,wer,p,t){if(!FIG)return false;var dok=wer==='doktor',A=root.L4VALERIA2,q=STEHT[wer]||(STEHT[wer]=puppe(0,0)),geht=p.pose==='gehen',s=geht?sin(p.ph):0,i,H=null,G=[null,null];if(!A._mit){A._mit=1;A.mit(U.leinwand);FIG.mit(U.leinwand)}
 q.x=p.x;q.fy=p.fy;q.hoch=p.hoch||0;q.vx=q.vy=q.senk=q.kx=q.ky=0;q.kw=0;q.neig=0;q.geht=geht;q.ph=p.ph/1.1;q.blut=[];q.mi=p.mi||'ruhe';var x=p.x,y=p.fy+q.hoch,d=p.dir<0?-1:1;
 if(dok){q.h=[[x-11+s*3,y-14],[x+11+s*2,y-26]];if(p.pose==='hammer'||p.pose==='winken'){var w=sin(t*(p.pose==='hammer'?10:12));q.h[1]=[x+13+w*2,y-54-w*2];G[1]=-1.4+w*.2;H=[q.h[1],.15+w*.25];q.mi='auf'}else{G[1]=-1.2;H=[q.h[1],.45+s*.05]}if(p.pose==='schauen')q.kw=.12*d}
 else{q.h=[[x-8,y-18.7],[x+7.5,y-18.7]];if(geht)q.h=[[x-7.5-s*2.6,y-19],[x+7-s*2.6,y-19]];if(p.pose==='winken')q.h[1]=[x+12+sin(t*12)*1.6,y-42];if(p.pose==='schauen'){q.mi='rollen'}}
 g.imageSmoothingEnabled=false;if(dok)koerperD(g,q,t,0);else koerperV(g,q,t);if(H)setz(g,W.hammer(),H[0][0],H[0][1],H[1]);armeNeu(g,q,dok);if(q.nach){q.nach(g);q.nach=null}haendeNeu(g,q,dok,G);return true}
function kopfOben(p){return p===Z.V?p.fy-51+p.senk:p.fy-62+p.senk}
function doktorHinten(g){if(FIG)return koerperD(g,Z.D,Z.uhr,Z.voll);var d=Z.D,sw=Z.voll?sin(Z.uhr*2.1)*1.6:0,x=d.x+sw,y=d.fy+d.senk+(d.geht?-abs(sin(d.ph))*1.4:sin(Z.uhr*2)*.4),t=DAT,i;g.imageSmoothingEnabled=false;
 g.save();g.translate(rund(x),rund(y-14));g.rotate(d.neig);g.drawImage(PNG,0,0,t.tw,t.th,-t.kittel[0],14-t.kittel[1],t.tw,t.th);for(i=0;i<d.blut.length;i++)R(g,d.blut[i][0],d.blut[i][1],d.blut[i][2],d.blut[i][3],BLUT[1+(i&1)]);g.restore();
 var hx=x+sin(d.neig)*31+d.kx,hy=y-14-cos(d.neig)*31+d.ky,mi=d.mi;if(mi==='ruhe'&&Z.voll)mi='voll';if(mi==='ruhe'&&(Z.uhr%3.7)<.13)mi='zu';d.kopf=[hx,hy-10];
 g.save();g.translate(rund(hx),rund(hy));g.rotate(d.neig+d.kw+(Z.voll?sin(Z.uhr*3.3)*.09:0));g.drawImage(PNG,(1+max(0,t.mienen.indexOf(mi)))*t.tw,0,t.tw,t.th,-t.kopf[0],45-t.kopf[1],t.tw,t.th);g.restore();
 d.s=[[x+sin(d.neig)*28-8,y-14-cos(d.neig)*28],[x+sin(d.neig)*28+7,y-14-cos(d.neig)*28]]}
function valeriaHinten(g){if(FIG)return koerperV(g,Z.V,Z.uhr);var v=Z.V,A=root.L4VALERIA2,m=A.MASS,x=v.x,y=v.fy+v.senk+(v.geht?-abs(sin(v.ph))*.9:sin(Z.uhr*1.8)*.3),mi=v.mi;function t(c,px,py,w,zy){g.save();g.translate(px,py);if(w)g.rotate(w);g.scale(m,m);g.drawImage(c,-A.OX,-A.OY-(zy||0));g.restore()}
 g.imageSmoothingEnabled=false;x=rund(x/m)*m;y=rund(y/m)*m;R(g,v.x-9,v.fy-1,18,3,'rgba(0,0,0,.35)');if(mi==='ruhe'&&(Z.uhr%4.3)<.14)mi='lider';t(A.unten(v.geht?flo(v.ph*1.1)%8:8),x,y);t(A.rumpf(),x,y);t(A.kopf(mi),x+v.kx,y+v.ky-58*m,v.kw,-58);v.nach=function(g2){g=g2;t(A.bueste(),x,y);t(A.locken(),x+v.kx,y+v.ky-58*m,v.kw,-58)};
 v.s=[[x-7.5*m,y-54*m],[x+6.5*m,y-54*m]];v.kopf=[x+v.kx,y-68*m];v.da2=1}
function armeD(g,nur){var d=Z.D;if(FIG)return armeNeu(g,d,true,nur);if(!d.s)return;for(var i=0;i<2;i++)if(nur==null||nur===i)arm(g,d.s[i],d.h[i],15,i?-1:1,4,KITTEL,HAUTD,.52,1,RAND)}
function armeV(g){var v=Z.V,A=root.L4VALERIA2;if(FIG)armeNeu(g,v,false);else if(!v.s)return;else for(var i=0;i<2;i++)arm(g,v.s[i],v.h[i],11.5,i?-1:1,3,A.KLEID,A.HAUT,.2,A.MASS,A.RAND);if(v.nach){g.save();g.beginPath();g.rect(E.X0-80,120,400,v.fy<274?E.OBEN-120:220);g.clip();v.nach(g);g.restore()}}
function haendeV(g){if(FIG)return haendeNeu(g,Z.V,false);var A=root.L4VALERIA2;for(var i=0;i<2;i++)faust(g,Z.V.h[i][0],Z.V.h[i][1],A.HAUT,A.MASS,A.RAND,A.ROT[1])}
function haendeD(g){if(FIG)return haendeNeu(g,Z.D,true);for(var i=0;i<2;i++)faust(g,Z.D.h[i][0],Z.D.h[i][1],HAUTD,1,RAND)}

// ══════ Ebenen ══════
function hinten(g){if(!Z||!Z.an)return;if(Z.V.da&&Z.V.fy<274)valeriaHinten(g);g.save();g.beginPath();g.rect(E.X0-60,90,320,E.OBEN+6-90);g.clip();doktorHinten(g);if(Z.weg){armeD(g);haendeD(g)}g.restore()}
function vorn(g){if(!Z||!Z.an)return;var i,p,t=Z.uhr;g.imageSmoothingEnabled=false;
 if(Z.ecke)ecke(g);Z.beulen.forEach(beule);if(Z.bart)for(i=0;i<9;i++)R(g,Z.bart.x-4+i,Z.bart.y-3+(i&1),1,4+hs(i,5)*4,i&1?'#efece2':'#bdb8aa');Z.ratten.forEach(function(r){if(r.y<290)ratteMalen(g,r)});
 var eng=FIG&&Z.V.da&&Z.V.fy<266&&!Z.weg&&abs(Z.V.x-Z.D.x)<24;if(eng){armeV(g);haendeV(g);g.save();g.beginPath();g.rect(E.X0-60,90,320,E.OBEN+6-90);g.clip();doktorHinten(g);g.restore()}      // stehen beide dicht beieinander, ist sie ganz hinter ihm, nicht halb
 if(!Z.weg)armeD(g);if(Z.V.da&&!eng){if(Z.V.fy>=274)valeriaHinten(g);armeV(g)}
 for(i=0;i<Z.dinge.length;i++){p=Z.dinge[i];if(p.male)p.male(g,p);else if(p.s)setz(g,p.s(),p.x,p.y,p.w,p.sx)}
 if(!Z.weg)haendeD(g);if(Z.daumen&&!Z.weg){oval(g,Z.D.h[0][0]+2,Z.D.h[0][1]-4,4,4,O);oval(g,Z.D.h[0][0]+2,Z.D.h[0][1]-4,3,3,sin(t*9)>0?'#d8483c':'#e86a58')}if(Z.V.da&&!eng)haendeV(g);if(Z.watsche&&FIG)FIG.hand(g,Z.watsche.x,Z.watsche.y,{haut:hautT(Z.haut2),w:-1.9,seite:1});else if(Z.watsche)faust(g,Z.watsche.x,Z.watsche.y,hautT(Z.haut),1,RAND);
 Z.ratten.forEach(function(r){if(r.y>=290)ratteMalen(g,r)});
 for(i=0;i<Z.fx.length;i++){p=Z.fx[i];if(p.wolke){var a=p.l/p.l0;g.globalAlpha=min(.75,a);oval(g,p.x,p.y,p.r,p.r*.7,p.c);g.globalAlpha=1}else if(p.text){g.font='10px '+SCHR;g.textAlign='center';g.fillStyle=O;g.fillText(p.text,p.x+1,p.y+1);g.fillStyle=p.c;g.fillText(p.text,p.x,p.y)}else R(g,p.x,p.y,p.r,p.r,p.c)}
 for(i=0;i<Z.fliegen;i++){var fx=E.X0+70+sin(t*(1.3+i*.4)+i*2)*(46+i*14),fy=236+sin(t*(2.7+i*.5)+i)*13;R(g,fx,fy,2,1,'#0d0b09');R(g,fx+(flo(t*24+i)&1),fy-1,1,1,'#9aa4a6')}
 if(!Z.kino&&sin(t*1.7)>.72){R(g,E.X0+46+rund(sin(t*13)),E.FY-20,1,3,'#d8b48a')}      // Im Eimer winkt noch jemand
 function beule(b){var a=b.a,k=min(1,(t-b.t)*3.2),q=kopf(a);if(!a.da)return;var h=rund(k*b.g+(t-b.t<1.2?sin((t-b.t)*18)*1.2*(1-(t-b.t)/1.2):0));oval(g,q.x-4,q.y-2,3,2,'#b04a40');oval(g,q.x-4-h/2,q.y-3-h/3,max(2,h*.8),max(2,h*.7),'#d9705f');R(g,q.x-5-h/2,q.y-4-h/2,2,1,'#f6b8a4');
  if(t-b.t<3.2)for(var j=0;j<4;j++){var w=t*4+j*1.57,sx=q.x-6+cos(w)*12,sy=q.y-13-h+sin(w)*3;R(g,sx-1,sy,3,1,'#f4d37a');R(g,sx,sy-1,1,3,'#fff3b0')}}}
// Die abgesägte Tischecke: Lücke in der Platte, das Stück liegt auf dem Boden
function ecke(g){var e=Z.ecke,v=min(1,(Z.uhr-e.t)*2.4),y=lerp(e.y,E.FY+10,v*v);R(g,e.x,e.y-26,16,32,'#0c0807');R(g,e.x,e.y-26,1,32,'#d8b884');R(g,e.x+15,e.y-26,1,32,'#b89460');g.save();g.translate(e.x+8,rund(y));g.rotate(v*1.57);R(g,-9,-8,18,16,O);R(g,-8,-7,16,14,HOLZ[1]);R(g,-8,-7,16,2,HOLZ[0]);R(g,-8,-1,16,1,HOLZ[2]);R(g,-8,-7,2,14,'#d8b884');g.restore()}
function kopf(a){var b=a.vor||a.nach,k=b&&b.k||1;if(b&&b.kopf)return{x:a.x+b.kopf[0],y:E.AY+b.kopf[1],k:1};return{x:a.x-37*k,y:E.AY-13*k,k:k}}
function ratteMalen(g,r){setz(g,W.ratte(r.nagt?2:r.steht?0:flo(Z.uhr*12+r.x)&1),r.x,r.y,0,r.d<0?-1:0);if(r.nagt&&(flo(Z.uhr*9)&1))R(g,r.x+r.d*11,r.y-3,1,1,BLUT[1]);if(r.fahne){R(g,r.x-1,r.y-24,1,16,HOLZ[2]);R(g,r.x-(r.d>0?9:-1),r.y-24+(flo(Z.uhr*5)&1),8,6,'#17120f');R(g,r.x-(r.d>0?6:-4),r.y-22+(flo(Z.uhr*5)&1),2,2,'#e8dcc0')}}
var LICHT=null;
function licht(g){if(!Z||!Z.an)return;var c=K.kamera(),w=c.cw/c.z,h=c.ch/c.z,x=c.x-w/2,y=c.y-h/2,i,t=Z.uhr;
 if(!LICHT){LICHT=U.leinwand(96,96);var q=LICHT.getContext('2d');for(i=0;i<96;i++)for(var j=0;j<96;j++){var d=Math.hypot((j-48)/44,(i-50)/40),a=d<.72?0:d<.86?.16:d<1?.34:d<1.12?.5:.62;if(a){q.fillStyle='rgba(8,5,8,'+a+')';q.fillRect(j,i,1,1)}}}
 var lx=E.X0+98+sin(t*.9)*3,bw=290,bh=230,x0=lx-bw/2,y0=236-bh/2;g.imageSmoothingEnabled=false;g.drawImage(LICHT,x0,y0,bw,bh);g.fillStyle='rgba(8,5,8,.62)';
 if(x<x0)g.fillRect(x,y,x0-x,h);if(x+w>x0+bw)g.fillRect(x0+bw,y,x+w-x0-bw,h);if(y<y0)g.fillRect(max(x,x0),y,min(w,bw),y0-y);if(y+h>y0+bh)g.fillRect(max(x,x0),y0+bh,min(w,bw),y+h-y0-bh);
 if(Z.kino)kinoZeigen(g);
 for(i=0;i<Z.linse.length;i++){var p=Z.linse[i],al=min(1,p.l/1.2);g.globalAlpha=al*.86;oval(g,p.x,p.y,p.r,p.r*.85,BLUT[2]);oval(g,p.x-p.r*.2,p.y-p.r*.2,p.r*.5,p.r*.4,BLUT[1]);R(g,p.x-1,p.y,max(2,p.r*.35),p.r+p.lauf,BLUT[2]);R(g,p.x-p.r*.5,p.y-p.r*.5,max(1,p.r*.25),max(1,p.r*.2),'#f0a090');g.globalAlpha=1}}

// ══════ Kino ══════ Z.kino = {n, t, d, o, …}; gemalt in eine Leinwand, je Bild einmal
var PC=null,BG={},SPR={};
function kino(n,d,o){Z.kino={n:n,t:0,d:d,o:o||{},x:E.X0+100-KW/2,y:167,mal:-1,rueck:0,teile:[]};root.L4KHPOSSE.gesehen[n]=1}
function kinoZeigen(g){var k=Z.kino,b,x=k.x,y=k.y,auf=min(1,k.t/.14,(k.d-k.t)/.14),h;if(!PC)PC=U.leinwand(KW,KH);b=PC.getContext('2d');var nr=flo(k.t*18);if(nr!==k.mal){k.mal=nr;b.imageSmoothingEnabled=false;b.setTransform(1,0,0,1,0,0);KINO[k.n](b,k.t,k.o,k)}
 var rx=k.rueck?rund((Math.random()-.5)*k.rueck):0,ry=k.rueck?rund((Math.random()-.5)*k.rueck):0;h=max(2,rund(KH*max(0,auf)));y+=rund((KH-h)/2);
 g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x-3,y+2,KW+10,h+6);R(g,x-5,y-5,KW+10,h+10,O);R(g,x-4,y-4,KW+8,h+8,HOLZ[2]);R(g,x-4,y-4,KW+8,1,HOLZ[0]);R(g,x-1,y-1,KW+2,h+2,O);g.imageSmoothingEnabled=false;g.save();g.beginPath();g.rect(x,y,KW,h);g.clip();R(g,x,y,KW,h,'#120c08');g.drawImage(PC,x+rx,k.y+ry);
 if(TEXT[k.n]&&auf>=1)TEXT[k.n](g,k.t,k.o,x+rx,k.y+ry);g.restore();for(var i=0;i<4;i++)R(g,x+(i&1?KW-1:-3),y+(i>1?h-1:-3),4,4,EISEN[2])}
function schrift(g,s,x,y,gr,c,al,w){g.save();g.translate(x,y);if(w)g.rotate(w);g.font=gr+'px '+SCHR;g.textAlign=al||'center';g.textBaseline='middle';g.fillStyle=c;g.fillText(s,0,0);g.restore()}
function grund(n){if(BG[n])return BG[n];var c=U.leinwand(KW,KH),g=c.getContext('2d'),x,y,i,h;BG[n]=c;
 if(n==='raum'){R(g,0,0,KW,KH,'#2c3733');for(y=0,i=0;y<KH;y+=11,i++)for(x=-(i&1)*12;x<KW;x+=24){h=hs(x+3,y+7);R(g,x,y,23,10,h>.7?'#43514a':h>.35?'#394540':'#34403b');R(g,x,y,23,1,h>.5?'#4d5c54':'#414e48');if(h>.88)R(g,x+5,y+4,6,1,'#252e2a')}
  for(i=0;i<9;i++){x=hs(i,1)*KW;y=hs(i,2)*70;h=1+hs(i,3)*4;oval(g,x,y,h,h*.7,'#6e1d18');if(i%2)R(g,x,y,1,6+hs(i,4)*18,'#6e1d18')}
  [[4,44,62],[176,40,56]].forEach(function(b,q){R(g,b[0],b[1],b[2],4,HOLZ[1]);R(g,b[0],b[1],b[2],1,HOLZ[0]);R(g,b[0],b[1]+4,b[2],2,HOLZ[3]);for(var j=0;j<4;j++){var jx=b[0]+3+j*14,jh=13+hs(j,q)*9;R(g,jx-1,b[1]-jh-1,12,jh+1,O);R(g,jx,b[1]-jh,10,jh,['#5c7d5a','#7a6a3a','#4f7a80','#7a4a3a'][(j+q)%4]);R(g,jx+1,b[1]-jh+1,2,jh-3,'#a8c8a0');R(g,jx,b[1]-jh-2,10,3,HOLZ[2]);if(j%2){oval(g,jx+5,b[1]-6,3,3,'#f2ecd6');R(g,jx+5,b[1]-7,2,2,'#2d6a8a')}else{R(g,jx+4,b[1]-9,2,6,'#e0b48c');R(g,jx+4,b[1]-9,2,1,'#b8382f')}}})}
 else{R(g,0,0,KW,KH,HOLZ[1]);for(i=0;i<7;i++){y=i*20;R(g,0,y,KW,1,HOLZ[3]);R(g,0,y+1,KW,1,HOLZ[0]);for(x=0;x<16;x++)R(g,hs(i,x)*KW,y+3+hs(x,i)*14,10+hs(x,i+9)*30,1,hs(x+i,4)>.5?'#6b4d34':'#83633f')}for(i=0;i<16;i++){x=hs(i,31)*KW;y=hs(i,32)*KH;R(g,x,y,2+hs(i,33)*12,1,HOLZ[3]);R(g,x,y+1,2+hs(i,33)*12,1,HOLZ[0])}for(i=0;i<10;i++){oval(g,hs(i,41)*KW,hs(i,42)*KH,4+hs(i,43)*13,2+hs(i,44)*6,i%3?'#5e2a20':'#6e2621')}}
 return c}
function buest(g,wer,mi,x,y){if(PNG2&&wer==='doktor'){g.drawImage(PNG2,max(0,DAT.doktor.indexOf(mi))*160,0,160,104,rund(x),rund(y)-4,160,104);return}var L=DAT[wer],i=max(0,L.indexOf(mi));g.drawImage(PNG,i*DAT.bw,DAT.th+(wer==='doktor'?0:DAT.bh),DAT.bw,DAT.bh,rund(x),rund(y),DAT.bw,DAT.bh)}
// Große Faust um einen waagrechten Griff: Handrücken, vier Finger mit Gelenken, Daumen
function gross(g,x,y,T,nagel,kl,seite){if(FIG)return FIG.gross(g,x,y,T,nagel,kl,seite);var i,b=kl?6:7,h=kl?17:20,n;x=rund(x);y=rund(y);R(g,x-2*b-2,y-9,4*b+5,12,O);R(g,x-2*b-1,y-8,4*b+3,10,T[1]);R(g,x-2*b-1,y-8,4*b+3,2,T[0]);
 for(i=0;i<4;i++){n=x-2*b+i*b;var hh=h-(i===3?3:i===0?1:0);R(g,n-1,y-3,b+2,hh+1,O);R(g,n,y-4,b,hh,T[1]);R(g,n,y-4,1,hh-1,T[0]);R(g,n+b-1,y-4,1,hh,T[2]);R(g,n+1,y+3,b-2,1,T[2]);R(g,n+1,y+9,b-2,1,T[2]);R(g,n,y+hh-5,b,1,T[2]);if(nagel)R(g,n+1,y+hh-8,b-2,4,nagel)}}
function aermel(g,x,y,x1,y1,b,T,rand){if(FIG){var aus=function(a,c){return a<4||a>KW-4||c<0||c>KH};if(aus(x,y)&&!aus(x1,y1))return FIG.aermel(g,x1,y1,x,y,b,T);return FIG.aermel(g,x,y,x1,y1,b,T)}var n=Math.ceil(Math.hypot(x1-x,y1-y)/2);for(var p=0;p<2;p++)for(var i=0;i<=n;i++){var a=lerp(x,x1,i/n),c=lerp(y,y1,i/n);if(!p)R(g,a-b/2-1,c-b/2-1,b+2,b+2,rand||O);else{R(g,a-b/2,c-b/2,b,b,T[1]);R(g,a-b/2,c-b/2,3,b,T[0]);R(g,a+b/2-3,c-b/2,3,b,T[2])}}}
function flaschenbild(l){var n='fl'+l;return SPR[n]||(SPR[n]=stueck('gr-'+n,40,84,19,4,function(P){P(14,2,11,5,'#8a6644');P(15,7,9,20,'#6f9a64');P(15,7,2,20,'#a8cca0');P(12,27,15,3,'#5c8652');P(8,30,23,3,'#5c8652');P(5,33,29,48,'#4a7344');for(var y=33;y<81;y++)if(y-33<l*48)P(7,y,25,1,y%2?'#a86ac0':'#9a5cb4');P(7,33,3,46,'#8fb884');P(7,45,25,24,'#efe0b3');P(7,45,25,1,'#fff3c4');P(7,68,25,1,'#a89870')}))}
function hautT(c){return[misch(c,'#ffffff',.28),c,misch(c,'#3a1a10',.22),misch(c,'#2a100a',.45)]}
// Glied quer durchs Bild: links geht es zum Mann, rechts Hand oder Fuß. T Hauttöne, dy Versatz
function glied(g,x0,x1,cy,d,T,o){if(FIG)return FIG.glied(g,x0,x1,cy,d,T,o);var x,y,h=d/2,ende=x1-(o.ende?50:0);for(x=x0;x<ende;x++){var w=rund(h*(1+.09*sin((x-x0)*.031+1))),yy=cy;R(g,x,yy-w-1,1,w*2+2,O);R(g,x,yy-w,1,w*2,T[1]);R(g,x,yy-w,1,rund(w*.34),T[0]);R(g,x,yy+rund(w*.35),1,rund(w*.35),T[2]);R(g,x,yy+rund(w*.7),1,w-rund(w*.7),T[3])}
 for(x=0;x<(o.bein?40:14);x++){var hx=x0+hs(x,3)*(ende-x0),hy=cy-h*.8+hs(x,4)*h*1.4;R(g,hx,hy,1,3,T[3]);R(g,hx+1,hy+3,1,1,T[3])}
 if(o.ende){var z=o.zuck||0;if(o.bein){R(g,ende-2,cy-h*.75,26,h*1.5,O);R(g,ende-2,cy-h*.75+1,26,h*1.5-2,T[1]);R(g,ende-2,cy+h*.3,26,h*.4,T[2]);for(y=0;y<h*2.4;y++){var fv=y/(h*2.4),fw_=rund(18+13*(1-weich(fv/.55))+5*sin(klemm((fv-.7)/.3,0,1)*PI)-(fv>.94?5:0)),fx_=ende+15+(fv>.3&&fv<.75?2:0);R(g,fx_-1,cy-h*1.6+z+y,fw_+2,1,O);R(g,fx_,cy-h*1.6+z+y,fw_,1,T[1]);R(g,fx_,cy-h*1.6+z+y,5,1,T[2]);R(g,fx_+fw_-4,cy-h*1.6+z+y,4,1,T[0])}for(x=0;x<5;x++){var tz=(x&1?z:-z)*.6;R(g,ende+15+x*6,cy-h*1.6-8+(x?x*1.5:-3)+z+tz,6,12,O);R(g,ende+16+x*6,cy-h*1.6-7+(x?x*1.5:-3)+z+tz,4,11,T[1]);R(g,ende+17+x*6,cy-h*1.6-6+(x?x*1.5:-3)+z+tz,2,3,'#e8d8b8')}}
  else{R(g,ende-2,cy-h*.6,14,h*1.2,O);R(g,ende-2,cy-h*.6+1,14,h*1.2-2,T[1]);R(g,ende-2,cy+h*.2,14,h*.35,T[2]);R(g,ende+10,cy-h*.85,24,h*1.7,O);R(g,ende+11,cy-h*.85+1,22,h*1.7-2,T[1]);R(g,ende+11,cy+h*.35,22,h*.45,T[2]);for(x=0;x<4;x++){var fl=13+[2,5,4,0][x]+(x&1?z:-z);R(g,ende+32,cy-h*.85+x*h*.42,fl+1,h*.42+1,O);R(g,ende+32,cy-h*.85+x*h*.42+1,fl,h*.42-1,T[1]);R(g,ende+32,cy-h*.85+x*h*.42+h*.3,fl,1,T[2]);R(g,ende+29+fl,cy-h*.85+x*h*.42+1,3,h*.2,'#e8d8b8')}R(g,ende+12,cy-h*1.25-z,8,h*.6,O);R(g,ende+13,cy-h*1.25+1-z,6,h*.6,T[1])}}}
function spritz(k,x,y,n,v,c){for(var i=0;i<n&&k.teile.length<70;i++)k.teile.push([x,y,(Math.random()-.5)*v,-Math.random()*v,c||BLUT[flo(Math.random()*3)],1+flo(Math.random()*3)])}
function teileMalen(g,k){for(var i=k.teile.length-1;i>=0;i--){var p=k.teile[i];p[0]+=p[2]/18;p[1]+=p[3]/18;p[3]+=11;if(p[1]>KH){k.teile.splice(i,1);continue}R(g,p[0],p[1],p[5],p[5],p[4])}}
var KINO={
 trink:function(g,t,o,k){var schluck=t>.5&&t<k.d-1,w=schluck?1.95+sin(t*8)*.05:lerp(.35,1.95,weich(t/.5)),l=klemm(1-(t-.6)/(k.d-1.7),0,1),nach=t>k.d-1;if(nach)w=lerp(1.95,2.6,weich((t-k.d+1)/.4));g.drawImage(grund('raum'),0,0);
  var by=46+(schluck?sin(t*8)*1.5:0);buest(g,'doktor',nach?'dumm2':t<.4?'grinst':'dumm',36,by);
  var ro=1-l;if(ro>.15){oval(g,116,by+51,4+ro*4,3+ro*3,'#d2453c');R(g,113,by+48,3,2,'#f4a090');g.globalAlpha=ro*.6;oval(g,95,by+48,8,4,'#d9604e');oval(g,139,by+48,7,4,'#c04a3c');g.globalAlpha=1}
  if(schluck){var h=(t*4)%1;oval(g,115,by+72+h*9,5,3,'#c99d7a')}
  var mx=nach?160:lerp(168,121,weich(t/.5)),my=nach?90:lerp(96,by+62,weich(t/.5));setz(g,flaschenbild([0,.2,.4,.6,.8,1][Math.ceil(l*5)]),mx,my,-w,0);
  var hx=mx+sin(w)*50,hy=my+cos(w)*50;aermel(g,hx+8,hy+8,214,150,26,KITTEL);gross(g,hx,hy,HAUTD);
  if(schluck&&(flo(t*9)&1))spritz(k,122,by+68,1,26,'#a86ac0');teileMalen(g,k);
  if(nach)for(var i=0;i<4;i++){var q=(t*1.1+i*.27)%1;oval(g,80+i*22+sin(t*3+i)*5,60-q*46,2+q*3,2+q*3,'#c8a0d8');R(g,80+i*22+sin(t*3+i)*5-1,59-q*46,1,1,'#ffffff')}},
 daumen:function(g,t,o,k){g.drawImage(grund('tisch'),0,0);var hit=t>.62,s=hit?min(1,(t-.62)*3):0,puls=hit?1+.13*sin(t*13):1,T=HAUTD,i;
  aermel(g,-8,118,46,100,40,KITTEL);if(!FIG){R(g,44,70,56,44,O);R(g,45,71,54,42,T[1]);R(g,45,71,54,8,T[0]);R(g,45,102,54,11,T[2]);for(i=0;i<4;i++){R(g,96,72+i*11,44-abs(i-1)*5,11,O);R(g,96,73+i*11,43-abs(i-1)*5,9,T[1]);R(g,96,73+i*11,43-abs(i-1)*5,2,T[0]);R(g,96+34-abs(i-1)*5,75+i*11,7,5,'#f2dcc4');R(g,112,73+i*11,1,9,T[2])}}
  var r=11+s*17*puls,cx=104+s*6,cy=54-s*6,c=misch(T[1],'#d23a30',s*.85);if(FIG)FIG.flach(g,T,cx-4,cy+3,function(q){return misch(q,'#d23a30',s*.45)});else{strich(g,76,76,cx-6,cy+4,16+s*4,O);strich(g,76,76,cx-6,cy+4,14+s*4,misch(T[1],'#d23a30',s*.4))}oval(g,cx,cy,r+1,r*.72+1,O);oval(g,cx,cy,r,r*.72,c);oval(g,cx-r*.3,cy-r*.3,r*.45,r*.2,misch(c,'#ffffff',.4));R(g,cx+r*.3,cy-r*.25,r*.5,r*.42,s>.4?'#4a2a5a':'#f2dcc4');
  if(hit)for(i=0;i<8;i++){var w=i*.785+t*.6,a=r+9+((t*30+i*4)%9);strich(g,cx+cos(w)*a,cy+sin(w)*a*.8,cx+cos(w)*(a+7),cy+sin(w)*(a+7)*.8,2,'#f4d37a')}
  var hy=t<.62?-60+sin(min(1,t/.42)*1.5)*(-12)+(t>.42?(t-.42)/.2*98:0):lerp(36,-70,weich((t-.8)/.5));g.save();g.translate(112,hy);R(g,-36,-34,72,40,O);R(g,-34,-32,68,36,HOLZ[1]);R(g,-34,-32,68,7,HOLZ[0]);R(g,-34,-4,68,8,HOLZ[2]);for(i=0;i<4;i++)R(g,-28+i*15,-22+i*4,11,1,HOLZ[2]);R(g,-20,-14,13,8,BLUT[2]);R(g,36,-20,90,13,O);R(g,36,-19,90,11,HOLZ[1]);R(g,36,-19,90,3,HOLZ[0]);g.restore();
  if(hit&&!k.h){k.h=1;k.rueck=9;ton('daumen');ton('knack',{laut:.4,hoch:1.3});spritz(k,cx,cy,10,120)}if(k.h&&t>.9)k.rueck=0;teileMalen(g,k)},
 schuh:function(g,t,o,k){g.drawImage(grund('raum'),0,0);var i,y=74+sin(t*3)*2,q;for(i=0;i<9;i++){q=(t*.55+i/9)%1;g.globalAlpha=.55*(1-q);oval(g,84+i*9+sin(t*2+i*2)*9,66-q*66,7+q*9,5+q*6,i%2?'#8fae3e':'#6c8a34');g.globalAlpha=1}
  for(var px=0;px<2;px++)for(i=0;i<116;i++){var so=y+6+34*weich(i/74),ob=i<30?y-30+i*.12:i<64?y-26+(i-30)*1.18:y+14+(i-64)*.2+(i>98?(i-98)*(i-98)*.05:0),cx=54+i;if(!px){R(g,cx,ob-2,1,so-ob+8,O);continue}
   R(g,cx,ob,1,so-ob+3,'#c0202c');R(g,cx,ob,1,3,'#ff5a64');R(g,cx,so-2,1,4,'#8a1620');R(g,cx,so+2,1,3,'#3a060c');if(i>5&&i<60){var tiefe=i<30?y-19+i*.1:y-16+(i-30)*.98;R(g,cx,ob+2,1,max(1,tiefe-ob),'#2a0408')}}
  for(i=0;i<44;i++){R(g,53+i*.12,y+8+i,14-i*.2,1,O);R(g,54+i*.12,y+8+i,12-i*.2,1,'#8a1620');R(g,54+i*.12,y+8+i,3,1,'#c0202c')}R(g,57,y+50,10,3,O);R(g,142,y+24,9,7,'#3a060c');R(g,143,y+25,7,5,'#e9c5a3');for(i=0;i<5;i++)R(g,96+i*10,y+20+(i&1)*4,4,1,'#6a0c16');for(i=0;i<3;i++)strich(g,76+i*13,y-32-i*2,70+i*16+sin(t*4+i)*4,y-50,1,'#c8dc80')
  aermel(g,2,150,44,y+22,26,KITTEL);gross(g,54,y+14,HAUTD);
  var f=t<1.35?[150+cos(t*7)*30,28+sin(t*9)*12]:[128,min(132,34+(t-1.35)*(t-1.35)*330)];if(t<1.35){R(g,f[0]-2,f[1],6,3,'#17120f');R(g,f[0]-3+(flo(t*30)&1)*3,f[1]-3,4,3,'#c8d4d8')}else{R(g,f[0]-2,f[1],6,3,'#17120f');for(i=0;i<3;i++)R(g,f[0]-1+i*2,f[1]-3,1,3,'#17120f');if(!k.h){k.h=1;ton('plopp',{hoch:1.8,laut:.4})}}},
 rechnung:function(g,t){g.drawImage(grund('tisch'),0,0);var h=min(126,18+t*78),i;R(g,41,5,150,h+3,'rgba(0,0,0,.4)');R(g,38,2,152,h+2,O);R(g,39,3,150,h,'#efe0b3');for(i=0;i<h;i+=7)R(g,39,3+i,150,1,'#e6d3a0');R(g,39,3,3,h,'#cbb583');R(g,34,0,160,9,O);R(g,35,1,158,7,'#cbb583');R(g,35,1,158,2,'#fff3c4');R(g,34,h-2,160,10,O);R(g,35,h-1,158,8,'#cbb583');R(g,35,h-1,158,2,'#e6d3a0');if(h>24){oval(g,170,16,8,7,'#a8241e');oval(g,168,14,4,3,'#d2453c')}var A=root.L4VALERIA2;aermel(g,-6,60,30,14,15,A.HAUT);gross(g,40,6,A.HAUT,'#b8323a',1);aermel(g,240,60,204,14,15,A.HAUT);gross(g,192,6,A.HAUT,'#b8323a',1)},
 // o: {T Haut, bein, duo, von, bis (Tiefe 0–1), sorte 'saege'|'beil'}
 saege:function(g,t,o,k){var cy=o.duo?74:86,d=o.bein?56:44,p=lerp(o.von||0,o.bis==null?1:o.bis,klemm(t/(k.d-.25),0,1)),i,x,y,ph=t*8.6,s=sin(ph)*13,tief=cy-d/2+p*d,T=o.T,z=p>.35?sin(t*31)*2.4:0;g.drawImage(grund('tisch'),0,0);
  R(g,0,cy+d/2-2,KW,9,'rgba(0,0,0,.38)');oval(g,112,cy+d/2+12,20+p*52,5+p*13,BLUT[2]);oval(g,104,cy+d/2+10,10+p*28,2+p*6,BLUT[1]);
  glied(g,0,KW-4,cy,d,T,{ende:1,bein:o.bein,zuck:z});
  oval(g,52,cy-7,8,6,'#7a2a3a');oval(g,60,cy-7,8,6,'#7a2a3a');for(i=0;i<9;i++)R(g,46+i,cy-4+i,20-i*2,1,'#7a2a3a');R(g,43,cy-6,26,8,'#e8d8a8');
  for(i=0;i<8;i++)R(g,149,cy-d/2+2+i*d/8,2,d/16+1,'#1c1412');
  if(o.sorte==='beil'){var ab=t<.75?-1:min(1,(t-.75)*14),by=t<.75?-74-weich(t/.5)*18:lerp(-92,cy+d/2-2,ab);if(ab>=1){R(g,108,cy-d/2-1,9,d+2,BLUT[3]);R(g,110,cy-d/2,5,d,BLUT[2])}R(g,78,by-52,68,52,O);R(g,80,by-50,64,48,EISEN[1]);R(g,80,by-50,64,3,EISEN[0]);R(g,80,by-9,64,7,EISEN[0]);oval(g,133,by-40,4,4,O);for(i=0;i<6;i++)R(g,86+i*9,by-30+hs(i,2)*16,7,3,BLUT[2]);R(g,144,by-44,96,15,O);R(g,144,by-43,96,13,HOLZ[1]);R(g,144,by-43,96,4,HOLZ[0]);gross(g,186,by-40,HAUTD);if(ab>=1&&!k.h){k.h=1;k.rueck=12;ton('knack');ton('aufprall');spritz(k,112,cy,44,260);linse(4)}if(t>1.15)k.rueck=0;teileMalen(g,k);return}
  // Der Spalt: Fleisch, dann Knochen mit Mark
  var kn=[cy-7,cy+8];for(y=rund(cy-d/2-1);y<tief;y++){var b=rund(13+(tief-y)*.3);x=112;R(g,x-b-2,y,b*2+4,1,BLUT[2]);R(g,x-b,y,b*2,1,BLUT[3]);if(y>=kn[0]&&y<kn[1]){R(g,x-b-6,y,7,1,y<kn[0]+2?KNO[0]:KNO[1]);R(g,x+b,y,7,1,y<kn[0]+2?KNO[0]:KNO[1]);if(abs(y-cy)<3){R(g,x-b-4,y,4,1,'#a8483a');R(g,x+b+1,y,4,1,'#a8483a')}}}
  // Blatt, fast senkrecht, Griffe quer mit den Fäusten darum
  function X(y){return 112+(cy-y)*.16}var oy=s*.7,by=o.duo?21:25,y0=rund(by-14+oy),y1=rund((o.duo?122:134)+oy);for(y=y0;y<y1;y++){x=rund(X(y));if(y>tief&&y<cy+d/2)continue;R(g,x-12,y,24,1,O);R(g,x-10,y,20,1,EISEN[1]);R(g,x+6,y,3,1,EISEN[0]);R(g,x-4,y,1,1,EISEN[2]);if((y-y0)%5<3)R(g,x-14+((y-y0)%5),y,5,1,EISEN[2]);if(y>cy-d/2-14*p-4&&hs(y-y0,7)>.42)R(g,x-9+hs(y-y0,8)*9,y,4+hs(y-y0,9)*7,1,BLUT[1+((y-y0)&1)])}
  function griff(hy,A,nagel,seite,stoff){var hx=X(hy);R(g,hx-46,hy-6,92,13,O);R(g,hx-45,hy-5,90,11,HOLZ[1]);R(g,hx-45,hy-5,90,3,HOLZ[0]);R(g,hx-45,hy+4,90,2,HOLZ[2]);aermel(g,hx-27,hy-6*seite,hx-62,hy-64*seite,nagel?14:26,stoff);aermel(g,hx+27,hy-6*seite,hx+62,hy-64*seite,nagel?14:26,stoff);gross(g,hx-26,hy-1,A,nagel,!!nagel);gross(g,hx+26,hy-1,A,nagel,!!nagel);if(!nagel){R(g,hx-52,hy-31,5,4,BLUT[1]);R(g,hx+44,hy-28,4,3,BLUT[1])}}
  griff(by+oy,HAUTD,null,1,KITTEL);if(o.duo){var A=root.L4VALERIA2;griff(120+oy,A.HAUT,'#b8323a',-1,A.HAUT)}
  var zug=flo(ph/PI);if(zug!==k.zug){k.zug=zug;var kno=tief>kn[0]&&tief<kn[1]+4;if(zug%2===0)ton(kno?'knochen':'fleisch',{laut:.95});if(kno&&zug%5===3)ton('kreisch',{laut:.55});spritz(k,108,tief-4,kno?4:7,90,null);if(kno)spritz(k,110,tief-4,6,70,KNO[0]);if(zug%3===2)linse(1)}
  k.rueck=tief>kn[0]?2:1;for(i=0;i<5;i++){var l=(t*22+i*9)%30;if(p>.1)R(g,98+i*6,cy+d/2-2,2,min(l,8+p*22),BLUT[1])}
  if(!o.duo){setz(g,W.ratte(2),76,136,0);R(g,87,126,6,1,'#cfe6e2');R(g,87,122,1,5,'#cfe6e2');R(g,92,122,1,5,'#cfe6e2');R(g,88,124,4,2,BLUT[1]);R(g,89,127,2,5,'#cfe6e2');if((t*1.4)%1<.5)R(g,90,106+((t*2.8)%1)*16,2,3,BLUT[1])}      // Die Ratte hat ihr eigenes Glas mitgebracht
  teileMalen(g,k)},
 valeria:function(g,t,o,k){g.drawImage(grund('raum'),0,0);var A=root.L4VALERIA2,tr=t>.95,i,f=sin(t*13)*4;buest(g,'valeria',!tr?'ruhe':t<1.45?'schreck':'rollen',36,46);
  aermel(g,46,160,82,122,16,A.HAUT);if(FIG)FIG.feilhand(g,A.HAUT,'#b8323a');else{R(g,68,98,30,20,O);R(g,69,99,28,18,A.HAUT[1]);for(i=0;i<4;i++){R(g,69+i*7,86+abs(i-1.4)*2,7,17,O);R(g,70+i*7,87+abs(i-1.4)*2,5,16,A.HAUT[1]);R(g,70+i*7,86+abs(i-1.4)*2,5,6,'#b8323a');R(g,71+i*7,87+abs(i-1.4)*2,1,3,'#f08a90')}}
  aermel(g,196,160,140,112,16,A.HAUT);strich(g,78+f,90+f*.3,132+f,106,5,O);strich(g,78+f,90+f*.3,132+f,106,3,tr?EISEN[1]:EISEN[0]);gross(g,140+f,108,A.HAUT,'#b8323a',1);
  if(tr){if(!k.h){k.h=1;ton('matsch');ton('klatsch',{laut:.5});spritz(k,116,86,16,150)}for(i=0;i<11;i++){var x=88+hs(i,51)*56,y=62+hs(i,52)*46,r=1+hs(i,53)*4;if(abs(x-116)<9&&abs(y-95)<10)continue;oval(g,x,y,r,r*.8,BLUT[1+(i&1)]);if(i%2)R(g,x,y,2,min(24,(t-.95)*(6+hs(i,54)*16)),BLUT[1])}}else{k.fe=k.fe||0;if(flo(t*4)!==k.fe){k.fe=flo(t*4);ton('faden',{laut:.3,hoch:1.5})}}teileMalen(g,k)},
 ratte:function(g,t,o,k){g.drawImage(grund('tisch'),0,0);var n=sin(t*22),i,T=o.T;glied(g,118,KW+20,100,30,T,{});oval(g,120,100,7,15,BLUT[2]);oval(g,118,100,4,9,BLUT[1]);oval(g,117,100,3,5,KNO[0]);oval(g,150,86,9,7,BLUT[2]);R(g,146,82,6,3,KNO[1]);
  var y=n*1.4;oval(g,46,104,42,30,O);oval(g,46,104,40,28,'#6e645c');oval(g,40,94,30,14,'#857a70');oval(g,88,86+y,27,21,O);oval(g,88,86+y,25,19,'#7a7068');oval(g,84,79+y,17,8,'#92887c');oval(g,108,95+y,12,9,O);oval(g,108,95+y,10,7,'#92887c');oval(g,118,92+y,4,3,'#e2868c');[[70,64],[90,60]].forEach(function(e){oval(g,e[0],e[1]+y,10,11,O);oval(g,e[0],e[1]+y,8,9,'#8a8076');oval(g,e[0]+1,e[1]+1+y,5,6,'#d89a9c')});oval(g,96,82+y,5,5,'#120c0a');R(g,97,79+y,2,2,'#ffffff');R(g,92,74+y,9,2,'#4a423c');for(i=0;i<3;i++){strich(g,112,96+y+i*2,132,90+y+i*7,1,'#d8d0c4')}
  R(g,106,102+y,4,7+(n>0?2:0),'#f6efd8');R(g,111,102+y,4,7+(n>0?2:0),'#f6efd8');
  for(i=0;i<16;i++)R(g,62+i,104+i*1.3,30-i,2,i%4<2?'#f3f0e6':'#c0202c');R(g,60,100,34,5,'#f3f0e6');      // Serviette
  strich(g,100,124,136,108+n*2,4,O);strich(g,100,124,136,108+n*2,2,EISEN[0]);oval(g,98,125,6,5,'#d89a9c');strich(g,64,126,72,92,4,O);strich(g,64,126,72,92,2,EISEN[0]);for(i=0;i<3;i++)R(g,68+i*4,84,2,9,EISEN[0]);oval(g,64,126,6,5,'#d89a9c');
  if(flo(t*7)!==k.nn){k.nn=flo(t*7);if(k.nn%4===0)ton('nagen');spritz(k,118,98,2,50)}teileMalen(g,k)},
 naht:function(g,t,o,k){g.drawImage(grund('tisch'),0,0);var cy=78,d=o.bein?54:44,dy=o.schief?9:0,p=klemm(t/(k.d-.4),0,1),i,n=flo(p*8),x=116;glied(g,0,x,cy,d,o.T,{bein:o.bein});glied(g,x,KW-4,cy+dy,d,o.T2,{ende:1,bein:o.bein,zuck:n>5?sin(t*17)*2:0});
  for(i=0;i<d;i++)R(g,x-2+(hs(i,61)*3|0),cy-d/2+i+dy/2,3+(hs(i,62)*2|0),1,BLUT[2+(i&1)]);
  function nahtY(j){return cy-d/2+5+j*(d-8)/7+dy/2}
  if(o.sorte==='naegel'){for(i=0;i<=min(7,n);i++){var tf=i<n?1:0,ny=nahtY(i),nx=x+(i&1?9:-9);R(g,nx-5,ny-3-(tf?0:9),11,4,O);R(g,nx-4,ny-2-(tf?0:9),9,2,EISEN[0]);R(g,nx-1,ny-(tf?0:8),3,tf?2:8,EISEN[2]);if(tf)R(g,nx,ny+2,1,5,BLUT[1])}var hub=abs(sin(p*8*PI))*32,hy=nahtY(min(7,n))-14-hub,hx=x+(n&1?9:-9);R(g,hx-13,hy-20,26,25,O);R(g,hx-12,hy-19,24,23,EISEN[1]);R(g,hx-12,hy-19,24,4,EISEN[0]);R(g,hx+12,hy-13,90,12,O);R(g,hx+12,hy-12,90,10,HOLZ[1]);R(g,hx+12,hy-12,90,3,HOLZ[0]);aermel(g,hx+66,hy-8,240,hy-50,26,KITTEL);gross(g,hx+58,hy-8,HAUTD)}
  else if(o.sorte==='leim'){for(i=0;i<d*p;i++)R(g,x-9-hs(i,71)*5,cy-d/2+i+dy/2,19+hs(i,72)*8,1,i%3?'#e2cf8a':'#f4e6b0');for(i=0;i<6;i++)if(i/6<p)R(g,x-12+i*5,cy+d/2-1+dy/2,3,4+hs(i,73)*15*p,'#e2cf8a');var by=cy-d/2+p*d;strich(g,x+4,by,x+50,by-46,7,O);strich(g,x+4,by,x+50,by-46,5,HOLZ[1]);R(g,x-8,by-8,17,14,O);R(g,x-7,by-7,15,12,'#d8c48a');aermel(g,x+56,by-50,x+110,by-100,26,KITTEL);gross(g,x+48,by-44,HAUTD)}
  else{for(i=0;i<n;i++){var sy=nahtY(i);strich(g,x-10,sy+3,x+10,sy-2,3,'#8a2a5a');strich(g,x-10,sy+3,x+10,sy-2,1,'#f08ab4');R(g,x-12,sy+2,3,3,BLUT[2]);R(g,x+10,sy-3,3,3,BLUT[2])}var u=(p*8)%1,ax=x-14+u*30,ay=nahtY(min(7,n))-sin(u*PI)*30;strich(g,x+10,nahtY(max(0,n-1))-2,ax-3,ay+9,1,'#f08ab4');strich(g,ax-3,ay+9,ax+9,ay-15,4,O);strich(g,ax-3,ay+9,ax+9,ay-15,2,EISEN[0]);aermel(g,ax+22,ay-24,ax+84,ay-90,26,KITTEL);if(FIG)FIG.pinzette(g,ax-4,ay-6,HAUTD);else{oval(g,ax+18,ay-20,13,10,O);oval(g,ax+18,ay-20,12,9,HAUTD[1]);strich(g,ax+16,ay-16,ax+5,ay-9,8,O);strich(g,ax+16,ay-16,ax+5,ay-9,6,HAUTD[1]);strich(g,ax+13,ay-24,ax+8,ay-15,7,O);strich(g,ax+13,ay-24,ax+8,ay-15,5,HAUTD[0]);R(g,ax+2,ay-11,4,3,'#f2dcc4')}}
  if(n!==k.nn){k.nn=n;if(o.sorte==='naegel'){ton('nagel');k.rueck=4}else if(o.sorte==='leim')ton('matsch',{laut:.6});else{ton('faden');ton('plopp',{laut:.35,hoch:1.4})}spritz(k,x,nahtY(min(7,n)),o.sorte==='leim'?0:4,60)}else k.rueck=0;teileMalen(g,k)}};
var TEXT={
 trink:function(g,t,o,x,y){if(t>.7&&t<o.ende)return;if(t<.55)return;schrift(g,TX.wort.hicks,x+56,y+30,20,'#e8c8f4','center',-.2)},
 schuh:function(g,t,o,x,y){schrift(g,TX.schild.schuh,x+196,y+122,16,'#e8dcc0')},
 rechnung:function(g,t,o,x,y){var L=TX.rechnung,n={w:o.w},c='#3a2616',h=min(126,18+t*78);function z(s){return s.replace('{w}',n.w)}if(h>26)schrift(g,L.titel,x+114,y+19,17,'#7a2018');L.zeilen.forEach(function(r,i){var yy=33+i*12;if(h<yy+8)return;schrift(g,z(r[0]),x+46,y+yy,12,c,'left');schrift(g,r[1],x+184,y+yy,12,c,'right')});if(h>118){R(g,x+46,y+103,138,1,c);schrift(g,z(L.summe[0]),x+46,y+111,14,'#7a2018','left');schrift(g,z(L.summe[1]),x+184,y+111,14,'#7a2018','right')}},
 saege:function(g,t,o,x,y){var cy=o.duo?74:86;schrift(g,TX.schild.mama,x+56,y+cy-1,10,'#7a2a3a');schrift(g,TX.schild.hier,x+154,y+cy-(o.bein?16:12),10,'#1c1412','left')}};

// ══════ Kleine Helfer der Nummern ══════
function je(k,u0,fn){if(Z.u>=u0&&!Z.ein[k]){Z.ein[k]=1;fn()}}
function sagt(k,u0,fn){if(Z.u>=u0&&!Z.ein[k])E.einmal('posse-'+Z.akt+'-'+k,function(){Z.ein[k]=1;fn()})}
function zeile(k){return TX.z[k]?String(wahl(TX.z[k])).replace(/\{(\w)\}/g,function(a,q){return Z.namen[q]!=null?Z.namen[q]:a}):''}
function wort(k,c){E.wort(TX.wort[k]||k,c)}
function linse(n){var c=K.kamera(),w=min(230,c.cw/c.z),h=min(230,c.ch/c.z);for(var i=0;i<n&&Z.linse.length<9;i++)Z.linse.push({x:c.x+(Math.random()-.5)*w*.92,y:c.y+(Math.random()-.5)*h*.8,r:2+Math.random()*7,l:2.2+Math.random()*2,lauf:0})}
function blut(x,y,n,v){E.blut(x,y,n,v);[Z.D,Z.V].forEach(function(p){if(p.da&&abs(p.x-x)<34&&p===Z.D&&p.blut.length<26&&Math.random()<.5)p.blut.push([rund((Math.random()-.5)*14),-rund(4+Math.random()*24),1+flo(Math.random()*3),1+flo(Math.random()*2)])})}
function wolke(x,y,c,r,l){if(Z.fx.length<60)Z.fx.push({wolke:1,x:x,y:y,vx:(Math.random()-.5)*8,vy:-7-Math.random()*8,g:0,r:r||3,l:l||1.4,l0:l||1.4,c:c})}
function splitter(x,y,n,v,F_,r){for(var i=0;i<n&&Z.fx.length<80;i++)Z.fx.push({x:x,y:y,vx:(Math.random()-.5)*v,vy:-Math.random()*v,g:230,r:r||1+flo(Math.random()*2),l:.8+Math.random()*.5,l0:1,c:wahl(F_)})}
function hau(a,g){Z.beulen=Z.beulen.filter(function(b){return b.a!==a||b.g>=g});if(!Z.beulen.some(function(b){return b.a===a}))Z.beulen.push({a:a,t:Z.uhr,g:g});else Z.beulen.forEach(function(b){if(b.a===a){b.t=Z.uhr;b.g=min(9,b.g+2)}});a.schlaf=true;a.weh=false}
function ding(n,o){var d=Z.dinge.filter(function(x){return x.n===n})[0];if(!d){d={n:n,w:0};Z.dinge.push(d)}for(var k in o)d[k]=o[k];return d}
function fort(n){Z.dinge=Z.dinge.filter(function(x){return x.n!==n})}
function dheim(){ziel(Z.D,{senk:0,neig:0,kx:0,ky:0,kw:0,h:[null,null]});Z.D.mi='ruhe'}
function vplatz(){return E.X0+(F.fix||Z.akt==='NAHT'||Z.akt==='AUS'?97:184)}      // nie dort, wo der Doktor gerade arbeitet
function vheim(){ziel(Z.V,{x:vplatz(),fy:252,senk:0,kx:0,ky:0,kw:0,h:[null,null]});Z.V.mi='ruhe'}
// Hammer in der rechten Hand: hub 0 = liegt auf dem Ziel, 1 = ausgeholt
function hammerhand(zx,zy,hub,s){var w=lerp(-1.25,.35,hub),hx=zx+24+hub*8,hy=zy+4-hub*32;ziel(Z.D,{h:[[zx+5,E.OBEN+2],[hx,hy]]});ding('hammer',{s:s||W.hammer,x:Z.D.h[1][0],y:Z.D.h[1][1],w:w})}
function schlag(u,t0,zx,zy,s){var v=u-t0;hammerhand(zx,zy,v<0?weich((v+.9)/.6):v<.09?1-v/.09:v<.5?0:weich((v-.5)/.4)*.5,s)}
// Säge allein: Griff rechts, beide Hände daran. weit = Ausschlag
function solo(c,ph,weit,hoch){var s=sin(ph)*(weit==null?7:weit),x=c.x+20+s,y=c.y-2-(hoch||0);ziel(Z.D,{x:c.x+14,neig:s*.012,h:[[x-1,y-3],[x+3,y+2]]});Z.D.tempo=26;ding('saege',{s:W.saege,x:Z.D.h[1][0]-1,y:Z.D.h[1][1]-1,w:0})}
function duo(c,ph,weit){var s=sin(ph)*(weit==null?7:weit),y=c.y-3;ziel(Z.D,{x:c.x-24,neig:s*.016,h:[[c.x-28+s,y-5],[c.x-28+s,y+2]]});ziel(Z.V,{x:c.x+27,fy:252,h:[[c.x+28+s,y-5],[c.x+28+s,y+1]],kx:s*.1});Z.D.tempo=Z.V.tempo=26;ding('duo',{s:W.duo,x:c.x+(Z.D.h[0][0]-c.x+28),y:y+1,w:0})}
function saegeton(ph,knochen,c){var z=flo(ph/PI);if(z!==Z.zug){Z.zug=z;if(z%2===0&&!Z.kino)ton(knochen?'knochen':'fleisch',{pan:-.2});if(knochen&&z%6===3&&!Z.kino)ton('kreisch',{laut:.4});blut(c.x,c.y,knochen?3:5,30);if(z%7===5)linse(1)}}
function nahSaege(d,o){kino('saege',d,Object.assign({T:hautT(Z.haut),bein:bein(F.w),von:0,bis:1},o||{}))}
function wacht(S,t0){sagt('wach',t0,function(){S.a.schlaf=false;S.a.weh=true;ton('schrei');E.sagLieg(S.a,zeile('wach'),1.8)})}
function klapp(a){a.weh=false;a.schlaf=true}

// ══════ Nummern ══════ S = {a: unter der Säge, o: der andere (bei einem allein: null), c: Schnitt}
var SCHLAF={
 suff:{l:10.4,f:function(u,S){var h=kopf(S.a),D=Z.D;ziel(D,{x:h.x+15});if(u<7.7){ziel(D,{h:[null,u>5.6?[D.x+13,232+sin(u*5)*2]:[D.x+10,u>1.2?206:226]]});ding('fl',{s:W.flasche,x:D.h[1][0],y:D.h[1][1],w:u>1.2&&u<5.6?-2:.1})}
  sagt('a',.2,function(){E.sagDok(zeile('suff1'),2)});je('k',1.7,function(){kino('trink',4)});[2.2,3.4,4.5].forEach(function(t,i){je('g'+i,t,function(){ton('gluck')})});je('r',5.2,function(){Z.voll=1;ton('ruelps')});
  sagt('b',5.9,function(){E.sagDok(zeile('suff2'),2.2);ton('hicks')});je('h',7,function(){ton('hicks');Z.D.ky=-4});sagt('c',7.3,function(){E.sagDok(zeile('suff3'),1.6)});
  if(u>7.7&&u<8.8){var v=u-8.35;ziel(D,{h:[null,v<0?[h.x+26,206]:[h.x+16,h.y+1]]});D.tempo=v<0?14:40;if(v<.06)ding('fl',{s:W.flasche,x:D.h[1][0],y:D.h[1][1],w:v<0?.5:-1.2})}
  je('klonk',8.42,function(){fort('fl');ding('hals',{s:W.hals,x:D.h[1][0],y:D.h[1][1],w:-1});wort('klonk','#9fd48a');ton('flasche');ton('tock',{hoch:.8});splitter(h.x-4,h.y-4,26,130,['#6f9a64','#a8cca0','#4a7344']);hau(S.a,6)});
  if(u>8.42){D.tempo=14;ding('hals',{x:D.h[1][0],y:D.h[1][1]});if(S.o)S.o.schlaf=true}je('weg',9.6,function(){fort('hals')});if(u>9.6)dheim()}},
 daneben:{l:12,f:function(u,S){var h=kopf(S.a),kx=S.a.x+1,D=Z.D;D.tempo=22;sagt('a',.1,function(){E.sagDok(zeile('daneben1'),1.8)});
  if(u<3.4){ziel(D,{x:kx+12});schlag(u,1.9,kx,E.AY+3)}else if(u<7.2){ziel(D,{x:h.x+18});if(u<6)hammerhand(h.x+20,E.OBEN+3,1)}else if(u<9.4){ziel(D,{x:h.x+17});if(S.o){var q=kopf(S.o);ziel(D,{x:q.x+15});schlag(u,8.5,q.x-4,q.y-6)}else schlag(u,8.5,h.x+26,E.OBEN+3)}else{ziel(D,{x:h.x+15,schnell:150});schlag(u,11,h.x-4,h.y-6)}
  je('h1',1.99,function(){ton('daumen');wort('au','#e2626c');S.a.weh=true;ton('schreikurz');splitter(kx,E.AY,8,80,['#f4d37a','#fff3b0'])});sagt('b',2.4,function(){E.sagLieg(S.a,zeile('knie'),1.3)});sagt('c',3.5,function(){S.a.weh=false;E.sagDok(zeile('daneben2'),1.5)});
  je('k',4.6,function(){kino('daumen',2.3);D.mi='schreck'});je('s',5.3,function(){ton('schrei',{hoch:.8})});sagt('d',6.8,function(){E.sagDok(zeile('daumen'),1.3);D.mi='auf'});if(u>5.6)Z.daumen=1;
  je('h2',8.59,function(){ton('tock');if(S.o){hau(S.o,5);wort('tock','#f4d37a')}else{ton('knack',{laut:.4});splitter(h.x+26,E.OBEN,12,90,HOLZ)}});if(S.o)sagt('e',9.1,function(){D.mi='ruhe';E.sagDok(zeile('zwei'),1.3)});
  je('h3',11.09,function(){ton('tock');ton('knack',{laut:.25});wort('tock','#f4d37a');hau(S.a,7);D.mi='ruhe'})}},
 kopflos:{l:11,v:1,o:1,f:function(u,S){var h=kopf(S.a),q=kopf(S.o),D=Z.D,V=Z.V;D.tempo=20;ziel(D,{x:h.x+15});sagt('a',.1,function(){E.sagDok(zeile('kopflos1'),1.7)});
  if(u<2.3)hammerhand(h.x-4,h.y-6,weich(u/1.4));else if(u<6.2){fort('hammer');var tk=u>4?sin(u*20)*2:0;ziel(D,{h:[null,[h.x+12,h.y-8+tk]]});ding('stiel',{s:W.stiel,x:D.h[1][0],y:D.h[1][1],w:-.9})}
  je('los',2.3,function(){ton('schwung');D.mi='schreck'});if(u>2.3&&u<3.05){var v=(u-2.3)/.75;ding('klotz',{s:W.klotz,x:lerp(h.x+18,q.x-5,v),y:lerp(196,q.y-6,v*v)-sin(v*PI)*26,w:u*15});V.z.senk=v>.3?12:0;V.mi='schreck'}
  je('b',3.05,function(){ton('tock');wort('klonk','#f4d37a');hau(S.o,7);splitter(q.x,q.y-6,8,80,HOLZ)});if(u>3.05&&u<4.1)ding('klotz',{y:min(E.FY+14,E.OBEN+6+(u-3.05)*(u-3.05)*90),x:q.x-5-(u-3.05)*26,w:u*6});if(u>4.1)fort('klotz');if(u>3.3){V.z.senk=0;V.mi='rollen'}
  sagt('c',3.7,function(){D.mi='ruhe';E.sagDok(zeile('kopflos2'),1.6)});je('t1',4.3,function(){ton('nagel',{laut:.3,hoch:.6})});je('t2',4.8,function(){ton('nagel',{laut:.3,hoch:.6})});
  if(u>4.8){ziel(V,{x:h.x+42,schnell:110});if(u>6.2){ziel(D,{x:h.x-2,schnell:60,h:[null,null]});fort('stiel')}}sagt('d',6.8,function(){E.sagVal(zeile('pfanne'),1.6)});
  if(u>6.4){var w=u-9;V.tempo=w<0?14:42;ziel(V,{h:[null,w<0?[h.x+57,194]:w<.6?[h.x+21,h.y-1]:[V.x+9,236]]});ding('pfanne',{s:W.pfanne,x:V.h[1][0],y:V.h[1][1],w:w<0?.45:w<.6?-1.25:2.6})}
  je('e',9.08,function(){ton('tock',{hoch:.6});ton('nagel',{hoch:.4});wort('klonk','#f4d37a');hau(S.a,8);D.mi='schreck'});if(u>10.2){fort('pfanne');V.tempo=14;vheim();dheim()}}},
 schuh:{l:10,f:function(u,S){var h=kopf(S.a),D=Z.D,V=Z.V;ziel(D,{x:h.x+15});sagt('a',.1,function(){E.sagDok(zeile('schuh1'),2)});if(u>1.6&&u<2.7)ziel(D,{senk:15,h:[null,null]});else ziel(D,{senk:0});
  if(u>2.6&&u<9.2){ziel(D,{h:[null,u<6?[D.x+12,214]:[h.x+3,h.y-9+sin(u*7)*1.5]]});ding('schuh',{s:W.schuh,x:D.h[1][0]-1,y:D.h[1][1],w:u<6?-.3:.5});if(Math.random()<.2)wolke(D.h[1][0]-4,D.h[1][1]-4,wahl(['#8fae3e','#6c8a34','#a8c054']),2+Math.random()*2)}
  je('k',3.2,function(){kino('schuh',2.5);ton('fliege')});sagt('b',5.9,function(){E.sagDok(zeile('schuh2'),1.9)});if(u>4&&V.da){V.mi='ekel';ziel(V,{h:[null,[V.x+3,V.fy-37]],kx:1})}
  je('z',7.2,function(){S.a.weh=true;ton('stoehn')});je('f',8.2,function(){ton('aufprall',{laut:.6});wort('umfall','#a8c054');klapp(S.a);if(S.o){S.o.weh=true}});je('f2',8.9,function(){if(S.o)klapp(S.o);ton('aufprall',{laut:.4})});if(V.da)sagt('v',8.4,function(){E.sagVal(zeile('schuhV'),1.4)});if(u>9.2){fort('schuh');dheim();if(V.da)vheim()}}},
 rechnung:{l:10,v:1,f:function(u,S){var h=kopf(S.a),D=Z.D,V=Z.V;ziel(D,{x:h.x-4});ziel(V,{x:h.x+34,schnell:115});sagt('a',.1,function(){E.sagDok(zeile('rechnung1'),1.7)});if(u>1.8&&u<9){ziel(V,{h:[[h.x+9,E.OBEN-18],[h.x+27,E.OBEN-18]]});V.mi='reden';ding('rolle',{s:W.rolle,x:(V.h[0][0]+V.h[1][0])/2,y:V.h[0][1]})}
  je('k',2.6,function(){ton('faden',{hoch:.6});kino('rechnung',4.6,{w:Z.namen.w})});je('w',5.8,function(){S.a.weh=true;ton('stoehn')});je('f',7.4,function(){klapp(S.a);ton('aufprall');wort('umfall','#f4d37a');if(S.o)S.o.schlaf=true});sagt('b',7.9,function(){D.mi='auf';E.sagDok(zeile('rechnung2'),1.9);ton('kicher')});if(u>9){fort('rolle');D.mi='ruhe';vheim()}}},
 pendel:{l:12.4,v:1,f:function(u,S){var h=kopf(S.a),D=Z.D,V=Z.V,s=sin(u*3.4);ziel(D,{x:h.x+13});sagt('a',.1,function(){E.sagDok(zeile('pendel1'),2.6)});
  if(u<5.4){ziel(D,{h:[null,[h.x+4,214]],kx:u<3.4?-s*2:0,kw:u<3.4?-s*.1:(u-3.4)*.24,senk:u>3.6?(u-3.6)*7:0});ding('zahn',{male:function(g){var a=Z.D.h[1],x=a[0]+sin(Z.uhr*3.4)*9,y=a[1]+17;strich(g,a[0],a[1]+3,x,y,1,'#e8dcc0');setz(g,W.zahn(),x,y,0)}})}
  if(u>3.4&&u<9.6)D.mi='zu';je('sn',4.6,function(){ton('schnarch')});je('sn2',6.2,function(){ton('schnarch')});if(u>5.4&&u<9.6){fort('zahn');ziel(D,{senk:17,kw:.55,kx:3,h:[[D.x-21,E.OBEN+7],[D.x+22,E.OBEN+6]]});if(Math.random()<.05)Z.fx.push({text:'Z',x:D.x+8,y:206,vx:6,vy:-12,g:0,l:1.5,l0:1.5,c:'#e8dcc0'})}
  if(u>5.4&&u<11){ziel(V,{x:h.x+48});V.mi='rollen'}sagt('v',6.9,function(){E.sagVal(zeile('pendelV'),1.5)});
  if(u>7.4&&u<10){var w=u-9.5;V.tempo=w<0?14:40;ziel(V,{h:[null,w<0?[V.x+15,192]:[D.x+20,206]]});ding('pfanne',{s:W.pfanne,x:V.h[1][0],y:V.h[1][1],w:w<0?.4:-1.3})}
  je('d',9.6,function(){ton('klatsch');ton('tock',{hoch:.7});D.mi='schreck';ziel(D,{senk:0,kw:0,kx:0});splitter(D.x+3,208,8,80,['#f4d37a','#fff3b0'])});if(u>10)fort('pfanne');sagt('b',9.9,function(){E.sagDok(zeile('pendel2'),1.2)});
  if(u>10.2){D.tempo=26;schlag(u,11.3,h.x-4,h.y-6)}je('t',11.39,function(){ton('tock');wort('tock','#f4d37a');hau(S.a,6);if(S.o)S.o.schlaf=true;D.mi='ruhe'});if(u>10.6)vheim()}}};

var SAEGE={
 duo:{l:11.5,v:1,f:function(u,S){var c=S.c;if(u<9.9){if(u>.4)duo(c,Z.uhr*8.6,u<1.6||u>8.8?0:7)}if(u>1.6&&u<8.8)saegeton(Z.uhr*8.6,u>5.5,c);sagt('a',.1,function(){E.sagDok(zeile('duo1'),2)});je('k',2.6,function(){nahSaege(4.6,{duo:1})});
  Z.V.mi=u>7?'ekel':'rollen';wacht(S,7.3);sagt('b',8.9,function(){E.sagVal(zeile('duoV'),1.4)});je('kv',10,function(){fort('duo');dheim();vheim()});if(u>9.9)Z.D.h[0][1]-=0}},
 geige:{l:12.2,f:function(u,S){var c=S.c,D=Z.D,V=Z.V;if(u<4.8){var s=sin(u*5.2);ziel(D,{x:c.x+8,kw:-.22,kx:-3,neig:s*.05,h:[[D.x-24,212],[D.x-9+s*7,213+s*3]]});ding('saege',{s:W.saege,x:D.x-9,y:210,w:.12,sx:0});ding('bogen',{s:W.knochen,x:D.h[1][0]+3,y:D.h[1][1],w:1.1});D.mi='zu';if(Math.random()<.09)Z.fx.push({text:wahl(['♪','♫']),x:D.x-10,y:200,vx:(Math.random()-.5)*26,vy:-14,g:0,l:1.7,l0:1.7,c:'#f4d37a'});if(V.da)V.mi=u>2?'ekel':'ruhe'}
  sagt('a',.1,function(){E.sagDok(zeile('geige1'),1.7)});je('g',1.4,function(){ton('geige')});je('g2',3.5,function(){ton('geige',{hoch:.94,laut:.8})});sagt('b',4.9,function(){fort('bogen');D.mi='auf';ziel(D,{kw:0,kx:0});E.sagDok(zeile('geige2'),1.5)});
  if(u>5&&u<11.6){D.mi='ruhe';solo(c,Z.uhr*8.6,u<5.6?0:7);if(u>5.6)saegeton(Z.uhr*8.6,u>8,c)}je('k',6.2,function(){nahSaege(3.6)});wacht(S,10);if(u>11.6){fort('saege');dheim();if(V.da)vheim()}}},
 steck:{l:12.6,f:function(u,S){var c=S.c,D=Z.D;je('k',.9,function(){nahSaege(2.8,{bis:.52})});if(u<3.9){solo(c,Z.uhr*8.6,u<.7?0:7);if(u>.7)saegeton(Z.uhr*8.6,false,c)}
  sagt('a',3.9,function(){E.sagDok(zeile('steck1'),1.7)});if(u>=3.9&&u<7.1){var z=max(0,sin((u-4.2)*5.2)),W0=c.x+20;D.tempo=20;ziel(D,{x:c.x+16+z*9,neig:z*.3,h:[[W0+z*3,c.y-4],[W0+3+z*3,c.y+1]]});ding('saege',{s:W.saege,x:W0,y:c.y-3,w:z*.05*sin(u*60)});D.mi=z>.5?'schreck':'ruhe';var n=flo((u-4.2)*5.2/6.283);if(n!==Z.ruck&&z>.6){Z.ruck=n;ton('boing',{hoch:1+n*.14});S.a.weh=true}}
  je('ab',7.1,function(){ton('boing',{hoch:1.5});ton('schwung');D.mi='schreck';S.a.weh=false});if(u>=7.1&&u<9.4){ziel(D,{x:c.x+52,schnell:190,senk:u>7.25?u>8.3?36:46:0,neig:u>7.4?0:.7,h:[[D.x-13,D.fy+D.senk-80+sin(u*9)*2],[D.x+13,D.fy+D.senk-82-sin(u*9)*2]]});Z.weg=u>7.3&&u<9.3;var w=Math.exp(-(u-7.1)*1.6);ding('saege',{x:c.x+20,y:c.y-3,w:sin((u-7.1)*26)*.4*w})}
  je('r',7.55,function(){wort('rumms','#f4d37a');ton('aufprall');ton('flasche');ton('platsch',{laut:.6});for(var i=0;i<9;i++)wolke(c.x+40+i*4,232,'#8a8076',3,1.1)});sagt('b',8.3,function(){E.sagDok(zeile('steck2'),1.6)});
  if(u>=9.4&&u<12){ziel(D,{senk:0});D.mi='ruhe';solo(c,Z.uhr*8.6,u<10?0:7);if(u>10)saegeton(Z.uhr*8.6,true,c)}wacht(S,10.6);if(u>12){fort('saege');dheim()}}},
 falsch:{l:12.4,f:function(u,S){var c=S.c,D=Z.D,q={x:S.a===SZ.don||!SZ.don?E.X0+76:E.X0+178,y:E.OBEN+31};if(u<4.4){D.tempo=24;var s=sin(Z.uhr*8.6)*7;ziel(D,{x:q.x+6,h:[[q.x+20+s,q.y-4],[q.x+24+s,q.y+1]]});ding('saege',{s:W.saege,x:D.h[1][0]-1,y:D.h[1][1]-1,w:0});var z=flo(Z.uhr*8.6/PI);if(u>.6&&z!==Z.zug){Z.zug=z;splitter(q.x,q.y+3,7,60,['#d8b884','#b89460','#9a7a52']);if(z%2===0)ton('knochen',{hoch:.66,laut:.7})}}
  sagt('a',1.2,function(){E.sagDok(zeile('falsch1'),1.9)});je('b',4.4,function(){ton('knack',{hoch:.7});ton('aufprall');Z.ecke={x:q.x-9,y:q.y-5,t:Z.uhr};D.mi='schreck'});if(Z.V.da)sagt('v',4.9,function(){Z.V.mi='rollen';E.sagVal(zeile('falschV'),1.7)});
  if(u>5&&u<11.8){if(u>6.2)D.mi='ruhe';solo(c,Z.uhr*8.6,u<6.6?0:7);if(u>6.6)saegeton(Z.uhr*8.6,u>8.4,c)}je('k',7,function(){nahSaege(3)});wacht(S,10.2);if(u>11.8){fort('saege');dheim();if(Z.V.da)vheim()}}},
 besteck:{l:12.4,v:1,f:function(u,S){var c=S.c,D=Z.D,V=Z.V;ziel(D,{x:c.x+2});ziel(V,{x:c.x+37,schnell:120});var L=[['besteck1',1,W.loeffel],['besteck2',2.9,W.fisch],['besteck3',4.8,W.saegeZu],['',6.6,W.beil]];
  L.forEach(function(l,i){var t0=l[1];if(l[0])sagt('s'+i,t0-.7,function(){D.mi='auf';E.sagDok(zeile(l[0]),.9)});var v=u-t0;if(v>.3&&v<1.75&&u<8.1){var gib=v<.8;ziel(V,{h:[gib?[c.x+20,224]:null,null]});ziel(D,{h:[null,gib?[c.x+12,222]:[c.x+17,216]]});ding('gabe',{s:l[2]||W.pinsel,x:v<.75?V.h[0][0]:D.h[1][0],y:v<.75?V.h[0][1]:D.h[1][1],w:.2});D.mi='ruhe'}if(i<3)je('w'+i,t0+1.4,function(){fort('gabe');Z.fx.push({x:c.x+18,y:214,vx:70,vy:-90,g:260,r:3,l:1,l0:1,c:['#a9b2b4','#7fa0a8','#8a6644'][i]});ton('schwung');je('kl'+i,0,function(){ton(['nagel','matsch','flasche'][i],{laut:.5})})})});
  V.mi=u>6.4?'rollen':'ruhe';sagt('v',6.4,function(){E.sagVal(zeile('besteckV'),1.2)});sagt('c',7.6,function(){D.mi='voll';E.sagDok(zeile('besteck4'),1.5)});
  if(u>8&&u<11.8){var w=u-9.2;D.tempo=w<0?12:44;ziel(D,{h:[[c.x+13,w<0?206:c.y-2],[c.x+16,w<0?204:c.y-1]]});ding('gabe',{s:W.beil,x:D.h[1][0],y:D.h[1][1],w:w<0?.5:-1.35})}je('k',8.3,function(){nahSaege(1.9,{sorte:'beil'})});je('h',9.25,function(){wort('hack','#e2626c');blut(c.x,c.y,20,70)});if(u>9)D.mi='ruhe';wacht(S,10.4);if(u>11.8){fort('gabe');dheim();vheim()}}},
 pause:{l:13.4,f:function(u,S){var c=S.c,D=Z.D,V=Z.V,da=V.da;if(u<3.8){solo(c,Z.uhr*8.6,u<.6?0:7);if(u>.6)saegeton(Z.uhr*8.6,u>2,c)}je('k',.8,function(){nahSaege(2.9,{bis:.62})});
  if(u>=3.8&&u<10.6){ding('saege',{s:W.saege,x:c.x+20,y:c.y-3,w:sin(u*9)*.07*max(0,1-(u-3.8)*.3)});var nip=(u%2.4)>1.5;ziel(D,{x:c.x+24,neig:0,h:[null,nip?[D.x+3,212]:[D.x+11,224]]});ding('t1',{s:W.tasse,x:D.h[1][0]+3,y:D.h[1][1]-2});if(Math.random()<.08)wolke(D.h[1][0]+3,D.h[1][1]-7,'#cfd8d4',1.5,1);if(da){ziel(V,{x:c.x+60,fy:252,h:[(u+.8)%2.4>1.5?[V.x-1,V.fy-38]:[V.x-9,V.fy-27],null]});ding('t2',{s:W.tasse,x:V.h[0][0]-3,y:V.h[0][1]-2,sx:-1})}}
  je('bo',3.85,function(){ton('boing',{laut:.7})});sagt('a',4,function(){E.sagDok(zeile('pause1'),1.8)});if(da)sagt('v',6,function(){E.sagVal(zeile('pauseV'),1.5)});sagt('s',7.4,function(){S.a.schlaf=false;S.a.weh=true;ton('schreikurz');E.sagLieg(S.a,zeile('pauseS'),1.8)});sagt('b',9.3,function(){E.sagDok(zeile('pause2'),1)});
  if(u>=10.6&&u<12.8){fort('t1');fort('t2');solo(c,Z.uhr*10,7);saegeton(Z.uhr*10,true,c)}je('sch',11.4,function(){ton('schrei')});je('k2',10.9,function(){if(da)kino('valeria',2)});if(u>12.8){fort('saege');dheim();if(da)vheim()}}}};
W.saegeZu=function(){return stueck('baguette',28,9,24,4,function(P){P(2,2,23,5,'#c98a3e');P(2,2,23,2,'#e2b060');for(var i=0;i<4;i++)P(5+i*5,3,2,3,'#f0d49a')})};

// TRAG beginnt mit dem Schnitt: ab() trennt das Glied. S.g = Glied, S.ce = Schnitt am Empfänger
function ab(S){je('ab',0,function(){var c=S.c;['saege','duo','gabe'].forEach(fort);S.a.zeigt='nach';S.a.weh=true;SZ.glied={b:(S.a.vor||{}).glied,x:c.x,y:c.y,w:.4};wort('snap','#e2626c');ton('knack');ton('matsch');blut(c.x,c.y,26,70);linse(6);SZ.flecken.push([c.x-6,min(c.y+3,E.OBEN+23),12,4]);Z.fliegen=3})}
function halte(S,x,y,w){var G=SZ.glied;if(!G)return;G.x=x;G.y=y;if(w!=null)G.w=w}
var TRAG={
 hand:{l:6,f:function(u,S){ab(S);var c=S.c,e=S.ce,k=weich((u-1.6)/3.4),hop=u>2.8&&u<4.1?abs(sin((u-2.8)*7.2))*15:0,x=lerp(c.x,e.x,k),y=lerp(c.y,e.y,k)-sin(k*PI)*18-(u>.8?6*sin(min(1,(u-.8)*2)*1.57)*(k<1?1:0):0);if(u>.6){halte(S,x,y-hop,.4+sin(u*(hop?17:4))*(hop?.9:.3)*(1-k));ziel(Z.D,{x:x+3,schnell:120,h:[[x-7,y+1+(hop?sin(u*22)*5:0)],[x+8,y+1-(hop?sin(u*22)*5:0)]]});Z.D.tempo=24}Z.D.mi=hop?'schreck':'ruhe';sagt('a',.7,function(){E.sagDok(zeile('hand'),1.8)});je('h',2.85,function(){ton('matsch')});je('h2',3.4,function(){ton('matsch',{hoch:1.2})});if(u>1.6)klapp(S.a);je('p',5.1,function(){ton('aufprall',{laut:.5});dheim()})}},
 werfen:{l:7,v:1,f:function(u,S){ab(S);var c=S.c,e=S.ce,D=Z.D,V=Z.V;ziel(V,{x:e.x+14,schnell:110});if(u<2.6){D.tempo=20;var a=[c.x+6,212];if(u>.7){ziel(D,{x:c.x,h:[[a[0]-7,a[1]],[a[0]+7,a[1]]]});halte(S,D.h[0][0]+7,D.h[0][1],.4+u)}}sagt('a',.8,function(){D.mi='auf';E.sagDok(zeile('werfen'),1.1)});
  var v=(u-2.6)/1.1;if(v>=0&&v<1){halte(S,lerp(c.x+6,e.x+8,v),lerp(212,222,v)-sin(v*PI)*46,3+v*13);ziel(V,{h:[[V.x-9,206],[V.x+7,206]]});V.mi='schreck';if(Math.random()<.5)splitter(SZ.glied.x,SZ.glied.y,1,30,[BLUT[1],BLUT[2]])}je('w',2.6,function(){ton('schwung');dheim()});je('f',3.7,function(){ton('klatsch');ton('matsch');ton('iih');blut(e.x+8,232,8,40);V.mi='ekel'});
  if(u>=3.7&&u<6){ziel(V,{h:[[V.x-12,226],[V.x-2,228]],kx:2});halte(S,V.h[0][0]+5,V.h[0][1],1.2+sin(u*9)*.2)}sagt('v',3.9,function(){E.sagVal(zeile(bein(F.w)?'fangVB':'fangV'),1.8)});if(u>=6){var k=weich((u-6)/.7);halte(S,lerp(SZ.glied.x,e.x,k),lerp(SZ.glied.y,e.y,k));vheim()}if(u>1.6)klapp(S.a)}},
 ratten:{l:10.4,f:function(u,S){ab(S);var c=S.c,e=S.ce,D=Z.D,y=E.OBEN+23;if(u<.9){var f=u/.9;halte(S,c.x+f*8,lerp(c.y,y,f*f),.4+f*1.17)}je('p',.9,function(){ton('matsch');blut(c.x,y,8,30);for(var i=0;i<3;i++)Z.ratten.push({n:'dieb',x:E.X0-3-i*2,y:E.FY+4,d:1,z:E.X0+2,ab:.9+i*.35,v:80})});
  je('q',1.3,function(){ton('ratte')});var da=Z.ratten.filter(function(r){return r.n==='dieb'});if(u>.9&&u<8.4){var zug=u<3.2?0:u<5.2?-(u-3.2)*5:u<7.6?-10+sin(u*7)*5:-10+(u-7.6)*24,gx=c.x+8+zug;halte(S,gx,y,1.57);da.forEach(function(r,i){var h=klemm((u-r.ab)/.45,0,1);r.y=lerp(E.FY+4,y+3+(i&1)*2,h)-sin(h*PI)*16;if(h>=1)r.z=gx-9-i*11;if(u>3.2){r.x=gx-8-i*11;r.d=-1}r.steht=0});if(u>5.2){D.tempo=24;ziel(D,{x:gx+17,schnell:150,h:[[gx+6,y-3],[gx+10,y+1]],neig:u<7.6?.16+sin(u*7)*.07:0})}}
  je('k',2.6,function(){kino('ratte',2.3,{T:hautT(Z.haut)})});sagt('a',4.6,function(){D.mi='auf';E.sagDok(zeile('ratten1'),1.6)});je('q2',5.8,function(){ton('ratte')});je('q3',6.6,function(){ton('ratte',{hoch:1.2})});
  je('los',7.6,function(){ton('knack',{laut:.5});ton('ratte');ton('ratte',{hoch:1.3});da.forEach(function(r,i){r.d=-1;r.z=E.X0-8-i*4;r.v=150;r.fall=1});D.mi='ruhe'});if(u>=8.4){var k=weich((u-8.4)/1.6),x=lerp(c.x+8,e.x,k);ziel(D,{x:x+3,fy:262,schnell:140,senk:0,neig:0,h:[[x-7,lerp(y,e.y,min(1,k*2))],[x+8,lerp(y,e.y,min(1,k*2))]]});halte(S,x,lerp(y,e.y,weich(k*1.8))-sin(k*PI)*14,1.57-k)}sagt('b',8.5,function(){E.sagDok(zeile('ratten2'),1.8)});if(u>1.6)klapp(S.a);je('e',10,dheim)}},
 flucht:{l:9.4,f:function(u,S){ab(S);var c=S.c,e=S.ce,D=Z.D,k=klemm((u-1.3)/4.7,0,1),x=lerp(c.x,e.x-16,k),hu=abs(sin(u*7)),y=E.OBEN+20-hu*(bein(F.w)?13:5);if(u>.9&&u<6.4)halte(S,x,y,bein(F.w)?3.1+sin(u*7)*.25:1.57+sin(u*14)*.22);var n=flo(u*7/PI);if(u>1.3&&u<6&&n!==Z.hops){Z.hops=n;ton('matsch',{laut:.5,hoch:1.3});blut(x,E.OBEN+20,2,16)}
  sagt('a',1.4,function(){D.mi='schreck';E.sagDok(zeile('flucht1'),1.7)});if(u>1.6&&u<6.4){D.tempo=24;ziel(D,{x:x+2,schnell:130});var v=((u-2.2)%1.45);hammerhand(x+(u<5?13:0),E.OBEN+16,v<.8?weich(v/.6):v<.9?1-(v-.8)/.1:0)}
  [3.1,4.55].forEach(function(t,i){je('t'+i,t,function(){ton('tock');splitter(x+13,E.OBEN+16,7,70,HOLZ);if(i&&S.o){hau(S.o,5);wort('klonk','#f4d37a')}})});je('f',6,function(){ton('tock');ton('matsch');wort('tock','#f4d37a');blut(x,E.OBEN+18,10,50)});
  if(u>=6.4){fort('hammer');D.mi='ruhe';var q=weich((u-6.8)/1.8);ziel(D,{h:[[lerp(x,e.x,q)-7,lerp(E.OBEN+20,e.y,q)],[lerp(x,e.x,q)+8,lerp(E.OBEN+20,e.y,q)]],x:lerp(x,e.x,q)+3});halte(S,lerp(x,e.x,q),lerp(E.OBEN+20,e.y,q)-sin(q*PI)*10,1.57+sin(u*26)*.12*(1-q))}sagt('b',6.6,function(){E.sagDok(zeile('flucht2'),1.7)});if(u>1.6)klapp(S.a);je('e',9,dheim)}}};

// Beim Tausch: Das eigene Glied kommt ab und fliegt in den Eimer (TS8)
var EIGEN={l:8.4,f:function(u,S){var r=S.o,c=S.ce,D=Z.D,G=SZ.glied;if(G){G.x=lerp(G.x,c.x+17,.2);G.y=lerp(G.y,c.y-11,.2);G.w=lerp(G.w,.15,.2)}
 if(u<4.7){solo(c,Z.uhr*9,u<.8?0:7);if(u>.8)saegeton(Z.uhr*9,u>2.5,c)}sagt('a',.1,function(){E.sagDok(zeile('eigen'),1.8)});je('k',1.6,function(){nahSaege(2.2,{T:hautT(Z.haut2)})});sagt('w',3.6,function(){r.schlaf=false;r.weh=true;ton('schrei');E.sagLieg(r,E.zeile('eigenWach'),1.6)});if(u>4.4&&u<4.8&&E.warte(r,'mitte'))return true;
 je('ab',4.7,function(){fort('saege');dheim();r.zeigt='mitte';SZ.eigen={b:(r.vor||{}).glied,x:c.x,y:c.y,w:.4,t:0};wort('snap','#e2626c');ton('knack');ton('matsch');linse(5);blut(c.x,c.y,26,70);SZ.flecken.push([c.x-6,min(c.y+3,E.OBEN+23),12,4])});var e=SZ.eigen;if(e){var k=min(1,(u-4.7)/1.15);e.x=lerp(c.x,E.X0+50,k);e.y=lerp(c.y,E.FY-9,k*k)-sin(k*PI)*34;e.w+=.16;if(k>=1){SZ.eigen=null;wort('eimer','#f4d37a');ton('platsch');blut(E.X0+50,E.FY-17,6,22);klapp(r)}}
 sagt('e',6.1,function(){E.sagDok(E.zeile('eimer'),1.8)})}};

function naehGrund(u,S,L){var e=S.ce,G=SZ.glied,Bz=S.o&&(S.o.vor||S.o.nach);if(G){var z=Bz&&Bz.wz?Bz.wz[F.w]:bein(F.w)?-1.3:F.w[0]==='l'?-1:2.2;G.w=lerp(G.w,z,.12);G.x=e.x;G.y=e.y}SZ.naht=e;SZ.faeden=max(SZ.faeden|0,min(8,flo(u/L*10)))}
function nahNaht(d,s){kino('naht',d,{T:hautT(F.fix?Z.haut:Z.haut2),T2:hautT(Z.haut),bein:bein(F.w),sorte:s,schief:F.r.ausgang==='crooked'})}
var NAHT={
 nadel:{l:8.4,f:function(u,S){var e=S.ce,D=Z.D,q=u*7;naehGrund(u,S,7);ziel(D,{x:e.x+3,h:[[e.x-6,e.y+1],[e.x+5+cos(q)*3,e.y-3-max(0,sin(q))*13]]});ding('nadel',{s:W.nadel,x:D.h[1][0],y:D.h[1][1]+3,w:.3});ding('faden',{male:function(g){strich(g,Z.D.h[1][0],Z.D.h[1][1],e.x-2,e.y,1,'#f08ab4')}});sagt('a',.1,function(){E.sagDok(zeile('nadel'),1.9)});je('k',2,function(){nahNaht(3.4,'nadel')});if(Z.V.da)sagt('v',5.6,function(){Z.V.mi='rollen';E.sagVal(zeile('nadelV'),1.7)});je('w',7.8,function(){fort('nadel');fort('faden');dheim();vheim()})}},
 naegel:{l:8.6,f:function(u,S){var e=S.ce,D=Z.D,v=(u%.82)/.82;naehGrund(u,S,7);D.tempo=30;ziel(D,{x:e.x+16});hammerhand(e.x,e.y-2,v<.62?weich(v/.5):v<.74?1-(v-.62)/.12:0);var n=flo((u-.6)/.82);if(n!==Z.nag&&u>.6){Z.nag=n;if(!Z.kino)ton('nagel');blut(e.x,e.y,3,26)}sagt('a',.1,function(){E.sagDok(zeile('naegel'),1.8)});je('k',2,function(){nahNaht(3.6,'naegel')});sagt('s',5.8,function(){S.o&&(S.o.schlaf=false);E.sagLieg(S.o||S.a,E.zeile(F.fix?'fixWach':'empf'),1.7)});je('w',8,function(){fort('hammer');dheim()})}},
 leim:{l:10,f:function(u,S){var e=S.ce,D=Z.D,G=SZ.glied;naehGrund(u,S,6);if(u<5.4){ziel(D,{x:e.x+4,h:[[e.x-6,e.y+1],[e.x+6+sin(u*8)*5,e.y-8]]});ding('pinsel',{s:W.pinsel,x:D.h[1][0],y:D.h[1][1],w:2.6})}sagt('a',.1,function(){E.sagDok(zeile('leim'),1.8)});je('k',1.9,function(){nahNaht(2.6,'leim')});
  if(u>=5.4&&u<9){fort('pinsel');var z=max(0,sin((u-5.6)*4.4))*(u<8.6?1:0),hx=e.x+4+z*12,hy=e.y-3-z*24;D.tempo=26;ziel(D,{neig:z*.24,x:e.x+8+z*7,h:[[hx-9,hy],[hx,hy]]});D.mi=z>.5?'schreck':'ruhe';ding('faeden',{male:function(g){for(var i=0;i<5;i++)strich(g,e.x-4+i*2,e.y-2,Z.D.h[i&1][0]+(i-2),Z.D.h[i&1][1]+2,1,i&1?'#f4e6b0':'#d8c48a')}});var n=flo((u-5.6)*4.4/6.283);if(n!==Z.kleb&&z>.7){Z.kleb=n;ton('matsch',{hoch:.8});ton('boing',{laut:.4,hoch:1.3})}if(G)G.y-=z*3}
  sagt('b',5.7,function(){E.sagDok(zeile('leim2'),1.9)});je('r',9,function(){fort('faeden');ton('plopp');ton('klatsch');wort('ratsch','#f4d37a');dheim();Z.D.mi='schreck';splitter(e.x+4,e.y-12,9,90,['#f4e6b0','#d8c48a'])});if(u>9.5)Z.D.mi='ruhe'}},
 bart:{l:10.6,f:function(u,S){var e=S.ce,D=Z.D,q=u*7,G=SZ.glied;naehGrund(u,S,6.5);if(u<2.2&&G){G.w+=PI*(1-weich((u-1.5)/.6))}sagt('v0',.1,function(){E.sagDok(zeile(bein(F.w)?'verkehrtB':'verkehrt'),1.5)});je('kr',1.6,function(){ton('knack',{laut:.6});wort('krrk','#f4d37a')});
  if(u<6.4){ziel(D,{x:e.x+4,senk:8,kx:-4,ky:3,h:[[e.x-6,e.y+1],[e.x+5+cos(q)*3,e.y-3-max(0,sin(q))*11]]});ding('nadel',{s:W.nadel,x:D.h[1][0],y:D.h[1][1]+3,w:.3})}je('k',2.4,function(){nahNaht(3,'nadel')});
  if(u>=6.4&&u<9){fort('nadel');var z=max(0,sin((u-6.4)*4.6));D.tempo=24;ziel(D,{senk:8-z*7,kx:-5,ky:2-z*2,kw:.25+z*.25,neig:z*.16,h:[[D.x-12,E.OBEN+3],[D.x+13,E.OBEN+3]]});D.mi=z>.4?'schreck':'ruhe';ding('bart',{male:function(g){if(!Z.D.kopf)return;for(var i=0;i<7;i++)strich(g,Z.D.kopf[0]-4+i,Z.D.kopf[1]+5,e.x-3+i*.9,e.y-1,1,i&1?'#efece2':'#bdb8aa')}});var n=flo((u-6.4)*4.6/6.283);if(n!==Z.zerr&&z>.7){Z.zerr=n;ton('boing',{hoch:1.2,laut:.5})}}
  sagt('b',6.7,function(){E.sagDok(zeile('bart'),1.8)});je('r',9,function(){fort('bart');Z.bart=e;ton('faden',{laut:2.4,hoch:.7});ton('schreikurz',{hoch:.8});wort('ratsch','#f4d37a');dheim();D.mi='schreck';splitter(e.x,e.y-8,12,80,['#efece2','#bdb8aa'])});sagt('c',9.5,function(){D.mi='ruhe';E.sagDok(zeile('bart2'),1.6)})}}};
var DREH={l:4.4,f:function(u,S){var c=S.c,D=Z.D,z=weich((u-1.2)/1.6);sagt('a',.1,function(){E.sagDok(zeile('dreh'),1.8)});fort('saege');fort('duo');fort('gabe');ziel(D,{x:c.x+2,neig:-.2+z*.5,h:[[c.x-7+z*9,c.y-6+z*4],[c.x+8-z*9,c.y+4-z*8]]});if(Z.V.da){ziel(Z.V,{x:c.x+32,h:[[c.x+13,c.y-4],[c.x+16,c.y+2]]});Z.V.mi='schreck'}
 [1.3,1.8,2.4].forEach(function(t,i){je('k'+i,t,function(){ton('knack',{hoch:.8+i*.2,laut:.6+i*.2});blut(c.x,c.y,6,40);if(i===2){wort('krrk','#f4d37a');S.a.weh=true;linse(3)}})});if(u>3.6){klapp(S.a);dheim();if(Z.V.da)vheim()}}};

function da(S,k,farbe){je('da',0,function(){SZ.nadel=null;SZ.glied=null;SZ.eigen=null;var r=S.o||S.a;r.zeigt='nach';r.weh=true;r.schlaf=false;wort(k,farbe);blut(S.ce.x,S.ce.y,8,30)})}
var AUS={
 ok:{l:9.6,f:function(u,S){var r=S.o||S.a,D=Z.D,V=Z.V,e=S.ce,h=kopf(r);da(S,'ok','#9fd48a');je('t',.1,function(){ton('tusch')});if(u<2){D.mi='auf';ziel(D,{h:[[D.x-17,196+sin(u*14)*3],[D.x+17,196-sin(u*14)*3]],ky:-abs(sin(u*7))*3});if(V.da){V.mi='froh';var kl=abs(sin(u*11))*5;ziel(V,{h:[[V.x-2-kl,V.fy-33],[V.x+2+kl,V.fy-33]]})}}
  je('kl1',.5,function(){if(V.da)ton('klatsch',{laut:.3})});je('kl2',1,function(){if(V.da)ton('klatsch',{laut:.3})});if(u>2&&u<2.2){r.weh=false;dheim();if(V.da)vheim()}sagt('e',2.3,function(){E.sagLieg(r,E.zeile('okE'),1.9)});
  if(!F.fix&&!bein(F.w)){[4.6,5.05,5.5].forEach(function(t,i){je('w'+i,t,function(){ton('klatsch');r.weh=true;splitter(h.x,h.y,6,70,['#f4d37a','#fff3b0']);if(!i){wort('klatsch','#f4d37a');hau(r,3);r.schlaf=false;r.weh=true}})});if(u>4.4&&u<5.8){var s=(u-4.6)/.45,q=abs(sin(s*PI));Z.watsche={x:lerp(h.x+2,h.x+15,q),y:lerp(h.y-2,h.y-13,q)}}else Z.watsche=null;if(u>5.9)r.weh=false;sagt('o',6,function(){D.mi='ruhe';E.sagDok(zeile('watsche'),1.8)})}else sagt('o',4.6,function(){E.sagDok(E.zeile('ok'),2)})}},
 crooked:{l:9.6,f:function(u,S){var r=S.o||S.a,D=Z.D,V=Z.V;da(S,'crooked','#f4d37a');je('t',.1,function(){ton('traurig')});D.mi=u<1.4?'schreck':'ruhe';if(u>1.6)r.weh=false;sagt('e',1.9,function(){E.sagLieg(r,E.zeile('crookedE'),1.6)});if(u>3.6&&u<9){var k=weich((u-3.6)/1.4)*.85;ziel(D,{x:S.ce.x-12,kw:k,neig:k*.22,h:[[D.x-9,E.OBEN+2],[D.x+3,214]]});if(V.da&&u>5.4){ziel(V,{x:S.ce.x+22,kw:weich((u-5.4)/1.2)*.7});V.mi='ekel'}}je('kn',4.4,function(){ton('knack',{laut:.35,hoch:1.4})});sagt('o',4,function(){E.sagDok(zeile('schief'),2)});if(V.da)sagt('v',6.6,function(){E.sagVal(zeile('schiefV'),1.8)});if(u>9){dheim();if(V.da)vheim()}}},
 ab:{l:11.5,f:function(u,S){var r=S.o||S.a,D=Z.D,G=SZ.glied,e=S.ce,y=E.FY+17;je('da',0,function(){SZ.nadel=null;SZ.naht=null;wort('ab','#e2626c');ton('plopp');D.mi='schreck'});if(G&&u<.75)halte(S,e.x-u*10,lerp(e.y,y,u*u/.56),G.w+.16);je('p',.75,function(){ton('platsch');blut(e.x-8,300,12,40);linse(2)});
  je('r',1.4,function(){ton('ratte');for(var i=0;i<5;i++)Z.ratten.push({n:'zug',x:E.X0-34-i*13,y:y+(i&1?6:1),d:1,z:e.x+(i<2?12:-14)-i*6,v:120,fahne:i===4})});var L=Z.ratten.filter(function(q){return q.n==='zug'});sagt('v',1.9,function(){(Z.V.da?E.sagVal:E.sagDok)(E.zeile('abV'),1.6)});if(Z.V.da)Z.V.mi=u<4?'schreck':'rollen';
  if(u>4.2){var x=e.x-8-(u-4.2)*24;je('q',4.2,function(){ton('ratte',{hoch:1.2});ton('traurig',{laut:.8});D.mi='ruhe'});L.forEach(function(q,i){q.d=-1;q.x=x+(i-2)*13-(i===4?44:0)+(i===4?0:0);q.z=q.x;q.y=y+(i&1?6:1)});if(G)halte(S,x-6,y-9-abs(sin(u*9))*1.5,1.57);if(G&&x<E.X0-52)SZ.glied=null;ziel(D,{x:klemm(x+30,E.X0+20,e.x),schnell:30,ky:2,kw:-.12,h:[null,[D.x+4,D.fy-36]]})}
  sagt('o',5.4,function(){E.sagDok(zeile('zug'),2)});sagt('o2',8.4,function(){r.zeigt='nach';E.sagDok(E.zeile('ab'),2)});if(u>10.8){SZ.glied=null;r.zeigt='nach';Z.ratten=[]}}},
 fixed:{l:7.6,f:function(u,S){var r=S.a,D=Z.D;da(S,'fixed','#9fd48a');je('t',.1,function(){ton('tusch')});if(u<1.6){D.mi='auf';ziel(D,{h:[[D.x-17,196],[D.x+17,196]]})}else dheim();if(u>1.6)r.weh=false;sagt('e',1.9,function(){E.sagLieg(r,E.zeile('fixE'),1.8)});sagt('o',4.2,function(){E.sagDok(E.zeile('fixOk'),1.8)})}}};

// ══════ Ablauf ══════
var GRUPPE={SCHLAF:SCHLAF,SAEGE:SAEGE,TRAG:TRAG,NAHT:NAHT};
function lose(n,o){var G=GRUPPE[n],w=WUNSCH&&WUNSCH[n],L=Object.keys(G).filter(function(k){return(!G[k].v||Z.V.da)&&(!G[k].o||o)});if(w&&L.indexOf(w)>=0)return w;var alt=ZULETZT[n]||[],f=L.filter(function(k){return alt.indexOf(k)<0});if(!f.length){f=L.filter(function(k){return k!==alt[alt.length-1]});ZULETZT[n]=alt=alt.slice(-1)}var k=wahl(f.length?f:L);(ZULETZT[n]=alt).push(k);return k}
// Fenster der alten Uhr (kh-tisch.js naehSchritt, fixSchritt): [Name, von, bis]
function fenster(){var e=F.tausch?6:0;if(F.fix)return[['SCHLAF',2.6,4.8],['SAEGE',4.8,8],['DREH',8,10],['NAHT',10,13.4],['AUS',13.4,19.6]];
 return[['SCHLAF',4.6,7],['SAEGE',7,10.2],['TRAG',10.2,12.6]].concat(e?[['EIGEN',12.6,18.6]]:[],[['NAHT',12.6+e,16.4+e],['AUS',16.4+e,24+e]])}
function nummer(n){return n==='DREH'?DREH:n==='EIGEN'?EIGEN:n==='AUS'?AUS[F.r.ausgang]||AUS.ok:GRUPPE[n][Z.wahl[n]]}
function start(env){if(!bereitDa||Z)ende();if(!bereitDa)return false;E=env;K=env.K;F=env.F;SZ=env.SZ;var A=root.L4VALERIA2;A.mit(U.leinwand);if(FIG)FIG.mit(U.leinwand);
 var vda=!!env.valeria;Z={an:true,uhr:0,u:0,akt:'',ein:{},wahl:{},D:puppe(E.X0+98,262),V:puppe(vda?env.valeria.x:E.X0+208,vda?env.valeria.fy:300),dinge:[],fx:[],linse:[],ratten:[],beulen:[],fliegen:1,voll:0,kino:null,haut:env.haut||'#c19169',haut2:env.haut2||'#c19169',namen:{E:F.namen.E,S:F.fix?F.namen.E:F.namen.S,w:F.namen.w,W:F.namen.W}};Z.V.da=vda;if(FIG)Z.D.hoch=-7;      // hinter dem Tisch steht er auf einer Kiste, sonst reichte der Tisch ihm bis an die Schultern
 for(var g in GRUPPE)if(!(F.fix&&g==='TRAG'))Z.wahl[g]=lose(g,!F.fix);
 if(vda){Z.V.weg=1;ziel(Z.V,{x:E.X0+206,fy:264})}
 Z.ratten.push({n:'gast',x:E.X0+30,y:E.FY+9,d:1,z:E.X0+30,ruhe:2});
 var v=K.kamera();function eb(id,rect,fy,male,ebene){K.leben({id:id,rect:rect,fps:20,ebene:ebene||'sortiert',fy:fy,male:male})}
 eb('kh-posse-hinten',{x:E.X0-30,y:176,w:270,h:128},262.2,hinten);eb('kh-posse-vorn',{x:E.X0-60,y:150,w:300,h:176},E.FY+.5,vorn);eb('kh-posse-licht',{x:v.x-v.cw/v.z/2,y:v.y-v.ch/v.z/2,w:v.cw/v.z,h:v.ch/v.z},0,licht,'oben');
 if(root.L4KHKLANG){root.L4KHKLANG.kontext();root.L4KHKLANG.vor()}return true}
function ende(){if(!Z)return;var k=K;Z=null;E=F=SZ=K=null;PC=LICHT=null;BG={};SPR={};ST={};if(root.L4KHKLANG)root.L4KHKLANG.still();if(root.L4VALERIA2)root.L4VALERIA2.frei();if(FIG)FIG.frei();if(k){['kh-posse-hinten','kh-posse-vorn','kh-posse-licht'].forEach(function(i){k.entferne(i)});k.neuZeichnen()}}
// Je Bild, auch in der Lesepause: was sich von selbst bewegt
function leben(dt){if(!Z)return;Z.uhr+=dt;var i,p,t=Z.uhr;if(Z.V.da&&Z.V.weg&&!Z.V.geht&&Z.V.fy<266&&abs(Z.V.x-E.X0-206)<2){Z.V.weg=0;ziel(Z.V,{x:vplatz(),fy:252})}folge(Z.D,dt,11);if(Z.V.da)folge(Z.V,dt,8);
 for(i=Z.fx.length-1;i>=0;i--){p=Z.fx[i];p.l-=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.wolke)p.r+=dt*2.4;if(p.l<=0)Z.fx.splice(i,1)}
 for(i=Z.linse.length-1;i>=0;i--){p=Z.linse[i];p.l-=dt;p.lauf+=dt*p.r*1.4;if(p.l<=0)Z.linse.splice(i,1)}
 Z.ratten.forEach(function(r){var d=(r.z==null?r.x:r.z)-r.x,v=(r.v||54)*dt;r.steht=abs(d)<1;if(!r.steht){r.d=d<0?-1:1;r.x+=abs(d)<v?d:v*r.d}else if(r.fall){r.y+=dt*170;if(r.y>E.FY+30)r.tot=1}if(r.n==='gast'){r.nagt=r.steht;r.ruhe-=dt;if(r.ruhe<0){r.ruhe=2.5+Math.random()*4;r.z=E.X0+wahl([20,58,96,130,170])+Math.random()*8;if(Math.random()<.4)ton('ratte',{laut:.35})}}});
 Z.ratten=Z.ratten.filter(function(r){return !r.tot});if(Z.voll&&t>(Z.hick||0)){Z.hick=t+3.4+Math.random()*3;if(Z.u){Z.D.ky-=4;ton('hicks',{laut:.7});Z.fx.push({text:TX.wort.hicks,x:Z.D.x+16,y:198,vx:6,vy:-10,g:0,l:.9,l0:.9,c:'#c8a0d8'})}}
 if(Z.kino){Z.kino.t+=dt;if(Z.kino.t>=Z.kino.d)Z.kino=null}
 var c=K.kamera(),L=K.lebendes().filter(function(l){return l.id==='kh-posse-licht'})[0];if(L){L.rect.x=c.x-c.cw/c.z/2;L.rect.y=c.y-c.ch/c.z/2;L.rect.w=c.cw/c.z;L.rect.h=c.ch/c.z}}
// Ein Schritt der Szene. → true: hier gespielt; false: kh-tisch.js macht weiter (Hinlegen)
function schritt(dt){if(!Z)return false;var W_=fenster(),i,w=null;for(i=0;i<W_.length;i++)if(F.t>=W_[i][1]-1e-6&&F.t<W_[i][2]-1e-6)w=W_[i];if(!w){if(F.t>=W_[W_.length-1][2]-1e-6){F.skip=true;return true}return false}
 var N=nummer(w[0]);if(Z.akt!==w[0]){Z.akt=w[0];Z.u=0;Z.ein={};Z.zug=Z.ruck=Z.hops=Z.nag=Z.kleb=Z.zerr=null;Z.D.tempo=Z.V.tempo=14;Z.D.z.schnell=Z.V.z.schnell=70;if(w[0]!=='TRAG')Z.dinge=[];Z.weg=0;Z.D.z.h=[null,null];if(w[0]==='NAHT')Z.D.mi='ruhe';if(Z.V.da&&!Z.V.weg)vheim()}
 var d=SZ.don||SZ.rec,r=SZ.rec,S=F.fix?{a:r,o:null,c:E.schnitt(r,F.w),ce:E.schnitt(r,F.w)}:{a:d,o:r,c:E.schnitt(d,F.w),ce:E.schnitt(r,F.w)};
 if(w[0]==='SAEGE'&&Z.u>N.l-.6&&(E.warte(r,'nach')||!F.fix&&E.warte(d,'nach')))return true;
 if(N.f(Z.u,S)===true)return true;if(!(F.pause>0)){Z.u+=dt;F.t=min(w[2],w[1]+(w[2]-w[1])*Z.u/N.l);if(Z.u>=N.l){F.t=w[2];if(w[0]==='SAEGE')Z.kino=null}}return true}
var bereitDa=false;
function laden(n){return new Promise(function(ok,no){if(root[n[1]])return ok();var s=D0.createElement('script');s.src=BASIS+n[0]+VQ;s.onload=ok;s.onerror=function(){no(new Error(n[0]))};D0.head.appendChild(s)})}
function bild(n){n=n||'kh-posse.png';return new Promise(function(ok,no){var i=new root.Image();i.onload=function(){ok(i)};i.onerror=function(){no(new Error(n))};i.src=BASIS+n+VQ})}
function js(u){return root.fetch(u+VQ).then(function(r){if(!r.ok)throw new Error(u+' '+r.status);return r.json()})}
root.L4KHPOSSE={steht:steht,neu:function(){return !!FIG},frei:function(){if(!Z&&FIG){FIG.frei();root.L4VALERIA2.frei()}},arm:arm,faust:faust,start:start,ende:ende,leben:leben,schritt:schritt,an:function(){return !!Z},wunsch:function(w){WUNSCH=w||null},gesehen:{},NUMMERN:{SCHLAF:Object.keys(SCHLAF),SAEGE:Object.keys(SAEGE),TRAG:Object.keys(TRAG),NAHT:Object.keys(NAHT),AUS:Object.keys(AUS)},KINO:Object.keys(KINO),texte:function(){return TX},
 orte:function(){return Z?{d:{x:Z.D.x,y:Z.D.kopf?Z.D.kopf[1]-7:200},v:Z.V.da?{x:Z.V.x,y:Z.V.fy+Z.V.senk-51}:null}:null},
 stand:function(){return Z?{akt:Z.akt,u:Z.u,wahl:Z.wahl,kino:Z.kino&&Z.kino.n,valeria:Z.V.da,dinge:Z.dinge.map(function(d){return{n:d.n,x:d.x,y:d.y}}),D:{x:Z.D.x,h:Z.D.h},V:{x:Z.V.x,h:Z.V.h}}:null},
 bereit:Promise.all([laden(['kh-posse-valeria.js','L4VALERIA2']),laden(['kh-klang.js','L4KHKLANG']).catch(function(){}),bild(),js(BASIS+'kh-posse.json'),js(BASIS+'../../sprache/kh-posse-en.json'),NEU?laden(['kh-posse-figuren.js','L4POSSEFIG']).then(function(){return bild('kh-posse-2.png')}).catch(function(e){if(root.console)console.warn('KH6d:',e);return null}):null]).then(function(a){PNG=a[2];DAT=a[3];TX=a[4];PNG2=a[5];FIG=NEU&&PNG2&&root.L4POSSEFIG||null;if(!FIG)PNG2=null;bereitDa=true;return true}).catch(function(e){if(root.console)console.warn('KH6c:',e);return false})};
})(typeof self!=='undefined'?self:this);
