// WAS DIE DATEI TUT: Kampf der Wegelagerer auf der Kampfkarte mit Weg (Arena Theory 3.0, Schritte WL7 und KF19b, WEGELAGERER_FAHRPLAN.md, KAMPFKARTEN_FAHRPLAN.md, self.AT3WEGKAMPF).
// Schauplatz ist dieselbe Karte wie beim Tierfang (fangplatz.js, kampfkarte.js), 2080 × 1440, mit dem Weg aus KF19a. Nie ein Ausschnitt der Weltkarte. 1.0 bleibt unverändert, hier wird nur umhüllt.
//  auftrag({id, seed, bande, gruppe, gegner, platz, uhr, richtung, titel})  Hauptkern: gewöhnlicher Kampfauftrag (kampfanschluss.js) mit dem Feld wl = Modus „wegelager“. Danach KA.rechne oder KA.fenster.
//     bande, gegner = Teams für KA.auftrag (gegner = AT3WEGBEUTE.kaempfer(gruppe, seed)), platz = Beschreibung aus AT3FANGPLATZ.ueberfall(p,x,y,uhr), dieselbe wie im Fernrohr; vorher AT3FANGPLATZ.lade(platz), sonst
//     bleibt es bei der alten Machart der Karte. uhr = Tick oder 'tag'|'abend'|'nacht' (freiwillig, sonst platz.zeit), richtung = Laufrichtung der Opfer: ±1 entlang des Wegs oder Weltrichtung [rx, ry].
//     Fehlt die Beschreibung oder ist der Schritt aus, bleibt es ein gewöhnlicher Kampf in der Arena (kein Feld wl).
//  Der Auftrag ist klein und vollständig: wl = {platz, feld, wasser, gespanne, sperre, bande, gegner, ochsen, klasse}, Hindernisse und g in spec.platz wie beim Tierfang. Der Kampfkern braucht darum keine Kartendatei, und
//     das Kampfarchiv kann ihn aufheben.
//  an(M, wl, spec) vor AN.build, aus(M) danach (Kampfkern). bilder(wl, spec) lädt und malt vorher im Fenster: die Karte im Hintergrundkern, Ochsen und Karren je einmal.
// Aufstellung: Der Zug steht auf dem Weg und folgt seinem Bogen, die Leute daneben, die Bande am Wegrand hinter Bäumen und Felsen, auf derselben Seite. Der Fluss sperrt, Brücke und Furt sind frei.
// Wege: Die Kämpfer aus 1.0 laufen geradeaus auf ihr Ziel zu. Steht etwas dazwischen, führt sie hier ein Wegfeld (Abstand zum Ziel je Rasterzelle) um Baum, Wagen und Ufer herum; Schützen gehen so weit, bis
//  die Schussbahn frei ist. Pfeile fliegen über Wasser, Bäume und Wagen halten sie auf. Gerät doch einmal jemand in eine abgeschnittene Ecke, geht er von dort zurück aufs Feld: Niemand hängt.
// Keine Ränge, kein Urteil der Menge: Wer liegt oder sich ergibt, bleibt am Leben (und ist Zeuge, WL2). Karren und Ochsen stehen auf der Straße und kämpfen nicht.
// Kosten: Rechnung hängt nur an Kämpfern und Hindernissen des Felds; ein Wegfeld je Ziel höchstens alle 0,4 s. Würfelt nie, darum gleicher Auftrag = gleiches Ergebnis.
// Zahlen sind Vorschläge (Regel 11). Notausschalter ?wl7=0 oder ?wl=0 (Arena), ?kf19=0 (gerader Weg), ?kf=0 (kleine Karte).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,AUS=/[?&]wl7?=0(?![0-9])/.test(root.location&&root.location.search||'');
function FP(){return root.AT3FANGPLATZ||(NODE?require('./fangplatz.js'):null)}
function KA(){return root.AT3Kampf||(NODE?require('./kampfanschluss.js'):null)}

// ═══ Auftrag ═══
function auftrag(o){var gr=o.gruppe||{},a=KA().auftrag(o.id,o.seed,{blau:o.bande,rot:o.gegner},o.titel||'Ambush'),p=o.platz,F=FP();if(AUS||!p||p.fehlt||!p.biom||!F)return a;
 a.spec.blue.forEach(function(u){if(u.g)u.g.enemy=false});a.spec.red.forEach(function(u){if(u.g)u.g.enemy=true});      // wie das Kampffenster, sonst rechnet der Kampfkern die Ausdauer anders
 var b=F.fest(p),m=F.groesse(b),H=F.hindernisse(b);if(o.uhr!=null)b.zeit=/^(tag|abend|nacht)$/.test(o.uhr)?o.uhr:F.zeit(o.uhr);
 a.spec.platz={hindernisse:H,g:m.g};
 a.wl=Object.assign({platz:b,g:m.g,W:m.W,H:m.H,feld:m.feld.slice(),ochsen:(gr.ochsen||[]).map(function(x){return{sorte:x.sorte,name:x.name}}),klasse:gr.klasse||''},aufstellung(b,H,{bande:a.spec.blue.length,gegner:a.spec.red.length,wagen:gr.wagen|0,richtung:o.richtung}));return a}

