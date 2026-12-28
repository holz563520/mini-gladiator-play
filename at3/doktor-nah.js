// WAS DIE DATEI TUT: Doktor Hirnhammer in der Großaufnahme, neu gezeichnet nach seiner kleinen Figur auf dem Spielfeld (Wunsch Thomas 28.12.2026): AT3DOKNAH.neu(mk).
// · Von der kleinen Figur (doktor.js drawDocSmall, medicus-leute.png) übernommen: weiße Haarwolken bis auf die Schultern, kleine Glatze mit zwei Haaren, schwarzes Stirnband mit großem Spiegel,
//   Augen, die beide zur Nase schielen, schiefe Knollennase, breiter Mund mit Zahnlücken, Kragen, zugeknöpfter Kittel mit brauner Leiste, viele kleine Blutspritzer, Brusttasche mit Werkzeug.
//   Dazu nur, was man klein nicht sieht: vernähte Stirn (Selbstversuch), Knöpfe aus Backenzähnen, ein Finger in der Brusttasche, ein Auge im Spiegel, das ab und zu blinzelt.
// · Nur der Behandlungsstuhl in AT3 (ludus/unten/kh-stuhl.js, Kampfkern) hängt sie als M.docNah an seine eigene Hülle; doktor.js fragt danach. 1.0 und 2.0 haben kein docNah und malen wie immer.
// · kopf(t, o) → Leinwand 160 × 104 wie doctorBuf (o: mood, yaw, look, blood, hearts) · rumpf(q, x, y, ab, bis) malt den Kittel darunter weiter.
// · Leistung: Haare (4 Fassungen), Haut, Kittel und Spiegel einmal vorgezeichnet, je Bild nur Hinlegen und Gesicht. Eigene feste Streuung, kein Spielzufall. Notausschalter ?dn=0.
(function(root){
'use strict';
var O='#1b2f2e',W=160,H=104,RH=160;
var HAAR=['#ffffff','#efece2','#dcd7c9','#bdb8aa','#958f82'],HAUT=['#fbe3c8','#f3d3b3','#e9c5a3','#d3a883','#b88d6c','#8f6a4e'],TUCH=['#f8f5ea','#ece8dc','#dad4c5','#c7c0ae','#9d9686'],NASE=['#ffd0c2','#eeaa9a','#d98a7a','#b46a5c','#8a4a40'],STAHL=['#ffffff','#dfe8ea','#a9b2b4','#7d8789','#4d5759'],BLUT=['#b8433a','#8f2a24','#5e1a16'],HOLZ=['#7a6450','#5a4a3a','#3d3026'];
function hs(n){var s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)}
function R(q,x,y,w,h,c){q.fillStyle=c;q.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function ton(L,v){return L[v<0?0:v>=L.length?L.length-1:Math.floor(v)]}
function neu(mk){
 // Eine Lage: f(x, y) nennt die Farbe oder null; ringsum ein dunkler Umriss wie bei der kleinen Figur
 function lage(w,h,f,rand){var c=mk(w,h),q=c.getContext('2d'),a=[],x,y;for(y=0;y<h;y++)for(x=0;x<w;x++)a.push(f(x,y));
  var da=function(x,y){return x>=0&&y>=0&&x<w&&y<h&&a[y*w+x]};for(y=0;y<h;y++)for(x=0;x<w;x++){var k=a[y*w+x];if(!k&&rand&&(da(x-1,y)||da(x+1,y)||da(x,y-1)||da(x,y+1)))k=rand;if(k){q.fillStyle=k;q.fillRect(x,y,1,1)}}return c}

 // ── Haar: Wolken aus Locken, links und rechts, oben schmal, unten bis auf die Schultern ──
 var LOCKEN=[[56,17,7],[49,24,9],[43,34,10],[47,44,10],[39,49,9],[42,61,10],[49,69,9],[38,71,7]];
 function haar(n){var L=[];LOCKEN.forEach(function(l,i){[-1,1].forEach(function(s){var u=i*2+(s>0?1:0);L.push({x:80+s*(80-l[0])+Math.sin(n*1.571+u*1.9)*.9,y:l[1]+Math.cos(n*1.571+u*2.3)*.7+(s>0?1:0),r:l[2],s:s,u:u})})});
  return lage(W,H,function(x,y){var t=null;for(var i=0;i<L.length;i++){var l=L[i],dx=x-l.x,dy=y-l.y,d=Math.sqrt(dx*dx+dy*dy),w=Math.atan2(dy,dx),r=l.r+Math.sin(w*5+l.u*2.1)*1.1+(Math.sin(w*9+l.u)>.86?2.4:0);if(d>r)continue;
    // Licht von links oben, dazu Strähnen, die sich in der Locke drehen
    var v=1.15+(dx*.62+dy*.78)/l.r*1.35+(d/r>.8&&dx+dy>0?.8:0),z=Math.sin(d*1.75-w*2+l.u*1.7);if(z>.62)v+=.95;else if(z<-.72)v-=.7;t=ton(HAAR,v)}return t},O)}
 var MAEHNE=[0,1,2,3].map(haar);

 // ── Haut: breiter Schädel, Glatze, Schläfen, Wangenknochen, Kinn ──
 function inHaut(x,y){var ry=y<36?31:36,u=Math.abs(x-80)/(y<36?28:28-Math.max(0,y-52)*.22),v=Math.abs(y-36)/ry;return Math.pow(u,2.3)+Math.pow(v,2.3)<=1}
 var KOPF=lage(W,H,function(x,y){if(!inHaut(x,y))return null;var dx=(x-80)/28,dy=(y-36)/33,v=2.05+dx*1.25+dy*.75+Math.max(0,Math.abs(dx)-.72)*3;
  var g=(x-70)*(x-70)/90+(y-10)*(y-10)/14;if(g<1)v=.2;else if(g<2.2)v-=.8;                        // Glanz auf der Glatze
  if(y>41&&y<54){var wl=(x-61)*(x-61)/46+(y-48)*(y-48)/18,wr=(x-101)*(x-101)/36+(y-48)*(y-48)/18;if(wl<1)return wl<.35?'#f0b09a':'#eebb9f';if(wr<1)return '#d79680'}      // Wangen
  if(y>=26&&y<44&&(Math.pow((x-66)/13,2)+Math.pow((y-36)/9,2)<1||Math.pow((x-95)/12,2)+Math.pow((y-36)/9,2)<1))v+=1.1;      // Augenhöhlen
  if((y===13&&x>58&&x<69||y===25&&x>63&&x<98||y===27&&x>74&&x<86)&&hs(x*3+y)>.16)v+=1.2;      // Falten
  if(hs(x*7.3+y*13.1)>.985)v+=1;return ton(HAUT,v)},O);
 (function(q){// vernähte Stirn: der Selbstversuch
  [[91,6],[92,7],[93,7],[94,8],[95,9],[95,10],[96,11],[96,12]].forEach(function(p){R(q,p[0],p[1],1,1,'#8a3a32')});[[92,5,1,4],[94,6,1,4],[94,10,4,1],[95,12,3,1]].forEach(function(p){R(q,p[0],p[1],p[2],p[3],'#2d2a26')});
  R(q,63,9,2,1,HAUT[4]);R(q,87,6,1,1,HAUT[4]);R(q,72,15,1,1,HAUT[4])})(KOPF.getContext('2d'));

 // ── Kittel: 160 hoch, der Stuhl zeigt auch den Teil unter der Großaufnahme ──
 function kante(y){var k=Math.max(0,Math.min(1,(y-70)/34)),s=Math.sqrt(k);return 80-(30+s*30+Math.max(0,y-104)*.12)}
 var KITTEL=lage(W,RH,function(x,y){if(y<70)return null;var a=kante(y),b=160-a;if(x<a||x>b)return null;var u=(x-80)/(80-a),v=1.1+u*.9;
  if(x-a<4)v+=1.1;if(b-x<7)v+=1.3;if(y<78)v+=.9;
  [[52,84,.32,40],[62,92,-.16,46],[104,86,-.34,40],[97,98,.14,44],[118,90,-.1,50]].forEach(function(f){var d=x-(f[0]+(y-f[1])*f[2]);if(y>f[1]&&y<f[1]+f[3]){if(d>=0&&d<1.6)v+=1.2;else if(d>=-1.4&&d<0)v-=.9}});      // Falten
  if(hs(x*5.7+y*3.3)>.975)v+=.8;return ton(TUCH,v)},O);
 (function(q){var i,x,y;
  // Knopfleiste, Knöpfe aus Backenzähnen
  R(q,75,76,11,84,O);R(q,76,76,9,84,HOLZ[1]);R(q,76,76,1,84,HOLZ[0]);R(q,84,76,1,84,HOLZ[2]);for(y=80;y<RH;y+=3)R(q,78+(y%2),y,5,1,hs(y)>.5?HOLZ[2]:HOLZ[0]);
  [86,101,116,131,146].forEach(function(y){R(q,77,y-1,7,7,O);R(q,78,y,5,4,'#f2ecd6');R(q,78,y+4,2,1,'#d8cba4');R(q,81,y+4,2,1,'#d8cba4');R(q,78,y,2,1,'#ffffff');R(q,82,y,1,4,'#cbbf9a');R(q,80,y+1,1,1,'#8a7a5a')});
  // Revers
  for(i=0;i<20;i++){R(q,57+i*.85,76+i,2,1,TUCH[3]);R(q,56+i*.85,76+i,1,1,TUCH[4]);R(q,102-i*.85,76+i,2,1,TUCH[3]);R(q,104-i*.85,76+i,1,1,TUCH[4])}
  // Brusttasche: Skalpell, Knochensäge und ein Finger, der nicht seiner ist
  R(q,107,82,4,13,O);R(q,108,83,2,12,STAHL[2]);R(q,108,83,1,8,STAHL[1]);R(q,112,86,5,9,O);R(q,113,87,3,8,'#c9a184');R(q,113,87,1,8,'#dfbb9d');R(q,113,88,2,2,'#efe0c8');R(q,113,92,3,1,'#9c7353');
  R(q,119,84,4,11,O);R(q,120,85,2,10,STAHL[3]);for(i=0;i<4;i++)R(q,122,86+i*2,1,1,STAHL[1]);
  R(q,103,93,23,18,O);R(q,104,94,21,16,TUCH[3]);R(q,104,94,21,3,TUCH[2]);R(q,104,97,21,1,TUCH[4]);for(i=0;i<10;i++)R(q,105+i*2,108,1,1,TUCH[4]);R(q,113,98,2,6,BLUT[1]);R(q,114,104,1,4,BLUT[1]);R(q,121,99,4,11,TUCH[4]);
  // Flicken mit groben Stichen
  R(q,38,97,14,12,TUCH[4]);R(q,39,98,12,10,'#d8cfb8');R(q,39,98,12,1,'#e8e0cb');for(i=0;i<4;i++){R(q,40+i*3,96,1,3,HOLZ[2]);R(q,40+i*3,107,1,3,HOLZ[2])}
  // viele kleine Spritzer wie auf der kleinen Figur, dazu drei größere mit Nase
  for(i=0;i<46;i++){y=82+hs(i*3.7)*74;x=kante(y)+5+hs(i*9.1)*(150-2*kante(y));if(Math.abs(x-80)<7)continue;var b=1+Math.floor(hs(i*2.3)*2.4);R(q,x,y,b,b+(i%3===0?1:0),BLUT[i%5===0?0:1])}
  [[56,90,3],[96,110,2],[45,122,3],[118,128,3]].forEach(function(s){for(var d=-s[2];d<=s[2];d++){var w=Math.round(Math.sqrt(s[2]*s[2]-d*d));R(q,s[0]-w,s[1]+d,w*2+1,1,BLUT[1])}R(q,s[0]-1,s[1]-1,1,1,BLUT[0]);R(q,s[0]+1,s[1]+s[2],1,5,BLUT[1]);R(q,s[0]+s[2]+2,s[1]-1,1,1,BLUT[1])});
  // Kragen
  for(y=71;y<82;y++){x=Math.round(19-(y-71)*.7);R(q,80-x-1,y,2*x+3,1,O);R(q,80-x,y,2*x+1,1,y<74?'#a89f86':y<78?'#d8cfb8':'#c3b99f')}R(q,79,74,2,9,O);R(q,66,78,3,1,'#efe7d2');R(q,92,76,2,3,BLUT[1])
 })(KITTEL.getContext('2d'));

 // ── Stirnspiegel ──
 var SPIEGEL=lage(25,25,function(x,y){var d=Math.hypot(x-12,y-12);if(d>10.6)return null;if(d>8.2)return ton(STAHL,2.5+(x+y-24)/8);return ton(['#ffffff','#eef4f4','#dfe8ea','#c3d0d2','#a9b8ba'],1.7+(x+y-24)/9+(Math.abs(x-y-5)<1.2||Math.abs(x-y-8)<.7?-2:0))},O);

 var ZEIL=mk(W,H),z=ZEIL.getContext('2d');
 function auge(cx,cy,rx,ry,px,py,zu,gross){var y,w;for(y=-ry-1;y<=ry+1;y++){w=Math.round((rx+1)*Math.sqrt(Math.max(0,1-y*y/((ry+1.4)*(ry+1.4)))));R(z,cx-w,cy+y,w*2+1,1,'#3a2418')}
  for(y=-ry;y<=ry;y++){w=Math.round(rx*Math.sqrt(Math.max(0,1-y*y/((ry+.6)*(ry+.6)))));var lid=y<-ry+zu*(2*ry+1);R(z,cx-w,cy+y,w*2+1,1,lid?(y===-ry?HAUT[2]:HAUT[3]):y>ry-2?'#d8ccb0':'#f6f1df')}
  if(zu>.85)return;[[-rx+2,ry-3,3],[-rx+3,ry-2,1],[rx-4,-1,3],[rx-3,1,2]].forEach(function(a){R(z,cx+a[0],cy+a[1],a[2],1,'#d8867c')});      // Äderchen
  var g=gross;R(z,cx+px-g,cy+py-g+1,g*2+1,g*2-1,'#101010');R(z,cx+px-g+1,cy+py-g,g*2-1,g*2+1,'#101010');R(z,cx+px-g+1,cy+py-g+1,g>2?2:1,g>2?2:1,'#ffffff');
  if(zu>0){var h=Math.ceil(zu*(2*ry+1));R(z,cx-rx+1,cy-ry,rx*2-1,h,HAUT[3]);R(z,cx-rx+1,cy-ry+h-1,rx*2-1,1,'#3a2418')}}
 function braue(x,y,s,dreh,t){for(var i=0;i<17;i++){var u=i-8,h=4-Math.floor(Math.abs(u)/4),yy=y+u*dreh*s-(u*s>5?2:0)+(hs(i*3.1+s)>.6?-1:0);R(z,x+u,yy-1,1,h+2,O)}
  for(i=0;i<17;i++){u=i-8;h=4-Math.floor(Math.abs(u)/4);yy=y+u*dreh*s-(u*s>5?2:0)+(hs(i*3.1+s)>.6?-1:0);R(z,x+u,yy,1,h,HAAR[i%4===1?2:1]);R(z,x+u,yy,1,1,HAAR[0]);if(i%5===2)R(z,x+u,yy+h-1,1,1,HAAR[3])}}
 // Mund: Zähne oben in Lücken, einer aus Gold. h = Höhe, b = halbe Breite
 function mund(cx,y,b,h,art){var i,w,k;for(i=-1;i<=h;i++){k=i<0||i>=h?-1:0;w=b-(i>h*.55?(i-h*.55)*(b/(h*.9)):0)+1;R(z,cx-w,y+i,w*2+1,1,O)}
  for(i=0;i<h;i++){w=b-(i>h*.55?(i-h*.55)*(b/(h*.9)):0);R(z,cx-w,y+i,w*2+1,1,'#2a1010')}
  if(art==='o'){R(z,cx-b+2,y+h-3,b*2-3,2,'#7a2a30');R(z,cx-2,y,4,3,'#f2ecd6');return}
  if(h>8){R(z,cx-b+7,y+h-5,b*2-13,4,'#8e323a');R(z,cx-b+9,y+h-5,b*2-19,1,'#c05a60')}
  var Z=[[-b+1,5,.8],[-b+9,6,1],[-2,7,1.1],[b-9,5,.75]];Z.forEach(function(a,i){var hh=Math.max(2,Math.min(h-1,Math.round(5*a[2]))),c=i===3?['#f0cf6a','#c9a045']:['#f6f1df','#cfc39c'];R(z,cx+a[0],y,a[1],hh,c[0]);R(z,cx+a[0]+a[1]-1,y,1,hh,c[1]);R(z,cx+a[0],y+hh-1,a[1],1,c[1])});
  if(h>6){R(z,cx-7,y+h-3,4,3,'#d8cba4');R(z,cx+4,y+h-2,4,2,'#d8cba4')}}
 function bart(cx,y,t,mood){var i,s,n=20,zuck=Math.sin(t*5)*.8,hoch=mood==='grin'||mood==='roar'?1.5:mood==='shock'||mood==='scared'?-1.2:.6,L=[];
  for(i=-n;i<=n;i++){s=Math.abs(i)/n;var o=y-s*s*4.5*hoch+(i<0?zuck:-zuck)*s*1.4+Math.max(0,1-Math.abs(i)/3)*1.2,h=Math.max(1.6,6*(1-Math.pow(s,1.7)));L.push([cx+i,Math.round(o),Math.round(h)+(hs(i*4.7)>.62?1:0)])}
  L.forEach(function(l){R(z,l[0]-(l[0]<cx?1:0),l[1]-1,2,l[2]+2,O)});L.forEach(function(l,i){R(z,l[0],l[1],1,l[2],HAAR[1]);R(z,l[0],l[1],1,1,HAAR[0]);if(i%3===1&&l[2]>2)R(z,l[0],l[1]+1,1,l[2]-1,HAAR[2]);R(z,l[0],l[1]+l[2]-1,1,1,HAAR[l[0]>cx?3:2])})}
 function knolle(cx,cy){for(var y=-7;y<=6;y++)for(var x=-9;x<=9;x++){var d=x*x/68+y*y/40;if(d<=1.22&&d>1){R(z,cx+x,cy+y,1,1,'#5a2c28')}else if(d<=1)R(z,cx+x,cy+y,1,1,ton(NASE,2.05+(x*.62+y*.8)/6+(d>.8&&x+y>2?.6:0)))}
  R(z,cx-5,cy-4,3,2,'#ffe9df');R(z,cx-5,cy+4,3,2,'#6a3028');R(z,cx+3,cy+4,3,2,'#6a3028');R(z,cx+3,cy-2,1,2,'#c04a48');R(z,cx+4,cy-1,2,1,'#c04a48');R(z,cx-1,cy+1,1,1,'#c04a48')}

 function kopf(t,o){o=o||{};var m=o.mood||'grin',yaw=o.yaw==null?Math.sin(t*.8)*.25:o.yaw,look=o.look||0,a=Math.round(yaw*2),b=Math.round(yaw*6),n=Math.round(yaw*9),schreck=m==='shock'||m==='scared',i;
  z.setTransform(1,0,0,1,0,0);z.globalAlpha=1;z.clearRect(0,0,W,H);z.drawImage(KITTEL,0,0);
  var brumm=m==='roar'?Math.round(Math.sin(t*26)*.7):0;z.translate(0,brumm+(schreck?-1:0)+3);
  // zwei letzte Haare
  [[76,0],[84,1.7]].forEach(function(h){for(var k=0;k<9;k++){var x=h[0]+a+Math.sin(t*2.2+h[1]+k*.3)*k*.32+(schreck?0:(h[0]<80?-1:1)*k*k*.05);R(z,x-1,6-k,3,1,O)}for(k=0;k<9;k++){x=h[0]+a+Math.sin(t*2.2+h[1]+k*.3)*k*.32+(schreck?0:(h[0]<80?-1:1)*k*k*.05);R(z,x,6-k,1,1,HAAR[k>6?2:0])}});
  z.drawImage(KOPF,a,0);
  // Stirnband
  for(i=52;i<=108;i++){var by=17+Math.round(Math.pow((i-80)/28,2)*2);R(z,i+a,by,1,6,'#17130f');R(z,i+a,by+1,1,4,i%6===0?'#4a443c':'#2d2a26');R(z,i+a,by+1,1,1,'#4f483e')}
  // Augen: schielen beide zur Nase
  var bl=t%5.3<.13||t%8.9<.12?1:0,zu=bl||(schreck?0:m==='confident'?.24:m==='grin'?.1:0),w=Math.round(Math.sin(t*2.3)*1.1),g=schreck?2:3;
  var ry=schreck?8:6;auge(66+b,37,10,ry,Math.round(4+look*4)+(w>0?1:0),1+(w<0?1:0),zu,g);auge(95+b,36,9,ry,Math.round(-4+look*3)-(w<0?1:0),-1+(w>0?1:0),bl||(schreck?0:zu*.5+.05),g);
  R(z,57+b,46,14,1,HAUT[4]);R(z,60+b,48,9,1,HAUT[3]);R(z,92+b,45,11,1,HAUT[4]);
  z.drawImage(MAEHNE[Math.floor(t*(m==='roar'||schreck?9:3.2))&3],Math.round(yaw*-1),0);
  var bh=schreck?-4:m==='roar'?1:0;braue(65+b,28+bh,-1,m==='roar'?.28:schreck?-.2:.02,t);braue(95+b,(m==='confident'||m==='grin'?25:27)+bh,1,m==='roar'?.28:schreck?-.2:-.05,t);
  // Mund, Schnurrbart, Nase
  if(m==='roar')mund(80+b,60,17,12);else if(schreck)mund(80+b,60,7,10,'o');else if(m==='confident'||m==='nervous')mund(81+b,60,15,5);else mund(80+b,60,18,8);
  bart(80+b,54,t,m);knolle(86+n,46);
  // Spiegel, darin blinzelt etwas zurück
  var sx=80+a+Math.round(yaw*3),sy=17;z.drawImage(SPIEGEL,sx-12,sy-12);var zw=t%7<.16;R(z,sx-4,sy-(zw?0:2),9,zw?1:5,'#5d6b6d');if(!zw){R(z,sx-3,sy-1,7,3,'#f6f1df');R(z,sx-1+Math.round(Math.sin(t*1.3)*1.6),sy-1,3,3,'#2d6a8a');R(z,sx+Math.round(Math.sin(t*1.3)*1.6),sy,1,1,'#101010')}
  if(o.blood)for(i=0;i<26;i++){var x=58+hs(i*4.1)*44,y=8+hs(i*7.3)*58,c=i%4?1:3;if(Math.abs(x-sx)<7&&y<27)continue;R(z,x+a,y,c,c,BLUT[i%3?1:0]);if(c>1)R(z,x+a+1,y+c,1,3+i%4,BLUT[1])}
  if(o.hearts)for(i=0;i<3;i++){var k=(t*.6+i/3)%1;x=104+i*11+Math.sin(t*3+i)*3;y=26-k*24;z.globalAlpha=1-k;R(z,x,y,2,2,'#e2626c');R(z,x+3,y,2,2,'#e2626c');R(z,x,y+1,5,2,'#e2626c');R(z,x+1,y+3,3,1,'#e2626c');R(z,x+2,y+4,1,1,'#e2626c')}
  z.globalAlpha=1;z.setTransform(1,0,0,1,0,0);return ZEIL}
 function rumpf(q,x,y,ab,bis){q.drawImage(KITTEL,0,ab,W,bis-ab,x,y+ab,W,bis-ab)}
 return{kopf:kopf,rumpf:rumpf}}
root.AT3DOKNAH={neu:neu};
})(typeof self!=='undefined'?self:globalThis);
