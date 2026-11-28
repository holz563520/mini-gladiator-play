// WAS DIE DATEI TUT: Wohnort je Bewohner (AT3 Schritt N9a2, Planänderung Thomas 23.11.2026, E32). Jede Person aus stadtleute.js bekommt ein echtes Wohnhaus
// aus der Gebäudeliste ihres Orts (Wohnhäuser nach Ständen aus stadtliste.js wohnen: Shack, Cottage, Tenement, Townhouse, Domus, Villa, Palazzo), passend zu ihrem
// Stand und zur Hausgröße (Bewohner je Haus „je“); wer keinen Platz mehr findet, schläft auf der Straße (Schlafplatz aus dem Seed). Gleiche Person = gleiches Haus
// auf jedem Gerät, nichts gespeichert. Dazu die Rückrichtung: wer wohnt in Haus q. Und für den Bildkern: welches Wohnhaus des Stadtplans liegt auf einem Weltfeld
// (hausBei) und wo liegt Haus q im Plan (hausWo), damit „Show home“ hinspringen und das Haus hervorheben kann.
// Verteilung (Vorschlag, Regel 11): Personen eines Stands bekommen eine Rangnummer (Reihenfolge der Nummern), Haus = (Rang · a + v) mod Häuserzahl mit a teilerfremd
// aus dem Seed: gleichmäßig (jedes Haus höchstens ein Bewohner mehr als ein anderes) und verstreut (Kollegen wohnen nicht alle zusammen). Stand ohne eigene Häuser:
// nächster Stand darunter, sonst darüber. Mehr Leute als Plätze (Häuser × je): der Rest auf die Straße. Der Chef wohnt im ersten Haus des höchsten Stands.
// Plan ↔ Liste: Haus q der Liste ist das q-te Haus derselben Art im Plan (Reihenfolge der Bauten); hat der Plan weniger (Bild kleiner), steht Planhaus m für q ≡ m.
// Kerne: Bewohner-Rechnung im Weltkern (stadtleute.js anfrage, Fragen heim und haus), Plansuche im Bildkern (wahl-Frage haus, Feld unter dem Finger).
// Kosten: Aufbau einmal je Ort aus der Gebäudeliste (höchstens einige Hundert Gebäude, Segmente je Stand), eine Person O(log Gebäude), ein Haus höchstens „je“ Personen;
// Plansuche einmal je Ort ein Verzeichnis der Wohnhäuser, danach je Tippen wenige Felder. Nichts hängt von der Weltgröße ab. Notausschalter ?n9a2=0.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n9a2=0/.test(root.location.search||''));
var HAEUSER={shack:1,cottage:1,tenement:1,townhouse:1,domus:1,villa:1,palazzo:1};
var SCHLAF=8;   // Zahl der Schlafplätze auf der Straße (Texte wohn.strasse.0 … 7)
var SEITE=20;
function mix(a){a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);return(a^a>>>16)>>>0}
function ggT(a,b){while(b){var t=a%b;a=b;b=t}return a}
function inv(a,n){var t=0,nt=1,r=n,nr=a%n;while(nr){var q=Math.floor(r/nr),x=t-q*nt;t=nt;nt=x;x=r-q*nr;r=nr;nr=x}return t<0?t+n:t}
// Stand (1–6) der Rollen eines Gebäudes wie stadtleute.js person()
function staende(L,g){var st=L.standVon(g.zweig),k=g.zweig.indexOf('administration')===0?5:Math.min(5,st+1);return{kopf:k,vor:Math.min(5,st+1),arb:st}}

