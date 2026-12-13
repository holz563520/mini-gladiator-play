// WAS DIE DATEI TUT: Straßenlauf je Verbindung als Linie (AT3 Schritt LW1a, LEBEN_FAHRPLAN.md, 13.12.2026). Reisende auf der Karte folgen der echten, geschwungenen
// Straße statt der Luftlinie von Ortsmitte zu Ortsmitte. Je Verbindung (Kante des Ortsnetzes aus reisen.js / W1b) einmal: Zellenlauf wie strassen.js lauf (Breitensuche
// über Straßenzellen, nicht durch einen dritten Ort), je Zelle der Feinlauf aus weltgen.js wegLinienFein (Schritt 8 = genau der Lauf des Kartenstücks, wie rastplatz.js):
// Eingang (Kante → Knoten) vorwärts, Ausgang rückwärts (Knoten → Kante). Ergebnis: Punktliste in Weltfeldern (über die Naht entfaltet) mit aufsummierter Länge.
// Die Linie beginnt und endet genau am Ortspunkt des Netzes (wegsuche.js netzBauen = weltgen.js ortPunkt = Knoten der Ortszelle).
// Nur Darstellung: reisen.js lage(z,i,t,fein) nutzt die Linie nur, wenn fein gesetzt ist (verkehr.js). Spielrechnung (angriffzug.js, reiseInfo) bleibt auf der Geraden,
// darum hängen Spielstand und Fingerabdruck nie davon ab, welche Linien gerade im Speicher liegen. Reisezeit und Ankunft unverändert (Anteil der Zeit = Anteil der Länge).
// Seewege und Fähren (Kante Art 8, B12) bleiben gerade. Fehlt die Linie noch, gilt die Gerade als Ersatz (Regel 20, Sichtbares zuerst); fehlende Linien werden gemerkt und
// in arbeiten(ms) nachgerechnet (verkehr.js am Ende jeder Frage, Zeitanteil BUDGET_MS).
// Kerne: Weltkern (dort liegt die Erde, weltgen.js ist geladen). Empfehlung ohne Rückfrage: nicht im Helferkern, weil dessen Aufträge über den festen Verteiler laufen und die
// Welt auf sie wartet; eine Linie kostet rund 0,1 ms je Erdzelle (eine Verbindung ≈ 5 Zellen ≈ 0,5 ms), das passt in den Zeitanteil.
// Speicher: höchstens MAX_LINIEN Linien, die am längsten nicht gebrauchte fällt heraus; Zellenläufe höchstens MAX_ZL. Kosten hängen nur an den Verbindungen im Bild,
// nie an der Weltgröße (Regel 14). Notausschalter ?lw1a=0 (lage und routeZellen wie vorher).
// Wiederverwendet: Breitensuche aus strassen.js lauf, wegLinienFein aus weltgen.js, Lage-Muster aus rastplatz.js.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]lw1a=0/.test(root.location.search||''));
var GW=600, GH=300, N=GW*GH, ZF=1024, WX=GW*ZF;
// Vorschläge (Regel 11)
var MAX_LINIEN=768, MAX_ZL=16384, BUDGET_MS=3, BFS_MAX=40000, RAND=64;      // RAND: Felder, die ein Lauf über seine Erdzelle hinausragen kann (Verschiebung ≤ 38)
var jetzt=typeof performance!=='undefined'?function(){return performance.now()}:function(){return Date.now()};
var LADE=false;
function WG(){if(root.AT3WG)return root.AT3WG;if(typeof module!=='undefined'&&module.exports){try{return require('./weltgen.js')}catch(x){return null}}
 if(!LADE&&typeof root.importScripts==='function'){LADE=true;try{root.importScripts('weltgen.js'+(root.location&&root.location.search||''))}catch(x){}}return root.AT3WG||null}

var S=null;
function zustand(A,seed){if(S&&S.A===A&&S.seed===seed)return S;
 S={A:A,seed:seed,L:new Map(),Z:new Map(),offen:[],wart:new Set(),mark:null,vor:null,stamp:0,st:{gebaut:0,ohne:0,ms:0,maxMs:0,raus:0,punkte:0}};return S}

