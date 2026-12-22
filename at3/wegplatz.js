// WAS DIE DATEI TUT: Schlachtfeld aus dem echten Kartenstück für die Wegelagerer von Arena Theory 3.0 (Schritt WL1, WEGELAGERER_FAHRPLAN.md). Das Kampffeld ist das Kartenbild selbst:
// ein Ausschnitt von 520 × 360 Kartenpunkten um die Stelle, doppelt gezeigt (1040 × 720). Straße, Kurve, Belag, Brücke, Ufer, Bäume und Felsen liegen Bildpunkt für Bildpunkt wie auf der Karte.
// Zwei Teile in einer Datei:
//  1. Bildkern (Hintergrundkern): auftrag(K,x,y,mass) setzt die Bodenbilder der Karte (bodenbild.js) in derselben Reihenfolge zusammen wie weltkarte.js und merkt sich dabei je Bildpunkt,
//     welches Ding dort zu sehen ist und ob das Feld Wasser, Straße oder Brücke ist. Anfrage {art:'wegplatz',x,y[,id]} oder von der Karte KARTE.frage('wegplatz',{x,y}).
//  2. Kampfseite (Hauptkern, Kampfkern, Node): b=baue(antwort,uhr); M=maler(b), je Bild M.schritt(3) bis true, dann M.bild; battle.obstacles=hindernisse(b); MG.drawSprite=zeichner(b);
//     start(b,{bande,gegner,wagen,richtung}) = Plätze; schieb(liste,figur,radius) für Kämpfer mit eigenem Kampfkern.
// Antwort: {bild Farbtafel, w, h, mass, dinge:[{art,x,y,r,h,…}], weg:[[x,y],…], nass:{w,h,z,d}, wasser:[[x,y,r],…], wer} (Punkte im Bild 1040 × 720; nass 0 Land, 1 Wasser, 2 Brücke oder Furt).
// Am Tag sind die Bildpunkte genau die der Karte, Abend und Nacht legen nur Licht darüber. Gleiche Stelle = gleiches Bild und gleiche Hindernisse.
// Steht jemand hinter einem Baum, malt zeichner(b) genau die sichtbaren Bildpunkte dieses Baums halb durchsichtig darüber (auch im dichten Wald nie Bildpunkte des Nachbarbaums).
// Kosten: einmal je Kampf, im Bildkern ein Bodenbild je Durchlauf, auf dem Hauptkern nur Licht und Vergrößern in Häppchen; hängt nicht an der Weltgröße (Regel 14).
// Wiederverwendet: Bodenbilder und Natur der Karte, Vorgehen und Namen aus fangplatz.js (TF1), Tageszeit und Licht von dort. Keine Menschen und Tiere im Bild (Regel 22).
// Notausschalter ?wl1=0 oder ?wl=0 (AUS). Zahlen sind Vorschläge (Regel 11).
(function(root){
'use strict';
var W=1040,H=720,MASS=2,AUS=!!(root.location&&/[?&]wl1?=0/.test(root.location.search||''));
var X0=110,X1=930,Y0=190,Y1=605,MX=520,MY=398;                              // Kampffläche; die angefragte Stelle liegt in ihrer Mitte
var LAND=0,NASS=1,STEG=2,WEG=3,RASTER=8;                                    // Feldarten; Kantenlänge einer Rasterzelle (Kampf-Bildpunkte)
// Sperrkreis am Stamm bei zweifacher Vergrößerung (Kampf-Bildpunkte); was hier fehlt, ist Busch oder Blume und hält niemanden auf (wie auf der Karte, natur.js sperrt)
var KREIS={'baum-eiche-skizze':17,'baum-buche':16,'baum-birke':12,'baum-tanne':14,'baum-pappel':12,'baum-apfel':14,'fels-block':30,'baum-kokospalme':12,'baum-dattelpalme':13,'baum-akazie':13,'baum-lianen':17,
 'baum-mangrove':28,'baum-olive':17,'baum-zypresse':13,'baum-baobab':26};
var FELSHOCH=8;                                                             // Der Fuß des Felsens ist seine Unterkante, der Sperrkreis liegt um so viel höher

// ═══ 1. Bildkern ═══
// K = {BB, NAT, NBILD, F, seed, hole(cx,cy), BA(), OT(x0,y0) oder null, G}. Ergebnis: Auftrag mit schritt() → true, wenn fertig (ergebnis oder fehlt).
function auftrag(K,x,y,mass){var BB=K.BB,WX=BB.WX,N=BB.TEIL,Z=mass||MASS,B=Math.ceil(W/Z),HB=Math.ceil(H/Z),T=new Uint32Array(B*HB),WER=new Uint16Array(B*HB),FELD=new Uint8Array(B*HB);
 var kachel=null,i=0,D=[null],R=new Map(),PX=0,PY=0,fertig=false,A={schritt:schritt,ergebnis:null,fehlt:false};
 function stufe(X,Y){X=((X%WX)+WX)%WX;if(Y<0||Y>=BB.WY)return null;var p=K.hole(X>>6,Y>>6);return p?BB.stufe(BB.sicht(p).H[((Y&63)<<6)|(X&63)]):null}
 function plan(){var h=stufe(Math.floor(x),Math.floor(y));if(h==null)return false;PX=Math.round((x-y)*32)-Math.round(MX/Z);PY=Math.round((x+y)*16-h*8)-Math.round(MY/Z);
  var L=[],um=16+Math.ceil(720/Z/32),tx=Math.floor(x/N),ty=Math.floor(y/N),n=Math.ceil(um/N)+2,a,b;
  for(b=-n;b<=n;b++)for(a=-n;a<=n;a++){var xu=(tx+a)*N,y0=(ty+b)*N;if(y0<0||y0+N>=BB.WY)continue;var X=(xu-y0)*32,Y=(xu+y0)*16,j,k,s,mn=1e9,mx=-1e9;
   if(X+272<PX||X-272>PX+B||Y+256<PY||Y-512*8-112>PY+HB)continue;
   for(j=-1;j<=N;j++)for(k=-1;k<=N;k++){s=stufe(xu+k,y0+j);if(s==null)return false;if(s<mn)mn=s;if(s>mx)mx=s}
   if(Y+256-mn*8+4<PY||Y-mx*8-112>PY+HB)continue;L.push({xu:xu,x0:((xu%WX)+WX)%WX,y0:y0,X:X,Y:Y})}
  L.sort(function(p,q){return p.xu+p.y0-q.xu-q.y0||p.xu-q.xu});kachel=L;return true}                                  // Reihenfolge wie weltkarte.js zeichnen: hinten zuerst
 function male(c){var NL=null,SM=K.NBILD?{N:{sammeln:function(){return NL=K.NAT.sammeln.apply(null,arguments)}},seed:K.seed,BILD:K.NBILD}:null,OT=K.OT?K.OT(c.x0,c.y0):null;
  var r=BB.bild(K.hole,c.x0,c.y0,0,K.F,SM,K.BA?K.BA():null,OT);if(!r)return false;
  var ox=c.X-r.ox-PX,oy=c.Y-r.oy-PY,px=r.px,w=r.w,h=r.h,a,b,q,o,x0=Math.max(0,-ox),x1=Math.min(w,B-ox),y0=Math.max(0,-oy),y1=Math.min(h,HB-oy);
  for(b=y0;b<y1;b++)for(a=x0,o=b*w+x0,q=(oy+b)*B+ox+x0;a<x1;a++,o++,q++)if(px[o]){T[q]=px[o];WER[q]=0}
  felder(c,OT);
  if(NL)for(var e=0;e<NL.length;e++){var el=NL[e],sp=el.sp,ei=!!sp&&!el.m&&el.o===1,fx=c.X+el.x-PX,fy=c.Y+el.y-PY;if(!sp)continue;
   var sx=fx-sp.ax,sy=fy-sp.ay;if(sx>=B||sy>=HB||sx+sp.w<=0||sy+sp.h<=0)continue;
   var art=el.rast?String(el.rast.halt||el.rast.id||'rast'):el.t!=null&&el.o===1&&K.NBILD[el.t]&&K.NBILD[el.t].L[0]===sp?K.NAT.ARTEN[el.t]:'bau';
   var d={art:art,x:fx*Z,y:fy*Z,r:Math.round((KREIS[art]||0)*Z/MASS),h:sp.ay*Z,bx:sx,by:sy,bw:sp.w,bh:sp.h},nr=D.length;
   if(el.rast)platz(d,el.rast.w||1,art);else if(art==='bau'&&!(el.id&&/bruecke|bridge/.test(el.id)))d.r=Math.round(Math.min(40,Math.max(14,sp.w*.7))*Z/MASS);
   D.push(d);if(!ei&&el.o!==1&&!sp.px)continue;var S=sp.px;for(b=Math.max(0,-sy);b<sp.h&&sy+b<HB;b++)for(a=Math.max(0,-sx);a<sp.w&&sx+a<B;a++)if(S[b*sp.w+a]!==255)WER[(sy+b)*B+sx+a]=nr}
  return true}
 // Rast- und Handelsplatz: Fuß ist die Mitte der Fläche; je Feld ein Kreis, Wegweiser und Türme schlanker
 function platz(d,w,art){if(w===1){d.r=Math.round((art==='signpost'?9:26)*Z/MASS);return}d.r=0;d.kreise=[];for(var j=0;j<w;j++)for(var k=0;k<w;k++){var u=k+.5-w/2,v=j+.5-w/2;d.kreise.push([Math.round(d.x+(u-v)*32*Z),Math.round(d.y+(u+v)*16*Z),Math.round(17*Z)])}}
 // Feldart je Bildpunkt: dieselben Rauten mit denselben Eckhöhen wie bodenbild.js
 function felder(c,OT){var s=BB.sicht(K.hole(c.x0>>6,c.y0>>6)),E=BB.ECK,m=N+1;for(var j=0;j<N;j++)for(var k=0;k<N;k++){var X=c.x0+k,Y=c.y0+j,q=((Y&63)<<6)|(X&63),b=s.B[q],w=s.W[q],e=j*m+k,art=w===1||w===2||w===6?WEG:w===3||w===4||w===5?STEG:b<2||b===10||b===11?NASS:LAND,oz;
   if(OT&&(oz=OT.zelle(X,Y))>=0&&(oz||art===NASS))art=OT.wasser[oz]?NASS:LAND;
   var lN=E[e]*8,lE=E[e+1]*8,lW=E[e+m]*8,lS=E[e+m+1]*8,xc=c.X+(k-j)*32-PX,yb=c.Y+(k+j)*16-PY,yN=yb-lN,yE=yb+16-lE,yW=yb+16-lW,yS=yb+32-lS;
   if(art===WEG||art===STEG)R.set((c.xu+k)+','+Y,{x:c.xu+k,y:Y,px:xc*Z,py:(yb+16-(lN+lE+lW+lS)/4)*Z});
   for(var f=0;f<32;f++){var g=(2*f+1)/64;spalte(xc-32+f,yW+Math.floor((yN-yW)*g),yW+Math.floor((yS-yW)*g)+1,art);spalte(xc+f,yN+Math.floor((yE-yN)*g),yS+Math.floor((yE-yS)*g)+1,art)}}}
 function spalte(a,t,u,art){if(a<0||a>=B)return;if(t<0)t=0;if(u>=HB)u=HB-1;for(var o=t*B+a;t<=u;t++,o+=B)FELD[o]=art}
 function schluss(){var neu=new Uint16Array(D.length),L=[],q,k;for(q=0;q<WER.length;q++)if(WER[q]&&!neu[WER[q]])neu[WER[q]]=1;
  for(k=1;k<D.length;k++)if(neu[k]){L.push(D[k]);neu[k]=L.length}for(q=0;q<WER.length;q++)if(WER[q])WER[q]=neu[WER[q]];                      // nur, was wirklich zu sehen ist
  var ns=raster(FELD,B,HB,Z);A.ergebnis={bild:T,w:B,h:HB,mass:Z,x:x,y:y,ex:PX,ey:PY,dinge:L,weg:strasse(R),nass:ns,wasser:teich(ns),wer:WER}}
 function schritt(){if(fertig)return true;if(!kachel){if(!plan()){A.fehlt=true;return fertig=true}return false}
  if(i<kachel.length){if(!male(kachel[i++])){A.fehlt=true;return fertig=true}return false}schluss();return fertig=true}
 return A}

function raster(F,B,HB,Z){var w=W/RASTER,h=H/RASTER,d=new Uint8Array(w*h);for(var j=0;j<h;j++)for(var i=0;i<w;i++){var a=F[Math.min(HB-1,((j+.5)*RASTER/Z)|0)*B+Math.min(B-1,((i+.5)*RASTER/Z)|0)];d[j*w+i]=a===NASS?1:a===STEG?2:0}return{w:w,h:h,z:RASTER,d:d}}
// Wasser als wenige Sperrkreise: je Zelle Abstand zum Ufer, größte zuerst, bis alles gedeckt ist. Kein Kreis ragt aufs Land oder auf die Brücke.
function teich(ns){var w=ns.w,h=ns.h,z=ns.z,d=ns.d,A=new Float32Array(w*h),L=[],K=[],i,j,q,k;for(q=0;q<A.length;q++)A[q]=d[q]===1?99:0;
 function an(q,o,g){if(A[o]+g<A[q])A[q]=A[o]+g}
 for(j=0;j<h;j++)for(i=0;i<w;i++){q=j*w+i;if(!A[q])continue;if(i)an(q,q-1,1);if(j){an(q,q-w,1);if(i)an(q,q-w-1,1.41);if(i<w-1)an(q,q-w+1,1.41)}}
 for(j=h-1;j>=0;j--)for(i=w-1;i>=0;i--){q=j*w+i;if(!A[q])continue;if(i<w-1)an(q,q+1,1);if(j<h-1){an(q,q+w,1);if(i<w-1)an(q,q+w+1,1.41);if(i)an(q,q+w-1,1.41)}}
 for(j=16;j<82;j++)for(i=6;i<w-6;i++){q=j*w+i;if(A[q]>=1)L.push(q)}                                                            // nur Kampffläche mit Rand
 L.sort(function(a,b){return A[b]-A[a]||a-b});
 for(k=0;k<L.length;k++){q=L[k];var x=(q%w+.5)*z,y=((q/w|0)+.5)*z,r=Math.min(96,A[q]*z*.96-2),da=false;for(i=0;i<K.length&&!da;i++)da=Math.hypot(K[i][0]-x,K[i][1]-y)<K[i][2]-(r>14?5:-5);if(!da)K.push([x,y,Math.max(4,Math.round(r))])}
 return K}

// Lauf der Straße durchs Bild: kürzester Weg auf Straßenfeldern (Mitte bevorzugt) vom Feld an der Stelle zu den beiden Ausgängen, die am weitesten auseinander liegen
function strasse(R){if(!R.size)return[];var S=null,bd=1e9,NB=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-1,1],[1,-1]];
 R.forEach(function(f){var d=Math.hypot(f.px-MX,(f.py-MY)*2);if(d<bd){bd=d;S=f}});if(bd>420)return[];
 function nach(f,k){return R.get((f.x+NB[k][0])+','+(f.y+NB[k][1]))}
 R.forEach(function(f){var n=0;for(var k=0;k<8;k++)if(nach(f,k))n++;f.rand=8-n;f.d=1e9;f.v=null;f.zu=false});
 S.d=0;var Q=[S],E=[];while(Q.length){var m=0;for(var i=1;i<Q.length;i++)if(Q[i].d<Q[m].d)m=i;var f=Q[m];Q[m]=Q[Q.length-1];Q.pop();if(f.zu)continue;f.zu=true;if(f!==S)E.push(f);
  if(f.px<-60||f.px>W+60||f.py<-60||f.py>H+60)continue;for(var k=0;k<8;k++){var g=nach(f,k);if(!g||g.zu)continue;var c=f.d+(k<4?1:1.42)*(1+g.rand*.35);if(c<g.d){g.d=c;g.v=f;Q.push(g)}}}
 function pfad(f){var L=[];for(;f;f=f.v)L.push(f);return L.reverse()}
 function draussen(f){return f.px<6||f.px>W-6||f.py<6||f.py>H-6}
 var aus=E.filter(draussen);if(aus.length<2)aus=aus.concat(E.slice(-12));if(!aus.length)return[[S.px,S.py]];
 // Ausgänge nach Richtung ordnen: der nächste je Richtungsachtel, dann das Paar mit dem größten Winkel
 var AE={};aus.forEach(function(f){var w=Math.atan2((f.py-S.py)*2,f.px-S.px),a=Math.round(w/Math.PI*8);if(!AE[a]||f.d<AE[a].f.d)AE[a]={f:f,w:w}});
 var L=Object.keys(AE).map(function(k){return AE[k]}),best=null,bw=-1;for(i=0;i<L.length;i++)for(k=i+1;k<L.length;k++){var u=Math.abs(L[i].w-L[k].w);if(u>Math.PI)u=2*Math.PI-u;if(u>bw){bw=u;best=[L[i].f,L[k].f]}}
 var P=best&&bw>.6?pfad(best[0]).reverse().concat(pfad(best[1]).slice(1)):pfad(L[0].f),V=P.map(function(f){return[f.px,f.py]}),G=[];
 for(i=0;i<V.length;i++){var a=0,b=0,n=0,r=Math.min(3,i,V.length-1-i);for(k=-r;k<=r;k++){a+=V[i+k][0];b+=V[i+k][1];n++}G.push([Math.round(a/n),Math.round(b/n)])}
 if(G.length>1&&(G[0][0]-G[G.length-1][0]||G[0][1]-G[G.length-1][1])>0)G.reverse();return G}                                 // immer von links nach rechts

