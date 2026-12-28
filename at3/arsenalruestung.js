'use strict';
// WAS DIE DATEI TUT: Zeichenanschluss des großen Arsenals für Schilde und Rüstungen (ARSENAL_FAHRPLAN.md, Schritt NG3): AT3ARSENALRUESTUNG, dazu M.modellSchild und M.modellRuestung.
// =====================================================================================================
// · Die Stücke melden sich in arsenalbild.js an (AT3ARSENALBILD.neu('ns050', …), neu('nr044', …)); hier werden sie gemalt. Null von M.modellSchild/M.modellRuestung heißt immer: Bild des Grundstücks
//   (noch nicht geladen, unbekannt, fehlerhaft, ausgeschaltet). Ein Satz mit einem Fehler in einem Teil fällt ganz auf die Grundrüstung zurück, nie halb.
// · Pinsel z: pix(x,y,farbe), rect(x,y,b,h,farbe), poly([[x,y] …],farbe), line(x0,y0,x1,y1,farbe), kreis(x,y,r,farbe), loch(x,y,b,h) (radiert), farben {grund, metall, kante, besatz, dunkel, mittel, gold, holz,
//   leder, niete, stoff, stein}, dazu z.hinten (Rückenansicht), z.teil ('helm','brust','ls','rs','lua','rua','lfa','rfa','lt','rt','lsh','rsh') und z.nah (Nahaufnahme). Eine Einheit = ein Bildpunkt der Figur.
// · Schild ns…: {satz, vorn(z,q), hinten(z,q), umriss(x,y) → wahr/falsch, lebt}. Mitte 0/0, höchstens ±40. umriss schneidet beide Seiten aus und gibt den dunklen Rand von selbst; hinten wird so gemalt, wie man
//   es sieht (umriss dort gespiegelt). Ungemaltes im Umriss wird Holz, nie eine Lücke. Aus umriss kommt auch die Kante, an der im Kampf die Klinge endet. z.farben.stoff ist beim Gegner dessen Farbe.
// · Rüstung nr… (acht Teile): {satz, helm(z,kopf,hinten), brust(z,x,y), glied(z,teil,laenge,breite), schulter(z,x,y), nah, delle, lebt}. Der Kopf liegt bei x −7…7, y −7…8, Augen y 2…4, Blick nach rechts; Helm in
//   x −11…12, y −30…14 halten (darüber hinaus schiebt sich der Schild davor). Brust: x −9…9, y −10…9 um x/y, auf die Rumpfform beschnitten. Glied: x 0…laenge (vom Körper weg), y −breite/2…breite/2, bis 8 darüber
//   hinaus. Schulter: x −6…5, y −4…5 um x/y. Wer nichts malt, lässt frei, was darunter liegt.
//   nah.unter {brust, schulter, arm, bein}: Farbe unter dem Teil oder 'haut' (blanke Haut statt Rüstungsgrund). nah.farben {grund, kante, besatz, dunkel, niete, stoff, metall, leder, stein, holz}: überschreibt die
//   Farben der Güte, überall. nah.helm/brust/glied/schulter: eigene, feinere Zeichnung für Nahaufnahmen im selben Raster (Brüche erlaubt), sonst wird dieselbe Zeichnung feiner gerastert.
//   delle [dx,dy]: verschiebt die Schädelwunde, wenn die Helmglocke woanders sitzt.
//   rund(z,kopf,hinten): KR3b, nur am runden Kopf (?kr=1): malt nach helm über dieselbe Fläche und rundet eckige Stellen ab (z.ecke, z.heb, z.loch). kamm: true = von hinten läuft ein Busch über die Mitte, der Schädelbruch
//   sitzt daneben. Haar, Haut, Bart und Masken richtet arena.js selbst: über und hinter dem Helm ist nichts davon zu sehen, darunter kommen sie hervor. Der Helm bringt seinen Umriss selbst mit.
// · lebt(ctx, t, pose): malt über das fertige Bild; pose {teil, hinten, angle} (angle = Drehung des Teils, Hängendes um −angle zurückdrehen).
// Kein Spielzufall, nichts im Spielstand. Notausschalter ?ng=0, ?ng2=0 (das ganze Bilderladen) und ?ng3=0: überall Grundschild und Grundrüstung.
(function(G){
var M=G.MG,B=G.AT3ARSENALBILD,D=G.document;if(!M||!B||G.AT3ARSENALRUESTUNG)return;
var AUS=B.aus||/[?&]ng3?=0(?![0-9])/.test(String(G.location&&G.location.search||'')),LOOK=M.itemLook,ST={},CACHE=new Map(),MAX=900;
var TEIL={leftshoulder:'ls',rightshoulder:'rs',leftarm:'lfa',rightarm:'rfa',leftleg:'lsh',rightleg:'rsh',helm:'helm',chestplate:'brust'},
 NAME={metall:'metal',kante:'edge',besatz:'trim',dunkel:'dark',niete:'stud',stoff:'cloth',leder:'leather',stein:'gem',holz:'wood'};
function warnen(nr,e){if(G.console)G.console.warn('NG3 '+nr,e&&e.message||e)}
function leinwand(w,h){w=Math.max(1,w);h=Math.max(1,h);if(typeof G.OffscreenCanvas==='function')return new G.OffscreenCanvas(w,h);var c=D.createElement('canvas');c.width=w;c.height=h;return c}
function zeit(){return M.s&&M.s.battle&&M.s.battle.time||0}

// ══════ Farben ══════
function blick(E,it){var q=it.q||0,mat=it.material||'',k=q+mat,l=E.look[k];if(l)return l;l=Object.assign({},LOOK(it));var f=E.d.nah&&E.d.nah.farben;if(f){for(var n in NAME)if(f[n])l[NAME[n]]=f[n];if(f.grund)l[it.kind==='armor'&&mat==='medium'?'leather':'metal']=f.grund}return E.look[k]=l}
function farben(E,it,team){var l=blick(E,it),leder=it.kind==='armor'&&it.material==='leather',mitte=it.kind==='armor'&&it.material==='medium',f=E.d.nah&&E.d.nah.farben||{};
 return{grund:mitte?l.leather:l.metal,metall:f.metall||(leder?'#9aa3a8':l.metal),kante:l.edge,besatz:l.trim,dunkel:l.dark||'#34434a',mittel:'#617078',gold:(it.q||0)>=4?l.trim:'#a28b62',holz:l.wood||((it.q||0)===0?'#7b6347':'#8a6c48'),
  leder:leder?l.metal:l.leather||'#7b5a38',niete:l.stud||l.edge,stoff:team?'#854b3e':l.cloth,stein:l.gem||'#c66e4c'}}

// ══════ Pinsel ══════  kx, ky = Rasterpunkte je Einheit; bei 1 dieselben Regeln wie weapon-art.js
function pinsel(g,kx,ky,ox,oy,F,b){var eins=kx===1&&ky===1;
 function feld(x0,y0,x1,y1,c){if(!(x1>x0&&y1>y0))return;g.fillStyle=c;g.fillRect(x0,y0,x1-x0,y1-y0);if(x0<b[0])b[0]=x0;if(y0<b[1])b[1]=y0;if(x1>b[2])b[2]=x1;if(y1>b[3])b[3]=y1}
 function X(x){return Math.round(x*kx)+ox}function Y(y){return Math.round(y*ky)+oy}
 function kasten(x,y,w,h){return eins?[Math.ceil(x)+ox,Math.ceil(y)+oy,Math.ceil(x+w)+ox,Math.ceil(y+h)+oy]:[X(x),Y(y),X(x+w),Y(y+h)]}
 function flaeche(x0,y0,x1,y1,innen,c){for(var y=Math.floor(y0*ky)+oy;y<=Math.ceil(y1*ky)+oy;y++){var v=(y+.5-oy)/ky,an=null,e=Math.ceil(x1*kx)+ox+1;for(var x=Math.floor(x0*kx)+ox;x<=e;x++){var i=x<e&&innen((x+.5-ox)/kx,v);if(i&&an===null)an=x;else if(!i&&an!==null){feld(an,y,x,y+1,c);an=null}}}}
 var z={farben:F,
  pix:function(x,y,c){x=Math.round(x);y=Math.round(y);feld(X(x),Y(y),X(x+1),Y(y+1),c)},
  rect:function(x,y,w,h,c){var k=kasten(x,y,w,h);feld(k[0],k[1],k[2],k[3],c)},
  poly:function(P,c){var xs=P.map(function(p){return p[0]}),ys=P.map(function(p){return p[1]});flaeche(Math.min.apply(null,xs),Math.min.apply(null,ys),Math.max.apply(null,xs),Math.max.apply(null,ys),function(u,v){var s=false;
   for(var i=0,j=P.length-1;i<P.length;j=i++){var a=P[i],q=P[j];if((a[1]>v)!==(q[1]>v)&&u<(q[0]-a[0])*(v-a[1])/(q[1]-a[1])+a[0])s=!s}return s},c)},
  kreis:function(x,y,r,c){flaeche(x-r,y-r,x+r+1,y+r+1,function(u,v){return Math.hypot(u-.5-x,v-.5-y)<=r+.3},c)},
  line:function(x0,y0,x1,y1,c){var n=Math.ceil(Math.max(Math.abs(x1-x0)*kx,Math.abs(y1-y0)*ky)),w=Math.max(1,Math.round(kx)),h=Math.max(1,Math.round(ky));for(var i=0;i<=n;i++){var x=x0+(x1-x0)*i/(n||1),y=y0+(y1-y0)*i/(n||1),a=X(x),o=Y(y);feld(a,o,a+w,o+h,c)}},
  loch:function(x,y,w,h){var k=kasten(x,y,w,h);g.clearRect(k[0],k[1],k[2]-k[0],k[3]-k[1])},
  // KR3b, nur für rund: ecke rundet eine Außenecke bei x/y um n Punkte ab (dx, dy zeigen ins Stück hinein), der Umriss läuft in seiner Farbe weiter; ecken macht das im Kasten x0, y0, x1, y1 mit jeder rechtwinkligen
  // Ecke, an der beide Kanten mindestens n + 2 Punkte gerade laufen; reif hebt beide Enden eines Bands (Zeilen y0…y1, Spalten x0…x1, je b breit) um eine Zeile: es läuft um den Kopf statt als Brett davor;
  // nacken malt einen gerundeten, unten ausgestellten Nackenschutz (Zeilen o…u, F: Umriss, Fläche, Licht, Schatten, Rand)
  ecke:function(x,y,dx,dy,n){var p=g.getImageData(x+ox,y+oy,1,1).data,i,j;if(p[3]<128)return;g.fillStyle='rgb('+p[0]+','+p[1]+','+p[2]+')';for(i=0;i<=n;i++)for(j=0;i+j<=n;j++)g[i+j<n?'clearRect':'fillRect'](x+ox+dx*i,y+oy+dy*j,1,1)},
  ecken:function(n,x0,y0,x1,y1){if(x0===undefined){x0=-26;y0=-36;x1=26;y1=23}var W=g.canvas.width,H=g.canvas.height,D=g.getImageData(0,0,W,H).data,da=function(x,y){x+=ox;y+=oy;return x>=0&&y>=0&&x<W&&y<H&&D[(y*W+x)*4+3]>127},x,y;
   for(y=y0;y<=y1;y++)for(x=x0;x<=x1;x++)if(da(x,y))[[1,1],[-1,1],[1,-1],[-1,-1]].forEach(function(r){for(var i=0;i<n+2;i++)if(!da(x+r[0]*i,y)||da(x+r[0]*i,y-r[1])||!da(x,y+r[1]*i)||da(x-r[0],y+r[1]*i))return;z.ecke(x,y,r[0],r[1],n)})},
  reif:function(x0,x1,y0,y1,b){[x0,x1-b+1].forEach(function(a){var h=y1-y0+1,q=g.getImageData(a+ox,y0+oy,b,h),u=g.getImageData(a+ox,y1+1+oy,b,1).data,i,k;g.putImageData(q,a+ox,y0+oy-1);
   for(i=0;i<b;i++){k=((h-1)*b+i)*4;if(u[i*4+3]<128)g.clearRect(a+ox+i,y1+oy,1,1);else{g.fillStyle='rgb('+q.data[k]+','+q.data[k+1]+','+q.data[k+2]+')';g.fillRect(a+ox+i,y1+oy,1,1)}}})},
  nacken:function(o,u,F){for(var y=o;y<=u+1;y++){var k=u-y,w=k>3?8:k>1?9:k===1?10:11;if(y>u){z.rect(-10,y,22,1,F[0]);break}z.rect(-w,y,2*w+2,1,F[0]);z.rect(-w+1,y,2*w,1,k?F[1]:F[4]);if(k){z.rect(-w+1,y,2,1,F[2]);z.rect(w-3,y,4,1,F[3])}else z.rect(-w+1,y,5,1,F[2])}}};
 return z}

// ══════ Bildspeicher ══════
var LEER={leer:true};
function merke(k,b){if(CACHE.size>=MAX)CACHE.delete(CACHE.keys().next().value);CACHE.set(k,b);return b}
function hol(k){var b=CACHE.get(k);if(b){CACHE.delete(k);CACHE.set(k,b)}return b}
// kasten [x0,y0,x1,y1] in Einheiten: Platz des Teils. → {c, ox, oy} (Nullpunkt im Bild), auf das Gemalte beschnitten, oder LEER
function bild(E,it,kasten,kx,ky,malen,nah,team,spiegel,nach){var ox=Math.ceil(-kasten[0]*kx),oy=Math.ceil(-kasten[1]*ky),W=ox+Math.ceil(kasten[2]*kx),H=oy+Math.ceil(kasten[3]*ky),c=leinwand(W,H),g=c.getContext('2d',{willReadFrequently:!!(nah||nach)}),b=[W,H,0,0],F=farben(E,it,team);
 g.imageSmoothingEnabled=false;var z=pinsel(g,kx,ky,ox,oy,F,b);z.nah=!!nah;malen(z);if(nach)nach(g,W,H,ox,oy,F,b);
 var x0=Math.max(0,b[0]),y0=Math.max(0,b[1]),x1=Math.min(W,b[2]),y1=Math.min(H,b[3]);if(!(x1>x0&&y1>y0))return LEER;
 var a=leinwand(x1-x0,y1-y0),h=a.getContext('2d',{willReadFrequently:!!nah});h.imageSmoothingEnabled=false;if(spiegel){h.translate(x1-x0,0);h.scale(-1,1)}h.drawImage(c,-x0,-y0);if(spiegel)h.setTransform(1,0,0,1,0,0);if(nah)licht(h,x1-x0,y1-y0);
 return{c:a,ox:spiegel?x1-ox:ox-x0,oy:oy-y0,w:x1-x0,h:y1-y0}}
// Nahaufnahme: Licht von links oben in festen Stufen, dunkler Rand
function licht(g,W,H){var q=g.getImageData(0,0,W,H),d=q.data,a=new Uint8Array(W*H),i,x,y;for(i=0;i<a.length;i++)a[i]=d[i*4+3]>=128?1:0;
 for(y=0;y<H;y++)for(x=0;x<W;x++){i=y*W+x;if(!a[i])continue;var rand=x<1||y<1||x>=W-1||y>=H-1||!a[i-1]||!a[i+1]||!a[i-W]||!a[i+W],f=rand?-.55:Math.round((.16-.34*(x/W-.5)*2-.2*(y/H-.5)*2)*6)/14,o=i*4,t=f>0?255:0,s=Math.abs(f);d[o]+=(t-d[o])*s;d[o+1]+=(t-d[o+1])*s;d[o+2]+=(t-d[o+2])*s}
 g.putImageData(q,0,0)}
function punkte(b){return b.d||(b.d=b.c.getContext('2d').getImageData(0,0,b.w,b.h).data)}
function leg(ctx,b,x,y){if(!b.leer)ctx.drawImage(b.c,x-b.ox,y-b.oy)}
function lebe(E,ctx,pose){try{ctx.save();E.d.lebt(ctx,zeit(),pose)}catch(e){E.d.lebt=null;warnen(E.nr,e)}finally{ctx.restore()}}

// ══════ Schilde ══════
function Schild(nr,d){this.nr=nr;this.d=d;this.look={};this.mass=null}
Schild.prototype={
 // halbe Breite und Höhe aus dem Umriss, wie M.shieldArt.size
 size:function(){if(this.mass)return this.mass;var hw=0,hh=0,u=this.d.umriss;for(var y=-40;y<=40;y++)for(var x=-40;x<=40;x++)if(u(x,y)){hw=Math.max(hw,Math.abs(x));hh=Math.max(hh,Math.abs(y))}if(hw<2||hh<2)throw Error('umriss leer');return this.mass={hw:hw,hh:hh}},
 bild:function(it,o,k,nah){k=k||1;var E=this,d=E.d,q=Math.max(0,Math.min(6,it.q||0)),h=!!o.rear,team=!!o.team&&!nah,key=[E.nr,q,h?1:0,team?1:0,o.flash?1:0,k,nah?1:0].join(':'),b=hol(key);if(b)return b;var s=E.size(),R=[-s.hw-1,-s.hh-1,s.hw+2,s.hh+2];
  return merke(key,bild(E,it,R,k,k,function(z){z.hinten=h;z.teil='schild';(h?d.hinten:d.vorn).call(d,z,q)},nah,team,false,function(g,W,H,ox,oy,F,b){
   var P=g.getImageData(0,0,W,H),p=P.data,m=new Uint8Array(W*H),r=Math.max(1,Math.round(k*.6)),x,y,i,holz=zahl(F.holz),rand=[41,52,47],blitz=o.flash;
   for(y=0;y<H;y++)for(x=0;x<W;x++){var u=(x+.5-ox)/k-.5,v=(y+.5-oy)/k-.5;m[y*W+x]=d.umriss(h?-u:u,v)?1:0}
   function in_(x,y){return x>=0&&y>=0&&x<W&&y<H&&m[y*W+x]}
   for(y=0;y<H;y++)for(x=0;x<W;x++){i=y*W+x;var a=i*4;if(!m[i]){p[a+3]=0;continue}
    if(!in_(x-r,y)||!in_(x+r,y)||!in_(x,y-r)||!in_(x,y+r)){p[a]=rand[0];p[a+1]=rand[1];p[a+2]=rand[2]}else if(p[a+3]<128){p[a]=holz[0];p[a+1]=holz[1];p[a+2]=holz[2]}
    p[a+3]=255;if(blitz){p[a]+=(255-p[a])*.4;p[a+1]+=(240-p[a+1])*.4;p[a+2]+=(188-p[a+2])*.4}}
   g.putImageData(P,0,0);b[0]=0;b[1]=0;b[2]=W;b[3]=H}))},
 // um den Ursprung des übergebenen ctx, wie M.shieldArt.draw
 draw:function(ctx,it,o){o=o||{};var b=this.bild(it,o);ctx.save();ctx.imageSmoothingEnabled=false;leg(ctx,b,-.5,-.5);if(this.d.lebt)lebe(this,ctx,{teil:'schild',hinten:!!o.rear,angle:o.angle||0});ctx.restore()},
 // Nahaufnahme: put(x, y, '#rrggbb'); k Rasterpunkte je Einheit, face 0 … 1 (Kante … ganz von vorn)
 raster:function(it,put,x0,y0,k,face){var b=this.bild(it,{},k,true),d=punkte(b),w=b.w*face,x,y;for(y=0;y<b.h;y++)for(x=0;x<w;x++){var o=(y*b.w+Math.min(b.w-1,Math.floor(x/face)))*4;if(d[o+3]>=128)put(Math.round(x0+x-b.ox*face),Math.round(y0+y-b.oy),hex(d,o))}}};
function zahl(c){var n=parseInt(String(c).slice(1,7),16)||0;return[n>>16,n>>8&255,n&255]}
function hex(d,o){return '#'+((1<<24)|(d[o]<<16)|(d[o+1]<<8)|d[o+2]).toString(16).slice(1)}

// ══════ Rüstungen ══════
var PLATZ={helm:[-26,-36,27,24],brust:[-16,-20,17,20],schulter:[-15,-15,15,16]};
function Ruestung(nr,d){this.nr=nr;this.d=d;this.look={};this.delle=Array.isArray(d.delle)?d.delle:null}
function art(teil){return teil==='helm'||teil==='brust'?teil:teil==='ls'||teil==='rs'?'schulter':'glied'}
Ruestung.prototype={
 // Farbe unter dem Teil; haut = Hautfarbe an dieser Stelle (ohne Angabe null: nichts darunter malen)
 unter:function(def){var u=this.d.nah&&this.d.nah.unter;if(!u)return null;return u[def==='chestplate'?'brust':/shoulder/.test(def)?'schulter':/arm/.test(def)?'arm':/leg/.test(def)?'bein':'helm']||null},
 haut:function(it){return this.unter(it.def)==='haut'},
 grund:function(it,haut){var u=this.unter(it.def);if(u==='haut')return haut||null;if(u)return u;var l=blick(this,it);return it.material==='medium'?l.leather:l.metal},
 bild:function(it,teil,o){o=o||{};var E=this,d=E.d,a=art(teil),kx=o.kx||1,ky=o.ky||kx,nah=!!o.nah,len=o.len||0,br=o.breite||0,key=[E.nr,it.q||0,teil,o.hinten?1:0,len,br,kx.toFixed(3),ky.toFixed(3),nah?1:0,o.spiegel?1:0].join(':'),b=hol(key);if(b)return b;
  var N=nah&&d.nah&&typeof d.nah[a]==='function'?d.nah:d,R=a==='glied'?[-8,-br/2-9,len+8,br/2+9]:PLATZ[a];
  return merke(key,bild(E,it,R,kx,ky,function(z){z.hinten=!!o.hinten;z.teil=teil;if(a==='helm')N.helm(z,{x:0,y:0},!!o.hinten);else if(a==='glied')N.glied(z,teil,len,br);else N[a](z,0,0)},nah,0,o.spiegel))},
 // KR3b: Helm für den runden Kopf (nur ?kr=1, arena.js krMale): dieselbe Zeichnung, danach die Rundung des Stücks (rund). Bildpunkte statt Bild, weil der Kopf Haar und Umriss danach richtet
 kopfhelm:function(it,hinten){var E=this,d=E.d,k=['kopf',E.nr,it.q||0,it.material||'',hinten?1:0].join(':'),b=hol(k),l;if(b)return b.leer?null:b;
  b=bild(E,it,PLATZ.helm,1,1,function(z){z.hinten=!!hinten;z.teil='helm';d.helm(z,{x:0,y:0},!!hinten);if(typeof d.rund==='function')try{d.rund(z,{x:0,y:0},!!hinten)}catch(e){warnen(E.nr,e)}},false,0);
  if(!b.leer){b.d=b.c.getContext('2d').getImageData(0,0,b.w,b.h).data;b.delle=E.delle||[0,0];b.kamm=!!d.kamm;l=d.lebt;if(l)b.lebt=function(ctx,x,y){if(!E.d.lebt)return;ctx.save();ctx.translate(x,y);lebe(E,ctx,{teil:'helm',hinten:!!hinten,angle:0});ctx.restore()}}merke(k,b);return b.leer?null:b},
 helm:function(ctx,it,head,hinten){var x=Math.round(head.x),y=Math.round(head.y);this.lege(ctx,it,'helm',x,y,hinten)},
 brust:function(ctx,it,x,y,hinten){this.lege(ctx,it,'brust',Math.round(x),Math.round(y),hinten)},
 schulter:function(ctx,it,x,y,hinten){this.lege(ctx,it,TEIL[it.def]||'rs',Math.round(x),Math.round(y),hinten)},
 lege:function(ctx,it,teil,x,y,hinten){var b=this.bild(it,teil,{hinten:hinten}),l=this.d.lebt;if(b.leer&&!l)return;ctx.save();ctx.imageSmoothingEnabled=false;leg(ctx,b,x,y);if(l){ctx.translate(x,y);lebe(this,ctx,{teil:teil,hinten:!!hinten,angle:0})}ctx.restore()},
 // Lage und Drehung wie armorSegment in arena.js
 glied:function(ctx,it,von,bis,w,teil,hinten){var dx=bis.x-von.x,dy=bis.y-von.y,len=Math.round(Math.hypot(dx,dy));if(len<5)return;teil=art(teil||'')==='glied'&&teil?teil:TEIL[it.def]||'rfa';w=Math.max(2,Math.round(w));var b=this.bild(it,teil,{hinten:hinten,len:len,breite:w}),l=this.d.lebt;if(b.leer&&!l)return;
  var an=Math.atan2(dy,dx);ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(Math.round(von.x),Math.round(von.y));ctx.rotate(an);leg(ctx,b,0,w%2?-.5:0);if(l)lebe(this,ctx,{teil:teil,hinten:!!hinten,angle:an,laenge:len});ctx.restore()},
 // ── Nahaufnahmen ──  dasselbe Teil feiner gerastert, Nullpunkt bei x/y der Zeichenfläche
 nahTeil:function(ctx,it,teil,x,y,kx,ky,o){o=o||{};var b=this.bild(it,teil,{nah:true,kx:kx,ky:ky,spiegel:o.spiegel,len:o.len,breite:o.breite});ctx.save();ctx.imageSmoothingEnabled=false;leg(ctx,b,Math.round(x),Math.round(y));ctx.restore()},
 // Kopf der Porträts und Nahaufnahmen (face-shots.js): P {cx, cy, sx, sy, yaw}; 3,7 × 4,2 Punkte des Gesichts je Bildpunkt der Figur, Helmrand auf der Stirn
 helmNah:function(q,it,P){var m=q.getTransform(),kx=m.a*P.sx*3.7,ky=m.d*P.sy*4.2;q.save();q.setTransform(1,0,0,1,0,0);this.nahTeil(q,it,'helm',m.a*(P.cx+P.sx*(-3.7+(P.yaw||0)*2))+m.e,m.d*(P.cy+P.sy*18)+m.f,kx,ky);q.restore()},
 // Farbe eines Punkts auf dem Glied der Tier-Nahaufnahmen (nah-ruestung.js): u quer −1 … 1, s Rasterpunkte längs ab Schulter oder Hüfte; '' = blankes Glied
 textur:function(it,u,s){var bein=/leg/.test(it.def),L=bein?125:92,links=/^left/.test(it.def)?'l':'r',unten=s>=L,teil=links+(bein?unten?'sh':'t':unten?'fa':'ua'),k=L/15,b=this.bild(it,teil,{nah:true,kx:k,ky:k,len:15,breite:7});if(b.leer)return '';
  var x=Math.floor(((s%L)+L)%L)+b.ox,y=Math.floor(u*3.4*k)+b.oy;if(x<0||y<0||x>=b.w||y>=b.h)return '';var d=punkte(b),o=(y*b.w+x)*4;return d[o+3]>=128?hex(d,o):''},
 // Schulterstück der Tier-Nahaufnahmen: Mitte cx, Oberkante y0, halbe Breite w, sd −1 Bildseite links, +1 rechts
 schulterNah:function(put,it,cx,y0,w,sd){var b=this.bild(it,TEIL[it.def]||'rs',{nah:true,kx:w*2.1/12,ky:2.6,spiegel:sd>0});if(b.leer)return;var d=punkte(b);for(var y=0;y<b.h;y++)for(var x=0;x<b.w;x++){var o=(y*b.w+x)*4;if(d[o+3]>=128)put(Math.round(cx+x-b.ox),Math.round(y0+6+y-b.oy),hex(d,o))}}};

// ══════ Anschluss an 1.0 ══════
var ROLLE={s:{K:Schild,F:['vorn','hinten','umriss'],probe:function(E,it){E.size();E.bild(it,{});E.bild(it,{rear:true})}},
 r:{K:Ruestung,F:['helm','brust','glied','schulter'],probe:function(E,it){[false,true].forEach(function(h){['helm','brust','ls','rs'].forEach(function(t){E.bild(it,t,{hinten:h})});['lua','rua','lfa','rfa','lt','rt','lsh','rsh'].forEach(function(t){E.bild(it,t,{hinten:h,len:14,breite:6})})})}}};
function finde(it,rolle){var nr=it&&it.modell;if(AUS||typeof nr!=='string'||nr[1]!==rolle)return null;var E=ST[nr];if(E!==undefined)return E;var d=B.eintrag(nr);if(!d){B.hole(nr);d=B.eintrag(nr);if(!d)return null}
 var R=ROLLE[rolle];try{R.F.forEach(function(n){if(typeof d[n]!=='function')throw Error(n+' fehlt')});E=ST[nr]=new R.K(nr,d);R.probe(E,it)}catch(e){d.kaputt=true;ST[nr]=null;warnen(nr,e);return null}return E}
function schild(it){return finde(it,'s')}
function ruestung(it){return finde(it,'r')}
// Farben eines Modells gelten überall, wo 1.0 nach M.itemLook fragt; ohne Modell kommt das Ergebnis unverändert zurück
function itemLook(i){if(i&&i.modell&&typeof i.modell==='string'){var E=i.modell[1]==='s'?schild(i):i.modell[1]==='r'?ruestung(i):null;if(E)return blick(E,i)}return LOOK(i)}
M.modellSchild=schild;M.modellRuestung=ruestung;if(!AUS)M.itemLook=itemLook;
G.AT3ARSENALRUESTUNG={schild:schild,ruestung:ruestung,get aus(){return AUS},stand:function(){return{bilder:CACHE.size,stuecke:Object.keys(ST).filter(function(n){return ST[n]}),kaputt:Object.keys(ST).filter(function(n){return !ST[n]})}}};
B.frisch();
})(typeof window!=='undefined'?window:self);
