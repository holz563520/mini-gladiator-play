// WAS DIE DATEI TUT: Die Szene vor dem Haus (AT3 Schritt NA9b, NACHTARBEIT_FAHRPLAN.md, window.AT3NACHTSZENE): Um 02:00 stehen sie schon da, in Mänteln und Kapuzen, einer horcht an der Tür, einer hält Wache, einer schaut hoch.
// Wo jemand wach ist, brennt Licht im Fenster. Eine Katze läuft vorbei. Rund 4 Sekunden, dann wird daraus ohne Schnitt der Bildschirm „Im Haus“ (dieselbe Hausfront, dieselben Leute). Beim Hinausgehen noch einmal kurz.
// Anschluss: nur nachthaus.js. Es gibt ein Objekt K her {F() (Trupp), dt(), warte(s, f), schnell(), da() (Bild und Figuren fertig), geh(f, x, y, di, v), plan(), blende(v), gross(v, x), satz(kopf, text), ruhe()} und lässt die beiden Filme laufen:
//  · anfang(K, o, N)  Generator: Abblende, Haus groß, nach rund 4 Sekunden gehen sie an ihre Plätze aus nachthaus.js, das Bild rückt in den Bildschirm.
//  · auf(K, o, N, laut, x), zu(K, x)  Generatoren fürs Hinausgehen: Haus groß und ein Satz; dazwischen bewegt nachthaus.js die Leute.
//  · mantel(bild, {cw, ch, ax, ay}, i, ton) → M; male(g, M, spalte, richtung, x, y, zeit, neigen, wind) malt den Mann im Mantel (vier Stände Wind je Haltung, erst gemalt, wenn gebraucht).
//  · fenster(N, g, m, Regeln) → Licht je Fenster (0 dunkel bis 1): genau die Räume, in denen wachIn (NA15/NA16) jemanden wach meldet, dazu mehr mit jeder Gehörstufe (wie NA10). fensterVon(i, n, m) = Fenster von Raum i.
//  · luft(g, F, zeit) = Atem vor den Kapuzen · katze() lädt die Katze; katzeLauf(dt), katzeFigur() = sie läuft einmal durch die Gasse.
// Wiederverwendet: Hausfront (nachthausbild.js NA10), Figuren aus dem Kampfkern, Katze aus katze.js (Schwarzer Panther in Hauskatzengröße), Stil des Mantels aus nachtweg.js. Nichts im Spielstand: neu laden vor der ersten Wahl zeigt die Szene
//   noch einmal, danach nie. Kosten: nur solange der Bildschirm offen ist; je Haltung einmal rund 0,3 ms, die Katze einmal in Häppchen. Fehlt etwas, geht es ohne weiter.
// Texte sprache/nachtweg-en.json (szene.…). Notausschalter ?na9b=0 (keine Szene, keine Mäntel, Fenster wie NA10), ?na9=0, ?na=0.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,D=root.document,AUS=!!(root.location&&/[?&]na(9b?)?=0(?![0-9])/.test(root.location.search||'')),TX={};
// Vorschläge (Regel 11, Empfehlung ohne Rückfrage): Dauer der Szene ohne Auf- und Abblende, Tempo zu den Plätzen, Größe der Katze (Bildpunkte je Einheit), ihr Tempo
var DAUER=3.4,GEH_V=115,KATZE_K=.29,KATZE_V=46;
var STOFF=[[66,60,96],[84,66,52],[58,76,62],[92,58,70],[56,72,98]];
function kl(x,a,b){return x<a?a:x>b?b:x}
function glatt(x){x=kl(x,0,1);return x*x*(3-2*x)}