// ═══ 2. Kampfseite ═══
function zeit(uhr){if(uhr==='tag'||uhr==='abend'||uhr==='nacht')return uhr;if(root.AT3FANGPLATZ)return root.AT3FANGPLATZ.zeit(uhr);var h=(((+uhr||0)%12000+12000)%12000)/500;return h>=19.6||h<6.3?'nacht':h>=17?'abend':'tag'}   // wie fangplatz.js
function baue(a,uhr){if(!a||!a.dinge)return null;var b={};for(var k in a)if(k!=='art'&&k!=='id')b[k]=a[k];b.zeit=zeit(uhr);return b}
// Licht wie in fangplatz.js: dunkle Böden nachts weniger dunkel, damit man jede Figur sieht
function licht(b){if(b._l)return b._l;if(b.zeit==='tag')return b._l=[1,1,1];if(b.zeit==='abend')return b._l=[1.02,.85,.72];var T=b.bild,s=0,n=0;for(var q=0;q<T.length;q+=97){var c=T[q];s+=.299*(c&255)+.587*(c>>8&255)+.114*(c>>16&255);n++}
 var l=s/n,k=Math.max(.6,Math.min(.92,84/l));return b._l=[k*.8,k*.95,k*(l>150?1.08:1.14)]}
function hell(c,L){var r=(c&255)*L[0],g=(c>>8&255)*L[1],l=(c>>16&255)*L[2];return(0xff000000|((l>255?255:l|0)<<16)|((g>255?255:g|0)<<8)|(r>255?255:r|0))>>>0}
function jetzt(){return root.performance?root.performance.now():Date.now()}
function leinwand(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
function maler(b){var J=[],i=0,L=licht(b),halb,bild,B=b.w,Z=b.mass,ZE=12,tag=b.zeit==='tag';
 J.push(function(){halb=leinwand(B,ZE);halb.getContext('2d')},function(){bild=leinwand(W,H);bild.getContext('2d',{alpha:false})},function(){bild.getContext('2d').fillRect(0,0,1,1)});
 for(var y=0;y<b.h;y+=ZE)(function(y){J.push(function(){var n=Math.min(ZE,b.h-y),T=b.bild.slice(y*B,(y+n)*B);if(!tag)for(var q=0;q<T.length;q++)T[q]=hell(T[q],L);
  halb.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(T.buffer),B,n),0,0);var c=bild.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(halb,0,0,B,n,0,y*Z,B*Z,n*Z)})})(y);
 J.push(function(){M.bild=bild});
 var M={bild:null,fertig:false,laengster:0,anteil:function(){return i/J.length},schritt:function(ms){var t0=jetzt(),t=t0,u;while(i<J.length){J[i++]();u=jetzt();if(u-t>M.laengster)M.laengster=u-t;t=u;if(t-t0>=(ms==null?3:ms))break}return M.fertig=i>=J.length}};return M}

