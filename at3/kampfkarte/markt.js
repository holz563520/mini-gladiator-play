// WAS DIE DATEI TUT: Kampfkarte „Markt“ (KF15, KAMPFKARTEN_FAHRPLAN.md): „Nach Ladenschluss kostet alles dasselbe.“ Offener, bunter Platz unter freiem Himmel; an jeder Ware hängt derselbe Preis: 1 LIFE.
// Gemalt wird wie in wald2.js: Punkt für Punkt in einen Puffer Z, Farbreihen dunkel → hell, Licht von links oben, danach dunkler Umriss. Ablauf:
//  · lage(b,H): wo alles steht. Reine Rechnung, die auch der Kampfkern benutzt; daran darf die Tageszeit nichts ändern.
//  · boden: Bogenpflaster in 2er-Punkten, dazu Platten, fehlende Steine, Pfützen, Schnee; darüber im feinsten Punkt Blutrinne, Abdrücke der Stände, Obstmatsch, Stroh, Fischschuppen.
//  · stand(): eine Bude mit Streifenplane für neun Waren (WARE). Hinten und an den Seiten Zierde, zwei stehen im Feld. Häuser und Markthalle sind ebenfalls Zierde hinter der Kampffläche.
//  · Kleinigkeiten: STETS liegt immer da, aus WECHSEL liegt je Fundort etwa die Hälfte. Hohes (über 45 Punkte) nur außerhalb der Kampffläche, weil Figuren immer davor gemalt werden.
(function(){'use strict';
var H,b,Z,hs,rau,abend=false,nacht=false;

// ── Farben ──
function pack(r,g,c){return(255<<24|c<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.substr(0,2),16),parseInt(s.substr(2,2),16),parseInt(s.substr(4,2),16))}
function R(s){return s.split(' ').map(hex)}
var C={
 pflaster:R('3a3029 51453b 685a4d 7d6d5d 8f7e6c a08e7a b19f8a c2b19b'),
 sand:R('4a3826 65503a 80684c 987d5d ab8f6c bda17c ceb48f ddc6a3'),
 platte:R('4b4238 645a4d 7c7061 918474 a39685 b4a795 c4b8a6 d3c8b7'),
 fuge:R('241c16 32281f 40342a 4d4033'),
 erde:R('2a1e15 38291d 483626 594431 6a533c 7b6249 8d7358 9f8569'),
 moos:R('1b2a10 283c16 37501e 486528 5b7a33 708f41 87a352'),
 stein:R('2a2824 3e3b35 54504a 6b6760 827e76 989389 aea99e c4bfb3 d8d3c7'),
 himmel:R('1e2e30 2b4042 3d5759 557274 728f8f 94adab b9cbc6'),
 holz:R('24160d 382415 4f3520 68482c 825d3a 9b744b b38b5e c8a375 dabb90'),
 dunkel:R('1a100a 26180f 342216 45301f 573e2a 6a4d35'),
 schnitt:R('6d4a28 8c6438 a87e4a c2985f d7b27a e8cb98'),
 grau:R('1c1814 2f2923 443c33 5a5044 706558 877b6c 9f9382 b7ab9a'),
 eisen:R('17191a 282b2c 3c4041 535859 6d7373 8a9090 aab0ae cdd1cd'),
 knochen:R('51452f 7a6a4b a08f6b bfae88 d8caa6 eadfc2 f7f0dc'),
 leder:R('1f120b 331e12 4a2d1b 633f27 7d5434 966a45 ae8259'),
 seil:R('33261a 4e3c28 6d563a 8c7250 aa8f69 c6ac86'),
 stroh:R('5a4218 7c5e24 a07c32 c09a45 d8b660 ecd184 f8e6a8'),
 gold:R('5c3f10 8a6218 b98a26 dcb03c f2cf62 fdeb9c'),
 schnee:R('7f93ab 98abc0 b0c1d2 c6d4e1 dae5ee ebf2f7 fafcfd'),
 rot:R('4a0f10 6d1716 92241f b2352a c94a3a da6650 e98a70 f5b096'),
 creme:R('6b5c45 8f7e61 b09f7f cbbc9b ded1b2 ece2c8 f6efdc fdf9ec'),
 gruen:R('16301c 204526 2d5c32 3d7540 508c4f 69a362 88ba7a a9cf98'),
 blau:R('142840 1e3c5a 2b5276 3c6a90 5284a6 6d9eba 8fb8cc b4d0dc'),
 gelb:R('5e3d0c 855812 ab761c cb942c e0ae44 efc566 f8db90 fdedbb'),
 lila:R('26122e 3c1d46 542b60 6d3d79 865292 9f6ca8 b98abf d2acd4'),
 orange:R('5e240a 85360e ac4c14 cb6620 e08234 ee9f52 f7bc7a fdd8a6'),
 ton:R('4a1f12 6b2f1b 8c4126 a95635 c06c47 d2855d e2a27a efc09c'),
 kohl:R('1c3514 2b4d1c 3d6627 527f35 6a9747 85ad5e a3c27c c4d7a0'),
 kaese:R('6e430e 965f18 bb8026 d79f3a e8b854 f3cd78 fae0a0 fef0c8'),
 fisch:R('24303a 384854 506470 6c828c 8a9ea6 aabac0 c8d4d6 e6ecea'),
 fleisch:R('3d0d0d 5c1614 7e221d 9c322a b5493c c96656 dc8a78 edb2a0'),
 brot:R('4a2810 6b3d18 8e5524 ab6e32 c48845 d7a25e e6bd80 f2d6a6'),
 blut:R('2a0808 420c0b 5c1210 781a16 94271f')};
var UM=hex('17100b'),TINTE=hex('1a0e08'),PUTZ=['creme','gelb','ton','stein','sand','rot'],DACH=['ton','rot','ton','grau'],PLANE=['rot','gruen','blau','gelb','lila','orange'];

// ── Punkte ──
function puffer(x,y,w,h){return{x:x,y:y,b:w,h:h,d:new Uint32Array(w*h)}}
function P(x,y,c){x=Math.floor(x)-Z.x;y=Math.floor(y)-Z.y;if(x>=0&&y>=0&&x<Z.b&&y<Z.h)Z.d[y*Z.b+x]=c}
function hell(c,f){var r=(c&255)*f,g=(c>>8&255)*f,l=(c>>16&255)*f;return(c&0xff000000|(l>255?255:l)<<16|(g>255?255:g)<<8|(r>255?255:r))>>>0}
function ton(x,y,f){x=Math.floor(x)-Z.x;y=Math.floor(y)-Z.y;if(x<0||y<0||x>=Z.b||y>=Z.h)return;var o=y*Z.b+x;if(Z.d[o])Z.d[o]=hell(Z.d[o],f)}
function T(r,v,x,y){var n=r.length,i=Math.floor(v*n+(hs(x>>1,y>>1,77)-.5)*.5);return r[i<0?0:i>=n?n-1:i]}
function kasten(x,y,w,h,c){for(var j=0;j<h;j++)for(var i=0;i<w;i++)P(x+i,y+j,c)}
function linie(ax,ay,bx,by,c,w){var n=Math.ceil(Math.max(Math.abs(bx-ax),Math.abs(by-ay)))||1;w=w||1;for(var i=0;i<=n;i++)kasten(ax+(bx-ax)*i/n-(w>>1),ay+(by-ay)*i/n-(w>>1),w,w,c)}
// Streifen von A nach B: ruft f(x,y,s,t,L) für jeden Punkt; s längs, t quer
function strecke(ax,ay,bx,by,w,f){var L=Math.hypot(bx-ax,by-ay)||1,dx=(bx-ax)/L,dy=(by-ay)/L,m=w/2+1,X=Math.abs(dy)*m+1,Y=Math.abs(dx)*m+1,
 x0=Math.max(Math.floor(Math.min(ax,bx)-X),Z.x),x1=Math.min(Math.ceil(Math.max(ax,bx)+X),Z.x+Z.b-1),y0=Math.max(Math.floor(Math.min(ay,by)-Y),Z.y),y1=Math.min(Math.ceil(Math.max(ay,by)+Y),Z.y+Z.h-1);
 for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){var u=x+.5-ax,v=y+.5-ay,s=u*dx+v*dy,t=v*dx-u*dy;if(s>=0&&s<=L&&t>=-w/2&&t<=w/2)f(x,y,s,t,L)}}
// Brett, Balken oder Ast. o: v Helligkeit, k Seed, rund, zack (ausgefranste Enden), w2 Dicke am Ende B, rinde (grobe Furchen)
function brett(ax,ay,bx,by,w,r,o){o=o||{};var k=o.k|0,L=Math.hypot(bx-ax,by-ay)||1,nx=-(by-ay)/L,ny=(bx-ax)/L,lit=-(nx*.55+ny*.83),v0=o.v==null?.52:o.v,z=o.zack||0;
 strecke(ax,ay,bx,by,Math.max(w,o.w2||0),function(x,y,s,t){var h=(o.w2==null?w:w+(o.w2-w)*s/L)/2,a=Math.abs(t),sg=t<0?-1:1;if(a>h)return;if(z&&(s<hs(Math.floor(t/3),k,8)*z||L-s<hs(Math.floor(t/3),k,9)*z))return;
  var v=v0+(rau(s/(o.rinde?15:40),t/(o.rinde?2.6:2.9),k+11)-.5)*(o.rinde?.42:.32);if(o.rund)v+=lit*sg*(a/h)*.32-Math.pow(a/h,3)*.08;else if(h-a<1.6)v+=lit*sg*.2;P(x,y,T(r,v,x,y))})}
// Runder, unregelmäßiger Körper: Stein, Beere, Schädel, Topf. moos: oben bewachsen
function klumpen(cx,cy,rx,ry,r,o){o=o||{};var k=o.k|0,rh=o.rau==null?.22:o.rau;for(var y=Math.floor(cy-ry*1.2);y<=cy+ry*1.2;y++)for(var x=Math.floor(cx-rx*1.2);x<=cx+rx*1.2;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v,e=1+(rau(x/(rx*.6+2),y/(ry*.6+2),k+40)-.5)*2*rh;
  if(q>e||(o.unten!=null&&y>o.unten)||(o.oben!=null&&y<o.oben))continue;q/=e;var l=(o.v==null?.5:o.v)-u*.24-v*.3+Math.sqrt(1-q)*.1+(rau(x/4,y/3.4,k+41)-.5)*(o.korn==null?.2:o.korn);if(q>.8)l-=(u*.5+v>0?.2:.02);
  P(x,y,o.moos&&v+(rau(x/9,y/6,k+42)-.5)*1.1<-.72+o.moos?T(C.moos,l+.05+(hs(x>>1,y>>1,k)-.5)*.25,x,y):T(r,l,x,y))}}
function ring(cx,cy,rx,ry,c,w){for(var a=0;a<6.283;a+=.7/Math.max(rx,ry))kasten(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry,w||1,w||1,c)}

// ── Bilder: Puffer malen, Umriss, Schnee, Schlagschatten am Boden → Zeichenfläche mit Nullpunkt ax,ay ──
function mond(d,m){for(var i=0,c,r,g,l,y;i<d.length;i++){c=d[i];if(c>>>24<255)continue;r=c&255;g=c>>8&255;l=c>>16&255;y=(r*.35+g*.5+l*.15)*m;r=r*(1-m)+y*.72;g=g*(1-m)+y*1.02;l=l*(1-m)+y*(y>95?1.2:1.42);d[i]=(255<<24|(l>255?255:l)<<16|(g>255?255:g)<<8|r)>>>0}}
function bild(w,h,ax,ay,f,o){o=o||{};var alt=Z,i,x,y,n,p;Z=puffer(-ax,-ay,w,h);f();var d=Z.d;
 if(b.schnee&&!o.ohneSchnee)for(x=0;x<w;x++)for(y=1;y<h-6;y++){p=y*w+x;if(d[p]&&!d[p-w]&&d[p+2*w]){n=2+(hs(x>>2,y>>3,51)*(o.schnee||4)|0);for(i=0;i<n&&d[p+i*w];i++)d[p+i*w]=T(C.schnee,.95-i*.12-(hs(x,y,5)<.2?.2:0),x,y);y+=9}}
 if(o.um!==0)for(n=0;n<(o.um||1);n++){var L=[];for(y=1;y<h-1;y++)for(x=1;x<w-1;x++){p=y*w+x;if(!d[p]&&(d[p-1]||d[p+1]||d[p-w]||d[p+w])&&(!n||hs(x>>2,y>>2,9)<.6))L.push(p)}for(i=0;i<L.length;i++)d[L[i]]=UM}
 if(o.fuss)for(y=-o.fuss[1];y<=o.fuss[1];y++)for(x=-o.fuss[0];x<=o.fuss[0];x++){var q=x*x/o.fuss[0]/o.fuss[0]+y*y/o.fuss[1]/o.fuss[1],X=x+(o.fuss[2]||4)+ax,Y=y+(o.fuss[3]||1)+ay;if(q<1&&X>=0&&Y>=0&&X<w&&Y<h&&!d[p=Y*w+X]&&(q<.6||hs(X>>1,Y>>1,4)>(q-.6)*2.5))d[p]=0x58140a0c}
 if(nacht&&!o.leuchtet)mond(d,.16);
 var c=H.leinwand(w,h);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buffer),w,h),0,0);Z=alt;return{c:c,ax:ax,ay:ay}}