// ═══ Weg ═══
// Gespann in Einheiten der Figuren (81 = 180 cm), Mitte = Punkt auf der Straße: Ochse vorn, Karren dahinter, volle Größe (MASS 1). ABSTAND = von Mitte zu Mitte, höchstens und mindestens; VORN, HINTEN = halbe Längen
var MASS=1,NEIG=.45,OCHSE=62,KARREN=-66,TEILE=[[88,15],[62,18],[34,17],[-46,25],[-84,25]],ABSTAND=[250,222],VORN=104,HINTEN=112;
// Punkt u Einheiten vor der Mitte des Gespanns; die Karte schaut schräg von oben, darum sind Wege in die Tiefe kürzer
function achse(w,u){var th=Math.atan2(Math.sin(w.a)/NEIG,Math.cos(w.a));return{x:w.x+Math.cos(th)*u*MASS,y:w.y+Math.sin(th)*u*MASS*NEIG,th:th}}
// Weg der Karte als Punkte in Laufrichtung, U = Länge in Einheiten vom Anfang; ohne neuen Weg (?kf19=0, ?kf=0) der alte waagerechte
function bahn(b,ri){var F=FP(),m=F.groesse(b),W=F.lauf(b),P=[],i,s;if(W)for(s=0;s<W.laenge+12;s+=12){var p=W.punkt(s);P.push([p.x,p.y,p.halb])}else for(s=-120;s<=m.W+120;s+=12)P.push([s,F.wegY(b,s),19*m.g]);
 var E=P[P.length-1],rx=Array.isArray(ri)?ri[0]:ri&&ri.rx||0,ry=Array.isArray(ri)?ri[1]:ri&&ri.ry||0;if(ri<0||(E[0]-P[0][0])*(rx-ry)*2+(E[1]-P[0][1])*(rx+ry)<0)P.reverse();      // Weltrichtung → Bild wie im Fernrohr (wegfernrohr.js weg)
 var U=[0],M=0,bd=1e9;for(i=1;i<P.length;i++)U.push(U[i-1]+Math.hypot(P[i][0]-P[i-1][0],(P[i][1]-P[i-1][1])/NEIG));P.forEach(function(p,i){var d=Math.hypot(p[0]-m.cx,p[1]-m.cy);if(d<bd){bd=d;M=i}});
 function punkt(u){var i=1;while(i<P.length-1&&U[i]<u)i++;var k=(u-U[i-1])/(U[i]-U[i-1]||1);return[P[i-1][0]+(P[i][0]-P[i-1][0])*k,P[i-1][1]+(P[i][1]-P[i-1][1])*k,P[i][2]]}
 function winkel(u){var a=punkt(u-40),c=punkt(u+40);return Math.atan2(c[1]-a[1],c[0]-a[0])}
 return{P:P,U:U,mitte:U[M],punkt:punkt,winkel:winkel,rand:W?W.rand:function(x,y){return Math.abs(y-F.wegY(b,x))-19*m.g}}}
// Ein Gespann steht mit Ochse und Karren auf dem Weg: Sehne zwischen beiden
function gespannBei(B,u){var a=B.punkt(u+OCHSE*MASS),c=B.punkt(u+KARREN*MASS),k=-KARREN/(OCHSE-KARREN);return{x:Math.round(c[0]+(a[0]-c[0])*k),y:Math.round(c[1]+(a[1]-c[1])*k),a:+Math.atan2(a[1]-c[1],a[0]-c[0]).toFixed(4)}}
// Der ganze Zug um die Mitte der Karte; es stehen so viele Wagen da, wie zwischen die Ränder des Bilds passen
function zug(B,m,n){var u0=1e9,u1=-1e9,i,d;B.P.forEach(function(p,i){if(p[0]>30&&p[0]<m.W-30&&p[1]>m.feld[1]&&p[1]<m.H-60){u0=Math.min(u0,B.U[i]);u1=Math.max(u1,B.U[i])}});
 for(;n>0;n--){d=n>1?Math.min(ABSTAND[0],(u1-u0-VORN-HINTEN)/(n-1)):0;if(n===1||d>=ABSTAND[1])break}if(n<1)return[];
 var lang=(n-1)*d,v=Math.max(u0+HINTEN+lang,Math.min(u1-VORN,B.mitte+(lang+HINTEN-VORN)/2)),L=[];for(i=0;i<n;i++){var w=gespannBei(B,v-i*d);w.u=v-i*d;L.push(w)}return L}
// Fluss als wenige Sperrkreise: Radius = Abstand zum Ufer, größte zuerst, bis alles gedeckt ist. Auf dem Weg (Brücke, Furt) keiner
function teich(b,B,m){var F=FP(),L=[],K=[],f=m.feld,x,y;for(y=f[1]-60;y<=f[3]+60;y+=10)for(x=f[0]-60;x<=f[2]+60;x+=10){var r=F.nass(b,x,y);if(r<3)continue;r=Math.min(r/1.1,B.rand(x,y)/1.1-2,96);      // Abstände des Wegs zählen in der Tiefe 1,1-fach (kampfkarte.js KURZ)
  if(r>=3)L.push([x,y,Math.round(r)])}
 L.sort(function(p,q){return q[2]-p[2]||p[1]-q[1]||p[0]-q[0]});L.forEach(function(p){if(!K.some(function(k){return Math.hypot(k[0]-p[0],k[1]-p[1])<k[2]-(p[2]>14?6:-4)}))K.push(p)});return K}

