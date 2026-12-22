// WAS DIE DATEI TUT: Schicht „Trade routes“ auf der Weltkarte (AT3 Schritt N15d1). Zeigt in den Fernstufen (⅟16–⅟2048) die Händler, die gerade unterwegs sind,
// als Linien zwischen Abfahrts- und Zielort: Breite nach Menge, Farbe nach der Warengruppe mit der größten Menge, Pfeil zum Ziel; Antippen einer Linie zeigt
// die Ladungen und Händler dieser Strecke. Doppelte Datei:
//  · Marktkern (marktkern.js, eigener Hintergrundkern oder eingebettet im Bildkern): routen(H, MD, pkt, box, WX, max) fasst die Unterwegs-Liste der Händler
//    (handel.js H.an, Einträge [nach, Gruppe, Menge, Zoll, Schlüssel, Abfahrt, von]) je Strecke zusammen und gibt die größten Strecken im Ausschnitt zurück;
//    route(H, MD, von, nach, T) nennt die Händler einer Strecke. Reine Rechnung, ändert nichts, nichts gespeichert.
//  · Hauptkern (spiel.js lädt die Datei): start(o) setzt den Knopf „Trade routes“ neben „Markets“; malen(api, …) zeichnet die Linien (Haken in weltkarte.js),
//    tipp(x, y) findet die Linie unter dem Finger. Eine Frage zur Zeit, nur wenn die Hand ruht, neu bei anderem Ausschnitt oder neuem Spieltag.
// Kosten: Marktkern je Frage einmal über alle Unterwegs-Einträge (Seed 563520 rund 40.000, ≈ 3 ms), Hauptkern je Bild höchstens RMAX Linien (≈ 0,2 ms).
// Zahlen (RMAX, Breiten) sind Vorschläge (Regel 11). Notausschalter ?n15d1=0 (kein Knopf, keine Frage).
(function(root){
'use strict';
var RST=15, RMAX=200, AN=7;
// ── Marktkern ──
function zuFeld(x,WX){x%=WX;return x<0?x+WX:x}
function routen(H,MD,pkt,box,WX,max){max=Math.max(1,Math.min(400,max|0||RMAX));var S=new Map(),bx0=box[0],by0=box[1],bx1=box[2],by1=box[3],cx=(bx0+bx1)/2,n=H.n;
 H.an.forEach(function(L){for(var x=0;x<L.length;x+=AN){var m=L[x+2];if(!(m>0)||L[x+4]===-1)continue;var nach=L[x],von=L[x+6];if(von<0||nach<0||von>=n||nach>=n||von===nach)continue;
  var key=von*n+nach,e=S.get(key);if(!e){e={von:von,nach:nach,m:0,z:0,g:new Float64Array(MD.NG),h:new Set()};S.set(key,e)}e.m+=m;e.z+=L[x+3]>0?L[x+3]:0;e.g[L[x+1]]+=m;e.h.add(L[x+4]+':'+L[x+5])}});
 var R=[];S.forEach(function(e){var P=pkt(e.von),xv=P[2*e.von],yv=P[2*e.von+1],P2=pkt(e.nach),xn=P2[2*e.nach],yn=P2[2*e.nach+1];if(xv!==xv||xn!==xn)return;
  var dx=zuFeld(xn-xv+WX/2,WX)-WX/2;xv+=Math.round((cx-xv)/WX)*WX;var xa=Math.min(xv,xv+dx),xb=Math.max(xv,xv+dx),ya=Math.min(yv,yn),yb=Math.max(yv,yn);
  if(xb<bx0||xa>bx1||yb<by0||ya>by1)return;e.xv=xv;e.yv=yv;e.xn=xv+dx;e.yn=yn;R.push(e)});
 R.sort(function(a,b){return b.m-a.m||a.von-b.von||a.nach-b.nach});var A=[],G=MD.NG;
 for(var i=0;i<R.length&&i<max;i++){var e=R[i],t=[-1,0,-1,0,-1,0];for(var q=0;q<G;q++){var v=e.g[q];if(!(v>0))continue;
   for(var j=0;j<6;j+=2)if(v>t[j+1]){t.splice(j,0,q,v);t.length=6;break}}
  A.push(e.von,e.nach,Math.round(e.xv),Math.round(e.yv),Math.round(e.xn),Math.round(e.yn),Math.round(e.m),t[0],Math.round(t[1]),t[2],Math.round(t[3]),t[4],Math.round(t[5]),e.h.size,Math.round(e.z*10)/10)}
 return{l:A,n:R.length,gr:MD.GR.map(function(g){return g.id})}}
// Händler einer Strecke: je Händler (Schlüssel und Abfahrt) Waren, Menge, Zoll und Ankunftstag; höchstens 12, die größten zuerst
function route(H,MD,von,nach,T){var B=new Map();H.an.forEach(function(L,ad){for(var x=0;x<L.length;x+=AN){if(L[x]!==nach||L[x+6]!==von||!(L[x+2]>0)||L[x+4]===-1)continue;
  var k=L[x+4]+':'+L[x+5],b=B.get(k);if(!b){b={an:ad,m:0,z:0,w:[]};B.set(k,b)}b.m+=L[x+2];b.z+=L[x+3]>0?L[x+3]:0;b.w.push([MD.GR[L[x+1]].id,Math.round(L[x+2])])}});
 var R=[];B.forEach(function(b){b.w.sort(function(a,c){return c[1]-a[1]});R.push({tage:Math.max(0,b.an-T),m:Math.round(b.m),zoll:Math.round(b.z*10)/10,waren:b.w})});
 R.sort(function(a,b){return b.m-a.m||a.tage-b.tage});return{n:R.length,h:R.slice(0,12)}}

// ── Hauptkern ──
var FARBEN={raw:'#8c8478','crops':'#c8b040',animals:'#9a5a30',intermediate:'#b08858',food:'#7aa63c',drink:'#3c7cb4',clothing:'#b45ab4',household:'#c87c3c',
 luxury:'#e8c040','vice':'#7c3ca0','arena-supplies':'#c83c2c',arms:'#5c6c7c'};
var O=null, AN_=false, LISTE=null, GR=[], frageAus=false, letzt=null, LEG=null, LEGK='', PF=null, TREF=[], sel=null, NOTAUS=false;
function farbe(id){if(PF&&PF[id])return PF[id];var h=FARBEN[id]||'#a89878',v=parseInt(h.slice(1),16),r=v>>16,gg=(v>>8)&255,bb=v&255,P=typeof window!=='undefined'&&window.AT3_64;
 if(P){try{var f=P.farbe(P.PALETTEN[P.PALETTE].farben[P.naechste(r,gg,bb,P.PALETTE)]);r=f[0];gg=f[1];bb=f[2]}catch(x){}}(PF||(PF={}))[id]='rgb('+r+','+gg+','+bb+')';return PF[id]}
function breite(m){return Math.max(2,Math.min(10,Math.round(1.5+Math.sqrt(m)/7)))}
// Ausschnitt in Feldern wie namenFrage in weltkarte.js, mit Rand
function ausschnitt(CX,CY,hb,hh){var x0=1e18,x1=-1e18,y0=1e18,y1=-1e18,ex=[-1,1,1,-1],ey=[-1,-1,1,1];
 for(var i=0;i<4;i++){var a=(CX+ex[i]*hb)/32,b=(CY+ey[i]*hh)/16,wx=(a+b)/2,wy=(b-a)/2;if(wx<x0)x0=wx;if(wx>x1)x1=wx;if(wy<y0)y0=wy;if(wy>y1)y1=wy}return[x0,y0,x1,y1]}
function fragen(api,box,lod){var w=(box[2]-box[0])*.3,h=(box[3]-box[1])*.3,B=[box[0]-w,box[1]-h,box[2]+w,box[3]+h],tag=api.tag(),q={box:B,lod:lod,tag:tag,t:performance.now()};frageAus=true;api.M.hwegeFragen=(api.M.hwegeFragen|0)+1;var tq=performance.now();
 api.frage({art:'routen',box:B,max:RMAX}).then(function(a){frageAus=false;var r=a&&a.routen;api.M.hwegeAntwortMs=performance.now()-tq;
  if(!r){setTimeout(api.plan,1500);return}letzt=q;LISTE=r.l;GR=r.gr||GR;api.M.hwegeRouten=r.n;api.M.hwegeTag=a.tag;legende(api);api.plan()},function(){frageAus=false})}
function innen(b,B){return b[0]>=B[0]&&b[2]<=B[2]&&b[1]>=B[1]&&b[3]<=B[3]}
// Legende unten links: die Warengruppen der gezeigten Strecken nach Menge (höchstens 6), einmal vorgezeichnet
function legende(api){var S={};for(var i=0;LISTE&&i<LISTE.length;i+=RST){var g=LISTE[i+7];if(g>=0)S[g]=(S[g]||0)+LISTE[i+6]}
 var K=Object.keys(S).sort(function(a,b){return S[b]-S[a]}).slice(0,6),key=K.join(',');if(key===LEGK)return;LEGK=key;if(!K.length){LEG=null;return}
 var T=O&&O.T||{},c=document.createElement('canvas'),q=c.getContext('2d'),fn='13px "AT3 Text",ui-monospace,monospace';q.font=fn;
 var Z=K.map(function(g){var id=GR[g];return{id:id,t:T['kurz.'+id]||id}}),bw=Math.max.apply(null,Z.map(function(z){return Math.ceil(q.measureText(z.t).width)}))+30,lh=16;
 c.width=bw;c.height=Z.length*lh+8;q.fillStyle='#e8d8b0';q.fillRect(0,0,c.width,c.height);q.strokeStyle='#3a2410';q.lineWidth=2;q.strokeRect(1,1,c.width-2,c.height-2);
 q.font=fn;q.textBaseline='middle';Z.forEach(function(z,j){var y=4+j*lh+lh/2;q.fillStyle=farbe(z.id);q.fillRect(6,Math.round(y-3),14,6);q.fillStyle='#2a1808';q.fillText(z.t,24,Math.round(y)+1)});LEG=c}
// sichtbarer Teil [t0, t1] einer Strecke im Bild (Liang-Barsky), null wenn ganz draußen
var PFEIL_PX=130;function clip(x,y,dx,dy,W,H){var t0=0,t1=1,P=[-dx,dx,-dy,dy],Q=[x,W-x,y,H-y];for(var i=0;i<4;i++){if(P[i]===0){if(Q[i]<0)return null;continue}var r=Q[i]/P[i];if(P[i]<0){if(r>t1)return null;if(r>t0)t0=r}else{if(r<t0)return null;if(r<t1)t1=r}}return[t0,t1]}
function pfeil(g,x,y,ux,uy,s){g.beginPath();g.moveTo(x+ux*s,y+uy*s);g.lineTo(x-ux*s*.6-uy*s*.7,y-uy*s*.6+ux*s*.7);g.lineTo(x-ux*s*.6+uy*s*.7,y-uy*s*.6-ux*s*.7);g.closePath();g.fill()}
function malen(api,CX,CY,Z,W,H,lod,ruht,hb,hh){if(!AN_||NOTAUS)return;api.M.hwegeBilder=(api.M.hwegeBilder|0)+1;var t0=performance.now(),g=api.g,box=ausschnitt(CX,CY,hb,hh);
 if(ruht&&!frageAus&&(!letzt||letzt.lod!==lod||letzt.tag!==api.tag()||!innen(box,letzt.box)))fragen(api,box,lod);else if(!ruht&&(!letzt||!innen(box,letzt.box)))setTimeout(api.plan,260);
 TREF.length=0;if(!LISTE||!LISTE.length){api.M.hwegeLinien=0;return}var WX=api.WX,cx=api.cam.x,n=0,dop={};
 for(var i=0;i<LISTE.length;i+=RST)dop[LISTE[i]+':'+LISTE[i+1]]=1;
 g.save();g.lineCap='butt';
 for(i=LISTE.length-RST;i>=0;i-=RST){var xv=LISTE[i+2],sh=Math.round((cx-xv)/WX)*WX,X1=xv+sh,Y1=LISTE[i+3],X2=LISTE[i+4]+sh,Y2=LISTE[i+5];
  var ax=((X1-Y1)*32-CX)/Z+W/2,ay=((X1+Y1)*16-CY)/Z+H/2,bx=((X2-Y2)*32-CX)/Z+W/2,by=((X2+Y2)*16-CY)/Z+H/2,dx=bx-ax,dy=by-ay,l=Math.sqrt(dx*dx+dy*dy);
  if(l<4)continue;if(Math.max(ax,bx)<-20||Math.min(ax,bx)>W+20||Math.max(ay,by)<-20||Math.min(ay,by)>H+20)continue;
  var ux=dx/l,uy=dy/l,w=breite(LISTE[i+6]),gid=GR[LISTE[i+7]],o=dop[LISTE[i+1]+':'+LISTE[i]]?w/2+1:0;   // Gegenrichtung vorhanden: beide Linien zur Seite
  ax-=uy*o;ay+=ux*o;bx-=uy*o;by+=ux*o;var f=farbe(gid),ist=sel&&sel.von===LISTE[i]&&sel.nach===LISTE[i+1],tc=clip(ax,ay,dx,dy,W,H);if(!tc)continue;
  var ca=Math.max(0,tc[0]-12/l),cb=Math.min(1,tc[1]+12/l),sx=ax+dx*ca,sy=ay+dy*ca,ex=ax+dx*cb,ey=ay+dy*cb;   // nur das sichtbare Stück zeichnen
  g.strokeStyle=ist?'#f4e8c0':'#2a1808';g.lineWidth=w+(ist?4:2);g.beginPath();g.moveTo(sx,sy);g.lineTo(ex,ey);g.stroke();
  g.strokeStyle=f;g.lineWidth=w;g.beginPath();g.moveTo(sx,sy);g.lineTo(ex,ey);g.stroke();
  {var s=Math.max(5,w+3),abst=PFEIL_PX/l,u=tc[0]+abst/2,k=0;if(tc[1]-tc[0]<abst)u=(tc[0]+tc[1])/2;   // Pfeile im sichtbaren Stück, alle PFEIL_PX
   for(;u<=tc[1]&&k<6;u+=abst,k++){var px=ax+dx*u,py=ay+dy*u;g.fillStyle='#2a1808';pfeil(g,px,py,ux,uy,s+1.5);g.fillStyle=f;pfeil(g,px,py,ux,uy,s)}}
  TREF.push(ax,ay,bx,by,w,i);n++}
 g.restore();if(LEG)g.drawImage(LEG,6,6);   // Legende oben links (unten links liegen die Knöpfe)
 api.M.hwegeLinien=n;var ms=performance.now()-t0;api.M.hwegeMs=ms;if(ms>(api.M.maxHwegeMs||0))api.M.maxHwegeMs=ms}
// ── GK42: dieselbe Schicht auf der neuen Weltkarte (?gk=1). Statt gerader Linien von Ort zu Ort laufen die Waren über die gemalten Straßen und Seewege: Jede Strecke nimmt die kürzeste
// Route im Straßennetz (gk/reisende.js weg), Ladungen auf derselben Straße zählen zusammen. Breite nach Menge, Farbe nach der größten Warengruppe, Pfeil in die Richtung mit mehr Menge.
// Eine angetippte Strecke leuchtet von Anfang bis Ende. Routen und Läufe entstehen in Zeitanteilen (HAPPEN ms je Bild), das fertige Bild liegt auf einer Folie und wird nur bei neuer Lage neu gezogen.
var HAPPEN=4, KMAX=260, GKF=null, LEGY=6, GKN=null, GKT=[], LV=0;
function gkFluss(R){if(!GKN||GKN.L!==LISTE||GKN.e!==R.enden())GKN={L:LISTE,e:R.enden(),i:0,K:new Map(),W:[],v:++LV,neu:true};var N=GKN,t0=performance.now();
 for(;N.i<LISTE.length&&performance.now()-t0<HAPPEN;N.i+=RST){var i=N.i,w=R.weg(LISTE[i],LISTE[i+1]);N.W[i]=w;if(!w)continue;var m=LISTE[i+6];
  for(var j=0;j<w.length;j++){var k=w[j][0],e=N.K.get(k);if(!e)N.K.set(k,e={k:k,m:0,vor:0,g:{},r:[]});e.m+=m;e.vor+=w[j][1]?m:-m;for(var q=7;q<13;q+=2)if(LISTE[i+q]>=0)e.g[LISTE[i+q]]=(e.g[LISTE[i+q]]||0)+LISTE[i+q+1];e.r.push(i)}N.neu=true}
 if(N.neu){N.neu=false;N.v=++LV;N.S=Array.from(N.K.values()).sort(function(a,b){return b.m-a.m||a.k-b.k})}return N}
function gkGruppe(e){var b=-1,m=-1;for(var g in e.g)if(e.g[g]>m){m=e.g[g];b=+g}return GR[b]}
// Lauf im Bild, ausgedünnt auf rund 3 Punkte Abstand; Teile außerhalb fallen weg: [[x, y, …], …]
function gkZug(K,l,rand){var Z=K.lage.k.z,ab=3/Z,A=[],P=null,s=-1,n=l.s.length,vor=null;for(var i=0;i<n;i++){if(i&&i<n-1&&l.s[i]-s<ab)continue;s=l.s[i];if((l.s0!=null)&&(s<l.s0-ab||s>l.s1+ab)){P=null;vor=null;continue}
  var p=K.lage.aufZ(l.x[i],l.y[i]);if(!p){P=null;vor=null;continue}var drin=p[0]>-rand&&p[1]>-rand&&p[0]<K.B+rand&&p[1]<K.H+rand;if(drin){if(!P){P=vor?[vor[0],vor[1]]:[];A.push(P)}P.push(p[0],p[1])}else{if(P)P.push(p[0],p[1]);P=null}vor=p}return A}
function malenGK(api,K,lod,ruht){GKT=[];if(!AN_||NOTAUS)return;var R=K.reisende;if(!R||!R.bereit()){setTimeout(api.plan,200);return}var t0=performance.now(),M_=api.M,B=R.kasten(.5);if(!B)return;M_.hwegeBilder=(M_.hwegeBilder|0)+1;
 var F=1024,box=[B[0]*F,B[1]*F,B[2]*F,B[3]*F];if(ruht&&!frageAus&&(!letzt||letzt.lod!==lod||letzt.tag!==api.tag()||!innen(box,letzt.box)||M_.hwegeTag!==api.tag()&&performance.now()-letzt.t>1500))fragen(api,box,lod);else if(!ruht&&(!letzt||!innen(box,letzt.box)))setTimeout(api.plan,260);      // der Markt rechnet den neuen Tag erst: später noch einmal fragen
 if(!LISTE||!LISTE.length){R.leer(0);M_.hwegeLinien=0;if(M_.hwegeTag!==api.tag())setTimeout(api.plan,1600);return}var N=gkFluss(R),offen=N.i<LISTE.length,k0=K.lage.k,key=[k0.x,k0.y,k0.z,K.B,K.H,LEGK,N.v,sel?sel.von+':'+sel.nach:''].join();
 var EB=R.ebene(0);GKF=EB.c;
 if(GKF.key!==key||GKF.offen){R.leer(0);EB.voll=true;GKF.key=key;GKF.offen=false;GKF.T=[];var g=EB.g,wahl={};g.setTransform(K.dpr,0,0,K.dpr,0,0);g.lineCap=g.lineJoin='round';
  if(sel)for(var i=0;i<LISTE.length;i+=RST)if(LISTE[i]===sel.von&&LISTE[i+1]===sel.nach&&N.W[i])N.W[i].forEach(function(e){wahl[e[0]]=1});
  var S=N.S||[],D=[],t1=performance.now();for(var j=0;j<S.length&&D.length<KMAX;j++){var E=R.eck(S[j].k),x=k0.x+(((E[0]-k0.x+300)%600+600)%600-300),r=E[4];if(x-r>B[2]||x+r<B[0]||E[1]-r>B[3]||E[1]+r<B[1])continue;
   if(!R.hat(S[j].k)&&performance.now()-t1>HAPPEN){GKF.offen=true;continue}var l=R.lauf(S[j].k);if(!l)continue;var z=gkZug(K,l,30);if(z.length)D.push([S[j],z,l])}
  D.reverse().sort(function(a,b){return(wahl[a[0].k]|0)-(wahl[b[0].k]|0)});
  function zieh(z){g.beginPath();z.forEach(function(P){g.moveTo(P[0],P[1]);for(var q=2;q<P.length;q+=2)g.lineTo(P[q],P[q+1])});g.stroke()}
  [0,1].forEach(function(lage){D.forEach(function(d){var w=breite(d[0].m),ist=wahl[d[0].k];g.strokeStyle=lage?farbe(gkGruppe(d[0])):ist?'#fff2b0':'#2a1808';g.lineWidth=lage?w:w+(ist?5:2);zieh(d[1])})});
  D.forEach(function(d){var fa=farbe(gkGruppe(d[0])),w=breite(d[0].m),s=Math.max(5,w+3),v=d[0].vor>=0?1:-1;d[1].forEach(function(P){var a=0,ziel=PFEIL_PX/2,L=0,q;for(q=2;q<P.length;q+=2)L+=Math.hypot(P[q]-P[q-2],P[q+1]-P[q-1]);if(L<34)return;if(L<PFEIL_PX)ziel=L/2;
   for(q=2;q<P.length;q+=2){var dx=P[q]-P[q-2],dy=P[q+1]-P[q-1],l=Math.hypot(dx,dy);while(l&&a+l>=ziel){var t=(ziel-a)/l,x=P[q-2]+dx*t,y=P[q-1]+dy*t;g.fillStyle='#2a1808';pfeil(g,x,y,dx/l*v,dy/l*v,s+1.5);g.fillStyle=fa;pfeil(g,x,y,dx/l*v,dy/l*v,s);ziel+=PFEIL_PX}a+=l}});GKF.T.push([d[1],w,d[0]])});M_.hwegeLinien=D.length;
  if(LEG){LEGY=6;var r0=K.cv.getBoundingClientRect();(K.o.knoepfe?K.o.knoepfe():[]).forEach(function(b){var r=b.getBoundingClientRect();if(r.width&&r.left-r0.left<LEG.width+12&&r.top-r0.top<LEGY+LEG.height)LEGY=Math.max(LEGY,r.bottom-r0.top+8)});g.imageSmoothingEnabled=false;g.drawImage(LEG,6,LEGY)}}      // Legende oben links, unter den Knöpfen
 GKT=GKF.T;if(offen||GKF.offen)setTimeout(api.plan,30);var ms=performance.now()-t0;M_.hwegeMs=ms;if(ms>(M_.maxHwegeMs||0))M_.maxHwegeMs=ms}
// Handelsweg unter dem Finger (CSS-Punkte): die Straße, darauf die größte Strecke; noch einmal getippt die nächstgrößte
function tippGK(px,py){if(!AN_||!GKT.length||!LISTE)return false;var b=null,bd=9;GKT.forEach(function(e){e[0].forEach(function(P){for(var q=2;q<P.length;q+=2){var ax=P[q-2],ay=P[q-1],dx=P[q]-ax,dy=P[q+1]-ay,l=dx*dx+dy*dy,u=l?Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/l)):0,d=Math.hypot(ax+u*dx-px,ay+u*dy-py)-e[1]/2;if(d<bd){bd=d;b=e[2]}}})});
 if(!b)return false;var r=b.r.slice().sort(function(x,y){return LISTE[y+6]-LISTE[x+6]||x-y}),n=0;if(sel)r.forEach(function(i,j){if(LISTE[i]===sel.von&&LISTE[i+1]===sel.nach)n=(j+1)%r.length});var i=r[n];sel={von:LISTE[i],nach:LISTE[i+1]};if(O&&O.api)O.api.plan();if(O&&O.beiRoute)O.beiRoute(zeile(i));return true}