// Wohnen eines Orts O (stadtleute aufbau, mit O.wohnen) einmal aufbauen; L = stadtleute (standVon)
function aufbau(O,L){if(O._heim)return O._heim;var i,s,g;
 // Wohnstände: Haus, Zahl, Bewohner je Haus. Ohne Wohnliste (Gehöft): ein Haus für alle
 var W=[null,null,null,null,null,null,null];(O.wohnen||[]).forEach(function(w){if(w.n>0)W[w.stand]={stand:w.stand,haus:w.haus,n:w.n,je:w.je,leute:w.leute}});
 if(!W.some(function(x){return x})&&O.hausLos)W[2]={stand:2,haus:O.hausLos,n:1,je:1e9,leute:O.einw};
 // Segmente je Personenstand: {r0 Rang, nr0 erste Nummer, c Anzahl}, nach Nummern geordnet (erst Leiter/Vorarbeiter aller Gebäude, dann die Arbeiterblöcke)
 var SEG=[],JE=[[],[],[],[],[],[],[]],P=[0,0,0,0,0,0,0];
 var neu=function(st,nr0,c){if(c<1)return;var e={s:st,r0:P[st],nr0:nr0,c:c};P[st]+=c;JE[st].push(SEG.length);SEG.push(e)};
 for(i=0;i<O.geb.length;i++){g=O.geb[i];var S=staende(L,g);if(S.kopf===S.vor)neu(S.kopf,g.kopf,1+g.vor);else{neu(S.kopf,g.kopf,1);neu(S.vor,g.f0,g.vor)}}
 for(i=0;i<O.geb.length;i++){g=O.geb[i];neu(staende(L,g).arb,g.ab,g.arb)}
 // Zuteilung (Vorschlag, Regel 11): erst jeder Personenstand in seine Wohnart (eigene, sonst die nächste darunter, sonst darüber), höhere Stände zuerst;
 // wer dort keinen Platz mehr hat, rutscht in freie Plätze der Wohnarten darunter (der Handwerker im Mietshaus), dann darüber; der Rest schläft auf der Straße.
 // Z: Stücke {s Personenstand, rs erster Rang, c Anzahl, h Wohnstand, ph erste Stelle im Pool von h}
 var ZU=[0,0,0,0,0,0,0],FILL=[0,0,0,0,0,0,0],Z=[],RS=[0,0,0,0,0,0,0];
 var cap=function(h){return W[h].je*W[h].n},teil=function(st,h){var c=Math.min(P[st]-RS[st],cap(h)-FILL[h]);if(c<1)return;Z.push({s:st,rs:RS[st],c:c,h:h,ph:FILL[h]});RS[st]+=c;FILL[h]+=c};
 for(s=1;s<=6;s++){var h=0;for(var d=s;d>=1&&!h;d--)if(W[d])h=d;for(d=s+1;d<=6&&!h;d++)if(W[d])h=d;ZU[s]=h}
 for(s=6;s>=1;s--)if(ZU[s])teil(s,ZU[s]);
 for(s=6;s>=1;s--){if(!ZU[s])continue;for(d=ZU[s]-1;d>=1&&RS[s]<P[s];d--)if(W[d])teil(s,d);for(d=ZU[s]+1;d<=6&&RS[s]<P[s];d++)if(W[d])teil(s,d)}
 var top=0;for(s=6;s>=1;s--)if(W[s]){top=s;break}
 // je Wohnstand Schrittweite a (teilerfremd zur Häuserzahl) und Versatz v aus dem Seed
 var AV=[];for(s=0;s<=6;s++){var w=W[s];if(!w){AV.push(null);continue}var n=w.n,a=n>1?1+mix(O.ps^(s*0x9e37))%(n-1):1;while(n>1&&ggT(a,n)!==1)a=a%(n-1)+1;
  AV.push({a:a,v:mix(O.ps^(s*0x85eb+77))%n,ai:inv(a,n),plaetze:FILL[s]})}
 O._heim={W:W,SEG:SEG,JE:JE,P:P,ZU:ZU,Z:Z,FILL:FILL,AV:AV,top:top};return O._heim}
// Segment der Nummer nr (≥ 1) oder −1
function segVon(H,nr){var a=0,b=H.SEG.length-1,r=-1;while(a<=b){var m=(a+b)>>1;if(H.SEG[m].nr0<=nr){r=m;a=m+1}else b=m-1}if(r<0)return -1;var e=H.SEG[r];return nr<e.nr0+e.c?r:-1}
// Wohnort der Person nr: {art:'haus', id, q, n, je, stand} | {art:'strasse', platz} | null
function heim(O,L,nr){if(AUS)return null;var H=aufbau(O,L),w,h;nr=nr|0;
 if(nr===0){if(!H.top)return{art:'strasse',platz:mix(O.ps^0x51ee)%SCHLAF};w=H.W[H.top];return{art:'haus',id:w.haus,q:0,n:w.n,je:w.je,stand:H.top}}
 var si=segVon(H,nr);if(si<0)return null;var e=H.SEG[si],r=e.r0+(nr-e.nr0),z=null;
 for(var i=0;i<H.Z.length;i++){var y=H.Z[i];if(y.s===e.s&&r>=y.rs&&r<y.rs+y.c){z=y;break}}
 if(!z)return{art:'strasse',platz:mix(O.ps^nr)%SCHLAF};
 h=z.h;var p=z.ph+(r-z.rs),A=H.AV[h];w=H.W[h];
 return{art:'haus',id:w.haus,q:(p%w.n*A.a+A.v)%w.n,n:w.n,je:w.je,stand:h}}
// Nummer zur Stelle p im Pool des Wohnstands h (oder −1)
function nrVon(H,h,p){for(var i=0;i<H.Z.length;i++){var y=H.Z[i];if(y.h!==h||p<y.ph||p>=y.ph+y.c)continue;var rr=y.rs+(p-y.ph),L=H.JE[y.s],a=0,b=L.length-1,k=-1;
  while(a<=b){var m=(a+b)>>1;if(H.SEG[L[m]].r0<=rr){k=m;a=m+1}else b=m-1}if(k<0)return -1;var e=H.SEG[L[k]];return e.nr0+(rr-e.r0)}return -1}
