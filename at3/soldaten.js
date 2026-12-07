// WAS DIE DATEI TUT: Soldaten im Frieden (AT3 Schritt N13c, Neuausrichtung 7.4): Streifen, Ablösungen, Begleitschutz und Rekruten als echte Reisen in reisen.js (N13a).
// Jede Einheit ist eine Reise mit eigenem Merkmal (info Bit 64): Heimatgarnison, Art, Hin/Rück, Stärke und Los stehen im Feld „wer“; Anführer und Soldaten sind echte Personen
// aus dem Zweig „military“ der Garnison (stadtleute.js), sie folgen erst beim Antippen aus dem Los und fehlen daheim, solange die Einheit unterwegs ist.
//  Streifen (patrol): Garnisonen der Marktflecken und Städte schicken täglich kleine Trupps zu einem Nachbarort derselben Herrschaft, kurze Rast, zurück.
//  Ablösungen (relief): alle RELIEF Tage marschiert die halbe Garnison vom Herrschaftssitz in einen Ort, die Abgelösten ziehen zum Sitz zurück.
//  Begleitschutz (escort): zieht mit jedem Steuerzug und mit jeder vierten Karawane großer Städte (gleiche Abfahrt, gleiche Art, gleiche Route), Rast, dann heim.
//  Rekruten (recruit): Dörfer und Weiler schicken alle RECRUIT Tage ein paar Burschen zum Sitz ihrer Herrschaft (Lager); sie bleiben dort (keine Rückreise).
// Garnisonsstärke je Ortsgröße (Sitz doppelt) und Truppenart je Herrschaftssystem (systeme.json „truppen“). Streifen zählen für spätere Überfälle (schutz).
// Alle Zahlen sind Vorschläge (Regel 11). Kerne: nur Weltkern (Befehl soldaten, Schritt in reisen.schritt), Routen wie alle Reisen in den Helferkernen (Regel 13).
// Kosten: je Tick nur die Orte des Zeitfensters (wie reisegruende.js), Anfragen zählen die Reisen einmal durch; nichts wächst mit der Weltfläche (Regel 14). Nur ganze Zahlen.
// Wiederverwendet: Reisen, Routen, Ereignisse und Spielstand aus reisen.js, Ortsgrößen, Nachbarnetz und Zeitfenster aus reisegruende.js, Personen aus stadtleute.js.
// Notausschalter ?n13c=0 (Weltkern lehnt den Befehl soldaten ab, Spiel sendet ihn nicht).
(function(root){
'use strict';
function RS(){return root.AT3REISEN||(typeof module!=='undefined'&&module.exports?require('./reisen.js'):null)}
function RG(){return root.AT3REISEGRUND||(typeof module!=='undefined'&&module.exports?require('./reisegruende.js'):null)}
var TAG=12000, MAX_S=30000, BIT=64, RUECK=1<<17;
var ARTEN=['patrol','relief','escort','recruit'];
// Vorschläge (Regel 11)
var GARN=[0,0,2,4,10,25,60,120];              // Soldaten der Garnison je Ortsgröße 0–7, Herrschaftssitz × 2
var STREIFE={je:[0,0,0,500,1000,2000,3000,4000],n:[2,5],rast:[600,2400]};   // Streifen je Ort und Tag in Promille, Stärke von–bis, Rast am Ziel
var RELIEF=20, RELIEF_RAST=[200,1200];         // Ablösung alle 20 Tage je Ort mit mindestens 4 Mann, Abgelöste brechen nach kurzer Übergabe auf
var ESKORTE={steuer:[2,4],karawane:[3,8],karawaneG:5,karawaneJe:4,rast:[1500,4000]};   // Steuerzug immer, jede 4. Karawane aus Orten ab Größe 5
var RECRUIT=15, RECRUIT_N=[1,4];               // Rekruten alle 15 Tage (halbe Chance) aus Weilern und Dörfern (Größe 2–3)
// Truppenart je Herrschaftssystem (herrschaften.SYS) und Ausrüstung 0 leicht, 1 mittel, 2 schwer
var TRUPPE=['legion','levy','levy','company','company','temple-guard','warband','gang'], RUEST={legion:2,levy:1,company:1,'temple-guard':1,warband:0,gang:0};
function G(v,min,max){return typeof v==='number'&&v===Math.floor(v)&&v>=min&&v<=max}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function zz(s,a,b){return mix((s>>>0)^mix(Math.imul(a+1,0x9e3779b1)^Math.imul(b+1,0x85ebca6b)))}
function von(r,h){return r[0]+(h%(r[1]-r[0]+1))}
// wer: Bits 0–14 Heimatgarnison, 15–16 Art, 17 Rückreise, 18–24 Stärke, 25–31 Los
function wer(heim,art,rueck,n,los){return(heim&0x7fff)|(art<<15)|(rueck?RUECK:0)|((Math.min(127,Math.max(1,n))&127)<<18)|((los&127)<<25)}
function dekod(w){return{heim:w&0x7fff,art:(w>>>15)&3,rueck:!!(w&RUECK),n:(w>>>18)&127,los:(w>>>25)&127}}

// ── Welt (aus reisegruende.js: Größen, Nachbarn, Sitze) ──
function welt(z){return RG().weltFuer(z.wg.seed>>>0,z.wg.ans)}
function gr(w,k){return RG().groesse(w,k)}
function unten(w,k){var hs=w.A.hs;if(!hs||!hs.ort)return -1;return hs.ort[k]?hs.ort[k]-1:-1}
function sitzVon(w,k){var u=unten(w,k);if(u<0)return -1;var s=w.A.hs.tab[u*4+1];return s<w.nO?s:-1}
function istSitz(w,k){return w.sitzU[k]>=0}
function garnison(w,k){var g=gr(w,k);return GARN[g]*(istSitz(w,k)?2:1)}
function truppe(w,k){var u=unten(w,k);if(u<0)return'levy';var a=w.A.hs.tab[u*4+2]&255;return TRUPPE[a>>2]||'levy'}
// Streifenziel: Nachbar derselben Herrschaft (sonst irgendein Nachbar)
function streifZiel(w,k,h){var N=w.N,a=N.ab[k],b=N.ab[k+1],s=sitzVon(w,k),L=[],j;if(b<=a)return -1;
 for(j=a;j<b;j++){var v=N.zu[j];if(v<w.nO&&v!==k&&sitzVon(w,v)===s)L.push(v)}
 if(!L.length)for(j=a;j<b;j++){v=N.zu[j];if(v<w.nO&&v!==k)L.push(v)}
 return L.length?L[h%L.length]:-1}
function anzahl(q,h){return((q/1000)|0)+((h%1000)<q%1000?1:0)}
function neuEinheit(z,vonK,nach,p,ab,w0){var g=z.rei;if(nach<0||nach===vonK||g.so.n>=MAX_S)return -1;var i=RS().anlegen(z,vonK,nach,p,ab,w0,false);if(i<0)return -1;
 g.info[i]|=BIT;g.so.n++;g.so.zahl[(w0>>>15)&3]++;return i}

// ── Einheiten eines Orts für den Tag d (Aufruf zur Zeit t) ──
function ort(z,w,k,d,t){var g=gr(w,k),m=garnison(w,k),h0=zz(w.seed,k,d^0x50d1),h,j,n;
 // Streifen
 if(m>=4){h=mix(h0+0x11);n=anzahl(STREIFE.je[g],h);for(j=0;j<n;j++){var hj=mix(h+j*0x9e37);var ziel=streifZiel(w,k,hj);neuEinheit(z,k,ziel,0,t+(hj%TAG),wer(k,0,0,Math.min(von(STREIFE.n,hj>>>4),m),hj>>>12))}}
 // Ablösung: halbe Garnison vom Sitz in den Ort
 var s=sitzVon(w,k);if(m>=4&&s>=0&&s!==k&&d%RELIEF===zz(w.seed,k,0x3e1)%RELIEF){h=mix(h0+0x22);neuEinheit(z,s,k,0,t+(h%TAG),wer(s,1,0,m>>1,h>>>12))}
 // Rekruten zum Lager (Sitz der Herrschaft)
 if(g>=2&&g<=3&&s>=0&&s!==k&&d%RECRUIT===zz(w.seed,k,0x7ec)%RECRUIT){h=mix(h0+0x33);if(h&1)neuEinheit(z,k,s,0,t+(h%TAG),wer(k,3,0,von(RECRUIT_N,h>>>4),h>>>12))}}
// Je Tick (aus reisen.schritt): Orte des Zeitfensters für die Ticks seit dem letzten Aufruf
function schritt(z){var g=z.rei,so=g.so;if(!so||so.aus||!z.wg||!z.wg.ans||!RS().netzWeltkern(z))return;var w=welt(z),nO=w.nO;
 if(z.tick-so.bis>TAG)so.bis=z.tick-1;
 for(var t=so.bis+1;t<=z.tick;t++){var q=t%TAG,d=(t/TAG)|0,a=Math.floor(nO*q/TAG),b=Math.floor(nO*(q+1)/TAG);for(var k=a;k<b&&so.n<MAX_S;k++)ort(z,w,k,d,t)}
 so.bis=z.tick}
// Begleitschutz (aus reisegruende.ort, direkt nach dem Anlegen eines Steuerzugs oder einer Karawane): gleiche Strecke, Art und Abfahrt
function begleit(z,k,ziel,gi,p,ab,h){var so=z.rei.so;if(!so||so.aus||(gi!==2&&gi!==0))return;var w=welt(z),m=garnison(w,k);if(m<2)return;var hh=mix(h^0xe5c0);
 if(gi===0&&(gr(w,k)<ESKORTE.karawaneG||hh%ESKORTE.karawaneJe))return;
 neuEinheit(z,k,ziel,p,ab,wer(k,2,0,Math.min(m,von(gi===2?ESKORTE.steuer:ESKORTE.karawane,hh>>>4)),hh>>>12))}
// Nach der Ankunft (aus reisen.ankunft): Hinreise → Rückweg nach der Rast (Ablösung: die Abgelösten ziehen zum Sitz), Rekruten bleiben, Rückreise → daheim
function ankunft(z,ziel,w0,p,h){var so=z.rei.so,d=dekod(w0);if(so)so.n=Math.max(0,so.n-1);if(d.rueck||d.art===3||!so)return;
 var R=d.art===0?STREIFE.rast:d.art===1?RELIEF_RAST:ESKORTE.rast,r=R[0]+(mix(h)%(R[1]-R[0]));neuEinheit(z,ziel,d.heim,p,z.tick+r,w0|RUECK)}
// Ohne Fahrweg (Reiter, Karawane nur auf Pfaden): die Einheit marschiert zu Fuß
function ohneRoute(z,vonK,nach,p,w0,ab){var so=z.rei.so;if(so){so.n=Math.max(0,so.n-1);so.zahl[(w0>>>15)&3]--}neuEinheit(z,vonK,nach,0,ab,w0)}
function befehl(z,w){var g=z.rei;if(w.an){if(!g.so)g.so={seit:z.tick,bis:z.tick-1,n:0,zahl:[0,0,0,0]}}else if(g.so)g.so.aus=1}
function aktiv(g){return !!(g&&g.so&&!g.so.aus)}

// ── Abfragen ──
// Zustand der Einheit auf Platz i: zu 'bald' (bricht auf), 'weg' (unterwegs zum Ziel), 'gast' (am Ziel, Rückweg wartet), 'heim' (unterwegs nach Hause)
function zustand(z,i){var g=z.rei,inf=g.info[i];if(!(inf&BIT))return null;var S=RS(),s=(inf>>2)&3,v,n;if(!s)return null;var d=dekod(g.wer[i]);
 if(s===S.ROUTE){v=g.ro[i];n=g.an[i]}else{var r=g.ro[i];v=g.pool[g.rOff[r]];n=g.pool[g.rOff[r]+g.rN[r]-1]}
 var zu=d.rueck?(s===S.UNTERWEGS?'heim':'gast'):(s===S.UNTERWEGS?'weg':'bald');
 return{platz:i,heim:d.heim,art:ARTEN[d.art],ai:d.art,n:d.n,los:d.los,zu:zu,von:v,nach:n,ab:g.ab[i],an:s===S.ROUTE?-1:g.an[i],p:inf&3}}
// Einheit für die Anzeige (N13d): Zustand, Truppenart und Ausrüstung
function einheit(z,i){var e=zustand(z,i);if(!e)return null;var w=welt(z);e.truppe=truppe(w,e.heim);e.ruest=e.ai===3?0:RUEST[e.truppe]+(e.ai===2&&e.p===2?1:0);if(e.ruest>2)e.ruest=2;return e}
// Personen der Einheit im Heimatort O (stadtleute.aufbau): Anführer (Leiter oder Vorarbeiter eines Militärgebäudes) und n−1 Soldaten (Arbeiter dort) aus dem Los.
// Rekruten: Arbeiter der Landwirtschaft (Bauernburschen). Ohne passende Gebäude: irgendwer außer dem Chef.
function leute(O,ai,los,n){var C=O._so||(O._so={}),key=ai===3?'r':'m',L=C[key];
 if(!L){var pre=ai===3?'economy/land':'military',gb=[];for(var q=0;q<O.geb.length;q++)if(O.geb[q].zweig.indexOf(pre)===0)gb.push(q);
  if(!gb.length)for(q=0;q<O.geb.length;q++)gb.push(q);var K=[],A=[];gb.forEach(function(q){var b=O.geb[q];K.push(b.kopf);for(var v=0;v<b.vor;v++)K.push(b.f0+v);for(var a=0;a<b.arb;a++)A.push(b.ab+a)});
  L={kopf:K.filter(function(x){return x>0}),arb:A};C[key]=L}
 var R=[],h=mix(Math.imul(los+1,0x2545f491)^Math.imul(ai+1,0x9e3779b9));
 if(ai===3){for(var j=0;j<n&&L.arb.length;j++)R.push(L.arb[(h+j*7919)%L.arb.length]);return dedup(R)}
 if(L.kopf.length)R.push(L.kopf[h%L.kopf.length]);else if(O.n>1)R.push(1);
 var a0=L.arb.length?mix(h)%L.arb.length:0;for(j=0;j<n-1&&j<L.arb.length;j++)R.push(L.arb[(a0+j)%L.arb.length]);return dedup(R)}
// ── BW5 (BEWEGUNG_FAHRPLAN.md): Gangart der Einheit für die Karte (gang.js, nur Darstellung, Lage und Reisezeit bleiben aus reisen.lage). Alle marschieren im Gleichschritt:
// Streifen, Ablösung (auch die Abgelösten auf dem Heimweg: müde, aber Befehl ist Befehl), Begleitschutz und Rekruten (die lernen es unterwegs, der Feldwebel brüllt den Takt).
// Gleicher Takt je Gruppe und kein Schlingern liefert gang.js „marschieren“; die Gruppe ist eine Reise, ihre Leute ziehen in einer Spur. A = AT3GANG (fehlt: 9).
function gangart(w0,A){return A&&A.gangWahl?A.gangWahl({rolle:'soldat'}):9}
function dedup(R){var S=new Set(),o=[];R.forEach(function(x){if(!S.has(x)){S.add(x);o.push(x)}});return o}
// Abwesende Soldaten des Orts O in die Map M (Nummer → Zustand mit grund 'soldier.<art>') eintragen; Reisende aus N13b gehen vor
function abwesend(z,O,M){var g=z.rei;if(!g||!g.so)return M;for(var i=0;i<g.hoch;i++){if(!(g.info[i]&BIT)||(g.wer[i]&0x7fff)!==O.k)continue;var e=zustand(z,i);if(!e)continue;
  var P=leute(O,e.ai,e.los,e.n);for(var q=0;q<P.length;q++){var nr=P[q],alt=M.get(nr);if(alt&&!(alt.zu==='bald'&&e.zu!=='bald'))continue;
   M.set(nr,{grund:'soldier.'+e.art,zu:e.zu,von:e.von,nach:e.nach,heim:e.heim,fuehrer:q===0&&e.ai!==3,n:e.n})}}
 return M}
// Für die Ortsinfo: Garnison, Truppenart, je Art Einheiten und Mann draußen (weg), zu Gast hier, im Anmarsch hierher, Streifen über diesen Ort
function zahlen(z,k){var g=z.rei,w=welt(z),o={garnison:garnison(w,k),truppe:truppe(w,k),sitz:istSitz(w,k),weg:{},gast:{},kommen:{},wegN:0,wegM:0,gastM:0,kommenM:0,schutz:0};if(!g||!g.so)return o;
 for(var i=0;i<g.hoch;i++){if(!(g.info[i]&BIT))continue;var e=zustand(z,i);if(!e)continue;var a=e.art;
  if(e.heim===k&&e.zu!=='bald'){o.weg[a]=(o.weg[a]||0)+e.n;o.wegN++;o.wegM+=e.n}
  if(e.zu==='gast'&&e.von===k){o.gast[a]=(o.gast[a]||0)+e.n;o.gastM+=e.n}
  if((e.zu==='weg'||e.zu==='heim')&&e.nach===k){o.kommen[a]=(o.kommen[a]||0)+e.n;o.kommenM+=e.n}
  if(e.ai===0&&e.zu!=='bald'&&(e.von===k||e.nach===k))o.schutz++}
 return o}
// Streifen, die gerade auf einer Straße von oder nach k unterwegs oder dort zu Gast sind (für Überfälle durch NPC-Banden, kommt später)
function schutz(z,k){return zahlen(z,k).schutz}
function zaehler(z){var g=z.rei,o={an:aktiv(g),n:g&&g.so?g.so.n:0,zahl:g&&g.so?g.so.zahl.slice():[0,0,0,0],je:{},mann:0};if(!g)return o;
 for(var i=0;i<g.hoch;i++)if(g.info[i]&BIT){var d=dekod(g.wer[i]),a=ARTEN[d.art];o.je[a]=(o.je[a]||0)+1;o.mann+=d.n}return o}
// Spielstand (in reisen.stand): [seit, bis, n, aus, zahl×4]
function stand(so){return so?[so.seit,so.bis,so.n,so.aus?1:0].concat(so.zahl):null}
function ausStand(a){if(a==null)return undefined;if(!Array.isArray(a)||a.length!==8||!G(a[0],0,2147483647)||!G(a[1],-1,2147483647)||!G(a[2],0,MAX_S)||!G(a[3],0,1))return null;
 for(var q=4;q<8;q++)if(!G(a[q],0,4294967295))return null;var so={seit:a[0],bis:a[1],n:a[2],zahl:a.slice(4)};if(a[3])so.aus=1;return so}
function abdruck(so,f){f(0x736f);f(so.seit);f(so.bis);f(so.n);f(so.aus|0);for(var q=0;q<4;q++)f(so.zahl[q])}

var SO={ARTEN:ARTEN,BIT:BIT,MAX_S:MAX_S,GARN:GARN,STREIFE:STREIFE,RELIEF:RELIEF,ESKORTE:ESKORTE,RECRUIT:RECRUIT,TRUPPE:TRUPPE,RUEST:RUEST,wer:wer,dekod:dekod,
 schritt:schritt,begleit:begleit,ankunft:ankunft,ohneRoute:ohneRoute,befehl:befehl,aktiv:aktiv,gangart:gangart,zustand:zustand,einheit:einheit,leute:leute,abwesend:abwesend,
 zahlen:zahlen,schutz:schutz,zaehler:zaehler,stand:stand,ausStand:ausStand,abdruck:abdruck,garnison:function(z,k){return garnison(welt(z),k)},truppeVon:function(z,k){return truppe(welt(z),k)}};   // N13d2b: Truppenart für die Figuren im Verkehr
if(typeof module!=='undefined'&&module.exports)module.exports=SO;else root.AT3SOLDATEN=SO;
})(typeof self!=='undefined'?self:this);