// ═══ Raster ═══
var Z=16,LUFT=15,GB=130,GH=90,N=GB*GH,RI=[],FACH=[[],[],[],[],[],[],[],[]];
function masse(W,H){GB=Math.ceil(W/Z);GH=Math.ceil(H/Z);N=GB*GH;RI=[1,-1,GB,-GB,GB+1,GB-1,1-GB,-1-GB]}masse(2080,1440);
function gx(q){return(q%GB+.5)*Z}function gy(q){return((q/GB|0)+.5)*Z}
function zelle(x,y){var i=Math.max(0,Math.min(GB-1,x/Z|0)),j=Math.max(0,Math.min(GH-1,y/Z|0));return j*GB+i}
function kreise(gespanne,sperre){var L=[];gespanne.forEach(function(w){if(sperre===1){var m=achse(w,KARREN);L.push({x:m.x,y:m.y,r:28,type:'none',hp:9999})}if(sperre===2)TEILE.forEach(function(t){var p=achse(w,t[0]);L.push({x:p.x,y:p.y,r:Math.round(t[1]*MASS),type:'none',hp:9999})})});return L}
function raster(L){masse(L.W,L.H);var g=new Uint8Array(N),K=L.fest.concat(L.wasser),q,k,F=L.feld;for(q=0;q<N;q++){var x=gx(q),y=gy(q);if(x<F[0]||x>F[2]||y<F[1]||y>F[3]){g[q]=1;continue}
  for(k=0;k<K.length;k++){var h=K[k];if(h.hp>0&&h.r&&Math.hypot(h.x-x,h.y-y)<h.r+LUFT){g[q]=1;break}}}
 var T=new Int16Array(N),n=0,gr=[0];for(q=0;q<N;q++)if(!g[q]&&!T[q]){n++;T[q]=n;var Q=[q];for(k=0;k<Q.length;k++){var c=Q[k];[c+1,c-1,c+GB,c-GB].forEach(function(e){if(!g[e]&&!T[e]){T[e]=n;Q.push(e)}})}gr[n]=Q.length}
 L.g=g;L.T=T;L.gross=gr;L.F={};L.nah=function(x,y){return naechste(L,x,y,[],0)};return L}
function naechste(L,x,y,da,ab){var be=-1,bd=1e9;for(var q=0;q<N;q++)if(L.T[q]===L.haupt){var d=Math.hypot(gx(q)-x,gy(q)-y);if(d<bd&&!da.some(function(p){return Math.hypot(p[0]-gx(q),p[1]-gy(q))<ab})){bd=d;be=q}}return be}

// ═══ Plätze (einmal beim Auftrag, danach stehen sie fest) ═══
function aufstellung(b,H,o){var F=FP(),m=F.groesse(b),B=bahn(b,o.richtung),wa=zug(B,m,o.wagen),w=teich(b,B,m),L={W:m.W,H:m.H,feld:m.feld,wasser:w.map(kreis)},SE=null,AB,LU,best=null;
 // Seite, Abstand zur Wegmitte und Stelle am Weg je Zelle
 function lagen(){SE=new Int8Array(N);AB=new Float32Array(N);LU=new Float32Array(N);for(var q=0;q<N;q++){var x=gx(q),y=gy(q),d=1e18,f=1;for(var i=1;i<B.P.length;i+=2){var ex=B.P[i][0]-x,ey=B.P[i][1]-y,e=ex*ex+ey*ey;if(e<d){d=e;f=i}}var a=B.P[f-1],c=B.P[f];AB[q]=Math.sqrt(d);LU[q]=B.U[f];SE[q]=(c[0]-a[0])*(y-c[1])-(c[1]-a[1])*(x-c[0])>=0?1:-1}}
 // Leute des Zugs: ohne Wagen in Reihen auf dem Weg, mit Wagen daneben, der Erste an der Spitze
 function ziele(s){var R=[],n=o.gegner,i,u,q,a,p;if(!wa.length){var f=n<=4?1:n<=8?2:3,z=Math.ceil(n/f);for(i=0;i<n;i++){u=B.mitte+((z-1)/2-Math.floor(i/f))*58;a=B.winkel(u);p=B.punkt(u);q=f===1?(i%2?13:-6):(i%f-(f-1)/2)*46;R.push([p[0]-Math.sin(a)*q,p[1]+Math.cos(a)*q,a])}return R}
  var vorn=wa[0].u+OCHSE,hinten=wa[wa.length-1].u+KARREN,c=(vorn+hinten)/2,h=Math.min(430,(vorn-hinten)/2);for(i=0;i<n;i++){u=n>1?c+h-2*h*i/(n-1):vorn-20;a=B.winkel(u);p=B.punkt(u);R.push([p[0]-Math.sin(a)*64*s,p[1]+Math.cos(a)*64*s,a])}return R}
 function lageAuf(g,s,st){L.haupt=g;var G=[],R=[],weit=0,i;ziele(s).forEach(function(p){var q=naechste(L,p[0],p[1],G,42);if(q<0)q=naechste(L,p[0],p[1],G,24);if(q<0)q=naechste(L,p[0],p[1],[],0);weit+=Math.hypot(gx(q)-p[0],gy(q)-p[1]);G.push([Math.round(gx(q)),Math.round(gy(q)),+p[2].toFixed(4)])});
  var mi=G[G.length>>1],D=feld(L,zelle(mi[0],mi[1]),new Int16Array(N)),um=wa.length?(wa[0].u+wa[wa.length-1].u)/2:B.mitte,baum=H.filter(function(h){return h.r}),S=[],sum=0;
  for(var q=0;q<N;q++){if(L.T[q]!==g||D[q]===32767)continue;var x=gx(q),y=gy(q),v=Math.abs(D[q]/5*Z-330)*.7+Math.abs(LU[q]-um)*.4+Math.abs(AB[q]-210)*.6;
   for(i=0;i<baum.length;i++){var e=Math.hypot(baum[i].x-x,baum[i].y-y);if(e<baum[i].r+80){v-=AB[q]>AB[zelle(baum[i].x,baum[i].y)]?190:70;break}}S.push([v,q])}      // aus der Deckung: am liebsten hinter einem Baum oder Felsen
  S.sort(function(p,q){return p[0]-q[0]||p[1]-q[1]});
  [[1,120,340,160,54],[1,100,460,130,46],[0,0,2000,110,36],[0,0,2000,0,22]].forEach(function(k){for(var i=0;i<S.length&&R.length<o.bande;i++){var q=S[i][1],x=gx(q),y=gy(q);if(k[0]&&(SE[q]!==s||B.rand(x,y)<14)||AB[q]<k[1]||AB[q]>k[2]||G.some(function(p){return Math.hypot(p[0]-x,p[1]-y)<k[3]})||R.some(function(p){return Math.hypot(p[0]-x,p[1]-y)<k[4]}))continue;R.push([Math.round(x),Math.round(y),0]);sum+=S[i][0]+(k[0]?0:400)}});
  if(R.length<o.bande||!G.length)return null;var kx=0,ky=0;G.forEach(function(p){kx+=p[0]/G.length;ky+=p[1]/G.length});R.forEach(function(p){p[2]=+Math.atan2(ky-p[1],kx-p[0]).toFixed(4)});
  return{sperre:st,seite:s,gegner:G,bande:R,wert:weit/G.length*3+sum/R.length+(b.seed>>>3&1?s:-s)*12}}
 // Erst das ganze Gespann als Hindernis; kommt dann niemand mehr gut hin, nur der Karren, zuletzt gar keins
 for(var st=2;st>=0;st--){L.fest=H.concat(kreise(wa,st));raster(L);if(!SE)lagen();for(var g=1;g<L.gross.length;g++)if(L.gross[g]>=150)[1,-1].forEach(function(s){var l=lageAuf(g,s,st);if(l&&(!best||l.wert<best.wert))best=l});if(best&&best.wert<900||!wa.length&&best)break}
 if(!best)throw new Error('WL7: kein Platz auf der Karte');delete best.wert;best.wasser=w;best.gespanne=wa.map(function(x){return{x:x.x,y:x.y,a:x.a}});return best}