// Hindernisse: Stämme, Felsen und Bauten sperren (sprite), Büsche nur zum Durchscheinen (hp 0), Wasser als unsichtbare Kreise (none, wasser: true)
function hindernisse(b){var L=[];b.dinge.forEach(function(d,i){var fels=d.art==='fels-block'?FELSHOCH*b.mass/MASS:0;L.push({x:d.x,y:d.y-fels,r:d.r,type:'sprite',hp:d.r?9999:0,sid:i,bild:d.art,v:0});
  (d.kreise||[]).forEach(function(k){L.push({x:k[0],y:k[1],r:k[2],type:'none',hp:9999})})});
 b.wasser.forEach(function(k){L.push({x:k[0],y:k[1],r:k[2],type:'none',hp:9999,wasser:true})});return L}
function schieb(liste,a,rad){for(var i=0;i<liste.length;i++){var o=liste[i];if(!(o.hp>0)||!o.r)continue;var dx=a.x-o.x,dy=a.y-o.y,m=o.r+(rad||a.r||12);if(dx>=m||dx<=-m||dy>=m||dy<=-m)continue;var d=Math.hypot(dx,dy);if(d<m){if(d<.01){dx=1;dy=0;d=1}a.x=o.x+dx/d*m;a.y=o.y+dy/d*m}}return a}

