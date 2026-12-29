// WAS DIE DATEI TUT: Hinterhalt auf der Weltkarte platzieren und sehen (AT3 Schritt WL6, WEGELAGERER_FAHRPLAN.md). Doppelte Datei:
//  · Weltkern (gladiatoren.js daten, Frage {wlKarte:{was}}): strassen (Läufe der Landstraßen im Ausschnitt), karren (Karren am Tag je Straße, in Häppchen), pruefe (Straße unter dem
//    Finger, Absage, Untergrund, Weg), verkehr (Vorschau in Häppchen), naechste (nächste Straße mit Karren), leute (wer frei ist), lage (Zeugen und Soldaten für die nächsten Ticks), lager (Laufrichtung am Versteck).
//    Reine Fragen: ändern nichts am Spielstand. Kein Ruf rechnet länger als rund HAPPEN ms (Ausnahme: ein einzelner Ort, eine einzelne Prüfung).
//  · Hauptkern (weltkarte.js lädt die Datei und ruft malen, tipp): Knopf „Set an ambush“, Straßen, Nadel, Tafel mit Vorschau und Auswahl der Bande, danach Bande, Versteck, Zeuge, Soldaten.
// Finger: Die Karte kennt den Lauf jeder Straße im Bild und schnappt auf die nächste (FINGER Bildschirmpunkte); eine goldene Straße daneben gewinnt. Erst der eingeschnappte Punkt geht an wegposten.js.
// Flüssig: Gefragt wird nur, wenn kein Finger auf der Karte liegt. In den Fernstufen liegen die Straßen auf einer Folie, beim Wischen wird nur sie verschoben; nahe Stufen nur das Stück im Bild. Ohne Hinterhalt und ohne Bande: nichts.
// Lage der Bande: dieselbe Formel wie wegelager.js lage(); Zeugen und Soldaten: Stützpunkte aus wegalarm.js, dazwischen gerade.
// AT3WEGKARTE.platzieren({umzug:1}) wählt den neuen Platz für eine Bande draußen (Befehl wlUmzug, für WL8). Versteck angetippt: Fenster aus
// wegversteck.js (WL8), dessen Move camp wieder hier die Straße wählt; fehlt es (?wl8=0), eine kleine Karte mit dem Stand.
// Zahlen sind Vorschläge (Regel 11). Texte sprache/wegkarte-en.json. Notausschalter ?wl6=0, ?wl=0 (kein Knopf, nichts gemalt). Nichts im Spielstand.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',GEH={};
var AUS=/[?&]wl6?=0(?![0-9])/.test(Q),WL9_AUS=/[?&]wl9=0(?![0-9])/.test(Q),WX=614400,TAG=12000;
var HAPPEN=6,MAX_KANTEN=260,GENAU=.35,RUTSCH=600,VORAUS=240,SCHRITT=10;      // ms je Ruf; Straßen je Antwort; Vereinfachung der Läufe (Felder); so weit rutscht ein Platz vom Ort weg; Ticks Vorausschau
function um(x){x%=WX;return x<0?x+WX:x}
function dw(d){d%=WX;return d>WX/2?d-WX:d<-WX/2?d+WX:d}