// ── Reine Rechnung (auch in Node) ──
// Raum i von n → Fenster von m: möglichst jeder sein eigenes, über die ganze Front verteilt
function fensterVon(i,n,m){return m<1?-1:n<=m?Math.floor((i+.5)*m/n):i%m}
function wach(N,i,R){if(!N.h.ganz)return false;return R.wachIn(N,i).length>0}
function fenster(N,g,m,R){var L=[],n=N.h.raeume.length,i,j;for(i=0;i<m;i++)L.push(g>=3?1:0);if(g>=3||N.z.sh)return N.z.sh?L.map(function(){return 0}):L;
 for(i=0;i<n;i++)if(wach(N,i,R)){j=fensterVon(i,n,m);L[j]=Math.max(L[j],.85)}
 if(g>=1){j=fensterVon(Math.max(0,N.z.r),n,m);L[j]=Math.max(L[j],g===1?.35:.9)}if(g===2){j=fensterVon(N.h.ziel,n,m);L[j]=Math.max(L[j],.5)}return L}
// Wer steht wo, wenn das Bild aufgeht? [x, y, Blick (0 rechts, 1 links), Spalte, neigen, Aufgabe]
var PLATZ=[[139,223,1,9,-3,'horcht'],[318,262,0,8,0,'wache'],[240,248,1,10,2,'schaut'],[176,241,1,8,0,'wartet'],[281,238,1,8,0,'wartet']];
function plaetze(n){return n===1?[PLATZ[0]]:PLATZ.slice(0,n)}
function t(k,w,z){var s=TX[k];if(Array.isArray(s))s=s[(z>>>0)%s.length];return String(s==null?'':s).replace(/\{(\w+)\}/g,function(_,n){return w&&w[n]!=null?w[n]:''})}
function vorname(s){return String(s||'Somebody').split(' ')[0]}
// Der trockene Satz: wer wach ist, zählt zuerst
function satz(o,N,R){var w={name:vorname(o.haus.name),n:N.t.length},s=N.sd>>>3,i,L=[];for(i=0;i<N.h.raeume.length;i++)if(N.h.ganz)L=L.concat(R.wachIn(N,i));
 return t(L.some(function(e){return e.nr===o.haus.nr})?'szene.wach.ziel':L.length>1?'szene.wach.n':L.length?'szene.wach':N.t.length===1?'szene.still1':'szene.still',w,s)}
function satzAb(o,N,laut){var z=N.z,w={name:vorname(o.haus.name)};return t(z.aus==='gestellt'?'szene.ab.gestellt':z.sh?'szene.ab.still':laut||z.g>=3?'szene.ab.laut':z.g>=1?'szene.ab.halb':z.tot?'szene.ab.tot':'szene.ab.leise',w,N.sd>>>5)}

var API={AUS:AUS,DAUER:DAUER,fenster:fenster,fensterVon:fensterVon,plaetze:plaetze,satz:satz,satzAb:satzAb,texte:function(j){TX=j||{}}};
if(NODE){module.exports=API;return}

// ── Mantel für die große Figur ──
// Aus dem Blatt des Mannes (12 Spalten, 2 Richtungen) wird je Haltung und Windstand eine Zelle: Umhang mit Falten, Kapuze, Gesicht im Schatten. Arme und Waffe bleiben darunter, die Beine sind zu sehen
function leinwand(w,h){var c=D.createElement('canvas');c.width=w;c.height=h;return c}
function mantel(bild,b,i,ton){var c=leinwand(b.cw*12,b.ch*8),q=leinwand(b.cw*12,b.ch*2),g=q.getContext('2d',{willReadFrequently:true}),f=STOFF[i%STOFF.length],m=/^#(..)(..)(..)/.exec(ton||'#ffffff').slice(1).map(function(h){return parseInt(h,16)/255});
 g.drawImage(bild,0,0,b.cw*12,b.ch*2,0,0,b.cw*12,b.ch*2);var d=g.getImageData(0,0,q.width,q.height).data;q.width=0;
 return{c:c,g:c.getContext('2d'),d:d,b:b,i:i,da:{},F:[.34,.6,.86,1.16,1.62].map(function(v){return f.map(function(x,k){return Math.min(255,Math.round(x*v*m[k]))})}),rand:[12,10,20]}}