function nb(i,r){if(r===0)return(i+1)%GW?i+1:i+1-GW;if(r===2)return i%GW?i-1:i-1+GW;if(r===1)return i+GW<N?i+GW:-1;return i>=GW?i-GW:-1}
// Zellenlauf der Kante k von Ort K[k*4] nach Ort K[k*4+1] (Erdzellen), null = Seeweg oder kein Lauf. Wie strassen.js lauf.
function zellen(A,seed,k){if(AUS||!A||!A.kanten||!A.weg)return null;var s=zustand(A,seed>>>0);if(s.Z.has(k))return s.Z.get(k);var K=A.kanten,r=null;
 if(!(K[k*4+3]&8)){if(!s.mark){s.mark=new Int32Array(N);s.vor=new Uint8Array(N);s.q=new Int32Array(BFS_MAX+8)}
  var a=A.orte[K[k*4]]&0xffffff,b=A.orte[K[k*4+1]]&0xffffff,M=s.mark,V=s.vor,Q=s.q,st=++s.stamp,h=0,t=1,da=a===b,i,j,q,w;M[a]=st;Q[0]=a;
  while(!da&&h<t){i=Q[h++];w=A.weg[i]&15;for(q=0;q<4;q++){if(!(w>>q&1))continue;j=nb(i,q);if(j<0||M[j]===st||!(A.weg[j]>>(q^2)&1))continue;M[j]=st;V[j]=q^2;
    if(j===b){da=true;break}if(A.ort[j]&15)continue;if(t<BFS_MAX)Q[t++]=j}}
  if(da&&a!==b){var P=[];for(i=b;;){P.push(i);if(i===a)break;i=nb(i,V[i])}P.reverse();r=Int32Array.from(P)}}
 if(s.Z.size>=MAX_ZL)s.Z.clear();s.Z.set(k,r);return r}
// Richtung von Zelle c zur Nachbarzelle d (0 Ost, 1 Süd, 2 West, 3 Nord), −1 = keine Nachbarn
function richtung(c,d){for(var q=0;q<4;q++)if(nb(c,q)===d)return q;return -1}

// Linie der Kante k bauen: {x:Int32Array, y:Int32Array, s:Float64Array (Länge bis Punkt), len}, null = kein Lauf
function bauen(A,seed,k){var P=zellen(A,seed,k);if(!P||P.length<2)return null;var G=WG();if(!G||!G.wegLinienFein)return null;
 var X=[],Y=[],m=P.length;
 function fein(c,q){var L=G.wegLinienFein(seed,A,c%GW,(c/GW)|0,8);for(var u=0;u<L.length;u++)if(L[u].q===q&&!L[u].see)return L[u];return null}
 function dazu(x,y){if(X.length){var px=X[X.length-1];var dx=x-px;if(dx>WX/2)x-=WX;else if(dx<-WX/2)x+=WX;if(x===px&&y===Y[Y.length-1])return}X.push(x);Y.push(y)}
 for(var j=0;j<m;j++){var c=P[j],l,u;
  if(j>0){l=fein(c,richtung(c,P[j-1]));if(!l)return null;for(u=0;u<l.x.length;u++)dazu(l.x[u],l.y[u])}          // Eingang: Kante → Knoten
  if(j<m-1){l=fein(c,richtung(c,P[j+1]));if(!l)return null;for(u=l.x.length-1;u>=0;u--)dazu(l.x[u],l.y[u])}}   // Ausgang: Knoten → Kante
 var n=X.length;if(n<2)return null;var sx=new Int32Array(n),sy=new Int32Array(n),sl=new Float64Array(n),len=0;
 for(var e=0;e<n;e++){sx[e]=X[e];sy[e]=Y[e];if(e)len+=Math.hypot(X[e]-X[e-1],Y[e]-Y[e-1]);sl[e]=len}
 return{x:sx,y:sy,s:sl,len:len,k:k}}

// Linie aus dem Speicher (zuletzt gebraucht ans Ende) oder null; fehlende werden für arbeiten() gemerkt
function linie(A,seed,k){if(AUS||!A)return null;var s=zustand(A,seed>>>0),l=s.L.get(k);
 if(l!==undefined){s.L.delete(k);s.L.set(k,l);return l}
 if(!s.wart.has(k)){s.wart.add(k);s.offen.push(k)}return null}
