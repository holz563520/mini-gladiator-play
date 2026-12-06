// WAS DIE DATEI TUT: Straßen steigen und fallen im Rang mit dem Verkehr (AT3 Schritt N15d3, Neuausrichtung 5.5 „Wachsen mit dem Verkehr“). Zwei Hälften:
// 1) Weltkern: jede abfahrende echte Reise (reisen.js N13a, Gründe N13b samt Händlern aus N15b, Soldaten N13c) zählt einmal auf jeder Verbindung ihrer Route. Reihum, höchstens
//    JE_TICK Verbindungen je Tick, wird der Zähler zum geglätteten Verkehr je Spieltag. Bleibt er lange über der Schwelle, steigt die Straße eine Stufe, bleibt er lange darunter,
//    fällt sie eine Stufe; höchstens GRENZE Stufen weg vom Grundrang (strassen.js N5d, Größe und Herrschaft der Orte). Seewege behalten ihren Rang.
//    Gespeichert wird nur die Abweichung je Verbindung mit Zähler, Mittel und Druck (im Reise-Stand, Feld sr); der Grundrang folgt immer aus dem Seed.
// 2) Bildkern: anwenden() trägt Abweichungen ins fertige Netz ein (Rang der Verbindung, ihrer Zellen, Belagkarte N7d1, Rang je Ausgang und Kreuzungen N7d3a). Nur die Zellen
//    der geänderten Verbindungen; die Karte holt nur Bilder neu, die sie berühren. Haltepunkte, Lauf, Breite und Befahrbarkeit bleiben (nur Rang und Bild).
// Kerne: Weltkern zählt, Bildkern malt, der Hauptkern reicht nur weiter (Regel 13). Kosten je Tick fest, unabhängig von der Weltgröße (Regel 14): mehr Straßen = längere Runde.
// Wiederverwendet: Reisen und Netz (reisen.js), Rangregeln (strassen.js), Belagkarte (strassenbelag.js), Kreuzungen (kreuzung.js). Nur ganze Zahlen im Zustand.
// Alle Zahlen sind Vorschläge (Regel 11). Notausschalter ?n15d3=0 (nichts gezählt, Straßen im Grundrang, der Spielstand behält seine Werte).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n15d3=0/.test(root.location.search||''));
function dat(n,f){return root[n]||(typeof module!=='undefined'&&module.exports?require(f):null)}
function ST(){return dat('AT3STRASSEN','./strassen.js')}
function OR(){return dat('AT3ORTE','./orte.js')}
function HR(){return dat('AT3HERRSCHAFT','./herrschaften.js')}
function SO(){return dat('AT3SOLDATEN','./soldaten.js')}
var TAG=12000, JE_TICK=2, MS=64;          // MS: Mittel in 1/64 Einheiten je Spieltag
var GEWICHT=[1,3,1,6], MANN_MAX=8;        // zu Fuß, Karren, Reiter, Karawane; Soldaten je Mann 1, höchstens 8
var ANLAUF=3, GLATT=8;                    // die ersten 3 Runden zählen nicht (die Welt läuft erst an), danach Mittel über rund 8 Runden
// Schwellen je Grundstufe (Einheiten je Tag, gemessen an Seed 563520 und 7): steigen ab HOCH, fallen unter TIEF. Zurück zum Grundrang mit Abstand (halbes HOCH, dreifaches TIEF),
// damit keine Straße hin und her springt.
var HOCH=[0,24,40,110,0], TIEF=[0,0,1,3,8], GRENZE=1;
var AUF=[10,11], AB=[20,21];              // so viele Runden Druck bis zum Wechsel: 10–20 hinauf, 20–40 hinab (je Verbindung fest gestreut)
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}