function zelle(M,sp,di,w){var b=M.b,cw=b.cw,ch=b.ch,im=M.g.createImageData(cw,ch),o=im.data,d=M.d,W=cw*12,X=sp*cw,Y=di*ch,x,y,k,ax=Math.round(b.ax),v=di?-1:1,oben=-1,ph=w*Math.PI/2,geht=sp<8;
 function A(x,y){return x>=0&&y>=0&&x<cw&&y<ch?d[((Y+y)*W+X+x)*4+3]:0}
 such:for(y=0;y<ch;y++)for(x=Math.max(0,ax-8);x<=ax+8;x++)if(A(x,y)>60){oben=y;break such}if(oben<0)return;
 function mitte(y0,y1,r){var s=0,n=0;for(var y=y0;y<=y1;y++)for(var x=ax-r;x<=ax+r;x++)if(A(x,y)>60){s+=x;n++}return n?s/n:ax}
 var hx=mitte(oben,oben+9,9),bx=mitte(oben+17,oben+26,7),fuss=Math.min(ch-1,Math.round(b.ay)),ho=fuss-oben,o0=Math.max(0,oben-1),hals=oben+15,saum=Math.round(oben+ho*.86),li=[],re=[];
 for(y=o0;y<=saum;y++){var u=(y-o0)/(hals-o0),q=kl((y-hals)/(saum-hals),0,1),cx,hv,hh;
  if(y<=hals){var r=u<.62?Math.sqrt(1-Math.pow(1-u/.62,2)):1-.1*(u-.62)/.38;hv=7.4*r;hh=8.4*r+(u<.3?1.2:0);cx=hx-(u<.18?v*1.5:0)}
  else{var br=glatt((y-hals)/6);hv=6.7+2.6*br+1.6*q;hh=7.6+2.4*br+1.6*q;cx=hx+(bx-hx)*br;hh+=Math.pow(q,1.5)*(2.6+(geht?1.6:0)+2.6*Math.sin(ph+q*2.2));hv+=Math.pow(q,2)*(geht?.6:0)+q*.7*Math.sin(ph+2.4)}
  li[y]=Math.max(0,Math.round(v>0?cx-hh:cx-hv));re[y]=Math.min(cw-1,Math.round(v>0?cx+hv:cx+hh))}
 // Beine unter dem Saum, alles darüber verschwindet im Umhang
 for(y=saum-4;y<ch;y++)for(x=0;x<cw;x++){if(!A(x,y)||y<=saum&&(x<li[y]||x>re[y])||y>saum&&Math.abs(x-ax)>15)continue;k=((Y+y)*W+X+x)*4;var z=(y*cw+x)*4;o[z]=d[k];o[z+1]=d[k+1];o[z+2]=d[k+2];o[z+3]=d[k+3]}
 for(y=o0;y<=saum;y++){var a=li[y],e=re[y],n=e-a||1,h=y<=hals,qy=kl((y-hals)/(saum-hals),0,1);for(x=a;x<=e;x++){
   if(y>saum-3&&y>saum-1.4*(1+Math.sin(x*1.15+ph)))continue;      // Saum ausgefranst
   var vx=v>0?(x-a)/n:(e-x)/n,s=.42+.5*vx,c,p=(y*cw+x)*4;      // vx: 0 Rücken, 1 vorn
   if(h){s=.5+.35*vx-.25*Math.abs(vx-.35);var gy=(y-oben)/12;
    if(gy>.26&&gy<1.02&&vx>.45&&vx<.96){k=((Y+y)*W+X+x)*4;var lum=d[k+3]>60?(d[k]*3+d[k+1]*6+d[k+2])/10:0,tief=vx<.55||gy<.38?.34:.62;c=lum>24?[d[k]*tief,d[k+1]*tief,d[k+2]*tief]:M.rand;o[p]=c[0];o[p+1]=c[1];o[p+2]=c[2];o[p+3]=255;continue}
    if(vx>=.4&&vx<=.45||gy<=.26&&gy>.18&&vx>.45)s=.95}
   else{s+=.24*(.35+qy)*Math.sin(vx*11+qy*1.6+Math.sin(ph)*.8);if(y-hals<3)s-=.24;if(Math.abs(vx-.72)<.6/n*2&&qy>.08)s=.08}
   if(x===a||x===e)s=y>o0+2&&(v>0?x===e:x===e)?.86:-1;if(y===o0)s=.98;
   c=s<0?M.rand:M.F[s<.2?0:s<.42?1:s<.68?2:s<.9?3:4];o[p]=c[0];o[p+1]=c[1];o[p+2]=c[2];o[p+3]=255}}
 var sx=Math.round(hx+v*4.5);[[0,0],[1,0],[0,1]].forEach(function(q){var p=((hals+1+q[1])*cw+sx+q[0]*v)*4;o[p]=196;o[p+1]=158;o[p+2]=84;o[p+3]=255});      // Spange
 M.g.putImageData(im,sp*cw,(di*4+w)*ch)}