// Linie unter dem Finger (Bildpunkte der Karte): die nächste innerhalb Breite/2 + 8
function tipp(px,py){if(!AN_||!TREF.length||!LISTE)return false;var best=-1,bd=1e9;
 for(var j=0;j<TREF.length;j+=6){var ax=TREF[j],ay=TREF[j+1],dx=TREF[j+2]-ax,dy=TREF[j+3]-ay,q=dx*dx+dy*dy,u=q?Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/q)):0,
  ex=ax+u*dx-px,ey=ay+u*dy-py,d=Math.sqrt(ex*ex+ey*ey)-TREF[j+4]/2;if(d<8&&d<bd){bd=d;best=TREF[j+5]}}
 if(best<0)return false;var i=best;sel={von:LISTE[i],nach:LISTE[i+1]};if(O&&O.api)O.api.plan();if(O&&O.beiRoute)O.beiRoute(zeile(i));return true}
function zeile(i){var w=[];for(var j=7;j<13;j+=2)if(LISTE[i+j]>=0)w.push({id:GR[LISTE[i+j]],m:LISTE[i+j+1]});
 return{von:LISTE[i],nach:LISTE[i+1],m:LISTE[i+6],haendler:LISTE[i+13],zoll:LISTE[i+14],waren:w}}
// Knopf und Anschluss. o = {karte, knopfNach, text(k, w), T: {kurz.<Gruppe>}, beiRoute(r), speicher}
function start(o){NOTAUS=/[?&]n15d1=0/.test((typeof location!=='undefined'&&location.search)||'');O=o;var K=o.karte;
 if(NOTAUS||!K||!K.handelswege||!K.handelswegeGeht)return null;var k=document.createElement('button');k.id='hwegeKnopf';k.className='knopf klein';k.textContent=o.text('hwege.knopf');
 k.hidden=!!(o.knopfNach&&o.knopfNach.hidden&&!o.knopfNach.dataset.aus);if(o.knopfNach&&o.knopfNach.parentNode)o.knopfNach.parentNode.insertBefore(k,o.knopfNach.nextSibling);
 try{AN_=localStorage.getItem('at3.hwege')==='1'}catch(x){}O.api=K.handelswege(M);
 function setz(an){AN_=!!an;if(!AN_){sel=null;TREF.length=0;if(O.api)O.api.M.hwegeLinien=0}k.setAttribute('aria-pressed',AN_?'true':'false');try{localStorage.setItem('at3.hwege',AN_?'1':'0')}catch(x){}if(O.api)O.api.plan()}
 setz(AN_);k.onclick=function(){setz(!AN_)};return k}
var M={malenGK:malenGK,tippGK:tippGK,gk:function(){return GKN&&{fertig:!LISTE||GKN.i>=LISTE.length,fluss:GKN.S,wege:GKN.W,im:GKT}},clip:clip,RST:RST,RMAX:RMAX,routen:routen,route:route,start:start,malen:malen,tipp:tipp,breite:breite,farbe:farbe,
 an:function(){return AN_},api:function(){return O&&O.api},treffer:function(){return TREF.slice()},liste:function(){return LISTE},auswahl:function(){return sel},setzAn:function(a){AN_=!!a}};
root.AT3HWEGE=M;if(typeof module!=='undefined'&&module.exports)module.exports=M;
})(typeof self!=='undefined'?self:this);