function stelle(g,B,flip,x,y){if(!flip)return g.drawImage(B.c,(x||0)-B.ax,(y||0)-B.ay);g.save();g.translate(x||0,y||0);g.scale(-1,1);g.drawImage(B.c,-B.ax,-B.ay);g.restore()}

// ── Schrift: Pixelschrift als harte Punkte, k = Größe eines Schriftpunkts, schief = Steigung ──
var LETTER={},HAND={M:'10001,11011,11111,10101,10101,10001,10001,10001,10001',W:'10001,10001,10001,10001,10101,10101,11111,11011,10001'};
function wort(s){if(LETTER[s])return LETTER[s];var c=H.leinwand(12,20),g=c.getContext('2d',{willReadFrequently:true}),p=[],i,x,y;for(i=0;i<s.length;i++){if(HAND[s[i]]){HAND[s[i]].split(',').forEach(function(r,y){for(x=0;x<5;x++)if(r[x]==='1')p.push(i*7+x,y+4)});continue}g.clearRect(0,0,12,20);H.schrift(g,s[i],2,1,16,'#000','left');var d=g.getImageData(0,0,12,20).data;for(y=0;y<20;y++)for(x=0;x<12;x++)if(d[(y*12+x)*4+3]>96)p.push(i*7+x-2,y-1)}return LETTER[s]={b:s.length*7-1,p:p}}
// Mitte cx, Oberkante der Großbuchstaben y
function text(s,cx,y,k,c,schief,licht){var w=wort(s),x0=Math.round(cx-w.b*k/2),i,x,Y;y-=3*k;for(i=0;i<w.p.length;i+=2){x=w.p[i];Y=Math.round(y+w.p[i+1]*k+(x*k-w.b*k/2)*(schief||0));if(licht)kasten(x0+x*k+1,Y+1,k,k,licht)}for(i=0;i<w.p.length;i+=2){x=w.p[i];Y=Math.round(y+w.p[i+1]*k+(x*k-w.b*k/2)*(schief||0));kasten(x0+x*k,Y,k,k,c)}}
function tafel(cx,y,w,h,n,s,k,r){for(var i=0;i<n;i++){var Y=y+(i+.5)*h/n,l=(hs(k,i,51)-.5)*8,m=(hs(k,i,52)-.5)*8;brett(cx-w/2+l,Y-s*w/2,cx+w/2+m,Y+s*w/2,h/n-1,r||C.holz,{v:.62,k:k+i*7,zack:4});[-w/2+8,w/2-9].forEach(function(q){kasten(cx+q,Y+s*q-1,2,2,C.eisen[1]);P(cx+q,Y+s*q-1,C.eisen[6])})}}

function farbe(x,y,c,a){x=Math.floor(x)-Z.x;y=Math.floor(y)-Z.y;if(x<0||y<0||x>=Z.b||y>=Z.h)return;var o=y*Z.b+x,d=Z.d[o];if(!d)return;var r=(d&255)*(1-a)+(c&255)*a,g=(d>>8&255)*(1-a)+(c>>8&255)*a,l=(d>>16&255)*(1-a)+(c>>16&255)*a;Z.d[o]=(255<<24|l<<16|g<<8|r)>>>0}
function css(c){return'rgb('+(c&255)+','+(c>>8&255)+','+(c>>16&255)+')'}

// ── Wo alles steht (reine Rechnung) ──
var WARE=['fleisch','obst','fisch','tuch','kopf','topf','kaese','messer','kraut'];
// br, ho: halbe Breite und Höhe, die ein Ding verdeckt
var GR={stand:[96,205],brunnen:[80,150],pranger:[62,120],waage:[92,140],mast:[20,150],karren:[84,70],kaefig:[50,84],klotz:[38,60],kisten:[44,84],fass:[42,58],kruege:[36,56],kaeserad:[38,56],saecke:[46,50]};
function lage(b,H){var r=H.zufall(1),L=[],s=r()<.5?-1:1,A=WARE.slice(),n=0,i,x,y,e;
 for(i=A.length-1;i>0;i--){x=r()*(i+1)|0;e=A[i];A[i]=A[x];A[x]=e}
 i=A.indexOf('fleisch');A[i]=A[e=r()<.5?0:1];A[e]='fleisch';
 function ware(){return n++}
 function nah(x,y,m,h){return!!H.lauf&&!H.lauf.frei(x,y,m,h||0)}
 function trocken(x,y,m){return H.nass(x,y)<-m}
 function an(art,x,y,R0,o){x=Math.round(x);y=Math.round(y);if(!trocken(x,y,R0?R0+6:20)||nah(x,y,R0||16,R0?0:GR[art]&&GR[art][1]))return null;o=Object.assign({art:art,x:x,y:y,v:Math.floor(r()*1e6),br:GR[art][0],ho:GR[art][1]},o);if(R0){o.r=R0;o.hp=9999}L.push(o);return o}
 L.seite=s;L.nah=nah;L.trocken=trocken;L.hx=Math.round(1040-s*(70+r()*110));L.lampen=[];
 // Häuserzeile mit Markthalle; dazwischen Lücken, durch die man die Stadt dahinter sieht
 GR.halle=[270,225];GR.haus=[90,225];an('halle',L.hx,232,0,{mb:620,mh:330});
 [-1,1].forEach(function(q){for(x=L.hx+q*268;q<0?x>-80:x<2160;){var w=150+r()*76|0;if(r()<.24)x+=q*(36+r()*30);an('haus',x+q*w/2,226+r()*8,0,{w:w,h:150+r()*42|0,mb:300,mh:330});x+=q*(w+2)}});
 // Budenreihe hinten
 [-1,1].forEach(function(q){for(x=L.hx+q*(262+r()*20);q<0?x>-60:x<2140;x+=q*(272+r()*34)){w=206+r()*34|0;e=an('stand',x,358+r()*16,0,{w:w,typ:A[(i=ware())%9],z:i>8,f:r()*6|0,br:w/2+14,mb:320,mh:300,lampe:r()<.5});if(e&&q===s&&!L.fahne){L.fahne=e;e.fahne=1}}});
 var w,m=L.filter(function(o){return o.typ==='fleisch'})[0];L.metzger=m||null;L.fischer=L.filter(function(o){return o.typ==='fisch'})[0]||null;
 // Buden an beiden Seiten, halb aus dem Bild, dazwischen Laternen und Gerümpel
 [-1,1].forEach(function(q){for(y=590+r()*40;y<1290;y+=204+r()*20){x=1040+q*(990-r()*26);an('stand',x,y,0,{w:220,typ:A[(i=ware())%9],z:i>8,f:r()*6|0,br:124,mb:320,mh:300,lampe:r()<.4});if(y<1150)an(r()<.5?'kisten':r()<.5?'fass':'saecke',1040+q*(872+r()*14),y+14+r()*30,0,{mb:150,mh:160})}});
 [-1,1].forEach(function(q){var o=an('mast',L.hx+q*142,372,0,{mb:120,mh:240});if(o)L.lampen.push([o.x+18,o.y-116,230]);o=an('mast',1040+q*832,870+r()*60,0,{mb:120,mh:240});if(o)L.lampen.push([o.x+18,o.y-116,250])});
 // Die großen Stücke im Feld
 L.brunnen=an('brunnen',1040+s*(400+r()*110),560+r()*46,62,{mb:240,mh:260});
 x=1040-s*(330+r()*90);if(m&&Math.abs(m.x-x)<150)x=m.x<1040?m.x-150:m.x+150;L.pranger=an('pranger',x,520+r()*80,36,{mb:220,mh:240});
 L.waage=an('waage',1040+s*(70+r()*80),500+r()*50,32,{mb:260,mh:240});
 [-1,1].forEach(function(q){var o=an('stand',1040+q*(690+r()*56),612+r()*56,58,{w:172,typ:A[(i=ware())%9],z:i>8,f:r()*6|0,mb:260,mh:300,lampe:1});if(o)L.lampen.push([o.x+58,o.y-116,220])});
 function platz(art,R0,ys,o){for(var t=0;t<60;t++){var x=290+r()*1500,y=ys[0]+r()*(ys[1]-ys[0]);if(y-R0<866&&y+R0>736||x>640&&x<1420&&y>620&&y<985||L.some(function(q){return q.r&&Math.hypot(q.x-x,q.y-y)<q.r+R0+(y>800?150:118)||y<800&&q.r&&Math.abs(q.x-x)<q.br+GR[art][0]&&Math.abs(q.y-y)<190}))continue;return an(art,x,y,R0,o)}}
 L.karren=platz('karren',46,[960,1120],{mb:300,mh:200});platz('kaefig',34,[930,1170],{mb:200,mh:200});platz('klotz',24,[930,1180],{mb:160,mh:160});
 platz('kisten',30,[930,1180],{mb:150,mh:160});platz('fass',28,[930,1180],{mb:150,mh:160});platz('kruege',24,[440,700],{mb:150,mh:160});platz(r()<.5?'kaeserad':'saecke',28,[930,1180],{mb:150,mh:160});platz('saecke',28,[440,700],{mb:150,mh:160});
 L.forEach(function(o){if(o.lampe&&!o.r)L.lampen.push([o.x+o.w/2-30,o.y-116,190])});
 // Pfützen, Abdrücke abgebauter Stände, Matsch, Stroh
 function flach(z,n,m,f){for(var i=0;i<60&&z.length<n;i++){var x=280+r()*1520,y=420+r()*770;if(Math.hypot((x-1040)/330,(y-808)/110)<1||!trocken(x,y,60)||nah(x,y,40)||!frei(L,x,y,m)||z.concat(L.pf||[]).some(function(q){return Math.hypot(q[0]-x,q[1]-y)<200}))continue;z.push(f(Math.round(x),Math.round(y)))}return z}
 L.pf=flach([],4,96,function(x,y){return[x,y,30+r()*40,11+r()*13]});
 L.ab=flach([],5,70,function(x,y){return[x,y,130+r()*60|0,52+r()*22|0]});
 L.matsch=flach([],7,60,function(x,y){return[x,y,18+r()*26,r()*4|0]});L.stroh=flach([],9,40,function(x,y){return[x,y,40+r()*60]});
 // Blutrinne: vom Metzger zum Gully; liegt er zu nah an der Mitte, läuft sie nach außen
 if(m)for(i=0;i<60&&!L.gully;i++){x=m.x+(r()-.5)*(150+i*5);y=640-i*3-r()*40;if(x>270&&x<1810&&trocken(x,y,40)&&!nah(x,y,20)&&frei(L,x,y,60)&&frei(L,(x+m.x)/2,(y+m.y)/2+8,26))L.gully=[Math.round(x),Math.round(y)]}
 return L}
// false: Punkt liegt auf oder hinter einem großen Ding
function frei(L,x,y,m){return!L.some(function(o){return Math.hypot(o.x-x,o.y-y)<m+(o.r||0)*.5||Math.abs(o.x-x)<o.br+m*.35&&y<o.y+10&&y>o.y-o.ho})}

