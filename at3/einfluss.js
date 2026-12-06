// WAS DIE DATEI TUT: N17a Einflusskarte „Spheres of Influence“ (AT3_WIRTSCHAFT.md 5.7): Gebiete je Rangstufe auf der Erde (Empire, Realm, Province, County,
// District, Town) und der Einflussbereich des Spielers (You), dazu die Liste aller Gebiete einer Stufe mit Fläche, Einwohnern, Orten, Reichtum und Truppen.
// Reine Rechnung ohne Bildschirm, läuft im Bildkern (Färbung der Fernbilder und des Globus, wie der Knopf „Realms“ aus N4c1), im Marktkern (Liste, Reichtum
// aus dem Markt) und in Node-Tests. Gleicher Seed = gleiche Gebiete auf jedem Gerät, nichts gespeichert.
// Kosten: einmal je Welt und Stufe ein Durchgang über das Erdraster (600 × 300 Zellen, wenige ms), die Liste einmal je Spieltag und Stufe im Marktkern;
// je Bild nichts (die Fernbilder tragen die Färbung). Die Größe der Welt ändert nur diese einmalige Rechnung, nicht die Kosten je Bild.
// Stufen: 0 empire (oberster Herr, Vasallen in der Farbe ihres Kaisers) · 1 realm (Reich, Vasallen heller) · 2–3 die Einheiten der Stufe 1–2 ihres Reichs
// (Systeme mit weniger Stufen zeigen ihre unterste) · 4 town (jede Zelle zum nächsten Ort derselben untersten Einheit, Wegsuche über Nachbarzellen) ·
// 5 you (Umkreis um Parks, Außenposten und Orte des Spielers aus „My Places“). Farben: Stufe 0/1 Reichsfarben, sonst je Gebiet eine der zwölf Reichsfarben,
// verschieden von allen Nachbarn, wo möglich (gierig nach Nummer). Notausschalter ?n17a=0 (spiel.js schließt den Knopf nicht an).
(function(root){
'use strict';
var STUFEN=['empire','realm','province','county','town','you'];   // die Erde kennt Stufen 0–2 (weltgen.js HS_G), darum kein „District“
var FARBE=[57,20,6,53,30,62,25,36,19,47,16,9];        // wie herrschaften.js (Palette A)
var GARN=[0,0,2,4,10,25,60,120];                      // Soldaten der Garnison je Ortsgröße wie soldaten.js, Herrschaftssitz × 2
var RADIUS={park:2,posten:1,ort:1};                    // Umkreis in Erdzellen für „You“ (Vorschlag, Regel 11)
var SORT=['flaeche','leute','orte','reich','truppen'];
var GW=600,GH=300,N=GW*GH;
function nachbarR(i){return(i+1)%GW?i+1:i+1-GW}
// Einheit der Stufe s (0–3) über der untersten Einheit u
function hoch(T,u,s){var n=0;if(s===0){while(u>=0&&T[u*4]&&n++<8)u=T[u*4]-1;return u}
 var st=s-1;while(u>=0&&(T[u*4+2]&3)>st&&n++<8)u=T[u*4]-1;return u}
// Tafel unterste Einheit → Einheit der Stufe (einmal je Stufe)
function tafel(hs,s){var n=hs.zahl[0],L=new Int32Array(n);for(var u=0;u<n;u++)L[u]=hoch(hs.tab,u,s);return L}
// Gierige Färbung: Nachbarn je Gebiet aus dem Raster, Farbe 0–11 nicht bei Nachbarn mit kleinerer Nummer
function faerben(z,ids){var nb=new Map(),i,a,b;function kante(a,b){var s=nb.get(a);if(!s)nb.set(a,s=new Set());s.add(b)}
 for(i=0;i<N;i++){a=z[i];if(!a)continue;b=z[nachbarR(i)];if(b&&b!==a){kante(a,b);kante(b,a)}if(i+GW<N){b=z[i+GW];if(b&&b!==a){kante(a,b);kante(b,a)}}}
 var c=new Int8Array(ids+1).fill(-1),f=new Uint8Array(ids+1);
 for(a=1;a<=ids;a++){var bel=0,s=nb.get(a);if(s)s.forEach(function(x){if(c[x]>=0)bel|=1<<c[x]});var k=0;while(k<12&&bel>>k&1)k++;if(k>=12)k=a%12;c[a]=k;f[a]=FARBE[k]}
 return f}
// Gebiete je Zelle: {s, z (Gebiet + 1 je Zelle), ids, f (Farbnummer je Gebiet + 1, Index 0 frei), he (1 = heller), was (Einheit bzw. Ortsnummer je Gebiet + 1)}
// o.plaetze für Stufe 5: [{a:'park'|'posten'|'ort', x, y} in Feldern]; o.farben=false spart die Färbung (Liste im Marktkern)
function zellen(A,s,o){o=o||{};var hs=A&&A.hs;if(!hs||!hs.zahl||!hs.zahl[0])return null;s=s|0;if(s<0||s>5)return null;
 var z=new Uint16Array(N),T=hs.tab,Z=hs.zel,i,u,ids=0,was,f=null,he=null,H=o.HR||HRm();
 if(s<=3){var L=tafel(hs,s),nr=new Int32Array(hs.zahl[0]).fill(0);was=[0];
  for(i=0;i<N;i++){u=Z[i];if(!u)continue;var e=L[u-1];if(e<0)continue;if(!nr[e]){nr[e]=++ids;was.push(e)}z[i]=nr[e]}
  if(o.farben!==false){f=new Uint8Array(ids+1);he=new Uint8Array(ids+1);
   if(s<=1&&H){for(var g=1;g<=ids;g++){var w=was[g];f[g]=H.farbe(hs,w);he[g]=s===1&&T[w*4+3]&256?1:0}}else f=faerben(z,ids)}}
 else if(s===4){var no=A.kopf[0],q=new Int32Array(N),kopf=0,ende=0,k;was=[0];
  for(k=0;k<no;k++){var c0=A.orte[k]&0xffffff;was.push(k);if(c0<N&&!z[c0]&&Z[c0]){z[c0]=k+1;q[ende++]=c0}}ids=no;
  while(kopf<ende){i=q[kopf++];var id=z[i],un=Z[i],r;for(r=0;r<4;r++){var j=r===0?nachbarR(i):r===1?(i%GW?i-1:i-1+GW):r===2?(i+GW<N?i+GW:-1):(i>=GW?i-GW:-1);
   if(j<0||z[j]||Z[j]!==un)continue;z[j]=id;q[ende++]=j}}
  if(o.farben!==false)f=faerben(z,ids)}
 else{var P=(o.plaetze||[]).slice(0,64);was=[0];
  P.forEach(function(p,n){var cx=Math.floor(p.x/1024),cy=Math.floor(p.y/1024),R=RADIUS[p.a]||1,dx,dy;if(!isFinite(cx)||!isFinite(cy))return;was.push(n);ids++;
   for(dy=-R;dy<=R;dy++)for(dx=-R;dx<=R;dx++){if(dx*dx+dy*dy>R*R+R)continue;var y=cy+dy;if(y<0||y>=GH)continue;var x=((cx+dx)%GW+GW)%GW,j=y*GW+x;if(Z[j]&&!z[j])z[j]=ids}});
  if(o.farben!==false){f=new Uint8Array(ids+1).fill(o.gold==null?19:o.gold);he=new Uint8Array(ids+1)}}
 return{s:s,z:z,ids:ids,f:f,he:he,was:was}}
// Liste je Gebiet. o: {Z (fertige zellen()), seed, ON, groesse(k), leute(k), reich(k), sitze (O.sitze(A)), plaetze}
function liste(A,s,o){o=o||{};var Z=o.Z||zellen(A,s,{farben:false,plaetze:o.plaetze,HR:o.HR});if(!Z)return null;var n=Z.ids,i,k,hs=A.hs;
 var fl=new Uint32Array(n+1),or=new Uint32Array(n+1),ew=new Float64Array(n+1),rw=new Float64Array(n+1),tr=new Uint32Array(n+1),no=A.kopf[0],si=o.sitze||null;
 for(i=0;i<N;i++)if(Z.z[i])fl[Z.z[i]]++;
 for(k=0;k<no;k++){var c=A.orte[k]&0xffffff,id=c<N?Z.z[c]:0;if(!id)continue;or[id]++;var g=o.groesse?o.groesse(k)|0:0;
  ew[id]+=o.leute?+o.leute(k)||0:0;rw[id]+=o.reich?+o.reich(k)||0:0;tr[id]+=(GARN[g]||0)*(si&&si[k]?2:1)}
 var E=[];for(i=1;i<=n;i++){if(!fl[i]&&!or[i])continue;var w=Z.was[i];
  E.push({id:i,u:s<=3?w:-1,k:s===4?w:-1,p:s===5?w:-1,fl:fl[i],orte:or[i],leute:Math.round(ew[i]),reich:Math.round(rw[i]),truppen:tr[i],sitz:s<=3?hs.tab[w*4+1]:s===4?w:-1})}
 return{s:s,E:E,Z:Z}}
function schluessel(e,sort){return sort==='leute'?e.leute:sort==='orte'?e.orte:sort==='reich'?e.reich:sort==='truppen'?e.truppen:e.fl}
// Sortierte Seite (gross Einträge); fest bei Gleichstand nach id
function seite(Li,sort,nr,gross,ab){if(!Li)return null;sort=SORT.indexOf(sort)>=0?sort:'flaeche';gross=Math.max(1,Math.min(200,gross|0||50));
 var key=sort+(ab?'-':'');Li.so=Li.so||{};var S=Li.so[key];if(!S){S=Li.E.slice().sort(function(a,b){var d=schluessel(b,sort)-schluessel(a,sort);return(ab?-d:d)||a.id-b.id});Li.so[key]=S}
 var seiten=Math.max(1,Math.ceil(S.length/gross));nr=Math.max(0,Math.min(seiten-1,nr|0));return{n:S.length,seite:nr,seiten:seiten,sort:sort,E:S.slice(nr*gross,nr*gross+gross),rang0:nr*gross}}
// Summe über alle Gebiete (Kopfzeile)
function summe(Li){var s={fl:0,orte:0,leute:0,reich:0,truppen:0};Li.E.forEach(function(e){s.fl+=e.fl;s.orte+=e.orte;s.leute+=e.leute;s.reich+=e.reich;s.truppen+=e.truppen});return s}
// Rang eines Gebiets in einer Sortierung (0 = größtes)
function rang(Li,id,sort){var P=seite(Li,sort,0,1);var S=Li.so[P.sort];for(var i=0;i<S.length;i++)if(S[i].id===id)return i;return -1}
function HRm(){return root.AT3HERRSCHAFT||(typeof module!=='undefined'&&module.exports?require('./herrschaften.js'):null)}
var API={STUFEN:STUFEN,SORT:SORT,GARN:GARN,RADIUS:RADIUS,hoch:hoch,tafel:tafel,zellen:zellen,liste:liste,seite:seite,summe:summe,rang:rang,faerben:faerben};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.AT3EINFLUSS=API;
})(typeof self!=='undefined'?self:this);