function kreis(k){return{x:k[0],y:k[1],r:k[2],type:'none',hp:9999,wasser:true}}
// Lage aus dem fertigen Auftrag: Kampfkern und Fenster gleich, ohne Kartendatei
function lage(wl,spec){var L={b:wl.platz,g0:wl.g,W:wl.W,H:wl.H,feld:wl.feld,wasser:wl.wasser.map(kreis),gespanne:wl.gespanne},ort=function(p){return{x:p[0],y:p[1],a:p[2]}};L.fest=(spec.platz&&spec.platz.hindernisse||[]).map(function(h){return Object.assign({},h)}).concat(kreise(wl.gespanne,wl.sperre));
 raster(L);L.gegner=wl.gegner.map(ort);L.bande=wl.bande.map(ort);L.haupt=L.T[zelle(L.gegner[0].x,L.gegner[0].y)]||L.gross.indexOf(Math.max.apply(null,L.gross));return L}
function nassBei(L,x,y){return L.wasser.some(function(k){return Math.hypot(k.x-x,k.y-y)<k.r})}
function halte(L,a){var F=L.feld;a.x=Math.max(F[0],Math.min(F[2],a.x));a.y=Math.max(F[1],Math.min(F[3],a.y))}      // Kampffläche der Karte: dahinter steht nur noch Zierde

// ═══ Wege ═══
// Wegfeld: Abstand jeder freien Zelle zur Zielzelle (gerade 5, schräg 7, nie um Ecken), Fächer statt Haufen, darum schnell und immer gleich
function feld(L,ziel,D){var g=L.g,v=0,leer=0,k;D.fill(32767);D[ziel]=0;for(k=0;k<8;k++)FACH[k].length=0;FACH[0].push(ziel);
 while(leer<8){var F=FACH[v&7];if(!F.length){leer++;v++;continue}leer=0;for(var i=0;i<F.length;i++){var c=F[i];if(D[c]!==v)continue;for(k=0;k<8;k++){var e=c+RI[k],w=v+(k<4?5:7);if(g[e]||D[e]<=w)continue;if(k>3&&(g[c+(RI[k]>0?GB:-GB)]||g[e-(RI[k]>0?GB:-GB)]))continue;D[e]=w;FACH[w&7].push(e)}}F.length=0;v++}return D}