// ── Waren ──
function fisch(x,y,l,k,r){for(var i=0;i<=l;i++){var q=i/l,h=q<.74?Math.sin(Math.pow(q/.74,.75)*3.14)*l*.17+1:(q-.74)*l*.62+1;for(var j=-h;j<=h;j++)P(x-l/2+i,y+j,T(r||C.fisch,.66-j/h*.34+(q>.74?-.16:0)+((i+(j|0)*2)%5===0?-.1:0),x+i,y+j|0))}kasten(x-l/2+l*.12,y-l*.05-1,2,2,UM);linie(x-l/2+l*.22,y-l*.1,x-l/2+l*.22,y+l*.1,C.fisch[2])}
function kopf(x,y,w,k){klumpen(x,y,w,w*.86,C.kohl,{k:k,rau:.12,v:.56,korn:.1});for(var i=-2;i<3;i++)for(var s=0;s<w*.8;s++)P(x+i*s*.34,y+w*.55-s*1.1+Math.abs(i),C.kohl[i?6:7]);ring(x-w*.1,y,w*.72,w*.6,C.kohl[2]);}
function krug(x,y,h,k,r){r=r||C.ton;for(var j=0;j<h;j++){var q=j/h,w=q<.16?h*.17:q<.28?h*.13:h*(.13+.24*Math.sin(Math.min(1,(q-.28)/.72)*2.5));for(var i=-w;i<=w;i++)P(x+i,y-h+j,T(r,.6-i/w*.28+(j===0?.2:0)-(q>.9?.15:0)+(Math.abs(q-.45)<.035?-.25:0),x+i,j))}ring(x+h*.24,y-h*.68,h*.1,h*.12,r[2],2);kasten(x-h*.1,y-h,h*.2,2,r[0])}
function rad(x,y,w,h,r){for(var j=0;j<h;j++)for(var i=-w;i<=w;i++){var e=Math.sqrt(1-i*i/w/w)*w*.34;P(x+i,y-h+j+e,T(r,.46-i/w*.26-(j>h-3?.14:0),x+i,j))}for(j=-w*.34;j<=w*.34;j++)for(i=-w;i<=w;i++)if(i*i/w/w+j*j/w/w/.1156<=1)P(x+i,y-h+j,T(r,.76+(rau(i/5+9,j/3,3)-.5)*.16-(i*i/w/w+j*j/w/w/.1156>.8?.16:0),x+i,j|0))}
function apfel(x,y,k,r,w){w=w||5;klumpen(x,y,w,w*.92,r,{k:k,rau:.05,v:.56,korn:.08});P(x-w*.4,y-w*.45,r[7]);kasten(x,y-w-1,1,3,C.holz[1])}
function traube(x,y,k,r){for(var i=0;i<9;i++)klumpen(x+[-4,0,4,-6,-2,3,6,-2,2][i],y+[-3,-4,-3,0,1,1,0,4,5][i],2.6,2.6,r||C.lila,{rau:0,v:.6,korn:.05})}
function messer(x,y,l,k){if(k%3===0){kasten(x-6,y,13,l*.6,C.eisen[5]);kasten(x-6,y,3,l*.6,C.eisen[7]);kasten(x-6,y+l*.6-2,13,2,C.eisen[3]);kasten(x-2,y-l*.4,4,l*.4,C.holz[4])}else{brett(x,y,x+(k%3===1?2:0),y+l*.7,k%3===1?4:6,C.eisen,{v:.75,w2:1});kasten(x-4,y-2,9,2,C.gold[2]);kasten(x-1,y-l*.3,3,l*.3,C.leder[3])}}
function wurst(x,y,n,k){for(var i=0;i<n;i++){klumpen(x+Math.sin(i*1.2+k)*3,y+i*11+5,3.6,6.4,C.fleisch,{rau:.05,v:.6,k:i,korn:.1});kasten(x+Math.sin(i*1.2+k)*3-1,y+i*11-2,2,2,C.seil[4])}}
function schinken(x,y,k){klumpen(x,y+16,10,15,C.fleisch,{rau:.08,k:k,v:.58});klumpen(x-2,y+13,5,8,C.creme,{rau:.2,v:.5,k:k});brett(x,y-6,x,y+4,4,C.knochen,{v:.8})}
function preis(x,y,alt){kasten(x-24,y-1,48,15,UM);kasten(x-23,y,46,13,C.knochen[5]);kasten(x-23,y+11,46,2,C.knochen[3]);text(H.t('preis'),x,y+2,1,C.rot[1]);P(x,y-1,C.eisen[6]);if(alt){for(var i=0;i<3;i++)linie(x-20,y+15+i,x+20,y+15+i,C.knochen[4]);linie(x-16,y+16,x+16,y+16,C.rot[2])}}
var STUECK={obst:function(x,y,k,q){var n=q%3;if(n===2)traube(x,y,k);else apfel(x,y,k,n?C.orange:hs(k,1,1)<.8?C.rot:C.gruen)},kopf:function(x,y,k,q){if(k===7){klumpen(x,y,8,7,C.eisen,{rau:.03,v:.62,korn:.06});kasten(x-6,y+1,12,2,UM);kasten(x-1,y+1,2,6,UM)}else kopf(x,y,8,k)},
 fisch:function(x,y,k){fisch(x,y,22,k,hs(k,2,2)<.2?C.ton:C.fisch)},fleisch:function(x,y,k,q){if(q===1)klumpen(x,y,9,6,C.fleisch,{k:k,v:.55,moos:0});else{klumpen(x,y,8,6,C.fleisch,{k:k,v:.62});klumpen(x-1,y-1,4,2.4,C.creme,{k:k,v:.6,rau:.3})}},
 topf:function(x,y,k){krug(x,y+7,16+hs(k,3,3)*9,k,[C.ton,C.creme,C.blau][k%3])},kaese:function(x,y,k){rad(x,y+4,9,7,k%4?C.kaese:C.orange)},tuch:function(x,y,k){var r=C[['creme','creme','grau','blau','creme'][k%5]];kasten(x-10,y-4,20,9,r[4]);kasten(x-10,y-4,20,2,r[6]);kasten(x-10,y+3,20,2,r[2]);kasten(x-10,y,20,1,r[3])},
 messer:function(x,y,k){brett(x-9,y+3,x+3,y-1,4,C.eisen,{v:.75,w2:3});brett(x+3,y-1,x+9,y-3,4,C.leder,{v:.6})},kraut:function(x,y,k,q){for(var j=0;j<13;j++){var w=1+j*.8;for(var i=-w;i<=w;i++)P(x+i,y-7+j,T([C.orange,C.gruen,C.rot,C.gelb,C.lila][(k+q*2)%5],.72-i/w*.2-(hs(i|0,j,k)-.5)*.2,x+i,y+j))}}};
var HAENGT={fleisch:function(x,k){if(k%3===0)schinken(x,-128,k);else wurst(x,-130,3,k)},fisch:function(x,k){for(var i=-14;i<16;i++){var h=Math.sin(Math.max(0,(i+14)/30)*3.1)*7+1;for(var j=-h;j<h;j++)P(x+j,-112+i,T(C.fisch,.6-j/h*.3,x+j|0,i))}brett(x-6,-93,x+6,-93,3,C.fisch,{v:.3});kasten(x-3,-122,2,2,UM);linie(x,-134,x,-126,C.seil[3])},
 messer:function(x,k){messer(x,-122,30,k)},tuch:function(x,k){for(var i=-13;i<14;i++)for(var j=0;j<44+Math.sin(i*.7+k)*2;j++)P(x+i,-134+j,T(C.creme,.62+Math.sin(i*.7+k)*.2-j*.003,x+i,j))},topf:function(x,k){linie(x,-134,x,-120,C.seil[3]);krug(x,-104,18,k,k%2?C.ton:C.blau)},
 obst:function(x,k){linie(x,-134,x,-126,C.seil[3]);for(var i=0;i<5;i++)brett(x-6+i*3,-126,x-9+i*4.5,-108,5,C.gelb,{v:.66,rund:1,k:i})},kopf:function(x,k){for(var i=0;i<5;i++){klumpen(x+(i%2?3:-3),-128+i*7,4.4,4,k%2?C.creme:C.orange,{rau:.08,v:.6})}linie(x,-136,x,-96,C.stroh[2])},
 kaese:function(x,k){linie(x,-134,x,-122,C.seil[3]);klumpen(x,-113,6,10,C.kaese,{rau:.04,v:.6,korn:.06});linie(x-5,-117,x+5,-117,C.seil[2])},kraut:function(x,k){for(var i=0;i<9;i++)linie(x,-134,x-8+i*2,-108+hs(i,k,2)*6,C[k%2?'gruen':'lila'][3+i%3],2);kasten(x-3,-126,6,3,C.seil[4])}};

// ── Eine Bude: Rückwand, Ware, Theke, Pfosten, Plane, Schild ──
function fransen(w,X,k,y1,ph){var n=Math.max(7,Math.round(w/22)),h2=w/2+12,i,x,y;for(x=-h2;x<h2;x++){var u=(x+h2)/(2*h2)*n,s=u|0,f=u-s,l=(12+hs(s,k,4)*7)*Math.sqrt(Math.max(0,1-Math.pow(2*f-1,2)*.92));if(hs(s,k,5)<.16)l*=.35+hs(x>>1,k,6)*.4;l+=hs(x>>1,k,7)*2;var d=ph==null?0:Math.sin(ph*1.047+x*.045)*3.2;l+=d*.7;for(y=0;y<l;y++)P(x+d*y/18,y1+y,T(s%2?C.creme:X,.5-y*.006+(f<.2?.07:f>.8?-.12:0)+(ph==null?0:Math.sin(ph*1.047+x*.045+.8)*.1)+(abend?.1:0),x,y))}}
function plane(w,X,k,y0,y1,ohne){var n=Math.max(7,Math.round(w/22)),h2=w/2+12,x,y;for(y=y0;y<=y1;y++){var q=(y-y0)/(y1-y0),W=h2-(1-q)*15;for(x=Math.ceil(-W);x<W;x++){if(y<y0+rau(x/6,k,3)*4)continue;var u=(x+W)/(2*W)*n,s=u|0,f=u-s,sag=Math.sin(f*3.14);
   P(x,y,T(s%2?C.creme:X,.76-q*.2+sag*.07-(f>.86?.1:0)+(rau(x/26,y/15,k)-.5)*.22+(rau(x/3,y/9,k+1)-.5)*.08+(abend?.1+q*.08:0)-(q>.9?.12:0),x,y))}}
 var i=hs(k,1,7)*w*.6-w*.3|0,r=C[PLANE[k%6]];kasten(i-13,y0+24,27,17,UM);kasten(i-12,y0+25,25,15,r[4]);kasten(i-12,y0+25,25,3,r[5]);for(x=0;x<25;x+=4){kasten(i-12+x,y0+24,2,1,C.creme[6]);kasten(i-12+x,y0+40,2,1,C.creme[6])}
 i=-i*.8+20;for(y=-5;y<6;y++)for(x=-7;x<8;x++)if(x*x/40+y*y/20<.7+hs(x,y,k)*.5)P(i+x,y0+44+y,C.dunkel[0]);if(!ohne)fransen(w,X,k,y1)}
function stand(o){var w=o.w,h2=w/2,k=o.v%997,X=C[PLANE[o.f]],t=H.t,typ=o.typ,i,j,x,y,n,q;
 brett(-h2+5,-160,-h2+5,-40,6,C.dunkel,{v:.5});brett(h2-6,-160,h2-6,-40,6,C.dunkel,{v:.4});
 for(y=-150;y<-60;y++)for(x=-h2+8;x<h2-8;x++)P(x,y,T(C.dunkel,.62-(x%17===0?.4:0)+(y+150)*.002+(rau(x/3,y/30,k)-.5)*.3-(y<-128?.3:0),x,y));
 brett(-h2+8,-96,h2-8,-96,5,C.holz,{v:.42,k:k});for(i=0,x=-h2+20;x<h2-16;x+=15+hs(i,k,8)*9,i++)if(hs(i,k,9)<.7){if(typ==='kaese')rad(x,-99,7,6,C.kaese);else if(typ==='tuch'){kasten(x-6,-106,13,7,C[['creme','lila','blau','rot'][i%4]][3]);kasten(x-6,-106,13,2,C.creme[5])}else krug(x,-98,11+hs(i,k,3)*7,i,[C.ton,C.creme,C.gruen,C.blau][(i+k)%4])}
 brett(-h2+6,-138,h2-6,-138,4,C.holz,{v:.4});n=Math.round(w/34);for(i=0;i<n;i++)if(Math.abs(i-(n-1)/2)>.1||w<190)HAENGT[typ]((i-(n-1)/2)*(w-46)/(n-1||1),i+k%5);
 // Auslage: schräge Kisten, dahinter der Schatten der Plane
 for(y=-150;y<-104;y++)for(x=-h2;x<h2;x++)ton(x,y,.62+(y+150)*.006);
 n=w>190?3:2;var bw=(w-14)/n;for(q=0;q<n;q++){var bx=-h2+7+bw*(q+.5);for(y=-88;y<-54;y++)for(x=-bw/2+1;x<bw/2-1;x++)P(bx+x,y,T(C.holz,.2+(y+88)*.004+(x<-bw/2+4||x>bw/2-5?.3:0),x,y));
  for(j=0;j<3;j++)for(i=0;i<(typ==='fisch'||typ==='tuch'?3:4);i++){var m=typ==='fisch'||typ==='tuch'?3:4;STUECK[typ](bx+(i-(m-1)/2+(j%2-.5)*.4)*(bw-14)/m,-81+j*9+hs(i,j,k)*2,(k+i*3+j*7+q*11)%31,q)}
  brett(bx-bw/2+1,-52,bx+bw/2-1,-52,10,C.holz,{v:.6,k:k+q})}
 // Theke und Front
 brett(-h2-4,-44,h2+4,-44,7,C.holz,{v:.74,k:k+5});for(i=0;i<3;i++)brett(-h2+2,-34+i*13,h2-2,-34+i*13+hs(i,k,2)*2,12,C.holz,{v:.42-i*.04,k:k+i*3+20,zack:2});for(x=-h2;x<h2;x++){ton(x,-39,.6);ton(x,-38,.75)}
 if(k%3!==1)for(x=-h2+w*.12;x<h2-w*.12;x++){n=26+Math.sin(x*.21+k)*3+hs(x>>1,k,5)*3;for(y=0;y<n;y++)P(x,-46+y,T(k%3?C.lila:X,.56+Math.sin(x*.21+k)*.16-y*.006,x,y))}
 if(typ==='fleisch')for(i=0;i<7;i++){x=-h2+20+hs(i,k,1)*(w-40);n=8+hs(i,k,2)*24;kasten(x,-46,2,n,C.blut[3]);P(x,-47+n,C.blut[4])}
 if(typ==='fisch')for(i=0;i<8;i++)kasten(-h2+20+hs(i,k,1)*(w-40),-46,1,6+hs(i,k,2)*16,C.fisch[6]);
 for(q=0;q<(w>190?3:2);q++)preis(-h2+7+(w-14)/(w>190?3:2)*(q+.5)+hs(q,k,3)*6-3,-41+hs(q,k,4)*4,q===k%3);
 brett(-h2+1,-150,-h2+1,4,8,C.holz,{v:.6,k:k+1});brett(h2-2,-150,h2-2,4,8,C.holz,{v:.5,k:k+2});
 plane(w,X,k,-204,-141,o.fahne);brett(-h2+2,-203,h2-2,-204,5,C.holz,{v:.62,k:k+3,zack:3});
 // Laterne
 if(o.lampe)laterne(h2-30,-116);
 var a=t(typ+(o.z?'3':'1')),c=t(typ+(o.z?'4':'2')),tw=Math.max(a.length*(w>190?14:7),c.length*7)+22;tafel(0,-196,tw,w>190?44:30,2,.02*(k%2?1:-1),k%50);if(w>190){text(a,0,-191,2,TINTE,.02*(k%2?1:-1));text(c,0,-169,1,TINTE,.02*(k%2?1:-1))}else{text(a,0,-192,1,TINTE,.02*(k%2?1:-1));text(c,0,-178,1,TINTE,.02*(k%2?1:-1))}}