// ── Weltkern ──
// v Zähler dieser Runde, m Mittel (1/64), d Druck (+ hinauf, − hinab), a Abweichung vom Grundrang, w Spieltag des letzten Wechsels; b Grundstufe (nicht gespeichert, 0 = Seeweg)
function leer(n){return{n:n,seit:-1,v:new Uint16Array(n),m:new Uint16Array(n),d:new Int8Array(n),a:new Int8Array(n),w:new Uint16Array(n),b:null,neu:[]}}
function befehl(z,w){if(w.an){if(!z.rei.sr)z.rei.sr=leer(0)}else z.rei.sr=null}
// Grundstufen aus Seed und Erde, einmal je Welt (strassen.js start, ohne Läufe)
function bereit(z){var s=z.rei.sr;if(s.b)return true;var w=z.wg,S=ST(),A=w&&w.ans;if(!S||!A||!A.kopf||!A.kanten||!OR())return false;
 var J=S.start(w.seed,A,OR(),HR()),k,n=J.nK;if(s.n!==n){s=z.rei.sr=leer(n)}if(s.seit<0)s.seit=z.tick;
 s.b=new Uint8Array(n);for(k=0;k<n;k++)s.b[k]=A.kanten[k*4+3]&8?0:S.grundStufe(J,k);return true}
// Eine Reise fährt ab (reisen.js schritt): jede Verbindung ihrer Route
function zaehlen(z,i,kante){var g=z.rei,s=g.sr;if(AUS||!s.b||(g.info[i]&16))return;var r=g.ro[i],o=g.rOff[r],n=g.rN[r],p=g.info[i]&3,x=GEWICHT[p];
 if(g.info[i]&64&&SO())x=Math.max(1,Math.min(MANN_MAX,SO().dekod(g.wer[i]).n));
 for(var k=1;k<n;k++){var e=kante(g.pool[o+k-1],g.pool[o+k],p);if(e>=0&&e<s.n){var v=s.v[e]+x;s.v[e]=v>65535?65535:v}}}
function runde(n){return Math.max(TAG,Math.ceil(n/JE_TICK))}
function hoch(b,a){return b+a>=4||a>=GRENZE?-1:a<0?TIEF[b]*3:HOCH[b]}      // ab hier steigt sie (−1 = nie)
function tief(b,a){return b+a<=1||a<=-GRENZE?-1:a>0?HOCH[b]/2:TIEF[b]}      // darunter fällt sie
function tage(seed,k,auf){var h=mix(seed^Math.imul(k+1,0x9e3779b1)),T=auf?AUF:AB;return T[0]+(auf?h:h>>>8)%T[1]}
function schritt(z){var s=z.rei.sr;if(AUS||!bereit(z))return;s=z.rei.sr;var n=s.n;if(!n)return;var P=runde(n),f=z.tick%P,k=Math.ceil(f*n/P),k1=Math.ceil((f+1)*n/P);
 for(;k<k1;k++){if(!s.b[k])continue;var t=Math.floor((z.tick-s.seit)/P),v=s.v[k];s.v[k]=0;if(t<ANLAUF)continue;
  var x=Math.min(65535,Math.floor(v*MS*TAG/P)),q=Math.min(GLATT,t-ANLAUF+1);s.m[k]+=Math.trunc((x-s.m[k])/q);if(t<ANLAUF+GLATT)continue;
  var b=s.b[k],a=s.a[k],m=s.m[k]/MS,h=hoch(b,a),l=tief(b,a),d=s.d[k];
  if(h>=0&&m>=h)d=d<0?0:d+1;else if(l>=0&&m<l)d=d>0?0:d-1;else d=d>0?d-1:d<0?d+1:0;
  var seed=z.wg.seed;if(d>=tage(seed,k,true))a++;else if(-d>=tage(seed,k,false))a--;
  if(a!==s.a[k]){s.a[k]=a;d=0;s.w[k]=Math.min(65535,Math.floor(z.tick/TAG));s.neu.push(k,a)}s.d[k]=d}}