function freieZelle(L,x,y){var c=zelle(x,y);if(L.T[c]===L.haupt)return c;var i=x/Z|0,j=y/Z|0;for(var r=1;r<4;r++){var be=-1,bd=1e9;for(var b=-r;b<=r;b++)for(var a=-r;a<=r;a++){var u=i+a,v=j+b;if(u<0||v<0||u>=GB||v>=GH)continue;var q=v*GB+u;if(L.T[q]!==L.haupt)continue;var d=Math.hypot(gx(q)-x,gy(q)-y);if(d<bd){bd=d;be=q}}if(be>=0)return be}return -1}
function sicht(L,ax,ay,bx,by){var d=Math.hypot(bx-ax,by-ay),n=Math.ceil(d/5);for(var k=1;k<=n;k++)if(L.g[zelle(ax+(bx-ax)*k/n,ay+(by-ay)*k/n)]&&k*5>16)return false;return true}
// Steht etwas zwischen a und t? rand = halbe Breite des Läufers oder Pfeils; die letzten Bildpunkte vor dem Ziel zählen nicht
function versperrt(K,a,t,rand,rest){var dx=t.x-a.x,dy=t.y-a.y,d=Math.hypot(dx,dy);if(d<rest+1)return false;var m=1-rest/d,l2=d*d;for(var i=0;i<K.length;i++){var o=K[i];if(!(o.hp>0)||!o.r)continue;var u=((o.x-a.x)*dx+(o.y-a.y)*dy)/l2;if(u<=0||u>=m)continue;if(Math.hypot(o.x-a.x-u*dx,o.y-a.y-u*dy)<o.r+rand)return true}return false}
function richtung(L,b,a,t){var F=L.F[t.id],c=freieZelle(L,a.x,a.y),z=freieZelle(L,t.x,t.y);if(c<0)return null;if(z<0)z=L.nah(t.x,t.y);      // Ziel liegt in einer Ecke des Felds: bis zur nächsten freien Stelle
 if(!F||F.z!==z&&b.time-F.t>=.4){if(!F)F=L.F[t.id]={D:new Int16Array(N)};feld(L,z,F.D);F.z=z;F.t=b.time}var D=F.D;if(D[c]===32767)return null;
 var weit=c,q=c;for(var s=0;s<16&&D[q]>0;s++){var be=q;for(var k=0;k<8;k++){var e=q+RI[k];if(D[e]<D[be]&&!(k>3&&(L.g[q+(RI[k]>0?GB:-GB)]||L.g[e-(RI[k]>0?GB:-GB)])))be=e}if(be===q)break;q=be;if(s<2||sicht(L,a.x,a.y,gx(q),gy(q)))weit=q}
 var dx=gx(weit)-a.x,dy=gy(weit)-a.y,d=Math.hypot(dx,dy);return d<1?null:[dx/d,dy/d]}

var GEHT={move:1,charge:1,flank:1,circle:1,guard:1,retreat:1},FERN={bow:1,crossbow:1,javelin:1,throwaxe:1,net:1};
// Nach dem Schritt eines Kämpfers (x, y = Ort davor): bleibt er, wo 1.0 ihn hingestellt hat, oder geht er den Umweg?
function lenke(M,b,L,a,x,y,dt){
 if(a.down||a.g.dead||a.surrendered||a.fallTimer>0||a.kneeTimer>0||a.grabbedBy||a.rearFinish||a.finishPush||a.stagger>0||a.dodgeTimer>0||a.jumpTimer>0||a.netTimer>0||a.wind>0||a.swing>0||a.pendingStrike)return;
 // abgeschnittene Ecke (weggestoßen, hinter dem Wagen eingeklemmt): zu Fuß zurück aufs Feld, durch das Hindernis hindurch
 if(freieZelle(L,a.x,a.y)<0){a.wlFest=(a.wlFest||0)+dt;if(a.wlFest>.5){var h=L.nah(a.x,a.y),hx=gx(h)-x,hy=gy(h)-y,hd=Math.hypot(hx,hy)||1,hs=Math.min(hd,70*dt);a.x=x+hx/hd*hs;a.y=y+hy/hd*hs;a.a=Math.atan2(hy,hx);a.state='move'}return}a.wlFest=0;
 if(!GEHT[a.state])return;var t=null;for(var i=0;i<b.actors.length;i++)if(b.actors[i].id===a.target){t=b.actors[i];break}if(!t||t.down||t.g.dead||t.surrendered)return;
 var d=Math.hypot(t.x-a.x,t.y-a.y),w=M.gear(a.g,'weapon'),fern=a.ammo>0&&!a.closeCombat&&!!w&&!!FERN[w.def],ef=a.wlWert,los=false;
 if(!ef||b.time>=ef.bis){var e0=M.effective(a);ef=a.wlWert={range:e0.range,speed:e0.speed,bis:b.time+.25}}      // Reichweite und Tempo (mit Wunden) reichen viermal je Sekunde
 if(fern&&d<ef.range*.94){if(a.state==='retreat'||a.reloadTimer>0)return;los=versperrt(L.fest,a,t,5,4)}
 else if(d>ef.range*.9+t.r&&d>44&&(a.state==='move'||a.state==='charge'||a.wlUm>0||fern&&a.state==='guard'))los=versperrt(L.fest,a,t,a.r-1,26)||versperrt(L.wasser,a,t,a.r-1,26);
 // Will vorwärts und kommt nicht vom Fleck (umgehen, kreisen, ein Kamerad steht im Weg): über das Wegfeld führen; hilft das nicht, schräg daran vorbei, abwechselnd links und rechts
 if(a.state!=='guard'&&d>ef.range*.9+t.r){var o=a.wlOrt;if(!o||Math.hypot(a.x-o[0],a.y-o[1])>12){a.wlOrt=[a.x,a.y,b.time];a.wlMal=a.wlMal>0&&a.wlUm>0?a.wlMal:0}else if(b.time-o[2]>.8){a.wlUm=1.2;a.wlMal=(a.wlMal||0)+1;a.wlOrt=null}}
 if(a.wlUm>0){a.wlUm-=dt;los=los||d>60}
 // kurz weiterführen, sonst zappelt er an der Kante des Baums
 if(los)a.wlBis=b.time+.2;else if(!(a.wlBis>b.time))return;
 var r=richtung(L,b,a,t);if(!r)return;if(a.wlMal>1&&a.wlUm>0){var sw=a.wlMal%2?.9:-.9,cw=Math.cos(sw),dw=Math.sin(sw);r=[r[0]*cw-r[1]*dw,r[0]*dw+r[1]*cw]}var v=ef.speed*(a.state==='charge'?1.7:a.sprinting?1.45:1)*dt;a.x=x+r[0]*v;a.y=y+r[1]*v;a.a=Math.atan2(r[1],r[0]);if(a.state!=='charge')a.state='move';raus(L.fest,a);raus(L.wasser,a);
 halte(L,a)}