function laterne(x,y){linie(x,y-22,x,y-10,C.eisen[2]);kasten(x-6,y-10,13,3,C.eisen[3]);kasten(x-5,y-7,11,14,C.eisen[1]);kasten(x-4,y-6,9,12,nacht||abend?hex('ffc860'):C.himmel[4]);if(nacht||abend)kasten(x-2,y-3,5,8,hex('fff0b8'));kasten(x,y-6,1,12,C.eisen[1]);kasten(x-6,y+7,13,3,C.eisen[3])}

// ── Häuser ──
function dach(w,y0,y1,r,k,ein){var x,y;for(y=y0;y<y1+9;y++){var q=(y-y0)/(y1-y0),W=w/2+9-(1-Math.min(1,q))*ein,z=Math.floor(y/8);for(x=Math.ceil(-W);x<W;x++){var s=Math.floor((x+(z&1)*5)/10),e=hs(s,z,k);if(y>=y1+hs(s,k,31)*8||y<y0+hs(s,k,33)*3||y>y1-9&&hs(s,k,32)<.07)continue;var fx=x+(z&1)*5-s*10,fy=y-z*8;P(x,y,T(r,.56+(e-.5)*.26-(fx<1||fy>6?.22:0)+(fy<2?.1:0)-q*.06+(rau(x/40,y/18,k)-.5)*.2-(e<.03?.4:0),x,y))}}}
function wand(x0,x1,y0,y1,r,k){for(var y=y0;y<y1;y++)for(var x=x0;x<x1;x++){var f=rau(x/22,y/16,k),br=f>.77;P(x,y,br?T(C.ton,.5+((x+((y/6|0)&1)*6)%12<1||y%6<1?-.24:0)+(hs((x+((y/6|0)&1)*6)/12|0,y/6|0,k)-.5)*.2,x,y):T(r,.62+(f-.5)*.3-(y-y0<9?.24:0)-(y>y1-24?(y-y1+24)*.008:0)-(x-x0)/(x1-x0)*.1,x,y))}}
function fenster(x,y,w,h,k,r){kasten(x-w/2-2,y-2,w+4,h+4,C.holz[2]);var an=(nacht||abend)&&hs(k,3,1)<.3;kasten(x-w/2,y,w,h,an?hex('f0b050'):C.dunkel[1]);if(an)kasten(x-w/2+2,y+3,w-4,h-6,hex('ffdc88'));else{P(x-w/2+2,y+2,C.himmel[4]);linie(x-w/2+2,y+h*.6,x+2,y+2,C.himmel[3])}kasten(x-1,y,2,h,C.holz[3]);kasten(x-w/2,y+h/2,w,1,C.holz[3]);
 var zu=hs(k,4,1)<.35&&!an;[-1,1].forEach(function(s){var X=zu?x+s*w/4:x+s*(w/2+w/4+2);for(var i=0;i<h;i++)kasten(X-w/4,y+i,w/2,1,r[i%4<1?2:i%4<3?4:3]);kasten(X-w/4,y,1,h,r[5])});kasten(x-w/2-3,y+h+2,w+6,3,C.stein[5]);if(hs(k,5,1)<.3)for(var i=0;i<w;i+=2){kasten(x-w/2+i,y+h-1-hs(i,k,2)*4,2,4,C.kohl[3+i%3]);if(i%4===0)P(x-w/2+i,y+h-4,C.rot[5])}}
function haus(o){var w=o.w,h=o.h,k=o.v%991,r=C[PUTZ[k%6]],l=C[['gruen','blau','rot','holz'][k%4]],yt=-h+44,i,j,n=Math.max(2,Math.round(w/62));wand(-w/2,w/2,yt,4,r,k);
 if(k%3===0){[-w/2+3,w/2-4].forEach(function(x){brett(x,yt,x,4,7,C.holz,{v:.4})});brett(-w/2,yt+54,w/2,yt+54,6,C.holz,{v:.42});for(i=0;i<n;i++)brett(-w/2+(i+.1)*w/n,yt+54,-w/2+(i+.36)*w/n,yt+8,5,C.holz,{v:.4,k:i})}
 for(j=0;j<2;j++)for(i=0;i<n;i++){var x=-w/2+(i+.5)*w/n;if(j&&i===k%n){kasten(x-14,-46,28,50,C.holz[1]);for(var m=0;m<4;m++)kasten(x-11+m*6,-43,5,46,l[3]);kasten(x+7,-20,3,3,C.gold[4])}else fenster(x,yt+16+j*58,18,26,k+i*7+j*31,l)}
 dach(w,-h,yt+4,C[DACH[k%4]],k,k%2?26:8);x=-w*.28+k%3*w*.24;for(j=-h-16;j<-h+12;j++)for(i=-8;i<9;i++)P(x+i,j,T(C.ton,.5-i*.02+(j%6<1||(i+(j/6&1)*5+20)%10<1?-.25:0),i,j));kasten(x-10,-h-18,21,4,C.stein[5])}
function halle(o){var i,x,y,k=5,h=112;wand(-250,250,-150,4,C.sand,k);
 for(i=-2;i<3;i++){x=i*100;for(y=-74;y<4;y++)for(var q=-38;q<39;q++){var d=y>-40?Math.abs(q):Math.sqrt(q*q+(y+40)*(y+40)*1.25);if(d<34)P(x+q,y,T(C.dunkel,.12+(y+74)*.003+(rau((x+q)/14,y/20,4)-.5)*.2,q,y));else if(d<39)P(x+q,y,T(C.stein,.62-q*.004-((y+80)%9<1?.25:0),q,y))}
  brett(x-20,-30,x+20,-30,4,C.dunkel,{v:.8});for(q=-1;q<2;q++)kasten(x+q*13-4,-42,9,10,C.dunkel[3+(q&1)])}
 for(i=-2.5;i<3;i++){x=i*100;kasten(x-9,-60,18,64,C.stein[4]);kasten(x-9,-60,4,64,C.stein[6]);kasten(x+6,-60,3,64,C.stein[2]);kasten(x-12,-64,24,6,C.stein[6]);kasten(x-12,-2,24,6,C.stein[5])}
 kasten(-254,-88,508,6,C.stein[6]);kasten(-254,-82,508,2,C.stein[2]);[-210,210].forEach(function(x,i){fenster(x,-134,20,34,i+61,C.rot)});
 dach(500,-192,-150,C.ton,k,44);
 // Glockenturm: Die Uhr hat nur noch eine Zeit
 wand(-46,46,-236,-150,C.sand,8);for(y=-226;y<-168;y++)for(x=-28;x<29;x++){q=x*x/784+(y+197)*(y+197)/784;if(q<1)P(x,y,q>.8?C.stein[2]:T(C.creme,.72-x*.004-y*.002-.4,x,y))}for(i=0;i<12;i++)kasten(Math.cos(i*.5236)*20-1,-197+Math.sin(i*.5236)*20-1,3,3,TINTE);text(H.t('uhr'),0,-201,1,C.rot[1]);linie(-46,-162,46,-162,C.stein[2],2);
 // Transparent über den Bögen
 for(x=-158;x<159;x++)for(y=0;y<34+hs(x>>2,3,3)*3;y++)P(x,-140+y+x*x*.0003,T(C.creme,.66+Math.sin(x*.09)*.08-(y>30?.2:0),x,y));[-158,158].forEach(function(x){linie(x,-132,x*1.12,-142,C.seil[3],2)});for(x=-150;x<151;x++){P(x,-137+x*x*.0003,C.rot[3]);P(x,-110+x*x*.0003,C.rot[3])}text(H.t('halle'),0,-130,2,C.rot[1])}
