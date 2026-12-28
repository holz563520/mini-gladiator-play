// WAS DIE DATEI TUT: FI2 (FINANZEN_FAHRPLAN.md): „The Counting Chair“, die gestrandete Sänfte von Silvius Greasepalm (self.L4FINANZSTAND): Bild, bewegte Teile, Szenen, Marotten, Gang mit Sack.
// · 2 Bildpunkte je Weltpunkt, alles in einem Punktraster ohne Glättung einmal vorgezeichnet (bauen). Je Bild werden nur fertige Teile gelegt, höchstens rund 60.
// · Der Stand sagt die Wahrheit: lage = {gold, heute: [ein, aus], tage7: [Rest je Tag, höchstens 7]}. Münztürme in sechs Stufen (STUFEN), Waage nach heute, Rechenbrett nach den letzten sieben Tagen, zweites Pflaster bei Minus.
// · Regie: nur eine Szene zugleich, dieselbe frühestens nach RUHE Sekunden, dazwischen Marotten. Sprüche aus gemischten Stapeln. Zufall nur für die Darstellung.
// · Reihenfolge: Boden → Kasten hinten → Silvius → Theke, Säulen, Vorhänge, Dach → alles davor (Träger, Refund, Krähe). Beim Gang: Sack → Silvius (seine Hand liegt über dem Zipfel), siehe gang().
// · FI4: im Spiel über ludus/finanzstand.js. Vorzeichnen in Häppchen: vor laden() spaeter=true setzen, danach bauStueck(ms) rufen, bis es true gibt (ohne das baut laden() wie bisher alles am Stück). FI4 setzt den Stand mit neu() auf das Feld (LICHT für ludus/nacht.js liegt bei), FI5 nimmt gang(). Figuren und Sack: finanzen/silvius.png, .json, sack.png aus tools/fi-figur.cjs und tools/fi-bude.cjs.
(function(root){
'use strict';
var O='#22150c',D=root.document,TAU=Math.PI*2;
function hs(n){var x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function leinwand(w,h){var c=D.createElement('canvas');c.width=w;c.height=h;return c}
// ══════ Blatt: Punktraster mit harten Kanten ══════
var FC={};function farbe(s){var v=FC[s];if(v===undefined){var n=parseInt(s.length<5?s.slice(1).replace(/./g,'$&$&'):s.slice(1),16);v=FC[s]=(255<<24|(n&255)<<16|(n>>8&255)<<8|n>>16)>>>0}return v}
function Blatt(w,h,ox,oy){var A=new Uint32Array(w*h),b={w:w,h:h,ox:ox||0,oy:oy||0,a:A};
 b.p=function(x,y,f){x=Math.round(x)+b.ox;y=Math.round(y)+b.oy;if(x>=0&&y>=0&&x<w&&y<h)A[y*w+x]=f?farbe(f):0};
 b.hat=function(x,y){x+=b.ox;y+=b.oy;return x>=0&&y>=0&&x<w&&y<h&&A[y*w+x]};
 b.R=function(x,y,W,H,f){x=Math.round(x);y=Math.round(y);W=Math.round(W);H=Math.round(H);for(var j=0;j<H;j++)for(var i=0;i<W;i++)b.p(x+i,y+j,typeof f==='function'?f(x+i,y+j,i,j):f)};
 b.K=function(x,y,W,H,f){b.R(x-2,y-2,W+4,H+4,O);b.R(x,y,W,H,f)};
 b.lin=function(x0,y0,x1,y1,f,d){var n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(var i=0;i<=n;i++)b.R(x0+(x1-x0)*i/n-(d||1)/2+.5,y0+(y1-y0)*i/n-(d||1)/2+.5,d||1,d||1,f)};
 b.ell=function(cx,cy,rx,ry,f){for(var y=-Math.ceil(ry);y<=ry;y++)for(var x=-Math.ceil(rx);x<=rx;x++){var q=x*x/rx/rx+y*y/ry/ry;if(q<=1)b.p(cx+x,cy+y,typeof f==='function'?f(cx+x,cy+y,x/rx,y/ry):f)}};
 b.poly=function(L,f,rand){var y0=1e9,y1=-1e9;L.forEach(function(p){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});for(var y=Math.floor(y0);y<=y1;y++){var S=[];for(var i=0;i<L.length;i++){var p=L[i],q=L[(i+1)%L.length],c=y+.5;if((p[1]<=c)!==(q[1]<=c))S.push(p[0]+(c-p[1])/(q[1]-p[1])*(q[0]-p[0]))}S.sort(function(m,n){return m-n});for(var k=0;k+1<S.length;k+=2)for(var x=Math.round(S[k]);x<S[k+1];x++)b.p(x,y,typeof f==='function'?f(x,y,(x-S[k])/(S[k+1]-S[k]||1)):f)}
  if(rand!==0)L.forEach(function(p,i){var q=L[(i+1)%L.length];b.lin(p[0],p[1],q[0],q[1],rand||O,2)})};
 b.text=function(s,x,y,f,al,gr){var z=gr||8,c=leinwand(300,z*2+8),g=c.getContext('2d',{willReadFrequently:true});g.font=z+'px FIT';g.fillStyle='#fff';g.fillText(s,2,z+6);var W=Math.ceil(g.measureText(s).width),d=g.getImageData(0,0,300,z*2+8).data,x0=al==='l'?x:Math.round(x-W/2);for(var j=0;j<z*2+8;j++)for(var i=0;i<W+4;i++)if(d[(j*300+i)*4+3]>110)b.p(x0+i-2,y+j-z-6,f);return W};
 b.bild=function(){var c=leinwand(w,h),g=c.getContext('2d'),I=g.createImageData(w,h);new Uint32Array(I.data.buffer).set(A);g.putImageData(I,0,0);c.ox=b.ox;c.oy=b.oy;return c};return b}
// Werkstoffe: je mindestens vier Töne, Maserung, Kratzer, Rand hell oben und dunkel unten
var EICHE=['#6d4a2a','#83603a','#4e331b','#a07c4c','#5d3f23'],NUSS=['#8a6236','#a57a48','#6a4826','#c49a62','#78532c'],GOLD=['#c8922c','#e8bd4e','#8e6118','#ffe48a','#a87a1c'],SAMT=['#642048','#7b2b5a','#4a1636','#9a4478','#38102a'];
function holz(b,x,y,w,h,F,s){b.R(x-2,y-2,w+4,h+4,O);var quer=w<h;b.R(x,y,w,h,function(X,Y,i,j){var l=quer?j:i,q=quer?i:j,n=quer?w:h,r=hs(Math.floor((l+hs(q*7+s)*23)/(7+hs(q+s)*9))*3.1+q*17.3+s);if(q===0)return F[3];if(q>=n-1)return F[2];if(r>.86)return F[1];if(r<.16)return F[2];if(r<.3)return F[4];return F[0]});
 for(var k=0;k<w*h/900;k++){var a=hs(k*5+s)*(w-8)+3,c=hs(k*9+s)*(h-5)+2;b.R(x+a,y+c,3,2,F[2]);b.p(x+a+1,y+c,O);b.p(x+a+3,y+c-1,F[1])}}
function samt(F,seam){return function(x,y,u){var v=Math.sin((u===undefined?x/9:u*seam)*Math.PI),k=hs(x*3.7+y*11.3);return v>.86?(k>.3?F[3]:F[1]):v>.5?(k>.9?F[3]:F[1]):v>.12?(k>.93?F[1]:F[0]):v>-.4?(k>.8?F[0]:F[2]):F[4]}}
function schild(b,L,x,y,F,s,schief){var g=leinwand(1,1).getContext('2d');g.font='8px FIT';var w=8+Math.max.apply(0,L.map(function(l){return Math.ceil(g.measureText(l[0]).width)})),h=L.length*9+5,B=F||['#e8dcb4','#f6ecca','#c8b98a','#b0a074'];x=Math.round(x-w/2);b.R(x+1,y+h+2,w+1,2,'#1d1209');b.R(x-2,y-2,w+4,h+4,O);b.R(x,y,w,h,function(X,Y,i,j){var k=hs(X*2.3+Y*7.1+s);if(j===0)return B[1];if(j===h-1||i===w-1)return B[2];return k>.95?B[2]:k<.05?B[1]:hs((X>>2)*3+(Y>>1)*5+s)>.93?B[2]:B[0]});
 b.R(x+w-4,y+h-4,4,4,B[3]);b.p(x+w-4,y+h-4,B[1]);[[2,2],[w-4,2]].forEach(function(e){b.R(x+e[0],y+e[1],2,2,'#4a3a2a');b.p(x+e[0],y+e[1],'#8a8d90')});L.forEach(function(l,i){b.text(l[0],x+w/2,y+10+i*9,l[1]||'#2a1a10')});return w}
function muenze(b,x,y,h){b.R(x-3,y-1,8,5,O);b.R(x-2,y-1,6,3,'#e8b93e');b.R(x-2,y-1,6,1,h?'#ffe48a':'#f0cc5a');b.R(x-2,y+2,6,1,'#a8761a');b.p(x-1,y+2,'#7a5410');b.p(x+2,y+2,'#7a5410')}
function turm(b,x,y,n,s){for(var i=0;i<n;i++)muenze(b,x+Math.round(hs(i*3+s)*3-1.4),y-i*3,i===n-1)}

// ══════ Maße ══════ Ursprung = Fußpunkt der Sänfte in der Mitte, in Bildpunkten (2 je Weltpunkt)
var MASS={links:-152,rechts:152,oben:-262,unten:30,theke:-52,fussX:-6,fussY:-10};
// Lichter für ludus/nacht.js (Schritt FI4): [Kennung, Form, x, y, halbe Breite, halbe Höhe, Helligkeit, Farbe, Stärke, immer], x und y ab Fußpunkt in Weltpunkten
var LICHT=[['fi4-stand','o',54,-64,54,46,1,'255,170,70',.3],['fi4-stand','o',44,-38,34,30,.9,'255,170,70',.22],['fi4-stand','r',-41,-76,82,50,.55,'255,150,60',.1]];
var STUFEN=[50,500,2000,8000,25000];      // Kasse, ab der die nächste Stufe der Münztürme steht
function stufe(gold){var n=0;STUFEN.forEach(function(s){if(gold>=s)n++});return n}

// ══════ Vorzeichnen ══════
// Leeren Rand eines fertigen Bilds abschneiden, der Fußpunkt (ox, oy) bleibt derselbe Weltpunkt
function eng(c){var w=c.width,h=c.height,d=new Uint32Array(c.getContext('2d').getImageData(0,0,w,h).data.buffer),x0=w,y0=h,x1=-1,y1=-1,x,y;for(y=0;y<h;y++)for(x=0;x<w;x++)if(d[y*w+x]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 if(x1<0||(x1-x0+1)*(y1-y0+1)>w*h*.9)return c;var n=leinwand(x1-x0+1,y1-y0+1);n.getContext('2d').drawImage(c,-x0,-y0);n.ox=c.ox-x0;n.oy=c.oy-y0;c.width=c.height=1;return n}
var T=null;
// FI4: in Häppchen. bauTeile malt Teil für Teil (yield dazwischen), bauStueck(ms) arbeitet höchstens ms am Stück weiter (true = fertig), bauen() wie bisher alles auf einmal.
function* bauTeile(T){var W=320,H=300,OX=160,OY=266,b;
 // 1 Boden: zertretenes Gras, Schleifspuren der Sänfte, Fußspuren der Träger (gehen nur weg), Kram
 yield;b=Blatt(W+40,96,180,52);var i,a,q,v;
 yield;b.ell(3,0,134,17,function(x,y,u,w){return hs(x*3+y*7)>.35?'#4c5a2a':'#414e24'});b.ell(4,6,120,16,function(x,y,u,w){var d=u*u+w*w,k=hs((x>>1)*3.3+(y>>1)*9.1);return d>.82&&k>.5?'#5c6a30':d>.6&&k>.75?'#7a7a3c':k>.86?'#cdab70':k>.55?'#b98f56':k>.2?'#a98048':'#8f6a3a'});
 yield;[[62,12],[78,20]].forEach(function(e,r){for(i=0;i<92;i++){v=e[1]+i*.1+Math.sin(i*.09)*1.6;b.R(e[0]+i,v,1,3,hs(i+r*9)>.4?'#7a5a30':'#6a4c28');if(i%5===0)b.R(e[0]+i,v-1,2,1,'#b98f56')}});
 yield;for(i=0;i<9;i++){a=-86-i*10;v=16+i*2.4+(i%2)*6;b.R(a,v,6,3,'#7a5a30');b.R(a-3,v,2,2,'#7a5a30');b.R(a,v+3,6,1,'#a98048')}
 yield;for(i=0;i<70;i++){a=hs(i*9.1)>.5?-1:1;q=3+a*(104+hs(i*3)*38);v=-10+hs(i*5)*30;var hh=3+hs(i*7)*6|0;b.R(q,v-hh,1,hh,['#6f8a3c','#5a7230','#8fa84e'][i%3]);b.R(q+(i%2?1:-1),v-hh+1,1,hh-2,'#4c6228');if(i%9===0)b.R(q,v-hh-1,2,2,['#e8dcb4','#d8a634','#a86aa8'][i%4%3])}
 yield;[[-104,14],[-66,23],[98,10],[24,30],[118,22]].forEach(function(e,k){muenze(b,e[0],e[1],k%2)});b.R(-122,20,9,5,O);b.R(-121,20,7,4,'#efe4c2');b.R(-120,22,4,1,'#9a2a1c');b.R(-50,30,8,5,O);b.R(-49,31,6,3,'#d8c99a');
 // Kette ohne Truhe, offenes Schloss
 yield;for(i=0;i<13;i++){v=-2+Math.round(Math.sin(i*.8)*3)+i*.5;b.R(-146+i*5,v,5,4,O);b.R(-145+i*5,v+1,3,2,i%2?'#a3a5a8':'#7a7d80')}b.R(-154,-6,8,8,O);b.R(-153,-5,6,6,'#8a8d90');b.R(-152,-11,2,5,'#c9c9bb');b.R(-151,-12,5,2,'#c9c9bb');b.R(-151,-3,2,3,O);
 yield;T.boden=b.bild();
 // 2 Teppich, durchgelaufen (liegt auf dem Boden, darum eigenes Teil unter den Füßen der Besucher)
 yield;b.a.fill(0);b.poly([[-44,2],[46,2],[58,20],[-56,20]],function(x,y){var k=hs(x*3+y*5),m=(x+y*2+200)%16;if(y<4||y>17)return k>.3?'#c9962e':'#a87722';var d=Math.hypot((x-2)/20,(y-11)/6);if(d<1)return k>.75?'#b98a52':k>.4?'#a8784a':k>.15?'#8f6238':'#6e4a2a';if(m<3)return'#d8a634';if((x-y+200)%16<2)return'#5a1a24';return k>.8?'#a83a44':k>.25?'#8e2f3a':'#74242f'});for(i=0;i<20;i++)if(i!==7&&i!==13)b.R(-56+i*5.9,21,2,4+(i%3===0?2:0),i%2?'#d8b04a':'#a87722');T.teppich=b.bild();

 // 3 Kasten hinten
 yield;b=Blatt(W,H,OX,OY);
 // Tragstangen: links heil, rechts gebrochen und mit einer Schärpe geschient
 yield;holz(b,-140,-56,140,7,EICHE,3);holz(b,0,-56,98,7,EICHE,4);holz(b,96,-52,44,7,EICHE,6);[[96,-58],[99,-61],[103,-56]].forEach(function(e){b.R(e[0],e[1],2,5,'#c49a62')});
 yield;[[-146,-59],[136,-55]].forEach(function(e){b.K(e[0],e[1],8,12,GOLD[0]);b.R(e[0],e[1],8,2,GOLD[3]);b.R(e[0],e[1]+9,8,3,GOLD[2]);b.R(e[0]+2,e[1]+4,3,3,GOLD[1])});
 yield;b.R(90,-61,22,19,O);b.R(91,-60,20,17,function(x,y,i,j){return(i+j)%7<2?'#5a1a24':(i+j)%7<4?'#b8525a':hs(x+y*3)>.7?'#a03844':'#8e2f3a'});b.poly([[103,-44],[110,-44],[112,-30],[106,-26],[104,-32]],'#8e2f3a');b.R(106,-40,2,9,'#b8525a');
 // Stützen: Marmorkopf (ein Vorbesitzer), rechts Gesetzbücher
 yield;b.poly([[-82,-26],[-56,-26],[-54,-12],[-58,-1],[-80,-1],[-84,-12]],function(x,y){var k=hs(x*3+y*9);return x<-78?'#a8a08c':x>-60?'#efeadd':k>.9?'#b8b09c':k<.06?'#8a8474':'#d8d2c2'});for(i=0;i<8;i++)b.ell(-80+i*3.4,-25+(i%2)*2,2.4,2.4,i%2?'#c4bca8':'#efeadd');b.R(-78,-16,6,2,'#6b6455');b.R(-66,-16,6,2,'#6b6455');b.R(-76,-14,3,2,O);b.R(-64,-14,3,2,O);b.R(-71,-14,3,6,'#a8a08c');b.R(-73,-5,9,1,'#6b6455');b.R(-68,-20,1,4,'#8a8474');b.p(-67,-17,'#8a8474');b.R(-60,-9,4,3,'#7f9a4a');
 yield;[['#7e2430','#a83a44',30],['#35563f','#4f7a5a',26],['#3a4a72','#5a6c9a',32],['#8a5a2e','#b07c48',27]].forEach(function(e,k){var x=70-e[2]/2+(k%2)*2,y=-7-k*6;b.K(x,y,e[2],5,e[0]);b.R(x,y,e[2],1,e[1]);b.R(x+4,y+1,2,4,'#d8b04a');b.R(x+e[2]-6,y+1,2,4,'#d8b04a');b.R(x+9,y+2,8,1,'#e8dcb4')});
 // Innen: gestepptes Purpur mit Goldknöpfen, dunkel zur Decke und zu den Ecken
 yield;b.R(-90,-156,180,130,O);b.R(-88,-154,176,126,function(x,y,i,j){var m=(i+j)%18,n=(i-j+360)%18,k=hs(x*5.1+y*3.3),t=j<18?1:0,e=i<16||i>160?1:0;if(m===0||n===0)return'#2c0c20';if(m<3&&n<9)return t?'#4a1a35':'#66284b';if(m>14||n>15)return'#36102a';return t||e?(k>.6?'#3a1230':'#33102a'):k>.9?'#5a2242':k>.12?'#4a1a35':'#401630'});
 yield;for(v=0;v<7;v++)for(a=0;a<20;a++){var bx=-88+a*9,by=-154+v*18+(a%2)*9;if(bx<-84||bx>84||by>-34||hs(a*3+v*7)>.9)continue;b.R(bx-1,by-1,3,3,'#8e6118');b.R(bx-1,by-1,2,2,'#d8b04a');b.p(bx-1,by-1,'#ffe48a')}
 yield;[[-58,-92,9,6],[50,-88,7,8],[-24,-70,5,4]].forEach(function(e){b.ell(e[0],e[1],e[2]/1.6,e[3]/1.6,'#15060f');b.lin(e[0]+4,e[1]-4,e[0]+9,e[1]-8,'#7a3a5c')});
 // Mit Kreide gemalter Tresor
 yield;(function(){var c='#c9b8c8',x=-16,y=-98;b.R(x,y,24,1,c);b.R(x,y+24,24,1,c);b.R(x,y,1,25,c);b.R(x+23,y,1,24,c);for(var k=0;k<14;k++)b.p(x+8+Math.round(Math.cos(k/14*TAU)*4),y+13+Math.round(Math.sin(k/14*TAU)*4),c);b.p(x+8,y+13,c);b.R(x+17,y+10,2,6,c);b.text('SAFE',x+13,y+7,c)})();
 // Sein Bildnis, schief, geschönt
 yield;(function(){var x=24,y=-140;b.poly([[x,y+1],[x+22,y-2],[x+24,y+24],[x+2,y+27]],'#d8a634');b.poly([[x+4,y+4],[x+19,y+2],[x+20,y+20],[x+5,y+22]],function(X,Y){return hs(X+Y*3)>.5?'#4a6a5a':'#3f5c4e'},'#8e6118');b.R(x+8,y+7,8,9,'#dca37c');b.R(x+7,y+4,10,4,'#5e4224');b.R(x+9,y+10,2,1,O);b.R(x+13,y+10,2,1,O);b.R(x+9,y+13,6,2,'#f6ecd0');b.R(x+13,y+13,1,2,'#ffc82e');b.R(x+6,y+17,13,4,'#7e2430');b.p(x+4,y+1,'#fff0b0')})();
 // Regale: Gläser mit Ohren, Hoffnung und etwas mit Augen; Kassenbücher in sechs Farben, Schädel, Sanduhr
 yield;holz(b,-86,-104,62,5,NUSS,9);holz(b,44,-104,40,5,NUSS,11);[[-82,-99],[-30,-99],[48,-99],[78,-99]].forEach(function(e){b.R(e[0],e[1],3,6,O);b.R(e[0]+1,e[1],1,5,'#8e6118')});
 yield;[['#7fb0a0','#a8d0c0','#5a8a7c'],['#c98a5a','#e8b080','#9a6238'],['#a8b05a','#c8d080','#7a8238']].forEach(function(F,k){var x=-66+k*16;b.K(x,-124,12,18,function(X,Y,i,j){return i<2?F[1]:i>9||j>14?F[2]:F[0]});b.R(x+2,-122,1,10,'#f4fff8');b.R(x-1,-129,14,4,O);b.R(x,-128,12,3,'#8a6236');b.R(x,-128,12,1,'#c49a62');
  if(k===0)[[3,5],[7,9],[4,12]].forEach(function(e){b.R(x+e[0],-124+e[1],3,3,'#e8c09a');b.p(x+e[0]+1,-123+e[1],'#a86d50')});if(k===1){b.R(x+5,-114,2,2,'#ffe48a')}if(k===2){[[3,6],[7,6]].forEach(function(e){b.R(x+e[0],-124+e[1],3,3,'#f6ecd0');b.p(x+e[0]+1,-123+e[1],O)});b.R(x+3,-112,6,2,'#4a5a20')}
  });[['EARS',-59,-118],['HOPE',-42,-112]].forEach(function(e){b.R(e[1]-10,e[2]-1,21,9,O);b.R(e[1]-9,e[2],19,7,'#e8dcb4');b.text(e[0],e[1],e[2]+6,'#2a1a10')});
 yield;[['#7e2430',17],['#c8922c',15],['#35563f',18],['#8a5a2e',14],['#3a4a72',17],['#5a3a6a',16]].forEach(function(e,k){var x=46+k*6;b.K(x,-105-e[1],4,e[1],e[0]);b.R(x,-105-e[1],1,e[1],'#e8dcb4');b.R(x+1,-101-e[1],3,2,'#ffe48a');b.R(x+1,-109,3,1,'#ffe48a')});
 yield;T.hinten=b.bild();

 // 4 Theke mit allem Festen
 yield;b=Blatt(W,H,OX,OY);
 // zwei Truhen, dazwischen Vorhang bis zum Boden
 yield;b.poly([[-46,-38],[48,-38],[50,-2],[-48,-2]],function(x,y){var m=(x+60)%13,k=hs(x*3+y*7);return y>-7?(m<6?'#c9962e':'#a87722'):m<2?SAMT[4]:m<5?SAMT[2]:m<9?(k>.85?SAMT[1]:SAMT[0]):m<11?SAMT[1]:SAMT[3]});
 yield;[[-92,46],[48,44]].forEach(function(e,k){holz(b,e[0],-40,e[1],36,EICHE,k*5+20);b.R(e[0],-28,e[1],2,'#2f1d10');[3,e[1]-9].forEach(function(d){b.R(e[0]+d,-40,6,36,O);b.R(e[0]+d+1,-40,4,36,function(x,y,i,j){return i===0?'#a3a5a8':hs(x*3+y*5)>.8?'#a0623a':hs(x+y)>.4?'#77797a':'#5e6062'});for(var n=0;n<4;n++)b.R(e[0]+d+2,-37+n*10,2,2,'#c9c9bb')})});
 // Platte: abgegriffene Bohlen mit Kerben, Münzspuren, Tintenfleck
 yield;holz(b,-102,-52,100,8,NUSS,31);holz(b,-2,-52,104,8,NUSS,37);b.R(-104,-42,208,3,'#3a2616');b.R(-102,-42,204,1,'#6a4826');for(i=0;i<9;i++)b.R(-34+i*3+(i>4?3:0),-50,1,4,'#4e331b');b.ell(66,-49,6,2,'#2a2440');b.R(-20,-51,26,1,'#d8b07a');b.R(-14,-49,18,1,'#b58a58');for(i=0;i<14;i++)b.R(-96+i*15,-47,2,2,'#4e331b');
 // Glocke „ring for sympathy“, Kassenbuch, Tintenfass mit Feder
 yield;b.K(-16,-58,26,5,'#8e2f3a');b.R(-15,-61,12,5,'#efe4c2');b.R(-2,-61,11,5,'#f6ecca');b.R(-3,-61,1,6,'#b8a878');for(i=0;i<2;i++){b.R(-13,-60+i*2,8,1,'#5a4a30');b.R(0,-60+i*2,7,1,i?'#b5222a':'#5a4a30')}b.R(-15,-62,24,1,O);
 yield;b.K(76,-60,7,7,'#3a4a72');b.R(76,-60,7,1,'#5a6c9a');b.lin(81,-61,88,-76,'#efe4c2',2);b.lin(86,-72,90,-76,'#c8b98a',2);
 yield;T.theke=b.bild();
 // Schilder an der Theke: eigenes Teil, damit sie beim Wackeln der Theke mitschwingen
 yield;b=Blatt(W,64,OX,40);schild(b,[['ADVICE: FREE'],['LISTENING: 5 g','#b5222a']],-69,-34,null,1);schild(b,[['TRUST ME','#b5222a'],['I DID ONCE']],72,-35,null,2);T.schild2=b.bild();
 yield;b=Blatt(90,40,45,4);b.lin(-22,-4,-20,0,'#d9c98a');b.lin(24,-4,22,0,'#d9c98a');schild(b,[['RISK: YOURS'],['REWARD: OURS','#3b5517']],1,2,['#d8c99a','#e8dcb4','#b8a878','#a08c5c'],3);T.risk=b.bild();
 yield;b=Blatt(110,40,55,6);schild(b,[['BACK AT DAWN','#ffe48a'],['DO NOT DIG','#e8b0b0']],0,0,['#3a1424','#5a2440','#2a0c18','#220a14'],7);T.zu=b.bild();
 yield;b=Blatt(110,40,55,6);schild(b,[['BACK SOON'],['WITH YOUR MONEY','#b5222a']],0,0,null,8);T.weg=b.bild();

 // 5 Säulen, Dach, Goldrand
 yield;b=Blatt(W,H,OX,OY);
 yield;[-100,88].forEach(function(x,k){holz(b,x,-158,12,106,GOLD,k*7+2);for(i=0;i<5;i++){v=-150+i*21;b.R(x,v,12,3,GOLD[2]);b.R(x,v+3,12,1,GOLD[3]);b.K(x+3,v+9,6,6,i===3&&k?'#2a1a10':'#7e2430');if(!(i===3&&k)){b.R(x+4,v+10,2,2,'#d8485a');b.p(x+4,v+10,'#ffb0b8')}}b.R(x-2,-160,16,5,O);b.R(x-1,-159,14,3,GOLD[1]);for(i=0;i<18;i++)b.p(x+hs(i+k*9)*12,-150+hs(i*3+k)*90,'#6d4a2a')});
 // Dach: geschweifte Haube aus fünf Bahnen, die rechte Seite ist eingesackt
 yield;var ob=function(u){return-166-46*Math.pow(Math.cos(u*Math.PI/2),.62)-(Math.abs(u)>.86?-4:0)+(u>.2?(u-.2)*7:0)};var L=[];for(i=0;i<=40;i++){v=-1+i/20;L.push([v*114,ob(v)])}L.push([114,-156],[-114,-156]);
 yield;b.poly(L,function(x,y){var u=x/114,w=u*2.5+.5+(y+160)*u*.004,f=w-Math.floor(w),k=hs(x*3.1+y*5.7),h=(y-ob(u))/50;if(f<.035||f>.975)return GOLD[k>.5?1:0];var s=Math.sin(f*Math.PI)-h*.5+(k-.5)*.28;return s>.82?SAMT[3]:s>.55?SAMT[1]:s>.2?SAMT[0]:s>-.05?SAMT[2]:SAMT[4]});
 // Flicken, Mottenloch mit Stroh, Vogeldreck, Naht
 yield;[[-86,-183,19,14,['#c9962e','#e4b954','#9b6d1d']],[62,-190,16,13,['#5f7a86','#86a2ae','#45606c']],[88,-172,13,11,['#8a5a2e','#a87a48','#6a4420']]].forEach(function(e){b.K(e[0],e[1],e[2],e[3],function(x,y){return(x+y)%5===0?e[4][2]:hs(x*3+y)>.8?e[4][1]:e[4][0]});for(i=0;i<e[2];i+=4){b.R(e[0]+i,e[1]-3,2,3,'#e8dcb4');b.R(e[0]+i+1,e[1]+e[3],2,3,'#e8dcb4')}for(i=1;i<e[3];i+=4){b.R(e[0]-3,e[1]+i,3,2,'#e8dcb4');b.R(e[0]+e[2],e[1]+i,3,2,'#e8dcb4')}});
 yield;b.ell(-52,-199,6,3,'#1d0a14');for(i=0;i<7;i++)b.lin(-56+i*1.4,-198,-60+i*2.6,-203+(i%3),i%2?'#d8b04a':'#a87722');[[70,-200],[74,-197],[73,-190]].forEach(function(e,k){b.R(e[0],e[1],3-k%2,3+k*2,'#e8e2d0');b.p(e[0]+1,e[1]+1,'#a8a08c')});
 // Goldrand mit Eierstab, zwei Stücke fehlen
 yield;b.R(-120,-160,240,12,O);b.R(-118,-158,236,8,function(x,y,i,j){var m=(i+3)%12;if((i>164&&i<172)||(i>30&&i<34))return j<2?'#6d4a2a':'#4e331b';if(j===0)return GOLD[3];if(j===7)return GOLD[2];if(j>1&&j<6)return m<2?GOLD[2]:m<4?GOLD[3]:m<8?GOLD[1]:GOLD[4];return hs(x+y*3)>.85?GOLD[4]:GOLD[0]});
 yield;[[-122,-164],[112,-162]].forEach(function(e,k){b.ell(e[0]+5,e[1]+8,7,7,O);b.ell(e[0]+5,e[1]+8,5,5,function(x,y,u,w){return u+w<-.5?GOLD[3]:u+w>.5?GOLD[2]:GOLD[1]});b.R(e[0]+2,e[1]+6,2,2,O);b.R(e[0]+7,e[1]+6,2,2,O);b.R(e[0]+3,e[1]+11,5,1,O)});
 // Kopfstück für die Federn, Spatzennest mit Kassenzettel
 yield;b.K(-12,-216,24,8,GOLD[0]);b.R(-12,-216,24,2,GOLD[3]);b.R(-12,-210,24,2,GOLD[2]);b.K(-4,-215,8,6,'#7e2430');b.R(-3,-214,2,2,'#ff9aa8');
 yield;b.ell(100,-170,11,5,O);b.ell(100,-170,9,4,function(x,y){return hs(x*7+y*3)>.5?'#a8793e':'#7a5426'});b.R(96,-178,6,6,'#efe4c2');b.R(97,-176,4,1,'#9a2a1c');[[92,-172],[108,-171],[104,-174]].forEach(function(e){b.lin(e[0],e[1],e[0]+5,e[1]-5,'#c49a62')});
 yield;schild(b,[['SILVIUS GREASEPALM','#ffe48a'],['MONEY, LIGHTLY USED','#e8b0b0']],0,-191,['#3a1424','#5a2440','#2a0c18','#220a14'],5);b.R(-28,-197,2,5,'#8a8d90');b.R(27,-197,2,5,'#8a8d90');
 // Laternenarm
 yield;b.R(116,-152,18,3,O);b.R(117,-152,16,1,'#8a6a44');b.lin(118,-140,128,-150,'#5a4a30',2);T.dach=b.bild();

 // ── Bewegliches ──
 function* reihe(n,w,h,ox,oy,f){var A=[];for(var k=0;k<n;k++){var B=Blatt(w,h,ox,oy);f(B,k,k/n*TAU);A.push(B.bild());yield}return A}
 // Vorhänge: 8 Bilder je Seite, in Falten gemalt, gerafft mit Goldkordel. auf 1 offen, zu 0: nachts ganz vor
 var vor=function(zu){return function(b,k,t){[-1,1].forEach(function(d){var wd=zu?88:24;for(var y=0;y<(zu?104:92);y++){var r=y/92,raff=zu?1:y<56?1-.5*Math.pow(y/56,1.6):.5+.32*(y-56)/36,wb=wd*raff,sw=Math.sin(t+y*.05+(d>0?1:0))*(y/92)*(zu?2.4:3.4);for(var i=0;i<wb;i++){var u=i/wb,x=d<0?-88+i+(i>2?sw*u:0):88-i-1+(i>2?sw*u:0),f=u*(zu?7:4)+y*.004+Math.sin(t+u*5)*.12,m=f-Math.floor(f),h=hs(x*2+y*7),s=Math.sin(m*Math.PI)+(h-.5)*.24-(y<6?.4:0),c=s>.9?SAMT[3]:s>.6?SAMT[1]:s>.28?SAMT[0]:s>.1?SAMT[2]:SAMT[4];if(i>=wb-2)c=m>.4?GOLD[1]:GOLD[4];if(y>=(zu?100:88))c=(i+k)%4<2?GOLD[1]:GOLD[2];b.R(d<0?x:x-1,-152+y,2,1,c)}      // zwei breit, damit beim Wehen keine Lücken entstehen

   var xr=d<0?-88+wb+sw:88-wb+sw;b.R(d<0?xr:xr-2,-152+y,2,1,O)}
  if(!zu){var kx=d<0?-88:72,ky=-98;b.R(kx,ky,17,5,O);b.R(kx,ky+1,17,3,function(x,y,i){return i%3?GOLD[1]:GOLD[2]});var tx=d<0?-72:70;b.R(tx-1,ky+3+Math.sin(t)*1,5,12,O);b.R(tx,ky+4+Math.sin(t)*1,3,10,function(x,y,i,j){return j<3?GOLD[3]:i%2?GOLD[1]:GOLD[4]})}else if(d<0){[[-30,-90,14,12],[36,-120,10,9]].forEach(function(e){b.K(e[0],e[1],e[2],e[3],function(x,y){return(x+y)%4?'#c9962e':'#9b6d1d'})})}})}};
 yield;T.vorhang=yield* reihe(8,180,112,90,154,vor(0));T.zuhang=yield* reihe(8,180,112,90,154,vor(1));
 // Troddeln am Goldrand
 yield;T.troddeln=yield* reihe(8,240,24,120,150,function(b,k,t){for(var i=0;i<30;i++){if(i===9||i===21||i===22)continue;var x=-117+i*8,h=7+(i%3)*2,s=Math.sin(t+i*.55)*1.7;for(var y=0;y<h+3;y++){var q=x+Math.round(s*y/h);b.R(q-1,-149+y,6,1,O);if(y<h+2)b.R(q,-149+y,4,1,y<3?GOLD[y===0?3:1]:i%2?(y%2?'#d8a634':'#a87a1c'):(y%2?'#a83240':'#7e2430'))}}});
 // Straußenfedern: zwei stehen noch, die dritte ist geknickt
 yield;T.federn=yield* reihe(12,90,64,45,58,function(b,k,t){[[-7,-.32,34,'#e8dcb4','#c8b494','#fffbe8'],[7,.34,25,'#c98aa8','#9a5a7c','#f0b8d0'],[0,.05,42,'#e8dcb4','#c8a8b4','#fff6e8']].forEach(function(e,n){var x=e[0],y=0,w=e[1]-1.571+Math.sin(t+n)*.1,l=e[2],P=[];for(var i=0;i<l;i++){P.push([x,y,w]);x+=Math.cos(w);y+=Math.sin(w);w+=(e[1]>0?1:-1)*.02+Math.sin(t+n+i*.08)*.006;if(n===1&&i===13)w+=1.9}P.forEach(function(p,i){var b0=Math.sin(i/l*Math.PI*.86+.3)*(n===1?4.4:6.5);if(n===1&&i>10&&i<15)b0=.6;for(var q=-b0;q<=b0;q++){if(hs(i*3+q*7+n)<.16&&Math.abs(q)>2)continue;var X=p[0]-Math.sin(p[2])*q-Math.cos(p[2])*Math.abs(q)*.5*-1,Y=p[1]+Math.cos(p[2])*q-Math.sin(p[2])*Math.abs(q)*.5*-1;b.p(X,Y,Math.abs(q)>b0-1.4?'#6a4a5c':(i+Math.round(Math.abs(q)))%4===0?e[4]:q<0?e[5]:e[3])}});P.forEach(function(p){b.p(p[0],p[1],'#8a6a44')})})});
 // Pfänder an Schnüren: Gebiss, Ehering, Schuh, Orden, Glasauge
 yield;T.pfand=[function(b){b.K(-7,18,14,10,'#c25a5a');b.R(-7,18,14,1,'#e08a8a');b.R(-6,20,12,3,'#f6ecd0');b.R(-6,25,12,2,'#f6ecd0');for(var i=0;i<4;i++){b.R(-4+i*3,20,1,3,'#b8a878');b.R(-4+i*3,25,1,2,'#b8a878')}b.R(-1,20,2,3,'#ffc82e');b.R(-6,23,12,2,'#7a2a26')},function(b){b.ell(0,24,6,6,O);b.ell(0,24,4.6,4.6,'#f2cf5a');b.ell(0,24,2.4,2.4,'#33102a');b.R(-3,21,2,2,'#fff6d0');b.R(-3,14,6,5,O);b.R(-2,15,4,3,'#9fe4ee');b.p(-2,15,'#fff')},function(b){b.poly([[-5,18],[1,18],[2,26],[9,29],[9,33],[-5,33]],'#8a5a2e');b.R(-4,19,2,12,'#b07c48');b.R(-5,32,14,2,'#3a2616');b.R(3,28,3,2,'#33102a');b.R(0,20,1,5,'#5a3a1c')},function(b){b.K(-4,17,8,9,'#a83240');b.R(-1,17,2,9,'#e8dcb4');b.ell(0,30,6,6,O);b.ell(0,30,4.4,4.4,'#e8bd48');b.R(-1,27,2,6,'#fff0b0');b.R(-3,29,6,2,'#fff0b0');b.text('4TH',0,33,'#7a5410')},function(b){b.ell(0,23,6,6,O);b.ell(0,23,4.6,4.6,'#f6ecd0');b.ell(1,24,2.4,2.4,'#4f8aa0');b.R(1,23,2,2,O);b.p(-2,20,'#fff');b.p(-3,24,'#c25a5a')}].map(function(f){var B=Blatt(26,42,13,0);B.R(0,0,1,18,'#d9c98a');B.p(1,4,'#8a7a5a');B.p(1,11,'#8a7a5a');f(B);return B.bild()});
 // Laterne mit Flamme (6 Bilder), Kerze (6), Rauch
 yield;T.laterne=yield* reihe(6,26,40,13,2,function(b,k,t){b.R(-1,-2,3,7,'#8a6a44');b.poly([[-7,8],[0,3],[8,8]],'#5a4a30');b.R(-8,8,17,22,O);b.R(-6,10,13,18,function(x,y,i,j){var d=Math.hypot(x-.5,(y-21)*.7);return d<4?'#ffe9a0':d<7?'#ffcf5a':'#e8a03a'});var f=Math.sin(t)*1.4;b.R(-1+f*.4,14+f,3,10-f,'#fff6c8');b.R(0,21,2,4,'#f0803a');b.R(-6,18,13,1,'#5a3a1c');b.R(0,10,1,4,'#8a5a20');b.R(-9,29,19,3,O);b.R(-8,29,17,1,'#8a6a44')});
 yield;T.kerze=yield* reihe(6,18,40,9,36,function(b,k,t){b.K(-6,-5,12,5,'#c9b483');b.R(-6,-5,12,1,'#efe4c2');b.R(-4,-17,8,13,O);b.R(-3,-16,6,12,'#f6ecd0');b.R(1,-16,2,12,'#d8cba6');b.R(-3,-10,1,6,'#fff');b.R(-4,-12,2,6,'#efe4c2');b.R(2,-9,2,5,'#d8cba6');b.R(0,-18,1,3,O);var f=Math.sin(t),g=Math.cos(t*2)*.8;b.ell(0+f*.6,-22,2.6,4+g*.6,'#f0803a');b.ell(0+f*.8,-22,1.6,3,'#ffcf5a');b.R(0,-22,1,3,'#fff6c8');b.p(Math.round(f*1.4),-27-Math.round(g),'#ffcf5a')});
 // Waage: Ständer, Balken in 13 Neigungen, zwei Schalen (links mit dem Daumen)
 yield;b=Blatt(40,40,20,34);b.K(-9,-4,18,3,GOLD[0]);b.R(-9,-4,18,1,GOLD[3]);b.R(-2,-30,4,27,O);b.R(-1,-29,2,25,GOLD[1]);b.R(-1,-29,1,25,GOLD[3]);b.ell(0,-30,3,3,O);b.ell(0,-30,1.8,1.8,'#d8485a');T.waage=b.bild();
 yield;T.balken=[];for(i=-6;i<=6;i++){b=Blatt(52,24,26,12);b.lin(-18,i,18,-i,O,4);b.lin(-18,i,18,-i,GOLD[1],2);T.balken.push(b.bild())}
 yield;T.schalen=[0,1].map(function(k){var B=Blatt(26,26,13,0);B.lin(0,0,-7,11,'#c9c9bb');B.lin(0,0,7,11,'#c9c9bb');B.poly([[-10,11],[10,11],[6,16],[-6,16]],GOLD[4]);B.R(-9,11,18,1,GOLD[3]);if(!k){B.R(-4,5,9,7,O);B.R(-3,6,7,5,'#dca37c');B.R(-3,6,7,1,'#f3c9a2');B.R(2,6,2,3,'#f6dcc0');B.R(-4,9,2,2,'#a83240')}else{muenze(B,-3,8,1);muenze(B,2,7,1)}return B.bild()});
 // Rechenbrett aus Zähnen: Rahmen, Zahn, Goldzahn
 yield;b=Blatt(44,30,22,28);holz(b,-19,-24,38,22,EICHE,3);b.R(-16,-21,32,16,'#2a1a10');for(i=0;i<7;i++)b.R(-14+i*4.7,-21,1,16,'#8a8d90');b.R(-16,-9,32,1,'#8a6236');T.brett=b.bild();
 yield;T.zahn=['#f6ecd0','#ffc82e','#d85a4a'].map(function(f){var B=Blatt(5,4,2,1);B.R(-2,-1,4,3,O);B.R(-1,-1,3,2,f);B.p(-1,-1,'#fff');return B.bild()});
 // Sparschwein aus Ton: ein oder zwei Pflaster
 yield;T.schwein=[0,1].map(function(m){var B=Blatt(36,30,18,28);B.ell(0,-11,12.5,9.5,O);[[-7,-4],[6,-4]].forEach(function(e){B.R(e[0]-2,e[1],6,5,O);B.R(e[0]-1,e[1],4,4,'#b8645f')});B.ell(0,-11,11,8,function(x,y,u,w){var k=hs(x*3+y*7);return u*.5+w<-.62?'#f0b8b0':w>.5||u>.75?'#b8645f':k>.92?'#c87470':'#d88a86'});B.R(-15,-14,6,8,O);B.R(-14,-13,5,6,'#c87470');B.R(-14,-13,5,1,'#e8a8a0');B.p(-13,-10,O);B.p(-11,-10,O);B.R(-8,-15,2,2,O);B.p(-8,-15,'#fff');B.poly([[-7,-19],[-3,-22],[-2,-17]],'#c87470');B.R(-1,-20,7,2,O);B.R(0,-19,5,1,'#5a2018');B.lin(12,-12,15,-15,'#c87470',2);B.p(14,-17,'#c87470');B.lin(3,-17,6,-10,'#8a4a44');B.lin(6,-10,4,-7,'#8a4a44');B.R(1,-13,9,3,'#efe4c2');B.R(4,-15,3,7,'#efe4c2');B.p(5,-12,'#b8a878');if(m){B.R(-6,-9,9,3,'#efe4c2');B.R(-3,-11,3,7,'#efe4c2');B.p(-2,-8,'#b5222a');B.R(-8,-12,1,2,'#9fd4ea')}return B.bild()});
 // Münztürme: sechs Stufen; ab 4 liegt ein Haufen, ab 5 steckt er im Haufen fest
 yield;T.turm=[0,1,2,3,4,5].map(function(s){var B=Blatt(64,60,30,56);if(!s){B.R(-8,-5,14,4,O);B.R(-7,-4,12,2,'#d8c99a');B.text('IOU',-1,-2,'#9a2a1c');B.ell(12,-3,2,1.4,'#15100c')}[[],[[0,2]],[[-8,5],[2,3]],[[-12,8],[-3,5],[6,7]],[[-18,9],[-9,12],[0,8],[9,11]],[[-20,12],[-11,15],[-2,13],[7,16],[16,9]]][s].forEach(function(e,k){turm(B,e[0],-3,e[1],k*7+s)});if(s>3){for(var n=0;n<(s>4?16:8);n++)muenze(B,-22+hs(n*5+s)*44,-2-hs(n*9)*(s>4?8:4),n%3===0)}if(s>4){B.K(-6,-13,8,7,'#a87a1c');B.R(-6,-13,8,2,'#ffe48a');B.ell(-2,-16,5,3.4,O);B.ell(-2,-16,3.6,2.2,'#7e2430')}return B.bild()});
 // Mausefalle: gespannt, zugeschnappt, leer
 yield;T.falle=[0,1,2].map(function(k){var B=Blatt(34,22,17,18);B.R(-13,-4,26,6,O);B.R(-12,-4,24,4,function(x,y,i,j){return j===0?'#d9b27a':hs(x*3+y)>.7?'#8a6236':'#b98a52'});if(k===0){B.R(-9,-14,2,11,'#c9c9bb');B.lin(-8,-14,4,-8,'#8a8d90');muenze(B,6,-7,1)}else{B.R(-2,-6,12,2,'#c9c9bb');B.R(8,-6,2,3,'#c9c9bb');if(k===1)muenze(B,6,-8,1)}B.R(-8,-3,3,2,'#77797a');return B.bild()});
 yield;T.muenze=[0,1].map(function(k){var B=Blatt(10,8,4,3);muenze(B,0,0,k);return B.bild()});
 yield;T.zettel=[0,1,2].map(function(k){var B=Blatt(14,12,7,6);if(k===1){B.R(-5,-1,10,3,O);B.R(-4,0,8,1,'#efe4c2')}else{B.R(-5,-4,10,9,O);B.R(-4,-3,8,7,'#efe4c2');B.R(-3,-2,5,1,'#5a4a30');B.R(-3,0,4,1,'#5a4a30');B.R(-3,2,3,1,'#b5222a')}return B.bild()});
 yield;T.knochen=(function(){var B=Blatt(16,8,8,4);B.R(-6,-2,12,4,O);B.R(-5,-1,10,2,'#f6ecd0');[[-7,-3],[-7,1],[5,-3],[5,1]].forEach(function(e){B.R(e[0],e[1],3,3,'#f6ecd0')});return B.bild()})();
 yield;T.glanz=[1,2,3].map(function(r){var B=Blatt(9,9,4,4);B.R(0,-r,1,r*2+1,'#fff8d8');B.R(-r,0,r*2+1,1,'#fff8d8');return B.bild()});
 yield;T.augen=[0,1,2].map(function(k){var B=Blatt(26,10,13,5);[-7,3].forEach(function(x){if(k===2){B.R(x,0,6,1,'#c98d6c');return}B.R(x-1,-3,8,6,O);B.R(x,-2,6,4,'#f6ecd0');B.R(x+(k?4:1),-1,2,2,'#1a120a')});return B.bild()});
 yield;T.arm=(function(){var B=Blatt(34,16,4,8);B.R(0,-6,18,11,O);B.R(0,-5,17,9,function(x,y,i,j){return j<2?'#8f3c5c':j>6?'#4c1730':'#6d2440'});B.R(15,-6,6,11,'#6b5238');B.R(16,-5,2,3,'#a3835a');B.R(20,-4,9,8,O);B.R(20,-3,8,6,'#dca37c');B.R(20,-3,8,1,'#f3c9a2');B.R(26,-1,2,1,'#f2cf5a');B.R(26,1,2,1,'#d8485a');return B.bild()})();
 yield;T.zzz=(function(){var B=Blatt(10,10,5,5);B.text('Z',0,4,'#e8dcb4');return B.bild()})();
 // FI4: Die vier großen Lagen werden auf ihren gefüllten Bereich zugeschnitten (ox, oy wandern mit): gleiches Bild, aber je Bild nur noch halb so viele Punkte zu legen
 var gl=['boden','hinten','theke','dach'],gi;for(gi=0;gi<gl.length;gi++){yield;T[gl[gi]]=eng(T[gl[gi]])}
 var bytes=0;(function z(o){for(var k in o){var v=o[k];if(v&&v.getContext)bytes+=v.width*v.height*4;else if(Array.isArray(v))z(v)}})(T);T.bytes=bytes}
var TG=null,TN=null,TMS=0,TMAX=0,TZ=[];
function bauStueck(ms){if(T)return true;if(!TG)TG=bauTeile(TN={});var P=root.performance,t0=P?P.now():0,t=t0,u;do{if(TG.next().done){TZ.push((P?P.now():0)-t);TN.ms=TMS+(P?P.now()-t0:0);TN.max=Math.max(TMAX,P?P.now()-t:0);T=TN;TG=TN=null;return true}u=P?P.now():0;TZ.push(u-t);TMAX=Math.max(TMAX,u-t);t=u}while(ms>0&&t-t0<ms);TMS+=t-t0;return false}
function bauen(){bauStueck(1e9);return T}

// ══════ Figuren und Sack ══════
var F=null,FI=null,SI=null,SACK=null;
function folge(n){return F.folgen[n]}
function bildNr(n,t,einmal){var f=folge(n),k=Math.floor(t*f.fps);return f.b[einmal?Math.min(k,f.b.length-1):k%f.b.length]}
function leg(g,i,X,Y,li){var b=F.b[i];X=Math.round(X);Y=Math.round(Y);if(li){g.save();g.translate(X,0);g.scale(-1,1);g.drawImage(FI,b[0],b[1],b[2],b[3],-b[4],Y-b[5],b[2],b[3]);g.restore()}else g.drawImage(FI,b[0],b[1],b[2],b[3],X-b[4],Y-b[5],b[2],b[3])}
function figur(g,n,t,X,Y,li,einmal){leg(g,bildNr(n,t,einmal),X,Y,li)}
// Sack: SACK.b[Größe][Fassung] = [x, y, w, h, Anker x, Anker y]; Fassung 0 bis 2 getragen oder gezerrt (Anker = Zipfel), 3 steht allein (Anker = Boden)
function sack(g,n,v,X,Y,li){var b=SACK.b[n][v];X=Math.round(X);Y=Math.round(Y);if(li&&b[6]){b=b[6];li=0}
 if(li){g.save();g.translate(X,0);g.scale(-1,1);g.drawImage(SI,b[0],b[1],b[2],b[3],-b[4],Y-b[5],b[2],b[3]);g.restore()}else g.drawImage(SI,b[0],b[1],b[2],b[3],X-b[4],Y-b[5],b[2],b[3])}
function groesse(gold){return gold<=0?0:gold<100?1:gold<500?2:gold<1500?3:4}
var GANG=['gehen','schulter','schulter','schwitzen','zerren'],TEMPO=[45,45,45,38,26];      // Weltpunkte je Sekunde nur für die Prüfseite, im Spiel rechnet FI5
// Der Gang: Schatten, Sack, dann Silvius. Seine Hand und der Zipfel in seiner Faust gehören zur Figur und liegen darum immer über dem Sack; Hand und Zipfel treffen sich auf den Bildpunkt genau
function gang(g,n,t,X,Y,li){var f=folge(GANG[n]),k=Math.floor(t*f.fps)%f.b.length,b=F.b[f.b[k]],d=li?-1:1,h=b[6];schatten(g,X,Y,34,6);
 if(n>0&&n<4){var sw=Math.sin(k/f.b.length*TAU*2);sack(g,n,sw>.4?2:sw<-.4?0:1,X+(h[0]-9)*d,Y+h[1]-1,li)}
 if(n===4){var B=SACK.b[4][k%3];schatten(g,X+(h[0]-B[4]+B[2]/2-B[2]*.08)*d,Y+1,40,7);sack(g,4,k%3,X+(h[0]-1)*d,Y+h[1]+1,li)}
 leg(g,f.b[k],X,Y,li)}
// Rille im Gras und verlorene Münzen hinter dem schwersten Sack, von x0 bis x1 (feste Orte, damit nichts mitwandert)
function spur(g,x0,x1,Y){bauen();for(var x=Math.ceil(x0/4)*4;x<x1;x+=4){var h=hs(x*1.7+Y),y=Math.round(Y+Math.sin(x*.05)*1.5);g.fillStyle='#6e5230';g.fillRect(x,y-3,4,6);g.fillStyle=h>.5?'#8a6a3e':'#5a4224';g.fillRect(x,y-1,4,3);g.fillStyle='#b8925a';g.fillRect(x,y-5,4,2);if(h>.7)g.fillRect(x+1,y+4,3,1);if(x%92===0)g.drawImage(T.muenze[0],x-4,y-1+(h*5|0))}}
function schatten(g,X,Y,rx,ry){g.fillStyle='rgba(20,12,6,.3)';X=Math.round(X);Y=Math.round(Y);for(var y=-ry;y<=ry;y+=1){var w=Math.round(rx*Math.sqrt(1-y*y/(ry*ry+.1)));g.fillRect(X-w,Y+y,w*2,1)}}

// ══════ Szenen ══════ Abläufe (function*), S ist die Bühne. yield = nächster Takt
function*warte(S,s){var t=S.t+s;while(S.t<t)yield}
function*spiele(S,n,mal,o){S.pose(n,o);var f=folge(n);yield*warte(S,f.b.length/f.fps*(mal||1))}
function*geh(S,a,x,v){a.li=x<a.x;a.geht=1;while(Math.abs(a.x-x)>1){a.x+=(x>a.x?1:-1)*Math.min(Math.abs(x-a.x),v*S.dt);yield}a.x=x;a.geht=0}
var SZENEN={
 // Eine Fliege klebt in den Strähnen fest. Er bucht sie als Einnahme
 fliege:function*(S){S.lose.push({k:'fliege',x:60,y:-150,bis:S.t+1.6,f:function(o,u){o.x=60-62*u;o.y=-150+30*u+Math.sin(u*20)*5}});S.pose('umsehen');yield*warte(S,1.6);S.pose('schreck',{einmal:1});yield*warte(S,.5);S.pose('fliege');S.sage('fliege',0);yield*warte(S,2.6);yield*spiele(S,'daumen',1);S.sage('fliege',1);S.pose('zwinkern');yield*warte(S,2)},
 // Refund bringt eine Münze und bekommt Knochen und Quittung
 refund:function*(S){var h=S.hund;h.frei=0;h.z=null;h.y=16;if(h.x>-60)h.x=-190;h.muenze=1;yield*geh(S,h,-36,58);S.pose('schreck',{einmal:1});S.sage('refund',0);yield*warte(S,1.6);h.muenze=0;S.wurf('muenze',-20,8,-6,-70,.6);yield*warte(S,.7);yield*spiele(S,'riechen',1);S.pose('geben',{einmal:1});S.wurf('knochen',12,-74,-14,14,.7);S.wurf('zettel',12,-74,-26,10,.9);S.sage('refund',1);yield*warte(S,1.4);h.knochen=1;S.pose('zwinkern');yield*geh(S,h,-200,66);h.knochen=0;h.frei=1},
 // Die Mausefalle schnappt zu, es ist sein Finger. Er lässt nicht los, es ist Gold
 falle:function*(S){S.sage('falle',0);yield*spiele(S,'reiben',3);S.pose('ducken',{einmal:1});S.sink=0;while(S.sink<74){S.sink+=90*S.dt;yield}S.falle=0;yield*warte(S,.6);S.falle=2;S.ruck=1.4;S.laut('SNAP',88,-18);yield*warte(S,.7);S.pose('falle');while(S.sink>0){S.sink=Math.max(0,S.sink-220*S.dt);yield}S.sage('falle',1);yield*warte(S,2.6);S.sage('falle',2);S.pose('riechen');yield*warte(S,2.2);S.falle=0},
 // Eine Krähe klaut den Goldzahn. Er verhandelt mit ihr
 kraehe:function*(S){var k=S.kraehe={x:180,y:-190,li:1,fliegt:1};var fl=function*(x,y,s){var a=k.x,b=k.y,t=S.t;k.fliegt=1;k.li=x<a;while(S.t<t+s){var u=(S.t-t)/s;k.x=a+(x-a)*u;k.y=b+(y-b)*u-Math.sin(u*3.14)*14;yield}k.x=x;k.y=y;k.fliegt=0};S.pose('zaehlen');yield*fl(-46,-78,1.5);yield*warte(S,.7);k.zahn=1;S.zahnweg=1;yield*fl(-120,-60,.6);S.pose('schreck',{einmal:1});S.sage('kraehe',0);yield*warte(S,2);S.pose('reden');S.sage('kraehe',1);yield*warte(S,2.4);S.sage('kraehe',2,k);yield*warte(S,1.3);S.pose('geben',{einmal:1});S.wurf('muenze',14,-76,-116,-62,.6);yield*warte(S,.7);k.zahn=0;k.muenze=1;S.wurf('zahn',-116,-62,-46,-70,.6);yield*warte(S,.7);S.zahnweg=0;yield*fl(-190,-200,1.3);S.kraehe=null;S.pose('zwinkern');S.sage('kraehe',3);yield*warte(S,2)},
 // Ein Träger fragt nach seinem Lohn. Silvius wird sehr schnell sehr klein
 traeger:function*(S){var a=S.traeger={x:-210,y:18,n:'tgehen',li:0};S.pose('zaehlen');yield*geh(S,a,-118,44);a.n='tfordern';S.sage('traeger',0,a);yield*warte(S,1.2);S.pose('ducken',{einmal:1});S.sink=0;while(S.sink<80){S.sink+=170*S.dt;yield}yield*warte(S,.8);a.n='tkratzen';yield*warte(S,1.4);S.sage('traeger',1);S.wackel=1;yield*warte(S,2);S.wackel=0;a.n='ttippen';yield*warte(S,1.6);a.n='tbeutel';S.sage('traeger',2,a);yield*warte(S,2.2);a.n='tgehen';yield*geh(S,a,-220,40);S.traeger=null;S.pose('umsehen');while(S.sink>0){S.sink=Math.max(0,S.sink-60*S.dt);yield}yield*warte(S,.6);S.pose('stirn');S.sage('traeger',3);yield*warte(S,2)},
 // Windstoß: alle sieben Strähnen stehen senkrecht. Er tut, als sei das Absicht
 wind:function*(S){S.wind=1;yield*warte(S,.5);S.pose('wind');for(var i=0;i<5;i++)S.wurf('zettel',-6+i*8,-62,-210-i*14,-120+i*26,1.6+i*.25);S.sage('wind',0);yield*warte(S,2.6);S.sage('wind',1);yield*warte(S,2);S.wind=0;yield*spiele(S,'kaemmen',1)},
 // Er poliert das Sparschwein und fragt es um Rat. Es nickt, der Tisch wackelt
 schwein:function*(S){S.pose('polieren');S.sage('schwein',0);yield*warte(S,2.4);S.pose('lauschen',{einmal:1});yield*warte(S,1);S.nick=1;S.wackel=1;yield*warte(S,1.3);S.nick=0;S.wackel=0;S.pose('reden');S.sage('schwein',1);yield*warte(S,2.3)},
 // Er hört eine Münze fallen, durch zwei Wände
 muenze:function*(S){S.lose.push({k:'muenze',x:64,y:-206,bis:S.t+1.5,f:function(o,u){o.x=64+42*Math.min(1,u*1.6);o.y=-206+34*Math.min(1,u*1.6)*u+(u>.6?(u-.6)*2.5*196:0)}});yield*warte(S,.7);S.pose('lauschen',{einmal:1});S.sage('muenze',0);yield*warte(S,1);S.laut('CLINK',104,6);yield*warte(S,.9);S.pose('weinen');S.sage('muenze',1);yield*warte(S,2.4)},
 // Die Waage: ein Daumen hilft nach
 waage:function*(S){S.pose('daumen');S.sage('waage',0);yield*warte(S,1.6);S.mogel=1;S.pose('zwinkern');yield*warte(S,1.6);S.sage('waage',1);yield*warte(S,1.8);S.mogel=0;S.pose('reden');yield*warte(S,1)},
 // Nachts: Augen im Vorhangspalt
 augen:function*(S){S.auge={k:0};yield*warte(S,1);S.auge.k=1;yield*warte(S,.8);S.auge.k=0;yield*warte(S,.5);S.auge.k=2;yield*warte(S,.2);S.auge.k=1;S.sage('augen',0);yield*warte(S,2.2);S.auge=null},
 // Nachts: eine Hand tastet nach der letzten Münze auf der Theke
 hand:function*(S){S.arm={x:-8,m:0};S.nachtmuenze=1;yield*warte(S,.6);var i;for(i=0;i<3;i++){while(S.arm.x<14+i*5){S.arm.x+=30*S.dt;yield}yield*warte(S,.3);if(i<2)while(S.arm.x>6){S.arm.x-=26*S.dt;yield}}S.nachtmuenze=0;S.arm.m=1;S.sage('hand',0);while(S.arm.x>-26){S.arm.x-=34*S.dt;yield}S.arm=null;yield*warte(S,1.2)},
 // Nachts: Eine Ratte prüft die Falle und nimmt den Köder
 ratte:function*(S){var r=S.ratte={x:200,y:12,li:1,geht:1};yield*geh(S,r,104,46);yield*warte(S,.9);S.falle=2;r.muenze=1;S.laut('SNAP',88,-18);r.li=0;yield*warte(S,.5);S.sage('ratte',0);yield*geh(S,r,220,80);S.ratte=null;yield*warte(S,3);S.falle=0}
};
var NACHTS={augen:1,hand:1,ratte:1},RUHE=62,MAROTTEN=['kaemmen','daumen','riechen','zwinkern','mantel','stirn','finger','lauschen'];

// ══════ Bühne ══════
function neu(o){bauen();var tx=o.texte,seed=o.saat||20261227,zf=function(){seed=seed*16807%2147483647;return seed/2147483647},stapel={};
 var S={t:0,dt:0,lage:o.lage||{gold:0,heute:[0,0],tage7:[]},stunde:12,p:{n:'stehen',t:0},sink:0,falle:0,ruck:0,wind:0,wackel:0,nick:0,mogel:0,zahnweg:0,lose:[],worte:[],blase:null,hund:{x:150,y:20,li:0,frei:1,z:'schlaf',bis:9},kraehe:null,traeger:null,ratte:null,auge:null,arm:null,nachtmuenze:0,szene:null,letzte:{},pause:2.5,neig:0,ruhig:!!o.ruhig,nurMarotten:0,mess:{szenen:0,teile:0}};
 function zieh(k,L){var st=stapel[k];if(!st||!st.length)st=stapel[k]=L.map(function(e,i){return[zf(),i]}).sort(function(a,b){return a[0]-b[0]}).map(function(e){return e[1]});return L[st.pop()]}
 S.pose=function(n,q){S.p={n:n,t:0,einmal:q&&q.einmal}};
 S.offen=function(){return S.stunde>=6.5&&S.stunde<19.6};S.da=function(){return S.offen()&&!S.weg};
 S.dunkel=function(){var h=S.stunde;return h<5.6||h>=20.6?1:h<7?(7-h)/1.4:h>=18?(h-18)/2.6:0};
 S.sage=function(art,i,wer){var L=tx.szenen[art];if(L&&L[i])S.blase={s:L[i],wer:wer||null,bis:S.t+1.4+L[i].length*.045}};
 S.spruch=function(k){var L=tx.sprueche[k||zieh('art',Object.keys(tx.sprueche))];S.blase={s:zieh(k||'x'+L[0],L),wer:null,bis:0};S.blase.bis=S.t+1.6+S.blase.s.length*.045};
 S.laut=function(s,x,y){S.worte.push({s:s,x:x,y:y,t:S.t})};
 S.wurf=function(k,x0,y0,x1,y1,d){S.lose.push({k:k,x:x0,y:y0,bis:S.t+d,ab:S.t,f:function(o,u){o.x=x0+(x1-x0)*u;o.y=y0+(y1-y0)*u-Math.sin(u*Math.PI)*22}})};
 S.starte=function(n){if(S.szene)S.abbruch();if(!SZENEN[n])return false;S.name=n;S.szene=SZENEN[n](S);S.letzte[n]=S.t;S.mess.szenen++;return true};
 S.abbruch=function(){S.szene=null;S.name='';S.sink=0;S.wind=S.wackel=S.nick=S.mogel=S.zahnweg=S.falle=S.nachtmuenze=0;S.traeger=S.kraehe=S.ratte=S.auge=S.arm=null;S.hund.frei=1;S.hund.muenze=S.hund.knochen=0;S.hund.geht=0;S.lose=[];S.pose('stehen')};
 S.marotte=function(n){if(S.szene)S.abbruch();S.pose(n||zieh('m',MAROTTEN));S.pause=folge(S.p.n).b.length/folge(S.p.n).fps*2;if(tx.marotten[S.p.n])S.blase={s:zieh('mm'+S.p.n,tx.marotten[S.p.n]),wer:null,bis:S.t+3}};
 function naechste(){if(S.nurMarotten){S.marotte();return}var nacht=!S.offen();if(!nacht&&!S.da()){S.pause=4;return}
  if(!nacht&&zf()<.56){if(zf()<.6){S.marotte();S.pause=Math.min(4,S.pause)+zf()}else{S.pose(zf()<.5?'reden':'sitzen');S.spruch();S.pause=3+zf()*1.5}return}
  var K=Object.keys(SZENEN).filter(function(n){return!!NACHTS[n]===nacht&&(S.letzte[n]===undefined||S.t-S.letzte[n]>=RUHE)});if(!K.length){if(!nacht)S.marotte();S.pause=5;return}K.sort(function(a,b){return(S.letzte[a]===undefined?-1:S.letzte[a])-(S.letzte[b]===undefined?-1:S.letzte[b])});var frisch=K.filter(function(n){return S.letzte[n]===undefined});S.starte(frisch.length?frisch[Math.floor(zf()*frisch.length)]:K[0])}
 // Refund, wenn ihn keine Szene braucht: schläft auf dem Teppichrand, schnuppert, läuft ein Stück
 function hund(dt){var h=S.hund;if(!h.frei)return;h.bis-=dt;if(h.z==='geht'){var v=30*dt;if(Math.abs(h.ziel-h.x)<=v){h.x=h.ziel;h.z='schnuppern';h.geht=0;h.bis=3}else{h.li=h.ziel<h.x;h.geht=1;h.x+=h.li?-v:v}return}h.geht=0;if(h.bis<0){var r=zf();if(r<.4){h.z='geht';h.ziel=(zf()<.5?-1:1)*(84+zf()*50);h.y=16+zf()*8}else if(r<.7){h.z='schnuppern';h.bis=3+zf()*3}else{h.z='schlaf';h.bis=8+zf()*8}}}
 S.takt=function(dt){if(S.ruhig)return;S.dt=dt=Math.min(dt,.1);S.t+=dt;S.p.t+=dt;S.ruck=Math.max(0,S.ruck-dt*3);hund(dt);
  if(S.szene){if(S.szene.next().done){S.abbruch();S.pause=1.2+zf()*2}}else{S.pause-=dt;if(S.pause<=0)naechste();else if(S.p.t>folge(S.p.n).b.length/folge(S.p.n).fps*2&&S.p.n!=='sitzen'&&S.p.n!=='reden')S.pose(zf()<.3?'umsehen':'stehen')}
  S.lose=S.lose.filter(function(q){if(q.ab===undefined)q.ab=S.t;if(S.t>=q.bis)return false;q.f(q,(S.t-q.ab)/(q.bis-q.ab));return true});S.worte=S.worte.filter(function(w){return S.t-w.t<1});if(S.blase&&S.t>S.blase.bis)S.blase=null;
  // Waage: Einnahmen und Ausgaben von heute, mit dem Daumen ein Stück mehr
  var e=S.lage.heute[0],a=S.lage.heute[1],z=(a-e)/Math.max(1,a+e)*4.4;S.neig+=((S.mogel?-6:z)+Math.sin(S.t*1.3)*.8-S.neig)*Math.min(1,dt*4)};
 // Antippen: jede Stelle antwortet (auch Nebensachen). x, y in Bildpunkten ab Fußpunkt
 S.tippen=function(x,y){var Z=tx.tippen,q=S.hund;var w=Math.hypot(x-q.x,y-q.y+14)<30?'hund':!S.offen()?'nacht':y>-60&&x<-58&&y<-38+20&&y<-50?'waage':y<-160?'dach':y<-52?(x<-60?'waage':x<-22?'brett':x>62&&y>-90?'kerze':x>26&&y>-100?'geld':x>10&&x<30&&y>-80?'schwein':y<-98?'regal':'silvius'):y<0?'schild':x>70?'falle':'teppich';if(!Z[w])w='silvius';if(!S.szene&&S.da()&&w==='silvius')S.marotte();S.blase={s:zieh('t'+w,Z[w]),wer:null,bis:S.t+3};return w};
 // Blasenpunkt für die Seite: Scheitel des Sprechers in Bildpunkten ab Fußpunkt
 S.mund=function(){var w=S.blase&&S.blase.wer;if(w)return[w.x,w.y-(w===S.kraehe?22:112)];return S.offen()?[MASS.fussX+8,Math.min(-60,(S.p.n==='wind'||S.p.n==='kaemmen'||S.p.n==='fliege'?-146:-122)+S.sink)]:[0,-112]};
 var n=0;function tl(g,c,X,Y){g.drawImage(c,Math.round(X)-c.ox,Math.round(Y)-c.oy);n++}
 // Nachts zählt sein Schatten hinter dem Vorhang weiter
 var uk=null;function umriss(g,X,Y){if(!uk)uk=leinwand(150,124);var i=bildNr('zaehlen',S.t*.6);if(uk.i!==i){uk.i=i;var c=uk.getContext('2d');c.globalCompositeOperation='source-over';c.clearRect(0,0,150,124);leg(c,i,60,122);c.globalCompositeOperation='source-in';c.fillStyle='#1a0616';c.fillRect(0,0,150,124)}g.globalAlpha=.72;g.drawImage(uk,0,0,150,74,Math.round(X)-44,Math.round(Y)-126,150,74);g.globalAlpha=1;n++}
 S.male=function(g,X,Y,teile){n=0;var t=S.t,w=S.wind,zeit=t*(w?3:1),r=Math.round,ph=function(A,v,d){return A[Math.floor(zeit*v+(d||0))%A.length]},offen=S.offen(),wk=S.wackel?r(Math.sin(t*22)*1.2):0;g.imageSmoothingEnabled=false;
  if(!teile||teile==='boden'){tl(g,T.boden,X,Y);tl(g,T.teppich,X,Y)}
  if(teile!=='boden')tl(g,T.falle[S.falle?(S.falle===2?2:1):0],X+88+(S.ruck?r(Math.sin(t*50)*S.ruck):0),Y+9);
  if(teile==='boden')return;
  tl(g,T.hinten,X,Y);
  // Pfänder pendeln einzeln
  if(offen)[-36,-20,-4,12,51].forEach(function(a,i){var s=Math.sin(zeit*1.4+i*1.7)*(w?6:1.6);tl(g,T.pfand[i],X+a+s,Y-150+(i%2)*3)});
  if(S.da()){var s=S.sink>0;if(S.p.n==='sitzen'){g.fillStyle=O}
   g.save();g.beginPath();g.rect(X-88,Y-160,176,108);g.clip();figur(g,S.p.n,S.p.t,X+MASS.fussX,Y+MASS.fussY+r(S.sink),0,S.p.einmal);g.restore();n++}
  if(offen&&!S.weg)tl(g,ph(T.vorhang,w?6:3),X,Y);
  tl(g,T.theke,X,Y);
  // Auf der Theke: Waage, Rechenbrett, Schwein, Türme, Kerze
  if(offen&&!S.weg){var N=Math.max(-6,Math.min(6,r(S.neig)));tl(g,T.waage,X-78,Y-51);tl(g,T.balken[N+6],X-78,Y-80);tl(g,T.schalen[0],X-96,Y-80+N);tl(g,T.schalen[1],X-60,Y-80-N);
  tl(g,T.brett,X-38,Y-50+wk);var L=S.lage.tage7||[],mx=1;L.forEach(function(v){mx=Math.max(mx,Math.abs(v))});for(var i=0;i<7;i++){var v=L[L.length-7+i],k=v===undefined?0:v<0?1:1+Math.min(2,Math.floor(Math.abs(v)/mx*2.99)),gx=X-38-14+r(i*4.7);if(i===3&&S.zahnweg)continue;for(var j=0;j<Math.max(1,k);j++)tl(g,T.zahn[v<0?2:i===3?1:0],gx,Y-50+wk-8-j*4-(k===0?-4:0))}}
  if(offen){tl(g,T.schwein[(S.lage.heute[1]>S.lage.heute[0]||S.lage.gold<=0)?1:0],X+24+wk,Y-51+(S.nick?r(Math.sin(t*9)*1.5):0));var st=stufe(S.lage.gold);tl(g,T.turm[st],X+58,Y-51);if(st)tl(g,T.glanz[Math.floor(t*6)%3],X+40+hs(Math.floor(t*.8))*34,Y-62-hs(Math.floor(t*.8)+5)*st*7)}
  if(S.nachtmuenze)tl(g,T.muenze[1],X+48,Y-54);
  if(S.da()||S.dunkel()<.5)tl(g,ph(T.kerze,9),X+92,Y-51);
  if(!offen||S.weg){tl(g,ph(T.zuhang,3),X,Y);if(!offen&&!S.auge&&!S.arm)umriss(g,X,Y);tl(g,offen?T.weg:T.zu,X+(offen?0:-47)+wk,Y-(offen?108:96));if(S.auge)tl(g,T.augen[S.auge.k],X+4,Y-124);if(S.arm){g.save();g.beginPath();g.rect(X,Y-80,90,40);g.clip();tl(g,T.arm,X+S.arm.x,Y-58);if(S.arm.m)tl(g,T.muenze[1],X+S.arm.x+26,Y-56);g.restore()}}
  tl(g,T.schild2,X,Y+(wk?1:0));tl(g,T.risk,X+Math.sin(zeit*1.2)*1.2,Y-36+(wk?1:0));
  tl(g,ph(T.federn,4),X,Y-215);tl(g,T.dach,X,Y);tl(g,ph(T.troddeln,4),X,Y);tl(g,ph(T.laterne,8),X+131+Math.sin(zeit*1.1)*1.6,Y-150);
  // Fliegen ums Haaröl, nachts Motten um die Laterne
  var fx=offen?4:131,fy=offen?-118:-132;for(i=0;i<4;i++){if(!offen&&i>2||offen&&!S.da())continue;var a=X+fx+Math.sin(t*(2.1+i*.5)+i*2)*(offen?18+i*5:9+i*4),b=Y+fy+Math.cos(t*(2.8+i*.4)+i)*(10+i*2);g.fillStyle=offen?'#15100c':'#d8cba6';g.fillRect(r(a),r(b),2,2);g.fillStyle='#e8f0f0';g.fillRect(r(a)+((t*20+i|0)%2?2:-1),r(b)-1,1,1);n++}
  // Rauch der Kerze
  if(S.da())for(i=0;i<3;i++){var q=(t*.5+i/3)%1;g.fillStyle='rgba(216,203,196,'+(.4-.4*q).toFixed(2)+')';g.fillRect(r(X+92+Math.sin(q*7+i)*3),r(Y-80-q*24),2,2);n++}
  // Davor, nach der Fußlinie sortiert
  var V=[];if(S.traeger)V.push([S.traeger.y,function(){var a=S.traeger;schatten(g,X+a.x,Y+a.y,18,4);figur(g,a.n,t,X+a.x,Y+a.y,a.li);n++}]);
  var h=S.hund;V.push([h.y,function(){var hx=X+h.x,hy=Y+h.y,z=h.geht?'hgehen':h.frei?({schlaf:'hschlaf',schnuppern:'hschnuppern'}[h.z]||'hstehen'):'hstehen';schatten(g,hx,hy,h.z==='schlaf'&&h.frei?26:18,3);figur(g,z,t,hx,hy,h.li);n++;var m=hx+(h.li?-40:40);if(h.muenze)tl(g,T.muenze[1],m,hy-22);if(h.knochen)tl(g,T.knochen,m,hy-22);if(h.frei&&h.z==='schlaf'&&!h.geht)for(var i=0;i<2;i++){var q=(t*.4+i*.5)%1;tl(g,T.zzz,hx+24+q*10,hy-18-q*16)}}]);
  if(S.ratte)V.push([S.ratte.y,function(){var a=S.ratte;figur(g,'ratte',t,X+a.x,Y+a.y,a.li);if(a.muenze)tl(g,T.muenze[1],X+a.x+(a.li?-10:10),Y+a.y-12)}]);V.sort(function(a,b){return a[0]-b[0]}).forEach(function(e){e[1]()});
  if(S.kraehe){var k=S.kraehe,ky=Y+k.y+(k.fliegt?0:((t*2|0)%5===0?-2:0));figur(g,'kraehe',t,X+k.x,ky,k.li);if(k.fliegt){g.fillStyle='#1b1a20';var fl=(t*12|0)%2;g.fillRect(r(X+k.x)-8,r(ky)-(fl?16:6),16,fl?4:3);n++}if(k.zahn)tl(g,T.zahn[1],X+k.x+(k.li?-11:11),ky-8);if(k.muenze)tl(g,T.muenze[1],X+k.x+(k.li?-11:11),ky-8)}
  S.lose.forEach(function(q){if(q.k==='fliege'){g.fillStyle='#15100c';g.fillRect(r(X+q.x),r(Y+q.y),3,2);n++}else tl(g,q.k==='muenze'?T.muenze[(t*10|0)%2]:q.k==='zahn'?T.zahn[1]:q.k==='knochen'?T.knochen:T.zettel[(t*8|0)%3],X+q.x,Y+q.y)});
  S.mess.teile=n};
 // Nacht wie in ludus/nacht.js: Dunkelheit in Blöcken von 8 Bildpunkten mit Löchern an Laterne, Kerze und Kasten, darüber warmer Schein in Stufen
 // FI4: die drei Flackerbilder werden behalten (auf der Seite steht die Uhr, es bleiben dieselben drei), statt fünfmal je Sekunde neu gerechnet
 var NK={},NKN=0;S.nacht=function(g,X,Y,W,H){var d=S.dunkel();if(d<=0)return;var q=8,w=Math.ceil(W/q),h=Math.ceil(H/q);var key=[w,h,X,Y,Math.round(d*40),Math.floor(S.t*5)%3,S.offen()].join();var nk=NK[key];if(!nk){if(NKN>=6){NK={};NKN=0}nk=NK[key]=leinwand(w,h);NKN++;var c=nk.getContext('2d'),I=c.createImageData(w,h),A=I.data,fl=[0,.03,-.02][Math.floor(S.t*5)%3],abend=Math.min(1,d*1.6)*(d<1?1:0),LL=[[131,-132,96,80,1],[92,-74,S.offen()?72:0,56,.95],[0,-100,S.offen()?118:0,74,.78],[0,-104,S.offen()?0:92,62,.72],[0,8,70,20,S.offen()?.45:.3]];
   for(var y=0;y<h;y++)for(var x=0;x<w;x++){var px=x*q+4-X,py=y*q+4-Y,l=0;LL.forEach(function(e){if(!e[2])return;var r2=Math.hypot((px-e[0])/e[2],(py-e[1])/e[3]);if(r2<1)l=Math.max(l,Math.min(1,(1-r2)*1.7)*(e[4]+fl))});l=Math.round(l*6)/6;var al=d*.6*(1-l),i=(y*w+x)*4,wa=l*d*.26;
    // Mischung aus Dunkel und Schein in einem Auftrag
    var ge=al+wa*(1-al),R=((d<1?40:6)*al+255*wa*(1-al))/(ge||1),G=((d<1?16:10)*al+160*wa*(1-al))/(ge||1),B=((d<1?44:40)*al+64*wa*(1-al))/(ge||1);A[i]=R;A[i+1]=G;A[i+2]=B;A[i+3]=ge*255}c.putImageData(I,0,0)}
  g.imageSmoothingEnabled=false;g.drawImage(nk,0,0,w,h,0,0,w*q,h*q)};
 return S}

// ══════ Laden ══════
var BASIS='',LADT=null;try{BASIS=(D.currentScript&&D.currentScript.src||'').replace(/[^/]*$/,'')}catch(e){}
function laden(basis){if(LADT)return LADT;var b=basis||BASIS,v=(root.L4FINANZV?'?v='+root.L4FINANZV:''),bild=function(u){return new Promise(function(ok,no){var i=new Image();i.onload=function(){var c=leinwand(i.width,i.height);c.getContext('2d').drawImage(i,0,0);ok(c)};i.onerror=function(){no(new Error('Missing picture '+u))};i.src=b+u+v})},js=function(u){return fetch(b+u+v).then(function(r){if(!r.ok)throw new Error('Missing file '+u);return r.json()})};
 LADT=Promise.all([bild('silvius.png'),js('silvius.json'),bild('sack.png'),new root.FontFace('FIT','url('+b+'../fonts/tiny5.woff2)').load().then(function(f){D.fonts.add(f)})]).then(function(r){FI=r[0];F=r[1];SI=r[2];SACK=F.sack;if(!API.spaeter)bauen();return API});LADT['catch'](function(){LADT=null});return LADT}
var API=root.L4FINANZSTAND={laden:laden,bauzeit:function(){return T?T.ms:0},bauStueck:bauStueck,bauMax:function(){return T?T.max:TMAX},bauZeiten:function(){return TZ},spaeter:false,neu:neu,figur:figur,leg:leg,sack:sack,gang:gang,groesse:groesse,GANG:GANG,TEMPO:TEMPO,stufe:stufe,STUFEN:STUFEN,SZENEN:Object.keys(SZENEN),NACHTS:NACHTS,MAROTTEN:MAROTTEN,LICHT:LICHT,MASS:MASS,RUHE:RUHE,schatten:schatten,spur:spur,folgen:function(){return F.folgen},bild:function(i){return F.b[i]},bytes:function(){return(T?T.bytes:0)+(FI?FI.width*FI.height*4:0)+(SI?SI.width*SI.height*4:0)},
 werk:{Blatt:Blatt,holz:holz,schild:schild,muenze:muenze,hs:hs,leinwand:leinwand,bauen:bauen}};
})(typeof self!=='undefined'?self:this);