// Fehlende Linien nachrechnen, höchstens ms Millisekunden (wenigstens eine)
function arbeiten(ms){var s=S;if(!s||!s.offen.length)return 0;var t0=jetzt(),n=0,lim=ms==null?BUDGET_MS:ms;
 while(s.offen.length){var k=s.offen.shift();s.wart.delete(k);if(s.L.has(k))continue;var t1=jetzt(),l=bauen(s.A,s.seed,k),d=jetzt()-t1;
  s.st.ms+=d;if(d>s.st.maxMs)s.st.maxMs=d;if(l){s.st.gebaut++;s.st.punkte+=l.x.length}else s.st.ohne++;
  s.L.set(k,l);while(s.L.size>MAX_LINIEN){s.L.delete(s.L.keys().next().value);s.st.raus++}n++;if(jetzt()-t0>=lim)break}
 return n}
// Punkt in Länge sl (von Anfang der Linie): [x, y] in Feldern (x entfaltet)
function punkt(l,sl){var S_=l.s,n=S_.length;if(sl<=0)return[l.x[0],l.y[0]];if(sl>=l.len)return[l.x[n-1],l.y[n-1]];
 var lo=0,hi=n-1;while(hi-lo>1){var m=(lo+hi)>>1;if(S_[m]<=sl)lo=m;else hi=m}var d=S_[hi]-S_[lo],f=d>0?(sl-S_[lo])/d:0;
 return[l.x[lo]+(l.x[hi]-l.x[lo])*f,l.y[lo]+(l.y[hi]-l.y[lo])*f]}
function um(x){x=Math.trunc(x);x%=WX;return x<0?x+WX:x}
// Lage auf der Kante e (Reise von Ort a aus), f von d Ticks vergangen, H Ticks Vorschau für die Bewegung auf der Karte (Sehne zum Punkt in H Ticks).
// Liefert {x,y,vx,vy (tausendstel Feld je Tick),fein:true} oder null (Seeweg, kein Lauf, Linie noch nicht im Speicher).
function lage(z,e,a,f,d,H){if(AUS||!z||!z.wg||!z.wg.ans)return null;var A=z.wg.ans,K=A.kanten;if(!K||e<0||(K[e*4+3]&8))return null;
 var l=linie(A,z.wg.seed,e);if(!l)return null;var rueck=K[e*4]!==a,L=l.len,s0=d>0?L*f/d:0;
 var h=H>0?H:20,f2=Math.min(d,f+h),s1=d>0?L*f2/d:0;if(rueck){s0=L-s0;s1=L-s1}
 var p=punkt(l,s0),q=punkt(l,s1),dt=f2-f;
 return{x:um(p[0]),y:Math.trunc(p[1]),vx:dt>0?Math.trunc((q[0]-p[0])*1000/dt):0,vy:dt>0?Math.trunc((q[1]-p[1])*1000/dt):0,fein:true}}
// Verkehrszellen (Kantenlänge zl Felder, zx Zellen je Reihe), die der Lauf der Kante k berühren kann, in die Menge M (Schlüssel cy*zx+cx)
function zellenRaster(A,seed,k,zl,zx,M){var P=zellen(A,seed,k);if(!P)return 0;var GH_F=GH*ZF;
 for(var j=0;j<P.length;j++){var cx=P[j]%GW,cy=(P[j]/GW)|0,x0=cx*ZF-RAND,x1=cx*ZF+ZF+RAND,y0=Math.max(0,cy*ZF-RAND),y1=Math.min(GH_F-1,cy*ZF+ZF+RAND);
  for(var yy=Math.floor(y0/zl);yy<=Math.floor(y1/zl);yy++)for(var xx=Math.floor(x0/zl);xx<=Math.floor(x1/zl);xx++)M.add(yy*zx+(((xx%zx)+zx)%zx))}
 return P.length}
function stand(){return S?{linien:S.L.size,offen:S.offen.length,zellenlaeufe:S.Z.size,gebaut:S.st.gebaut,ohne:S.st.ohne,ms:S.st.ms,maxMs:S.st.maxMs,raus:S.st.raus,punkte:S.st.punkte}:null}
function leeren(){S=null}

var SL={AUS:AUS,MAX_LINIEN:MAX_LINIEN,BUDGET_MS:BUDGET_MS,RAND:RAND,zellen:zellen,bauen:bauen,linie:linie,arbeiten:arbeiten,punkt:punkt,lage:lage,zellenRaster:zellenRaster,stand:stand,leeren:leeren};
if(typeof module!=='undefined'&&module.exports)module.exports=SL;else root.AT3STRASSENLINIE=SL;
})(typeof self!=='undefined'?self:this);