// ── Große Dinge im Feld ──
var DING={
 brunnen:[200,220,150,function(o){var x,y,i,q,g=C.stein;for(y=-36;y<27;y++)for(x=-68;x<69;x++){var u=x/68,e=Math.sqrt(Math.max(0,1-u*u))*24;if(y<-4||y>e)continue;var s=Math.floor((Math.asin(u)*40+(y>>4&1)*10)/20);P(x,y,T(g,.54-u*.26+(hs(s,y>>4,3)-.5)*.2-((y&15)<1?.25:0)-(y>e-6&&rau(x/7,y/5,4)>.45?.2:0),x,y));if(y>e-10&&rau(x/9,y/5,6)>.6)P(x,y,T(C.moos,.5-u*.2,x,y))}
   for(y=-28;y<21;y++)for(x=-70;x<71;x++){q=x*x/4900+(y+4)*(y+4)/576;if(q<1)P(x,y-2,q>.72?T(g,.78-x*.003-(q>.95?.2:0)-(Math.abs(Math.atan2(y*2.9,x)*4%1)<.06?.25:0),x,y):q>.66?g[1]:T(C.himmel,.3+rau(x/20,y/4,9)*.4-(y<-12?.12:0),x,y))}
   for(i=0;i<9;i++)kasten(-40+hs(i,1,9)*76,4+hs(i,2,9)*6,2,1,C.gold[4]);
   for(y=-128;y<4;y++)for(x=-19;x<20;x++){var w=y<-112?19:y>-10?17:14;if(Math.abs(x)<w&&(y<-4||Math.abs(x)<14))P(x,y-4,T(g,.6-x*.018-((y+130)%30<1?.24:0)+(rau(x/8,y/9,7)-.5)*.2-(y>-114&&y<-108?.2:0),x,y))}
   klumpen(0,-142,13,14,g,{rau:.05,v:.64,k:3});for(i=0;i<5;i++)linie(-10+i*4,-150+Math.abs(i-2)*3,-9+i*4.4,-134,g[3]);for(i=0;i<6;i++)kasten(-14+hs(i,5,5)*26,-134-hs(i,6,5)*10,2,4+hs(i,7,5)*7,C.creme[6]);
   // Wasserspeier mit schlechter Laune
   klumpen(0,-70,16,17,g,{rau:.06,v:.66,k:4});linie(-10,-80,-3,-76,UM,2);linie(10,-80,3,-76,UM,2);kasten(-8,-75,4,3,UM);kasten(5,-75,4,3,UM);klumpen(0,-68,3,4,g,{v:.8,rau:0});klumpen(0,-59,6,4,g,{v:.04,rau:0});kasten(-2,-58,5,5,C.eisen[3]);for(y=-52;y<-10;y++)if(rau(1,y/5,3)>.3)kasten(-3+rau(3,y/6,2)*4,y,3,1,C.moos[4]);
   brett(40,-6,74,-86,4,C.holz,{rund:1,v:.62});linie(74,-86,30,-60,C.seil[4]);linie(30,-60,30,-6,C.seil[4]);kasten(28,-8,5,5,C.gold[4]);
   tafel(-8,6,102,27,2,0,4);text(H.t('brunnen1'),-8,8,1,TINTE);text(H.t('brunnen2'),-8,21,1,TINTE)}],
 pranger:[180,190,140,function(o){var i,x;for(i=0;i<4;i++)brett(-58,-14+i*6,58,-14+i*6,7,C.holz,{v:.66-i*.03,k:i,zack:4});for(i=0;i<8;i++)brett(-52+i*15,10,-52+i*15,20,13,C.holz,{v:.36,k:i+9});
   brett(-40,-112,-40,-4,10,C.holz,{v:.56,k:3});brett(40,-112,40,-4,10,C.holz,{v:.48,k:4});brett(-54,-88,54,-88,18,C.holz,{v:.68,k:5,zack:4});brett(-54,-70,54,-70,17,C.holz,{v:.6,k:6,zack:4});linie(-53,-79,53,-79,UM);
   klumpen(0,-79,11,10,C.dunkel,{rau:.02,v:.1,korn:0});ring(0,-79,11,10,C.holz[7]);[-27,27].forEach(function(x){klumpen(x,-79,6,5.4,C.dunkel,{rau:.02,v:.1,korn:0});ring(x,-79,6,5.4,C.holz[7])});
   // eine Hand ist geblieben, der Kunde nicht
   brett(27,-80,27,-62,4,C.knochen,{v:.8});for(i=0;i<4;i++)linie(24+i*2,-62,22+i*3,-53+(i%3),C.knochen[5],1);
   kasten(-50,-74,8,10,C.eisen[3]);ring(-46,-76,3,3,C.eisen[5]);for(i=0;i<9;i++){x=-46+hs(i,1,3)*92;var y=-94+hs(i,2,3)*84,r=[C.rot,C.rot,C.gelb,C.kohl][i%4];klumpen(x,y,5,4,r,{rau:.5,v:.55,k:i});kasten(x,y+3,2,5+hs(i,3,3)*8,r[3])}
   klumpen(-40,-117,9,6,C.stroh,{rau:.06,v:.5});klumpen(-40,-113,17,4,C.stroh,{rau:.05,v:.6});tafel(0,-128,106,27,2,-.03,7);text(H.t('pranger1'),0,-126,1,TINTE,-.03);text(H.t('pranger2'),0,-113,1,TINTE,-.03)}],
 // Balken und Schalen pendeln (leben), hier nur Säule und Sockel
 waage:[150,190,150,function(){brett(-40,2,40,2,16,C.holz,{v:.5,k:2,zack:3});brett(-28,-8,28,-8,10,C.holz,{v:.66,k:3});brett(0,-128,0,-8,11,C.holz,{v:.6,k:4,rund:1});brett(-22,-10,0,-38,6,C.holz,{v:.5});brett(22,-10,0,-38,6,C.holz,{v:.42});klumpen(0,-132,8,8,C.gold,{rau:0,v:.6,korn:.06});tafel(0,-6,104,16,1,0,3);text(H.t('waage'),0,-3,1,TINTE)}],
 mast:[90,200,170,function(o){klumpen(0,0,14,8,C.stein,{v:.5,k:2});brett(0,-150,0,0,8,C.holz,{v:.52,k:o.v%50,rund:1});brett(-4,-142,24,-142,5,C.holz,{v:.6});linie(2,-128,16,-141,C.eisen[3],2);laterne(18,-116)}],
 karren:[250,120,86,function(o){var i,x,a;// umgekippt, ein Rad in der Luft
   brett(-60,-4,-112,14,6,C.holz,{v:.6,rund:1,k:1});brett(-52,-34,-108,-14,6,C.holz,{v:.6,rund:1,k:2});for(i=0;i<4;i++)brett(-56+i*2,-50+i*13,34+i*2,-58+i*13,13,C.holz,{v:.62-i*.05,k:i+4,zack:5});brett(-50,-54,-44,2,6,C.holz,{v:.4});brett(26,-62,34,-4,6,C.holz,{v:.4});
   ring(12,-32,25,25,C.holz[2],5);ring(11,-33,25,25,C.holz[6],3);for(i=0;i<8;i++)if(i!==3){a=i*.785+.2;linie(12,-32,12+Math.cos(a)*23,-32+Math.sin(a)*23,C.holz[5],3)}klumpen(12,-32,6,6,C.holz,{rau:0,v:.7});
   for(i=0;i<13;i++)kopf(44+hs(i,1,8)*46+(i>8?16:0),-22+hs(i,2,8)*20+i*1.6,8+hs(i,3,8)*3,i);preis(-24,-24)}],
 kaefig:[130,130,96,function(){var i;brett(-40,0,40,0,12,C.holz,{v:.5,k:2});for(i=0;i<8;i++)linie(-34+i*10,-66,-34+i*10,-4,C.eisen[1],2);brett(-40,-68,40,-68,9,C.holz,{v:.66,k:3});for(i=0;i<9;i++){var x=-38+i*9.5,m=i===4?-13:i===5?13:i===3?-5:i===6?5:0;for(var y=-64;y<0;y++)kasten(x+Math.sin((y+64)/64*3.14)*m,y,3,1,y%2?C.eisen[5]:C.eisen[4]),P(x+Math.sin((y+64)/64*3.14)*m,y,C.eisen[7])}
   for(i=0;i<24;i++)linie(-30+hs(i,1,4)*60,-6+hs(i,2,4)*4,-24+hs(i,1,4)*60,-8+hs(i,3,4)*4,C.stroh[2+i%4]);tafel(0,-92,112,27,2,.04,8);text(H.t('kaefig1'),0,-90,1,TINTE,.04);text(H.t('kaefig2'),0,-77,1,TINTE,.04)}],
 klotz:[120,110,84,function(){var x,y;for(y=-34;y<12;y++)for(x=-28;x<29;x++){var u=x/28;if(y>9*Math.sqrt(1-u*u))continue;P(x,y,T(C.holz,.5-u*.26+(rau(u*6,y/16,2)-.5)*.4-(y>-14&&y<-9?.3:0),x,y))}for(y=-9;y<10;y++)for(x=-28;x<29;x++){var e=Math.sqrt(x*x/784+y*y/81);if(e<1)P(x,y-34,e>.9?C.holz[2]:rau(x/9,y/4,5)>.62?C.blut[2+(x&1)]:T(C.schnitt,.66+Math.sin(e*22)*.12-(Math.abs((x+y*2)%13)<1?.3:0),x,y))}
   for(x=0;x<6;x++)kasten(-20+x*7,-27,2,6+hs(x,3,3)*18,C.blut[3]);kasten(-4,-60,22,22,C.eisen[5]);kasten(-4,-60,22,3,C.eisen[6]);kasten(-4,-41,22,3,C.eisen[7]);brett(16,-56,34,-70,6,C.holz,{v:.66});klumpen(-14,-37,6,3,C.fleisch,{v:.6});
   for(x=0;x<4;x++)brett(-20+x*3,-38,-23+x*3,-33+x%2,3,C.knochen,{v:.8});tafel(0,-14,72,15,1,.03,6);text(H.t('klotz'),0,-12,1,TINTE,.03)}],
 kisten:[120,120,96,function(o){var k=o.v%89;kiste(-14,8,52,34,k,k%4);kiste(22,14,38,28,k+1,(k+1)%4);kiste(-8,-28,40,28,k+2,(k+2)%4)}],
 fass:[110,100,74,function(o){tonne(-15,8,20,50,o.v%50);tonne(19,14,17,40,o.v%50+3);klumpen(-15,-44,13,4,C.himmel,{rau:0,v:.3,korn:.2});if(o.v%2)for(var i=0;i<5;i++)fisch(-22+i*4,-47-i%2*3,16,i);else for(i=0;i<8;i++)apfel(-24+i%5*5,-45-(i>4?4:0),i,C.rot,4)}],
 kruege:[110,100,78,function(o){krug(-16,4,52,1,C.ton);krug(14,2,42,2,C.sand);krug(0,14,34,3,C.ton);linie(-20,-30,-12,-16,UM);linie(-12,-16,-17,-8,UM);text(H.t('krug'),2,-2,1,TINTE)}],
 kaeserad:[110,100,74,function(){rad(0,10,34,20,C.kaese);rad(-3,-14,28,16,C.orange);for(var i=0;i<7;i++)klumpen(20+hs(i,1,3)*12,-6+hs(i,2,3)*10,3+i%2,2.5,C.kaese,{v:.1,rau:.1});// ein Biss, zu groß für einen Mann
   for(i=0;i<5;i++)klumpen(16+i*4,-34+Math.abs(i-2)*3,5,7,C.kaese,{rau:.05,v:.95,korn:.05});tafel(-4,-4,64,14,1,0,2);text(H.t('probe'),-4,-2,1,TINTE)}],
 saecke:[120,90,66,function(o){[[-20,2,22,22],[18,6,22,19],[-2,-18,20,16]].forEach(function(p,i){klumpen(p[0],p[1]-p[3]*.7,p[2],p[3],C.seil,{rau:.1,v:.6,k:i+o.v%9,unten:p[1]+6});for(var y=0;y<6;y++)linie(p[0]-5,p[1]-p[3]*1.6-y*.5,p[0]+5,p[1]-p[3]*1.6-y*.5,C.seil[y%2?2:4]);kasten(p[0]-8,p[1]-p[3]*.7,14,9,C.seil[i+1]);});for(var i=0;i<26;i++)kasten(30+hs(i,1,5)*20,6+hs(i,2,5)*7,2,1,C.stroh[3+i%3])}]};
function kiste(x,y,w,h,k,f){var i,q=w/2;for(i=0;i<3;i++)brett(x-q,y-h+(i+.5)*h/3,x+q,y-h+(i+.5)*h/3,h/3-1,C.holz,{v:.6-i*.05,k:k+i});kasten(x-q,y-h,4,h,C.holz[6]);kasten(x+q-4,y-h,4,h,C.holz[3]);for(i=0;i<2;i++){P(x-q+1,y-h+5+i*h*.6,C.eisen[1]);P(x+q-2,y-h+5+i*h*.6,C.eisen[1])}
 var n=w/11|0;for(i=0;i<n*2;i++){var X=x-q+6+(i%n)*(w-10)/n+(i<n?3:0),Y=y-h-(i<n?5:1);if(f===0)apfel(X,Y,i,C.rot);else if(f===1)kopf(X,Y,7,i);else if(f===2)apfel(X,Y,i,C.orange);else klumpen(X,Y,5,5,C.lila,{rau:.1,v:.6,k:i})}}
function tonne(x,y,w,h,k){for(var j=0;j<h;j++){var q=j/h,W=w*(.84+.16*Math.sin(q*3.14));for(var i=-W;i<=W;i++){var u=i/W,e=Math.sqrt(1-u*u)*w*.3,z=Math.abs(q-.2)<.05||Math.abs(q-.8)<.05;P(x+i,y-h+j+e,T(z?C.eisen:C.holz,.52-u*.28+(z?.05:(Math.floor((Math.asin(u)+2)*5)%2?.06:-.06)+(rau(u*7,j/9,k)-.5)*.2),i,j))}}for(j=-w*.3;j<=w*.3;j++)for(i=-w*.84;i<=w*.84;i++)if(i*i/w/w/.7+j*j/w/w/.09<=1)P(x+i,y-h+j,T(C.dunkel,.6,i,j))}
function dinge(b,H){return lage(b,H)}
function male(g,d){var o=d,k;if(d.art==='halle')return stelle(g,bild(560,290,280,250,function(){halle(d)},{um:2,schnee:7}));if(d.art==='haus')return stelle(g,bild(d.w+50,250,d.w/2+25|0,226,function(){haus(d)},{um:2,schnee:7}));
 if(d.art==='stand')return stelle(g,bild(d.w+50,240,d.w/2+25|0,218,function(){stand(d)},{um:2,schnee:6}));var e=DING[d.art];stelle(g,bild(e[0],e[1],e[0]>>1,e[2],function(){e[3](d)},{um:2,schnee:4}))}

