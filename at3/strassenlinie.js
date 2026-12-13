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
// LW1b (Tor statt Ortsmitte, 13.12.2026): Reisen beginnen und enden am Stadttor statt im Ortspunkt. Nur am ersten und letzten Ort der Route (Durchreise bleibt
// durch die Ortsmitte, sonst spränge die Figur von Tor zu Tor). Ist der Stadtplan offen (stadtleben.js schickt mit 'lebenWeg' seine Tore, tore()), gilt dasselbe Tor wie in
// der Stadt (LW7 torZiel: das Tor, das am weitesten in Richtung des nächsten Straßenknotens liegt): vom Tor gerade hinaus bis auf den Torring (TOR_AUS Felder vor dem
// weitesten Tor), auf dem Ring außen um den Ort bis zur Straße, dann die Straße. Ohne Plan (Ort nicht offen, Außenposten, Weiler): Anfang am Ortsrand an der Straße
// (Ring nach Ortsgröße TOR_R, gemessen am Plan). Reisezeit unverändert, die Zeit verteilt sich auf den ganzen Weg. Letzte Meile der Einkaufskarawanen (meile): über
// die Straßenzellen vom Ort zum Park (Erdzelle am nächsten zum Park, dort der nächste Punkt des Laufs), das letzte Stück gerade zum Parkeingang (einkauf.js ziel).
// Notausschalter ?lw1b=0 (wie LW1a).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]lw1a=0/.test(root.location.search||''));
var AUS1B=AUS||!!(root.location&&/[?&]lw1b=0/.test(root.location.search||''));
// LW1b Vorschläge (Regel 11): Torring nach Ortsgröße G0–G7 (Median der Torabstände im Plan, Seed 563520), Abstand vor dem Tor, Speicher
var TOR_R=[12,12,26,41,33,50,73,99], TOR_AUS=6, TORE_MAX=32, ENDE_MAX=4096, MEILE_MAX=16, MEILE_BFS=4000, MEILE_NAH=2, RAND_TOR=128;      // RAND_TOR: Torweg ragt über die Erdzelle des Orts hinaus (Ring ≤ 105)
var GW=600, GH=300, N=GW*GH, ZF=1024, WX=GW*ZF;
// Vorschläge (Regel 11)
var MAX_LINIEN=768, MAX_ZL=16384, BUDGET_MS=3, BFS_MAX=40000, RAND=64;      // RAND: Felder, die ein Lauf über seine Erdzelle hinausragen kann (Verschiebung ≤ 38)
var jetzt=typeof performance!=='undefined'?function(){return performance.now()}:function(){return Date.now()};
var LADE=false;
function WG(){if(root.AT3WG)return root.AT3WG;if(typeof module!=='undefined'&&module.exports){try{return require('./weltgen.js')}catch(x){return null}}
 if(!LADE&&typeof root.importScripts==='function'){LADE=true;try{root.importScripts('weltgen.js'+(root.location&&root.location.search||''))}catch(x){}}return root.AT3WG||null}

var S=null;
function zustand(A,seed){if(S&&S.A===A&&S.seed===seed)return S;
 S={A:A,seed:seed,L:new Map(),Z:new Map(),en:new Map(),me:new Map(),gr:new Map(),offen:[],wart:new Set(),mark:null,vor:null,stamp:0,st:{gebaut:0,ohne:0,ms:0,maxMs:0,raus:0,punkte:0}};return S}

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
// LW1b: schnitt Bit 1 = die Reise beginnt an Ort a (Tor statt Ortspunkt), Bit 2 = sie endet am anderen Ende der Kante (undefined = beide wie LW1a: keiner).
function lage(z,e,a,f,d,H,schnitt){if(AUS||!z||!z.wg||!z.wg.ans)return null;var A=z.wg.ans,K=A.kanten;if(!K||e<0||(K[e*4+3]&8))return null;
 var l=linie(A,z.wg.seed,e);if(!l)return null;var rueck=K[e*4]!==a,B=null;
 if(!AUS1B&&schnitt){var sA=rueck?schnitt&2:schnitt&1,sB=rueck?schnitt&1:schnitt&2;if(sA||sB)B=bahn(zustand(A,z.wg.seed>>>0),A,z.wg.seed>>>0,l,K[e*4],K[e*4+1],e,!!sA,!!sB)}
 return ziehen(l,B,f,d,H,rueck)}