// Meldung an die Karte: [Verbindung, Abweichung]*; voll = alle Abweichungen (nach Start und Laden), sonst nur die neuen
function meld(s,voll){var L=s.neu;if(voll){L=[];for(var k=0;k<s.n;k++)if(s.a[k])L.push(k,s.a[k])}s.neu=[];return Int32Array.from(L)}
// Auskunft zu einer Verbindung beim Antippen
function info(z,k){var s=z.rei&&z.rei.sr;if(AUS||!s||!s.b||k<0||k>=s.n||!s.b[k])return null;var P=runde(s.n),t=Math.floor((z.tick-s.seit)/P),b=s.b[k],a=s.a[k],d=s.d[k],r=0;
 if(d>0)r=tage(z.wg.seed,k,true)-d;else if(d<0)r=tage(z.wg.seed,k,false)+d;
 return{k:k,basis:b,stufe:b+a,ab:a,verkehr:s.m[k]/MS,misst:t<ANLAUF+1,druck:d,rest:Math.max(1,Math.ceil(r*P/TAG)),seit:a||s.w[k]?s.w[k]:-1}}
function zahlen(s){var o={n:s.n,auf:0,ab:0};for(var k=0;k<s.n;k++)if(s.a[k]>0)o.auf++;else if(s.a[k]<0)o.ab++;return o}
function abdruck(s,f){f(0x7372);f(s.n);f(s.seit);for(var k=0;k<s.n;k++)f((s.v[k]<<16)|s.m[k]),f((s.w[k]<<16)|((s.d[k]&255)<<8)|(s.a[k]&255))}
// Spielstand: Felder als Base64, Abweichungen und Wechseltage nur, wo es welche gibt
function b64(a){var u=new Uint8Array(a.slice().buffer),t='';for(var i=0;i<u.length;i+=8192)t+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return typeof btoa==='function'?btoa(t):Buffer.from(t,'binary').toString('base64')}
function un64(t,n){if(typeof t!=='string')return null;try{t=typeof atob==='function'?atob(t):Buffer.from(t,'base64').toString('binary')}catch(x){return null}if(t.length!==n)return null;var u=new Uint8Array(n);for(var i=0;i<n;i++)u[i]=t.charCodeAt(i);return u.buffer}
function stand(s){var L=[];for(var k=0;k<s.n;k++)if(s.a[k]||s.w[k])L.push(k,s.a[k],s.w[k]);return{n:s.n,seit:s.seit,v:b64(s.v),m:b64(s.m),d:b64(s.d),wechsel:L}}
// Kaputte Werte: der Verkehr beginnt neu zu zählen, der Spielstand selbst bleibt gültig
function ausStand(o){function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
 if(!o||typeof o!=='object'||!G(o.n,0,65535)||!G(o.seit,-1,2147483647)||!Array.isArray(o.wechsel)||o.wechsel.length%3)return leer(0);
 var v=un64(o.v,o.n*2),m=un64(o.m,o.n*2),d=un64(o.d,o.n),L=o.wechsel,i;if(!v||!m||!d)return leer(0);var s=leer(o.n);s.seit=o.seit;s.v=new Uint16Array(v);s.m=new Uint16Array(m);s.d=new Int8Array(d);
 for(i=0;i<L.length;i+=3){if(!G(L[i],0,o.n-1)||!G(L[i+1],-GRENZE,GRENZE)||!G(L[i+2],0,65535))return leer(0);s.a[L[i]]=L[i+1];s.w[L[i]]=L[i+2]}return s}

// ── Bildkern ──
// Verbindungen je Zelle (einmal je Netz, erst mit der ersten Änderung): off[i] … off[i+1] in ek
function verzeichnis(J){if(J.srV)return J.srV;var N=J.zr.length,T=J.pn<65536?Uint16Array:Int32Array,off=new T(N+1),ek=new Uint16Array(J.pn),k,x,i;
 for(x=0;x<J.pn;x++)off[J.pfad[x]]++;var s=0;for(i=0;i<=N;i++){s+=i<N?off[i]:0;off[i]=s}      // off[i] = Ende der Zelle i, beim Füllen rückwärts wird daraus der Anfang
 for(k=J.nK-1;k>=0;k--)for(x=J.p0[k+1]-1;x>=J.p0[k];x--)ek[--off[J.pfad[x]]]=k;
 J.er0=J.er.slice();return J.srV={off:off,ek:ek}}
