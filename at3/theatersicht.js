// WAS DIE DATEI TUT: N12i1c2 Rückmeldung „Theatergäste sitzen“ (Thomas 07.12.2026): verdeckt auf der Karte, was von einem Theatergast hinter Außenmauer, Rängen, Bühne oder
// Bühnenhaus liegt (wie die Arena „hinter dem Ring“), statt ihn über die Kante zu malen. Sichtstrahl zum Betrachter (x + t, y + t, Höhe + 32 t, wie theatergaeste.js verdeckt)
// gegen den Bauplan des Theaters (theater-sitze.js geo aus tools/at3-theater.py, dieselben Maße wie die 4 Ganzbilder): Ergebnis = wie viele Kartenpunkte über dem Anker
// der Figur verdeckt sind; die Karte (weltkarte.js) zeichnet nur den Teil darüber. Sitzende: Strahl ab der Oberkante der Bank (Regel 1), die Füße davor verdeckt die Stufe.
// Zeichenfolge von hinten nach vorn (Regel 4) macht weltkarte.js für die Theatergäste. Kosten (Regel 20): Sitzplätze vorberechnet (geo.sicht), Gehende einmal je Punkt gerechnet
// und gemerkt (höchstens 1,5 ms neue Strahlen je Bild), beim Zeichnen nur ein Nachschlagen und ein Ausschnitt; nichts wächst mit der Welt. Läuft im Hauptkern, geladen von weltkarte.js mit dem ersten Theatergast.
// Notausschalter ?thsicht=0 (Datei wird nicht geladen, Gäste wie vorher über allem). First Person verdeckt selbst über das Höhenfeld (theater-fp.json).
(function(root){
'use strict';
var WX=614400, S=null, G=null, PL=[], BUDGET=1.5, bildMs=0, AN=true, CACHE=new Map(), TH=[], thT=0, info={an:true,geprueft:0,ganz:0,teil:0,frei:0,wartet:0,ms:0}, KOPF={sitzt:30,steht:44}, kopfT=0, LETZT=[];
function laden(){if(root.AT3SITZE_THEATER){S=root.AT3SITZE_THEATER;G=S.geo||null;return}
 if(laden.l)return;laden.l=1;var e=root.document.createElement('script');e.src='theater-sitze.js'+(root.location.search||'');e.onload=function(){S=root.AT3SITZE_THEATER;G=S&&S.geo||null};root.document.head.appendChild(e)}
// Höhe des Bauplans (Kartenpunkte) im Bauplan quer a, tief b (Tor bei b = L); 0 = kein Bau
function hoehe(a,b){var g=G,H=g.haus,B=g.buehne,T=g.btreppe;
 if(a>=H.a0&&a<=H.a1&&b>=H.b0&&b<=H.b1)return H.first+(H.z-H.first)*(b-H.b0)/(H.b1-H.b0);
 if(a>=B.a0&&a<=B.a1&&b>=g.cb&&b<=B.b1)return B.z;
 if(Math.abs(a-g.ca)<T.halb&&b<g.cb&&b>=g.cb-T.b)return 2+(B.z-2)*(b-(g.cb-T.b))/T.b;
 if(b>g.cb)return 0;var da=a-g.ca,db=g.cb-b,r=Math.sqrt(da*da+db*db);if(r>=g.ra)return 0;
 var R=g.ringe;for(var i=0;i<R.length;i++){var q=R[i];if(r>=q[0]&&r<q[1]){var z=q[2];
  if(q[3]===2){var th=Math.atan2(db,da)*180/Math.PI;for(var k=0;k<g.treppen.length;k++)if(Math.abs((th-g.treppen[k])*Math.PI/180)*r<g.treppeB){if((r-q[0])/(q[1]-q[0])<.5)z-=g.stufe;break}}
  return z}}return 0}
// Fläche der Lage (u, v in Feldern, Welt) → Bauplan (wie theatergaeste.js feldLokal umgekehrt)
function hoeheLage(d,u,v){var L=G.L;return d===0?hoehe(u,v):d===1?hoehe(v,u):d===2?hoehe(u,L-v):hoehe(v,L-u)}
// verdeckte Kartenpunkte über dem Punkt (u, v, z), ≤ 0 = frei. Schritt 1/64 Feld (fein 1/256 wie tools/at3-theater.py)
function strahl(d,u,v,z,fein){var best=-1e9,st=fein?8:2,n=Math.ceil((G.zmax-z)*st)+1;for(var k=1;k<=n;k++){var t=k/32/st,h=hoeheLage(d,u+t,v+t)-z-32*t;if(h>best)best=h}return best}
function theater(){var t=root.performance.now();if(t-thT<500)return TH;thT=t;TH=[];var k=root.AT3SPIEL&&root.AT3SPIEL.komplett;
 if(k&&k.bauten)k.bauten.forEach(function(b,a){if(b.id==='park-theatre'&&TH.length<4)TH.push({a:a,x:k.x0+b.x,y:k.y0+b.y,w:b.w,h:b.h,d:b.dreh&3})});
 if(t-kopfT>1000){kopfT=t;var Z=root.AT3SITZSPIEL,m=Z&&Z.info().mass;if(m&&m[1])KOPF.sitzt=m[1].ay}return TH}
// Sitzplätze: vorberechnet im Bauplan (geo.sicht, Schritt 1/256 Feld), je Lage nach Platz in 1/16 Feld nachgeschlagen
var LAGEN=['theater-vorn','theater-vorn-i','theater-hinten','theater-hinten-i'];
function platz(d,u,v){var M=PL[d];if(!M){M=PL[d]=new Map();var P=S[LAGEN[d]].plaetze,Q=G.sicht&&G.sicht[LAGEN[d]];if(Q)for(var i=0;i<P.length;i++)M.set(P[i][0]*1024+P[i][1],Q[i])}
 return M.get(Math.round(u*16)*1024+Math.round(v*16))}
// Für die Karte: verdeckte Kartenpunkte über dem Anker der Figur (0 = ganz sichtbar, ≥ kopf = ganz verdeckt). x, y Welt (Felder), z = Höhe des Ankers über dem Boden, sitzt: Anker 4 unter der Bank
var V={};
V.verdeckt=function(x,y,z,sitzt){if(!AN||!G)return 0;var L=theater();for(var i=0;i<L.length;i++){var T=L[i],u=x-T.x;u-=Math.round(u/WX)*WX;var v=y-T.y;
  if(u<-.5||v<-.5||u>T.w+.5||v>T.h+.5)continue;var zr=sitzt?z+4:z,key=(((i*4+T.d)*2+(sitzt?1:0))*1024+Math.round(u*64))*1024*128+Math.round(v*64)*128+Math.round(zr),c=CACHE.get(key);
  if(c===undefined&&sitzt)c=platz(T.d,u,v);
  if(c===undefined){if(bildMs>BUDGET){info.wartet++;return 999}var t0=root.performance.now(),h=strahl(T.d,u,v,zr);c=h>0?Math.ceil(h+zr-z):0;if(CACHE.size>20000)CACHE.clear();CACHE.set(key,c);var dt=root.performance.now()-t0;bildMs+=dt;info.ms+=dt}
  info.geprueft++;if(c<=0)info.frei++;else if(c>=(sitzt?KOPF.sitzt:KOPF.steht))info.ganz++;else info.teil++;
  if(LETZT.length<2000)LETZT.push([i,u,v,z,sitzt,c]);return c}return 0};
V.kopf=function(sitzt){return sitzt?KOPF.sitzt:KOPF.steht};
V.bild=function(){info.geprueft=info.ganz=info.teil=info.frei=info.wartet=0;bildMs=0;LETZT=[]};      // zu Beginn jedes Bilds (weltkarte.js); Regel 20: neue Strahlen höchstens BUDGET ms je Bild, der Rest bleibt bis zum nächsten Bild verdeckt
V.info=function(){return{an:AN&&!!G,geprueft:info.geprueft,ganz:info.ganz,teil:info.teil,frei:info.frei,wartet:info.wartet,ms:+info.ms.toFixed(2),merk:CACHE.size,kopf:KOPF}};
V.an=function(x){AN=!!x};V.hoehe=function(d,u,v){return G?hoeheLage(d,u,v):null};
// Prüfung für die Tests: jeden im letzten Bild gezeichneten Gast fein nachrechnen (Schritt 1/128 Feld); ueberMauer = sichtbar gezeichnet, obwohl mehr als 2 Kartenpunkte verdeckt wären
V.pruefen=function(){var L=theater(),n=0,f=0,max=0;LETZT.forEach(function(q){var T=L[q[0]];if(!T)return;var zr=q[4]?q[3]+4:q[3],h=strahl(T.d,q[1],q[2],zr,true),soll=h>0?h+zr-q[3]:0;n++;
  var fehl=soll-q[5];if(fehl>max)max=fehl;if(fehl>2)f++});return{geprueft:n,ueberMauer:f,maxFehl:+max.toFixed(1)}};
laden();root.AT3THEATERSICHT=V;
})(typeof self!=='undefined'?self:globalThis);