// Lage auf Linie l (mit Bahn B: Torwege an den Enden) nach f von d Ticks, Sehne über H Ticks; rueck = von hinten
function ziehen(l,B,f,d,H,rueck){var L=B?B.L:l.len,s0=d>0?L*f/d:0;
 var h=H>0?H:20,f2=Math.min(d,f+h),s1=d>0?L*f2/d:0;if(rueck){s0=L-s0;s1=L-s1}
 var p=B?bpunkt(B,l,s0):punkt(l,s0),q=B?bpunkt(B,l,s1):punkt(l,s1),dt=f2-f;
 return{x:um(p[0]),y:Math.trunc(p[1]),vx:dt>0?Math.trunc((q[0]-p[0])*1000/dt):0,vy:dt>0?Math.trunc((q[1]-p[1])*1000/dt):0,fein:true}}

// ── LW1b: Tore der offenen Städte (vom Hauptkern über stadtleute.js 'lebenWeg'): T = [x0, y0, W, i, j, i, j …] (Plan in Weltfeldern, Tore als Planfelder in der
// Reihenfolge von stadtwege gruppen.tor, wie stadtleben.js torZiel sie durchgeht). Gemerkt höchstens TORE_MAX Orte, der am längsten nicht gemeldete fällt heraus.
var TORE=new Map(), TV=0;
function tore(k,T){if(AUS1B||k==null||!T||T.length<5)return false;var ij=Int32Array.from(Array.prototype.slice.call(T,3)),alt=TORE.get(k);k=k|0;
 if(alt&&alt.x0===+T[0]&&alt.y0===+T[1]&&alt.W===+T[2]&&alt.ij.length===ij.length&&ij.every(function(v,q){return v===alt.ij[q]})){TORE.delete(k);TORE.set(k,alt);return false}
 TORE.delete(k);TORE.set(k,{x0:+T[0],y0:+T[1],W:+T[2],ij:ij,v:++TV});while(TORE.size>TORE_MAX)TORE.delete(TORE.keys().next().value);return true}
function torV(k){var T=TORE.get(k);return T?T.v:0}
function toreZahl(k){var T=TORE.get(k);return T?T.ij.length>>1:0}
var ORL=false;function ORT(){if(root.AT3ORTE)return root.AT3ORTE;if(typeof module!=='undefined'&&module.exports){try{return require('./orte.js')}catch(x){return null}}
 if(!ORL&&typeof root.importScripts==='function'){ORL=true;try{root.importScripts('orte.js'+(root.location&&root.location.search||''))}catch(x){}}return root.AT3ORTE||null}
function groesse(s,k){var g=s.gr.get(k);if(g!==undefined)return g;var O=ORT();g=3;try{if(O&&O.groesse)g=O.groesse(s.seed,s.A,k)|0}catch(x){}s.gr.set(k,g);return g}
function wrapD(dx){return dx>WX/2?dx-WX:dx<-WX/2?dx+WX:dx}
// Umfang eines Quadratrings (Halbseite R, Mitte 0): Ost 0..2R, Süd 2R..4R, West 4R..6R, Nord 6R..8R; Ecken bei 0, 2R, 4R, 6R
function umfang(x,y,R){if(Math.abs(x)>=Math.abs(y))return x>0?y+R:4*R+(R-y);return y>0?2*R+(R-x):6*R+(x+R)}
var ECKE=[[1,-1],[1,1],[-1,1],[-1,-1]];
// Ecken zwischen Umfang p0 und p1 auf dem kürzeren Weg (in Gehreihenfolge)
function ecken(p0,p1,R){var U=8*R,v=((p1-p0)%U+U)%U,vor=v<=U/2,o=[];for(var c=0;c<4;c++){var pc=c*2*R,w=vor?((pc-p0)%U+U)%U:((p0-pc)%U+U)%U,l=vor?v:U-v;if(w>0&&w<l)o.push([w,ECKE[c]])}
 o.sort(function(a,b){return a[0]-b[0]});return o.map(function(q){return[q[1][0]*R,q[1][1]*R]})}