// ── Boden ──
var GB=1040,GH=624,OY=192,hoch;
// Grobes aus einer Tabelle, Stützpunkt je 8 Feldpunkte
function netz(f){var B=GB/4+2|0,N=GH/4+2|0,t=new Float32Array(B*N),i,j;for(j=0;j<N;j++)for(i=0;i<B;i++)t[j*B+i]=f(i*8,j*8+OY);return function(i,j){var o=(j>>2)*B+(i>>2),u=(i&3)/4,v=(j&3)/4;return(t[o]*(1-u)+t[o+1]*u)*(1-v)+(t[o+B]*(1-u)+t[o+B+1]*u)*v}}
function dr(x,y,sx,sy,k){return rau((x*.86+y*.62)/sx,(y*.86-x*.34)/sy,k)}
function R2(sx,sy,k){k+=b.seed%9973;return netz(function(x,y){return dr(x,y,sx,sy,k)})}
function boden(g){var L=LA,z=H.zufall(3),i,j,n,x,y,q,o=0,schnee=b.schnee,sued=[2,3,14,15].indexOf(b.biom)>=0,ST=sued?C.sand:C.pflaster;Z=puffer(0,OY,2080,1248);
 var n1=R2(250,140,1),n2=R2(74,46,2),n3=R2(26,18,3),n4=R2(170,90,4),n6=R2(22,14,6),nw=netz(H.nass),li=netz(function(x,y){var u=(x-1040)/760,v=(y-800)/350;return Math.sqrt(u*u+v*v)}),
  pl=netz(function(x,y){var d=Math.hypot((x-1040)/350,(y-806)/128)-1;if(L.brunnen)d=Math.min(d,Math.hypot((x-L.brunnen.x)/128,(y-L.brunnen.y)/62)-1);if(y<810){var m=L.hx+(1040-L.hx)*Math.max(0,(y-300)/500);d=Math.min(d,Math.abs(x-m)/(46+Math.max(0,y-240)*.06)-1)}return d}),
  pu=netz(function(x,y){var m=9;L.pf.forEach(function(p){m=Math.min(m,Math.hypot((x-p[0])/p[2],(y-p[1])/p[3])*(.72+dr(x,y,34,20,41)*.62))});return m});
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++){x=i*2;y=j*2+OY;var h=hs(i,j,30),nn=nw(i,j),fr=(n6(i,j)-.5)*.5+(h-.5)*.16,a2=n2(i,j),a3=n3(i,j),a1=n1(i,j),k=li(i,j),c,v=.55+(a1-.5)*.2+(a2-.5)*.13-Math.max(0,Math.min(.2,(k-.72)*.24))+(h-.5)*.05,nass=pu(i,j)+fr*.4;
  if(nn>fr*18)c=T(C.himmel,.3+rau(x/46,y/5,71)*.35,x,y);
  else if(nass<1){q=rau(x/34,y/6,33);c=nass>.92?C.fuge[1]:T(C.himmel,.3+q*.34+(rau(x/80,y/26,35)-.5)*.5-(nass>.76?.12:0),x,y)}
  else{// Bogenpflaster: Spalten von 156 Punkten, jede Lage ein Bogen, nach hinten enger
   var Y=y<440?440-(440-y)*(1+(440-y)/420):y,X=x+(a2-.5)*20+(a3-.5)*7,sp=Math.floor(X/212),u=(X/212-sp)*2-1,yy=(Y+(a1-.5)*22+25*u*u)/12.5,la=Math.floor(yy),fy=(yy-la)*12.5,s=(u*110+hs(la,sp,1)*19)/18.5,st=Math.floor(s),fx=(s-st)*18.5,id=hs(st+sp*41,la,9),e=pl(i,j)+(id-.5)*.34,lo;
   if(e<0){// Platten, in der Mitte ausgetreten
    var pz=Math.floor((Y+(a2-.5)*10)/31),py=Y+(a2-.5)*10-pz*31,px=X+hs(pz,3,3)*70,pw=62,pi=Math.floor(px/pw);px-=pi*pw;id=hs(pi,pz,12);
    if(px<2.4||py<2.4)c=id>.6&&a2>.55&&k>.5?C.moos[1+(h>.6)]:T(C.fuge,.8+(h-.5)*.4,x,y);else c=T(C.platte,v+.03+(id-.5)*.17+(px<5||py<5?.09:px>pw-3||py>28?-.1:0)+(a3-.5)*.14+(id<.16&&Math.abs(px-24-py*.7+(a3-.5)*30)<1.6?-.32:0),x,y)}
   else{lo=n4(i,j)*.8+a2*.2+(id-.5)*.12;
    if(lo>.8||id<.01){c=T(sued?C.sand:C.erde,v+.14+(fy<4?-.1:0)+(h-.5)*.22,x,y)}
    else if(fx<2.2||fy<2.2||fx<4.2&&fy<4||fx>17&&fy<3.6){c=k>1.1&&a2>.6||a2>.8?C.moos[1+(h*2|0)]:T(ST,.2+(h-.5)*.2,x,y)}
    else{var d2=lo>.71?-.09:0;c=T(id>.985?C.ton:id<.12?C.platte:ST,v+.07+d2+(id>.985?-.14:0)+(id*7%1-.5)*.2+(fx<5.5||fy<4.6?.1:fx>16||fy>10?-.1:0)+(a3-.5)*.1,x,y)}}
   if(nass<1.35)c=hell(c,.72+(nass-1)*.6);
   if(schnee){q=a2*.5+a1*.3+fr*.5+(e<0?-.1:0)-.3;if(q>0&&(q>.05||!(fx<3||fy<3)))c=T(C.schnee,.56+(a1-.5)*.3+(a3-.5)*.22-(k>1?.1:0)-(q<.035?.2:0),x,y)}}
  var a=j*2*2080+x;Z.d[a]=Z.d[a+1]=Z.d[a+2080]=Z.d[a+2081]=c}
 if(H.lauf)H.malWeg(Z.d,2080,Z.y,{});
 for(n=0;n<26000;n++)ton(z()*2080,OY+z()*1248,z()<.5?.84:1.13);
 function gut(x,y){return H.nass(x,y)<-4&&!(H.lauf&&H.lauf.rand(x,y)<4)}
 // Abdrücke der Stände: darunter ist es sauber geblieben, ringsum nicht
 if(!schnee)L.ab.forEach(function(p,m){var w=p[2]/2,h=p[3]/2;for(y=-h-9;y<h+9;y++)for(x=-w-9;x<w+9;x++){var d=Math.min(w-Math.abs(x),h-Math.abs(y))+(rau((x+p[0])/9,(y+p[1])/7,m+20)-.5)*9;if(d>1)ton(p[0]+x,p[1]+y,1.13);else if(d>-6)ton(p[0]+x,p[1]+y,.76+Math.abs(d)*.03)}
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(e){klumpen(p[0]+e[0]*(w-7),p[1]+e[1]*(h-5),5,3.4,C.fuge,{v:.2,rau:.2,k:m})})});
 if(!schnee&&!H.lauf)text(H.t('platte'),1040,846,3,C.platte[2],0,C.platte[6]);
 // nasse Ecke vor dem Fischstand
 if(L.fischer&&!schnee){n=L.fischer;for(y=0;y<74;y++)for(x=-130;x<131;x++){q=x*x/16900+Math.pow((y-22)/50,2)+(rau((x+n.x)/22,y/13,44)-.5)*.8;if(q<.8)ton(n.x+x,n.y+y-6,.78)}for(i=0;i<150;i++){x=n.x+(z()-.5)*230;y=n.y+z()*56;kasten(x,y,2,1,C.fisch[5+(i&1)]);if(i%5===0)P(x,y-1,C.fisch[7])}}
 // Blutrinne vom Metzger zum Gully
 if(L.gully){var M=L.metzger,ax=M.x,ay=M.y+4,bx=L.gully[0],by=L.gully[1],N=26,lx=ax,ly=ay;for(i=1;i<=N;i++){q=i/N;var qx=ax+(bx-ax)*q*q*(3-2*q),qy=ay+(by-ay)*q,W=15;(function(i){strecke(lx,ly,qx,qy+1,W+4,function(x,y,s,t){var a=Math.abs(t);if(!gut(x,y))return;if(a>W/2){P(x,y,C.fuge[1]);return}var l=Math.hypot(qx-lx,qy-ly);P(x,y,a<3.6+(rau(y/11,x/11,8)-.5)*4?T(C.blut,.62+(rau(x/7,y/9,9)-.5)*.6+(t<-1?.12:0),x,y):T(C.stein,.42+(t<0?-.12:.12)+(s<1.5&&i%2?-.25:0)+(hs(i>>1,3,3)-.5)*.14,x,y))})})(i);lx=qx;ly=qy}
  for(y=-13;y<14;y++)for(x=-21;x<22;x++)P(bx+x,by+y,Math.abs(x)>17||Math.abs(y)>9?T(C.stein,.6-x*.006-y*.01,x,y):(x+21)%6<2?C.eisen[4+(y<0)]:C.dunkel[0]);kasten(bx-18,by-1,36,2,C.eisen[5]);for(i=0;i<22;i++)farbe(bx-20+z()*40,by-12+z()*24,C.blut[3],.7)}
 // Obstmatsch: Apfel, Orange, Traube, Kohl. Jemand ist ausgerutscht
 L.matsch.forEach(function(p,m){var r=[C.rot,C.orange,C.lila,C.kohl][p[3]],R0=p[2];if(schnee)return;for(y=-R0*.6;y<R0*.6;y++)for(x=-R0*1.2;x<R0*1.2;x++){q=Math.hypot(x/R0,y/R0/.5)+(rau((x+p[0])/7,(y+p[1])/5,m)-.5)*.9;if(q<.72)farbe(p[0]+x,p[1]+y,r[q<.35?3:2],.5-q*.2)}for(i=0;i<R0;i++){q=z()*6.283;x=p[0]+Math.cos(q)*R0*z()*1.1;y=p[1]+Math.sin(q)*R0*.5*z();klumpen(x,y,1.6+z()*2.6,1.2+z()*1.6,r,{v:.5+z()*.2,rau:.3,k:i});if(i%4===0)P(x,y,C.kaese[6])}
  if(m===0)for(i=0;i<46;i++)for(j=-3;j<4;j++)farbe(p[0]+R0*.6+i*2,p[1]+j+i*.3,r[2],.34*(1-i/46)*(j%2?1:.4))});
 // Stroh: Halme einzeln, in Haufen und an den Rändern
 function halm(x,y,l,w,c){for(var s=0;s<l;s++){ton(x+Math.cos(w)*s+1,y+Math.sin(w)*s*.6+1,.8);P(x+Math.cos(w)*s,y+Math.sin(w)*s*.6,C.stroh[c+(s>l*.6?1:0)])}}
 if(!schnee){L.stroh.forEach(function(p){for(i=0;i<p[2]*2.4;i++){var w=z()*6.283,d=p[2]*Math.sqrt(z())*z()*1.3;halm(p[0]+Math.cos(w)*d,p[1]+Math.sin(w)*d*.45,5+z()*11,z()*3.14,2+(z()*3|0))}});
 for(n=0;n<1500;n++){x=z()*2080;y=OY+z()*1244;if(!gut(x,y)||z()>(li(Math.max(0,x>>1),(y-OY)>>1)>.85?.9:.22))continue;halm(x,y,4+z()*9,z()*3.14,1+(z()*3|0))}}
 // Kleinzeug: Blätter, Schalen, Krümel, Taubendreck
 for(n=0;n<760;n++){x=z()*2080;y=OY+z()*1240;q=li(x>>1,(y-OY)>>1);if(!gut(x,y)||q<.7&&z()<.6)continue;i=n%6;if(i<2){klumpen(x+1,y+1,4,2,C.fuge,{v:.5});klumpen(x,y,4,2.2,C.kohl,{v:.5+z()*.2,rau:.4,k:n});P(x,y,C.kohl[7])}else if(i===2){klumpen(x,y,2.6,1.6,C.orange,{v:.6,rau:.4,k:n})}else if(i===3){kasten(x,y,2,1,C.creme[6]);P(x+2,y+1,C.creme[5])}else if(i===4){ton(x+1,y+2,.7);kasten(x,y,3,2,C.brot[5]);P(x,y,C.brot[7])}else{for(j=0;j<3;j++)kasten(x+z()*9,y+z()*5,2,2,C.ton[3+j])}}
 // Hüpfspiel aus Kreide, das letzte Feld liegt schon offen
 var f=L.hopse;if(f){for(i=0;i<6;i++){x=f[0]+(i-2.5)*31;for(var s=0;s<30;s++)if(hs(s,i,3)>.12){farbe(x-15+s,f[1]-13,C.creme[7],.75);farbe(x-15+s,f[1]+13,C.creme[7],.75);if(s<27){farbe(x-15,f[1]-13+s,C.creme[7],.75);farbe(x+15,f[1]-13+s,C.creme[7],.75)}}if(i<5)text(''+(i+1),x,f[1]-4,1,C.creme[6]);else{for(y=-11;y<12;y++)for(s=-13;s<14;s++)P(x+s,f[1]+y,y<-7||s<-10?T(C.erde,.35,s,y):T(C.dunkel,.1,s,y));for(j=0;j<3;j++)kasten(x-2+j*3,f[1]-14,2,7,C.knochen[5-j%2]);}}}
 if(nacht)mond(Z.d,.12);
 var c1=H.leinwand(2080,1248);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,1248),0,0);g.drawImage(c1,0,OY)}

// ── Ferne: Himmel, Türme und Dächer der Stadt im Dunst ──
function ferne(g){start(b,H);var hh=115,s=b.seed%997,x,y,i;Z=puffer(0,0,1040,hh);var D=nacht?R('0d1528 131f38 1b2b4a 263a5e 34507a'):abend?R('4a2a4e 7c3a50 b5564c dd8048 f2ab5c fbd58e'):R('4f86b4 6b9cc2 8ab4d0 abcbdc cbdfe4 e6efec');
 for(y=0;y<hh;y++)for(x=0;x<1040;x++){var w=rau(x/54,y/9,s)*.7+rau(x/17,y/4,s+1)*.3;Z.d[y*1040+x]=T(D,.12+y/hh*.85+(w>.56?.17:0)+(w>.64&&!nacht?.12:0),x,y);if(nacht&&hs(x,y,7)<.0035)P(x,y,hex('dce6f4'))}
 for(i=0;i<2;i++){var r=nacht?[R('16203a 1c2844 223050'),R('111a2e 162138 1b2942')][i]:abend?[R('a85a50 b86858 c67860'),R('7c4244 8c4e4a 9a5a50')][i]:[R('8aa6b4 98b2bc a6bec4'),R('6c8a98 7a98a4 88a6ae')][i];
  for(x=-10;x<1050;){var W=16+hs(x,i,s)*26|0,h=(i?34:44)+hs(x,i+2,s)*18|0,turm=hs(x,i+4,s)<.2;if(turm){W=12;h+=22}for(var a=0;a<W;a++){var sp=turm?Math.abs(a-W/2)*-2.4+14:hs(x,i+6,s)<.5?-Math.abs(a-W/2)*.7+W*.35:0;for(y=hh-h-sp|0;y<hh;y++)P(x+a,y,r[y<hh-h?(a<W/2?1:0):a<W*.3?2:1])}if(hs(x,i+7,s)<.4){kasten(x+W*.4,hh-h+7,2,3,nacht||abend?hex('f0b860'):r[0])}x+=W}}
 if(nacht){var mx=(L0()?760:260);for(y=0;y<26;y++)for(x=-13;x<14;x++)if(x*x+(y-13)*(y-13)<150)P(mx+x,y+8,rau(x/5+9,y/5,3)>.62?hex('d6dcc8'):hex('f4f6e4'))}
 var c=H.leinwand(1040,hh);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),1040,hh),0,0);g.drawImage(c,0,0,2080,hh*2)}
function L0(){return LA.hx<1040}