function zeichner(b){var C=[],L=licht(b),Z=b.mass;
 return function(ctx,o,figuren){var e=b.dinge[o.sid];if(!e||o.type!=='sprite')return false;var x=e.bx*Z,y=e.by*Z,w=e.bw*Z,h=e.bh*Z,A=figuren||root.MG&&root.MG.s&&root.MG.s.battle&&root.MG.s.battle.actors||[];
  if(!A.some(function(a){var hoch=a.dog||a.bear||a.stier||a.katze?26:14;return a.y<o.y&&a.x>x-hoch&&a.x<x+w+hoch&&a.y>y+8&&a.y-70<y+h}))return false;
  if(!C[o.sid]){var c=C[o.sid]=leinwand(e.bw,e.bh),T=new Uint32Array(e.bw*e.bh),i,j,q;for(j=Math.max(0,-e.by);j<e.bh&&e.by+j<b.h;j++)for(i=Math.max(0,-e.bx);i<e.bw&&e.bx+i<b.w;i++){q=(e.by+j)*b.w+e.bx+i;if(b.wer[q]===o.sid+1)T[j*e.bw+i]=hell(b.bild[q],L)}
   c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(T.buffer),e.bw,e.bh),0,0)}
  ctx.save();ctx.globalAlpha*=.5;ctx.imageSmoothingEnabled=false;ctx.drawImage(C[o.sid],x,y,w,h);ctx.restore();return true}}