// Ende der Linie l am Ort k (seite 0 = Anfang der Linie, 1 = Ende). Ergebnis {s: Länge der Linie im Ort (ab diesem Ende), x, y, c: Torweg vom Tor bis zum Anschluss
// an die Linie (Punkte, letzter = Anschluss), len, tor (Planfeld-Index oder −1)}; null = Linie verlässt den Ring nicht (kurze Kante: dann ohne Schnitt)
function ende(s,l,k,seite,ux,uy){var n=l.x.length,i0=seite?n-1:0,ox=l.x[i0],oy=l.y[i0],T=TORE.get(k),tor=-1,gx=0,gy=0,R2;
 if(T&&T.ij.length>=2){var bw=-1e18,W2=T.W/2;for(var q=0;q<T.ij.length;q+=2){var v=(T.ij[q]-W2)*ux+(T.ij[q+1]-W2)*uy;if(v>bw){bw=v;tor=q>>1}}      // wie stadtleben.js torZiel
  gx=ox+wrapD(T.x0+T.ij[tor*2]+.5-ox);gy=T.y0+T.ij[tor*2+1]+.5;R2=Math.max(Math.abs(gx-ox),Math.abs(gy-oy))+TOR_AUS}
 else R2=(TOR_R[groesse(s,k)]||TOR_R[3])+TOR_AUS;
 var j=-1;if(seite){for(var u=n-1;u>=0;u--)if(Math.max(Math.abs(l.x[u]-ox),Math.abs(l.y[u]-oy))>=R2){j=u;break}}
 else for(var u2=0;u2<n;u2++)if(Math.max(Math.abs(l.x[u2]-ox),Math.abs(l.y[u2]-oy))>=R2){j=u2;break}
 if(j<0)return null;var jx=l.x[j],jy=l.y[j],E={s:seite?l.len-l.s[j]:l.s[j],x:jx,y:jy,c:null,len:0,tor:tor};
 if(tor<0)return E;
 // Torweg: Tor → gerade hinaus auf den Ring (Seite des Tors) → außen um den Ort (Ecken) → Anschluss
 var rx=gx-ox,ry=gy-oy,ax,ay;if(Math.abs(rx)>=Math.abs(ry)){ax=(rx>=0?1:-1)*R2;ay=Math.max(-R2,Math.min(R2,ry))}else{ay=(ry>=0?1:-1)*R2;ax=Math.max(-R2,Math.min(R2,rx))}
 var bx=Math.max(-R2,Math.min(R2,jx-ox)),by=Math.max(-R2,Math.min(R2,jy-oy)),P=[gx,gy,ox+ax,oy+ay];
 ecken(umfang(ax,ay,R2),umfang(bx,by,R2),R2).forEach(function(c){P.push(ox+c[0],oy+c[1])});P.push(jx,jy);
 var m=P.length>>1,X=new Float64Array(m),Y=new Float64Array(m),C=new Float64Array(m),len=0;
 for(var e=0;e<m;e++){X[e]=P[e*2];Y[e]=P[e*2+1];if(e)len+=Math.hypot(X[e]-X[e-1],Y[e]-Y[e-1]);C[e]=len}
 E.c={x:X,y:Y,s:C,len:len};E.len=len;return E}
