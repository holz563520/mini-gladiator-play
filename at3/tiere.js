// WAS DIE DATEI TUT: Tiergerüst von Arena Theory 3.0 (Schritt T1a, AT3_GEBAEUDE.md 9a): Tierarten aus daten/tiere.json, Entstehen aus dem Seed je Kartenstück
// (Gruppen, Rudel, Einzelgänger mit Geschlecht, Alter, Werten), gespeichert wird nur die Änderung (erlegt, gefangen, verletzt), Nachwachsen und Heilen als Ereignis
// in einer Warteschlange (keine Dauerprüfung), Profildaten eines Tiers mit Herkunft. Reine Rechnung ohne Bildschirm, nur ganze Zahlen: gleicher Seed = gleiche Tiere.
// Entstehen: je Art eigener Zufallsstrom aus (Seed, Kartenstück, Art), erwartete Gruppen = dichte × Anteil passender Felder; Lage = zufälliges passendes Feld
// (höchstens 12 Versuche), Tiere der Gruppe bis 2 Felder darum. Neue Arten hinten in tiere.json ändern die vorhandenen Tiere nicht.
// L3b3: harem (Löwe) = das Leittier ist männlich, alle übrigen der Gruppe weiblich (Zufall wird gleich verbraucht).
// Kennung eines Tiers: ((Kartenstück × 16 + Gruppe) × 32 + Glied) × 64 + Art, Kartenstück = cy × 9.600 + cx (bis 1,5 · 10¹², sicher als Zahl).
// Zustand z.tie = {a: Map(Kartenstück → [[lok, art, wie, bis, hp], …] nach lok), h: Ereignis-Haufen nach (bis, Kartenstück, lok), n, nach, heil, meld}.
// wie: 1 erlegt, 2 gefangen (Platz wächst nach `nachwachsen` Spieltagen nach), 3 verletzt (hp 1–99, heilt nach `heilen` Spieltagen). Ein erlegtes Tier bleibt weg,
// bis es nachgewachsen ist. Befehle tierWeg {id, wie} und tierWunde {id, hp} (kern.js); wer jagt und fängt, kommt mit T2/T6.
// Kerne: Zustand und Ereignisse nur im Weltkern (Regel 13); entstehen() ist zustandslos und darf auf jedem Kern laufen (Karte und Profil in T1b).
// Kosten (Regel 14): je Tick ein Blick auf den Haufen; je Änderung O(log n); Speicher nur für geänderte Tiere (höchstens 65.536), nichts hängt von der Weltgröße ab.
// Entstehen eines Kartenstücks: einmal 4.096 Felder zählen, dazu ein paar Gruppen.
// Wiederverwendet (Regel 17): Reh und Hase mit Flucht- und Gehwerten aus 1.0 (outside-art.js), Wildschwein nach dem Hausschwein dort, Wolf und Streunerhunde aus
// den Hunderassen (hund.js, Kampf über den Kampfkern G9 „dog“), Braunbär aus den Bärensorten (baer.js „brown“), Text des Rehs aus der Kartei (tier-reh),
// Ganzzahl-Mischer wie weltgen.js, Haufen wie reisen.js. Die Rehe der Jagdreviere aus G8 (ketten.js) bleiben unverändert, bis T2 sie hierher holt.
// TF0: lebend() gibt nur die Gruppen zurück, die nach wildnis.js dort leben (fern von Orten, Starke selten); entstehen() und die Kennungen bleiben, wie sie sind.
// TF7: Arten mit zuletzt (wilde Hunde, Nummern vor dem Katalog) werden nach allen anderen gewürfelt und nehmen nur freie Gruppennummern: alte Kennungen bleiben. Notausschalter ?tf7=0, ?tf=0
// HD1: Schnee- und Wüstenhunde (hd in tiere.json) ebenso, dazu Notausschalter ?hd1=0
// (die Arten bleiben als Daten stehen, damit Gefangene laden, entstehen aber nicht mehr).
// Notausschalter ?t1a=0: Befehle werden abgelehnt, nichts entsteht.
(function(root){
'use strict';
var ST=64, FF=ST*ST, SX=9600, SY=4800, GR=16, GL=32, AM=64, TAG=12000, STAND=1, MAX_A=65536, MAX_MELD=64, VERSUCHE=12, STREU=2;
var CMAX=SX*SY, IDMAX=CMAX*GR*GL*AM;
var AUS=!!(root.location&&/[?&]t1a=0/.test(root.location.search||''));
var TF7AUS=!!(root.location&&/[?&]tf7?=0(?![0-9])/.test(root.location.search||'')),HD1AUS=/[?&]hd1=0(?![0-9])/.test(root.location&&root.location.search||'');
var WERTE=['kraft','tempo','ausdauer','wild','gehorsam'];
var WEG_MENSCH=[2,3,6,7];                                 // Straße, Brücke, Ortsplatz, Fähre (weltgen.js WEG_ART)
var DAT=null;

// ── Daten ──
function lade(){
 if(typeof module!=='undefined'&&module.exports)return require('./daten/tiere.json');
 var x=new XMLHttpRequest();x.open('GET','daten/tiere.json'+(root.location&&root.location.search||''),false);x.send();   // im Weltkern synchron: gleicher Zustand, egal wie schnell das Netz ist
 if(x.status!==200&&x.status!==0)throw new Error('tiere.json '+x.status);return JSON.parse(x.responseText)}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function bereich(r,a,b){return Array.isArray(r)&&r.length===2&&ganz(r[0],a,b)&&ganz(r[1],r[0],b)}
// Prüft den Katalog streng und baut den Index. Fehler → Ausnahme mit Grund.
function daten(j){if(!j||!Array.isArray(j.arten)||!j.arten.length||j.arten.length>AM)throw new Error('tiere.json: arten fehlen');
 var A=[],nach={},i,k;
 for(i=0;i<j.arten.length;i++){var s=j.arten[i],f=function(t){throw new Error('tiere.json '+(s&&s.id)+': '+t)};
  if(!s||typeof s.id!=='string'||!s.id||nach[s.id]!=null)f('Kennung');if(typeof s.name!=='string'||!s.name)f('Name');
  if(!Array.isArray(s.biome)||!s.biome.length)f('Biome');var mask=0;for(k=0;k<s.biome.length;k++){if(!ganz(s.biome[k],2,31))f('Biom');mask|=1<<s.biome[k]}
  if(!ganz(s.dichte,0,15000))f('dichte');if(!bereich(s.herde,1,GL-1))f('herde');if(!bereich(s.alter,0,200)||!ganz(s.leben,1,200))f('alter');
  if(!ganz(s.nachwachsen,1,3650)||!ganz(s.heilen,1,3650))f('Tage');if(!ganz(s.lebend,0,1e6)||!ganz(s.gefahr|0,0,5))f('Wert');
  var w=[];for(k=0;k<WERTE.length;k++){var r=s.werte&&s.werte[WERTE[k]];if(!bereich(r,0,100))f('Wert '+WERTE[k]);w.push(r)}
  var beute=[];for(var b in s.beute||{}){if(!ganz(s.beute[b],1,1000))f('Beute '+b);beute.push([b,s.beute[b]])}
  var ras=s.quelle&&Array.isArray(s.quelle.rassen)?s.quelle.rassen.slice():null,nst=!!(ras&&s.quelle.nachStaerke);if(nst&&(!ras.length||ras.length%3))f('rassen nach Stärke');
  nach[s.id]=i;A.push({nr:i,id:s.id,name:s.name,info:s.info||'',gruppe:s.gruppe||'',mask:mask,biome:s.biome.slice(),dichte:s.zuletzt&&(TF7AUS||s.hd&&HD1AUS)?0:s.dichte,herde:s.herde.slice(),
   werte:w,beute:beute,lebend:s.lebend,nachwachsen:s.nachwachsen,heilen:s.heilen,alter:s.alter.slice(),leben:s.leben,gefahr:s.gefahr|0,
   leit:!!s.leittier,klasse:s.klasse||'',harem:!!s.harem,mensch:!!s.nahMensch,rassen:ras,nachStaerke:nst,zuletzt:!!s.zuletzt,quelle:s.quelle||null})}
 return{fassung:j.fassung|0,arten:A,nach:nach,folge:A.filter(function(s){return !s.zuletzt}).concat(A.filter(function(s){return s.zuletzt}))}}
// Rasse eines Tiers; nachStaerke: Drittel nach Kraft und Wildheit, dieselbe Teilung wie die Totenköpfe (beastmaster.js schaedel)
function rasse(s,w,h){var R=s.rassen;if(!s.nachStaerke)return R[h%R.length];var a=s.werte[0],b=s.werte[3],sp=Math.max(1,a[1]+b[1]-a[0]-b[0]),n=R.length/3;
 return R[Math.min(2,Math.floor((w[0]+w[3]-a[0]-b[0])*3/(sp+1)))*n+h%n]}
function D(){if(!DAT)DAT=daten(lade());return DAT}
function setzeDaten(j){DAT=daten(j);return DAT}

// TF0: Wildnis-Filter (wildnis.js), lädt sich wie tiere.js selbst nach, damit Karte, Wildfang und Jagd immer dieselben Tiere sehen
function WN(){if(root.AT3WILDNIS)return root.AT3WILDNIS;if(typeof module!=='undefined'&&module.exports)return require('./wildnis.js');
 if(typeof root.importScripts==='function')root.importScripts('wildnis.js'+(root.location&&root.location.search||''));return root.AT3WILDNIS||null}
function wild(z,G,seed,cx,cy){var A=z&&z.wg&&z.wg.ans,W=A&&G.length?WN():null;return W?W.filter(G,seed,A,cx,cy):G}

// ── Zufall (wie weltgen.js mix) ──
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function strom(seed,cx,cy,k){return{s:mix((seed>>>0)^Math.imul(cx,0x27d4eb2d)^Math.imul(cy,0x165667b1)^Math.imul(k+1,0x9e3779b9)^0x71e7e5a1)}}
function zz(r){r.s=mix((r.s+0x9e3779b9)>>>0);return r.s}
function zw(r,a){return a[0]+zz(r)%(a[1]-a[0]+1)}

// ── Kennung ──
function kennung(cx,cy,g,m,a){return(((cy*SX+cx)*GR+g)*GL+m)*AM+a}
function teile(id){if(!ganz(id,0,IDMAX-1))return null;var a=id%AM,r=(id-a)/AM,m=r%GL;r=(r-m)/GL;var g=r%GR,c=(r-g)/GR;return{c:c,cx:c%SX,cy:Math.floor(c/SX),g:g,m:m,a:a,lok:g*GL+m}}

// ── Entstehen eines Kartenstücks: p = Kartenstück-Bytes aus weltgen.js (Höhe 2 Byte, Biom, Weg je Feld). Liefert die ursprünglichen Gruppen. ──
function entstehen(seed,cx,cy,p){var d=D(),G=[],hist=new Int32Array(32),mensch=false,q,i,k,o;if(AUS||!p||p.length<FF*4)return G;
 for(q=0;q<FF;q++){var b=p[FF*2+q];if(b<32)hist[b]++;var w=p[FF*3+q];if(!mensch&&WEG_MENSCH.indexOf(w)>=0)mensch=true}
 for(o=0;o<d.folge.length&&G.length<GR;o++){var s=d.folge[o];k=s.nr;if(s.mensch&&!mensch)continue;
  var pass=0;for(i=0;i<s.biome.length;i++)pass+=hist[s.biome[i]];if(!pass)continue;
  var r=strom(seed,cx,cy,k),e=Math.floor(s.dichte*pass/FF),n=Math.floor(e/1000)+(zz(r)%1000<e%1000?1:0);
  for(var j=0;j<n&&G.length<GR;j++){var lage=-1;for(var v=0;v<VERSUCHE;v++){q=zz(r)&(FF-1);if(s.mask&(1<<p[FF*2+q])){lage=q;break}}
   if(lage<0)continue;var gx=lage&63,gy=lage>>6,z=zw(r,s.herde),L=[];
   for(var m=0;m<z;m++){var x=gx,y=gy;
    if(m){x=gx+zz(r)%(2*STREU+1)-STREU;y=gy+zz(r)%(2*STREU+1)-STREU;x=x<0?0:x>63?63:x;y=y<0?0:y>63?63:y;if(!(s.mask&(1<<p[FF*2+(y<<6|x)]))){x=gx;y=gy}}
    var t={m:m,x:cx*ST+x,y:cy*ST+y,weib:s.harem?(zz(r),m?1:0):zz(r)&1,alter:zw(r,s.alter),w:s.werte.map(function(b){return zw(r,b)})};
    if(s.rassen)t.rasse=rasse(s,t.w,zz(r));L.push(t)}
   G.push({g:G.length,a:k,x:cx*ST+gx,y:cy*ST+gy,biom:p[FF*2+lage],t:L})}}
 return G}

// ── Änderungen (nur im Weltkern) ──
function neu(){return{a:new Map(),h:[],n:0,nach:0,heil:0,meld:[]}}
function kleiner(x,y){return x.b!==y.b?x.b<y.b:x.c!==y.c?x.c<y.c:x.l<y.l}
function hRein(H,e){H.push(e);var i=H.length-1;while(i){var o=(i-1)>>1;if(!kleiner(H[i],H[o]))break;var t=H[i];H[i]=H[o];H[o]=t;i=o}}
function hRaus(H){var top=H[0],e=H.pop();if(H.length){H[0]=e;var i=0;for(;;){var l=2*i+1,r=l+1,k=i;if(l<H.length&&kleiner(H[l],H[k]))k=l;if(r<H.length&&kleiner(H[r],H[k]))k=r;if(k===i)break;var t=H[i];H[i]=H[k];H[k]=t;i=k}}return top}
function suche(L,lok){var lo=0,hi=L.length-1;while(lo<=hi){var mi=(lo+hi)>>1;if(L[mi][0]===lok)return mi;if(L[mi][0]<lok)lo=mi+1;else hi=mi-1}return -lo-1}
// Tier id ändern: wie 1 erlegt, 2 gefangen, 3 verletzt (hp). Gibt true zurück, wenn sich etwas geändert hat.
function aendern(z,id,wie,hp){var T=teile(id),d=D();if(AUS||!T||T.a>=d.arten.length||!(wie>=1&&wie<=3))return false;var s=d.arten[T.a];
 if(!z.tie)z.tie=neu();var t=z.tie,L=t.a.get(T.c),i=L?suche(L,T.lok):-1,alt=i>=0?L[i]:null;
 if(alt&&alt[2]!==3)return false;                                              // schon weg
 if(wie===3){hp=hp|0;if(hp<1||hp>99)return false;if(alt&&alt[4]<=hp)hp=alt[4]}
 else hp=0;
 if(!alt&&t.n>=MAX_A)return false;
 var bis=z.tick+(wie===3?s.heilen:s.nachwachsen)*TAG,e=[T.lok,T.a,wie,bis,hp];
 if(!L){L=[];t.a.set(T.c,L)}if(alt)L[i]=e;else{L.splice(-i-1,0,e);t.n++}
 hRein(t.h,{b:bis,c:T.c,l:T.lok});return true}
// Je Tick: fällige Ereignisse (Nachwachsen, Heilen). Veraltete Einträge im Haufen (Wunde, danach erlegt) werden übersprungen.
function schritt(z){var t=z.tie;if(!t||!t.h.length||t.h[0].b>z.tick)return;
 while(t.h.length&&t.h[0].b<=z.tick){var e=hRaus(t.h),L=t.a.get(e.c),i=L?suche(L,e.l):-1;if(i<0||L[i][3]!==e.b)continue;
  var x=L[i];L.splice(i,1);if(!L.length)t.a.delete(e.c);t.n--;if(x[2]===3)t.heil++;else t.nach++;
  if(t.meld.length<MAX_MELD)t.meld.push([x[2]===3?2:1,kennung(e.c%SX,Math.floor(e.c/SX),e.l>>5,e.l&31,x[1])])}}
// Änderung eines Tiers oder null
function aenderung(z,id){var T=teile(id),t=z&&z.tie;if(!T||!t)return null;var L=t.a.get(T.c),i=L?suche(L,T.lok):-1;return i>=0&&L[i][1]===T.a?L[i]:null}
// Tiere eines Kartenstücks, wie sie jetzt leben: Gruppen ohne Erlegte und Gefangene, Verletzte mit hp.
function lebend(z,seed,cx,cy,p){var G=wild(z,entstehen(seed,cx,cy,p),seed,cx,cy),t=z&&z.tie,L=t&&t.a.get(cy*SX+cx);if(!L)return G;
 var R=[];for(var i=0;i<G.length;i++){var g=G[i],T=[];for(var j=0;j<g.t.length;j++){var k=suche(L,g.g*GL+g.t[j].m),e=k>=0&&L[k][1]===g.a?L[k]:null;
   if(e&&e[2]!==3)continue;var a=g.t[j];if(e){a=Object.assign({},a);a.hp=e[4]}T.push(a)}
  if(T.length){var h=Object.assign({},g);h.t=T;R.push(h)}}
 return R}
// Profildaten (Tierprofil wie bei Gladiatoren, Anzeige in T1b). p = Bytes des Kartenstücks, in dem das Tier entstanden ist. null, wenn es das Tier nie gab.
function profil(z,seed,id,p){var T=teile(id);if(!T)return null;var G=entstehen(seed,T.cx,T.cy,p),g=null,a=null,i;
 for(i=0;i<G.length;i++)if(G[i].g===T.g)g=G[i];if(!g||g.a!==T.a)return null;                  // nach der Nummer g, ungefiltert: Gefangene behalten ihr Profil, auch wo ihre Art nicht mehr lebt
 for(i=0;i<g.t.length;i++)if(g.t[i].m===T.m)a=g.t[i];if(!a)return null;
 var s=D().arten[T.a],e=aenderung(z,id),w={};for(i=0;i<WERTE.length;i++)w[WERTE[i]]=a.w[i];
 return{id:id,art:s.id,name:s.name,info:s.info,gruppe:s.gruppe,weib:a.weib,alter:a.alter,leben:s.leben,werte:w,rasse:a.rasse||null,
  leit:s.leit&&a.m===0,herde:g.t.length,x:a.x,y:a.y,herkunft:{biom:g.biom,cx:T.cx,cy:T.cy,x:g.x,y:g.y},
  beute:s.beute.map(function(b){return{ware:b[0],n:b[1]}}),lebend:s.lebend,gefahr:s.gefahr,quelle:s.quelle,
  zustand:e?e[2]:0,hp:e?(e[2]===3?e[4]:0):100,bis:e?e[3]:0}}

// ── Befehle (kern.js) ──
function idOk(w){var T=w&&teile(w.id);return !!T&&T.a<D().arten.length}
var ARTEN={tierWeg:function(w){return !AUS&&idOk(w)&&(w.wie===1||w.wie===2)},tierWunde:function(w){return !AUS&&idOk(w)&&ganz(w.hp,1,99)}};
function befehl(z,art,w){if(art==='tierWeg')aendern(z,w.id,w.wie,0);else if(art==='tierWunde')aendern(z,w.id,3,w.hp)}
function meld(z){var t=z.tie;return t?t.meld.splice(0):[]}

// ── Fingerabdruck und Spielstand ──
function liste(t){var K=Array.from(t.a.keys()).sort(function(x,y){return x-y}),R=[];for(var i=0;i<K.length;i++){var L=t.a.get(K[i]);for(var j=0;j<L.length;j++)R.push([K[i]].concat(L[j]))}return R}
function abdruck(t,f){f(t.n);f(t.nach);f(t.heil);var R=liste(t);for(var i=0;i<R.length;i++)for(var j=0;j<6;j++)f(R[i][j])}
function stand(t){return{format:STAND,a:liste(t),nach:t.nach,heil:t.heil}}
function ausStand(d){if(!d||d.format!==STAND||!Array.isArray(d.a)||d.a.length>MAX_A||!ganz(d.nach,0,2147483647)||!ganz(d.heil,0,2147483647))return null;
 var t=neu(),na=D().arten.length,vor=-1,i;t.nach=d.nach;t.heil=d.heil;
 for(i=0;i<d.a.length;i++){var r=d.a[i];if(!Array.isArray(r)||r.length!==6||!ganz(r[0],0,CMAX-1)||!ganz(r[1],0,GR*GL-1)||!ganz(r[2],0,na-1)||!ganz(r[3],1,3)||!ganz(r[4],0,2147483647)||!ganz(r[5],0,99))return null;
  var o=r[0]*GR*GL+r[1];if(o<=vor)return null;vor=o;if((r[3]===3)!==(r[5]>0))return null;
  var L=t.a.get(r[0]);if(!L){L=[];t.a.set(r[0],L)}L.push(r.slice(1));t.n++;hRein(t.h,{b:r[4],c:r[0],l:r[1]})}
 return t}

var TI={ARTEN:ARTEN,befehl:befehl,schritt:schritt,abdruck:abdruck,stand:stand,ausStand:ausStand,neu:neu,meld:meld,
 daten:daten,setzeDaten:setzeDaten,D:D,entstehen:entstehen,wild:wild,lebend:lebend,profil:profil,aendern:aendern,aenderung:aenderung,kennung:kennung,teile:teile,
 WERTE:WERTE,TAG:TAG,GR:GR,GL:GL,AM:AM,MAX_A:MAX_A,AUS:AUS};
if(typeof module!=='undefined'&&module.exports)module.exports=TI;else root.AT3TIERE=TI;
})(typeof self!=='undefined'?self:this);