// ── Startplätze ──
var G=10,GB=(X1-X0)/G,GH=Math.floor((Y1-Y0)/G),MANN=15,WAGEN_R=26;               // Rechenraster, Platz für den größten Mann (Kreis 14)
function nassBei(b,x,y){var n=b.nass,i=x/n.z|0,j=y/n.z|0;return i>=0&&j>=0&&i<n.w&&j<n.h&&n.d[j*n.w+i]===1}
function zahl(v,s){return v==null?s:Array.isArray(v)?v.length:v|0}
// o: bande, gegner, wagen = Anzahl oder Liste; richtung = Laufrichtung der Opfer: Zahl (≥ 0 entlang weg, < 0 zurück) oder Weltrichtung [rx, ry] bzw. {rx, ry} aus wegposten.js ort().
// gespann (WL7) = [Länge quer, Länge in die Tiefe, wie eng höchstens]: große Gespanne, es stehen so viele da, wie auf die Straße passen; ohne Angabe wie WL1.
// Jeder Platz {x, y, a} (a = Blickrichtung im Bild), Wagen dazu r (Sperrkreis). seite = Straßenseite der Bande (1 rechts der Laufrichtung, −1 links).
function start(b,o){o=o||{};var nB=zahl(o.bande,10),nG=zahl(o.gegner,12),nW=zahl(o.wagen,0),S=hindernisse(b).filter(function(h){return h.hp>0&&h.r}),P=b.weg.slice(),i,j,k,q;
 if(P.length<2)P=[[X0,MY],[MX,MY],[X1,MY]];
 var ri=o.richtung,vor=1;if(typeof ri==='number')vor=ri<0?-1:1;else if(ri){var rx=ri.rx!=null?ri.rx:ri[0]||0,ry=ri.ry!=null?ri.ry:ri[1]||0,E=P[P.length-1];vor=(rx-ry)*2*(E[0]-P[0][0])+(rx+ry)*(E[1]-P[0][1])<0?-1:1}
 if(vor<0)P.reverse();
 // Straße in gleichmäßige Punkte (4 Bildpunkte), Mitte am nächsten zur Mitte der Kampffläche
 var L=[];for(i=1;i<P.length;i++){var a=P[i-1],c=P[i],l=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.max(1,Math.round(l/4));for(k=0;k<n;k++)L.push([a[0]+(c[0]-a[0])*k/n,a[1]+(c[1]-a[1])*k/n])}L.push(P[P.length-1]);
 var m=0,bd=1e9;L.forEach(function(p,i){var d=Math.hypot(p[0]-MX,p[1]-MY);if(d<bd){bd=d;m=i}});
 function tangente(i){var u=L[Math.max(0,i-6)],v=L[Math.min(L.length-1,i+6)],l=Math.hypot(v[0]-u[0],v[1]-u[1])||1;return[(v[0]-u[0])/l,(v[1]-u[1])/l]}
 var GL=o.gespann||[112,66,.5];function weit(p,q){return Math.hypot((p[0]-q[0])/GL[0],(p[1]-q[1])/GL[1])}                       // ein Gespann ist lang, wenn es quer fährt, und kurz, wenn es auf uns zukommt
 // Wagen hintereinander auf der Straße, der Zug um die Mitte; reicht die Straße im Bild nicht, rücken sie zusammen
 var wa=[];for(var eng=1;nW&&eng>GL[2]-.1;eng-=.1){wa=[];var letzt=null,IN=[];for(i=L.length-1;i>=0;i--){var p=L[i];if(p[0]<50||p[0]>W-50||p[1]<130||p[1]>H-30||nassBei(b,p[0],p[1]))continue;if(!letzt||weit(p,letzt)>=eng){IN.push(i);letzt=p}}
  if(IN.length<nW&&eng>GL[2])continue;var ab=0,be=1e9;for(k=0;k+nW<=IN.length;k++){var mi=Math.abs((IN[k]+IN[k+nW-1])/2-(m-14));if(mi<be){be=mi;ab=k}}IN.slice(ab,ab+nW).forEach(function(i){var t=tangente(i);wa.push({x:Math.round(L[i][0]),y:Math.round(L[i][1]),a:Math.atan2(t[1],t[0]),r:WAGEN_R})});break}
 // Freies Raster und Gebiete
 var N=GB*GH,frei=new Uint8Array(N),GEB=new Int16Array(N),geb=0,gr=[0];function gx(q){return X0+(q%GB+.5)*G}function gy(q){return Y0+((q/GB|0)+.5)*G}
 var D0=new Int16Array(N);function gebiete(){geb=0;D0.fill(-1);GEB.fill(0);for(q=0;q<N;q++){var x=gx(q),y=gy(q);frei[q]=x>=X0+MANN&&x<=X1-MANN&&y>=Y0+MANN&&y<=Y1-MANN&&!nassBei(b,x,y)&&!S.some(function(s){return Math.hypot(s.x-x,s.y-y)<s.r+MANN})&&!wa.some(function(s){return Math.hypot(s.x-x,s.y-y)<s.r+MANN})?1:0}
 for(q=0;q<N;q++)if(frei[q]&&D0[q]<0){D0[q]=0;var Q=flut([q],D0);geb++;gr[geb]=Q.length;Q.forEach(function(w){GEB[w]=geb})}}
 function flut(Q,D){for(var z=0;z<Q.length;z++){var q=Q[z],i=q%GB,j=q/GB|0;[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(e){var u=i+e[0],v=j+e[1],w=v*GB+u;if(u<0||v<0||u>=GB||v>=GH||!frei[w]||D[w]>=0)return;D[w]=D[q]+1;Q.push(w)})}return Q}
 gebiete();
 // Abstand und Seite zur Straße je Zelle
 var AB=new Float32Array(N),SE=new Int8Array(N),LG=new Int16Array(N);for(q=0;q<N;q++){var d=1e9,f=0;for(i=0;i<L.length;i+=3){var e=Math.hypot(L[i][0]-gx(q),L[i][1]-gy(q));if(e<d){d=e;f=i}}var t=tangente(f);AB[q]=d;LG[q]=f;SE[q]=t[0]*(gy(q)-L[f][1])-t[1]*(gx(q)-L[f][0])>=0?1:-1}
 function waehle(n,abst,ok,wert,schon){var K=[],aus=[];for(var q=0;q<N;q++)if(frei[q]&&ok(q))K.push([wert(q),q]);K.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});
  for(var k=0;k<K.length&&aus.length<n;k++){var x=gx(K[k][1]),y=gy(K[k][1]);if(aus.concat(schon||[]).some(function(p){return Math.hypot(p.x-x,(p.y-y)*1.25)<abst}))continue;aus.push({x:x,y:y,q:K[k][1]})}return aus}
 var vorn=wa.length?wa[0]:null,mitte=wa.length?{x:wa.reduce(function(s,w){return s+w.x},0)/wa.length,y:wa.reduce(function(s,w){return s+w.y},0)/wa.length}:{x:L[m][0],y:L[m][1]};
 mitte.x=Math.max(X0+120,Math.min(X1-120,mitte.x));mitte.y=Math.max(Y0+70,Math.min(Y1-70,mitte.y));
 // Beide Straßenseiten und alle Gebiete versuchen; es gewinnt die Lage mit den meisten Plätzen, danach die mit den geradesten Wegen zum Gegner
 function lage(g,s){function wertG(q){return Math.hypot(gx(q)-mitte.x,(gy(q)-mitte.y)*1.3)+AB[q]*2.2+(wa.length&&SE[q]!==s?26:0)}
  var ge=[],br;for(br=46;br<=130&&ge.length<nG;br+=21)ge=waehle(nG,br<50?56:br<70?48:br<100?39:31,function(q){return GEB[q]===g&&AB[q]<br},wertG);if(!ge.length)return null;
  var D=new Int16Array(N).fill(-1);D[ge[0].q]=0;flut([ge[0].q],D);var ba=[],stu=[[1,105,215,125,50],[1,105,230,125,41],[1,95,300,115,34],[0,85,420,105,31],[0,70,900,85,29]];
  for(var u=0;u<stu.length&&ba.length<nB;u++)(function(z){ba=waehle(nB,z[4],function(q){return D[q]>=0&&AB[q]>=(z[0]?z[1]-25:0)&&AB[q]<=z[2]&&(!z[0]||SE[q]===s)&&ge.every(function(p){return Math.hypot(p.x-gx(q),p.y-gy(q))>=z[3]})},function(q){return Math.abs(D[q]*G-170)*.8+Math.hypot(gx(q)-mitte.x,gy(q)-mitte.y)*.7},ge);ba.stufe=u})(stu[u]);
  var um=0;ba.forEach(function(p){var l=1e9;ge.forEach(function(e){l=Math.min(l,Math.hypot(e.x-p.x,e.y-p.y))});um+=D[p.q]*G/(l*1.27)});
  return{ge:ge,ba:ba,s:s,wert:(ge.length+ba.length)*1000-(ba.stufe||0)*150-um/(ba.length||1)*60+gr[g]*.01}}
 var best=null;for(k=1;k<=geb;k++)if(gr[k]>=12)[1,-1].forEach(function(s){var l=lage(k,s);if(l&&(!best||l.wert>best.wert))best=l});
 // Schmaler Damm, kein Straßenrand (Weg durch einen See): die Bande versperrt vorn die Straße, davor die Opfer, dahinter der Zug; was nicht mehr ins Bild passt, steht dahinter
 if(!best||best.ge.length+best.ba.length<nG+nB){var DA=damm();if(DA&&(!best||DA.ge.length+DA.ba.length>best.ge.length+best.ba.length)){best=DA;wa=DA.wa;vorn=wa[0]||null}}
 function damm(){var i0=-1,i1=-1,k,b2=null,alt=wa;for(k=0;k<L.length;k++){var p=L[k];if(p[0]<X0+MANN||p[0]>X1-MANN||p[1]<Y0+MANN||p[1]>Y1-MANN)continue;if(i0<0)i0=k;i1=k}if(i0<0)return null;
  [.3,.2,.1,0].some(function(an){var iv=nW?Math.round(i0+(i1-i0)*an):i0,W2=[],k=iv,z,t0=tangente(0),letzt=null;
   for(z=0;W2.length<nW&&z<4000;z++,k--){var p=k>=0?L[k]:[L[0][0]+t0[0]*k*4,L[0][1]+t0[1]*k*4];if(letzt&&weit(p,letzt)<.8)continue;var t=tangente(Math.max(0,k));W2.push({x:Math.round(p[0]),y:Math.round(p[1]),a:Math.atan2(t[1],t[0]),r:WAGEN_R});letzt=p}
   wa=W2;gebiete();for(var g=1;g<=geb;g++){if(gr[g]<12)continue;var ge=waehle(nG,29,function(q){return GEB[q]===g&&AB[q]<70&&LG[q]>=iv},function(q){return LG[q]});if(!ge.length)continue;var sp=0;ge.forEach(function(p){sp=Math.max(sp,LG[p.q])});
    var ba=waehle(nB,28,function(q){return GEB[q]===g&&LG[q]>sp+20&&ge.every(function(p){return Math.hypot(p.x-gx(q),p.y-gy(q))>=85})},function(q){return LG[q]+AB[q]*.02},ge);if(!b2||ge.length+ba.length>b2.ge.length+b2.ba.length)b2={ge:ge,ba:ba,s:1,wa:W2,wert:0}}
   return b2&&b2.ge.length+b2.ba.length>=nG+nB});wa=alt;gebiete();return b2}
 if(!best)best={ge:[],ba:[],s:1};
 var kopf=function(l){return l.length?{x:l.reduce(function(s,p){return s+p.x},0)/l.length,y:l.reduce(function(s,p){return s+p.y},0)/l.length}:{x:MX,y:MY}},kB=kopf(best.ba),kG=kopf(best.ge);
 // Anführer zuerst: der Gegner an der Spitze des Zugs, bei der Bande der nächste am Feind
 if(vorn)best.ge.sort(function(p,q){return Math.hypot(p.x-vorn.x,p.y-vorn.y)-Math.hypot(q.x-vorn.x,q.y-vorn.y)});
 function blick(L,z){return L.map(function(p){return{x:p.x,y:p.y,a:Math.atan2(z.y-p.y,z.x-p.x)}})}
 var tm=tangente(m);return{bande:blick(best.ba,kG),gegner:best.ge.map(function(p){var t=tangente(LG[p.q]);return{x:p.x,y:p.y,a:Math.atan2(t[1],t[0])}}),wagen:wa,seite:best.s,richtung:Math.atan2(tm[1],tm[0])}}

var WP={AUS:AUS,W:W,H:H,MASS:MASS,KREIS:KREIS,FLAECHE:[X0,Y0,X1,Y1],MITTE:[MX,MY],auftrag:auftrag,baue:baue,zeit:zeit,maler:maler,hindernisse:hindernisse,schieb:schieb,zeichner:zeichner,start:start,nassBei:nassBei};
root.AT3WEGPLATZ=WP;if(typeof module!=='undefined'&&module.exports)module.exports=WP;
})(typeof self!=='undefined'?self:typeof globalThis!=='undefined'?globalThis:this);