// Bahn = Linie mit Torwegen an den gewählten Enden; gemerkt je Kante und Schnitt, neu, wenn sich die Tore eines Endorts ändern
function bahn(s,A,seed,l,ka,kb,key,sa,sb){var ck=key*4+(sa?1:0)+(sb?2:0),va=sa?torV(ka):-1,vb=sb?torV(kb):-1,B=s.en.get(ck);
 if(B&&B.l===l&&B.va===va&&B.vb===vb)return B.b;var n=l.x.length,ux=0,uy=0,dl=function(i,j){var dx=wrapD(l.x[j]-l.x[i]),dy=l.y[j]-l.y[i],h=Math.hypot(dx,dy)||1;ux=Math.round(dx*1000/h);uy=Math.round(dy*1000/h)};
 var EA=null,EB=null;if(sa){dl(0,n-1);EA=ende(s,l,ka,0,ux,uy)}if(sb){dl(n-1,0);EB=ende(s,l,kb,1,ux,uy)}
 var b=null;if((EA||EB)&&(EA?EA.s:0)+(EB?EB.s:0)<l.len-1){var la=EA?EA.len:0,lb=EB?EB.len:0,mid=l.len-(EA?EA.s:0)-(EB?EB.s:0);b={a:EA,b:EB,la:la,lb:lb,mid:mid,L:la+mid+lb}}
 if(s.en.size>=ENDE_MAX)s.en.clear();s.en.set(ck,{l:l,va:va,vb:vb,b:b});return b}
function cpunkt(C,q){var n=C.s.length;if(q<=0)return[C.x[0],C.y[0]];if(q>=C.len)return[C.x[n-1],C.y[n-1]];var u=1;while(u<n-1&&C.s[u]<q)u++;
 var d=C.s[u]-C.s[u-1],f=d>0?(q-C.s[u-1])/d:0;return[C.x[u-1]+(C.x[u]-C.x[u-1])*f,C.y[u-1]+(C.y[u]-C.y[u-1])*f]}
// Punkt in Länge q der Bahn (vom Anfang der Linie her): Torweg A (Tor → Anschluss), Linie zwischen den Anschlüssen, Torweg B rückwärts (Anschluss → Tor)
function bpunkt(B,l,q){if(B.a&&B.a.c&&q<B.la)return cpunkt(B.a.c,q);q-=B.la;var s0=B.a?B.a.s:0;if(q<=B.mid||!B.b||!B.b.c)return punkt(l,s0+Math.min(q,B.mid));
 return cpunkt(B.b.c,B.lb-(q-B.mid))}

// ── LW1b: letzte Meile der Einkaufskarawanen über die Straße: Ort k0 → Straßenzellen (Breitensuche wie zellen(), nicht durch einen anderen Ort) bis zur Erdzelle,
// die dem Park am nächsten liegt (höchstens MEILE_NAH Zellen daneben), dort bis zum Punkt des Laufs, der dem Park am nächsten liegt, dann gerade zum Park (zx, zy).
// Anfang am Tor von k0 in Richtung Park (wie ende()). Null = kein Lauf (dann bleibt die Gerade, reisen.js).
function meileLinie(s,A,seed,k0,zx,zy){var ck=k0+':'+zx+':'+zy;if(s.me.has(ck)){var m0=s.me.get(ck);s.me.delete(ck);s.me.set(ck,m0);return m0}
 var r=null;try{r=meileBauen(s,A,seed,k0,zx,zy)}catch(x){r=null}if(s.me.size>=MEILE_MAX)s.me.delete(s.me.keys().next().value);s.me.set(ck,r);return r}
