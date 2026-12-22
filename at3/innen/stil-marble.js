// WAS DIE DATEI TUT: Baustil „Marble“ (Velarian, Sophron) für die Innenräume (AT3INNEN aus innenraum.js, Schritt NA3, NACHTARBEIT_FAHRPLAN.md). Ein Stil ist nur Farben, Muster und eigene Teile, nie eigener Ablauf:
// wand(w) und boden(w) liefern Listen kleiner Zeichenschritte f(g) (Rückwand y 0–108, Boden y 108–346), tuer(g, w, t) mit t {x, w, art: haustuer|innentuer|eisentuer|bogen}, fenster(g, w, f) mit f {x, w, h0, h1 (Höhe über dem Boden), rund},
// schnitt(g, w) die weggelassene Vorderwand und die Seiten; eigen sind Möbel, die es nur in diesem Stil gibt. w = Werkzeuge (R, shade, hs …), w.q Güte 0–2, w.P Raumplan (w.P.wand, w.P.boden, w.P.emblem).
// Bemalter Putz mit abgeplatzten Stellen, Marmorsockel, Mosaik mit fehlenden Steinen, Säulen mit Hohlkehlen, Ahnenmasken. Vorlage für NA7a bis NA7d. Kein eigener Notausschalter: gehört zu ?na3=0.
(function(root){
'use strict';
var I=root.AT3INNEN||(typeof require==='function'?require('../innenraum.js'):null);if(!I)return;
var Z=I.werk,R=Z.R,hs=Z.hs,sh=Z.shade,oval=Z.oval,linie=Z.linie,text=Z.text,O='#1d130c',WF=Z.WF,X0=Z.X0,X1=Z.X1,UN=Z.UN;
var M=['#d9d0bf','#cfc5b2','#e6decf','#c3b8a3'],GOLD='#d9ad48',BRONZE='#b98a3c';
var WAND={rot:{f:['#a33a2c','#b2452f'],n:['#c98f36','#d49b42'],fries:'#2b1c1c',sock:['#2e3a36','#3d4b45'],lin:'#ead9a8'},blau:{f:['#2f5a72','#366680'],n:['#8e3040','#9c394a'],fries:'#1c2538',sock:['#4a2f38','#5c3c46'],lin:'#e6d6a4'},
 gruen:{f:['#b5822f','#c28f3a'],n:['#3c5e46','#466c51'],fries:'#241c14',sock:['#5a2a22','#6d352b'],lin:'#f0e2b8'},hof:{f:['#d8c8a4','#e0d2b0'],n:['#cdbb94','#d6c5a0'],fries:'#7a3a28',sock:['#93402e','#a34b36'],lin:'#8a3a28'}};
function marmor(g,x,y,w,h,c,s){R(g,x,y,w,h,c);for(var i=0;i<w*h/90;i++){var px=x+hs(i,1,s)*w|0,py=y+hs(i,2,s)*h|0,l=3+(hs(i,3,s)*8|0);for(var k=0;k<l;k++){var a=px+k,b=py+(hs(k,i,s)>.5?1:0)+(k>>2);if(a<x+w&&b<y+h)R(g,a,b,1,1,sh(c,hs(i,4,s)>.5?.84:1.14))}}}
function maeander(g,x0,x1,y,c,d){for(var x=x0;x<x1;x+=10){var b=Math.min(9,x1-x);R(g,x,y,b,1,c);if(b<9)continue;R(g,x,y,1,6,c);R(g,x,y+5,7,1,c);R(g,x+6,y+2,1,4,c);R(g,x+3,y+2,4,1,c);R(g,x+8,y,1,7,c);R(g,x+8,y+6,2,1,c)}}
// Abgeplatzter Putz: Ziegel darunter
function loch(g,x,y,r,s){for(var j=-r;j<=r;j++){var w=Math.round(Math.sqrt(r*r-j*j)*(1.1+.5*hs(j,1,s)));R(g,x-w-1,y+j,w*2+2,1,'#e8dcc2');}for(j=-r+1;j<r;j++){w=Math.round(Math.sqrt(r*r-j*j)*(1.0+.5*hs(j,1,s)))-1;if(w<1)continue;for(var k=-w;k<w;k++){var zi=Math.floor((y+j)/4),f=(y+j)%4===0||(x+k+(zi&1)*4)%9===0?'#6e5a48':['#a05a3e','#b0664a','#8e4e36'][hs(Math.floor((x+k+(zi&1)*4)/9),zi,3)*3|0];R(g,x+k,y+j,1,1,f)}}}
function riss(g,x,y,l,s,c){for(var i=0;i<l;i++){R(g,x,y+i,1,1,c);if(hs(i,1,s)>.55)x+=hs(i,2,s)>.5?1:-1;if(hs(i,3,s)>.93)for(var k=1;k<5;k++)R(g,x+k,y+i+(k>>1),1,1,c)}}

function wand(w){var P=w.P,F=WAND[P.wand]||WAND.rot,L=[],s=w.seed,x,arm=w.q===0;
 if(P.offen)return hofwand(w,F);
 // Grund in Felder: abwechselnd Haupt- und Nebenfarbe, schmale gemalte Säulchen dazwischen
 var felder=[],fx=X0;while(fx<X1){var b=Math.min(X1-fx,58+(hs(felder.length,2,s)*3|0));if(X1-fx-b<20)b=X1-fx;felder.push([fx,b]);fx+=b}
 felder.forEach(function(f,i){L.push(function(g){var x=f[0],b=f[1],c=F[i&1?'n':'f'],j,k;R(g,x,0,b,WF,c[0]);for(j=0;j<150;j++)R(g,x+(hs(j,i,s)*(b-5)|0),24+(hs(j,i,s+1)*62|0),2+(j&3),1,hs(j,i,s+2)>.5?c[1]:sh(c[0],.9));
   if(!arm){R(g,x+7,31,b-14,1,F.lin);R(g,x+7,82,b-14,1,F.lin);R(g,x+7,31,1,52,F.lin);R(g,x+b-8,31,1,52,F.lin);R(g,x+9,33,b-18,1,sh(c[0],.7));R(g,x+9,33,1,48,sh(c[0],.7));
    // Mitte: kleines gemaltes Zeichen
    var mx=x+(b>>1),my=56;if(i%3===0){for(k=0;k<3;k++){oval(g,mx,my,8-k*2,8-k*2,k&1?F.lin:sh(c[0],.72))}R(g,mx-1,my-1,2,2,GOLD)}else if(i%3===1){linie(g,mx,my+10,mx,my-9,F.lin);for(k=0;k<4;k++){linie(g,mx,my+6-k*4,mx-7+k,my+1-k*4,F.lin);linie(g,mx,my+6-k*4,mx+7-k,my+1-k*4,F.lin)}}else{R(g,mx-5,my-6,10,12,F.lin);R(g,mx-4,my-5,8,10,sh(c[0],.6));R(g,mx-2,my-8,4,2,F.lin);linie(g,mx-7,my+9,mx+6,my+9,F.lin)}}})});
 felder.forEach(function(f,i){if(!i)return;L.push(function(g){var x=f[0]-3,c='#efe3c4';R(g,x-1,24,8,64,sh(F.f[0],.55));R(g,x,24,6,64,c);R(g,x,24,1,64,'#fffbe8');R(g,x+4,24,2,64,'#c2b28a');for(var y=28;y<86;y+=7){R(g,x+1,y,4,1,'#b89a5a');R(g,x+2,y+2,2,2,i&1?'#4f7a4a':'#a83a2c')}R(g,x-2,22,10,3,c);R(g,x-2,86,10,3,c)})});
 L.push(function(g){// Gesims, Fries, Sockel
   R(g,X0,0,X1-X0,5,'#3a2e26');for(var x=X0;x<X1;x++)R(g,x,5,1,3,x%22<3?'#5a4636':'#4a3a2e');R(g,X0,8,X1-X0,4,M[2]);R(g,X0,8,X1-X0,1,'#fffaf0');for(x=X0+1;x<X1;x+=6){R(g,x,12,4,3,M[1]);R(g,x+4,12,2,3,'#6e6454')}R(g,X0,15,X1-X0,1,'#8d8270');R(g,X0,16,X1-X0,8,F.fries)},
  function(g){maeander(g,X0+2,X1,17,GOLD);for(var j=0;j<40;j++)R(g,X0+(hs(j,5,s)*498|0),16+(hs(j,6,s)*8|0),2,1,F.fries)});
 for(var k=0;k<5;k++)(function(k){L.push(function(g){var x=X0+k*100;marmor(g,x,90,100,16,F.sock[0],s+k);for(var i=0;i<4;i++){R(g,x+i*25+2,92,21,11,F.sock[1]);marmor(g,x+i*25+3,93,19,9,F.sock[1],s+k*7+i);R(g,x+i*25+2,92,21,1,sh(F.sock[1],1.35));R(g,x+i*25+2,102,21,1,sh(F.sock[0],.6))}R(g,x,88,100,2,M[2]);R(g,x,88,100,1,'#fffaf0');R(g,x,90,100,1,'#5d5446');R(g,x,105,100,3,M[1]);R(g,x,105,100,1,M[2]);R(g,x,107,100,1,'#5d5446')})})(k);
 L.push(function(g){// benutzt: Platzer, Risse, Ruß, helle Stelle, wo etwas hing
   var n=arm?7:3;for(var i=0;i<n;i++)loch(g,60+(hs(i,8,s)*400|0),36+(hs(i,9,s)*44|0),4+(hs(i,10,s)*5|0),s+i);for(i=0;i<5;i++)riss(g,40+(hs(i,11,s)*440|0),24+(hs(i,14,s)*20|0),18+(hs(i,12,s)*40|0),s+i,'rgba(30,16,10,.55)')});
 return L}

// Innenhof: Himmel, Dachstreifen mit ausgefranster Kante (Regel 23), helle Wand dahinter
function hofwand(w,F){var L=[],s=w.seed;L.push(function(g){for(var y=0;y<24;y++)R(g,X0,y,X1-X0,1,['#141c38','#16203e','#1a2646','#1e2c50','#243459'][Math.min(4,y/5|0)]);for(var i=0;i<110;i++){var h=hs(i,3,s);R(g,X0+(hs(i,1,s)*500|0),hs(i,2,s)*20|0,1,1,h>.8?'#ffffff':h>.4?'#aebfe6':'#6a7cae')}
   // ferne Dächer der Stadt und Mond
   for(var x=X0;x<X1;x++){var d=[0,3,6,4,0,8,5,2][(x*0.021+hs(x>>5,1,s)*3|0)&7]+(Math.abs(((x+17)%46)-23)>>2);R(g,x,24-Math.min(12,d),1,12,'#0e1428')}[[64,17],[210,16],[371,18],[442,15]].forEach(function(p){R(g,p[0],p[1],2,2,'#ffb650')});
   oval(g,116,8,7,7,'#cdd8ee');oval(g,116,8,6,6,'#f4f6ff');R(g,113,5,2,2,'#c4cfe6');R(g,117,9,3,2,'#c4cfe6');R(g,114,11,2,1,'#c4cfe6');w.licht(X0,0,X1-X0,20)});
 for(var k=0;k<5;k++)(function(k){L.push(function(g){var x=X0+k*100,i,j,y;R(g,x,40,100,68,F.f[0]);for(j=0;j<150;j++)R(g,x+(hs(j,k,s)*95|0),40+(hs(j,k,s+1)*50|0),2+(j&3),1,hs(j,k,s+2)>.5?F.f[1]:sh(F.f[0],.92))});L.push(function(g){var x=X0+k*100;R(g,x,86,100,22,F.sock[0]);marmor(g,x,87,100,18,F.sock[1],s+k);R(g,x,85,100,1,F.lin);R(g,x,83,100,1,F.lin);R(g,x,105,100,3,'#6a3a2c');
   // Schatten unter dem Dach
   R(g,x,40,100,8,'rgba(20,14,24,.45)');R(g,x,48,100,5,'rgba(20,14,24,.22)')})})(k);
 L.push(function(g){for(var i=0;i<4;i++)loch(g,60+(hs(i,8,s)*400|0),56+(hs(i,9,s)*24|0),4+(hs(i,10,s)*4|0),s+i);for(i=0;i<4;i++)riss(g,40+(hs(i,11,s)*440|0),50,20+(hs(i,12,s)*20|0),s+i,'rgba(60,30,20,.5)');});
 for(k=0;k<20;k++)(function(k,z){L.push(function(g){// Ziegel: vier Reihen, unten ungleich, mal einer weg
   var x0=X0+k*100,T=['#a8512f','#b85e38','#964628','#c26a42'],j,i;for(j=z;j<=z;j++){var y=22+j*5;for(i=-1;i<17;i++){var x=x0+i*6+(j&1)*3,c=T[hs(i+k*17,j,s)*4|0],h=6+(j===3?(hs(i+k*17,9,s)*4|0):0);if(x<X0||x+6>X1+3||x<x0-3||x>=x0+100)continue;if(j===3&&hs(i+k*17,8,s)>.93){R(g,x,y,6,3,'#3a2018');continue}var br=Math.min(6,X1-x);R(g,x,y,br,h,'#4a2418');R(g,x,y,Math.min(5,br),h-1,c);R(g,x+1,y,1,h-1,sh(c,1.3));R(g,x+4,y,Math.min(1,br),h-1,sh(c,.7));if(j===3)R(g,x+1,y+h-1,3,1,sh(c,.6))}}if(z)return;R(g,x0,20,100,3,'#7a3a24');for(i=0;i<9;i++)R(g,x0+i*12,19,10,2,'#c26a42')})})(k%5,k/5|0);return L}

// ── Boden ──
function reihen(){var a=[],y=WF,i=0;while(y<UN){var h=3+(y>200?1:0)+(y>290?1:0);a.push([y,Math.min(h,UN-y),i++]);y+=h}return a}
function mosaik(w){var L=[],s=w.seed,RH=reihen(),i,TXT=null,em=w.P.emblem;
 // Schrift aus Mosaiksteinen: 5 × 5 je Buchstabe
 var B={W:['10001','10001','10101','11011','10001'],E:['1111','1000','1110','1000','1111'],C:['0111','1000','1000','1000','0111'],O:['0110','1001','1001','1001','0110'],M:['10001','11011','10101','10001','10001'],L:['1000','1000','1000','1000','1111'],' ':['0000','0000','0000','0000','0000']},SZ=[],cx=0;(em||'').split('').forEach(function(c){var b=B[c]||B[' '];SZ.push([cx,b]);cx+=b[0].length+1});var TB=cx-1;
 var y0=234,bw=5,bh=4;
 function farbe(x,y,h){var dx=Math.min(x-X0,X1-x),dy=Math.min(y-WF,UN-y),d=Math.min(dx,dy*1.2);if(d<5)return'#8d3a2c';if(d<9)return'#e4d8bc';if(d<21){var u=((x+y*(dy*1.2<dx?0:1))/3|0)%8,v=(d-9)/3|0;return((v===0||v===3)||(u===0)||(v===1&&u<4)||(v===2&&u===4))?'#26303c':'#dccfae'}if(d<24)return'#c08a3a';if(d<27)return'#dccfae';
  // Mittelfeld mit Kranz
  var ex=(x-260)/132,ey=(y-243)/56,r=Math.sqrt(ex*ex+ey*ey);if(r<1){if(r>.93)return'#26303c';if(r>.86)return'#c08a3a';if(r>.80)return'#26303c';if(r>.70){var a=Math.atan2(ey,ex)*14/Math.PI;return Math.abs(a-Math.round(a))<.22?'#8d3a2c':h>.5?'#4f7a5a':'#3f684c'}return h>.6?'#f4ead0':'#eaddbe'}
  // außen: Rauten
  var q=((x+y*1.6)/22|0)+((x-y*1.6+900)/22|0),e=Math.min(((x+y*1.6)%22),((x-y*1.6+900)%22));if(e<2.4)return'#9a8a6a';return q%2?'#d8b98a':'#e6d6b0'}
 RH.forEach(function(r){L.push(function(g){var y=r[0],h=r[1],z=r[2],x=X0-((z&1)*2),k=0;R(g,X0,y,X1-X0,h,'#8a7a5e');while(x<X1){var b=4,q=hs(k,z,s),a=Math.max(X0,x),e=Math.min(X1,x+b);if(e-a>1){var c=farbe(x+2,y+1,hs(k,z,s+4));if(rau(x/34,y/20,s)>.865||q<.006){if(q>.5)R(g,a,y,e-a-1,h-1,'#5e5242')}else{c=sh(c,.90+(q*4|0)*.06);R(g,a,y,e-a-1,h-1,c);if(q>.93)R(g,a,y,1,1,'#ffffff')}}x+=b;k++}})});
 if(em)L.push(function(g){SZ.forEach(function(p,n){p[1].forEach(function(zl,j){for(var i=0;i<zl.length;i++)if(zl[i]==='1'){var x=260-TB*bw/2+(p[0]+i)*bw|0,y=y0+j*bh;R(g,x,y,bw,bh,'#6f6250');R(g,x,y,bw-1,bh-1,sh('#23304a',.9+hs(i,j,n)*.4))}})});
  // die Lücke, wo das L war: Mörtel, der Umriss und die losen Steine daneben
  var lx=260-TB*bw/2+(SZ[2]?SZ[2][0]:0)*bw|0,i;for(i=0;i<9;i++)R(g,lx-1+(i%2),y0-2+i*2.7|0,20+(i%3)*2,3,i%2?'#5a4e3e':'#645746');B.L.forEach(function(zl,j){for(i=0;i<4;i++)if(zl[i]==='1')R(g,lx+3+i*4,y0+j*bh,3,3,'#4a3f32')});for(i=0;i<11;i++)R(g,lx+(hs(i,1,3)*34|0)-6,y0+27+(hs(i,2,3)*14|0),3,2,i&1?'#23304a':'#31425f')});
 return L}
function rau(x,y,s){var i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var a=hs(i,j,s),b=hs(i+1,j,s),c=hs(i,j+1,s),d=hs(i+1,j+1,s);return a+(b-a)*u+(c-a+(a-b-c+d)*u)*v}
function platten(w,art){var L=[],s=w.seed,y=WF,z=0;while(y<UN){(function(y,h,z){[0,1].forEach(function(halb){L.push(function(g){var x=X0,k=0,b;if(!halb)R(g,X0,y,X1-X0,h,art==='hof'?'#4e4a48':'#3a322c');x-=art==='schach'?0:hs(z,1,s)*20|0;while(x<X1){b=art==='schach'?20:art==='sektil'?24:24+(hs(k,z,s)*22|0);var a=Math.max(X0,x),e=Math.min(X1,x+b),v=hs(k,z,s+2),c;if(e-a>2&&(x>=260?1:0)===halb){
    if(art==='schach')c=(k+z)&1?'#3a4040':'#d6ccb8';else if(art==='sektil')c=(k+z)%2?'#cfc4b0':(k+z*3)%4===0?'#8a4a44':'#8d9a86';else c=['#b8ab92','#a99c84','#c4b89e','#9d917b','#b0a48c'][v*5|0];c=sh(c,.92+v*.16);
    marmor(g,a,y,e-a-1,h-1,c,s+k*31+z);R(g,a,y,e-a-1,1,sh(c,1.18));R(g,a,y+h-2,e-a-1,1,sh(c,.82));
    if(art==='sektil'){var mx=(a+e)/2|0,my=y+h/2|0,i,d=(k+z)%2?'#8d9a86':'#e2d9c6';for(i=0;i<5;i++)if(e-a>16)R(g,mx-5+i,my-i,10-i*2,1,d),R(g,mx-5+i,my+i,10-i*2,1,sh(d,.9));if(e-a>16)R(g,mx-1,my-1,3,2,'#8a4a44')}
    if(v>.93)riss(g,a+4+((e-a)*.4|0),y+1,h-2,s+k,'rgba(20,12,8,.5)');if(art==='hof'&&v<.10)for(i=0;i<6;i++)R(g,a+(hs(i,k,3)*(e-a)|0),y+h-2-(hs(i,z,3)*2|0),2,1,'#6a8a4a')}x+=b;k++}
    if(art==='hof'&&halb)for(i=0;i<10;i++){var q=hs(i,z,s+7);if(q>.6)R(g,X0+(hs(i,z,s+8)*496|0),y+h-1,3+(q*4|0),1,'#5f7f45')}})})})(y,Math.min(UN-y,(art==='schach'?11:art==='sektil'?13:13)+(y>200?1:0)+(y>280?1:0)),z++);y+=(art==='schach'?11:13)+(y>200?1:0)+(y>280?1:0)}
 L.push(function(g){// Randstreifen
   if(art==='hof')return;[[X0,WF,X1-X0,5],[X0,UN-6,X1-X0,6],[X0,WF,7,UN-WF],[X1-7,WF,7,UN-WF]].forEach(function(r,i){marmor(g,r[0],r[1],r[2],r[3],art==='schach'?'#7a4a3a':'#3c4a52',s+i)})});
 // Benutztes: Flecken, trockene Tropfen
 if(w.P.wand==='hof')for(var t=-36;t<=36;t+=6)(function(t){L.push(function(g){stern(g,260,262,s,t,Math.min(36,t+5))})})(t);
 L.push(function(g){for(var i=0;i<7;i++)oval(g,60+hs(i,1,s+9)*400,190+hs(i,2,s+9)*130,5+hs(i,3,s+9)*9,2+hs(i,4,s+9)*3,'rgba(50,28,22,.18)');if(w.P.boden!=='mosaik'&&w.P.wand!=='hof'){oval(g,300,300,9,3,'rgba(90,20,18,.45)');oval(g,309,303,4,2,'rgba(90,20,18,.45)')}});return L}
// Eingelegter Stern im Hof: acht Strahlen aus zwei Marmorsorten, Kranz ringsum, zwei Steine fehlen
function stern(g,cx,cy,s,y0,y1){for(var y=y0;y<=y1;y++)for(var x=-84;x<84;x+=2){var u=(x+.5)/84,v=y/36,r=Math.sqrt(u*u+v*v);if(r>1)continue;var a=Math.atan2(v,u),k=((a/(Math.PI/4)%1)+1)%1,t=Math.abs(k-.5)*2,c;if(r>.95||r>.80&&r<.83)c='#26303c';else if(r>.83)c=((a*18/Math.PI|0)&1)?'#8d3a2c':'#dccfae';else if(r<.13)c='#c08a3a';else if(r<.16)c='#26303c';else if(t*1.0>r*1.06+.06)c=k>.5?'#7a3a34':'#a8564a';else if(Math.abs(t-r*1.06-.06)<.03)c='#26303c';else c=hs(x>>3,y>>2,s)>.5?'#cfc2a6':'#d9cdb2';if(hs(x>>3,y>>2,s+5)>.975)c='#5a5044';R(g,cx+x,cy+y,2,1,sh(c,.92+hs(x>>1,y,s)*.12))}}
function boden(w){var a=w.P.boden;return a==='mosaik'?mosaik(w):platten(w,a==='platten'?'hof':a)}

// ── Türen und Fenster ──
function rahmen(g,x,y,b,h,q){R(g,x-7,y-7,b+14,h+7,O);R(g,x-6,y-6,b+12,h+6,M[1]);R(g,x-6,y-6,2,h+6,M[2]);R(g,x+b+4,y-6,2,h+6,'#a0957f');R(g,x-9,y-10,b+18,6,O);R(g,x-8,y-9,b+16,4,M[2]);R(g,x-8,y-9,b+16,1,'#fffaf0');R(g,x-8,y-6,b+16,1,'#a0957f');if(q){for(var i=0;i<b+10;i+=4)R(g,x-5+i,y-4,2,2,'#b0a48e')}R(g,x-1,y-1,b+2,h+1,O);R(g,x-8,y+h-4,8,4,M[0]);R(g,x+b,y+h-4,8,4,M[0])}
function blatt(g,x,y,b,h,c,q,s){R(g,x,y,b,h,c);for(var i=0;i<b;i+=6)R(g,x+i,y,1,h,sh(c,.75));for(i=0;i<b*h/40;i++)R(g,x+(hs(i,1,s)*b|0),y+(hs(i,2,s)*h|0),1,3,sh(c,hs(i,3,s)>.5?1.16:.84));R(g,x,y,1,h,sh(c,1.35));R(g,x+b-1,y,1,h,sh(c,.6))}
function tuer(g,w,t){var q=w.q,off=w.P.offen,h=off?56:70,y=WF-h,x=t.x,b=t.w,i,k;
 if(t.art==='bogen'){var r=b/2;R(g,x-7,y+4,b+14,h-4,O);R(g,x-6,y+6,6,h-6,M[1]);R(g,x+b,y+6,6,h-6,M[1]);R(g,x-6,y+6,2,h-6,M[2]);for(i=0;i<11;i++){var a=Math.PI+i/10*Math.PI,cx=x+r+Math.cos(a)*(r+3),cy=y+r+Math.sin(a)*(r+3);R(g,cx-4,cy-4,8,8,O);R(g,cx-3,cy-3,6,6,i===5?'#efe6d4':i&1?M[0]:M[3])}for(i=0;i<h;i++){var yy=y+i,bb=i<r?Math.sqrt(r*r-(r-i)*(r-i)):r;R(g,x+r-bb,yy,bb*2,1,i<h-14?'#0d0a12':['#161019','#1d1520'][i&1])}
  // Blick in den nächsten Raum: Lichtstreif
  for(i=0;i<10;i++)R(g,x+r-3-i*.7,WF-10+i,6+i*1.4,1,'#5a4530');R(g,x+r+4,y+26,2,3,'#ffb650');R(g,x+r+3,y+29,4,1,'#6a4a2a');w.licht(x+r+3,y+25,4,5);return}
 rahmen(g,x,y,b,h,q);
 if(t.art==='eisentuer'){blatt(g,x,y,b,h,'#4a4e5a',q,3);for(k=0;k<5;k++){R(g,x,y+6+k*14,b,4,O);R(g,x,y+6+k*14,b,3,'#6a6e7c');for(i=2;i<b;i+=6)R(g,x+i,y+7+k*14,2,1,'#b0b6c4')}R(g,x+4,y+28,10,14,O);R(g,x+5,y+29,8,12,BRONZE);R(g,x+8,y+33,2,5,O);R(g,x+b-9,y+22,6,4,O);R(g,x+b-8,y+23,4,2,'#ffb650');Z.zettel(g,['NOT A','VAULT'],x+3,y+46,b-6,13,{px:7});return}
 if(t.art==='haustuer'){var m=b>>1;blatt(g,x,y,m,h,'#6e3a22',q,5);blatt(g,x+m,y,b-m,h,'#7a4228',q,6);R(g,x+m-1,y,2,h,O);
  for(k=0;k<4;k++)for(i=0;i<8;i++){var nx=x+5+i*((b-10)/7)|0;R(g,nx,y+6+k*17,2,2,GOLD);R(g,nx+1,y+7+k*17,1,1,O)}
  // fünf Riegel und ein Querbalken
  for(k=0;k<5;k++){var ry=y+12+k*11;R(g,x+m-15,ry-1,30,6,O);R(g,x+m-14,ry,28,4,k&1?'#7a7e8c':BRONZE);R(g,x+m-14,ry,28,1,k&1?'#b4b9c8':'#f0cc74');R(g,x+m+4,ry-1,3,6,O);R(g,x+m+8,ry+1,2,2,O)}R(g,x-3,y+h-19,b+6,8,O);R(g,x-2,y+h-18,b+4,6,'#9a6a3c');R(g,x-2,y+h-18,b+4,1,'#c8925a');[x+4,x+b-10].forEach(function(p){R(g,p,y+h-21,6,12,O);R(g,p+1,y+h-20,4,10,'#5a5e6a')});return}
 blatt(g,x,y,b,h,off?'#5a6a4a':'#6e3f26',q,x);[[4,5],[4,(h>>1)+1]].forEach(function(p){R(g,x+p[0],y+p[1],b-8,(h>>1)-8,O);R(g,x+p[0]+1,y+p[1]+1,b-10,(h>>1)-10,off?'#4c5b3e':'#5c3420');R(g,x+p[0]+1,y+p[1]+(h>>1)-10,b-10,1,off?'#7a8c66':'#94603c')});R(g,x+b-9,y+(h>>1)-4,6,9,O);R(g,x+b-8,y+(h>>1)-3,4,7,q>1?GOLD:BRONZE);R(g,x+b-7,y+(h>>1),2,3,O);[8,h-14].forEach(function(p){R(g,x,y+p,8,3,O);R(g,x,y+p,7,2,BRONZE)});for(i=0;i<b;i++)if(hs(i,1,9)>.5)R(g,x+i,WF-1,1,1,'#ffb650')}
function fenster(g,w,f){var x=f.x,b=f.w,y1=WF-f.h1,y0=WF-f.h0,r=b/2,m=x+r,y,i;function br(y){return f.rund&&y<y1+r?Math.sqrt(Math.max(0,r*r-(y1+r-y)*(y1+r-y))):r}
 for(y=y1-5;y<y0+3;y++){i=f.rund&&y<y1+r?Math.sqrt(Math.max(0,(r+5)*(r+5)-(y1+r-y)*(y1+r-y))):r+5;R(g,m-i-1,y,i*2+2,1,O);R(g,m-i,y,i*2,1,M[1]);R(g,m-i,y,2,1,M[2])}
 for(y=y1;y<y0;y++){i=br(y);var u=(y-y1)/(y0-y1);R(g,m-i,y,i*2,1,u<.25?'#1a2748':u<.5?'#22335a':u<.75?'#2c4270':'#3a5488')}
 for(i=0;i<12;i++){var sx=x+3+hs(i,1,5)*(b-6)|0,sy=y1+3+hs(i,2,5)*(y0-y1-14)|0;if(Math.abs(sx-m)<br(sy)-1)R(g,sx,sy,1,1,i%3?'#aebfe6':'#ffffff')}
 // Mond und Dächer der Stadt
 var gx=m+(w.P.mond.mx>0?-r*.45:r*.42),gy=y1+r*.75;oval(g,gx,gy,5,5,'#c4d2ee');oval(g,gx,gy,4,4,'#f6f8ff');R(g,gx-2,gy-1,2,1,'#cbd6ea');for(i=0;i<b;i++){var d=5+Math.abs((i+x)%19-9)*.6+(hs((i+x)>>3,2,7)*5|0);R(g,x+i,y0-d,1,d,'#111a30')}R(g,m-7,y0-6,2,2,'#ffb650');w.licht(x,y1,b,y0-y1);
 // Sprossen, Bank, bei armen Häusern Bretter
 R(g,m-1,y1,2,y0-y1,'#3a4058');R(g,x,(y0+y1)/2-1,b,2,'#3a4058');R(g,x-8,y0,b+16,6,O);R(g,x-7,y0+1,b+14,4,M[2]);R(g,x-7,y0+1,b+14,1,'#fffaf0');R(g,x-7,y0+4,b+14,1,'#a0957f');if(!w.q){linie(g,x,y1+12,x+b,y1+20,'#6b5236',4)}}
// Vorderwand weggelassen: oben auf dem Mauerrest, Seitenwände im Schnitt
function schnitt(g,w){var i,s=w.seed;R(g,0,0,X0,Z.H,'#14101a');R(g,X1,0,Z.W-X1,Z.H,'#14101a');R(g,0,UN,Z.W,Z.H-UN,'#14101a');for(i=0;i<26;i++){var y=i*14;R(g,1,y+1,X0-3,12,['#3c3440','#352e3a','#443b48'][hs(i,1,s)*3|0]);R(g,X1+2,y+1,Z.W-X1-3,12,['#3c3440','#352e3a','#443b48'][hs(i,2,s)*3|0])}for(i=0;i<27;i++){var x=i*20-(hs(i,3,s)*4|0);R(g,x+1,UN+3,18,Z.H-UN-4,['#3c3440','#352e3a','#443b48'][hs(i,4,s)*3|0]);R(g,x+1,UN+3,18,1,'#5a4f5e')}R(g,X0-1,UN,X1-X0+2,2,'#77697a');R(g,X0-2,0,1,UN,'#66596a');R(g,X1+1,0,1,UN,'#66596a')}

// ══════ Eigene Teile ══════
function saeulenschaft(g,x,y0,y1,b){for(var i=0;i<b;i++){var u=i/(b-1),l=u<.12?1.0:u<.3?1.16:u<.55?1.02:u<.8?.84:.66,k=i%4===3;R(g,x+i,y0,1,y1-y0,sh(k?'#a89c86':'#dcd3c1',l))}for(i=0;i<7;i++)R(g,x+1+(hs(i,x,3)*(b-4)|0),y0+(hs(i,x,4)*(y1-y0)|0),2+(i&1),1,'#b0a48e')}
var eigen={
 saeule:{w:30,h:112,tief:12,hoch:112,rand:4,male:function(g,o,w){var h=112;R(g,3,h-9,24,9,O);R(g,4,h-8,22,7,M[1]);R(g,4,h-8,22,1,'#fffaf0');R(g,5,h-14,20,6,O);R(g,6,h-13,18,4,M[2]);R(g,6,h-10,18,1,'#a0957f');w.oben(4,h-8,22,2);R(g,7,16,16,h-29,O);saeulenschaft(g,8,17,h-14,14);
  // unten rot verputzt, wie es sich gehört, darüber Kerben
  for(var i=0;i<14;i++)R(g,8+i,h-44,1,30,sh(i%4===3?'#7a2c22':'#a33a2c',[1,1.12,1.16,1.1,1.02,1,.96,.92,.88,.84,.8,.74,.68,.62][i]));R(g,8,h-45,14,2,GOLD);
  // Kapitell mit Blättern
  R(g,5,9,20,9,O);R(g,6,10,18,7,M[1]);for(i=0;i<5;i++){R(g,7+i*4,11,2,6,M[2]);R(g,8+i*4,10,1,2,'#fffaf0');R(g,9+i*4,13,1,4,'#988c76')}R(g,1,2,28,8,O);R(g,2,3,26,5,M[2]);R(g,2,3,26,1,'#fffaf0');R(g,2,7,26,1,'#a0957f');oval(g,4,9,3,3,O);oval(g,4,9,2,2,M[0]);oval(g,25,9,3,3,O);oval(g,25,9,2,2,M[0]);
  if(o.seed%2){for(i=0;i<9;i++){R(g,11+(i%5)*1.7,h-56-(i>4?0:0),1,5,'#6e6252')}linie(g,10,h-51,19,h-56,'#6e6252')}}},
 dachsaeule:{w:16,h:88,tief:8,hoch:84,rand:3,male:function(g,o,w){var h=88;R(g,0,h-6,16,6,O);R(g,1,h-5,14,4,M[1]);R(g,1,h-5,14,1,'#fffaf0');w.oben(1,h-5,14,1);R(g,2,8,12,h-13,O);saeulenschaft(g,3,9,h-6,10);for(var i=0;i<10;i++)R(g,3+i,h-26,1,20,sh('#93402e',1.15-i*.05));R(g,3,h-27,10,1,GOLD);R(g,0,2,16,8,O);R(g,1,3,14,3,M[2]);R(g,1,3,14,1,'#fffaf0');R(g,2,6,12,3,M[0])}},
 becken:{schritte:2,w:150,h:46,tief:44,hoch:6,durch:1,rand:2,male:function(g,o,w){var h=46,i;if(!o.schritt){R(g,0,0,150,h,O);marmor(g,1,1,148,40,M[0],5);R(g,1,1,148,1,'#fffaf0');R(g,1,40,148,5,M[3]);for(i=0;i<19;i++)R(g,4+i*8,41,4,3,i&1?'#8d3a2c':'#26303c');w.oben(1,1,148,39);return}R(g,9,6,132,30,O);R(g,10,7,130,28,'#1f4256');R(g,10,7,130,4,'#6a5f50');R(g,10,10,130,1,'#2a4c5c');for(i=0;i<60;i++)R(g,12+(hs(i,1,7)*122|0),12+(hs(i,2,7)*21|0),4+(i&3),1,i&1?'#27506a':'#19384a');
  // Münzen am Grund, das Seil führt über den Rand hinein
  for(i=0;i<9;i++)R(g,20+(hs(i,3,7)*100|0),15+(hs(i,4,7)*16|0),2,1,'#b8963e');linie(g,131,1,119,20,O,3);linie(g,131,1,119,20,'#c2a878',2);R(g,130,38,12,6,O);oval(g,136,40,5,3,'#c2a878');oval(g,136,40,2,1,O)}},
 fuesse:{w:34,h:48,tief:12,hoch:30,rand:3,male:function(g,o,w){var h=48;R(g,2,h-6,30,6,O);R(g,3,h-5,28,4,M[1]);R(g,5,h-28,24,23,O);marmor(g,6,h-27,22,21,M[0],9);R(g,6,h-27,2,21,M[2]);R(g,3,h-32,28,5,O);R(g,4,h-31,26,3,M[2]);w.oben(4,h-32,26,3);Z.zettel(g,['BUSINESS','PARTNER'],6,h-22,22,12,{px:5.5,grund:'#c9a650'});
  // Marmorfüße, ab dem Knöchel gebrochen
  [[16,-3,2],[3,0,0]].forEach(function(p){var x=p[0],y=h-32+p[1],k;R(g,x-1,y-6,16,7,O);R(g,x+6,y-16+p[2],9,16,O);R(g,x+7,y-15+p[2],7,14,'#e9e2d3');R(g,x+7,y-15+p[2],2,14,'#fffaf0');R(g,x+12,y-15+p[2],2,14,'#b0a48e');R(g,x+8,y-17+p[2],2,2,'#e9e2d3');R(g,x+11,y-16+p[2],2,1,'#cfc5b2');R(g,x,y-5,14,5,'#e9e2d3');R(g,x+1,y-6,8,1,'#fffaf0');R(g,x,y-1,14,1,'#a0957f');
   for(k=0;k<4;k++)R(g,x+1+k*2,y-3,1,2,'#8d8270');linie(g,x+4,y-5,x+7,y-1,'#8a5530');linie(g,x+7,y-8,x+13,y-5,'#8a5530');R(g,x+7,y-9,7,1,'#8a5530')})}},
 sonnenuhr:{w:30,h:44,tief:14,hoch:24,rand:6,male:function(g,o,w){var h=44;R(g,5,h-6,20,6,O);R(g,6,h-5,18,4,M[1]);R(g,9,h-26,12,21,O);saeulenschaft(g,10,h-25,h-6,10);oval(g,15,h-29,14,7,O);oval(g,15,h-29,13,6,M[3]);oval(g,15,h-31,13,5,M[2]);w.oben(2,h-36,26,9);for(var i=0;i<9;i++){var a=Math.PI*(i/8);R(g,15+Math.cos(a)*10,h-31+Math.sin(a)*3.4,1,1,O)}linie(g,15,h-30,15,h-41,O,3);linie(g,15,h-31,15,h-40,BRONZE,1);linie(g,16,h-40,22,h-32,BRONZE,1);Z.zettel(g,['CLOSED','AT NIGHT'],2,h-21,26,12,{px:6})}},
 baumtopf:{schritte:4,w:52,h:92,tief:14,hoch:34,rand:12,male:function(g,o,w){var h=92,i,s=5;if(!o.schritt){linie(g,25,h-22,24,50,O,5);linie(g,26,h-22,25,50,'#6e4a2c',3);linie(g,25,58,14,40,O,3);linie(g,26,56,38,38,O,3)}for(i=o.schritt*65;i<o.schritt*65+65;i++){var a=hs(i,1,s)*6.283,r=Math.sqrt(hs(i,2,s)),x=26+Math.cos(a)*r*23,y=28+Math.sin(a)*r*25,c=i<70?'#1f3f28':['#2f5a34','#3f7040','#548a4c','#6fa05a'][Math.min(3,Math.max(0,(hs(i,3,s)*2+(1-(y-3)/52)*2.4)|0))];R(g,x,y,3,1,c);R(g,x+1,y-1,1,1,sh(c,1.2));R(g,x+1,y+1,2,1,sh(c,.8))}if(o.schritt<3)return;for(i=0;i<9;i++){x=10+hs(i,4,s)*32;y=16+hs(i,5,s)*30;R(g,x,y,4,4,O);R(g,x,y,3,3,'#f2c83c');R(g,x,y,1,1,'#fff2b0')}
  R(g,12,h-24,28,24,O);for(i=0;i<22;i++){var b=13-(i*.16|0);R(g,26-b,h-23+i,b*2,1,'#b8622f');R(g,26-b,h-23+i,4,1,'#dc8a54');R(g,26+b-5,h-23+i,5,1,'#8a4522')}R(g,10,h-26,32,6,O);R(g,11,h-25,30,4,'#c8743e');R(g,11,h-25,30,1,'#f0a878');for(i=0;i<6;i++)R(g,16+i*4,h-14,2,2,i&1?GOLD:'#8a4522')}},
 // Ahnen: fünf Nischen mit Wachsmasken, darunter die Todesursache. Die letzte schaut weg.
 ahnen:{wand:1,w:112,h:62,male:function(g,o,w){R(g,1,3,112,60,'rgba(0,0,0,.35)');R(g,0,0,112,60,O);R(g,1,1,110,58,'#6e3a24');R(g,1,1,110,2,'#a86a44');R(g,-3,-4,118,5,O);R(g,-2,-3,116,3,'#8a5030');R(g,-2,-3,116,1,GOLD);text(g,'THE FAMILY',56,6.5,7,'#e8cf8a');
  ['KNIFE','SOUP','STAIRS','SOUP','OLD AGE'].forEach(function(t,i){var x=4+i*21.4|0,y=11;R(g,x,y,19,34,O);R(g,x+1,y+1,17,32,'#2a1812');R(g,x+1,y+1,17,3,'#170c08');var c='#e2c890',d='#a8875a',cx=x+9;
   if(i===4){oval(g,cx,y+17,7,11,O);oval(g,cx,y+17,6,10,'#8a6a42');oval(g,cx+1,y+17,4,8,'#5e4528');R(g,cx-6,y+15,13,2,'#4a2a1a');R(g,cx-1,y+14,3,4,'#7a4a2a')}
   else{oval(g,cx,y+17,7,11,O);oval(g,cx,y+17,6,10,c);R(g,cx-5,y+10,4,12,sh(c,1.16));R(g,cx+3,y+10,3,14,d);R(g,cx-4,y+14,3,1,O);R(g,cx+2,y+14,3,1,O);R(g,cx-4,y+12,3,1,d);R(g,cx+2,y+12,3,1,d);R(g,cx,y+14,1,6,d);R(g,cx-1,y+19,3,1,sh(d,.8));
    if(i===0){R(g,cx-3,y+23,7,1,O);R(g,cx-4,y+22,1,1,O);R(g,cx+4,y+24,1,1,O)}else if(i===1){R(g,cx-2,y+22,5,3,O);R(g,cx-1,y+24,3,3,'#6f9a4a')}else if(i===2){R(g,cx-3,y+23,6,1,O);linie(g,cx-5,y+9,cx+3,y+17,'#6e4a2c')}else{R(g,cx-3,y+22,7,1,O);R(g,cx-2,y+21,5,1,'#4a2a1a');R(g,cx-4,y+20,2,2,'#4a2a1a');R(g,cx+3,y+20,2,2,'#4a2a1a')}R(g,cx-6,y+7,12,2,i===3?'#5a6a3a':'#8a5a34')}
   R(g,x,y+36,19,8,O);R(g,x+1,y+37,17,6,GOLD);text(g,t,cx+.5,y+40.2,i===4?5.2:6,'#2a1a10')})}},
 // Büste: zu groß für den Sockel. Der Kopf ist die echte Figur des Hausherrn (w.b.kopf), sonst ein Tuch darüber
 bueste:{w:34,h:84,tief:12,hoch:62,rand:5,male:function(g,o,w){var h=84,i;R(g,6,h-6,22,6,O);R(g,7,h-5,20,4,M[1]);R(g,10,h-34,14,29,O);saeulenschaft(g,11,h-33,h-6,12);riss(g,17,h-32,26,4,'#5a4e40');riss(g,14,h-20,14,9,'#5a4e40');R(g,7,h-38,20,5,O);R(g,8,h-37,18,3,M[2]);
  // Schultern und Tuch
  R(g,2,h-46,30,9,O);for(i=0;i<28;i++)R(g,3+i,h-45+Math.max(0,4-Math.min(i,27-i)),1,7,sh('#e2dac8',1.12-i*.016));
  for(i=0;i<34;i++){var u=i/33,b=u<.12?5+u*50:u<.55?12:u<.8?12-(u-.55)*14:8.5-(u-.8)*12;b=Math.round(b);R(g,17-b-1,h-79+i,b*2+2,1,O);[0,.15,.4,.7,1].forEach(function(t,n,L){if(!n)return;var a=Math.ceil(L[n-1]*2*b),e=Math.ceil(t*2*b);if(e>a)R(g,17-b+a,h-79+i,e-a,1,sh('#e6dfce',[1.05,1.12,.96,.76][n-1]))})}
  // Gesicht: Brauen, Augen, Nase, Mund, Locken, Lorbeer
  [[-8,1],[3,1]].forEach(function(p){R(g,17+p[0],h-66,6,2,'#a89c86');R(g,17+p[0]+1,h-63,4,2,'#f6f0e2');R(g,17+p[0]+1,h-61,4,1,'#988c76')});R(g,15,h-64,4,9,'#f4eee0');R(g,19,h-64,1,9,'#a89c86');R(g,14,h-56,7,2,'#b8ac96');R(g,12,h-51,10,1,'#7a6e5c');R(g,13,h-50,8,1,'#f4eee0');for(i=0;i<9;i++){oval(g,6+i*2.6,h-76+Math.abs(i-4)*.7,2,2,i&1?'#cfc5b2':'#efe8d8')}for(i=0;i<8;i++){R(g,5+i*3,h-72+Math.abs(i-3.5)*.6,3,1,GOLD);R(g,6+i*3,h-73+Math.abs(i-3.5)*.6,1,1,'#f4d878')}
  Z.zettel(g,'ME',9,h-22,16,8,{px:8,grund:'#c9a650'})}}
};
I.stilAnmelden('marble',{wand:wand,boden:boden,tuer:tuer,fenster:fenster,schnitt:schnitt,licht:{flamme:'#ff9a30'},stoff:['#7a3468','#8e2f2c','#2f5a6a'],eigen:eigen});
})(typeof self!=='undefined'?self:typeof globalThis!=='undefined'?globalThis:this);