// L = [Verbindung, Abweichung]* ins fertige Netz J. B = {Z: Belagkarte, ZA: Rang je Ausgang, K: Kreuzungen, BL: strassenbelag.js, KR: kreuzung.js} oder null (Karten entstehen erst).
// Rückgabe {zellen: geänderte Erdzellen, reich: eine Reichsstraße ist dabei (Globus)}
function anwenden(J,L,S,B){var A=J.A,V=verzeichnis(J),off=V.off,ek=V.ek,Zn=new Set(),KN=new Set(),reich=false,q,x,i,k,r,GW=600,N=J.zr.length;
 function nb(i,r){return r===0?((i+1)%GW?i+1:i+1-GW):r===2?(i%GW?i-1:i-1+GW):r===1?(i+GW<N?i+GW:-1):(i>=GW?i-GW:-1)}
 for(q=0;q+1<L.length;q+=2){k=L[q];if(k<0||k>=J.nK||J.er0[k]&16)continue;var l=Math.max(1,Math.min(4,(J.er0[k]&7)+L[q+1])),e=l===(J.er0[k]&7)?J.er0[k]:S.rangMit(J,k,l);if(e===J.er[k])continue;
  if((e&7)===4||(J.er[k]&7)===4)reich=true;J.er[k]=e;KN.add(k);for(x=J.p0[k];x<J.p0[k+1];x++)Zn.add(J.pfad[x])}
 if(!KN.size)return{zellen:[],reich:false};
 // Rang der Zelle = höchster Rang ihrer Verbindungen (wie strassen.js abschluss, bei Gleichstand die kleinere Nummer)
 Zn.forEach(function(i){var b=0,bk=-1;for(var y=off[i];y<off[i+1];y++){var e=ek[y];if(J.er[e]&16)continue;if(bk<0||S.wert(J.er[e])>S.wert(b)){b=J.er[e];bk=e}}if(bk>=0){J.zr[i]=b;J.zk[i]=bk+1}});
 // Reste ohne eigenen Lauf hängen an einer Verbindung (höchstens 4 Zellen weit) und ziehen mit
 var F=Array.from(Zn);for(r=0;r<4&&F.length;r++){var M=[];F.forEach(function(i){for(var w=0;w<4;w++){if(!(A.weg[i]>>w&1))continue;var j=nb(i,w);if(j<0||Zn.has(j)||off[j+1]>off[j]||!KN.has(J.zk[j]-1))continue;J.zr[j]=J.er[J.zk[j]-1];Zn.add(j);M.push(j)}});F=M}
 var out=Array.from(Zn);
 if(B&&B.Z){for(x=0;x<out.length;x++){i=out[x];B.Z[i]=0;B.BL.karte(J,A,S,B.Z,i,i+1)}
  if(B.ZA&&B.KR){var E=new Set();for(x=0;x<out.length;x++){i=out[x];B.ZA[i]=0;for(q=off[i];q<off[i+1];q++)E.add(ek[q])}E.forEach(function(e){B.KR.ausgaenge(J,B.ZA,e,e+1)})}
  if(B.K){for(x=0;x<out.length;x++)B.K.m.delete(out[x]);B.K.li=-1;B.K.lz=null}}
 return{zellen:out,reich:reich}}

var SR={AUS:AUS,TAG:TAG,JE_TICK:JE_TICK,MS:MS,ANLAUF:ANLAUF,GLATT:GLATT,GRENZE:GRENZE,HOCH:HOCH,TIEF:TIEF,AUF:AUF,AB:AB,leer:leer,befehl:befehl,bereit:bereit,zaehlen:zaehlen,schritt:schritt,runde:runde,hoch:hoch,tief:tief,tage:tage,
 meld:meld,info:info,zahlen:zahlen,abdruck:abdruck,stand:stand,ausStand:ausStand,verzeichnis:verzeichnis,anwenden:anwenden};
if(typeof module!=='undefined'&&module.exports)module.exports=SR;else root.AT3STRASSENRANG=SR;
})(typeof self!=='undefined'?self:this);