function meileBauen(s,A,seed,k0,zx,zy){var G=WG();if(!G||!G.wegLinienFein||!A.weg||!A.orte)return null;if(!s.mark){s.mark=new Int32Array(N);s.vor=new Uint8Array(N);s.q=new Int32Array(BFS_MAX+8)}
 var a=A.orte[k0]&0xffffff,tc=((zy/ZF)|0)*GW+(((zx/ZF)|0)%GW),tx=tc%GW,ty=(tc/GW)|0,M=s.mark,V=s.vor,Q=s.q,st=++s.stamp,h=0,t=1,i,j,q,w,best=a,bd=1e9;M[a]=st;Q[0]=a;
 function dz(c){var dx=Math.abs(c%GW-tx);if(dx>GW/2)dx=GW-dx;return Math.max(dx,Math.abs(((c/GW)|0)-ty))}
 bd=dz(a);while(h<t&&bd>0&&t<MEILE_BFS){i=Q[h++];w=A.weg[i]&15;for(q=0;q<4;q++){if(!(w>>q&1))continue;j=nb(i,q);if(j<0||M[j]===st||!(A.weg[j]>>(q^2)&1))continue;M[j]=st;V[j]=q^2;
   if(A.ort[j]&15){if(j===tc){bd=0;best=j}continue}var dj=dz(j);if(dj<bd){bd=dj;best=j}if(t<MEILE_BFS)Q[t++]=j}}      // ein anderer Ort nur als Ziel (Park in seiner Erdzelle), nie hindurch
 if(bd>MEILE_NAH)return null;var P=[];for(i=best;;){P.push(i);if(i===a)break;i=nb(i,V[i])}P.reverse();
 var X=[],Y=[];
 function fein(c){return G.wegLinienFein(seed,A,c%GW,(c/GW)|0,8).filter(function(L){return!L.see})}
 function arm(c,qq){var L=fein(c);for(var u=0;u<L.length;u++)if(L[u].q===qq)return L[u];return null}
 function dazu(x,y){if(X.length){var px=X[X.length-1];x=px+wrapD(x-px);if(x===px&&y===Y[Y.length-1])return}X.push(x);Y.push(y)}
 var m=P.length,c,l,u;
 for(var e=0;e<m-1;e++){c=P[e];if(e>0){l=arm(c,richtung(c,P[e-1]));if(!l)return null;for(u=0;u<l.x.length;u++)dazu(l.x[u],l.y[u])}
  l=arm(c,richtung(c,P[e+1]));if(!l)return null;for(u=l.x.length-1;u>=0;u--)dazu(l.x[u],l.y[u])}
 // letzte Zelle: nächster Punkt des Laufs zum Park (Arme: Index 0 an der Zellkante, letzter am Knoten)
 c=P[m-1];var ein=m>1?richtung(c,P[m-2]):-1,Ls=fein(c),bA=null,bI=-1,bD=1e18;
 for(var v=0;v<Ls.length;v++)for(u=0;u<Ls[v].x.length;u++){var ddx=wrapD(Ls[v].x[u]-zx),dd=ddx*ddx+(Ls[v].y[u]-zy)*(Ls[v].y[u]-zy);if(dd<bD){bD=dd;bA=Ls[v];bI=u}}
 if(!bA)return null;
 if(ein>=0){var le=arm(c,ein);if(!le)return null;if(bA===le){for(u=0;u<=bI;u++)dazu(le.x[u],le.y[u])}else{for(u=0;u<le.x.length;u++)dazu(le.x[u],le.y[u]);for(u=bA.x.length-1;u>=bI;u--)dazu(bA.x[u],bA.y[u])}}
 else for(u=bA.x.length-1;u>=bI;u--)dazu(bA.x[u],bA.y[u]);
 if(!X.length)return null;dazu(zx,zy);var n=X.length;if(n<2)return null;
 var sx=new Float64Array(n),sy=new Float64Array(n),sl=new Float64Array(n),len=0;for(e=0;e<n;e++){sx[e]=X[e];sy[e]=Y[e];if(e)len+=Math.hypot(X[e]-X[e-1],Y[e]-Y[e-1]);sl[e]=len}
 var L0={x:sx,y:sy,s:sl,len:len,k:-1};
 // Anfang am Tor von k0 in Richtung Park
 var dx=wrapD(zx-sx[0]),dy=zy-sy[0],hh=Math.hypot(dx,dy)||1,EA=ende(s,L0,k0,0,Math.round(dx*1000/hh),Math.round(dy*1000/hh));
 L0.B=EA&&EA.s<len-1?{a:EA,b:null,la:EA.len,lb:0,mid:len-EA.s,L:EA.len+len-EA.s}:null;L0.va=torV(k0);return L0}