function raus(K,a){for(var i=0;i<K.length;i++){var o=K[i];if(!(o.hp>0)||!o.r)continue;var dx=a.x-o.x,dy=a.y-o.y,m=o.r+a.r;if(dx>=m||dx<=-m||dy>=m||dy<=-m)continue;var d=Math.hypot(dx,dy);if(d<m){if(d<.01){dx=1;dy=0;d=1}a.x=o.x+dx/d*m;a.y=o.y+dy/d*m}}return a}

// ═══ Anschluss an 1.0 (Kampfkern und Fenster gleich) ═══
var akt=null;
function huelle(M){if(M.at3Wegkampf)return;M.at3Wegkampf=true;var ul=M.updateLocomotion,cp=M.collisionPairs,sf=M.startFinale;
 function L(){var b=M.s.battle;return b&&akt&&akt.kampf===b?akt:null}
 M.updateLocomotion=function(a,x,y,p,dt){var l=L();if(l&&!M.s.battle.finale)lenke(M,l.kampf,l,a,x,y,dt);return ul.apply(this,arguments)};
 M.collisionPairs=function(){var r=cp.apply(this,arguments),l=L(),b,i,a,W;if(!l||l.kampf.finale)return r;b=l.kampf;
  for(i=0;i<b.actors.length;i++){a=b.actors[i];if(a.g.dead||a.wlFest>.5)continue;halte(l,a);for(var k=0;k<4;k++){var x=a.x,y=a.y;raus(l.wasser,a);raus(l.fest,a);if(a.x===x&&a.y===y)break}}
  W=b.groundWeapons;if(W)for(i=W.length-1;i>=0&&i>=W.length-6;i--)if(nassBei(l,W[i].x,W[i].y))W.splice(i,1);      // was ins Wasser fällt, ist weg
  if(P.spur)P.spur(b,l);return r};
 M.startFinale=function(){var r=sf.apply(this,arguments),l=L();if(l&&l.kampf.finale)l.kampf.finale.judgments=[];return r}}
// Vor AN.build: das Feld ist eckig wie in der Außenwelt von 1.0 (M.missionBackdrop), der nächste gebaute Kampf bekommt Plätze und Hindernisse
function an(M,wl,spec,bild){var AN=root.AN,bau=AN.build;huelle(M);
 (spec.red||[]).forEach(function(u){if(u.g&&u.g.tuch){if(M.ensureIdentity)M.ensureIdentity(u.g);if(u.g.appearance)u.g.appearance.cloth=u.g.tuch}});
 M.missionBackdrop=bild||function(){};
 AN.build=function(){AN.build=bau;var b=bau.apply(this,arguments),B=b.actors.filter(function(a){return a.team===0}),R=b.actors.filter(function(a){return a.team===1}),L=akt=lage(wl,spec);b.width=L.W;b.height=L.H;b.view=L.g0;
  // Schützen und zweite Reihe nach hinten: die weitesten Plätze der Bande
  var mx=0,my=0;L.gegner.forEach(function(p){mx+=p.x/L.gegner.length;my+=p.y/L.gegner.length});var PB=L.bande.slice().sort(function(p,q){return Math.hypot(p.x-mx,p.y-my)-Math.hypot(q.x-mx,q.y-my)}),fern=function(a){return a.row==='back'||a.g.role==='Fernkämpfer'?1:0};
  B.slice().sort(function(a,c){return fern(a)-fern(c)||B.indexOf(a)-B.indexOf(c)}).forEach(function(a,i){hin(a,PB[i])});R.forEach(function(a,i){hin(a,L.gegner[i])});
  function hin(a,p){if(!p)return;a.x=p.x;a.y=p.y;a.a=p.a}
  L.kampf=b;b.wegelager=true;b.obstacles=L.fest;return b};
 return function(){AN.build=bau}}
function aus(M){akt=null;M.missionBackdrop=null}