// ── Kleinigkeiten ──
function schaedel(x,y,k){klumpen(x,y-8,8,8,C.knochen,{rau:.06,v:.66,k:k});kasten(x-4,y-4,9,5,C.knochen[4]);kasten(x-5,y-9,4,4,UM);kasten(x+2,y-9,4,4,UM);P(x,y-4,UM);P(x,y-3,UM);for(var i=-3;i<5;i+=2)P(x+i,y,UM)}
function hand(x,y,s){brett(x-s*18,y+2,x-s*5,y,4,C.knochen,{v:.7,rund:1});kasten(x-4,y-3,8,6,C.knochen[5]);for(var i=0;i<4;i++){linie(x+s*4,y-3+i*2,x+s*11,y-4+i*3,C.knochen[6]);P(x+s*8,y-4+i*3,C.knochen[2])}}
function korb(x,y,w,h){for(var j=0;j<h;j++){var W=w*(1-.22*j/h);for(var i=-W;i<=W;i++){var e=Math.sqrt(1-i*i/W/W)*w*.25;P(x+i,y-h+j+e,T(C.seil,.56-i/W*.24+(((i+99)/4|0)+(j/3|0)&1?.12:-.12),i,j))}}for(j=-w*.26;j<=w*.26;j++)for(i=-w;i<=w;i++)if(i*i/w/w+j*j/w/w/.0676<1)P(x+i,y-h+j,i*i/w/w+j*j/w/w/.0676>.8?C.seil[5]:C.dunkel[1])}
function blatt(x,y,w,h){kasten(x-w/2,y,w,h,C.knochen[5]);kasten(x-w/2,y+h-1,w,1,C.knochen[2]);kasten(x+w/2-4,y,4,4,C.knochen[3])}
var K={
 schild:[240,150,function(){brett(-74,-60,-74,8,8,C.holz,{v:.5});brett(74,-60,74,8,8,C.holz,{v:.44});tafel(0,-104,204,64,2,-.02,5);text(H.t('schild1'),0,-97,2,TINTE,-.02);text(H.t('schild2'),0,-68,2,C.rot[1],-.02);for(var i=0;i<4;i++)linie(-90+i*3,-38,-84+i*3,-20,C.creme[5]);kasten(80,-112,5,22,C.holz[5]);kasten(73,-116,19,9,C.eisen[4])},[90,6]],
 // Münze, festgeklebt: Brechstange, Kniemulden und ein geduldiger Kunde
 muenze:[110,50,function(){klumpen(0,0,15,6,C.gelb,{v:.86,rau:.3,korn:.05});klumpen(0,-1,5,3.4,C.gold,{rau:0,v:.7,korn:.05});P(-2,-2,C.gold[5]);hand(16,-1,-1);brett(-42,6,-12,-1,3,C.eisen,{v:.6});linie(-12,-1,-8,1,C.eisen[6],2);klumpen(-20,8,5,2.4,C.fuge,{v:.3});klumpen(-6,9,5,2.4,C.fuge,{v:.3})},[0,0]],
 fisch:[70,30,function(){linie(-16,-2,12,-3,C.knochen[6],2);for(var i=0;i<7;i++)linie(-13+i*4,-8+i*.6,-11+i*4,4-i*.5,C.knochen[5]);klumpen(-20,-2,6,5,C.fisch,{rau:.04,v:.62});kasten(-22,-4,2,2,UM);linie(12,-3,18,-8,C.fisch[4],2);linie(12,-3,18,2,C.fisch[3],2)},[22,4]],
 zettel:[70,26,function(){blatt(0,-8,50,16);text(H.t('preis'),0,-5,1,C.rot[1]);linie(-25,-8,-30,-14,C.seil[4])},[24,4]],
 melone:[80,46,function(){klumpen(-14,-9,14,12,C.gruen,{rau:.03,v:.5,korn:.1});for(var i=-2;i<3;i++)linie(-14+i*5,-19+Math.abs(i)*2,-14+i*6,0,C.gruen[2]);for(var y=-10;y<1;y++)for(var x=-13;x<14;x++){var q=x*x/169+y*y/100;if(q<1)P(19+x,y,q>.82?C.gruen[3]:q>.66?C.creme[6]:(x*7+y*3)%11===0?UM:T(C.rot,.62,x,y))}brett(-14,-44,-14,-18,5,C.eisen,{v:.7});kasten(-19,-46,11,3,C.gold[3])},[30,5]],
 eier:[90,50,function(){korb(-16,0,17,16);for(var i=0;i<5;i++)klumpen(-26+i*5,-17-i%2*2,3.6,4.4,C.creme,{rau:0,v:.72,korn:.05});for(i=0;i<4;i++){klumpen(14+i*7,1+i%2*3,6,2.6,C.creme,{rau:.3,v:.86});klumpen(14+i*7,i%2*3,2.4,1.6,C.gelb,{rau:0,v:.66})}blatt(20,-26,46,14);text(H.t('eier'),20,-23,1,TINTE)},[34,6]],
 liste:[70,60,function(){blatt(0,-46,50,52);['liste1','liste2','liste3','liste4'].forEach(function(s,i){text(H.t(s),0,-43+i*12,1,TINTE);if(i<3)linie(-20,-38+i*12,18,-39+i*12,C.rot[3])})},[24,4]],
 schwert:[130,60,function(){brett(-24,-34,-20,2,5,C.eisen,{v:.72});kasten(-33,-37,20,4,C.gold[3]);kasten(-25,-48,4,11,C.leder[3]);klumpen(-23,-49,3,3,C.gold,{rau:0,v:.7});linie(-15,-35,0,-28,C.seil[4]);blatt(22,-34,86,28);text(H.t('schwert1'),22,-31,1,TINTE);linie(6,-26,42,-27,C.rot[3]);text(H.t('schwert2'),22,-18,1,C.rot[1]);for(var i=0;i<5;i++)klumpen(-30+i*5,3,4,2,C.blut,{v:.6,k:i})},[16,4]],
 napf:[120,50,function(){klumpen(-34,-4,12,7,C.holz,{rau:.03,v:.5,oben:-7});kasten(-44,-8,21,2,C.dunkel[1]);kasten(-36,-8,3,1,C.gold[4]);brett(14,-24,14,4,4,C.holz,{});tafel(16,-34,74,27,2,.03,5);text(H.t('napf1'),16,-32,1,TINTE,.03);text(H.t('napf2'),16,-19,1,TINTE,.03)},[40,6]],
 fund:[110,60,function(){kiste(0,4,84,26,3,9);for(var x=-38;x<39;x++)for(var y=-28;y<-21;y++)P(x,y,C.dunkel[1]);hand(-16,-26,1);klumpen(12,-27,8,6,C.leder,{v:.6});schaedel(28,-22,2);kasten(-38,-20,76,24,C.holz[6]);text(H.t('fund1'),0,-19,1,TINTE);text(H.t('fund2'),0,-8,1,TINTE)},[44,6]],
 klage:[110,56,function(){for(var y=-14;y<12;y++)for(var x=-30;x<31;x++)P(x,y,T(C.dunkel,.06+(y<-9?.3:0),x,y));brett(-30,-16,34,-16,5,C.holz,{v:.6});tafel(2,-41,88,27,2,0,3);for(var i=0;i<2;i++)brett(-20+i*44,-16,-20+i*44,-12,5,C.holz,{});text(H.t('klage1'),2,-37,1,TINTE);text(H.t('klage2'),2,-25,1,TINTE);for(i=0;i<3;i++)kasten(-8+i*3,8,2,6,C.knochen[5])},[0,0]],
 gewichte:[90,44,function(){[[-24,12,18],[-2,9,14],[14,7,10],[27,5,7]].forEach(function(p,i){for(var y=0;y<p[2];y++)for(var x=-p[1];x<=p[1];x++)P(p[0]+x,y-p[2]+3,T(C.eisen,.56-x/p[1]*.28-(y>p[2]-3?.14:0),x,y));kasten(p[0]-2,-p[2],5,3,C.eisen[5])});text('I',-24,-10,1,C.eisen[7]);blatt(8,-34,54,14);text(H.t('gewicht'),8,-31,1,TINTE)},[36,5]],
 flaschen:[70,44,function(){for(var i=0;i<4;i++){var r=[C.gruen,C.lila,C.blau,C.rot][i];kasten(-24+i*12,-22,9,18,r[3]);kasten(-24+i*12,-22,2,18,r[6]);kasten(-22+i*12,-28,5,6,r[4]);kasten(-22+i*12,-30,5,3,C.brot[5])}brett(-30,-4,26,-4,14,C.holz,{v:.6});schaedel(38-18,2,3)},[30,5]],
 korb:[70,44,function(){korb(0,2,20,18);for(var i=0;i<9;i++)apfel(-13+i%5*6.5,-18-(i>4?6:0)+(i>4?0:i%2),i,i%3?C.rot:C.gruen);apfel(27,2,3,C.rot)},[24,6]],
 brot:[80,40,function(){klumpen(0,-6,20,8,C.brot,{rau:.05,v:.56});for(var i=0;i<4;i++)linie(-13+i*7,-11,-9+i*7,-7,C.brot[7],2);brett(4,-36,1,-10,3,C.holz,{v:.6});for(i=0;i<4;i++){kasten(1,-36+i*3,3,2,C.rot[4]);kasten(6,-36+i*3,3,2,C.rot[3])}},[22,5]],
 wurst:[90,30,function(){for(var i=0;i<9;i++)klumpen(-34+i*8.4,Math.sin(i*1.1)*4-2,5,3.4,C.fleisch,{rau:.05,v:.6,k:i,korn:.1});linie(38,-2,44,-6,C.seil[4])},[38,5]],
 sandale:[50,26,function(){for(var i=0;i<2;i++){klumpen(-9+i*18,i*4-2,9,3.6,C.leder,{rau:.04,v:.62});linie(-13+i*18,-3+i*4,-6+i*18,-6+i*4,C.leder[2],2)}},[18,4]],
 wuerfel:[60,30,function(){for(var i=0;i<3;i++){var x=-18+i*15,y=i%2*4-4;kasten(x,y-5,10,10,C.knochen[6]);kasten(x,y+4,10,2,C.knochen[2]);kasten(x+8,y-5,2,10,C.knochen[4]);for(var j=0;j<6;j++)P(x+2+j%2*4,y-3+(j>>1)*3,UM)}},[22,4]],
 tuch:[90,40,function(){for(var i=0;i<3;i++){var r=[C.rot,C.blau,C.gelb][i];brett(-32+i*3,-3-i*7,26-i*3,-5-i*7,9,r,{v:.6,rund:1,k:i});klumpen(26-i*3,-5-i*7,3,4.4,r,{v:.3,rau:0});ring(26-i*3,-5-i*7,2,3,r[6])}for(var x=0;x<20;x++)for(var y=0;y<5;y++)P(26+x,-1+y+Math.sin(x*.5)*2,T(C.rot,.6+Math.sin(x*.5)*.2,x,y))},[36,6]],
 kehricht:[110,60,function(){brett(-8,-50,26,-4,4,C.holz,{v:.66,rund:1});for(var i=0;i<11;i++)linie(26,-6,18+i*2.4,6,C.stroh[2+i%4],2);klumpen(-20,0,20,8,C.erde,{rau:.2,v:.6,korn:.5});for(i=0;i<9;i++)kasten(-34+hs(i,1,6)*28,-6+hs(i,2,6)*8,3,2,C.knochen[6]);ring(-14,-7,3,2.4,C.gold[4]);linie(-30,-6,-24,-9,C.stroh[4])},[32,7]],
 trauben:[50,30,function(){traube(-6,-5,1);traube(9,-3,2,C.kohl);linie(-6,-12,-2,-16,C.holz[3],2)},[16,4]],
 zwiebel:[80,30,function(){for(var i=0;i<8;i++)klumpen(-26+i*7.4,-3+Math.sin(i*.9)*4,4.6,4,i%3?C.creme:C.lila,{rau:.08,v:.62,k:i});linie(30,-3,38,-8,C.stroh[4],2)},[32,4]],
 kaese:[60,36,function(){for(var x=0;x<34;x++)for(var y=0;y<18;y++)if(y>9-x*.28)P(x-17,y-16,T(C.kaese,y<12-x*.28?.86:.56,x,y));[[2,-6],[9,-4],[-4,-3]].forEach(function(p){klumpen(p[0],p[1],3,2.4,C.kaese,{v:.16,rau:0})});for(var i=0;i<4;i++)klumpen(-14+i*3,-12+i,2.4,3,C.kaese,{v:.95,rau:0})},[20,5]],
 beutel:[60,34,function(){klumpen(-4,-7,11,8,C.leder,{rau:.12,v:.56});linie(-13,-9,2,-15,C.eisen[6],1);linie(2,-14,12,-20,C.seil[4]);[[12,1],[17,-2],[21,3],[9,4]].forEach(function(p){kasten(p[0],p[1],4,3,C.gold[2]);kasten(p[0],p[1],3,1,C.gold[5])})},[16,4]],
 amphore:[80,40,function(){for(var i=-26;i<27;i++){var q=(i+26)/52,w=q<.7?Math.sin(q/.7*2.6+.2)*13:4.5;for(var j=-w;j<=w;j++)P(i,-8+j,T(C.ton,.56-j/w*.3-(Math.abs(q-.3)<.03?.2:0),i,j))}klumpen(36,2,14,4,C.lila,{v:.3,rau:.3,korn:.1});klumpen(37,1,8,2,C.lila,{v:.5,rau:.2,korn:.1})},[28,5]],
 schemel:[60,40,function(){brett(-14,-20,-18,2,4,C.holz,{v:.5});brett(14,-20,18,2,4,C.holz,{v:.4});brett(0,-20,0,5,4,C.holz,{v:.5});klumpen(0,-22,20,5,C.holz,{rau:.02,v:.66,korn:.1});klumpen(0,-27,6,4,C.creme,{v:.7,rau:.2})},[20,5]],
 // Ladenglocke: Der Klöppel wurde ersetzt
 glocke:[90,50,function(){for(var y=0;y<24;y++){var w=6+Math.pow(y/24,2)*13+(y<4?-3+y*.7:0);for(var x=-w;x<=w;x++)P(x-18,y-22,T(C.gold,.6-x/w*.3-(y>20?.16:0),x,y))}brett(-18,-2,-16,8,4,C.knochen,{v:.8});klumpen(-16,8,3.4,2.6,C.knochen,{v:.7,rau:0});blatt(22,-22,48,27);text(H.t('glocke1'),22,-19,1,TINTE);text(H.t('glocke2'),22,-7,1,TINTE)},[24,5]],
 karte:[90,44,function(){blatt(0,-28,76,28);text(H.t('kupon1'),0,-25,1,TINTE);text(H.t('kupon2'),0,-12,1,C.rot[1]);for(var i=0;i<9;i++)kasten(-38+i*9,1,4,1,TINTE);brett(28,6,42,-4,3,C.eisen,{v:.7})},[34,4]]};