// Lage auf der letzten Meile: Ort k0 → Park (zp = [x, y]), f von d Ticks; tor = am Tor von k0 beginnen (k0 ist der Ort des Kaufs, sonst Durchreise durch die Ortsmitte)
function meile(z,k0,zp,f,d,H,tor){if(AUS1B||!z||!z.wg||!z.wg.ans||!zp)return null;var A=z.wg.ans,s=zustand(A,z.wg.seed>>>0),l=meileLinie(s,A,z.wg.seed>>>0,k0,zp[0]|0,zp[1]|0);if(!l)return null;
 var B=null;if(tor){if(l.va!==torV(k0)){s.me.delete(k0+':'+(zp[0]|0)+':'+(zp[1]|0));l=meileLinie(s,A,z.wg.seed>>>0,k0,zp[0]|0,zp[1]|0);if(!l)return null}B=l.B}
 return ziehen(l,B,f,d,H,false)}
// Verkehrszellen (Kantenlänge zl Felder, zx Zellen je Reihe), die der Lauf der Kante k berühren kann, in die Menge M (Schlüssel cy*zx+cx)
function zellenRaster(A,seed,k,zl,zx,M){var P=zellen(A,seed,k);if(!P)return 0;var GH_F=GH*ZF;
 for(var j=0;j<P.length;j++){var cx=P[j]%GW,cy=(P[j]/GW)|0,RR=!AUS1B&&(j===0||j===P.length-1)?RAND_TOR:RAND,x0=cx*ZF-RR,x1=cx*ZF+ZF+RR,y0=Math.max(0,cy*ZF-RR),y1=Math.min(GH_F-1,cy*ZF+ZF+RR);   // LW1b: Torweg am Endort
  for(var yy=Math.floor(y0/zl);yy<=Math.floor(y1/zl);yy++)for(var xx=Math.floor(x0/zl);xx<=Math.floor(x1/zl);xx++)M.add(yy*zx+(((xx%zx)+zx)%zx))}
 return P.length}
function stand(){return S?{linien:S.L.size,offen:S.offen.length,zellenlaeufe:S.Z.size,gebaut:S.st.gebaut,ohne:S.st.ohne,ms:S.st.ms,maxMs:S.st.maxMs,raus:S.st.raus,punkte:S.st.punkte}:null}
function leeren(){S=null;TORE.clear()}

var SL={AUS:AUS,AUS1B:AUS1B,toreZahl:toreZahl,TOR_R:TOR_R,TOR_AUS:TOR_AUS,tore:tore,meile:meile,bahn:function(z,e,sa,sb){var A=z.wg.ans,K=A.kanten,s=zustand(A,z.wg.seed>>>0),l=linie(A,z.wg.seed,e);return l?bahn(s,A,z.wg.seed>>>0,l,K[e*4],K[e*4+1],e,sa,sb):null},bpunkt:bpunkt,meileLinie:function(z,k0,zp){return meileLinie(zustand(z.wg.ans,z.wg.seed>>>0),z.wg.ans,z.wg.seed>>>0,k0,zp[0]|0,zp[1]|0)},MAX_LINIEN:MAX_LINIEN,BUDGET_MS:BUDGET_MS,RAND:RAND,zellen:zellen,bauen:bauen,linie:linie,arbeiten:arbeiten,punkt:punkt,lage:lage,zellenRaster:zellenRaster,stand:stand,leeren:leeren};
if(typeof module!=='undefined'&&module.exports)module.exports=SL;else root.AT3STRASSENLINIE=SL;
})(typeof self!=='undefined'?self:this);