// ═══ Bilder (nur im Fenster) ═══
var D=root.document,V=(D&&D.currentScript&&D.currentScript.src||'').split('?v=')[1]||'',RES=2;
function hol(f){return new Promise(function(ja,nein){var s=D.createElement('script');s.src=f+'.js?v='+V;s.onload=ja;s.onerror=function(){nein(new Error(f+' fehlt'))};D.head.appendChild(s)})}
function takt(){return new Promise(function(ja){root.requestAnimationFrame?root.requestAnimationFrame(ja):setTimeout(ja,16);setTimeout(ja,50)})}
function streu(s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
// Lädt Karte und Zeichner und malt jedes Gespann einmal; die Karte malt ihr Hintergrundkern. Fehlt ein Ochsenzeichner, stehen die Wagen nur als Sperre da, der Kampf bleibt derselbe
function bilder(wl,spec){var F=FP(),b=wl.platz,L=lage(wl,spec),B={L:L,maler:null,wagen:[],messung:{karte:0,gespann:0}},t0=performance.now();
 // Die Hindernisse stehen im Auftrag. Fehlt hier die Kartendatei, die es damals gab (oder umgekehrt), zeigt das Bild die Machart, die dazu passt
 function gleich(){return JSON.stringify(F.hindernisse(b))===JSON.stringify(spec.platz.hindernisse)}
 function karte(){var M=B.maler,fertig=!M.ganz,t1=performance.now();if(M.ganz)M.ganz().then(function(){fertig=true},function(){fertig=true});return(function dran(){if(M.schritt(3)&&(fertig||performance.now()-t1>6000)){B.messung.karte=performance.now()-t0;return}return takt().then(dran)})()}
 var malt=F.lade(b).then(function(){if(!gleich()){var k=b.k;b.k=0;if(!gleich()){if(k==null)delete b.k;else b.k=k;console.warn('KF19b: Bild und Hindernisse weichen ab')}}B.maler=F.maler(b);return karte()});
 var p=malt;if(!L.gespanne.length)return p.then(function(){return B});
 ['stier','stier-koepfe','stier-zug'].forEach(function(f){p=p.then(function(){if(!(f==='stier'?root.STIER:f==='stier-koepfe'?root.STIER&&root.STIER.COATS:root.STIER.Z&&root.STIER.Z.drawCart))return hol('../'+f)})});
 L.gespanne.forEach(function(w,i){p=p.then(takt).then(function(){var t=performance.now();gespann(L,w,wl.ochsen[i],i).forEach(function(s){B.wagen.push(s)});B.messung.gespann=Math.max(B.messung.gespann,performance.now()-t)})});
 return p.catch(function(e){if(!B.maler||!B.maler.bild)throw e;console.warn('WL7',e)}).then(function(){return B})}
// Ochse und Karren als zwei Bilder: So liegt bei Fahrt in die Tiefe das vordere über dem hinteren, und wer dazwischen steht, stimmt auch
function gespann(L,w,o,i){var S=root.STIER,Q=S.Z,sorte=o&&S.BREEDS.some(function(b){return b.id===o.sorte})?o.sorte:'maremmana',g=Q.gespann([S.create(sorte,streu((o&&o.name||'')+i),'ox')],{seed:i+1}),a=g.acts[0],cf=g.cf-g.slack*.6,s=MASS*RES,
  m=achse(w,OCHSE),th=m.th,k=achse(w,OCHSE+cf-Q.CART.len/2),R=Math.ceil(190*s),H=Math.ceil(130*s+190*s*NEIG),bOx=[],bKa=[];a.th=th;if(Q.ST20C)a.thH=a.thT=th;      // der Kopf dreht mit, sonst läge das Joch schief am Hals
 function bild(){var c=D.createElement('canvas');c.width=2*R;c.height=H+Math.ceil(190*s*NEIG);var x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=false;return x}
 var J=Q.ST20C&&Q.jochOpt/* ST20c: Joch zwischen Hals und Kopf (stier-zug.js) */,cO=bild(),cK=bild(),v=Q.view(R,H,s,th,NEIG),bD=Q.depth(v,S.rig(a,0).cx*a.sz,0);
 function boden(c,x0,l,b){c.fillStyle='rgba(0,0,0,.26)';c.beginPath();for(var j=0;j<24;j++){var an=j/24*Math.PI*2,p=Q.P(v,x0+Math.cos(an)*l,0,Math.sin(an)*b);c[j?'lineTo':'moveTo'](p[0],p[1])}c.fill()}
 boden(cO,-4,60,20);boden(cK,cf-Q.CART.len/2,Q.CART.len*.62,34);
 Q.drawCart(cK,v,cf,{shaftEnd:Q.shaftEnd(a,0),bullD:bD}).forEach(function(it){bKa.push(it)});if(L.voll!==0)ladung(cK,v,cf,bKa,i);
 bOx.push({d:bD,f:function(){cO.imageSmoothingEnabled=false;S.draw(cO,a,R,H,s,1,{time:i*1.7,dk:NEIG,back:true,joch:J?Q.jochOpt(a,v,i*1.7):null})}});if(!J)Q.drawYoke(cO,a,v,0,{items:true}).forEach(function(it){it.d=bD+(Math.sin(th)<-.002?-1:1)+it.d*1e-3;bOx.push(it)});
 Q.paint(bKa);Q.paint(bOx);
 // nur das Bemalte aufheben: am Handy zählt der Speicher (sieben Gespanne)
 function sprite(c,p){var C=c.canvas,w=C.width,h=C.height,T=new Uint32Array(c.getImageData(0,0,w,h).data.buffer),x0=w,y0=h,x1=0,y1=0,i,j;for(j=0;j<h;j++)for(i=0;i<w;i++)if(T[j*w+i]>>>24){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;y1=j}var k=D.createElement('canvas');k.width=Math.max(1,x1-x0+1);k.height=Math.max(1,y1-y0+1);k.getContext('2d').drawImage(C,-x0,-y0);C.width=1;
  return{x:p.x,y:p.y,r:0,hp:0,type:'sprite',wagen:k,bx:m.x+(x0-R)/RES,by:m.y+(y0-H)/RES,bw:k.width/RES,bh:k.height/RES}}
 return[sprite(cO,m),sprite(cK,k)]}
// Säcke und Fässer zwischen den Bordwänden, je Wagen andere (Formen wie im Fernrohr, WL5)
function ladung(c,v,x0,I,nr){var Q=root.STIER.Z,C=Q.CART,TAU=Math.PI*2;for(var i=0;i<4;i++)(function(i){var u=streu(nr+'.'+i),px=x0-C.len*(.17+i*.22),pz=(u%5-2)*2,r=8.5+u%3,fy=-C.floor,fass=(u>>>5)%3===0;
 I.push({d:Q.depth(v,px,pz)*.01,f:function(){var K=[],q,j,w;if(fass){[[.8,0],[1,-9],[.8,-20],[-.8,-20],[-1,-9],[-.8,0]].forEach(function(e){q=Q.P(v,px,fy+e[1],pz);K.push([q[0]+e[0]*r*v.s,q[1]])});Q.spans(c,K,Q.COL.holz);[-4,-16].forEach(function(e){q=Q.P(v,px,fy+e,pz);Q.line(c,[q[0]-r*.85*v.s,q[1]],[q[0]+r*.85*v.s,q[1]],Q.COL.eisen,v.s*1.5)})}
  else{q=Q.P(v,px,fy,pz);for(j=0;j<14;j++){w=j/14*TAU;K.push([q[0]+Math.cos(w)*(r+2)*v.s,q[1]+(-9+Math.sin(w)*10)*v.s])}Q.spans(c,K,['#a08a5e','#8f7a52','#ad9a70'][u%3]);Q.line(c,[q[0]-r*.6*v.s,q[1]-15*v.s],[q[0]+r*.3*v.s,q[1]-17*v.s],'#c9b98c',v.s*1.5)}}})})(i)}
// Fenster: Schauplatz statt Arena, Straßengeräusche statt Ränge, kein Ausrufer vor dem Überfall
// Gespann einzeichnen, halb durchsichtig, wenn jemand dahinter steht (auch für bosskampf.js, BO4a)
function malWagen(M,c,o){var A=M.s.battle&&M.s.battle.actors||[],da=A.some(function(a){return a.y<o.y&&a.y>o.y-60&&Math.abs(a.x-o.x)<46*MASS+8&&!a.g.dead});c.save();if(da)c.globalAlpha*=.62;c.imageSmoothingEnabled=Math.abs(c.getTransform().a)<RES*.8;c.drawImage(o.wagen,o.bx,o.by,o.bw,o.bh);c.restore();return true}
function fenster(M,wl,spec,B){var los=an(M,wl,spec),z,bau=root.AN.build,H=M.battleHud,ob=H&&H.onBuild;FP().imKampf(M,B.maler,wl.platz);z=M.drawSprite;
 if(wl.g>1)M.leagues[0]=Object.assign({},M.leagues[0],{arena:5});      // großes Feld ohne Ränge: arena.js rückt den Blick sonst für die Tribüne nach oben (dieses Fenster kennt nur diesen einen Kampf)
 M.drawSprite=function(c,o){return o.wagen?malWagen(M,c,o):z(c,o)};
 root.AN.build=function(){var b=bau.apply(this,arguments);b.obstacles=b.obstacles.concat(B.wagen);return b};
 try{Object.defineProperty(M.outside,'running',{configurable:true,get:function(){return true}})}catch(e){}
 // Auf der Straße steht kein Ausrufer: seine Zeile und Stimme (Ränge, Menge, Sand) entfallen
 var st=D.createElement('style');st.textContent='#bhMod,.bh-mod{visibility:hidden!important}';D.head.appendChild(st);M.speakLine=function(){};
 if(ob)H.onBuild=function(p,b){var t=b.startTime;if(b.wegelager)b.startTime=-1e6;try{return ob.apply(this,arguments)}finally{b.startTime=t}};
 return los}

// BO4a: Sperrkreise des Wassers auf einer beliebigen Karte, für Kämpfe ohne Zug
function ufer(b){return teich(b,bahn(b,1),FP().groesse(b))}
var P={ufer:ufer,malWagen:malWagen,AUS:AUS,bilder:bilder,fenster:fenster,auftrag:auftrag,lage:lage,aufstellung:aufstellung,bahn:bahn,an:an,aus:aus,achse:achse,MASS:MASS,NEIG:NEIG,OCHSE:OCHSE,KARREN:KARREN,ZELLE:Z,akt:function(){return akt},spur:null};
if(NODE)module.exports=P;else root.AT3WEGKAMPF=P;
})(typeof self!=='undefined'?self:typeof globalThis!=='undefined'?globalThis:this);