// ══ Weltkern ══
function mod(g,f){if(root[g])return root[g];if(NODE)return GEH[g]||(GEH[g]=require('./'+f));if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function WP(){return mod('AT3WEGPOSTEN','wegposten.js')}
function RS(){return mod('AT3REISEN','reisen.js')}
function WLG(){return mod('AT3WEGELAGER','wegelager.js')}
function WAL(){return mod('AT3WEGALARM','wegalarm.js')}
function jetzt(){return performance.now()}
function bereit(z){return !!(z&&z.wg&&z.wg.ans&&z.wg.ans.kopf&&z.wg.ans.kanten&&z.rei&&WP()&&!WP().AUS&&RS()&&RS().netzWeltkern(z))}
var NAMEN={s:null,M:new Map()};
function name(z,k){var key=z.wg.seed+':'+z.wg.gen;if(NAMEN.s!==key)NAMEN={s:key,M:new Map()};var n=NAMEN.M.get(k);if(n)return n;n='?';
 try{n=mod('AT3ORTE','orte.js').roh(z.wg.seed,z.wg.ans,k,mod('AT3ORTSNAMEN','ortsnamen.js')).name||'?'}catch(x){}if(NAMEN.M.size>2000)NAMEN.M.clear();NAMEN.M.set(k,n);return n}
// Abstand eines Punkts zum Kasten {x0, w, y0, y1} (x über die Naht)
function zumKasten(B,x,y){var r=um(x-B.x0),dx=r<=B.w?0:Math.min(r-B.w,WX-r),dy=y<B.y0?B.y0-y:y>B.y1?y-B.y1:0;return Math.hypot(dx,dy)}
// Lauf vereinfachen (Douglas-Peucker), Punkte flach
function einfach(l){var X=l.x,Y=l.y,n=X.length,da=new Uint8Array(n),st=[0,n-1],o=[];da[0]=da[n-1]=1;
 while(st.length){var b=st.pop(),a=st.pop(),dx=X[b]-X[a],dy=Y[b]-Y[a],L=Math.hypot(dx,dy)||1,m=-1,md=GENAU;for(var i=a+1;i<b;i++){var d=L===1&&!dx&&!dy?Math.hypot(X[i]-X[a],Y[i]-Y[a]):Math.abs((X[i]-X[a])*dy-(Y[i]-Y[a])*dx)/L;if(d>md){md=d;m=i}}
  if(m>=0){da[m]=1;st.push(a,m,m,b)}}
 for(var j=0;j<n;j++)if(da[j])o.push(X[j],Y[j]);return Int32Array.from(o)}
// Landstraßen, deren Lauf den Kasten berührt, die der Mitte nächsten zuerst: {e:[…], neu:[[e, Lauf]], rest}. hat = Straßen, deren Lauf der Fragende schon kennt
function strassen(z,q){var N=RS().netz(),K=N.kanten,P=N.pkt,B={x0:um(q.x0|0),w:Math.min(WX-1,Math.max(0,q.w|0)),y0:q.y0|0,y1:q.y1|0},hat=new Set(q.hat||[]),L=[],mx=B.x0+B.w/2,my=(B.y0+B.y1)/2,t0=jetzt(),R={e:[],neu:[],rest:0,key:N.key};
 for(var e=0;e*4<K.length;e++){if(K[e*4+3]&8)continue;var a=K[e*4]*2,b=K[e*4+1]*2,lang=K[e*4+2]*RS().LEN*1.4+1024;if(zumKasten(B,P[a],P[a+1])+zumKasten(B,P[b],P[b+1])>lang)continue;
  L.push([Math.hypot(dw(P[a]+dw(P[b]-P[a])/2-mx),(P[a+1]+P[b+1])/2-my),e])}
 L.sort(function(p,r){return p[0]-r[0]||p[1]-r[1]});
 for(var i=0;i<L.length&&R.e.length<MAX_KANTEN;i++){e=L[i][1];if(hat.has(e)){R.e.push(e);continue}if(R.neu.length&&jetzt()-t0>HAPPEN){R.rest++;continue}
  var l=WP().linie(z,e);if(!l)continue;for(var j=0,nah=false;j<l.x.length&&!nah;j++)nah=zumKasten(B,l.x[j],l.y[j])<=0;if(!nah)continue;R.e.push(e);R.neu.push([e,einfach(l)])}
 return R}
// Karren und Karawanen am Tag je Straße, in der Reihenfolge der Liste, soweit der Zeitanteil reicht. Gezählt wird, wer genau diese Verbindung fährt: Gold gilt damit auf ihrer ganzen Länge
function karren(z,q){var R=[],t0=jetzt();(q.l||[]).slice(0,MAX_KANTEN).some(function(e){var v=WP().verkehrTeil(z,e,null,Math.max(1,HAPPEN-(jetzt()-t0)));if(!v)return true;R.push([e,Math.round((v.karren+v.karawane)*10)/10]);return jetzt()-t0>HAPPEN});return{r:R,tag:Math.floor(z.tick/TAG/10)}}
// Nächste Straße mit Karren zu (x, y), in Häppchen: {i} = noch keine, mit diesem i weiterfragen; {e, x, y} Mitte der Straße; {leer} nach WEIT_N Straßen
var WEIT_N=600,NAH=null;
function naechste(z,q){var N=RS().netz(),K=N.kanten,P=N.pkt,key=N.key+':'+q.x+':'+q.y,t0=jetzt(),i=q.i|0;
 if(!NAH||NAH.key!==key){var L=[];for(var e=0;e*4<K.length;e++){if(K[e*4+3]&8)continue;var a=K[e*4]*2,b=K[e*4+1]*2;L.push([Math.hypot(dw(P[a]+dw(P[b]-P[a])/2-q.x),(P[a+1]+P[b+1])/2-q.y),e])}L.sort(function(u,v){return u[0]-v[0]||u[1]-v[1]});NAH={key:key,L:L.slice(0,WEIT_N).map(function(u){return u[1]})}}
 for(;i<NAH.L.length;i++){var v=WP().verkehrTeil(z,NAH.L[i],null,Math.max(1,HAPPEN-(jetzt()-t0)));if(!v)return{i:i};if(v.karren+v.karawane>0){var o=WP().ort(z,NAH.L[i],500);if(o)return{e:NAH.L[i],x:o.x,y:o.y}}if(jetzt()-t0>HAPPEN)return{i:i+1}}return{leer:1}}
function al(z){return z.gla&&z.gla.wl&&z.gla.wl.al||null}
// Straße unter dem Finger. Liegt der Punkt zu nah am Ort oder im Wasser und ist die gemeinte Straße bekannt (q.e), rutscht er auf ihr zum nächsten erlaubten Platz
function pruefe(z,q){var W=WP(),x=um(q.x|0),y=q.y|0,p=W.finde(z,x,y),gerutscht=0;
 if(p.grund&&q.e>=0&&(p.grund==='town'||p.grund==='sea')){var l=W.linie(z,q.e);if(l){var SL=mod('AT3STRASSENLINIE','strassenlinie.js'),s0=W.naechster(l,x,y)[0];
  for(var d=25,n=0;d<=RUTSCH&&!gerutscht&&n<6;d+=25)for(var v=-1;v<=1&&!gerutscht;v+=2){var s=s0+v*d;if(s<0||s>l.len)continue;var c=SL.punkt(l,s),cx=um(c[0]),cy=Math.round(c[1]);if(W.ortNah(z,cx,cy)||W.nass(z,cx,cy))continue;n++;var r=W.finde(z,cx,cy);if(!r.grund){p=r;gerutscht=1}}}}
 if(p.grund)return{grund:p.grund};var A=al(z)&&WAL(),g=A&&A.gesperrt?A.gesperrt(z,al(z),p.e,p.x,p.y):'';if(g)return{grund:g,x:p.x,y:p.y,e:p.e};
 var o={e:p.e,f:p.f,x:p.x,y:p.y,rang:p.rang,von:name(z,p.von),nach:name(z,p.nach),bio:W.biom(z,p.x,p.y),gerutscht:gerutscht,ticks:null},b=z.gla&&z.gla.wl&&z.gla.wl.b,h=q.umzug&&b?[b.x,b.y]:z.gla&&z.gla.platz?[z.gla.sx,z.gla.sy]:null,G=WLG();
 if(h&&G)o.ticks=Math.max(G.D().mindestens,G.ticks(Math.max(Math.abs(dw(p.x-h[0])),Math.abs(p.y-h[1]))));return o}
function leute(z){var G=WLG();if(!G||!z.gla)return{l:[],max:0};return{max:G.D().mann,l:Object.keys(z.gla.per).map(Number).sort(function(a,b){return a-b}).map(function(id){var r=z.gla.per[id];return{id:id,frei:G.frei(z,id)?1:0,krank:r&&r.ruht?1:0}})}}
// Zeugen und Soldaten: wo sie in den nächsten Ticks sind. p = [x, y, …] alle SCHRITT Ticks ab tick
function lage(z){var A=al(z)&&WAL(),R={tick:z.tick,schritt:SCHRITT,l:[]};if(!A||!A.lage)return R;R.l=A.lage(z,al(z)).map(function(a){return{nr:a.nr,st:a.st,e:a.e,n:a.n,truppe:a.truppe,ort:name(z,a.ort),tx:a.tx,ty:a.ty,an:a.an,bis:a.bis,frei:a.frei,p:[a.x,a.y]}});
 if(R.l.some(function(a){return a.st===1||a.st===3}))for(var t=SCHRITT;t<=VORAUS;t+=SCHRITT){var z2=Object.create(z);z2.tick=z.tick+t;A.lage(z2,al(z)).forEach(function(a,i){R.l[i].p.push(a.x,a.y)})}return R}
function daten(z,q){if(AUS)return{grund:'off'};if(!q||!bereit(z))return{grund:'not_ready'};
 if(q.was==='strassen')return strassen(z,q);if(q.was==='karren')return karren(z,q);if(q.was==='naechste')return naechste(z,q);if(q.was==='pruefe')return pruefe(z,q);if(q.was==='verkehr')return{v:WP().verkehrTeil(z,q.e|0,q.f|0,HAPPEN)};
 if(q.was==='leute')return leute(z);if(q.was==='lage')return lage(z);if(q.was==='lager')return WP().ort(z,q.e|0,q.f|0);return null}

// ══ Hauptkern: Karte ══
var FINGER=32,GOLD_VOR=12,LOD_MIN=4,LOD_MAX=9,LOD_START=8,WENIG=8,FRAGE_MS=60,TAKT_MS=120;      // Trefferweite und Vorrang der goldenen Straßen in Bildschirmpunkten; Stufen zum Platzieren; so wenige Straßen im Bild: beim Start eine Stufe weiter hinaus; Pause zwischen Fragen; Bildtakt, solange jemand läuft
var A=null,T=null,B=null,P=null;      // Karte (Haken aus weltkarte.js), Texte, Stand der Bande (at3:wegelager), laufendes Platzieren
var KANTEN=new Map(),SICHT=[],NKEY=null,LAGE=null,LAGEN=0,LAGER=null,LOS=null,ZIELE=[],PF={},BILD={},CHIP=new Map(),BASIS='',mess={maxMs:0,ms:0,fragen:0,maxFrageMs:0,strassen:0,karrenOffen:0};
function t(k,w){var s=T&&T[k];if(s==null)return k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function dauer(d){d=Math.max(0,d);var h=Math.floor(d/500);if(h>=24)return t('zeit.tage',{d:Math.floor(h/24),h:h%24});if(h>=1)return t('zeit.h',{h:h});return t('zeit.min',{m:Math.max(10,Math.ceil(d*60/500/10)*10)})}
function farbe(r,g,b){var k=r+','+g+','+b;return PF[k]||(PF[k]=A.S.PALETTEN[A.S.PALETTE].farben[A.S.naechste(r,g,b,A.S.PALETTE)])}
function frage(q){var t0=performance.now();mess.fragen++;return A.kern.glaDaten({wlKarte:q}).then(function(a){var d=performance.now()-t0;if(d>mess.maxFrageMs)mess.maxFrageMs=d;return a})}
function skala(){var r=A.cv.getBoundingClientRect();return{r:r,f:A.cv.width/(r.width||1)}}

// ── Straßen im Bild holen und Karren zählen: immer nur eine Frage, nie solange ein Finger liegt ──
var arbeit=false,uhr=0,kasten=null;
function wecken(ms){if(uhr||!P)return;uhr=setTimeout(function(){uhr=0;arbeiten()},ms==null?FRAGE_MS:ms)}
function ausschnitt(){var c=A.cam(),Z=A.zf(),hb=A.cv.width/2*Z,hh=A.cv.height/2*Z,r=(hb/32+hh/16)/2;return{x0:Math.floor(c.x-r),w:Math.ceil(2*r),y0:Math.floor(c.y-r),y1:Math.ceil(c.y+r)}}
// nur was wirklich im Bild ist (der Kasten ist eine Raute größer)
function imBild(k){var G=kipp();if(G)return k.l.some(function(x,i){if(i&1)return false;var p=G.p(x,k.l[i+1]);return p[0]>-64&&p[1]>-64&&p[0]<A.cv.width+64&&p[1]<A.cv.height+64});var c=A.cam(),Z=A.zf(),W=A.cv.width/2*Z+64,H=A.cv.height/2*Z+64,ox=dw(k.l[0]-c.x),L=k.l;for(var i=0;i<L.length;i+=2){var x=ox+L[i]-L[0],y=L[i+1]-c.y;if(Math.abs((x-y)*32)<W&&Math.abs((x+y)*16)<H)return true}return false}
function arbeiten(){if(!P||arbeit)return;if(A.hand()||A.glob()||document.hidden){wecken(200);return}var c=A.cam();if(c.lod>LOD_MAX){SICHT=[];kasten=null;tafelZeile();wecken(300);return}
 var r=ausschnitt(),key=[c.lod,Math.round(r.x0/16),Math.round(r.y0/16),r.w].join(':'),p=P;
 if(!kasten||kasten.key!==key||kasten.rest){arbeit=true;var hat=Array.from(KANTEN.keys());
  frage({was:'strassen',x0:r.x0,w:r.w,y0:r.y0,y1:r.y1,hat:hat}).then(function(a){arbeit=false;if(P!==p||!a||a.grund){wecken(400);return}
   if(a.key!==NKEY){NKEY=a.key;if(hat.length){KANTEN.clear();SICHT=[];kasten=null;wecken();return}}
   a.neu.forEach(function(n){KANTEN.set(n[0],{e:n[0],l:n[1],kar:null,pfad:{}})});SICHT=a.e.map(function(e){return KANTEN.get(e)}).filter(function(k){return k&&imBild(k)});kasten={key:key,rest:a.rest};
   if(KANTEN.size>900){var da=new Set(SICHT);KANTEN.forEach(function(k,e){if(!da.has(k)&&KANTEN.size>500)KANTEN.delete(e)})}
   mess.strassen=SICHT.length;if(p.auto&&!a.rest){p.auto=0;if(SICHT.length<WENIG&&c.lod===LOD_START&&!p.punkt){springe(c.x,c.y,LOD_MAX);kasten=null}}A.plan();tafelZeile();wecken()},function(){arbeit=false;wecken(1000)});return}
 var L=SICHT.filter(function(k){return k.kar==null}).map(function(k){return k.e});mess.karrenOffen=L.length;tafelZeile();
 if(L.length&&!(P.punkt&&!P.verkehr)){arbeit=true;frage({was:'karren',l:L}).then(function(a){arbeit=false;if(a&&a.r){a.r.forEach(function(q){var k=KANTEN.get(q[0]);if(k)k.kar=q[1]});if(a.r.length)A.plan()}wecken()},function(){arbeit=false;wecken(1000)});return}
 wecken(250)}

// ── Malen ──
function hoehe(x,y,lod){if(lod>=LOD_MIN)return 0;var h=A.hoeheAn(x,y);return h==null?A.cam().z:h}
function kipp(){return A.lage&&A.lage()||null}      // NK15: Lage auf 1/256 und 1/512 der neuen Karte (Draufsicht), sonst null
function ort(V,x,y){if(V.gk)return V.gk.p(x,y);var c=A.cam();x+=Math.round((c.x-x)/WX)*WX;return[((x-y)*32-V.CX)/V.Z+V.W/2,((x+y)*16-hoehe(um(x),y,V.lod)*8-V.CY)/V.Z+V.H/2]}
function pfad(k,lod){var p=k.pfad[lod];if(p)return p;var L=k.l,min=3*(1<<lod),q=new Path2D(),lx=0,ly=0,n=L.length;q.moveTo(0,0);for(var i=2;i<n;i+=2){var dx=L[i]-L[0],dy=L[i+1]-L[1],x=(dx-dy)*32,y=(dx+dy)*16;if(i<n-2&&Math.abs(x-lx)+Math.abs(y-ly)<min)continue;q.lineTo(x,y);lx=x;ly=y}return k.pfad[lod]=q}
function linieNah(g,V,k){var L=k.l,c=A.cam(),v=Math.round((c.x-L[0])/WX)*WX,an=false,rand=60;function p(x,y){return[((x-y)*32-V.CX)/V.Z+V.W/2,((x+y)*16-hoehe(um(x),y,V.lod)*8-V.CY)/V.Z+V.H/2]}
 g.beginPath();for(var i=2;i<L.length;i+=2){var x0=L[i-2]+v,y0=L[i-1],x1=L[i]+v,y1=L[i+1],a0=((x0-y0)*32-V.CX)/V.Z+V.W/2,a1=((x1-y1)*32-V.CX)/V.Z+V.W/2,b0=((x0+y0)*16-V.CY)/V.Z+V.H/2,b1=((x1+y1)*16-V.CY)/V.Z+V.H/2;
  if(Math.max(a0,a1)<-rand||Math.min(a0,a1)>V.W+rand||Math.max(b0,b1)<-rand-200||Math.min(b0,b1)>V.H+rand+200){an=false;continue}var n=Math.max(1,Math.min(64,Math.ceil(Math.hypot(x1-x0,y1-y0)/4)));
  for(var j=an?1:0;j<=n;j++){var q=p(x0+(x1-x0)*j/n,y0+(y1-y0)*j/n);if(an)g.lineTo(q[0],q[1]);else g.moveTo(q[0],q[1]);an=true}}g.stroke()}
function klasse(k){if(B&&B.alarm&&B.alarm.some(function(a){return a.e===k.e}))return 3;return k.kar==null?0:k.kar>0?2:1}
var FARB=null;
function farben(){return FARB||(FARB=[[farbe(214,196,150),1.5,.4,0],[farbe(226,210,170),2,.75,0],[farbe(240,200,70),3.5,1,6.5],[farbe(170,24,16),3.5,1,6.5]])}
// Reihenfolge: blasse zuerst, je Art erst der dunkle Rand, dann die Farbe: [Art, 0 Rand | 1 Farbe, Straße]
function auftraege(){var O=[[],[],[],[]],L=[];SICHT.forEach(function(k){O[klasse(k)].push(k)});O.forEach(function(K,i){for(var d=farben()[i][3]?0:1;d<2;d++)K.forEach(function(k){L.push([i,d,k])})});return L}
// NK15: dieselbe Linie in der Draufsicht: der fertige Lauf (schräge Punkte), umgerechnet auf die Lage der Karte
function strichGK(g,V,a){var s=farben()[a[0]],k=a[2],G=V.gk,o=ort(V,k.l[0],k.l[1]),q=new Path2D();q.addPath(pfad(k,V.lod),new DOMMatrix([(G.a-G.b)/64,(G.c-G.d)/64,(G.a+G.b)/32,(G.c+G.d)/32,o[0],o[1]]));g.lineCap=g.lineJoin='round';g.strokeStyle=a[1]?s[0]:farbe(36,20,10);g.globalAlpha=a[1]?s[2]:.85;g.lineWidth=a[1]?s[1]:s[3];g.stroke(q);g.globalAlpha=1}
function strich(g,V,a,nah){var s=farben()[a[0]],w=a[1]?s[1]:s[3],k=a[2];g.lineCap='round';g.lineJoin='round';g.strokeStyle=a[1]?s[0]:farbe(36,20,10);g.globalAlpha=a[1]?s[2]:.85;if(nah){g.lineWidth=w;linieNah(g,V,k)}
 else{var o=ort(V,k.l[0],k.l[1]);g.setTransform(1/V.Z,0,0,1/V.Z,o[0],o[1]);g.lineWidth=w*V.Z;g.stroke(pfad(k,V.lod));g.setTransform(1,0,0,1,0,0)}g.globalAlpha=1}
// Fernstufen: Straßen auf einer etwas größeren Folie, beim Wischen nur die Folie verschoben. Neu erst, wenn sich etwas ändert oder der Rand naht, dann in Häppchen auf einer zweiten Folie; die alte bleibt solange stehen
var FOLIE=null,NEU=null,FREI=null,FRAND=192,FOL_N=3;
function versatz(F,V){var u=WX*32/V.Z,dx=(F.CX-V.CX)/V.Z,dy=(F.CY-V.CY)/V.Z,v=Math.round(dx/u);return[dx-v*u,dy-v*u/2]}      // Weltnaht: eine Umrundung verschiebt x um WX·32 und y um WX·16
function strassenMalen(V){if(V.lod<LOD_MIN){FOLIE=NEU=null;auftraege().forEach(function(a){strich(A.g,V,a,true)});return}if(!SICHT.length)return;
 if(V.gk){FOLIE=NEU=null;auftraege().forEach(function(a){strichGK(A.g,V,a)});return}
 var sig=V.lod+':'+V.W+':'+V.H+':'+SICHT.length+':'+SICHT.reduce(function(n,k){return Math.imul(n,31)+k.e*4+klasse(k)|0},7),lage=V.lod+':'+V.W+':'+V.H,d,weit;if(FOLIE&&FOLIE.lage!==lage){FREI=FOLIE.c;FOLIE=null}
 d=FOLIE?versatz(FOLIE,V):null;weit=d?Math.max(Math.abs(d[0]),Math.abs(d[1])):1e9;
 if(NEU&&(NEU.lage!==lage||Math.max.apply(null,versatz(NEU,V).map(Math.abs))>FRAND)){FREI=NEU.c;NEU=null}
 if(!NEU&&(!FOLIE||FOLIE.sig!==sig||weit>(A.hand()?FRAND*.6:FRAND/6))){var c=FREI||document.createElement('canvas');FREI=null;if(c.width!==V.W+2*FRAND||c.height!==V.H+2*FRAND){c.width=V.W+2*FRAND;c.height=V.H+2*FRAND}else c.getContext('2d').clearRect(0,0,c.width,c.height);NEU={c:c,sig:sig,lage:lage,CX:V.CX,CY:V.CY,L:auftraege(),i:0}}
 else if(NEU){var q=NEU.c.getContext('2d'),B2={CX:NEU.CX,CY:NEU.CY,Z:V.Z,W:NEU.c.width,H:NEU.c.height,lod:V.lod},n=FOL_N;while(NEU.i<NEU.L.length&&n-->0)strich(q,B2,NEU.L[NEU.i++],false);A.g.drawImage(NEU.c,0,0,1,1,-9,-9,1,1);      // gleich rastern, sonst käme alles auf einmal beim ersten Zeigen
 
  if(NEU.i>=NEU.L.length){FREI=FOLIE?FOLIE.c:null;FOLIE=NEU;NEU=null;d=versatz(FOLIE,V);mess.folien=(mess.folien|0)+1}}
 if(NEU)A.plan();if(FOLIE)A.g.drawImage(FOLIE.c,Math.round(d[0])-FRAND,Math.round(d[1])-FRAND)}
function nadel(V,p,ok){var o=ort(V,p.x,p.y),x=Math.round(o[0]),y=Math.round(o[1]),g=A.g,r=farbe(36,20,10),f=ok?farbe(150,16,10):farbe(120,112,100),h=farbe(240,220,170);
 g.fillStyle=r;g.fillRect(x-7,y-3,15,7);g.fillRect(x-5,y-4,11,9);g.fillStyle=h;g.fillRect(x-5,y-2,11,5);g.fillStyle=r;g.fillRect(x-2,y-46,5,47);g.fillStyle=farbe(150,110,60);g.fillRect(x-1,y-45,3,45);
 g.fillStyle=r;g.fillRect(x+3,y-46,24,17);g.fillStyle=f;g.fillRect(x+3,y-44,22,13);g.fillStyle=r;g.fillRect(x+21,y-40,4,5);g.fillStyle=h;g.fillRect(x+8,y-42,8,6);g.fillRect(x+10,y-36,4,3);g.fillStyle=r;g.fillRect(x+9,y-40,2,2);g.fillRect(x+13,y-40,2,2)}
// Schild unter einem Zeichen; weicht nach unten aus, wenn dort schon eines steht
function schild(x,y,s,rot){var key=(rot?'!':'')+s,c=CHIP.get(key),g=A.g;if(!c){c=document.createElement('canvas');var q=c.getContext('2d'),F="16px 'AT3 Text',monospace";q.font=F;c.width=Math.ceil(q.measureText(s).width)+12;c.height=20;q.font=F;q.fillStyle=farbe(36,20,10);q.fillRect(0,0,c.width,20);q.fillStyle=rot?farbe(110,14,8):farbe(216,196,153);q.fillRect(2,2,c.width-4,16);q.fillStyle=rot?farbe(240,220,170):farbe(36,20,10);q.textBaseline='middle';q.fillText(s,6,10.5);if(CHIP.size>60)CHIP.clear();CHIP.set(key,c)}
 x=Math.round(x-c.width/2);y=Math.round(y);for(var i=0;i<6;i++){var b=CHIPS.filter(function(r){return x<r[2]&&x+c.width>r[0]&&y<r[3]&&y+20>r[1]})[0];if(!b)break;y=b[3]+1}CHIPS.push([x,y,x+c.width,y+20]);if(PI)PI.oben('schild',c,x,y);else g.drawImage(c,x,y)}
var CHIPS=[];
// Zeichen der Fernstufen: Zelt, Trupp (braun = Bande, Stahl mit rotem Helmbusch = Soldaten), Zeuge
function zeichen(art,x,y){var b=BILD[art];if(!b){b=BILD[art]=document.createElement('canvas');b.width=21;b.height=19;var q=b.getContext('2d'),r=farbe(36,20,10),R=function(c,L){q.fillStyle=c;L.forEach(function(e){q.fillRect(e[0],e[1],e[2],e[3])})};
  if(art==='zelt'){for(var i=0;i<9;i++){R(r,[[9-i,2+i*1.6|0,3+2*i,3]])}for(i=1;i<8;i++)R(i<4?farbe(196,160,104):farbe(168,130,80),[[10-i,4+i*1.5|0,2*i-1,2]]);R(r,[[8,10,5,7],[1,16,19,2]]);R(farbe(214,90,30),[[9,13,3,3]])}
  else{var S=art==='soldaten',f=art==='zeuge'?farbe(240,200,70):S?farbe(196,196,190):farbe(150,104,56),h=S?farbe(170,24,16):farbe(222,180,140);(art==='zeuge'?[8]:[2,8,14]).forEach(function(X,i){var Y=i===1?4:2;R(r,[[X-1,Y,7,13]]);R(h,[[X+1,Y+1,3,3]]);R(f,[[X,Y+4,5,5]]);R(farbe(90,60,36),[[X,Y+9,2,3],[X+3,Y+9,2,3]])})}}
 if(PI)PI.oben('zeichen',b,Math.round(x-10),Math.round(y-16));else A.g.drawImage(b,Math.round(x-10),Math.round(y-16))}
// Versteck der nahen Stufen: Flickenzelt mit ausgefranstem Rand, Feuerstelle, Speere, Schädel. Einmal vorgezeichnet, keine Figuren im Bild (Regel 22). Fußpunkt (LX, LY)
var LX=48,LY=42;
// NK15: BILD.lagerB = nur der zertretene Boden, BILD.lagerS = nur, was steht (für die Schicht der neuen Nahansicht); beide übereinander sind das ganze Bild
function lagerBild(){if(BILD.lager)return BILD.lager;function neu(){var c=document.createElement('canvas');c.width=100;c.height=64;return c}var c=neu(),b0=BILD.lagerB=neu(),q=b0.getContext('2d'),r=farbe(36,20,10),holz=farbe(120,86,50),i,k,s=7;function rnd(){s=(s*16807)%2147483647;return s/2147483647}
 function R(f,x,y,w,h){q.fillStyle=f;q.fillRect(x|0,y|0,w,h)}
 for(i=-16;i<=16;i++){var w=Math.round(46*Math.sqrt(1-i*i/280)-rnd()*7);for(k=-w;k<w;k+=2)if(Math.abs(k)<w-8||rnd()>.5)R(rnd()>.25?farbe(112,84,54):rnd()>.5?farbe(94,68,42):farbe(134,104,68),46+k,45+i,2,1)}      // zertretener Boden, Rand ausgefranst
 q=(BILD.lagerS=neu()).getContext('2d');
 for(i=0;i<3;i++){R(r,13+i*4,13-i,3,27+i*2);R(farbe(140,104,60),14+i*4,14-i,1,25+i*2);R(r,13+i*4,8-i,3,7);R(farbe(196,196,190),14+i*4,9-i,1,5)}      // Speere am Zelt
 // Giebel rechts mit dunklem Eingang, davor die Dachfläche (First von (35,5) nach (63,19), Traufe von (24,31) nach (52,45))
 for(i=0;i<=22;i++){var o=i<=11?45-i*2.45:18+(i-11)*1.45,u=45-i*.5,t=i>5&&i<17&&i!==11;R(r,52+i,o-1,1,u-o+3);R(t?farbe(48,30,18):farbe(150,116,72),52+i,o+(t?6:0),1,u-o-(t?6:0));if(t)R(farbe(150,116,72),52+i,o,1,6)}
 for(i=0;i<=39;i++){o=i<=11?31-i*2.4:5+(i-11)*.5;u=i<=28?31+i*.5:45-(i-28)*2.45;var fr=i<=28?(i%7===3?4:i%5===1?-2:0)+rnd()*2.5:0,f=i%12===5?farbe(120,90,54):i<11?farbe(172,138,90):i<26?farbe(194,160,108):farbe(176,142,92);u+=fr;R(r,24+i,o-1,1,u-o+3);R(f,24+i,o,1,Math.max(1,u-o));if(rnd()>.45)R(farbe(150,116,70),24+i,o+2+rnd()*(u-o-4),1,3)}
 R(farbe(150,16,10),40,19,7,6);R(farbe(120,12,8),41,25,6,3);R(r,46,27,1,1);R(farbe(112,84,48),30,24,5,5);R(farbe(112,84,48),53,30,4,5);      // Flicken
 R(r,34,2,3,4);R(holz,35,2,1,4);R(r,62,16,3,4);R(holz,63,16,1,4);
 R(r,13,50,17,7);R(farbe(120,116,110),14,51,15,5);R(farbe(150,146,138),14,51,4,2);R(farbe(150,146,138),24,54,4,2);R(r,17,50,9,5);R(holz,16,53,11,1);R(farbe(214,90,30),18,47,7,6);R(farbe(244,196,70),20,48,3,5);R(farbe(214,90,30),20,44,2,3);R(farbe(244,196,70),23,45,1,2);      // Feuer
 R(r,87,34,3,19);R(holz,88,38,1,14);R(r,84,29,9,8);R(farbe(228,218,190),85,30,7,5);R(farbe(200,188,156),86,35,5,1);R(r,86,32,2,2);R(r,89,32,2,2);q=c.getContext('2d');q.drawImage(b0,0,0);q.drawImage(BILD.lagerS,0,0);return BILD.lager=c}
// ── NK15: neue Nahansicht (?nk=1) ── Bande, Versteck, Träger, Zeuge und Soldaten gehen in ihre Schicht (gk/nah/trupps.js), PI = Pinsel, solange dafür gemalt wird. Auf weltCv bleiben nur das Platzieren und, was neben Stadtbildern und alten Ausschnitten steht (dran)
// Die eigenen Leute (Bande, Träger) tragen dort ihr eigenes Blatt mit Gang, Zeuge und Soldaten die vorhandenen Bilder mit einem Schritt auf und ab
var PI=null,ZN=[],CN=[],SN=[],LICHTK='';
function schicht(){var N=root.AT3TRUPPS;return N&&N.an()?N:null}
function dran(x,y){var N=schicht();return N?N.frei(um(x),y)===!!PI:true}
function malenNah(p){var za=ZIELE,ca=CHIPS,sa=mess.zuSehen,tk=A.tick(),t0=performance.now(),lauf,V;ZIELE=ZN=[];CHIPS=CN=[];mess.zuSehen=SN=[];LICHT_DA=false;if(B&&B.st||LAGE&&LAGE.l.length||B&&B.traeger&&B.traeger.length){V={CX:p.CX,CY:p.CY,Z:p.Z,W:p.W,H:p.H,lod:Math.min(3,A.cam().lod)};PI=p;N5=root.AT3TRUPPS.neue(p);G5=N5?N5.strecke():1;
 try{lauf=B&&bandeMalen(V,0,!A.hand(),tk);lauf=B&&bandeMalen(V,1,!A.hand(),tk)||lauf;lauf=B&&traegerMalen(V,tk)||lauf;lauf=alarmMalen(V,tk)||lauf}finally{PI=N5=null;G5=1}if(lauf&&p.D.length&&A.laeuft())root.AT3TRUPPS.neu();if(p.f!==1)ZN.forEach(function(z){z.x*=p.f;z.y*=p.f})}
 if(!LICHT_DA&&LICHTK){LICHTK='';root.AT3TRUPPS.lichtAus('hinterhalt')}ZIELE=za;CHIPS=ca;mess.zuSehen=sa;mess.nahMs=performance.now()-t0}
var LICHT_DA=false;
// Eigener Mann mit seinem Blatt: geht, oder steht und sieht sich ab und zu um. false = Blatt fehlt noch
// NK12c5: N5 = gk/nah/kaefig.js, solange es malen darf, G5 = wie weit sich Abstände und Lager strecken (bis 1× immer gleich groß auf dem Schirm)
var N5=null,G5=1,ACHSE=[[1,0],[0,1],[0,-1],[-1,0]];
function mann(id,dir,i,x,y,geht,u){u=u||ACHSE[dir];if(N5&&N5.mann(PI,id,{i:i,ux:u[0],uy:u[1],geht:geht},x,y))return true;var F=A.mann&&A.mann(id),K=A.FK,t=performance.now(),re=dir===0||dir===2?0:1;if(!F||!K)return false;if(!geht&&!root.AT3TRUPPS.still()&&Math.floor(t/1300+i*1.7)%5===0)re=1-re;PI.ding(id,F.c,(geht?K.gehen+((Math.floor(t/110)+i*3)&7):K.stehen)*K.w,re*K.h,K.w,K.h,x,y,K.ax,K.ay,G5);return true}
// Lagerfeuer: drei Flammen im Wechsel, Rauch in vier Bildern; leuchtet nachts
function feuer(x,y,Z){var t=performance.now(),i,b,q,k,N=root.AT3TRUPPS;if(!BILD.flamme){BILD.flamme=[0,1,2].map(function(n){b=document.createElement('canvas');b.width=11;b.height=16;q=b.getContext('2d');[[farbe(150,16,10),1,9,9,7],[farbe(214,90,30),1,10,8,5],[farbe(214,90,30),2+n,4-(n&1),3,7],[farbe(214,90,30),7-n,7,2,4],[farbe(244,196,70),3,10,5,5],[farbe(244,196,70),3+n,6,1,5],[farbe(236,226,198),4+(n&1),12,2,3],[farbe(244,196,70),2+n*3,1+n,1,1]].forEach(function(e){q.fillStyle=e[0];q.fillRect(e[1],e[2],e[3],e[4])});return b});
  BILD.rauch=[0,1,2,3].map(function(n){b=document.createElement('canvas');b.width=20;b.height=44;q=b.getContext('2d');for(k=0;k<4;k++){var h=(k+n/4)/4,X=9+Math.sin(h*6)*3,Y=42-h*38,R=1.5+h*3.5;for(var v=-5;v<=5;v++)for(var u=-5;u<=5;u++)if(u*u+v*v*1.6<R*R&&((X+u|0)+(Y+v|0)&1)===0&&(h<.6||(X+u|0)&1)){q.fillStyle=farbe(h<.5?120:150,h<.5?116:146,h<.5?110:138);q.fillRect(X+u|0,Y+v|0,1,1)}}return b})}
 var fy=y+15/Z,o={umriss:0,rand:0,schatten:0,leuchtet:1};PI.ding('feuer',BILD.flamme[Math.floor(t/130)%3],0,0,11,16,x-26/Z,fy,5,18,G5,o);PI.ding('rauch',BILD.rauch[Math.floor(t/210)&3],0,0,20,44,x-26/Z,fy,9,60,G5,{umriss:0,rand:0,schatten:0});
 var u=(B.x-B.y+(LAGER.dx-LAGER.dy)*G5)*32-26*G5,w=(B.x+B.y+1+(LAGER.dx+LAGER.dy)*G5)*16+14*G5;k=Math.round(u)+':'+Math.round(w);LICHT_DA=true;if(k!==LICHTK){LICHTK=k;N.licht('hinterhalt',[[u,w,8*G5,150*G5,1]])}}
function figur(id,dir,i,x,y,Z,geht){var F=A.figur(id,dir,i);if(PI){if(F)PI.ding(id+i,F.c,0,0,F.w,F.h,x,y,F.ax,F.ay+(geht&&(Math.floor(performance.now()/190)+i)&1),1);return !!F}if(F)A.g.drawImage(F.c,Math.round(x-F.ax/Z),Math.round(y-F.ay/Z),Math.max(1,Math.round(F.w/Z)),Math.max(1,Math.round(F.h/Z)));return !!F}
var REIHE=[[0,0],[-.42,.24],[-.42,-.24],[-.84,.24],[-.84,-.24],[-1.26,0]];
function trupp(V,x,y,vx,vy,n,id,ids,geht){var dir=Math.abs(vx)>=Math.abs(vy)?(vx<0?3:0):(vy<0?2:1),L=Math.hypot(vx,vy)||1,ux=vx/L,uy=vy/L,s5=ids?G5:1,G=REIHE.slice(0,Math.min(6,n)).map(function(p,i){return[x+(ux*p[0]-uy*p[1])*s5,y+(uy*p[0]+ux*p[1])*s5,i]}).sort(function(a,b){return a[0]+a[1]-b[0]-b[1]}),ok=true;
 G.forEach(function(p){var o=ort(V,p[0],p[1]);if(PI&&ids&&mann(ids[p[2]],dir,p[2],o[0],o[1],geht,[ux,uy]))return;ok=figur(id,dir,p[2],o[0],o[1],V.Z,geht)&&ok});return ok}
function drin(V,o){return o[0]>-60&&o[1]>-60&&o[0]<V.W+60&&o[1]<V.H+60}
function laufLage(t,tk){var d=Math.max(1,t.an-t.ab),e=Math.max(0,Math.min(d,tk-t.ab));if(tk>=t.an)return[t.x,t.y];if(PI)return[um(t.x0+dw(t.x-t.x0)*e/d),t.y0+(t.y-t.y0)*e/d];return[um(t.x0+Math.trunc(dw(t.x-t.x0)*e/d)),t.y0+Math.trunc((t.y-t.y0)*e/d)]}
function bandeLage(tk){return PI&&FEST?FEST:laufLage(B,tk)}
function alarmLage(a,tk){var i=(tk-LAGE.tick)/LAGE.schritt,n=a.p.length/2-1;i=Math.max(0,Math.min(n,i));var j=Math.min(n,Math.floor(i)),k=Math.min(n,j+1),f=i-j;return[um(a.p[j*2]+dw(a.p[k*2]-a.p[j*2])*f),a.p[j*2+1]+(a.p[k*2+1]-a.p[j*2+1])*f,dw(a.p[k*2]-a.p[j*2]),a.p[k*2+1]-a.p[j*2+1]]}
// Platz des Verstecks am Straßenrand: Seite und Abstand, an denen auf dem Kartenstück (WL1) kein Baum, Fels und Wasser steht. Bis die Antwort da ist, die Seite zum Betrachter
var SEITEN=[56,-56,70,-70,86,-86,104,-104];
function lagerPlatz(ruht){var key=B.e+':'+B.f+':'+B.x;if(!LAGER||LAGER.key!==key){var L=LAGER={key:key,dx:0,dy:0,rx:1,ry:0,st:0};frage({was:'lager',e:B.e,f:B.f}).then(function(o){if(o&&o.rx!=null&&LAGER===L){L.rx=o.rx;L.ry=o.ry;setze(L,56);L.st=1;A.plan()}},function(){})}
 L=LAGER;if(L.st===1&&ruht&&A.cam().lod<LOD_MIN){L.st=2;A.frage('wegplatz',{x:B.x,y:B.y}).then(function(a){if(LAGER!==L||!a||a.fehlt||!a.dinge)return;var S=quer(L),best=-1e9,bs=56;
   SEITEN.forEach(function(s,i){var px=520+S[0]*s*2,py=360+S[1]*s*2,m=200;a.dinge.forEach(function(d){if(d.r)m=Math.min(m,Math.hypot(d.x-px,(d.y-py)*1.4)-d.r-56)});(a.wasser||[]).forEach(function(w){m=Math.min(m,Math.hypot(w[0]-px,w[1]-py)-w[2]-60)});(a.weg||[]).forEach(function(w){m=Math.min(m,Math.hypot(w[0]-px,(w[1]-py)*1.4)-70)});m=Math.min(m,30)-i*3;if(m>best){best=m;bs=s}});
   setze(L,bs);L.frei=best;A.plan()},function(){})}return L}
function quer(L){var sx=(L.rx-L.ry)*32,sy=(L.rx+L.ry)*16,h=Math.hypot(sx,sy)||1,q=[-sy/h,sx/h];return q[1]<0?[-q[0],-q[1]]:q}      // quer zur Straße im Bild, + = zum Betrachter
function setze(L,s){var q=quer(L),X=q[0]*s,Y=q[1]*s*.8;L.dx=(X/32+Y/16)/2;L.dy=(Y/16-X/32)/2;L.vorn=s>0}
function bandeMalen(V,phase,ruht,tk){var st=B.st;if(!st)return false;
 if(st===1||st===5||st===6){if(!phase)return false;var p=bandeLage(tk);if(!dran(p[0],p[1]))return false;var o=ort(V,p[0]+.5,p[1]+.5);ZIELE.push({art:'bande',x:o[0],y:o[1]});if(!drin(V,o))return true;
  if(V.lod>=LOD_MIN||!trupp(V,p[0]+.5,p[1]+.5,dw(B.x-B.x0),B.y-B.y0,B.ids.length,'truppe-gang',B.ids,true))zeichen('bande',o[0],o[1]);schild(o[0],o[1]+6+(PI?26*G5/V.Z:0),t(st===1?'marke.hin':st===5?'marke.umzug':'marke.heim',{h:dauer(B.an-tk)}));mess.zuSehen.push('bande');return true}
 if(!dran(B.x,B.y))return false;var L=lagerPlatz(ruht),nah=V.lod<LOD_MIN,q=nah?ort(V,B.x+.5+L.dx*G5,B.y+.5+L.dy*G5):ort(V,B.x+.5,B.y+.5);if(nah&&phase!==(L.vorn?1:0))return false;if(!nah&&!phase)return false;ZIELE.push({art:'lager',x:q[0],y:q[1]-(nah?14*G5/V.Z:4)});if(!drin(V,q))return false;mess.zuSehen.push('lager');
 if(nah){var b=lagerBild(),z=V.Z/G5,x=q[0],y=q[1];if(PI){PI.unten('lagerB',BILD.lagerB,x,y,LX,LY,{m:G5});PI.ding('lager',BILD.lagerS,0,0,100,64,x,y,LX,LY,G5,{rand:0,schatten:0});feuer(x,y,z)}else A.g.drawImage(b,Math.round(x-LX/z),Math.round(y-LY/z),Math.round(b.width/z),Math.round(b.height/z));
  if(B.versteck&&B.versteck.last>0){var K=A.objekt('lager-platz');if(K&&PI)PI.ding('last',K.c,0,0,K.w,K.h,x+34/z,y+4/z,K.ax,K.ay,G5);else if(K)A.g.drawImage(K.c,Math.round(x+(34-K.ax)/z),Math.round(y+(4-K.ay)/z),Math.round(K.w/z),Math.round(K.h/z))}
  [[-48,10,0],[-10,14,3],[-16,22,2],[-41,-4,1]].slice(0,Math.min(4,B.ids.length)).sort(function(a,c){return a[1]-c[1]}).forEach(function(p,i){if(!PI||!mann(B.ids[i],p[2],i,x+p[0]/z,y+p[1]/z,false))figur('truppe-gang',p[2],i,x+p[0]/z,y+p[1]/z,z)})}
 else zeichen('zelt',q[0],q[1]);
 schild(q[0],q[1]+(nah?24*G5/V.Z+4:6),t(st===3?'marke.fund':st===4?'marke.kampf':'marke.lager'),st===3);return false}
// WL9 Träger: einer vorn, dahinter die Ochsenkarren (dieselben wie bei der Karawane), neben jedem Ochsen einer, der Rest hinterdrein; nach Tiefe sortiert, hinten zuerst
// NK12c5: dieselbe Ordnung mit Ochse und Wagen aus gk/nah/zug.js. Was genau auf dem Wagen liegt, meldet der Weltkern nicht, nur wie viel: Säcke oder leer
function traegerNeu(V,x,y,ux,uy,n,karren,ids,dir,last,id9){var qx=-uy,qy=ux,i,b,u=[ux,uy],k=G5*(N5.fern()?.85:1),tk=N5.schritt('beute'+id9,Math.hypot(x,y),performance.now());if(qx+qy<0){qx=-qx;qy=-qy}function wo(a,q){return ort(V,x+(ux*a+qx*q)*k,y+(uy*a+qy*q)*k)}function einer(a,q,i){var o=wo(a,q);if(i<n)mann(ids[i],dir,i,o[0],o[1],true,u)}
 einer(0,0,0);for(i=0;i<karren;i++){b=1.7+i*1.45;N5.gespann(PI,'karren'+id9+'-'+i,{ux:ux,uy:uy,takt:tk+i*.19,faehrt:true,fell:i%3,ware:last>0?0:6},wo(-b+.575,0),wo(-b,0));if(i+1<n)einer(-b+.75,.42,i+1)}for(i=karren+1;i<Math.min(n,karren+4);i++)einer(-(1.3+karren*1.45+(i-karren-1)*.42),0,i);return true}
function zugMalen(V,x,y,vx,vy,n,karren,ids,last,id9){var L=Math.hypot(vx,vy),ux=L?vx/L:1,uy=L?vy/L:0,qx=-uy,qy=ux,dir=Math.abs(ux)>=Math.abs(uy)?(ux<0?3:0):(uy<0?2:1),K=A.karre&&A.karre(dir),T=[[0,0,0]],i,b,ok=true;if(!karren||!K)return trupp(V,x,y,ux,uy,n,'truppe-gang',ids,true);if(N5)return traegerNeu(V,x,y,ux,uy,n,karren,ids,dir,last,id9);
 if(qx+qy<0){qx=-qx;qy=-qy}for(i=0;i<karren;i++){b=1+i*.95;T.push([-ux*b,-uy*b,-1]);if(i+1<n)T.push([-ux*(b-.55)+qx*.42,-uy*(b-.55)+qy*.42,i+1])}for(i=karren+1;i<Math.min(n,karren+4);i++){b=1.2+karren*.95+(i-karren-1)*.42;T.push([-ux*b,-uy*b,i])}
 T.sort(function(a,c){return a[0]+a[1]-c[0]-c[1]}).forEach(function(p){var o=ort(V,x+p[0],y+p[1]);if(p[2]<0&&PI)PI.ding('karren',K.c,0,0,K.w,K.h,o[0],o[1],K.ax,K.ay,1,{schatten:46});else if(PI&&p[2]>=0&&ids&&mann(ids[p[2]],dir,p[2],o[0],o[1],true))return;else if(p[2]<0)A.g.drawImage(K.c,Math.round(o[0]-K.ax/V.Z),Math.round(o[1]-K.ay/V.Z),Math.max(1,Math.round(K.w/V.Z)),Math.max(1,Math.round(K.h/V.Z)));else ok=figur('truppe-gang',dir,p[2],o[0],o[1],V.Z,true)&&ok});return ok}
function traegerMalen(V,tk){var lauf=false;if(WL9_AUS||!B.traeger)return false;B.traeger.forEach(function(t9,i){var p=laufLage(t9,tk);if(!dran(p[0],p[1]))return;var o=ort(V,p[0]+.5,p[1]+.5);if(tk<t9.an)lauf=true;ZIELE.push({art:'traeger',i:i,x:o[0],y:o[1]});if(!drin(V,o))return;mess.zuSehen.push('traeger');
  if(V.lod>=LOD_MIN||!zugMalen(V,p[0]+.5,p[1]+.5,dw(t9.x-t9.x0),t9.y-t9.y0,t9.ids.length,t9.karren|0,t9.ids,t9.last|0,i))zeichen('bande',o[0],o[1]);schild(o[0],o[1]+6+(PI?26*G5/V.Z:t9.karren&&V.lod<LOD_MIN?16/V.Z:0),t(t9.st===1?'marke.traeger':'marke.rueck',{h:dauer(t9.an-tk)}))});return lauf}
function alarmMalen(V,tk){var lauf=false;if(!LAGE)return false;LAGE.l.forEach(function(a){var p=alarmLage(a,tk);if(!dran(p[0],p[1]))return;var geht=a.st===1||a.st===3,o=ort(V,p[0]+.5,p[1]+.5),n=a.n;if(geht)lauf=true;ZIELE.push({art:'alarm',nr:a.nr,x:o[0],y:o[1]-4});if(!drin(V,o))return;mess.zuSehen.push('alarm'+a.st);
  var W=a.st<2,nah=V.lod<LOD_MIN;if(!nah||!trupp(V,p[0]+.5,p[1]+.5,geht?p[2]:1,geht?p[3]:0,W?1:n,W?'reise-village':'truppe-'+a.truppe,null,geht))zeichen(W?'zeuge':'soldaten',o[0],o[1]);
  schild(o[0],o[1]+6+(PI&&!W?26/V.Z:0),t(['marke.zeuge0','marke.zeuge','marke.sammeln','marke.marsch','marke.suche','marke.wache'][a.st],{n:n,o:a.ort,h:dauer((a.st===5?a.frei:a.bis)-tk)}),a.st===3||a.st===4)});return lauf}
// weltkarte.js ruft vor dem Verkehr (phase 0) und danach (phase 1). true gibt es nie: wer läuft, bekommt einen eigenen Takt, „fertig“ der Karte bleibt unberührt
var takt=0;
function malen(phase,CX,CY,Z,W,H,lod,ruht){if(!P&&!(B&&(B.st||LAGE&&LAGE.l.length||B.traeger&&B.traeger.length)))return;var t0=performance.now(),V={CX:CX,CY:CY,Z:Z,W:W,H:H,lod:lod,gk:lod>=LOD_MIN?kipp():null},tk=A.tick(),lauf=false;
 if(!phase){ZIELE=[];CHIPS=[];mess.zuSehen=[];mess.teil=0}
 if(phase&&P&&lod<=LOD_MAX){strassenMalen(V);wecken()}
 if(B){lauf=bandeMalen(V,phase,ruht,tk);if(phase){lauf=traegerMalen(V,tk)||lauf;lauf=alarmMalen(V,tk)||lauf}}
 if(phase&&P&&P.punkt)nadel(V,P.punkt,!P.grund);
 if(phase&&lauf&&!takt&&A.laeuft())takt=setTimeout(function(){takt=0;A.plan()},TAKT_MS);
 var ms=performance.now()-t0;mess.teil+=ms;if(phase){mess.ms=mess.teil;if(mess.ms>mess.maxMs)mess.maxMs=mess.ms}}

// ── Finger ──
// nächste Straße zum Finger: {k, x, y (Welt), d (Bildschirmpunkte)}; eine goldene höchstens GOLD_VOR weiter weg gewinnt
function schnapp(px,py,f){var c=A.cam(),Z=A.zf(),CX=(c.x-c.y)*32,CY=(c.x+c.y)*16-c.z*8,V={CX:CX,CY:CY,Z:Z,W:A.cv.width,H:A.cv.height,lod:c.lod,gk:kipp()},best=null,gold=null;
 SICHT.forEach(function(k){var L=k.l,v=Math.round((c.x-L[0])/WX)*WX,R=null,bd=1e18;for(var i=2;i<L.length;i+=2){var ax=((L[i-2]+v-L[i-1])*32-CX)/Z+V.W/2,ay=((L[i-2]+v+L[i-1])*16-V.CY)/Z+V.H/2,bx=((L[i]+v-L[i+1])*32-CX)/Z+V.W/2,by=((L[i]+v+L[i+1])*16-V.CY)/Z+V.H/2,rand=c.lod<LOD_MIN?400:80;if(V.gk){var g0=V.gk.p(L[i-2],L[i-1]),g1=V.gk.p(L[i],L[i+1]);ax=g0[0];ay=g0[1];bx=g1[0];by=g1[1];if(Math.abs(bx-ax)>2e4)continue}
   if(Math.max(ax,bx)<px-rand||Math.min(ax,bx)>px+rand||Math.max(ay,by)<py-rand||Math.min(ay,by)>py+rand)continue;var n=1;if(c.lod<LOD_MIN)n=Math.max(1,Math.min(32,Math.ceil(Math.hypot(L[i]-L[i-2],L[i+1]-L[i-1])/6)));
   for(var j=0;j<n;j++){var u0=j/n,u1=(j+1)/n,A0=[ax+(bx-ax)*u0,ay+(by-ay)*u0],A1=[ax+(bx-ax)*u1,ay+(by-ay)*u1];if(c.lod<LOD_MIN){A0=ort(V,L[i-2]+(L[i]-L[i-2])*u0,L[i-1]+(L[i+1]-L[i-1])*u0);A1=ort(V,L[i-2]+(L[i]-L[i-2])*u1,L[i-1]+(L[i+1]-L[i-1])*u1)}
    var dx=A1[0]-A0[0],dy=A1[1]-A0[1],q=dx*dx+dy*dy,s=q?((px-A0[0])*dx+(py-A0[1])*dy)/q:0;s=s<0?0:s>1?1:s;var ex=A0[0]+dx*s-px,ey=A0[1]+dy*s-py,d=ex*ex+ey*ey;if(d<bd){bd=d;var w=u0+(u1-u0)*s;R={k:k,x:um(Math.round(L[i-2]+(L[i]-L[i-2])*w)),y:Math.round(L[i-1]+(L[i+1]-L[i-1])*w)}}}}
  if(!R)return;R.d=Math.sqrt(bd)/f;if(!best||R.d<best.d)best=R;if(k.kar>0&&(!gold||R.d<gold.d))gold=R});
 if(!best||best.d>FINGER)return null;return gold&&gold.d<=FINGER&&gold.d<=best.d+GOLD_VOR?gold:best}
function tipp(cx,cy){if(!A||A.glob())return false;var s=skala(),px=(cx-s.r.left)*s.f,py=(cy-s.r.top)*s.f;
 if(P){tippPlatz(px,py,s.f,cx,cy);return true}
 if(!B||A.werkzeug())return false;var b=null,bd=26*s.f;ziele().forEach(function(z){var d=Math.hypot(z.x-px,z.y-py);if(d<bd){bd=d;b=z}});if(!b)return false;return antwort(b)}
function ziele(){return schicht()?ZIELE.concat(ZN):ZIELE}
function antwort(b){if(b.art==='lager')versteckAuf();else if(b.art==='bande')karteBande();else if(b.art==='traeger')karteTraeger(B.traeger[b.i]);else karteAlarm(b.nr);return true}
// Fenster von WL8 (wegversteck.js, erst beim ersten Antippen geladen); ohne es die kleine Karte hier. Move camp wählt die Straße wieder auf dieser Karte
var VL=null;
function versteckAuf(){if(root.AT3WEGLAUF&&root.AT3WEGLAUF.oeffne()){tafelWeg();return}      // WL10: jemand kommt oder der Kampf wartet
 function zeig(){var W=root.AT3WEGVERSTECK;tafelWeg();return !!(W&&W.zeige&&W.zeige({kern:A.kern,glad:root.AT3SPIEL&&root.AT3SPIEL.glad,umzug:function(){return platzieren({umzug:1})}}))}
 if(root.AT3WEGVERSTECK){if(!zeig())karteBande();return}if(VL)return;VL=document.createElement('script');VL.src=BASIS+'wegversteck.js?v='+A.V;VL.onload=function(){if(!zeig())karteBande()};VL.onerror=function(){VL=null;karteBande()};document.head.appendChild(VL)}
function tippPlatz(px,py,f,cx,cy){var c=A.cam();if(P.stufe==='sendet'||P.stufe==='wer')return;if(c.lod>LOD_MAX){var w=A.weltBei(cx,cy);if(w)springe(w.x,w.y,LOD_START);kasten=null;wecken(0);return}
 var h=schnapp(px,py,f),q=h?{x:h.x,y:h.y,e:h.k.e}:null;if(!q&&c.lod<2){var b=A.bodenPos(cx,cy);q={x:Math.floor(b.x),y:Math.floor(b.y),e:-1}}
 if(!q){P.punkt=null;P.grund=kasten&&!kasten.rest?'no_road':'laedt';P.stufe='absage';tafel();A.plan();wecken();return}
 waehle(q)}
function waehle(q){var p=P,nr=++p.nr;p.stufe='pruef';p.punkt={x:q.x,y:q.y};p.grund='';p.info=null;p.verkehr=null;tafel();A.plan();
 frage({was:'pruefe',x:q.x,y:q.y,e:q.e,umzug:p.umzug?1:0}).then(function(a){if(P!==p||p.nr!==nr)return;if(!a||a.grund){p.stufe='absage';p.grund=a&&a.grund||'not_ready';tafel();A.plan();wecken();return}
  p.info=a;p.punkt={x:a.x,y:a.y};p.stufe='vorschau';tafel();frei();A.plan();(function weiter(){frage({was:'verkehr',e:a.e,f:a.f}).then(function(v){if(P!==p||p.nr!==nr)return;if(v&&v.v){p.verkehr=v.v;var k=KANTEN.get(a.e);if(k&&v.v.karren+v.v.karawane===0)k.kar=0;if(p.stufe==='vorschau')tafel();A.plan();wecken();return}setTimeout(weiter,20)})})()})}
// Nadel nicht hinter der Tafel: Karte so weit schieben, dass sie frei steht
function frei(){if(!P||!P.punkt||!TA)return;var s=skala(),c=A.cam(),Z=A.zf(),V={CX:(c.x-c.y)*32,CY:(c.x+c.y)*16-c.z*8,Z:Z,W:A.cv.width,H:A.cv.height,lod:c.lod,gk:kipp()},o=ort(V,P.punkt.x,P.punkt.y),x=s.r.left+o[0]/s.f,y=s.r.top+o[1]/s.f,r=TA.getBoundingClientRect(),dx=0,dy=0;
 if(r.width>innerWidth*.7){if(y>r.top-24)dy=r.top-60-y}else if(x>r.left-40&&y>r.top-10)dx=r.left-70-x;if(y+dy<110)dy=110-y;if(dx||dy)A.schieben(dx,dy)}

// ── Tafel und Knopf ──
var TA=null,KN=null;
function el(a,k,s){var e=document.createElement(a);if(k)e.className=k;if(s!=null)e.textContent=s;return e}
function kn(s,fn,k){var b=el('button','knopf'+(k?' '+k:''),s);b.type='button';b.onclick=fn;return b}
function stil(){if(document.getElementById('wkStil'))return;var s=el('style');s.id='wkStil';s.textContent=
 '#wkKnopf{position:fixed;z-index:4;right:max(8px,env(safe-area-inset-right));bottom:max(8px,env(safe-area-inset-bottom));min-height:48px;max-width:calc(100% - 130px)}'+
 '#wkKnopf.an{background:var(--blut);color:var(--papier)}#wkKnopf[hidden],html.vb2:not([data-vbsicht=welt]) #wkKnopf,html.vbWahl #wkKnopf,html.vbBlatt #wkKnopf,html.wkAn #wkKnopf,html.wkAn #arenenKnopf{display:none!important}'+
 '#wkTafel{position:fixed;z-index:6;left:0;right:0;bottom:0;max-height:56%;overflow-y:auto;overscroll-behavior:contain;box-sizing:border-box;padding:8px max(10px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));font-size:18px;line-height:1.2}'+
 '#wkTafel h2{font-size:22px;margin:0 0 4px}#wkTafel p{margin:4px 0}#wkTafel table{width:100%;border-collapse:collapse;margin:4px 0}#wkTafel td{padding:2px 4px}#wkTafel td:last-child{text-align:right}'+
 '#wkTafel .wkReihe{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}#wkTafel .wkReihe .knopf{flex:1 1 auto;min-height:48px}#wkTafel .an{background:var(--blut);color:var(--papier)}'+
 '#wkTafel .wkLeute{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:6px 0}#wkTafel .wkLeute .knopf{text-align:left;min-height:48px;padding:4px 10px;overflow:hidden}#wkTafel .wkLeute small{display:block;font-size:15px}#wkTafel .wkUnten{position:sticky;bottom:0;background:var(--papier);padding-top:4px}'+
 '@media (orientation:landscape){#wkTafel{left:auto;width:min(400px,48%);max-height:calc(100% - 66px)}}';document.head.appendChild(s)}
// Vollbild: Das Textblatt der Karte geht nach einem Tippen auf, sobald sich die Zoomzeile ändert; wer hier springt, will es nicht
function blattZu(){if(root.AT3VB&&root.AT3VB.an&&root.AT3VB.blatt)root.AT3VB.blatt(false)}
function springe(x,y,l){A.geh(x,y,l);setTimeout(blattZu,0)}
function tafelWeg(){if(TA){TA.remove();TA=null;if(document.documentElement.classList.contains('wkAn')){blattZu();setTimeout(blattZu,0)}}document.documentElement.classList.remove('wkAn')}
function tafelNeu(){stil();var alt=TA,oben=alt?alt.scrollTop:0;if(!TA){TA=el('section','papier');TA.id='wkTafel';TA.setAttribute('role','dialog');document.body.appendChild(TA)}TA.textContent='';document.documentElement.classList.add('wkAn');setTimeout(function(){if(TA&&alt===TA)TA.scrollTop=oben},0);return TA}
function reihe(L,k){var d=el('div','wkReihe'+(k?' '+k:''));L.forEach(function(b){if(b)d.appendChild(b)});return d}
function zahl(v){return v<=0?t('vor.keine'):v<1?t('vor.selten'):String(Math.round(v))}
function zeileText(){var c=A.cam();if(A.glob()||c.lod>LOD_MAX)return t('such.weit');if(!kasten)return t('such.laedt');if(!SICHT.length)return t(kasten.rest?'such.laedt':'such.leer');var n=0,g=0;SICHT.forEach(function(k){if(k.kar!=null)n++;if(k.kar>0)g++});return n<SICHT.length||kasten.rest?t('such.zaehlt',{n:n,m:SICHT.length}):t(g?'such.fertig':'such.fertig0',{n:g,m:SICHT.length})}
// Kein Karren weit und breit: Knopf, der zur nächsten goldenen Straße führt
function goldFehlt(){return !!(P&&(P.sucht||kasten&&!kasten.rest&&!SICHT.some(function(k){return k.kar==null||k.kar>0})))}
function goldSuchen(){var p=P,c=A.cam(),q={was:'naechste',x:Math.round(c.x),y:Math.round(c.y),i:0};p.sucht=true;p.stufe='suche';tafel();(function weiter(){if(A.hand()){setTimeout(weiter,200);return}frage(q).then(function(a){if(P!==p)return;if(a&&a.i!=null){q.i=a.i;setTimeout(weiter,20);return}p.sucht=false;if(a&&a.e!=null){springe(a.x,a.y,LOD_START);kasten=null;SICHT=[]}else p.grund='gold';if(p.grund==='gold')p.stufe='absage';tafel();wecken()})})()}
function tafelZeile(){var gk=TA&&TA.querySelector('#wkGold');if(gk&&gk.hidden===goldFehlt())gk.hidden=!goldFehlt();var z=TA&&TA.querySelector('#wkZeile');if(z){var s=zeileText();if(z.textContent!==s)z.textContent=s}}
function urteil(v){var k=v.karren+v.karawane;return t(v.jeTag<1?'urteil.leer':v.soldaten>v.jeTag*.45?'urteil.soldaten':k>=3?'urteil.karren':k>0?'urteil.karrenselten':'urteil.leute')}
function tafel(){if(!P)return;var b=tafelNeu(),p=P,ab=kn(t('abbruch'),abbrechen);TA.setAttribute('data-stufe',p.stufe);
 if(p.stufe==='suche'||p.stufe==='absage'){b.appendChild(el('h2','',t(p.umzug?'such.titel.umzug':'such.titel')));if(p.stufe==='absage'){var a=el('p','schlecht',p.grund==='laedt'?t('such.laedt'):grundText(p.grund));a.id='wkGrund';a.setAttribute('role','alert');b.appendChild(a)}else b.appendChild(el('p','',t('such.text')));
  var z=el('p','leise',zeileText());z.id='wkZeile';b.appendChild(z);if(B&&B.alarm&&B.alarm.length)b.appendChild(el('p','leise',t('such.gesperrt')));var gk=kn(t(p.sucht?'such.sucht':'such.gold'),goldSuchen);gk.id='wkGold';gk.disabled=!!p.sucht;gk.hidden=!goldFehlt();b.appendChild(reihe([gk,ab]));return}
 if(p.stufe==='pruef'){b.appendChild(el('p','',t('pruef')));b.appendChild(reihe([ab]));return}
 if(p.stufe==='vorschau'){var I=p.info,v=p.verkehr,T2=el('table'),R=function(l,w,k){var r=el('tr');r.appendChild(el('td','',l));r.appendChild(el('td',k||'',w));T2.appendChild(r)},w=t('vor.zaehlt');b.appendChild(el('h2','',t('vor.titel',{s:t('s.'+I.rang),a:I.von,b:I.nach})));
  R(t('vor.gruppen'),v?zahl(v.jeTag):w);R(t('vor.karren'),v?zahl(v.karren+v.karawane):w,v&&v.karren+v.karawane>=1?'gut':'');R(t('vor.soldaten'),v?zahl(v.soldaten):w,v&&v.soldaten>=1?'schlecht':'');R(t('vor.leute'),v?zahl(v.wanderer+v.reiter):w);
  if(I.ticks!=null)R(t(p.umzug?'vor.weg.umzug':'vor.weg'),dauer(I.ticks));R(t('vor.boden'),t('vor.boden.text',{s:t('s.'+I.rang),g:t('g.'+I.bio)}));b.appendChild(T2);
  if(v)b.appendChild(el('p','',urteil(v)));if(I.gerutscht)b.appendChild(el('p','leise',t('vor.gerutscht')));
  b.appendChild(reihe([p.umzug?kn(t('vor.umzug'),umziehen,'an'):kn(t('vor.weiter'),leuteHolen,'an'),kn(t('vor.anders'),function(){p.nr++;p.punkt=null;p.stufe='suche';tafel();A.plan();wecken()}),ab],'wkUnten'));return}
 if(p.stufe==='wer'){b.appendChild(el('h2','',t('wer.titel',{n:p.max})));var G=root.AT3SPIEL&&root.AT3SPIEL.glad,per=G&&G.per||{},n=p.ids.length;if(!p.leute.some(function(l){return l.frei}))b.appendChild(el('p','',t('wer.keiner')));
  var D=el('div','wkLeute');p.leute.slice().sort(function(x,y){return y.frei-x.frei}).forEach(function(l){var g=per[l.id];if(!g)return;var an=p.ids.indexOf(l.id)>=0,k=kn((an?'✓ ':'')+g.name,function(){var i=p.ids.indexOf(l.id);if(i>=0)p.ids.splice(i,1);else if(p.ids.length<p.max)p.ids.push(l.id);tafel()},an?'an':'');
    k.setAttribute('data-id',l.id);k.setAttribute('aria-pressed',an?'true':'false');k.appendChild(el('small','',l.krank?t('wer.krank'):!l.frei?t('wer.fort'):t('wer.hp',{n:g.hp==null?100:g.hp})));k.disabled=!l.frei||!an&&n>=p.max;D.appendChild(k)});b.appendChild(D);
  b.appendChild(el('p','',t('wer.fuer')));b.appendChild(reihe([1,2,4,8].map(function(m){var an=!!(p.fuer&m),k=kn((an?'✓ ':'')+t('fuer.'+m),function(){p.fuer^=m;tafel()},an?'an':'');k.setAttribute('data-fuer',m);k.setAttribute('aria-pressed',an?'true':'false');return k})));
  var los=kn(!p.fuer?t('wer.fuer0'):n>1?t('wer.los',{n:n}):n?t('wer.los1'):t('wer.los0'),losschicken,n&&p.fuer?'an':'');los.id='wkLos';los.disabled=!n||!p.fuer;b.appendChild(reihe([los,kn(t('wer.zurueck'),function(){p.stufe='vorschau';tafel()}),ab],'wkUnten'));return}
 if(p.stufe==='sendet'){var s=el('p','',t(p.steht?'sendet.steht':'sendet'));b.appendChild(s);b.appendChild(reihe([kn(t('zu'),abbrechen)]))}}
function grundText(g){return T['grund.'+g]?t('grund.'+g):t('grund.sonst',{g:g})}
function meldung(titel,L,knoepfe){var b=tafelNeu();b.setAttribute('data-stufe','karte');if(titel)b.appendChild(el('h2','',titel));L.forEach(function(s){if(s)b.appendChild(el('p','',s))});b.appendChild(reihe((knoepfe||[]).concat([kn(t('zu'),tafelWeg)])))}

// ── Ablauf ──
function platzieren(o){if(!A||AUS)return false;o=o||{};if(o.umzug&&!(B&&B.st))return false;if(root.AT3VB&&root.AT3VB.an){if(root.AT3VB.ansicht!=='welt')root.AT3VB.zeige('welt');blattZu()}
 P={stufe:'suche',umzug:!!o.umzug,nr:0,punkt:null,grund:'',info:null,verkehr:null,ids:[],fuer:15,leute:[],max:0};kasten=null;var c=A.cam();if(A.glob()||c.lod<LOD_MIN||c.lod>LOD_MAX){var m=!A.glob()&&A.gesetzt()?[c.x,c.y]:mitte();springe(m[0],m[1],LOD_START);P.auto=1}tafel();A.plan();wecken(0);return true}
function mitte(){var G=root.AT3SPIEL&&root.AT3SPIEL.glad;return G&&G.markt?G.markt:[A.cam().x,A.cam().y]}
function abbrechen(){P=null;kasten=null;SICHT=[];FOLIE=NEU=FREI=null;clearTimeout(uhr);uhr=0;tafelWeg();knopfNeu();A.plan()}
function leuteHolen(){var p=P;frage({was:'leute'}).then(function(a){if(P!==p||!a)return;p.leute=a.l||[];p.max=a.max||0;p.ids=p.ids.filter(function(id){return p.leute.some(function(l){return l.id===id&&l.frei})});p.stufe='wer';tafel();TA.scrollTop=0})}
function kennung(){return'wk'+Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36)}
function senden(art,w){var p=P;p.stufe='sendet';p.steht=!A.laeuft();p.q=w.q;p.art=art;LOS=p;A.kern.befehl(art,w);tafel();setTimeout(function(){if(P===p&&p.stufe==='sendet'&&!p.steht){p.steht=!A.laeuft();if(p.steht)tafel()}},2500)}
function losschicken(){var p=P;senden('wlLos',{q:kennung(),x:p.info.x,y:p.info.y,ids:p.ids.slice(),fuer:p.fuer})}
function umziehen(){senden('wlUmzug',{q:B.q,x:P.info.x,y:P.info.y})}
function beiMeldung(d){var alt=B&&B.meld&&B.meld.tick+B.meld.art;B=d||null;var m=B&&B.meld;
 if(LOS&&m&&m.q===LOS.q&&m.art===LOS.art&&m.tick+m.art!==alt){var p=LOS;LOS=null;if(m.ok){if(P===p)abbrechen();if(!P)meldung('',[t(p.umzug?'umzug.ok':'los.ok',{h:dauer(B.an-B.ab)})])}else if(P===p){p.stufe='absage';p.grund=m.grund;if(m.grund==='nobody'||m.grund==='busy')p.punkt=null;tafel()}}
 lageHolen();knopfNeu();A.plan()}
// Lage von Zeugen und Soldaten: nur solange es einen Alarm gibt und die Karte zu sehen ist; neu, bevor die Vorausschau endet
var lageT=0,lageLaeuft=false;
function sichtbar(){return !document.hidden&&(!root.AT3VB||!root.AT3VB.an||!root.AT3VB.vb2||root.AT3VB.ansicht==='welt')}
function lageHolen(){clearTimeout(lageT);if(!B||!B.alarm||!B.alarm.length){if(LAGE){LAGE=null;A.plan()}return}if(lageLaeuft)return;if(!sichtbar()){lageT=setTimeout(lageHolen,1000);return}lageLaeuft=true;var n=B.n;
 frage({was:'lage'}).then(function(a){lageLaeuft=false;if(a&&a.l){LAGE=a;LAGEN++;A.plan()}if(B&&B.n!==n){lageHolen();return}lageT=setTimeout(lageHolen,LAGE&&LAGE.l.some(function(q){return q.st===1||q.st===3})?1500:10000)},function(){lageLaeuft=false;lageT=setTimeout(lageHolen,3000)})}
function hinzeigen(){tafelWeg();var st=B.st,p=st===1||st===5||st===6?bandeLage(A.tick()):[B.x,B.y],c=A.cam();springe(p[0],p[1],A.glob()||c.lod>LOD_MAX?LOD_START:c.lod);A.plan()}
// NK15 Folgen: Die Karte rückt je Bild auf die Bande (unterwegs) oder ihr Versteck, Ziehen beendet es. In der neuen Nahansicht rückt sie vor jedem Bild (gk/nah/trupps.js), die Bande steht darin genau dort (FEST)
var FOLGT=false,FEST=null;
function laeuftWeg(){return !!B&&(B.st===1||B.st===5||B.st===6)}
function folgen(an){FOLGT=!!an&&!!(B&&B.st);if(FOLGT){A.folgeAus();var c=A.cam(),p=laeuftWeg()?bandeLage(A.tick()):[B.x,B.y];if(A.glob()||c.lod>LOD_MAX)springe(p[0],p[1],LOD_START);folgeTakt()}if(A)A.plan();return FOLGT}
function folgeTakt(){if(!FOLGT)return;if(!schicht()&&A.laeuft())A.plan();setTimeout(folgeTakt,TAKT_MS/2)}
function folge(nah){if(!nah&&schicht())return;FEST=null;if(!FOLGT)return;if(!B||!B.st){FOLGT=false;return}var tk=A.tick(),d=Math.max(1,B.an-B.ab),e=Math.max(0,Math.min(1,(tk-B.ab)/d)),p=laeuftWeg()?[um(B.x0+dw(B.x-B.x0)*e),B.y0+(B.y-B.y0)*e]:[B.x,B.y];A.blick(p[0]+.5,p[1]+.5);if(nah&&laeuftWeg())FEST=p}
function ziehen(){FOLGT=false}
function karteBande(){var h=dauer(B.an-A.tick()),v=B.versteck||{},L=[t('karte.'+B.st,{n:B.ids.length,h:h})];if(v.last||v.gold||v.ochsen&&v.ochsen.length)L.push(t('karte.beute',{w:v.last|0,g:v.gold|0,o:v.ochsen?v.ochsen.length:0}));if(LAGE)LAGE.l.forEach(function(a){if(a.st<4)L.push(alarmText(a))});meldung(t('karte.titel'),L,[kn(t('karte.hin'),hinzeigen,'an'),kn(t(FOLGT?'karte.nichtfolgen':'karte.folgen'),function(){tafelWeg();folgen(!FOLGT)})])}
function karteTraeger(q){if(q)meldung('',[t(q.st===2?'karte.rueck':q.karren?'karte.traeger.karren':'karte.traeger',{n:q.ids.length,h:dauer(q.an-A.tick()),k:q.karren|0,w:q.last|0})])}      // WL9
function alarmText(a){var tk=A.tick(),h=dauer((a.st===5?a.frei:a.bis)-tk);if(a.st===0)return t('karte.zeuge0',{h:h});if(a.st===1)return t('karte.zeuge',{o:a.ort,h:h});return t('karte.soldaten',{n:a.n,o:a.ort})+' '+t('karte.soldaten.'+a.st,{h:h})}
function karteAlarm(nr){var a=LAGE&&LAGE.l.filter(function(q){return q.nr===nr})[0];if(a)meldung('',[alarmText(a)])}
function knopfNeu(){if(!KN)return;var G=root.AT3SPIEL&&root.AT3SPIEL.glad,st=B&&B.st||0,da=!!(G&&G.platz)&&!A.werkzeug();if(KN.hidden===da)KN.hidden=!da;var sold=st===2&&LAGE?LAGE.l.filter(function(a){return a.e===B.e&&(a.st===2||a.st===3)})[0]:null,s=sold?t('knopf.alarm',{h:dauer(sold.an-A.tick())}):st?t('knopf.'+st,{h:dauer(B.an-A.tick())}):t('knopf');var kurz=document.documentElement.classList.contains('gkHandy')?s===t('knopf')?t('knopf.kurz'):s.replace(/^Gang: /,''):s;if(KN.textContent!==kurz){KN.textContent=kurz;if(kurz===s)KN.removeAttribute('aria-label');else KN.setAttribute('aria-label',s)}KN.classList.toggle('an',st===3||!!sold)}
function start(api){A=api;if(AUS||!A.kern||!A.kern.glaDaten)return null;BASIS=api.BASIS;
 fetch(BASIS+'sprache/wegkarte-en.json?v='+api.V).then(function(r){return r.json()}).then(function(j){T=j;stil();KN=el('button','knopf');KN.id='wkKnopf';KN.type='button';KN.hidden=true;KN.onclick=function(){if(B&&B.st>=2&&B.st<=4)versteckAuf();else if(B&&B.st)karteBande();else platzieren()};
  var V2=root.AT3VB&&root.AT3VB.an&&root.AT3VB.vb2,rk=document.getElementById('reicheKnopf');if(!V2&&rk){KN.style.cssText='position:static;max-width:none';KN.className='knopf klein';rk.parentNode.insertBefore(KN,rk.nextSibling)}else document.body.appendChild(KN);
  root.addEventListener('at3:wegelager',function(e){beiMeldung(e.detail)});B=A.kern.zustand&&A.kern.zustand.wegelager||null;if(B)lageHolen();knopfNeu();setInterval(function(){if(sichtbar())knopfNeu()},1000);
  if(root.MutationObserver)new MutationObserver(function(){if(P&&!sichtbar()&&root.AT3VB.ansicht!=null&&!root.AT3VB.blende)abbrechen();else if(TA&&!P&&!sichtbar())tafelWeg()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-vbsicht']});
  document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;if(P)abbrechen();else if(TA)tafelWeg()});WK.bereit=true;(root.AT3TRUPPQ=root.AT3TRUPPQ||{}).hinterhalt={nah:malenNah,folge:folge,folgt:function(){return FOLGT},tipp:function(d){var b=null,m=1e9;ZN.forEach(function(z){var e=Math.hypot(z.x-d.bx-d.bw/2,z.y-d.by-d.bh/2);if(e<m){m=e;b=z}});return !!b&&antwort(b)}};A.plan()},function(e){console.warn('Ambush map:',e)});return WK}
var WK={AUS:AUS,daten:daten,start:start,malen:malen,tipp:tipp,folgen:folgen,folge:folge,ziehen:ziehen,folgt:function(){return FOLGT},platzieren:platzieren,abbrechen:abbrechen,mess:mess,bereit:false,
 zustand:function(){return{an:!!P,stufe:P?P.stufe:TA?'karte':'',grund:P?P.grund:'',punkt:P&&P.punkt,info:P&&P.info,verkehr:P&&P.verkehr,sicht:SICHT.map(function(k){return{e:k.e,kar:k.kar}}),rest:kasten?kasten.rest:-1,lager:LAGER,lage:LAGE,wo:LAGE?LAGE.l.map(function(a){return alarmLage(a,A.tick())}):[],ziele:ziele(),bande:B&&B.st?bandeLage(A.tick()):null}},
 lauf:function(e){var k=KANTEN.get(e);return k&&k.l},bildschirm:function(x,y){var s=skala(),c=A.cam(),o=ort({CX:(c.x-c.y)*32,CY:(c.x+c.y)*16-c.z*8,Z:A.zf(),W:A.cv.width,H:A.cv.height,lod:c.lod,gk:kipp()},x,y);return[s.r.left+o[0]/s.f,s.r.top+o[1]/s.f]},lagerBild:function(){return lagerBild()}};
if(NODE)module.exports=WK;else root.AT3WEGKARTE=WK;
})(typeof self!=='undefined'?self:this);
