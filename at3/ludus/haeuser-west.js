// WAS DIE DATEI TUT: Spielfeld 4.0 (SPIELFELD_FAHRPLAN.md, Schritt SF2): Häuser West und Nordwest des eigenen Ludus als vorgezeichnete Bilder im Pixelstil von 1.0:
// Hall of the Dead (Marmorportal am bewachsenen Hang, Treppe, Abgang in die Krypta, Feuerschalen, 18 Gräber mit festem Platz wie totenhalle.js), Barracks (Laubengang
// mit Fässern und Fahnen, Abgang zu den Baracken, Wäscheleine), Medicus (Kräuterbeet mit Säge, Bank, Schubkarre, Tafel „Days Without Deaths: 0“), Slave Market (Podest
// aus Kistenbrettern mit Sonnendach, Treppe, fünf Plätze, Händlerplatz unten links) und Troop Yard (Kartentisch, drei Feldzeichen, Schild).
// Jedes hohe Ding ist L4.bild mit Fußlinie fy und Grundfläche fuss; Podest geteilt in hinteren (Deck, hintere Pfosten) und vorderen Teil (Vorderkante, Pfosten, Sonnendach).
// Sperrflächen in der Gehkarte reichen RAND + 4 seitlich über jedes Bild hinaus (Regel 6), Türpunkte bleiben frei. Größen in Figurenhöhen L4.MASS (Regel 9).
// Gezeichnet einmal beim Vorzeichnen (in Häppchen aus kern.js), je Bild nur drawImage. Für spätere Schritte: self.L4WEST (Grabplätze, Podestplätze, Händlerplatz).
// Notausschalter ?sf2=0: Datei tut nichts, die Platzhalter aus SF0 bleiben.
(function(root){
'use strict';
var L4=root.L4;if(!L4||(root.location&&/[?&]sf2=0\b/.test(root.location.search||'')))return;
var F=L4.MASS,RAND=L4.RAND,Z=L4.ZELLE;

// ── Zeichenhilfen (nach LA aus 1.0 ludus.js) ──
function hash(n){var x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function hexA(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
function hex(a){return'#'+a.map(function(v){v=Math.max(0,Math.min(255,Math.round(v)));return(v<16?'0':'')+v.toString(16)}).join('')}
var FARB={};   // Farbpuffer: shade/mix nur einmal je Farbe und Stufe rechnen (Vorzeichnen in kleinen Häppchen, Regel 13)
function shade(c,k){k=Math.round(k*50)/50;var key=c+'*'+k,v=FARB[key];if(v)return v;return FARB[key]=hex(hexA(c).map(function(x){return x*k}))}
function mix(a,b,t){t=Math.round(t*40)/40;var key=a+'|'+b+'|'+t,v=FARB[key];if(v)return v;var A=hexA(a),B=hexA(b);return FARB[key]=hex(A.map(function(x,i){return x*(1-t)+B[i]*t}))}
function poly(g,p,c){g.fillStyle=c;g.beginPath();for(var i=0;i<p.length;i+=2)g[i?'lineTo':'moveTo'](p[i],p[i+1]);g.closePath();g.fill()}
function disc(g,x,y,r,c){g.fillStyle=c;var ri=Math.round(r);for(var dy=-ri;dy<=ri;dy++){var w=Math.round(Math.sqrt(Math.max(0,r*r-dy*dy)));g.fillRect(Math.round(x)-w,Math.round(y)+dy,w*2+1,1)}}
function blob(g,x,y,r,c){g.fillStyle=c;var a=Math.round(r),b=Math.round(r*.62),d=Math.round(r*.86);g.fillRect(Math.round(x)-a,Math.round(y)-b,2*a,2*b);g.fillRect(Math.round(x)-b,Math.round(y)-a,2*b,2*a);g.fillRect(Math.round(x)-d,Math.round(y)-d,2*d,2*d)}   // achteckiger Pixelballen aus drei Rechtecken
function oval(g,x,y,rx,ry,c){g.fillStyle=c;for(var dy=-ry;dy<=ry;dy++){var w=Math.round(rx*Math.sqrt(Math.max(0,1-dy*dy/(ry*ry))));g.fillRect(Math.round(x)-w,Math.round(y)+dy,w*2+1,1)}}
function text(g,s,x,y,px,c,al,mw){g.font=px+'px "AT3 Text",monospace';g.textAlign=al||'center';g.textBaseline='middle';g.fillStyle=c;if(mw)g.fillText(s,Math.round(x),Math.round(y),mw);else g.fillText(s,Math.round(x),Math.round(y))}
function linie(g,x0,y0,x1,y1,c,b){var n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))|0;for(var i=0;i<=n;i++)R(g,x0+(x1-x0)*i/(n||1),y0+(y1-y0)*i/(n||1),b||1,b||1,c)}

// Ziegelmuster einmal je Farbe vorgezeichnet (40 × 10, zwei versetzte Reihen, vier Ziegelvarianten), dann als Füllmuster
var MUSTER={};function ziegel(c){if(MUSTER[c])return MUSTER[c];var m=L4._leinwand(40,10),g=m.getContext('2d');
 for(var row=0;row<2;row++)for(var x=-5*row;x<40;x+=10){var cc=shade(c,1+(hash(x*1.3+row*7)-.5)*.16);R(g,x,row*5,9,5,shade(cc,.74));R(g,x,row*5,8,4,cc);R(g,x+1,row*5,6,1,shade(cc,1.22))}
 return MUSTER[c]=g.createPattern(m,'repeat')}
// Ziegeldach als Trapez (Traufe x0..x1 bei yB, First t0..t1 bei yT), Ränder ausgefranst (Regel 23): ungleiche Ziegelenden, mal ein fehlender Ziegel, Schattenreihe unter der Traufe.
function dach(g,o){var c=o.c,s=o.seed||1,W=o.x1-o.x0,sd=function(n){return hash(s+n)};
 g.save();g.beginPath();g.moveTo(o.x0,o.yB);g.lineTo(o.t0,o.yT);g.lineTo(o.t1,o.yT);g.lineTo(o.x1,o.yB);g.closePath();g.fillStyle=shade(c,.5);g.fill();g.clip();
 g.fillStyle=ziegel(c);g.fillRect(o.x0,o.yT,W,o.yB-o.yT+2);
 for(var bx=0;bx<W;bx+=6){var tt=bx/W;g.globalAlpha=tt<.3?(.3-tt)*.4:(tt-.3)*.36;R(g,o.x0+bx,o.yT,6,o.yB-o.yT+2,tt<.3?'#fff4e0':'#1a1008')}g.globalAlpha=1;
 for(var k=0;k<W*(o.yB-o.yT)/260;k++){var mx=o.x0+Math.floor(sd(k*3.3)*W/10)*10+(sd(k*1.9)>.5?5:0),my=o.yT+1+Math.floor(sd(k*5.7)*(o.yB-o.yT)/5)*5,r=sd(k*7.1);
  if(r<.3)R(g,mx,my,9,5,shade(c,.38));else if(r<.75)R(g,mx+2,my+1,4,2,o.moos||'#6d7d48');else{R(g,mx,my,9,5,shade(c,.7));R(g,mx,my,8,4,shade(c,1.25))}}
 (o.flick||[]).forEach(function(f){bretter(g,f[0],f[1],f[2],f[3],s+f[0])});
 (o.loch||[]).forEach(function(f){R(g,f[0],f[1],f[2],f[3],'#241a12');R(g,f[0]+1,f[1]+f[3]-2,f[2]-2,2,'#3a2a1c')});
 g.restore();
 for(var y=o.yT;y<o.yB;y+=4){var f2=(y-o.yT)/(o.yB-o.yT),xl=o.t0+(o.x0-o.t0)*f2,xr=o.t1+(o.x1-o.t1)*f2;
  if(sd(y*2.3)>.25)R(g,xl-Math.floor(sd(y*3.7)*3),y,3,4,shade(c,.78));if(sd(y*5.1)>.25)R(g,xr-3+Math.floor(sd(y*6.3)*3),y,3,4,shade(c,.58))}
 for(var x=o.x0+1;x<o.x1-4;x+=5){var r2=sd(x*1.7+3);if(r2<.07)continue;var l=1+Math.floor(r2*4),tt=(x-o.x0)/W,cc2=shade(c,.98-tt*.28),sy=o.sack?Math.round(Math.sin(Math.PI*tt)*o.sack):0;
  R(g,x,o.yB-1+sy,4,l+1,shade(cc2,.66));R(g,x,o.yB-1+sy,4,1,cc2)}
 R(g,o.t0,o.yT-2,o.t1-o.t0,4,shade(c,.55));for(var x2=o.t0+1;x2<o.t1-3;x2+=6)R(g,x2,o.yT-2-(sd(x2)>.72?1:0),4,2,shade(c,1.12))}
function traufschatten(g,x,y,w){g.save();for(var i=0;i<6;i++){g.globalAlpha=.3-i*.045;R(g,x,y+i,w,1,'#1f170f')}g.restore()}
function bretter(g,x,y,w,h,s){for(var i=0;i<h;i+=5){var c=['#7a5a36','#6b4c2e','#86643c'][Math.floor(hash(s+i)*3)];R(g,x+(hash(s+i*2)*3|0)-1,y+i,w,4,c);R(g,x,y+i,w,1,shade(c,1.2))}
 R(g,x+2,y+1,1,1,'#2a2a2a');R(g,x+w-3,y+1,1,1,'#2a2a2a')}
// Putzwand mit Flecken, Rissen, abgeplatztem Putz (Ziegel sichtbar) und feuchtem Sockelrand (Regel 10)
function wand(g,x,y,w,h,c,s,o){o=o||{};var sd=function(n){return hash(s+n)};
 var c0=shade(c,1.05),c1=shade(c,.8);for(var i=0;i<w;i+=4)R(g,x+i,y,4,h,mix(c0,c1,i/w*.55));
 for(var k=0;k<w*h/(o.sauber?160:80);k++)R(g,x+3+sd(k)*(w-6),y+3+sd(k+50)*(h-6),2+sd(k+9)*5,1+sd(k+3)*2,sd(k+7)>.5?shade(c,.9):shade(c,1.07));
 for(var p=0;p<(o.putz||0);p++){var px=x+6+sd(p*13+1)*(w-30),py=y+6+sd(p*17+2)*(h-24),pw=10+sd(p*5)*14,ph=7+sd(p*7)*8;R(g,px-1,py-1,pw+2,ph+2,shade(c,.78));R(g,px,py,pw,ph,'#9a5a3e');
  for(var by=0;by<ph;by+=4)for(var bx=((by/4)&1)*4;bx<pw;bx+=8)R(g,px+bx,py+by,1,4,'#6e3e2a');for(var by2=3;by2<ph;by2+=4)R(g,px,py+by2,pw,1,'#6e3e2a')}
 for(var r=0;r<(o.risse||0);r++){var cx=x+10+sd(r*29+5)*(w-20),cy=y+2;for(var j=0;j<14+sd(r)*12&&cy<y+h-2;j++){R(g,cx,cy,1,2,shade(c,.55));cx+=Math.round((sd(r*40+j)-.5)*3);cy+=2}}
 g.save();g.globalAlpha=.22;for(var q=0;q<w;q+=2)R(g,x+q,y+h-7-sd(q+400)*7,2,9,'#5a4a32');g.restore()}
function sockel(g,x,y,w,h,s,pal){pal=pal||['#9b9682','#8a8572','#a7a28c','#7f7b68'];R(g,x,y,w,h,'#5e5a4a');
 for(var row=0;row*5<h;row++)for(var xx=x+(row&1)*5,k=0;xx<x+w;k++){var sw=7+Math.floor(hash(s+row*40+k)*8),c=pal[Math.floor(hash(s+row*7+k*3)*pal.length)];
  R(g,xx+1,y+1+row*5,Math.min(sw-1,x+w-xx-1),Math.min(4,h-row*5-1),c);R(g,xx+1,y+1+row*5,Math.min(sw-1,x+w-xx-1),1,shade(c,1.15));xx+=sw}}
// Holztür (Bretter, Bänder), optional Rundbogen
function tuer(g,x,y,w,h,o){o=o||{};var c=o.c||'#6b4a2c';R(g,x-3,y-3,w+6,h+3,o.rahmen||'#8c8672');if(o.bogen){disc(g,x+w/2,y,w/2+3,o.rahmen||'#8c8672');disc(g,x+w/2,y,w/2,c)}
 R(g,x,y,w,h,c);for(var i=0;i<w;i+=6){R(g,x+i,y-(o.bogen?Math.round(Math.sqrt(Math.max(0,w*w/4-(i+3-w/2)*(i+3-w/2)))):0),1,h+(o.bogen?w/2:0),shade(c,.6))}
 if(o.bogen){g.save();g.beginPath();g.rect(x,y-w/2-1,w,h+w/2+1);g.clip();for(var j=0;j<w;j+=6)R(g,x+j,y-w/2,1,w/2,shade(c,.6));g.restore()}
 R(g,x,y+Math.round(h*.25),w,2,'#3c3c3c');R(g,x,y+Math.round(h*.7),w,2,'#3c3c3c');R(g,x+w-7,y+Math.round(h*.5),3,3,'#c9b26a');
 R(g,x,y+h-3,w,3,shade(c,.5))}
function fenster(g,x,y,w,h,o){o=o||{};R(g,x-2,y-2,w+4,h+4,'#7c735e');R(g,x,y,w,h,'#2a2119');R(g,x+1,y+1,w-2,3,'#3d3126');R(g,x+Math.round(w/2),y,1,h,'#5a4630');
 if(o.laden){var lc=o.laden;R(g,x-9,y-1,8,h+2,lc);R(g,x-9,y+3,8,1,shade(lc,.7));R(g,x-9,y+h-4,8,1,shade(lc,.7));
  if(o.schief){g.save();g.translate(x+w+1,y);g.rotate(.32);R(g,0,0,8,h+2,lc);R(g,0,4,8,1,shade(lc,.7));g.restore()}else{R(g,x+w+1,y-1,8,h+2,lc);R(g,x+w+1,y+3,8,1,shade(lc,.7))}}
 if(o.brett){for(var i=0;i<3;i++){g.save();g.translate(x+w/2,y+3+i*Math.max(4,(h-4)/2));g.rotate((hash(x+i)-.5)*.3);R(g,-w/2-3,-2,w+6,4,'#7a5a36');R(g,-w/2-3,-2,w+6,1,'#94724a');R(g,-w/2-1,-1,1,1,'#2a2a2a');R(g,w/2+1,-1,1,1,'#2a2a2a');g.restore()}}
 if(o.blumen){R(g,x-3,y+h+2,w+6,5,'#6e4a2c');for(var f=0;f<w+4;f+=3){R(g,x-2+f,y+h-1-(f%2),2,3,'#4f6e34');R(g,x-2+f,y+h-2-(f%3),2,2,['#c84a3a','#e0c64a','#e9e2d2'][f%3])}}}
function schild(g,cx,y,w,h,s,px,o){o=o||{};g.save();g.translate(Math.round(cx),Math.round(y+h/2));if(o.dreh)g.rotate(o.dreh);
 var c=o.c||'#6a4526';R(g,-w/2-1,-h/2-1,w+2,h+2,'#2e1d10');R(g,-w/2,-h/2,w,h,c);R(g,-w/2+2,-h/2+2,w-4,h-4,shade(c,1.25));for(var i=-h/2+4;i<h/2-2;i+=4)R(g,-w/2+2,i,w-4,1,shade(c,1.12));
 R(g,-w/2+2,-h/2+2,1,1,'#c9b26a');R(g,w/2-3,-h/2+2,1,1,'#c9b26a');text(g,s,0,1,px,o.tc||'#f3e2b8','center',w-6);g.restore()}
function fass(g,x,fy,s){var w=16,h=Math.round(F*.45),y=fy-h;oval(g,x+w/2,fy-1,w/2,2,'#3a2c1c');
 for(var i=0;i<w;i++){var t=i/(w-1),b=Math.round(Math.sin(Math.PI*t)*1.5);R(g,x+i,y-b+1,1,h+2*b-1,mix('#9a6a3a','#5a3a1e',Math.abs(t-.35)*1.3))}
 R(g,x,y+4,w,2,'#45403a');R(g,x,y+h-6,w,2,'#45403a');R(g,x+3,y+1,w-6,2,'#3e2a18');R(g,x+2,y,w-4,1,'#b08050');if(hash(s)>.5)R(g,x+5,y+9,4,4,'#3a2a1a')}
function saeule(g,x,y,w,h,c){R(g,x,y,w,h,c);R(g,x,y,2,h,shade(c,1.12));R(g,x+w-3,y,3,h,shade(c,.78));for(var i=4;i<w-3;i+=3)R(g,x+i,y+3,1,h-6,shade(c,.9));
 R(g,x-2,y,w+4,4,shade(c,1.05));R(g,x-2,y+3,w+4,1,shade(c,.8));R(g,x-3,y+h-4,w+6,4,shade(c,.95));R(g,x-3,y+h-4,w+6,1,shade(c,1.1))}
function fahne(g,x,y,w,h,s){R(g,x-2,y-2,w+4,3,'#5a4026');for(var i=0;i<w;i++){var e=h-(hash(s+i*3)*5|0);R(g,x+i,y,1,e,i<2?'#7a1d18':i>w-3?'#6a1914':'#9e2b22')}
 disc(g,x+w/2,y+h*.42,w*.24,'#c9a24a');R(g,x+w/2-1,y+h*.3,2,h*.25,'#9e2b22');R(g,x+3,y+h*.7,2,2,'#241a12')}
// eine 1.0-artige Laterne (Flamme auf 1,2–1,4 Figurenhöhen über dem Boden, Regel 9)
function laterne(g,x,y){R(g,x-1,y-6,2,6,'#2a2a2a');R(g,x-5,y,10,12,'#2e2a24');R(g,x-4,y+2,8,8,'#f2c25a');R(g,x-2,y+3,4,5,'#fff0b0');R(g,x-6,y-1,12,2,'#3e3a32');R(g,x-6,y+12,12,2,'#3e3a32')}

// ── Gehkarte ──
function sperre(r){return L4.gehkarte.setze({x:r.x-RAND-4,y:r.y-Z,w:r.w+2*RAND+8,h:r.h+Z+4},2)}
function frei(r){return L4.gehkarte.setze(r,0)}
function bild(b){if(root.L4GEB&&L4GEB.statt(b.id))return b;/* GB0: neues Haus an derselben Stelle */b.ebene=b.ebene||'sortiert';if(!b.fuss)b.fuss={x:b.x,y:b.fy-Math.min(16,b.h),w:b.w,h:Math.min(16,b.h)};return L4.bild(b)}

// Haus aus Schichten: jede Schicht ist ein eigenes Bild mit derselben Fußlinie (gleiche fy, angemeldet in Folge, Sortierung stabil),
// damit der Kern jede Schicht als eigenes Häppchen vorzeichnet (unter 4 ms mit 4× Drosselung, Regel 13). Nur die erste Schicht ersetzt den Platzhalter (ort).
function haus(b,schichten){schichten.forEach(function(m,i){var o={};for(var k in b)o[k]=b[k];if(i){o.id=b.id+'-s'+i;delete o.ort}o.male=m;bild(o)})}

var OUT=root.L4WEST={};

// ═══ Hall of the Dead (Nordwest, am Hang; einziges Haus mit frischem Marmor) ═══
(function(){var X=128,Y=83,W=363,FY=388,H=FY-Y,CX=338-X,MAR='#e6e0d2';
 // 18 Grabplätze (fest, Reihenfolge wie die 18 Grabsteine in totenhalle.js): links 3 × 4, rechts 2 × 3; 16 und 17 sind ausgehoben, 17 trägt „Reserved“
 var GR=[];[246,272,298].forEach(function(y){[14,42,70,98].forEach(function(x){GR.push([x,y])})});[260,282].forEach(function(y){[300,324,348].forEach(function(x){GR.push([x,y])})});
 OUT.graeber=GR.map(function(p,i){return{i:i,x:X+p[0]+6,y:Y+p[1],frei:i>=16}});
  var HANG=[0,238,4,190,14,150,34,110,62,72,98,40,140,20,185,9,230,13,272,30,306,58,334,96,352,142,361,190,363,236,330,244,302,252,292,300,72,300,62,250,30,244];
 function hangClip(g){g.beginPath();for(var i=0;i<HANG.length;i+=2)g[i?'lineTo':'moveTo'](HANG[i],HANG[i+1]);g.closePath();g.clip()}
 function hang1(g){
  // Hang: Felsen, Efeu, Büsche, gelbe Blumen
  poly(g,HANG,'#8f8672');g.save();hangClip(g);
  for(var k=0;k<80;k++){var rx=hash(k*3.1)*W,ry=hash(k*7.9)*300,rw=8+hash(k*1.3)*20,rh=6+hash(k*2.7)*12,c=['#b3a990','#a39a85','#8c836f','#c2b9a1','#9a907a'][k%5];
   R(g,rx,ry,rw,rh,shade(c,.7));R(g,rx,ry,rw-1,rh-2,c);R(g,rx+1,ry,rw-3,1,shade(c,1.15));R(g,rx+2,ry+rh-3,rw-4,1,shade(c,.8))}
  g.restore()}
 function hang2(g){g.save();hangClip(g);
  for(var b=0;b<46;b++){var bx=hash(b*5.3+1)*W,by=hash(b*8.1+2)*290,br=5+hash(b*2.2)*9,gc=['#4a612c','#5d7537','#6f8a42'];
   blob(g,bx+2,by+2,br,'#3a4a24');blob(g,bx,by,br,gc[b%3]);blob(g,bx-br*.3,by-br*.3,br*.55,shade(gc[b%3],1.18));if(hash(b*9.9)>.55)for(var f=0;f<5;f++)R(g,bx-br+hash(b+f)*br*2,by-br*.5+hash(b*3+f)*br,2,2,'#d8c24a')}
  g.restore();
  for(var e=0;e<HANG.length-2;e+=2){var ax=HANG[e],ay=HANG[e+1],cx2=HANG[e+2],cy2=HANG[e+3],n=Math.hypot(cx2-ax,cy2-ay)/4;for(var j=0;j<n;j++){var px=ax+(cx2-ax)*j/n,py=ay+(cy2-ay)*j/n;if(py<296&&hash(px*1.1+py)>.4)R(g,px-1,py-2,2,3,hash(px)>.5?'#6f8a42':'#4f6a30')}}
}
 function graeber(g){
  // Gräber: Erdhügel, verwitterte Steine, zwei ausgehoben, Schild „Reserved“, Spaten griffbereit
  GR.forEach(function(p,i){var x=p[0],y=p[1];
   if(i>=16){R(g,x-2,y-6,16,9,'#2a1d12');R(g,x-1,y-6,14,2,'#1a120b');oval(g,x+18,y-2,5,3,'#6a4a2c');R(g,x+15,y-4,6,1,'#7d5a36');
    if(i===17){R(g,x+5,y-26,2,20,'#5a4026');schild(g,x+6,y-30,30,9,'Reserved',7,{c:'#7a5a36',dreh:-.08})}return}
   oval(g,x+6,y-1,9,3,'#5a4630');oval(g,x+6,y-2,8,2,'#6e5a3e');var hs=Math.round(F*.4),lean=hash(i*7)>.75?1:0,c=['#a8a294','#9a9586','#b4ae9e'][i%3];
   R(g,x+lean,y-hs-2,12,hs,shade(c,.7));R(g,x+lean,y-hs-3,11,hs,c);disc(g,x+5+lean,y-hs-3,5,c);R(g,x+1+lean,y-hs-3,2,hs-2,shade(c,1.12));
   R(g,x+3+lean,y-hs+3,6,1,shade(c,.62));R(g,x+3+lean,y-hs+6,5,1,shade(c,.62));if(i%4===1){R(g,x+5+lean,y-hs-4,1,7,shade(c,.55));R(g,x+3+lean,y-hs-2,5,1,shade(c,.55))}
   if(hash(i*3.3)>.5)R(g,x+lean+1,y-6,4,3,'#6d7d48')});
  var sp=GR[17];R(g,sp[0]+26,sp[1]-34,2,32,'#7a5a36');R(g,sp[0]+23,sp[1]-6,8,6,'#9a9a9a');R(g,sp[0]+23,sp[1]-6,8,1,'#c4c4c4');R(g,sp[0]+24,sp[1]-36,6,3,'#7a5a36');
}
 function portal(g){
  // Portal: Stufenplatte, Rückwand mit Bogen in die Krypta, vier Säulen, Gebälk mit Namen, Giebel
  var P0=CX-82,P1=CX+82;R(g,P0-4,H-18,P1-P0+8,18,'#bdb6a6');R(g,P0-4,H-18,P1-P0+8,2,'#f4f0e6');R(g,P0+2,H-10,P1-P0-4,2,'#f4f0e6');R(g,P0-4,H-2,P1-P0+8,2,'#8e887a');
  R(g,P0+6,H-133,P1-P0-12,116,shade(MAR,.92));for(var yy=H-128;yy<H-18;yy+=9)R(g,P0+6,yy,P1-P0-12,1,shade(MAR,.84));
  var OB=CX-33,OW=66,OT=H-96;disc(g,CX,OT,OW/2+5,'#c9c2b2');R(g,OB-5,OT,OW+10,H-18-OT,'#c9c2b2');
  for(var ring=0;ring<6;ring++){var rr=OW/2-ring*4,dc=mix('#1a1410','#050403',ring/5);disc(g,CX,OT+ring*3,rr,dc);R(g,CX-rr,OT+ring*3,rr*2+1,H-18-OT-ring*3,dc)}
  for(var st=0;st<7;st++){var sw=OW-8-st*7,sy=H-20-st*7;R(g,CX-sw/2,sy,sw,3,mix('#6a6458','#14110d',st/6));R(g,CX-sw/2,sy,sw,1,mix('#8a8474','#1d1914',st/6))}
  for(var cd=0;cd<5;cd++){var d=1-cd*.17;[-1,1].forEach(function(sgn){var kx=CX+sgn*(OW/2-6-cd*6),ky=H-40-cd*9;R(g,kx,ky,1,Math.max(1,3*d),'#e9e2d2');R(g,kx,ky-2,1,2,'#ffd25a')})}
  for(var v=0;v<9;v++){var a=Math.PI+v*Math.PI/8,vx=CX+Math.cos(a)*(OW/2+3),vy=OT+Math.sin(a)*(OW/2+3);R(g,vx-2,vy-2,4,4,'#d8d1c1');R(g,vx-2,vy-2,4,1,'#f4f0e6')}
  [P0+2,P0+28,P1-42,P1-16].forEach(function(cx){saeule(g,cx,H-133,14,115,MAR)});
  R(g,P0-6,H-150,P1-P0+12,17,shade(MAR,.97));R(g,P0-6,H-150,P1-P0+12,2,'#fbf8f0');R(g,P0-6,H-135,P1-P0+12,2,shade(MAR,.72));
  text(g,'HALL OF THE DEAD',CX,H-142,10,'#5a5244','center',P1-P0);
  poly(g,[P0-10,H-150,CX,H-188,P1+10,H-150],shade(MAR,.8));poly(g,[P0-4,H-152,CX,H-184,P1+4,H-152],MAR);poly(g,[P0+14,H-153,CX,H-176,P1-14,H-153],shade(MAR,.88));
  disc(g,CX,H-161,6,'#bdb6a6');R(g,CX-3,H-163,2,2,'#5a5244');R(g,CX+1,H-163,2,2,'#5a5244');R(g,CX-2,H-158,4,1,'#5a5244');
  for(var lx=-8;lx<=8;lx+=4)R(g,CX+lx,H-153+Math.abs(lx)/3,2,2,'#7d8a4e');
  schild(g,CX,OT-OW/2-19,74,11,'Finally at Rest',7,{c:'#cfc8b6',tc:'#4a4236'})}
 haus({id:'hall-of-dead',ort:'hall-of-dead',x:X,y:Y,w:W,h:H,fy:FY,fuss:{x:X,y:145,w:W,h:FY-145}},[hang1,hang2,graeber,portal]);
 sperre({x:X,y:145,w:W,h:FY-145});
 // Treppe vor dem Portal (flach, ins Bodenbild gebacken, begehbar)
 bild({id:'hall-of-dead-treppe',x:CX+X-58,y:FY-2,w:116,h:46,ebene:'boden',male:function(g){for(var s=0;s<5;s++){var y=s*9,i=s*3;R(g,i,y,116-2*i+s*0,9,'#a49d8c');R(g,i,y,116-2*i,2,'#cfc8b6');R(g,i,y+7,116-2*i,2,'#7e786a');
   oval(g,58,y+4,22-s,2,'#b9b2a0');for(var k=0;k<4;k++)if(hash(s*9+k)>.5)R(g,i+hash(s+k)*(110-2*i),y+3,2+hash(k)*4,1,'#6f6a5c')}
  R(g,0,0,3,46,'#6d7d48');R(g,113,4,3,40,'#6d7d48')}});
 // Feuerschalen auf Steinsockeln (Flamme 1,2–1,4 Figurenhöhen; flackern ab SF7)
 [[266,'l'],[410,'r']].forEach(function(e){var bx=e[0],fy=414,w=26,h=Math.round(F*1.36)+4;
  bild({id:'hall-of-dead-feuer-'+e[1],x:bx-w/2,y:fy-h,w:w,h:h,fy:fy,fuss:{x:bx-w/2,y:fy-8,w:w,h:8},male:function(g){var c=w/2,ps=Math.round(F*.66);
   R(g,c-7,h-ps,14,ps,'#9b9585');R(g,c-7,h-ps,3,ps,'#b8b2a2');R(g,c+4,h-ps,3,ps,'#7e786a');R(g,c-9,h-ps,18,4,'#c9c2b2');R(g,c-9,h-4,18,4,'#8e887a');
   var by=h-ps-8;R(g,c-11,by,22,6,'#7a5a2a');R(g,c-11,by,22,1,'#c09a4a');R(g,c-8,by+6,16,2,'#5a4020');R(g,c-9,by-1,18,2,'#3a1a10');
   var fl=Math.round(F*.46);for(var j=0;j<fl;j++){var t=j/fl,fw=Math.round((1-t)*(9-4*t)*(1+.2*Math.sin(j*1.7)));R(g,c-fw+Math.round(Math.sin(j*.9)*1.5),by-2-j,fw*2,1,t<.3?'#f0a030':t<.7?'#f7c64a':'#fff0b0')}
   R(g,c-2,by-6,4,4,'#fff6d0')}});
  sperre({x:bx-w/2,y:fy-8,w:w,h:8})});
})();

// ═══ Barracks (West; schäbigstes Haus): Laubengang mit Fässern und Fahnen, Abgang zu den Baracken, Wäscheleine ═══
(function(){var X=72,Y=452,W=376,FY=660,H=FY-Y,AX=329-X,A0=106,A1=188;
 function oben(g){
  // Obergeschoss mit Brettern statt Fenstern, Hauptdach mit Flicken und Schornstein (weg vom Weg zur Halle der Toten)
  wand(g,26,36,W-52,42,'#c4b48e',11,{risse:4,putz:2});
  [70,138,206,274].forEach(function(x,i){fenster(g,x,50,16,14,i===2?{laden:'#6e5434',schief:true}:{brett:true})});
  dach(g,{x0:16,x1:W-16,t0:62,t1:W-62,yT:6,yB:40,c:'#a5583c',seed:21,sack:2,flick:[[96,14,28,12],[214,26,22,10]],loch:[[158,18,8,5]]});
  R(g,50,0,18,28,'#7b7a68');R(g,53,2,18,24,'#3f3c33');R(g,50,0,18,24,'#8e8c78');for(var r=0;r<4;r++)R(g,51+(r&1)*4,1+r*6,8,4,'#a3a18a');R(g,48,0,22,3,'#9b9b7e');R(g,54,1,10,2,'#2a2620');
  traufschatten(g,26,41,W-52)}
 function gang(g){
  // Laubengang: Rückwand, Bögen, Pfeiler, Fässer, Fahnen
  wand(g,0,A0-4,W,A1-A0+4,'#cdbd97',12,{risse:7,putz:4});
  var PF=[0,47,94,141,188,235,282,329,366];
  for(var a=0;a<PF.length-1;a++){var ax=PF[a]+10,aw=PF[a+1]-PF[a]-10,top=A0+22,cx=ax+aw/2;
   if(ax<AX&&ax+aw>AX){R(g,ax,top,aw,A1-top,'#3d3127');disc(g,cx,top,aw/2,'#3d3127');sockel(g,ax,A1-16,aw,16,a*7);continue}   // Bucht über dem Abgang: Brüstung statt Fässern
   disc(g,cx,top,aw/2,'#2c241c');R(g,ax,top,aw,A1-top,'#2c241c');R(g,ax,A1-26,aw,26,'#4a3c2e');R(g,ax,A1-27,aw,1,'#5c4a38');
   if(a!==2&&a!==5){fass(g,ax+3,A1,a);if(aw>36)fass(g,ax+aw-19,A1,a+9)}else fahne(g,cx-8,top-aw/2+6,16,42,a*13)}
  PF.forEach(function(px,i){var pw=i===PF.length-1?10:10;R(g,px,A0+4,pw,A1-A0-4,'#d1c29e');R(g,px,A0+4,2,A1-A0-4,'#e2d5b2');R(g,px+pw-2,A0+4,2,A1-A0-4,'#9e9072');if(hash(i*4.1)>.5)R(g,px+3,A0+30+hash(i)*30,4,6,'#9a5a3e')})}
 function vorne(g){
  dach(g,{x0:2,x1:W-2,t0:10,t1:W-10,yT:74,yB:A0+2,c:'#9c5236',seed:33,sack:3,flick:[[30,82,30,12],[300,86,26,14]],loch:[[180,88,6,4]]});
  traufschatten(g,0,A0+4,W);
  schild(g,188,76,104,16,'BARRACKS',11,{dreh:-.03});
  schild(g,AX-62,A0+12,150,10,'Lights Out. Permanently, Eventually.',7,{c:'#5a3a1e',dreh:.02});
  // Sockel mit Kellerbogen (Abgang) und Namensbrett, Namen nacheinander durchgestrichen
  sockel(g,0,A1,W,H-A1,13);R(g,AX-20,A1-14,40,H-A1+14,'#6e6a58');disc(g,AX,A1-14,20,'#6e6a58');
  disc(g,AX,A1-14,16,'#1a140f');R(g,AX-16,A1-14,32,H-A1+14,'#1a140f');for(var v=0;v<9;v++){var an=Math.PI+v*Math.PI/8;R(g,AX+Math.cos(an)*18-2,A1-14+Math.sin(an)*18-2,4,4,'#a7a28c')}
  R(g,AX-12,A1-6,24,H-A1+6,'#4a321e');for(var i2=0;i2<24;i2+=6)R(g,AX-12+i2,A1-6,1,H-A1+6,'#2e1e12');R(g,AX-12,A1,24,2,'#3c3c3c');
  R(g,AX+24,A1+2,34,16,'#2e1d10');R(g,AX+25,A1+3,32,14,'#8a6a42');for(var n=0;n<4;n++){R(g,AX+27,A1+5+n*3,8+hash(n)*18,1,'#3a2a1a');if(n<3)R(g,AX+26,A1+5+n*3,30,1,'#2a1a10')}
  laterne(g,AX-28,A1-24);
  // Kreidestriche neben dem Bogen
  for(var s2=0;s2<7;s2++)R(g,AX-58+s2*3,A1+4,1,7,'#e8e2d2');R(g,AX-59,A1+8,22,1,'#e8e2d2')}
 haus({id:'barracks',ort:'barracks',x:X,y:Y,w:W,h:H,fy:FY,fuss:{x:X,y:552,w:W,h:FY-552}},[oben,gang,vorne]);
 sperre({x:X,y:552,w:W,h:FY-552});
 L4.gehkarte.setze({x:0,y:552-Z,w:X,h:FY-552+Z+4},2);   // schmale Lücke zur Westmauer (und davor) sperren: dort ragte eine Figur in die Mauer
 // Abgang zu den Baracken: Treppe nach unten, niedrige Brüstungen (0,3 Figurenhöhen)
 var GX=300,GW=58,GY=644,GF=702;
 bild({id:'barracks-abgang',x:GX,y:GY,w:GW,h:GF-GY,fy:GF,fuss:{x:GX,y:FY+2,w:GW,h:GF-FY-2},male:function(g){var h=GF-GY,top=16;
  for(var s=0;s<6;s++){var y=top+s*7,c=mix('#9b9585','#3a332a',(5-s)/5);R(g,8,y,GW-16,7,c);R(g,8,y,GW-16,1,shade(c,1.25))}
  R(g,8,top,GW-16,4,'#1f1913');
  [0,GW-8].forEach(function(x,i){R(g,x,0,8,h,'#6e6a58');sockel(g,x,0,8,h,40+i,['#a7a28c','#9b9682','#8a8572']);R(g,x,0,8,2,'#c4bea6')});
  R(g,0,h-4,GW,4,'#8a8572');R(g,0,h-4,GW,1,'#b4ae98');R(g,12,h-3,8,1,'#6d7d48')}});
 sperre({x:GX,y:FY+2,w:GW,h:GF-FY-2});frei({x:GX+10,y:FY+2,w:GW-20,h:GF-FY-4});
 // Wäscheleine mit löchriger Wäsche (Löcher sind durchsichtig)
 var LX=96,LW=136,LF=694,LP=[8,128];
 bild({id:'barracks-waesche',x:LX,y:LF-84,w:LW,h:84,fy:LF,fuss:{x:LX,y:LF-8,w:LW,h:8},male:function(g){var ph=Math.round(F*1.55);
  LP.forEach(function(px){R(g,px-2,84-ph,4,ph,'#6e5434');R(g,px-2,84-ph,1,ph,'#8a6a44');R(g,px-4,84-ph,8,2,'#5a4026')});
  var y0=84-ph+4;for(var x=LP[0];x<=LP[1];x++){var t=(x-LP[0])/(LP[1]-LP[0]);R(g,x,y0+Math.round(Math.sin(Math.PI*t)*7),1,1,'#d8cfb8')}
  [[16,22,26,'#b8ae94'],[42,14,16,'#8e8a7a'],[60,24,30,'#a89a7e'],[88,10,12,'#7e6e58'],[100,20,24,'#c4b898']].forEach(function(w,i){var t=(w[0]+w[1]/2-LP[0])/(LP[1]-LP[0]),yy=y0+Math.round(Math.sin(Math.PI*t)*7);
   for(var j=0;j<w[1];j++)R(g,w[0]+j,yy,1,w[2]-(hash(i*9+j)*4|0),j&3?w[3]:shade(w[3],.9));R(g,w[0],yy,w[1],1,shade(w[3],.8));R(g,w[0]+2,yy-1,2,3,'#6e5434');R(g,w[0]+w[1]-4,yy-1,2,3,'#6e5434');
   for(var k=0;k<2+i%2;k++){var hx=w[0]+3+hash(i*5+k)*(w[1]-7),hy=yy+5+hash(i*7+k)*(w[2]-12);g.clearRect(Math.round(hx),Math.round(hy),3,2+(k&1))}})}});
 LP.forEach(function(px){sperre({x:LX+px-3,y:LF-6,w:6,h:6})});
})();

// ═══ Medicus (Südwest der Kaserne; ordentliche Fassade, Hintertür zum Totengräber ausgetreten) ═══
(function(){var X=95,Y=765,W=420,FY=960,H=FY-Y,D=449-X;
 var WT=90,PL=180;
 function wandM(g){
  wand(g,10,WT-4,W-20,PL-WT+4,'#ddcca4',41,{risse:2,putz:1,sauber:true})}
 function dachM(g){
  dach(g,{x0:2,x1:W-2,t0:60,t1:W-60,yT:10,yB:WT,c:'#a64c32',seed:43,flick:[[140,40,24,12]]});
  R(g,300,0,18,34,'#7b7a68');R(g,302,2,18,30,'#3f3c33');R(g,300,0,18,30,'#8e8c78');for(var r=0;r<5;r++)R(g,301+(r&1)*5,1+r*6,8,4,'#a3a18a');R(g,298,0,22,3,'#9b9b7e');R(g,304,1,10,2,'#2a2620');R(g,296,30,26,3,'#5a2a1c');
  traufschatten(g,10,WT+1,W-20)}
 function vorneM(g){
  sockel(g,10,PL,W-20,H-PL,47);
  // Tür mit Steinbogen, grünes Kreuz, Laterne
  tuer(g,D-21,H-73,42,73,{bogen:true,c:'#6b4a2c',rahmen:'#a7a28c'});R(g,D-14,H-3,28,3,'#8a8572');
  disc(g,D,WT+14,9,'#e9e2d2');disc(g,D,WT+14,8,'#f4efe2');R(g,D-6,WT+12,12,4,'#3f7a3a');R(g,D-2,WT+8,4,12,'#3f7a3a');
  laterne(g,D+34,WT+38);
  // Fenster mit Läden und Blumenkästen, Unterkante 0,6, Höhe 0,4 Figurenhöhen
  var FU=H-Math.round(F*.6),FH=Math.round(F*.4);fenster(g,52,FU-FH,28,FH,{laden:'#5f7a4a',blumen:true});fenster(g,204,FU-FH,28,FH,{laden:'#5f7a4a',blumen:true,schief:true});
  // Tafel „Days Without Deaths: 0“, die 0 tief eingeritzt
  R(g,104,WT+30,68,44,'#2e1d10');R(g,105,WT+31,66,42,'#3a3a34');R(g,106,WT+32,64,40,'#46463e');
  text(g,'DAYS WITHOUT',138,WT+39,7,'#e8e2d2','center',60);text(g,'DEATHS:',130,WT+50,8,'#e8e2d2','center',40);
  text(g,'0',159,WT+51,15,'#9e9a8c');text(g,'0',158,WT+50,15,'#16160f');
  for(var e=0;e<5;e++)R(g,112+e*3,WT+62,1,6,'#c8c2b2');R(g,111,WT+65,15,1,'#c8c2b2');
  // Schilder: Name auf dem Dach, Spruch an der Traufe, Wegweiser zur Hintertür
  schild(g,200,46,104,17,'MEDICUS',11);schild(g,200,67,124,10,'Success Rate: Mixed',7,{c:'#5a3a1e'});
  schild(g,40,WT+16,56,10,'Exit: rear',6,{c:'#7a5a36',dreh:-.12});R(g,64,WT+14,4,1,'#f3e2b8');R(g,66,WT+13,1,3,'#f3e2b8')}
 // KHH (MEDICUS_FAHRPLAN.md): das neue Haus und sein Umfeld zeichnet ludus/medicushaus.js, das alte nur noch mit ?khh=0, ?kh=0 oder ohne markt.js
 var KHH=!!(root.L4MARKT&&root.L4MARKT.werk)&&!/[?&]khh?=0(?![0-9])/.test(root.location&&root.location.search||'');
 if(!KHH)haus({id:'medicus',ort:'medicus',x:X,y:Y,w:W,h:H,fy:FY,fuss:{x:X,y:870,w:W,h:FY-870}},[wandM,dachM,vorneM]);
 sperre({x:X,y:870,w:W,h:FY-870});
 L4.gehkarte.setze({x:0,y:870-Z,w:X,h:FY-870+Z+4},2);   // Lücke zur Westmauer (nur ausgetretener Pfad zur Hintertür, nicht begehbar)
 // Trampelpfad zur Hintertür (flach)
 bild({id:'medicus-pfad',x:X-22,y:870,w:28,h:112,ebene:'boden',male:function(g){if(root.L4GL)return;for(var y=0;y<112;y++){var w=10+Math.round(Math.sin(y*.11)*2),x=8+Math.round(Math.sin(y*.05)*4);R(g,x,y,w,1,y%5?'#a8865a':'#9a7a50')}
  for(var k=0;k<10;k++)R(g,9+hash(k)*8,hash(k*3)*108,3,2,'#7e6240')}});
 if(KHH)return;
 // Kräuterbeet mit Säge, Bank, Schubkarre mit Laken (ein Fuß schaut heraus), Kräutertopf an der Tür
 var DINGE=[
  ['medicus-beet',112,994,84,34,function(g,w,h){R(g,0,h-12,w,12,'#5a3e24');R(g,0,h-12,w,2,'#7a5a36');R(g,2,h-10,w-4,7,'#4a3420');
   for(var i=0;i<w-6;i+=5){var hh=8+(hash(i)*8|0);R(g,3+i,h-10-hh,3,hh,'#4f7a3a');R(g,3+i,h-10-hh,3,2,i%3?'#7a6aa8':'#6f9a4a')}
   g.save();g.translate(w*.62,h-11);g.rotate(-.5);R(g,0,-24,5,22,'#a9adb0');for(var t=0;t<22;t+=2)R(g,-1,-24+t,1,1,'#7a7e80');R(g,-1,-30,7,7,'#6b4a2c');g.restore()}],
  ['medicus-bank',218,986,56,22,function(g,w,h){var sh=Math.round(F*.25);R(g,2,h-sh,w-4,4,'#7a5a36');R(g,2,h-sh,w-4,1,'#9a7a50');R(g,0,h-sh-2,w,3,'#8a6a42');R(g,4,h-sh+4,4,sh-4,'#5a4026');R(g,w-8,h-sh+4,4,sh-4,'#5a4026');R(g,w*.4,h-sh-2,8,2,'#5a4026')}],
  ['medicus-karre',296,992,58,30,function(g,w,h){var th=Math.round(F*.45);disc(g,8,h-7,7,'#3a2a1a');disc(g,8,h-7,5,'#6b4a2c');disc(g,8,h-7,2,'#3a2a1a');
   poly(g,[6,h-th+4,w-10,h-th+4,w-14,h-8,14,h-8],'#6e5032');R(g,6,h-th+4,w-16,2,'#8a6a42');R(g,w-14,h-10,10,3,'#5a4026');R(g,w-12,h-8,3,8,'#5a4026');
   oval(g,w/2-2,h-th+2,18,6,'#d8d0bc');oval(g,w/2,h-th,12,4,'#e8e2d2');R(g,8,h-th+1,6,4,'#c89a78');R(g,6,h-th+2,3,3,'#b8886a')}],
  ['medicus-topf',478,978,18,30,function(g,w,h){R(g,3,h-12,12,12,'#a0583a');R(g,2,h-13,14,3,'#b8684a');for(var i=0;i<14;i+=2)R(g,2+i,h-13-6-(hash(i)*8|0),2,7+(hash(i)*8|0),'#5a8a3e')}]];
 DINGE.forEach(function(d){var w=d[3],h=d[4],x=d[1],fy=d[2],fn=d[5];bild({id:d[0],x:x,y:fy-h,w:w,h:h,fy:fy,fuss:{x:x,y:fy-8,w:w,h:8},male:function(g){fn(g,w,h)}});sperre({x:x,y:fy-8,w:w,h:8})});
})();

// ═══ Slave Market (Südwest): Podest aus alten Kistenbrettern (0,35 Figurenhöhen), Sonnendach, Treppe rechts vorn, fünf Plätze, Händler unten links ═══
(function(){var X=144,W=402,DX0=150,DX1=540,DY0=1170,DY1=1250,PH=Math.round(F*.35),FY=DY1+PH+4,TOP=1066,VAL=1124,
  TR={x:494,w:42};
 OUT.podest={x0:DX0,x1:DX1,y0:DY0,y1:DY1,hoehe:PH,plaetze:[200,272,345,418,488].map(function(x){return{x:x,y:1214}})};
 OUT.haendler={x:118,y:1262};
 // hinterer Teil: Deck (Fußlinie = Hinterkante), hintere Pfosten, zwei Fässer, Kistenaufdrucke
 bild({id:'slave-market',ort:'slave-market',x:X,y:TOP,w:W,h:DY1-TOP+2,fy:DY0,fuss:{x:X,y:DY0-4,w:W,h:4},male:function(g){var o=X,t=TOP;
  [DX0,DX1-8].forEach(function(px){R(g,px-o,VAL-t,8,DY0-VAL+4,'#6e5032');R(g,px-o,VAL-t,2,DY0-VAL+4,'#8a6a42')});
  for(var y=DY0;y<DY1;y+=7){var s=y*1.3;for(var x=DX0;x<DX1;){var bl=40+(hash(s+x)*60|0),c=['#9c7a50','#8e6e46','#a8865a','#86663e'][(hash(s+x*.3)*4)|0];bl=Math.min(bl,DX1-x);
    R(g,x-o,y-t,bl,6,c);R(g,x-o,y-t,bl,1,shade(c,1.2));R(g,x-o+bl-1,y-t,1,6,shade(c,.6));if(hash(s*2+x)>.85)R(g,x-o+4,y-t+2,2,2,'#3a2a1a');x+=bl}
   R(g,DX0-o,y+6-t,DX1-DX0,1,'#4a3420')}
  R(g,DX0-o+190,DY0+8-t,22,6,'#2a1d12');
  text(g,'THIS SIDE UP',DX0-o+90,DY0+24-t,7,'#5a3a1e','center');text(g,'FRAGILE',DX0-o+300,DY0+45-t,7,'#6a2a1e','center');R(g,DX0-o+276,DY0+45-t,48,1,'#6a2a1e');
  fass(g,DX0-o+12,DY0+26-t,3);fass(g,DX1-o-30,DY0+26-t,8)}});
 // vorderer Teil: Vorderkante, Treppe, vordere Pfosten mit Preisbrett, Sonnendach mit Namen, „No Refunds“ und Kreide „No Returns Either“
 function kante(g){var o=X,t=TOP;
  for(var y=DY1;y<DY1+PH;y+=6){for(var x=DX0;x<DX1;){var bl=50+(hash(y+x)*70|0);bl=Math.min(bl,DX1-x);var c=['#7e5e38','#735434','#8a6a42'][(hash(y*.7+x)*3)|0];R(g,x-o,y-t,bl,5,c);R(g,x-o,y-t,bl,1,shade(c,1.18));x+=bl}R(g,DX0-o,y+5-t,DX1-DX0,1,'#3a2818')}
  R(g,DX0-o,DY1-t,DX1-DX0,2,'#b08a5a');
  for(var s=0;s<3;s++){var sy=DY1+s*Math.round(PH/3)+2,sx=TR.x-o+s*2;R(g,sx,sy-t,TR.w,Math.round(PH/3),'#8e6e46');R(g,sx,sy-t,TR.w,2,'#b08a5a');R(g,sx,sy-t+Math.round(PH/3)-1,TR.w,1,'#4a3420')}
  schild(g,(DX0+DX1)/2-o-30,DY1+3-t,62,12,'No Refunds',8,{c:'#5a3a1e'});text(g,'no returns either',(DX0+DX1)/2-o+64,DY1+10-t,7,'#ece6d6','center');
  [DX0,DX1-8].forEach(function(px){R(g,px-o,VAL-t,8,DY1-VAL+PH,'#6e5032');R(g,px-o,VAL-t,2,DY1-VAL+PH,'#9a7a50');R(g,px-o+6,VAL-t,2,DY1-VAL+PH,'#4a3420')});
  R(g,DX0-o+8,1176-t,46,36,'#2e1d10');R(g,DX0-o+9,1177-t,44,34,'#c8b48a');
  [['300',1183],['200',1191],['150',1199]].forEach(function(p){text(g,p[0],DX0-o+31,p[1]-t,7,'#4a3420','center');R(g,DX0-o+21,p[1]-t,20,1,'#8a2a1e')});
  text(g,'100 g',DX0-o+31,1207-t,7,'#8a2a1e','center')}
 function sonnendach(g){var o=X,t=TOP;
  // Sonnendach: Streifen rot und hell, ausgeblichen, Flicken, ausgefranste Kante
  for(var x2=DX0-4;x2<DX1+4;x2++){var st=((x2-DX0+4)/22|0)&1,c2=st?'#b8473a':'#e4d6b8',f=(x2-DX0)/(DX1-DX0);c2=mix(c2,'#d8c8a8',.15+.1*Math.sin(f*9));R(g,x2-o,TOP-t+4,1,VAL-TOP-4,shade(c2,.92+.12*f));R(g,x2-o,TOP-t+4,1,2,shade(c2,1.1))}
  R(g,DX0-o+250,TOP-t+20,20,16,'#9a8a6a');R(g,DX0-o+251,TOP-t+21,18,1,'#c4b48e');for(var k=0;k<4;k++)R(g,DX0-o+252+k*4,TOP-t+19,1,18,'#5a4a32');
  g.clearRect(DX0-o+120,TOP-t+36,4,3);g.clearRect(DX0-o+330,TOP-t+28,3,3);
  for(var x3=DX0-4;x3<DX1+4;x3+=11){var c3=(((x3-DX0+4)/22|0)&1)?'#a33e32':'#d8caa8',d=10+(hash(x3)*5|0);if(hash(x3*2.2)<.08)continue;R(g,x3-o,VAL-t,11,d,c3);R(g,x3-o,VAL-t+d,9,2,shade(c3,.7));R(g,x3-o+10,VAL-t,1,d,shade(c3,.7))}
  R(g,DX0-o-4,VAL-t-1,DX1-DX0+8,2,'#7a2a20');
  schild(g,(DX0+DX1)/2-o,VAL-t-16,120,15,'SLAVE MARKET',10,{c:'#6a4526'})}
 haus({id:'slave-market-vorn',x:X,y:TOP,w:W,h:FY-TOP,fy:FY,fuss:{x:X,y:DY1,w:W,h:FY-DY1}},[kante,sonnendach]);
 L4.gehkarte.setze({x:DX0-RAND-8,y:DY0-Z,w:DX1-DX0+2*RAND+16,h:FY-DY0+Z},2);frei({x:DX0+2,y:DY0+2,w:DX1-DX0-4,h:DY1-DY0-4});frei({x:TR.x,y:DY1-2,w:TR.w,h:FY-DY1+2});
})();

// ═══ Troop Yard (Mitte-Süd): festgetretener Platz, Kartentisch mit Messerkerben und umgefallenen Fähnchen, drei Feldzeichen, Schild ═══
(function(){
 bild({id:'troop-yard',ort:'troop-yard',x:648,y:1004,w:226,h:144,ebene:'boden',male:function(g){if(root.L4GL)return;var w=226,h=144;
  for(var y=0;y<h;y++){var e=Math.round(Math.sqrt(Math.max(0,1-Math.pow((y-h/2)/(h/2),2)))*w/2*(.92+.08*Math.sin(y*.3)));R(g,w/2-e,y,2*e,1,y%7?'#bf9c64':'#b8955c')}
  for(var k=0;k<70;k++){var fx=30+hash(k*1.7)*(w-60),fy=16+hash(k*2.9)*(h-32);R(g,fx,fy,3,2,'#a2804c');R(g,fx+1,fy+3,2,2,'#a2804c')}
  for(var gx=50;gx<w-40;gx+=30)for(var gy=30;gy<h-20;gy+=4)if(hash(gx+gy)>.4)R(g,gx,gy,1,2,'#d8c9a4')}});
 // Kartentisch (0,45 Figurenhöhen) mit zwei Kisten als Hocker
 var TX=712,TF=1118,TW=160,TH=60;
 bild({id:'troop-yard-tisch',x:TX,y:TF-TH,w:TW,h:TH,fy:TF,fuss:{x:TX,y:TF-24,w:TW,h:24},male:function(g){var th=Math.round(F*.45),top=TH-th,o=30;
  [[0,'#8a6a42'],[TW-20,'#7e5e38']].forEach(function(c){var ch=Math.round(F*.35);R(g,c[0]+2,TH-ch,18,ch,c[1]);R(g,c[0]+2,TH-ch,18,2,shade(c[1],1.2));R(g,c[0]+2,TH-ch+6,18,1,shade(c[1],.6));linie(g,c[0]+3,TH-ch+3,c[0]+18,TH-2,shade(c[1],.6))});
  R(g,o+4,top+6,4,th-6,'#4a3420');R(g,o+92,top+6,4,th-6,'#4a3420');R(g,o+10,top-14,4,14,'#3e2a18');R(g,o+86,top-14,4,14,'#3e2a18');
  R(g,o,top-22,100,24,'#6e5032');R(g,o,top-22,100,2,'#8a6a42');R(g,o,top+2,100,6,'#5a4026');R(g,o,top+2,100,1,'#7a5a36');
  R(g,o+12,top-20,76,19,'#d8c8a0');R(g,o+13,top-19,74,1,'#ece0c0');for(var i=0;i<6;i++)linie(g,o+15+i*12,top-17+(i&1)*4,o+22+i*12,top-6+(i%3)*2,'#8a7a5a');
  R(g,o+40,top-13,10,6,'#7a8a9a');R(g,o+60,top-16,7,4,'#7a8a9a');
  [[20,-15,1],[33,-8,0],[47,-17,0],[56,-9,0],[70,-12,0],[78,-5,1]].forEach(function(f){if(f[2]){R(g,o+f[0],top+f[1]-6,1,7,'#3a2a1a');R(g,o+f[0]+1,top+f[1]-6,4,3,'#b8473a')}else{R(g,o+f[0],top+f[1],6,1,'#3a2a1a');R(g,o+f[0]+5,top+f[1]-2,3,3,'#b8473a')}});
  for(var k=0;k<9;k++)R(g,o+3+hash(k)*94,top-21+hash(k*5)*3,3,1,'#3e2a18');
  R(g,o+91,top-36,2,16,'#c4c8cc');R(g,o+90,top-36,1,14,'#e4e8ec');R(g,o+89,top-40,4,5,'#3e2a18')}});
 L4.gehkarte.setze({x:TX-RAND-4,y:TF-24-Z,w:TW+2*RAND+8,h:24+Z+4},2);
 // Feldzeichen (2,6 Figurenhöhen): Adler, Hand, Kranz; das rechte schief und mit Strick festgebunden, das mittlere geflickt
 [[668,'adler',0],[762,'hand',0],[856,'kranz',.12]].forEach(function(e,i){var bx=e[0],fy=1028,ph=Math.round(F*2.6),w=40,h=ph+8;
  bild({id:'troop-yard-zeichen-'+i,x:bx-w/2,y:fy-h,w:w,h:h,fy:fy,fuss:{x:bx-w/2,y:fy-8,w:w,h:8},male:function(g){g.save();g.translate(w/2,h-2);g.rotate(e[2]);
   R(g,-2,-ph,4,ph,'#6e5434');R(g,-2,-ph,1,ph,'#8a6a44');R(g,-6,-4,12,4,'#8a8572');
   R(g,-14,-ph+28,28,3,'#7a5a2a');var cl=i===1?'#8e3a2a':'#9e2b22';for(var x=-12;x<12;x++){var dl=30-(hash(i*20+x)*5|0);R(g,x,-ph+31,1,dl,cl)}
   if(i===1){R(g,-6,-ph+38,9,10,'#7a6a52');R(g,-6,-ph+38,9,1,'#5a4a32')}R(g,-4,-ph+42,8,8,'#c9a24a');
   for(var d=0;d<3;d++)disc(g,0,-ph+12-d*6+(d?0:4),4-d*.5,'#c9a24a');
   if(e[1]==='adler'){R(g,-12,-ph+2,24,4,'#c9a24a');R(g,-12,-ph,4,3,'#a8823a');R(g,8,-ph,4,3,'#a8823a');R(g,-3,-ph-6,6,8,'#c9a24a');R(g,2,-ph-4,3,2,'#a8823a')}
   else if(e[1]==='hand'){R(g,-5,-ph-8,10,10,'#c9a24a');for(var f=0;f<4;f++)R(g,-5+f*3,-ph-14,2,7,'#c9a24a');R(g,5,-ph-6,3,5,'#c9a24a')}
   else{disc(g,0,-ph-2,8,'#6f8a42');disc(g,-2,-ph-6,2,'#8aa852');g.clearRect(-4,-ph-6,9,9);R(g,-8,-ph+2,3,2,'#c9a24a')}
   g.restore();if(e[2]){R(g,w/2+8,h-34,2,32,'#8a7a5a');linie(g,w/2+8,h-34,w/2+3,h-60,'#b8a878')}}});
  sperre({x:bx-w/2,y:fy-8,w:w,h:8})});
 // Schild am Pfosten vorn links (1,6 Figurenhöhen)
 var SX=634,SF=1146,SW=72,SH=Math.round(F*1.7);
 bild({id:'troop-yard-schild',x:SX,y:SF-SH,w:SW,h:SH,fy:SF,fuss:{x:SX,y:SF-8,w:SW,h:8},male:function(g){R(g,8,6,4,SH-6,'#6e5434');R(g,8,6,1,SH-6,'#8a6a44');
  schild(g,SW/2+4,6,SW-10,24,'TROOP YARD',9,{dreh:-.04});schild(g,SW/2+4,30,SW-8,13,'Plans Subject to Death',6,{c:'#5a3a1e',dreh:.05})}});
 sperre({x:SX,y:SF-8,w:SW,h:8});
})();
})(typeof self!=='undefined'?self:this);