var STETS=['muenze','fisch','zettel','melone','schwert','liste'],WECHSEL=['eier','napf','fund','klage','gewichte','flaschen','korb','brot','wurst','sandale','wuerfel','tuch','kehricht','trauben','zwiebel','kaese','beutel','amphore','schemel','glocke','karte'];
function sprite(n,k){var S=vorrat,q=n+k,e=K[n];return S[q]||(S[q]=bild(e[0],e[1]+14,e[0]>>1,e[1],function(){e[2](k)},{fuss:e[3][0]?e[3]:null,schnee:3}))}
function kram(){var L=LA,z=H.zufall(5),A=[],W=WECHSEL.slice(),i,n;
 function setze(n,x,y,k,flip){A.push({n:n,x:Math.round(x),y:Math.round(y),male:function(g){stelle(g,sprite(n,k|0),flip)}})}
 function platz(n,k,m){for(var t=0;t<70;t++){var x=270+z()*1540,y=425+z()*765;if(!L.trocken(x,y,50)||L.nah(x,y,16)||Math.hypot((x-1040)/250,(y-808)/96)<1||!frei(L,x,y,56)||L.pf.some(function(q){return Math.hypot(q[0]-x,(q[1]-y)*2)<q[2]+44})||A.some(function(q){return Math.hypot(q.x-x,(q.y-y)*1.4)<m})||L.gully&&Math.hypot(L.gully[0]-x,L.gully[1]-y)<70||L.hopse&&Math.abs(L.hopse[0]-x)<150&&Math.abs(L.hopse[1]-y)<56)continue;setze(n,x,y,k);return}}
 if(!L.nah(L.hx,374,20))setze('schild',L.hx,374);STETS.forEach(function(n){platz(n,0,104)});
 for(i=0;i<13;i++){n=W.splice(Math.floor(z()*W.length),1)[0];platz(n,0,98)}
 for(i=0;i<6;i++)platz(['zwiebel','trauben','fisch','korb'][i%4],i%2,92);
 // Gerümpel ganz unten und an den Rändern
 for(i=0;i<16;i++){n=['korb','amphore','zwiebel','trauben','tuch','brot'][i%6];var x=230+z()*1620,y=1248+z()*36;if(L.trocken(x,y,16)&&!L.nah(x,y,20)&&!A.some(function(q){return Math.hypot(q.x-x,q.y-y)<84}))setze(n,x,y,0,z()<.5)}
 return A}

// ── Vordergrund: Man schaut über die Theke eines Stands, der schon Kundschaft hatte ──
function vorn(g){var z=H.zufall(6),V=1290,x,i,n,k;function an(B,x,y,f){stelle(g,B,f,Math.round(x),Math.round(y))}
 var T1=bild(2080,64,0,14,function(){for(var i=0;i<5;i++)for(x=-30-i*50;x<2100;x+=330)brett(x,2+i*10,x+326,2+i*10,10,C.holz,{v:(i?.4:.72)-i*.03,k:i*9+x,zack:2});for(x=0;x<2080;x++){ton(x,8,.6);ton(x,9,.74)}for(i=0;i<40;i++)kasten(hs(i,1,2)*2080,12+(i%4)*10,2,2,C.eisen[1]);for(i=0;i<16;i++)kasten(hs(i,4,2)*2080,-3,2,8+hs(i,5,2)*20,C.blut[3])},{um:2});
 var S=['obst','kopf','topf','kaese','brot','fisch','saecke','kraut'],r=z()*1.2,sx=700+z()*680,B={
  obst:bild(150,80,75,66,function(){kiste(0,0,120,30,3,k=0)},{um:2}),kopf:bild(150,80,75,66,function(){for(i=0;i<11;i++)kopf(-48+i%6*19+(i>5?9:0),-9-(i>5?15:0),12,i)},{um:2}),topf:bild(150,90,75,80,function(){krug(-44,0,64,1);krug(-6,0,48,2,C.blau);krug(26,0,58,3,C.sand);krug(54,0,32,4)},{um:2}),
  kaese:bild(150,80,75,66,function(){rad(-26,-10,36,22,C.kaese);rad(34,-8,26,16,C.orange);rad(-28,-32,24,14,C.kaese)},{um:2}),brot:bild(150,80,75,66,function(){korb(0,-10,52,30);for(i=0;i<5;i++)klumpen(-34+i*17,-44+i%2*5,17,9,C.brot,{rau:.05,k:i,v:.58})},{um:2}),fisch:bild(150,80,75,66,function(){kiste(0,0,130,22,5,9);for(i=0;i<9;i++)fisch(-44+i%5*22+(i>4?10:0),-26-(i>4?9:0),34,i)},{um:2}),
  saecke:bild(150,90,75,80,function(){[C.orange,C.gelb,C.rot].forEach(function(f,i){var X=-44+i*44;klumpen(X,-18,22,24,C.seil,{rau:.06,v:.55,unten:2,k:i});for(var j=0;j<20;j++)for(var u=-j;u<=j;u++)P(X+u*.95,-54+j,T(f,.72-u/20*.25+(hs(u,j,i)-.5)*.2,u,j))})},{um:2}),
  kraut:bild(150,80,75,66,function(){for(i=0;i<3;i++)messer(-40+i*34,-32,46,i);klumpen(48,-8,14,9,C.fleisch,{v:.6})},{um:2})},P1=bild(60,30,30,16,function(){preis(0,-4)},{}),SCH=bild(290,100,145,84,function(){brett(-90,-40,-90,8,9,C.holz,{v:.42});brett(90,-40,90,8,9,C.holz,{v:.42});tafel(0,-80,270,58,2,.01,12);text(H.t('vorn1'),0,-74,2,TINTE,.01);text(H.t('vorn2'),0,-47,2,C.rot[1],.01)},{um:2});
 for(x=20+z()*50,n=z()*8|0;x<2100;x+=138+z()*56,n++){if(Math.abs(x-sx)<200)continue;an(B[S[n%8]],x,V+98,z()<.5&&S[n%8]!=='kaese')}
 an(SCH,sx,V+98);g.drawImage(T1.c,0,V+86);for(x=60;x<2080;x+=150+z()*60)an(P1,x,V+112)}

// ── Bewegtes: Waage pendelt, Planenrand flattert, Kohl rollt, Brunnen tropft. Klein halten (0,3 ms je Bild) ──
// Das Gerüst addiert Laternen über alle Bilder eines Streifens (zu hell), darum abends und nachts selbst belichten: ein Lichtwert je Teil
function roh(g,B){g.drawImage(B.c,0,0)}
function belichte(A){if(!nacht&&!abend)return A;var l=licht(b);A.forEach(function(T){if(T.hell)return;var f=l.farbe.slice(),m=T.male;l.quellen.forEach(function(q){var d=1-Math.hypot(q.x-T.x-T.b/2,q.y-T.y-T.h/2)/q.r;if(d>0)for(var i=0;i<3;i++)f[i]+=q.farbe[i]*q.kraft*(d>.55?.42+(d-.55)*1.29:d*.76)});T.hell=true;
 T.male=function(g,k){var c=H.leinwand(T.b,T.h),x=c.getContext('2d'),I,i;m(x,k);I=x.getImageData(0,0,T.b,T.h);for(i=0;i<I.data.length;i++)if(i%4<3)I.data[i]*=Math.min(1,f[i%4]);x.putImageData(I,0,0);g.drawImage(c,0,0)}});return A}
function leben(){var L=LA,A=[];function mit(o,f){if(o)A.push(f(o))}
 mit(L.waage,function(o){return{x:o.x-92,y:o.y-146,b:184,h:120,n:12,fps:6,pause:0,male:function(g,k){roh(g,bild(184,120,92,146,function(){var a=.1*Math.sin(k*.5236)+.07,i,c=Math.cos(a),s=Math.sin(a);brett(-66*c,-122-66*s,66*c,-122+66*s,8,C.holz,{v:.7,k:3});kasten(-3,-126,7,8,C.gold[3]);
  [-1,1].forEach(function(q){var x=q*64*c,y=-120+q*64*s;for(i=-1;i<2;i+=2)linie(x,y,x+i*21,y+44,C.eisen[4]);klumpen(x,y+44,25,7,C.gold,{rau:0,v:.6,korn:.06,oben:y+43});kasten(x-24,y+42,49,2,C.gold[4]);
   if(q<0){kasten(x-14,y+26,14,16,C.eisen[4]);kasten(x-14,y+26,4,16,C.eisen[6]);kasten(x+3,y+32,10,10,C.eisen[3])}else{klumpen(x-6,y+34,10,8,C.brot,{rau:.06,v:.6});// der Daumen wiegt mit
    brett(x+12,y+22,x+12,y+42,5,C.knochen,{v:.8});brett(x+12,y+22,x+22,y+10,5,C.knochen,{v:.7});klumpen(x+12,y+22,3,3,C.knochen,{v:.8,rau:0})}})},{um:1}))}}});
 mit(L.fahne,function(o){return{x:o.x-o.w/2-20|0,y:o.y-141,b:o.w+40,h:28,n:6,fps:5,male:function(g,k){roh(g,bild(o.w+40,28,o.w/2+20|0,0,function(){fransen(o.w,C[PLANE[o.f]],o.v%997,0,k)},{um:1}))}}});
 mit(L.karren,function(o){return{x:o.x+(o.x>1500?-216:96),y:o.y+4,b:120,h:28,n:16,fps:7,pause:4,male:function(g,k){var q=.5-.5*Math.cos(k/16*6.283),x=14+q*90;roh(g,bild(120,28,0,0,function(){klumpen(x,13,9,8.4,C.kohl,{rau:.06,v:.56,korn:.08});for(var i=0;i<5;i++){var a=q*9+i*1.257;linie(x,13,x+Math.cos(a)*8,13+Math.sin(a)*7.4,C.kohl[i?6:2])}},{um:1,fuss:[8,2,x|0,22],ohneSchnee:1}))}}});
 mit(L.brunnen,function(o){return{x:o.x-14,y:o.y-54,b:28,h:62,n:10,fps:9,pause:.7,male:function(g,k){g.fillStyle='#b9cbc6';if(k<6)g.fillRect(13,Math.round(k*k*1.7),2,4);else{var w=(k-5)*3;g.fillRect(14-w,52,3,1);g.fillRect(11+w,52,3,1);g.fillRect(14-(w>>1),49,w,1);g.fillRect(14-(w>>1),55,w,1)}}}});
 mit(nacht&&L.lampen[0],function(o){return{x:o[0]-10,y:o[1]-10,b:20,h:20,n:4,fps:6,hell:true,male:function(g,k){g.fillStyle='rgba(255,226,140,'+(.25+k%3*.16)+')';g.fillRect(6,5,9,11);g.fillStyle='#fff6d0';g.fillRect(9,8+k%2,3,6-k%2)}}});
 return belichte(A)}

// ── Licht ──
function licht(b){if(b.zeit==='tag')return{richtung:[.42,.2],farbe:[1,1,.97]};var F=self.AT3KAMPFKARTE,L=lage(b,F.rechner(b));
 if(b.zeit==='abend')return{richtung:[.62,.5],farbe:[.92,.74,.59],quellen:L.lampen.map(function(p){return{x:p[0],y:p[1]+20,r:p[2]*.7,farbe:[.2,.12,.03],kraft:.9}})};
 return{richtung:[-.8,.4],farbe:b.schnee?[.36,.44,.68]:[.42,.48,.74],quellen:L.lampen.map(function(p){return{x:p[0],y:p[1]+56,r:p[2]*1.2,farbe:[1,.62,.2],kraft:.95}})}}
var LA=null,vorrat={};
function start(b1,H1){if(LA&&b===b1)return;b=b1;H=H1;hs=H.hs;rau=H.rau;abend=b.zeit==='abend';nacht=b.zeit==='nacht';vorrat={};LA=lage(b,H);var z=H.zufall(8);LA.hopse=null;for(var i=0;i<80&&!LA.hopse;i++){var x=380+z()*1320|0,y=450+z()*720|0;if(Math.hypot((x-1040)/400,(y-808)/130)>1&&LA.trocken(x,y,100)&&!LA.nah(x,y,90)&&frei(LA,x-70,y,40)&&frei(LA,x+70,y,40)&&frei(LA,x,y,60)&&!LA.pf.concat(LA.ab,LA.gully?[LA.gully]:[]).some(function(q){return Math.hypot(q[0]-x,(q[1]-y)*1.6)<200}))LA.hopse=[x,y]}}
self.AT3KAMPFKARTE.melde({id:'markt',dinge:dinge,ferne:function(g,b1,H1){start(b1,H1);ferne(g)},boden:boden,male:male,kram:kram,vorn:vorn,licht:licht,leben:leben});
})();