function male(g,M,sp,di,x,y,zeit,neigen,wind){sp=sp>=0&&sp<12?sp:8;var b=M.b,w=Math.floor(zeit*(wind||4)+M.i*1.7)&3,s=sp*8+di*4+w,k=b.k||1,X=Math.round(x-b.ax*k),Y=Math.round(y-b.ay*k),i;if(!M.da[s]){M.da[s]=1;zelle(M,sp,di,w)}
 var sx=sp*b.cw,sy=(di*4+w)*b.ch;if(!neigen){g.drawImage(M.c,sx,sy,b.cw,b.ch,X,Y,b.cw*k,b.ch*k);return}
 for(i=0;i<b.ch;i+=6){var h=Math.min(6,b.ch-i);g.drawImage(M.c,sx,sy+i,b.cw,h,X+Math.round(neigen*(1-i/b.ch)*2)/2*k,Y+i*k,b.cw*k,h*k)}}
function frei(M){if(M&&M.c){M.c.width=0;M.d=null;M.c=null}}

// ── Atem: kleine Wölkchen vor der Kapuze ──
function luft(g,F,zeit){F.forEach(function(f){if(f.weg||f.aus||f.auf)return;var u=(zeit*.42+f.i*.37)%1;if(u>.55)return;u/=.55;var v=f.di?-1:1,x=f.x+v*(9+u*9),y=f.y-(f.col===9?33:43)-u*5,r=1.4+u*3.2;g.fillStyle='rgba(206,218,244,'+(.34*(1-u)).toFixed(3)+')';
  [[0,0,r],[v*r*.9,-1,r*.7],[-v*r*.7,.6,r*.6]].forEach(function(q){g.fillRect(Math.round((x+q[0]-q[2])*2)/2,Math.round((y+q[1]-q[2]*.6)*2)/2,Math.round(q[2]*4)/2,Math.max(.5,Math.round(q[2]*2.2)/2))})})}

// ── Katze: echte Tierfigur, einmal als Laufband gemalt (nach links), in Häppchen ──
var KA=null,BASIS='',VS='';
function hol(f){return new Promise(function(ja,nein){var s=D.createElement('script');s.src=BASIS+f+'?v='+VS;s.onload=ja;s.onerror=nein;D.head.appendChild(s)})}
function katze(){if(KA)return KA.p;KA={p:null,n:0,x:560,an:false,band:null};KA.p=(root.KATZE?Promise.resolve():hol('../katze.js')).then(function(){return root.KATZE.COATS.blackpanther?0:hol('../katze-koepfe.js')}).then(function(){
  var K=root.KATZE,t=K.create('blackpanther',7),a=K.actor(t,'stand');KA.a=a;KA.sz=K.szOf(t,K.shapeOf(t));K.go(a,'trot');a.pace=.8;for(var i=0;i<60;i++)K.step(a,1/30,i/30);a.gs=1;a.gb=1;KA.w=44;KA.h=30;KA.band=leinwand(KA.w*2*12,KA.h*2);KA.ka=leinwand(KA.w*8,KA.h*8)}).catch(function(e){console.warn('NA9b Katze:',e)});return KA.p}
