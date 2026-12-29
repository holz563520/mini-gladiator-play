// WAS DIE DATEI TUT: PK9f (KOERPER_FAHRPLAN.md): Hühner im Stil der neuen Körper (Fassung A: Gefieder wie heute, Raster der Männer, weniger Töne, Umriss #33372b). self.AT3HAHNRASTER.
// Nur mit ?pk9f=1, sonst lädt anschluss.js die Datei gar nicht und alles bleibt Punkt für Punkt wie vorher. 1.0 und 2.0 kennen sie nicht.
//  haken(CF)   umhüllt die beiden Zeichner (nach zeichner.js): jedes Bild eines Hahns, Seite und vorn, bekommt Töne und Umriss, Wunden kommen wie bisher obenauf. Dazu CF.hahnFeld für die Arena (hahn-arena.js).
//  feld(ctx,R,pose,face,roll,tot,now)   malt den Hahn der Arena im Raster der Männer (1 Punkt = 1,14 Welteinheiten), Füße bei 0,0. Haltungen werden gerundet (höchstens einen halben Punkt daneben) und als fertiges Bild gemerkt.
//  satz(R) → Farbsatz (toene, nach) · speicher() → {bilder, bytes, treffer, neu} · leeren()
// SPEICHER: höchstens GRENZE Bytes (4 MB) für alle Hähne zusammen, je Bild eine kleine Fläche von 24 bis 128 Punkten. Ist sie voll, wird die des am längsten nicht gezeigten Bildes neu benutzt.
(function(root){'use strict';
var PKT=1.14,JE_CM=1/(34*180/81),FEIN=.5,GROSS=1.3,UM=0xff2b3733,TOENE=18,ABST=26,GRENZE=4194304,KLASSEN=[24,32,42,64,128],CF=null;
var hell=function(c){return .3*(c&255)+.59*(c>>8&255)+.11*(c>>16&255)};
var abst=function(a,b){var r1=a&255,r2=b&255,dr=r1-r2,dg=(a>>8&255)-(b>>8&255),db=(a>>16&255)-(b>>16&255),rm=(r1+r2)/2;return Math.sqrt((2+rm/256)*dr*dr+4*dg*dg+(2+(255-rm)/256)*db*db)};

// ---------- Farbsatz: einmal je Hahn, aus drei Probebildern ----------
var SAETZE=new WeakMap(),NR=0;
function satz(R){var A=R.appearance,B=root.AT3HAHNBILD,F=R.rasse&&B?B.form(R.rasse):null,s=SAETZE.get(R);if(s&&s.F===F&&s.col===A.colors)return s;
 var c=R.rasse&&B?B.farbenVon(R):A.colors,g=new CF.PixGrid(150,130),P=new CF.Painter(g),zahl=new Map(),T=[],i,d;
 P.outline=function(){/* vor den Wunden zählen */d=g.d;for(i=0;i<d.length;i++)if(d[i])zahl.set(d[i],(zahl.get(d[i])||0)+1)};
 var dazu=function(h){if(typeof h!=='string'||h[0]!=='#')return;var p=CF.px(h)>>>0;if(T.every(function(t){return abst(t,p)>ABST}))T.push(p)};
 ['comb','leg','beak','sheen','hackle'].forEach(function(n){var p=c[n]&&CF.px(c[n])>>>0;if(p&&T.indexOf(p)<0)T.push(p)});
 [{},{wing:1,flap:1}].forEach(function(p){probe(1,p)});probe(0,{});
 function probe(seite,pose){g.d.fill(0);P.setT(75,105,1.5,1,0,0,-14);(seite?CF._pk9fSeite:CF._pk9fVorn)(P,R,pose,0)}
 // kleine, aber wichtige Stellen: Ohrscheibe, Haut, Haube, Gesicht, Muster
 if(F&&F.ohr)dazu(F.ohr.farbe);dazu(c.face);if(F&&(F.haube||F.bart||F.bommeln)){dazu(c.haube);dazu(c.bart)}dazu(c.pattern);if(F&&F.hals.nackt)dazu(c.haut);
 // eine dunkle Linie, der Laufschatten und der Sporn: sonst nähmen sie bei weißen Rassen das Kammrot und an dunklen Beinen Grün oder Orange aus dem Gefieder
 dazu('#1a110c');dazu(CF.adjust(c.leg,{l:-.12}));dazu(CF.adjust(c.leg,{l:-.24}));dazu(CF.mix(c.leg,'#efe6cc',.45));
 Array.from(zahl).sort(function(a,b){return b[1]-a[1]}).forEach(function(z){if(T.length<TOENE&&T.every(function(t){return abst(t,z[0])>ABST}))T.push(z[0]>>>0)});
 // seltene, aber eigene Farben (blaue Lappen, goldener Hals): lieber ein Ton mehr als eine falsche Farbe
 Array.from(zahl).sort(function(a,b){return b[1]-a[1]}).forEach(function(z){if(z[1]>9&&T.length<24&&T.every(function(t){return abst(t,z[0])>70}))T.push(z[0]>>>0)});
 // große Bilder (Nahansicht, Vorstellung) behalten den Kammschatten als eigenen, letzten Ton
 var k=CF.tone(c.comb),nt=T.length;T.push(k.d>>>0);var n=T.length,nah=new Uint8Array((n+1)*(n+1)),j;for(i=0;i<n;i++)for(j=0;j<n;j++)nah[(i+1)*(n+1)+j+1]=abst(T[i],T[j])<60?1:0;
 // Kamm und Lappen bleiben ein Rot, auch im Schatten (nur ihre eigenen Töne, sonst würden rotbraune Rassen kammrot)
 var rot=[k.b,k.d,k.l].map(function(x){return x>>>0});
 s={F:F,col:A.colors,nr:++NR,toene:T,n1:n+1,nah:nah,rot:rot,kr:T.indexOf(rot[0]),nt:nt,nach:new Map(),nachGross:new Map(),vor:[0,1].map(function(){return{k:new Uint32Array(256),t:new Uint8Array(256)}})};SAETZE.set(R,s);return s}
// Farbe → Ton (Nummer ab 1) + 32, wenn dunkel, + 64, wenn hell
function ton(S,c,gross){var M=gross?S.nachGross:S.nach,v=M.get(c);if(v!==undefined)return v;var b=0,bd=1e9,T=S.toene,h=hell(c),i,d;if(S.rot.indexOf(c)>=0)b=gross&&c===S.rot[1]?S.nt:S.kr;else{var r=c&255,g=c>>8&255,l=c>>16&255,rk=r>70&&r>2.1*g&&r>1.8*l;/* Kammrot nur für Rotes */for(i=0;i<S.nt;i++){d=abst(T[i],c)+(i===S.kr&&!rk?200:0);if(d<bd){bd=d;b=i}}}
 v=b+1|(h<=62?32:0)|(h>92?64:0);M.set(c,v);return v}

// ---------- Fassung A auf einem gemalten Bild ----------
var LI=new Int16Array(1100),RE=new Int16Array(1100),/* je Zeile erster und letzter Punkt */G=new Uint8Array(0),HE=new Uint8Array(0),N=new Uint8Array(8);
// ersetzt Painter.snapshotMask und Painter.outline für dieses Bild; arbeitet nur im benutzten Ausschnitt. Ergebnis wie TF.fertig(…,'A') der freigegebenen Skizze (tests/pk9f.cjs vergleicht).
function maske(){var g=this.g,d=g.d,m=g.mask,w=g.w,h=g.h,x,y,o,x0=w,x1=-1,y0=h,y1=-1,e;m.fill(0);if(LI.length<h+4){LI=new Int16Array(h+4);RE=new Int16Array(h+4)}for(y=0;y<h;y++){o=y*w;e=o+w;x=o;LI[y+2]=9999;RE[y+2]=-9999;while(x<e&&d[x]===0)x++;if(x===e)continue;LI[y+2]=x-o;if(x-o<x0)x0=x-o;while(d[e-1]===0)e--;RE[y+2]=e-1-o;if(e-1-o>x1)x1=e-1-o;if(y<y0)y0=y;y1=y;for(;x<e;x++)if(d[x]!==0)m[x]=1}LI[0]=LI[1]=LI[h+2]=LI[h+3]=9999;RE[0]=RE[1]=RE[h+2]=RE[h+3]=-9999;this._kasten=[x0,y0,x1,y1]}
function umriss(farbe){var S=this._satz,g=this.g,d=g.d,m=g.mask,w=g.w,h=g.h,K=this._kasten,x0=Math.max(0,K[0]-1),y0=Math.max(0,K[1]-1),x1=Math.min(w-1,K[2]+1),y1=Math.min(h-1,K[3]+1),x,y,o,c,v,i,j;if(x1<x0||y1<y0)return;
 // Rahmen von zwei Punkten rundherum, damit kein Nachbar geprüft werden muss
 var b=x1-x0+5,z=y1-y0+5,L=b*z,vf=0,vt=0,gross=this.s>GROSS;if(G.length<L){G=new Uint8Array(L);HE=new Uint8Array(L)}G.fill(0,0,L);HE.fill(0,0,L);var V=S.vor[gross?1:0],HK=V.k,HT=V.t;/* kleiner Vorrat Farbe → Ton */
 var a,z1;for(y=y0;y<=y1;y++){a=Math.max(x0,Math.min(LI[y+1],LI[y+2]-1,LI[y+3]));z1=Math.min(x1,Math.max(RE[y+1],RE[y+2]+1,RE[y+3]));o=y*w+a;i=(y-y0+2)*b+2+a-x0;for(x=a;x<=z1;x++,o++,i++){c=d[o];if(c===0){if(!(m[o-w]||m[o+w]||x>0&&m[o-1]||x<w-1&&m[o+1]))continue;c=farbe>>>0}if(c!==vf){vf=c;j=(c^c>>>9^c>>>17)&255;if(HK[j]===c)vt=HT[j];else{HK[j]=c;vt=HT[j]=ton(S,c,gross)}}G[i]=vt&31;HE[i]=vt&96|1}}
 // einzelne Stichel nehmen den Ton der Nachbarn
 var n1=S.n1,nah=S.nah,e,t,gl,best,bn,k;for(y=y0;y<=y1;y++)for(a=Math.max(x0,Math.min(LI[y+1],LI[y+2]-1,LI[y+3])),z1=Math.min(x1,Math.max(RE[y+1],RE[y+2]+1,RE[y+3])),i=(y-y0+2)*b+2+a-x0,e=i+z1-a+1;i<e;i++){t=G[i];if(!t||G[i-1]===t&&G[i+1]===t)continue;gl=(G[i-1]===t)+(G[i+1]===t)+(G[i-b]===t)+(G[i+b]===t);if(gl>1)continue;gl+=(G[i-b-1]===t)+(G[i-b+1]===t)+(G[i+b-1]===t)+(G[i+b+1]===t);if(gl>1)continue;
  N[0]=G[i-1];N[1]=G[i+1];N[2]=G[i-b];N[3]=G[i+b];N[4]=G[i-b-1];N[5]=G[i-b+1];N[6]=G[i+b-1];N[7]=G[i+b+1];best=0;bn=0;for(j=0;j<8;j++)if(N[j]){k=0;for(var q=0;q<8;q++)if(N[q]===N[j])k++;if(k>bn){bn=k;best=N[j]}}
  if(bn>=4&&nah[best*n1+t])G[i]=best}
 // Töne und Umriss: dunkler Rand wird Umriss, neben hellen Stellen kommt ein Punkt dazu
 var T=S.toene,X0=Math.max(0,x0-1),X1=Math.min(w-1,x1+1),Y0=Math.max(0,y0-1),Y1=Math.min(h-1,y1+1);
 for(y=Y0;y<=Y1;y++){/* Umriss reicht zwei Punkte über die Gestalt hinaus */a=9999;z1=-9999;for(j=Math.max(0,y);j<=y+4&&j<h+4;j++){if(LI[j]<a)a=LI[j];if(RE[j]>z1)z1=RE[j]}a=Math.max(X0,a-2);z1=Math.min(X1,z1+2);o=y*w+a;i=(y-y0+2)*b+a-x0+2;for(x=a;x<=z1;x++,o++,i++){v=HE[i];if(!v){if((HE[i-1]|HE[i+1]|HE[i-b]|HE[i+b])&64)d[o]=UM}else d[o]=v&32&&!(HE[i-1]&&HE[i+1]&&HE[i-b]&&HE[i+b])?UM:T[G[i]-1]}}}
function stil(zeichner,P,R,pose,now){P.snapshotMask=maske;P.outline=umriss;try{return zeichner(P,R,pose,now)}finally{P.snapshotMask=CF.Painter.prototype.snapshotMask;P.outline=CF.Painter.prototype.outline}}
// Große Bilder ändern sich im Stehen oft um weniger als einen halben Bildpunkt: dann wird das letzte Bild derselben Zeichenfläche noch einmal hingelegt statt neu gemalt.
var FELDER=['lean','crouch','bob','headX','headY','beakOpen','hackle','wing','legN','legF','stepN','stepF','kick','yaw','stance','eyeX'],WEIT=[24,2,1,1,1,3,4,14,4,4,1,1,9,8,1,1];
function male(zeichner,P,R,pose,now){if(!(P instanceof CF.Painter)||!R||!R.appearance)return zeichner(P,R,pose,now);var S=P._satz=satz(R),g=P.g,s=P.s,p=pose||{};if(s<=GROSS)return stil(zeichner,P,R,pose,now);
 var k=(zeichner===CF._pk9fVorn?'v':'s')+S.nr+':'+R.height+':'+P.ox+','+P.oy+','+s+','+P.f+','+P.c+','+P.sn+','+P.px+','+P.py+(p.blink?'b':'')+(p.dead?'d':'')+(p.glow?'g':'')+(p.yaw==null?'n':'')+wunden(R,now,120),i,v,L=P._letzt;for(i=0;i<16;i++){v=p[FELDER[i]];k+=v?','+Math.round(v*WEIT[i]*s*2):','}if(p.wing>.04)k+='f'+Math.round(Math.sin(p.flap||0)*12*s);
 var K,x0,y,b,d=g.d;if(L&&L.k===k&&L.g===g){K=L.K;b=K[2]-K[0]+1;for(y=K[1];y<=K[3];y++)d.set(L.d.subarray((y-K[1])*b,(y-K[1]+1)*b),y*g.w+K[0]);return L.fr}
 var gleich=P._zuletzt===k;P._zuletzt=k;/* erst merken, wenn dieselbe Haltung zum zweiten Mal kommt: Flattern kostet so nichts extra */
 var fr=stil(zeichner,P,R,pose,now);if(gleich){K=P._kasten;x0=Math.max(0,K[0]-2);K=[x0,Math.max(0,K[1]-2),Math.min(g.w-1,K[2]+2),Math.min(g.h-1,K[3]+2)];b=K[2]-K[0]+1;v=b*(K[3]-K[1]+1);if(!L||L.d.length<v)L=P._letzt={d:new Uint32Array(v)};L.k=k;L.g=g;L.K=K;L.fr=fr;for(y=K[1];y<=K[3];y++)L.d.set(d.subarray(y*g.w+K[0],y*g.w+K[2]+1),(y-K[1])*b)}return fr}

// ---------- Arena: gemerkte Bilder ----------
var LAGER=new Map(),FREI={},BYTES=0,ZAEHL={treffer:0,neu:0},MAL=null;
// kleine Fläche für ein Bild: eine freie derselben Größe, eine neue, oder die des am längsten nicht gezeigten Bildes
function platz(gr){var i=0,k,a,n;while(i<KLASSEN.length-1&&gr>KLASSEN[i])i++;k=KLASSEN[i];n=k*k*4;while(BYTES+n>GRENZE&&!(FREI[k]&&FREI[k].length)){a=LAGER.keys().next();if(a.done)break;a=a.value;i=LAGER.get(a).p;LAGER.delete(a);if(i.k===k)(FREI[k]=FREI[k]||[]).push(i);else BYTES-=i.k*i.k*4}
 if(FREI[k]&&FREI[k].length)return FREI[k].pop();var c=root.document.createElement('canvas');c.width=c.height=k;BYTES+=n;return{k:k,c:c,g:c.getContext('2d'),im:new ImageData(k,k)}}
var rund=function(v,s){return v?Math.round(v/s)||0:0};
function wunden(R,now,schritt){var s='',n,L,i,m;for(n in R.body){L=R.body[n].marks;for(i=0;i<L.length;i++){m=L[i];s+=n[0]+n[1]+m.severity+(m.heal>=.5?'s':m.heal>0?'h':m.time!=null&&now-m.time<2200?Math.max(0,Math.floor((now-m.time)/(schritt||734))):'f')}}L=R.appearance.scarMarks;return L&&L.length?s+'|'+L.length:s}
function punkt(R){var q=R.height*JE_CM/PKT;return q<FEIN?q*2:q}
function feld(ctx,R,pose,face,roll,tot,now){var S=satz(R),q=punkt(R),fein=R.height*JE_CM/PKT<FEIN?.5:1,u=.9/q,w=.055/q,p=pose||{},fl=p.wing>.04?Math.round(Math.sin(p.flap||0)*2):0;
 var Q=[rund(p.lean,w),rund(p.crouch,.2),fl||p.kick>.1||p.beakOpen>.5||p.wing>.3?0:rund(p.bob,.3)/* Atmen nur, wenn er sonst ruhig ist */,rund(p.headX,u),rund(p.headY,u),rund(p.beakOpen,.34),rund(p.hackle,.4),rund(p.wing,.2),fl,rund(p.legN,.2),rund(p.legF,.2),rund(p.stepN,u),rund(p.stepF,u),rund(p.kick,.25),p.blink?1:0,p.dead?1:0,p.glow?1:0,rund(roll,.08),tot?1:0];
 var key=S.nr+':'+R.height+(face<0?'l':'r')+Q.join()+wunden(R,now),b=LAGER.get(key);
 if(b){LAGER.delete(key);LAGER.set(key,b);ZAEHL.treffer++}else{ZAEHL.neu++;
  var W=Math.ceil(84*q)+8,H=Math.ceil(76*q)+8,ox=W>>1,oy=Math.ceil(63*q)+4;if(!MAL||MAL.g.w<W||MAL.g.h<H){MAL={g:new CF.PixGrid(Math.max(W,72),Math.max(H,64))};MAL.P=new CF.Painter(MAL.g)}var g=MAL.g,P=MAL.P;g.clear();
  P.setT(ox,oy+(tot?Math.round(6*q):0),q,face,Q[17]*.08,0,-14);
  CF.drawRoosterSide(P,R,{lean:Q[0]*w,crouch:Q[1]*.2,bob:Q[2]*.3,headX:Q[3]*u,headY:Q[4]*u,beakOpen:Math.min(1,Q[5]*.34),hackle:Q[6]*.4,wing:Q[7]*.2,flap:Math.asin(fl/2),legN:Q[9]*.2,legF:Q[10]*.2,stepN:Q[11]*u,stepF:Q[12]*u,kick:Q[13]*.25,blink:!!p.blink,dead:!!p.dead,glow:!!p.glow},now);
  var K=P._kasten,x0=Math.max(0,K[0]-2),y0=Math.max(0,K[1]-2),x1=Math.min(g.w-1,K[2]+2),y1=Math.min(g.h-1,K[3]+2),bw=x1-x0+1,bh=y1-y0+1,pl=platz(Math.max(bw,bh)),D=pl.D||(pl.D=new Uint32Array(pl.im.data.buffer)),y;bw=Math.min(bw,pl.k);bh=Math.min(bh,pl.k);
  D.fill(0);for(y=0;y<bh;y++)D.set(g.d.subarray((y+y0)*g.w+x0,(y+y0)*g.w+x0+bw),y*pl.k);pl.g.putImageData(pl.im,0,0);
  b={p:pl,b:bw,h:bh,x:x0-ox,y:y0-oy};LAGER.set(key,b)}
 var f=PKT*fein;ctx.imageSmoothingEnabled=false;ctx.drawImage(b.p.c,0,0,b.b,b.h,b.x*f,b.y*f,b.b*f,b.h*f);return true}
function leeren(){LAGER.clear();FREI={};BYTES=0;ZAEHL.treffer=ZAEHL.neu=0}

function haken(K){if(!K||!K.drawRoosterSide)return false;CF=K;if(K._pk9fSeite)return true;var s=K._pk9fSeite=K.drawRoosterSide,v=K._pk9fVorn=K.drawRoosterFront;
 K.drawRoosterSide=function(P,R,pose,now){return male(s,P,R,pose,now)};K.drawRoosterFront=function(P,R,pose,now){return male(v,P,R,pose,now)};K.hahnFeld=feld;return true}
var API={VERSION:1,PKT:PKT,haken:haken,feld:feld,satz:satz,punkt:punkt,leeren:leeren,speicher:function(){return{bilder:LAGER.size,bytes:BYTES,treffer:ZAEHL.treffer,neu:ZAEHL.neu}}};
root.AT3HAHNRASTER=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof self!=='undefined'?self:globalThis);
