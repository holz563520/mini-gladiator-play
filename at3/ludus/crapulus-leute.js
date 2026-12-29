// WAS DIE DATEI TUT: Crapulus belästigt, schikaniert und bedroht Schaulustige (BETTLER_FAHRPLAN.md, Schritt CG3): self.L4CRAPULUSLEUTE. Acht Szenen, reine Darstellung: kein Befehl an den Weltkern, nichts im Spielstand, niemand verliert wirklich etwas.
// · Belästigen: haar (schnuppert am Haar), schale (hält sie von jeder Seite hin), schritt (läuft im gleichen Schritt hinterher) · Schikanieren: umhang (tritt drauf), topf (setzt ihm den Nachttopf auf), picknick (isst es auf), schlange (stellt sich ganz nach vorn)
//   · Drohen: keule. Belästigen kommt oft, das andere höchstens alle PAUSE Sekunden, dieselbe Szene frühestens nach RUHE Sekunden.
// · Nur Schaulustige (L4SCHAU.nimm), nie Käufer, nie Witwen. Jeder Ausgeliehene kommt zurück (gib): am Ende der Szene, bei jedem Abbruch (ende läuft immer), wenn ihm ein Käufer, ein Karren oder ein Rind zu nahe kommt
//   und sofort, wenn eine andere Szene (Taschendieb) genau ihn braucht (v.hergeben).
// · Bilder: Crapulus aus crapulus.webp und crapulus-leute.webp (Folgen stuelpen, kahl, holen, wegessen, tritt), die Leute mit ihren eigenen Bildern (L4SCHAU.BILD). Umhang, Decke, Essen, Geldbeutel und Münze malt tuch() und bild() einmal vor, 2 Bildpunkte je Weltpunkt.
// Notausschalter ?cg3=0 (Datei wird nicht geladen) und ?cg=0. Texte sprache/crapulus-leute-en.json. Werkzeug tools/cg3-szenen.cjs, Test tests/at3-cg3.cjs.
(function(root){
'use strict';
var L4=root.L4,D=root.document,CR=null,N=null;if(!L4||!D||/[?&]cg3=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),VQ=(SKRIPT.match(/\?[^#]*/)||[''])[0];
var RUHE=130,PAUSE=95,WEIT=300,RENNT=88,W=null,C=null,KF=null,TX=null,B=null,DA=[],AB='',LSCHIK=-999,GELADEN=0,WURF=null,TUCH=null,NR={},STILL=root.matchMedia?root.matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
var M={fehler:'',geliehen:0,zurueck:0,szenen:{},fertig:{},abbruch:{},rufe:0};
function rnd(a,b){return a+(b-a)*W.zufall()}

// ══════ Ausleihen und zurückgeben ══════ o = {v Schaulustiger, f seine Figur, x, y, z Zustand der Dinge an ihm}
function nimm(v){var f=N.nimm(v.nr),o;if(!f)return null;o={v:v,nr:v.nr,f:f,x:f.x,y:f.fy,spur:0,z:{},da:true};f.bw=48;f.bh=74;f.unten=12;W.opfer[v.nr]=1;v.ding={unten:function(g,X,Y){hinten(g,X,Y,o)},oben:function(g,X,Y){vorn(g,X,Y,o)}};
 v.hergeben=function(){AB='gebraucht';gib(o)};DA.push(o);M.geliehen++;return o}
function gib(o){if(!o.da)return;o.da=false;var i=DA.indexOf(o);if(i>=0)DA.splice(i,1);delete W.opfer[o.nr];o.v.ding=null;o.v.hergeben=null;N.gib(o.nr);M.zurueck++}
function setz(o,x,y,dir,col){if(!o.da)return;o.x=x;o.y=y;var f=o.f;f.x=Math.round(x);f.y=f.fy=Math.round(y);o.v.x=f.x;o.v.y=f.y;if(dir!=null)f.dir=dir;if(col!=null)f.col=col}
function bildVon(o,c){if(o.da)o.f.col=c}
function zuIhm(o){if(o.da)o.f.dir=C.x<o.x?1:0}

// ══════ Wen und wo? ══════
function besetzt(x,y,ohne){return N._leute.some(function(q){if(q===ohne||q.x<0||W.opfer[q.nr])return false;var a=(x-q.x)/24,b=(y-q.y)/10;return a*a+b*b<1})}
function platz(x,y,v){return !W.zu(x,y)&&!W.gefahr(x,y)&&!besetzt(x,y,v)}
function frei(v){return v.da&&v.gest&&!v.leih&&v.soll&&!v.ruf&&!v.flucht&&v.x>0&&v.y>1450&&v.y<1995&&!/widow|mourn/i.test(v.e.name||'')&&!W.zu(v.x,v.y)&&!W.gefahr(v.x,v.y)}
function nahe(v){return Math.hypot(v.x-C.x,v.y-C.y)}
function gedraengt(v){return N._leute.some(function(q){return q!==v&&q.x>0&&Math.abs(q.x-v.x)<30&&Math.abs(q.y-v.y)<34})}
// Nächste zuerst, wer im Bild steht zählt doppelt nah
function kandidaten(f){return N._leute.filter(function(v){return frei(v)&&nahe(v)<WEIT&&(!f||f(v))}).map(function(v){return[v,nahe(v)*(W.imBild(v.x,v.y)?.5:1)+(gedraengt(v)?220:0)]}).sort(function(a,b){return a[1]-b[1]}).map(function(a){return a[0]})}
// Seite q (1 rechts von ihm, -1 links), auf der Crapulus im Abstand d Platz hat; lieber = bevorzugte Seite
function seite(v,d,lieber){var L=[lieber||(C.x>v.x?1:-1)];L.push(-L[0]);for(var i=0;i<2;i++)if(stelle(v,L[i],d))return L[i];return 0}
// Steht er dort ruhig, und kommt er dorthin, ohne durch ihn hindurchzulaufen?
function stelle(v,q,d){var x=v.x+q*d;return platz(x,v.y+2,v)&&N.geo.sicht(W.gitter(),v.x,v.y,x,v.y+2)&&((C.x-v.x)*q>=d-8||bogen(v,q,d)!==0)&&W.ruhig(x,v.y+2)}
function bogen(v,q,d){var s=C.y<v.y?-1:1;for(var i=0;i<2;i++,s=-s)if(!W.zu(v.x+q*d,v.y+s*19)&&N.geo.sicht(W.gitter(),v.x-q*30,v.y+s*19,v.x+q*d,v.y+s*19)&&!besetzt(v.x,v.y+s*19,v))return s;return 0}
function einer(d,f){return kandidaten(function(v){return seite(v,d)&&(!f||f(v))})[0]||null}
// Freie Strecke der Länge l nach rechts (1) oder links (-1), sonst 0
function strecke(v,l){var a=v.dir?-1:1;for(var i=0;i<2;i++,a=-a)if(N.geo.sicht(W.gitter(),v.x,v.y,v.x+a*l,v.y)&&!W.gefahr(v.x+a*l,v.y)&&!W.gefahr(v.x+a*l*.5,v.y))return a;return 0}

// ══════ Bausteine ══════
function* pause(s){while(s>0)s-=yield}
// Mehrere Abläufe zugleich; Ergebnis ist das des ersten (seins), die anderen dürfen kürzer sein
function* zugleich(L){var A=L.filter(Boolean),erg,offen=A.length,i,r;try{for(i=0;i<A.length;i++){r=A[i].next();if(r.done){if(!i)erg=r.value;A[i]=null;offen--}}while(offen){var dt=yield;for(i=0;i<A.length;i++)if(A[i]){r=A[i].next(dt);if(r.done){if(!i)erg=r.value;A[i]=null;offen--}}}}finally{A.forEach(function(a){if(a)a['return']()})}return erg}
function* rede(k,ab,ms){yield* pause(ab||0);for(var t=0;t<2.6;t+=yield)if(N.blasen()-(CR.redet()?1:0)<(t<1.4?1:2)){W.sag(k,ms||3000,true);return}}
function* ruf(o,k,ab,ms){yield* pause(ab||0);var A=TX.spruch[k],n=NR[k]=NR[k]==null?Math.floor(W.zufall()*A.length):(NR[k]+1)%A.length;for(var t=0;t<2.6&&o.da;t+=yield)if((t>1.2||!N.blasen())&&N.ruf(o.nr,A[n],ms||2800)){M.rufe++;return}}
// Herumstehen mit wechselnden Bildern, t Sekunden, tk Sekunden je Bild
function* steht(o,t,L,tk){for(var u=0,i=0;u<t;u+=yield)bildVon(o,L[Math.floor(u/(tk||.7))%L.length]);bildVon(o,8)}
// Ahnungslos, bis f wahr ist
function* ahnungslos(o,f){var u=0;while(!f()){if(u>17)AB='kommt nicht hin';bildVon(o,[8,8,10,8,B.auf,8][Math.floor(u/.9)%6]);u+=yield}bildVon(o,8)}
// Er geht zu ihm, auf Seite q, Abstand d. Der andere steht so lange ahnungslos da
function* hin(o,q,d){var da=false;var r=yield* zugleich([(function*(){try{// Steht er auf der falschen Seite, geht er im Bogen um ihn herum, nie durch ihn hindurch
   if((C.x-o.x)*q<d-8){var dy=C.y-o.y,s=bogen(o,q,d);if(!s)return false;if(Math.abs(dy)<16||dy*s<0)if(!(yield* W.geh(Math.abs(C.x-o.x)<30?o.x-q*30:C.x,o.y+s*19)))return false;if(!(yield* W.geh(o.x+q*d,o.y+s*19)))return false}return yield* W.geh(o.x+q*d,o.y+2)}finally{da=true}})(),ahnungslos(o,function(){return da})]);C.li=q>0?1:0;return r!==false}
// Laufen. Weicht niemandem in den Weg: steht jemand davor, wartet er kurz und lässt es dann
function* lauf(o,x,y,v){var P=N.geo.weg(W.gitter(),o.x,o.y,x,y,null,7),i=0,steh=0;if(!P)return false;while(i<P.length&&o.da){var dt=yield,p=P[i],dx=p[0]-o.x,dy=p[1]-o.y,l=Math.hypot(dx,dy);if(l<1.2){i++;continue}var s=Math.min(l,v*dt),nx=o.x+dx/l*s,ny=o.y+dy/l*s,zu=N._leute.some(function(q){if(q===o.v||q.x<0)return false;var a=(nx-q.x)/15,b=(ny-q.y)/6.5,c=(o.x-q.x)/15,d=(o.y-q.y)/6.5;return a*a+b*b<1&&a*a+b*b<c*c+d*d});
  if(!zu){var a=(nx-C.x)/20,b=(ny-C.y)/7,c=(o.x-C.x)/20,d=(o.y-C.y)/7;zu=a*a+b*b<1&&a*a+b*b<c*c+d*d}if(zu){bildVon(o,8);if((steh+=dt)>.8)return false;continue}
  o.spur+=s;setz(o,nx,ny,Math.abs(dx)>1.5?dx<0?1:0:null,Math.floor(o.spur/4.2)&7)}bildVon(o,8);return true}
// Weg von ihm: der freieste Punkt in der Gegenrichtung
function fluchtpunkt(o,r){var w0=Math.atan2((o.y-C.y)*1.5,o.x-C.x||.1),best=null,g=1e9;for(var i=0;i<12;i++)for(var k=1;k>.5;k-=.25){var a=w0+(i&1?-1:1)*Math.ceil(i/2)*.32,x=o.x+Math.cos(a)*r*k,y=o.y+Math.sin(a)*r*.7*k,q=i+(1-k)*9;if(q<g&&y>1440&&y<2000&&platz(x,y,o.v)&&N.geo.sicht(W.gitter(),o.x,o.y,x,y)){g=q;best=[x,y]}}return best}
function* rennt(o,r){var p=fluchtpunkt(o,r||120);o.z.schreck=0;o.z.rennt=1;if(p)yield* lauf(o,p[0],p[1],RENNT);gib(o)}
// Etwas fliegt im Bogen von a nach b
function* wirf(was,a,b,t){var u=0;WURF.was=was;while(u<1){WURF.x=WURF.f.x=a[0]+(b[0]-a[0])*u;WURF.h=a[1]+(b[1]-a[1])*u-Math.sin(u*Math.PI)*24;WURF.f.y=WURF.f.fy=C.y+3;WURF.u=u;u+=(yield)/t}weg(WURF)}
function weg(d){if(d){d.was='';d.f.x=d.f.y=d.f.fy=-9000}}
function schalePunkt(){var k=KF.nummer(C.f,C.ft,C.r),p=KF.punkt(C.f,k,'schale',C.li)||[C.li?60:-60,-140];return[C.x+p[0]/2,C.y+p[1]/2]}
function handPunkt(o){var h=o.v.hand&&o.v.hand[B.greift-11]||[14,-30];return[o.x+(o.f.dir?-h[0]:h[0]),o.y+h[1]]}

// ══════ Dinge ══════ je Punkt eine Farbe, der dunkle Umriss entsteht von selbst
var BI={};
function hs(a,b){var x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)}
function bild(n,w,h,ax,ay,f){if(BI[n])return BI[n];var c=L4._leinwand(w,h),g=c.getContext('2d'),P=[],x,y;for(y=0;y<h;y++)for(x=0;x<w;x++)P.push(f(x-ax,y-ay));for(y=0;y<h;y++)for(x=0;x<w;x++){var q=P[y*w+x];if(!q)for(var j=-2;j<3&&!q;j++)for(var i=-2;i<3;i++)if(Math.abs(i)+Math.abs(j)<3&&x+i>=0&&x+i<w&&y+j>=0&&y+j<h&&P[(y+j)*w+x+i]){q='#1d130c';break}if(q){g.fillStyle=q;g.fillRect(x,y,1,1)}}c.ax=ax;c.ay=ay;return BI[n]=c}
function drin(P,x,y){for(var i=0,j=P.length-1,r=false;i<P.length;j=i++)if(P[i][1]>y!==P[j][1]>y&&x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0])r=!r;return r}
var BLAU=['#1b2c47','#284468','#36598a','#4a75a8','#6d97c4'],GOLD=['#8a5a1c','#c08a30','#e8bd55'];
// Stoff mit Falten längs der Richtung w, Goldsaum am unteren Rand (Bildpunkte ab Fuß)
function tuch(n,P,w,falte){var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;P.forEach(function(p){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});var c=Math.cos(w),s=Math.sin(w);
 return bild(n,x1-x0+8,y1-y0+8,4-x0,4-y0,function(x,y){if(!drin(P,x+.5,y+.5))return null;if(!drin(P,x+.5,y+5.5)&&y>-34||!drin(P,x-3.5,y+3.5)&&y>-30)return GOLD[hs(x>>1,y>>1)>.7?2:(x+y&3)?1:0];var q=(-x*s+y*c)/falte+Math.sin((x*c+y*s)*.07)*.6,u=q-Math.floor(q),t=u<.18?0:u<.42?1:u<.7?2:u<.9?3:4;if(hs(x>>1,y>>1)>.9)t=Math.max(0,t-1);if(x>-22&&x<-15&&y>-40&&y<-32)return(x+y)&1?'#7a3a30':'#94503e';return BLAU[t]})}
function umhang(z){return z==='kurz'?tuch('kurz',[[-9,-92],[7,-90],[2,-60],[-10,-46],[-24,-52],[-20,-76]],1.5,7):z==='stramm'?tuch('stramm',[[-7,-92],[9,-89],[4,-66],[-14,-38],[-36,-8],[-50,2],[-62,4],[-60,-5],[-34,-46],[-20,-74]],2.15,8):z==='boden'?tuch('boden',[[-34,-1],[-28,-9],[-14,-13],[-4,-8],[8,-15],[22,-10],[30,-4],[36,1],[24,6],[2,4],[-14,7],[-28,5]],.25,6):tuch('lang',[[-9,-92],[7,-90],[3,-58],[-4,-14],[-12,1],[-34,6],[-60,5],[-66,1],[-44,-7],[-30,-24],[-24,-52],[-20,-76]],1.75,8)}
function male(g,c,x,y,li){g.imageSmoothingEnabled=false;x=Math.round(x*2)/2;y=Math.round(y*2)/2;if(li){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(c,-c.ax/2,y-c.ay/2,c.width/2,c.height/2);g.restore()}else g.drawImage(c,x-c.ax/2,y-c.ay/2,c.width/2,c.height/2)}
function decke(){return bild('decke',142,30,48,12,function(x,y){var s=(y+4)*.5;if(y<-6||y>12||x<-40-s||x>84-s*.4)return null;if(y>10||x<-38-s)return hs(x>>1,y)>.5?'#cdbf98':'#e6dcbc';var a=Math.floor((x+s+200)/10)&1,b=Math.floor((y+6)/5)&1,h=hs(x>>1,y>>1);return a&&b?h>.8?'#8a2c26':'#a3372e':a||b?h>.85?'#b8675a':'#c98474':h>.85?'#d2c69e':'#ece3c6'})}
function wurst(){return bild('wurst',24,12,2,8,function(x,y){if(x<0||x>18||y<-5||y>0||(x===0||x===18)&&(y<-3||y>-2))return null;return x<2||x>16?'#6a2a1e':y<-3?'#c4624a':y<-1?((x%5)?'#a8452f':'#d8806a'):'#7a2c20'})}
function brot(){return bild('brot',34,20,2,16,function(x,y){var a=(x-14)/14,b=(y+6)/7;if(a*a+b*b>1||y>0)return null;return(x+y)%8<2&&y<-6?'#f0d49a':y<-9?'#dba85c':y<-4?hs(x,y)>.8?'#a86c2c':'#c08440':'#8a5424'})}
function kaese(){return bild('kaese',26,18,2,14,function(x,y){if(x<0||x>20||y>0||y<-10+x*.35)return null;return(x-7)*(x-7)+(y+3)*(y+3)<5||(x-14)*(x-14)+(y+2)*(y+2)<3?'#a87a1e':y<-8+x*.35?'#f6dc7c':hs(x>>1,y>>1)>.8?'#d8ac3c':'#e8c250'})}
function krug(){return bild('krug',26,32,3,28,function(x,y){if(x>15&&x<20&&y>-20&&y<-7&&!(x<18&&y>-17&&y<-10))return'#8a5230';var r=y<-20?5:y<-16?4:8-Math.abs(y+8)*.18;if(x<8-r||x>8+r||y>0||y<-24)return null;return y<-22?'#4a2616':(y===-12||y===-9)?'#e0c090':x<8-r*.4?'#cf9060':x>8+r*.5?'#7a4426':hs(x>>1,y>>1)>.85?'#96562e':'#ab6a3e'})}
function beutel(){return bild('beutel',22,26,11,20,function(x,y){if(y<-13&&y>-18&&Math.abs(x)<5)return x&1?'#7a4c26':'#9a6636';if(y===-13||y===-12)return Math.abs(x)<5?'#e6dcbc':null;var a=x/8,b=(y+5)/7.5;if(a*a+b*b>1)return null;return x<-3?'#b87c44':x>3?'#5f3a1c':hs(x>>1,y>>1)>.8?'#6f4522':'#8f5c30'})}
function muenze(n){return bild('muenze'+n,14,14,7,7,function(x,y){var r=[4,3,1.5,3][n];var a=x/r,b=y/4.4;if(a*a+b*b>1)return null;return x<-r*.3?'#fff0b0':y>1?'#b07a26':'#e8bd55'})}
var TOPF=null;function topf(k){if(!TOPF)TOPF=[0,1].map(function(i){var b=KF.kasten('topfallein',i),c=L4._leinwand(b[2],b[3]);KF.male(c.getContext('2d'),'topfallein',i,b[4],b[5]);c.ax=b[4];c.ay=b[5]-60;return c});return TOPF[k&1]}
// Was er trägt: hinter ihm der Umhang oder die Decke unter ihm, vor ihm Essen, Topf und Schreck
function hinten(g,X,Y,o){var z=o.z;if(z.decke)male(g,decke(),X,Y);if(z.umhang)male(g,umhang(z.umhang),X,Y,o.f.dir)}
function vorn(g,X,Y,o){var z=o.z,li=o.f.dir,t=W.uhr(),i,R=function(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)};
 if(z.umhang){var r=li?-1:1;R(X+r*3-2,Y-45,5,4,'#1d130c');R(X+r*3-1,Y-44,3,2,'#e8bd55')}
 if(z.decke){male(g,krug(),X+15,Y-1);if(z.brot)male(g,brot(),X-19,Y+3);if(z.kaese)male(g,kaese(),X+36,Y-1);for(i=0;i<z.wurst;i++)male(g,wurst(),X+[27,30,24][i],Y+[4,1,1][i]);for(i=0;i<(z.kruemel||0);i++)R(X+22+(i*7)%21,Y+(i*5)%5,1,1,i&1?'#7a2c20':'#d8a860')}
 if(z.topf)male(g,topf(STILL.matches?0:Math.floor(t*3)),X+(z.tx||0),Y-45-(z.ty||0),z.tl);
 if(z.schreck&&!STILL.matches){var k=Math.floor(t*8)%3;for(i=0;i<3;i++){var a=-2.2+i*.63,q=z.topf?1.1:1;R(Math.round(X+Math.cos(a)*(15+k)*q)-2,Math.round(Y-54+Math.sin(a)*(14+k)*q)-2,4,5,'#1d130c');R(Math.round(X+Math.cos(a)*(15+k)*q)-1,Math.round(Y-54+Math.sin(a)*(14+k)*q)-1,2,3,'#7cc0ee');R(Math.round(X+Math.cos(a)*(15+k)*q)-1,Math.round(Y-54+Math.sin(a)*(14+k)*q)-1,1,1,'#eafaff')}}
 if(z.rennt&&!STILL.matches){k=Math.floor(t*10)%4;for(i=0;i<2;i++)R(X+(li?1:-1)*(10+k*3+i*6)-2,Y-1-k-i*2,4-(k>>1),3-(k>>1),i?'#b89c6c':'#d9bd84')}}
function wurfMale(g){var w=WURF;if(!w.was)return;male(g,w.was==='beutel'?beutel():muenze(Math.floor(w.u*14)%4),w.x,w.h)}
function tuchMale(g){if(TUCH.was)male(g,umhang('boden'),TUCH.f.x,TUCH.f.y+1,TUCH.li)}

// ══════ Die acht Szenen ══════ Rückgabe true = bis zum Ende gespielt
var S={};
// 1 Schnuppert von hinten am Haar. Der andere erstarrt, geht ein Stück, und die Nase ist wieder da
S.haar={wen:function(){return einer(28)},f:function*(v){var q=seite(v,28,v.dir?1:-1),o=nimm(v);if(!o||!(yield* hin(o,q,28)))return;
 o.f.dir=q>0?1:0;if(!(yield* zugleich([W.tue('schnuppern',2),rede('haar',.5),(function*(){yield* pause(.9);bildVon(o,10);yield* pause(.7);o.z.schreck=1;bildVon(o,B.kopf);yield* pause(1);bildVon(o,8)})()])))return;
 var r=-q,x=o.x+r*52;if(platz(x,o.y,v)&&N.geo.sicht(W.gitter(),o.x,o.y,x,o.y)){o.z.schreck=0;if((yield* zugleich([W.geh(o.x+r*24,o.y+2),lauf(o,x,o.y,40)]))===false)return}C.li=q>0?1:0;
 if(!(yield* zugleich([W.tue('schnuppern',1),rede('haar.2',.2),(function*(){yield* pause(.7);o.z.schreck=1;yield* steht(o,1,[10,8],.25)})()])))return;
 zuIhm(o);if(!(yield* zugleich([W.tue('stehen',1),ruf(o,'haar.opfer',.1),steht(o,2.2,[B.winkt,B.kopf],.3)])))return;yield* zugleich([W.tue('riechen',1),rennt(o)]);return true}};
// 2 Die Schale unter der Nase. Er dreht sich weg, und sie ist schon da
S.schale={wen:function(){return einer(36,function(v){return platz(v.x-36,v.y+2,v)&&platz(v.x+36,v.y+2,v)&&!W.zu(v.x,v.y+20)&&!W.zu(v.x-36,v.y+20)&&!W.zu(v.x+36,v.y+20)})},f:function*(v){var q=seite(v,36,v.dir?-1:1),o=nimm(v);if(!o||!(yield* hin(o,q,36)))return;
 for(var i=0;i<3;i++){zuIhm(o);if(!(yield* zugleich([W.tue('betteln',1),rede(['schale','schale.2','schale.3'][i],.2,2400),(function*(){yield* steht(o,1.1,[8,B.kopf],.6);bildVon(o,B.winkt);yield* pause(.6);bildVon(o,8);if(i<2){yield* pause(.2);o.f.dir^=1}})()])))return;
  if(i<2){q=-q;o.f.dir=q>0?0:1;var da=false;if((yield* zugleich([(function*(){try{return(yield* W.geh(o.x,o.y+18))!==false&&(yield* W.geh(o.x+q*36,o.y+2))}finally{da=true}})(),ahnungslos(o,function(){return da})]))===false)return;C.li=q>0?1:0}}
 o.z.schreck=1;zuIhm(o);if(!(yield* zugleich([W.tue('betteln',1),ruf(o,'schale.opfer'),(function*(){yield* steht(o,.5,[B.zaehlt]);bildVon(o,B.greift);yield* wirf('muenze',handPunkt(o),schalePunkt(),.7);yield* rennt(o)})()])))return;
 return yield* zugleich([W.tue('zaehlen',1),rede('schale.dank',.9)])}};
// 3 Im gleichen Schritt hinterher. Dreht der andere sich um, bewundert er die Gegend
S.schritt={wen:function(){return kandidaten(function(v){var a=strecke(v,150);return a&&stelle(v,-a,40)})[0]||null},f:function*(v){var a=strecke(v,150),o=a&&nimm(v),x0,i;if(!o||!(yield* hin(o,-a,40)))return;o.f.dir=a<0?1:0;x0=o.x;
 for(i=1;i<4;i++){C.li=a<0?1:0;var x=x0+a*48*i;if((yield* zugleich([(function*(){yield* pause(.12);return yield* W.geh(x-a*40,o.y+2)})(),lauf(o,x,o.y,29),i===2?rede('schritt.2',.3):null]))===false)return;
  if(i===3)break;C.li=a<0?0:1;      // Umdrehen: er schaut weg
  yield* pause(.15);o.f.dir=a<0?0:1;if(!(yield* zugleich([W.tue('stehen',1),i===1?rede('schritt',.3):ruf(o,'schritt.opfer',.2),steht(o,2,[B.kopf,10,8],.6)])))return;o.f.dir=a<0?1:0}
 C.li=a<0?1:0;o.z.schreck=1;yield* zugleich([(function*(){yield* pause(.3);return yield* W.geh(o.x+a*10,o.y+2)})(),rede('schritt.3',.5),rennt(o,150)]);C.li=a<0?1:0;yield* W.tue('lachen',1);return true}};
// 4 Tritt auf den Umhang. Der andere geht und geht und kommt nicht voran, bis die Spange aufspringt
S.umhang={schik:1,wen:function(){return kandidaten(function(v){var a=strecke(v,95);return a&&stelle(v,-a,52)})[0]||null},f:function*(v){var a=strecke(v,95),o=a&&nimm(v);if(!o)return;o.f.dir=a<0?1:0;
 bildVon(o,B.greift);yield* pause(.25);o.z.umhang='kurz';bildVon(o,B.winkt);yield* pause(.35);o.z.umhang='lang';if(!(yield* hin(o,-a,52)))return;o.f.dir=a<0?1:0;
 if(!(yield* zugleich([W.tue('tritt',3),rede('umhang',.6),(function*(){yield* pause(.55);o.z.umhang='stramm';var x=o.x,t=0;while(t<2.6){o.spur+=34*.05;setz(o,x+a*(1+Math.sin(t*9)*1.2),o.y,null,Math.floor(t*8)&7);if(t>1)o.z.schreck=1;t+=yield}
   setz(o,x,o.y,null,8);yield* ruf(o,'umhang.opfer');yield* pause(.2);o.z.umhang='';o.z.schreck=0;TUCH.was=1;TUCH.li=a<0?1:0;TUCH.f.x=Math.round(x-a*17);TUCH.f.y=TUCH.f.fy=Math.round(o.y);o.z.rennt=1;yield* lauf(o,x+a*70,o.y,120);o.z.rennt=0;yield* steht(o,.5,[B.winkt])})()])))return;
 zuIhm(o);if(!(yield* zugleich([W.tue('lachen',2),rede('umhang.2',.2),steht(o,3,[8,B.kopf,B.auf],.6)])))return;
 // Er holt ihn sich zurück und rennt
 var x=TUCH.f.x+a*14;yield* zugleich([W.tue('stehen',2),(function*(){yield* lauf(o,x,o.y,52);zuIhm(o);bildVon(o,B.greift);yield* pause(.35);weg(TUCH);o.z.umhang='kurz';yield* rennt(o)})()]);return true}};
// 5 Der Nachttopf wandert auf einen anderen Kopf. Ohne Topf geht er keinen Schritt, der andere taumelt zurück
S.topf={schik:1,wen:function(){return einer(43.5,function(v){return !W.zu(v.x-22,v.y)&&!W.zu(v.x+22,v.y)&&!besetzt(v.x+22,v.y,v)&&!besetzt(v.x-22,v.y,v)})},f:function*(v){var q=seite(v,43.5),o=nimm(v),x,li;if(!o||!(yield* hin(o,q,43.5)))return;zuIhm(o);x=C.x-q*43.5;li=q>0;setz(o,x,o.y);
 if(!(yield* zugleich([W.tue('stuelpen',1),rede('topf'),(function*(){yield* pause(.98);o.z.topf=1;o.z.tl=li;bildVon(o,B.kopf);o.z.ty=-1;yield* pause(.12);o.z.ty=0})()])))return;
 var fertig=false;if(!(yield* zugleich([(function*(){while(!fertig)if(!(yield* W.tue('kahl',1)))return false;return true})(),rede('topf.2',2.2),ruf(o,'topf.opfer',.4),(function*(){try{var t=0,w=-q;while(t<5.6){var u=x+w*(t<.5?0:Math.max(0,Math.sin((t-.5)*1.25))*17);var d=u-o.x;o.z.schreck=1;o.z.tx=Math.sin(t*9)*.8;setz(o,u,o.y,Math.abs(d)>.05?d<0?1:0:null,t<.5||Math.abs(d)<.05?B.kopf:Math.floor(t*7)&7);t+=yield}
   setz(o,x,o.y,q>0?0:1,8);o.z.tx=0;yield* steht(o,.6,[B.auf,B.winkt],.2)}finally{fertig=true}})()])))return;
 zuIhm(o);if(!(yield* zugleich([W.tue('holen',1),rede('topf.3'),(function*(){yield* pause(.36);o.z.topf=0;bildVon(o,B.kopf);yield* pause(.5);yield* rennt(o)})()])))return;return true}};
// 6 Isst das Picknick. Sitzt schon jemand auf der Wiese, dann bei dem, sonst breitet einer in der Nähe gerade seine Decke aus
// Nur Stellen, an denen kein Karren mit Plane davorsteht und das Essen verdeckt
var GRAS=66,PLATZ=[[290,1676],[560,1996],[430,1996]];function wiese(v){var L=PLATZ.filter(function(p){return Math.hypot(p[0]-v.x,p[1]-v.y)<210&&Math.hypot(p[0]-C.x,p[1]-C.y)<420&&platz(p[0],p[1],v)&&platz(p[0]+GRAS,p[1]+2,v)&&platz(p[0]+30,p[1],v)});return L[0]||null}
S.picknick={schik:1,wen:function(){return N._leute.filter(function(v){return v.tut==='picknick'&&v.col===9&&v.ding&&PLATZ.some(function(p){return Math.abs(p[0]-v.x)<14&&Math.abs(p[1]-v.y)<9})&&frei(v)&&nahe(v)<520&&platz(v.x+GRAS,v.y+2,v)})[0]||kandidaten(wiese)[0]||null},f:function*(v){var sitzt=v.tut==='picknick'&&v.col===9,p=sitzt?null:wiese(v),o=nimm(v);if(!o)return;
 function decken(){o.f.bw=54;o.z.decke=1;o.z.wurst=3;o.z.brot=o.z.kaese=1;setz(o,o.x,o.y,0,9)}if(sitzt)decken();
 var da=false;if((yield* zugleich([(function*(){try{if(p)yield* pause(1.2);var x=(p?p[0]:o.x)+GRAS,y=(p?p[1]:o.y)+2;return yield* W.geh(x,y)}finally{da=true}})(),(function*(){if(p){if(!(yield* lauf(o,p[0],p[1],42)))AB='kein Platz';bildVon(o,B.winkt);yield* pause(.4);decken()}while(!da)yield})()]))===false)return;C.li=1;
 for(var i=0;i<3;i++){if(!(yield* zugleich([W.tue('wegessen',1),i<2?rede(i?'picknick.2':'picknick',i?1.4:0):ruf(o,'picknick.opfer',.3),(function*(){yield* pause(.43);if(o.z.wurst)o.z.wurst--;if(i===1)o.z.kaese=0;o.z.schreck=1;yield* pause(.5);o.z.kruemel=(o.z.kruemel||0)+5})()])))return}
 o.z.decke=0;o.f.bw=48;setz(o,o.x,o.y,0,B.winkt);yield* zugleich([W.tue('lachen',1),(function*(){yield* pause(.5);yield* rennt(o)})()]);return true}};
// 7 Ganz nach vorn in die Schlange, die für nichts ansteht. Steht dort gerade keine, bilden drei Leute aus der Nähe eine
var VORN=null;
function reihe(){var L=N._leute.filter(function(v){return v.tut==='schlange'&&!v.geht&&Math.abs(v.y-VORN[1])<14&&frei(v)}).sort(function(a,b){return a.x-b.x});if(L.length>1&&L[0].x<N.geo.SCHLANGE[0]+14)return L.slice(0,4);
 for(var i=0;i<3;i++)if(!platz(N.geo.SCHLANGE[0]+i*26,N.geo.SCHLANGE[1]))return null;L=N._leute.filter(function(v){return frei(v)&&Math.hypot(v.x-N.geo.SCHLANGE[0]-26,v.y-VORN[1])<240}).sort(function(a,b){return Math.abs(a.x-990)-Math.abs(b.x-990)});return L.length>2?L.slice(0,3).sort(function(a,b){return a.x-b.x}):null}
S.schlange={schik:1,wen:function(){return Math.hypot(C.x-VORN[0],C.y-VORN[1])<520&&platz(VORN[0],VORN[1])?reihe():null},f:function*(L){var O=L.map(nimm).filter(Boolean),da=false,steht_=0;if(O.length<2)return;
 function alle(f){return O.map(f)}
 if((yield* zugleich([(function*(){try{/* erst wenn die Reihe steht, kommt er */for(var t=0;steht_<O.length&&t<9;t+=.2)yield* W.warte(.2);if(O.some(function(o,i){return Math.abs(o.x-N.geo.SCHLANGE[0]-i*26)>9})){AB='keine Reihe';return false}return yield* W.geh(VORN[0],VORN[1])}finally{da=true}})()].concat(alle(function*(o,i){yield* pause(i*.5);for(var k=0;k<5&&o.da&&Math.abs(o.x-N.geo.SCHLANGE[0]-i*26)>3;k++)if(!(yield* lauf(o,N.geo.SCHLANGE[0]+i*26,N.geo.SCHLANGE[1]+(i&1)*2,42)))yield* pause(.3);steht_++;if(o.da)o.f.dir=1;yield* ahnungslos(o,function(){return da})}))))===false)return;C.li=1;
 // Er steht vorn, als wäre nichts. Hinten rückt man nach und nach ab
 if(!(yield* zugleich([W.tue('kratzen',1),rede('schlange',.3)].concat(alle(function*(o,i){yield* pause(.5+i*.35);bildVon(o,10);yield* pause(.4);o.z.schreck=1;var x=o.x+7+i*2;while(o.x<x){setz(o,Math.min(x,o.x+22*(yield)),o.y,1,Math.floor(o.x/4)&7)}bildVon(o,B.kopf)})))))return;
 if(!(yield* zugleich([W.tue('stehen',1),ruf(O[0],'schlange.opfer',0,2400)].concat(alle(function(o,i){return steht(o,2.2,i?[8,B.kopf]:[B.greift,B.winkt,B.auf],.45)})))))return;
 C.li=0;if(!(yield* zugleich([W.tue('betteln',2),rede('schlange.2',.2,3400)].concat(alle(function(o){return steht(o,3.6,[8,10,B.kopf],.6)})))))return;
 yield* zugleich([W.tue('drohen',1),(function*(){bildVon(O[0],B.greift);yield* wirf('muenze',handPunkt(O[0]),schalePunkt(),.7)})()].concat(alle(function*(o,i){yield* pause(.8+(O.length-1-i)*.25);yield* rennt(o,110)})));return true}};
// 8 Münzen oder Zähne
S.keule={schik:1,wen:function(){return einer(46)},f:function*(v){var q=seite(v,46,v.dir?-1:1),o=nimm(v);if(!o||!(yield* hin(o,q,46)))return;zuIhm(o);
 return(yield* zugleich([(function*(){if(!(yield* W.tue('drohen',3)))return false;return yield* zugleich([W.tue('zaehlen',1),rede('keule.2',.4)])})(),rede('keule',.5),(function*(){yield* pause(.7);o.z.schreck=1;var x=o.x,t=0;while(t<2.1){setz(o,x+(Math.floor(t*16)&1?.6:-.6)-q*Math.min(5,t*8),o.y,null,t<.3?10:Math.floor(t*6)&1?B.winkt:B.auf);t+=yield}
  yield* zugleich([ruf(o,'keule.opfer',0,2600),(function*(){bildVon(o,B.greift);yield* pause(.15);yield* wirf('beutel',handPunkt(o),schalePunkt(),.6)})()]);yield* rennt(o,150)})()]))!==false}};

// ══════ Rahmen ══════
function darf(n){return S[n].schik?W.uhr()-LSCHIK>PAUSE:true}
function bereit(){if(GELADEN===0){GELADEN=1;KF=root.L4CRAPULUSFIG;KF.ladeLeute().then(function(){GELADEN=2;topf(0)},function(e){GELADEN=-1;fehl(e)})}return GELADEN===2}
function fehl(e){M.fehler=String(e&&e.stack||e).slice(0,300);if(root.console)console.warn('CG3:',e)}
function aufraeumen(){DA.slice().forEach(gib);weg(WURF);weg(TUCH)}
function szene(n){CR.szene(n,{ruhe:RUHE,wann:function(){if(!bereit()||!darf(n))return false;W.sammle();return !!S[n].wen()},ende:aufraeumen},function*(){var gut=false,G=null,t=0,p=0;AB='';M.szenen[n]=(M.szenen[n]||0)+1;try{while(!bereit())yield;W.sammle();var v=S[n].wen();if(!v)return;if(S[n].schik)LSCHIK=W.uhr();G=S[n].f(v);var r=G.next();
  // Wird es für einen Ausgeliehenen eng, hört die Szene sofort auf
  while(!r.done&&!AB&&t<70){var dt=yield;t+=dt;p+=dt;if(p>.2){p=0;if(DA.some(function(o){return W.gefahr(o.x,o.y)})){AB='Vorrang';break}}r=G.next(dt)}gut=!!r.done&&r.value===true}
  catch(e){AB='Fehler';fehl(e)}finally{if(G)G['return']();aufraeumen();if(gut)M.fertig[n]=(M.fertig[n]||0)+1;else{CR.abgebrochen();var k=AB||'er wich aus';M.abbruch[k]=(M.abbruch[k]||0)+1}}})}
var API=root.L4CRAPULUSLEUTE={mess:M,namen:Object.keys(S),geliehen:function(){return DA.map(function(o){return o.nr})},bereit:function(){return !!W&&bereit()},wen:function(n){W.sammle();return S[n].wen()},texte:function(){return TX},RUHE:RUHE,_da:DA};
root.fetch(BASIS+'../sprache/crapulus-leute-en.json'+VQ).then(function(r){if(!r.ok)throw Error('crapulus-leute-en.json '+r.status);return r.json()}).then(function(j){(function warten(){CR=root.L4CRAPULUS;N=root.L4SCHAU;if(!CR||!N||!CR.bereit())return root.setTimeout(warten,300);B=N.BILD;VORN=[N.geo.SCHLANGE[0]-40,N.geo.SCHLANGE[1]+2];TX=j;W=CR.werk();C=W.ich;Object.assign(CR.texte().spruch,j.spruch);Object.assign(CR.texte().tut,j.tut);
 WURF={was:'',x:0,h:0,u:0};WURF.f=L4.figur({id:'cg-wurf',x:-9000,y:-9000,fy:-9000,bw:12,bh:130,unten:6,male:wurfMale});TUCH={was:'',li:0};TUCH.f=L4.figur({id:'cg-tuch',x:-9000,y:-9000,fy:-9000,bw:24,bh:14,unten:8,male:tuchMale});Object.keys(S).forEach(szene)})()}).catch(fehl);
})(typeof self!=='undefined'?self:this);