function katzeBacken(){if(!KA||!KA.band||KA.n>=12)return;var K=root.KATZE,q=KA.ka.getContext('2d'),g=KA.band.getContext('2d'),n=KA.n++;q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,KA.ka.width,KA.ka.height);KA.a.cyc=n/12;KA.a.dist=0;
 try{K.draw(q,KA.a,KA.w*4,(KA.h-3)*8,KATZE_K*8/KA.sz*1.0,-1,{time:n*.06,noShadow:true})}catch(e){KA.band=null;console.warn('NA9b Katze:',e);return}
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(KA.ka,0,0,KA.ka.width,KA.ka.height,n*KA.w*2,0,KA.w*2,KA.h*2);
 if(n===11){var im=g.getImageData(0,0,KA.band.width,KA.band.height),d=im.data;for(var i=0;i<d.length;i+=4){if(d[i+3]<110){d[i+3]=0;continue}d[i+3]=255;d[i]=Math.min(255,d[i]*.62+6);d[i+1]=Math.min(255,d[i+1]*.66+8);d[i+2]=Math.min(255,d[i+2]*.8+20)}g.putImageData(im,0,0);KA.fertig=true;KA.ka.width=0}}
function katzeLauf(dt){if(!KA)return;if(!KA.fertig){katzeBacken();return}if(KA.an){KA.x-=KATZE_V*dt;if(KA.x<-40)KA.an=false}}
function katzeLos(x){if(KA){KA.x=x;KA.an=true}}
function katzeFigur(){if(!KA||!KA.fertig||!KA.an)return null;return{x:KA.x,fy:289,w:44,h:26,katze:1,male:function(g){var f=((-KA.x/2.6)%12+12)%12|0,x=Math.round(KA.x*2)/2;g.fillStyle='rgba(6,4,12,.4)';g.fillRect(x-13,287,26,3);g.drawImage(KA.band,f*KA.w*2,0,KA.w*2,KA.h*2,x-KA.w/2,289-(KA.h-3),KA.w,KA.h)}}}

// ── Filme ──
function*anfang(K,o,N){var F=K.F(),P=plaetze(F.length),t0=0,R=root.AT3NACHTREGELN;K.blende(1);K.gross(1,318);
 while(!K.schnell()&&!K.da()&&t0<12){t0+=K.dt();yield}
 F.forEach(function(f,i){var p=P[i];f.x=p[0];f.y=p[1];f.di=p[2];f.col=p[3];f.neigen=p[4];f.weg=0;f.p=[];f.warte=0});katzeLos(430);K.satz(t('szene.kopf',{ort:o.haus.ort||''}),satz(o,N,R));
 // Fahrt: vom Mann, der Wache hält, an den Fenstern entlang zur Tür
 var lang=0;yield*K.warte(DAUER,function(q){var s=q*DAUER;K.blende(1-glatt(s/.55));K.gross(1,318-150*glatt((s-.35)/2.5));
  if(F[1])F[1].col=s>1.1&&s<1.9||s>2.8?10:8;if(F[2]){F[2].di=s>2.2?0:1;F[2].col=s>1.5?10:8}if(F[0])F[0].neigen=-3-(Math.sin(s*2.3)>.3?1:0);lang=s});
 // Ohne Schnitt weiter: an die Plätze, das Bild rückt in den Bildschirm
 var L=K.plan();F.forEach(function(f,i){f.col=null;f.neigen=0;f.warte=i*.1;if(L[i])K.geh(f,L[i][0],L[i][1],L[i][2],GEH_V)});K.satz('','');
 yield*K.warte(.75,function(q){K.gross(1-glatt(q),168)});yield*K.ruhe()}
function*auf(K,o,N,laut,x){K.satz(t('szene.kopf.ab',{ort:o.haus.ort||''}),satzAb(o,N,laut));yield*K.warte(.45,function(q){K.gross(glatt(q),x)})}
function*zu(K,x){K.satz('','');yield*K.warte(.5,function(q){K.gross(1-glatt(q),x)})}

API.mantel=mantel;API.male=male;API.frei=frei;API.luft=luft;API.katze=function(b,v){BASIS=b;VS=v;return katze()};API.katzeLauf=katzeLauf;API.katzeFigur=katzeFigur;API.katzeWeg=function(){if(KA)KA.an=false};API.anfang=anfang;API.auf=auf;API.zu=zu;
root.AT3NACHTSZENE=API;
})(typeof self!=='undefined'?self:globalThis);