// Bewohner (Nummern) von Haus q der Art id: Chef zuerst, dann nach Rang
function bewohner(O,L,id,q){var H=aufbau(O,L),h=0,s;for(s=1;s<=6;s++)if(H.W[s]&&H.W[s].haus===id){h=s;break}if(!h)return null;
 var w=H.W[h],A=H.AV[h],out=[];q=q|0;if(q<0||q>=w.n)return null;
 if(h===H.top&&q===0)out.push(0);
 // Ränge r mit (r mod n)·a + v ≡ q (mod n): r ≡ (q − v)·a⁻¹, dann je n weiter
 var r0=((q-A.v)%w.n+w.n)%w.n*A.ai%w.n;for(var r=r0;r<A.plaetze;r+=w.n){var nr=nrVon(H,h,r);if(nr>=0)out.push(nr)}
 return{id:id,q:q,n:w.n,je:w.je,stand:h,nr:out}}
// Wohnhausarten des Orts mit Zahl (für Prüfung und Anzeige)
function arten(O,L){var H=aufbau(O,L),R=[];for(var s=1;s<=6;s++)if(H.W[s])R.push({stand:s,haus:H.W[s].haus,n:H.W[s].n,je:H.W[s].je,personen:H.Z.filter(function(y){return y.h===s&&y.s===s}).reduce(function(a,y){return a+y.c},0),zugezogen:H.Z.filter(function(y){return y.h===s&&y.s!==s}).reduce(function(a,y){return a+y.c},0),plaetze:H.AV[s].plaetze});return R}
// Planhaus m (von M dieser Art im Plan) → Häuser der Liste (n Stück): M ≥ n → [m] (m < n), sonst m, m + M, …
function listeVonPlan(m,M,n){var L=[];if(M>=n){if(m<n)L.push(m);return L}for(var q=m;q<n;q+=M)L.push(q);return L}
function planVonListe(q,M,n){return M>=n?q:q%M}

// ── Bildkern: Wohnhäuser im fertigen Plan eines Orts (ortsflaeche.js orte-Eintrag o mit o.P, o.x0, o.y0, o.W) ──
function verzeichnis(o){if(o._wv)return o._wv;var V={},B=o.P&&o.P.bauten||[];
 for(var b=0;b<B.length;b++){var e=B[b];if(!e||!HAEUSER[e.id]||!(e.w>0))continue;(V[e.id]||(V[e.id]=[])).push(b)}o._wv=V;return V}
// Wohnhaus auf dem Weltfeld (X, Y): {k, id, m, M, x, y, w, h} oder null. WX = Weltbreite (Naht). Prüft das Feld und bis zu zwei Felder davor (Dach über dem Feld)
function hausBei(o,X,Y,WX){if(AUS||!o||!o.P)return null;var V=verzeichnis(o),B=o.P.bauten;
 for(var d=0;d<3;d++){var i=X+d-o.x0,j=Y+d-o.y0;if(i<0)i+=WX;else if(i>=WX)i-=WX;if(i<0||j<0||i>=o.W||j>=o.W)continue;
  for(var id in V){var L=V[id];for(var m=0;m<L.length;m++){var e=B[L[m]];if(i>=e.i&&i<e.i+e.w&&j>=e.j&&j<e.j+e.h)return lage(o,id,m,L.length,e,WX)}}}
 return null}
function lage(o,id,m,M,e,WX){var x=o.x0+e.i;if(x>=WX)x-=WX;return{k:o.k,id:id,m:m,M:M,x:x,y:o.y0+e.j,w:e.w,h:e.h}}
// Haus q der Liste (n Stück der Art id) im Plan: {k, id, m, M, x, y, w, h} oder null
function hausWo(o,id,q,n,WX){if(AUS||!o||!o.P)return null;var V=verzeichnis(o),L=V[id];if(!L||!L.length)return null;var m=planVonListe(q|0,L.length,Math.max(1,n|0));
 return m<L.length?lage(o,id,m,L.length,o.P.bauten[L[m]],WX):null}

var P={AUS:AUS,HAEUSER:HAEUSER,SCHLAF:SCHLAF,SEITE:SEITE,aufbau:aufbau,heim:heim,bewohner:bewohner,arten:arten,listeVonPlan:listeVonPlan,planVonListe:planVonListe,
 verzeichnis:verzeichnis,hausBei:hausBei,hausWo:hausWo};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3WOHNORT=P;
})(typeof self!=='undefined'?self:this);
