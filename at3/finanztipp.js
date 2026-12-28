// WAS DIE DATEI TUT: Cut or Feed, die Räte von Silvius im Weltkern (AT3 Schritt FI12, FINANZEN_FAHRPLAN.md „Sparen oder investieren“, Schnittstelle Teil 2): AT3FINANZTIPP. Rechnet und merkt sich, was befolgt wurde.
// Ändert nie Gold und führt nichts aus: Jeder Rat nennt nur, wohin man gehen kann (wohin), getan wird es dort.
// · rat(z, bild, tage) → höchstens fünf {id, art:'cut'|'feed'|'leave', sektor, gold: je Woche|null, preis, ab: Tag der Rückzahlung|null, treppe:[[Tag, Gold]]|null, risiko:'key', warum:['key',{…}], wohin}.
//   Höchstens zwei cut, zwei feed, eine leave. bild und tage dürfen fehlen (dann aus dem Kassenbuch). Unter fünf Tagen Buch: kein Rat. Texte: sprache/finanzen-tipps-en.json (keys).
// · Woher jede Zahl kommt: Summen der letzten sieben Tage aus AT3KASSENBUCH · Einfälle: „gemessen“ in daten/massnahmen.json (FI7) · der Mann: gemessene Tabelle in MANAGER_FAHRPLAN.md Punkt 13 (GEMESSEN unten) ·
//   Waffen: Siegchance aus kampfchance.js mal Preisgeld aus arenastufe.js, bezogen auf das Arenagold im Buch, Material aus schmied.js · Tote: totenbuch.js und die gemerkten Käufe.
// · lage(z) → {tag, tage, reich, voll, gesund, leben, totHeute, gold}: danach wählt die Seite Silvius’ Satz. akte(z) → die letzten zehn befolgten Räte [{id, tag, gesagt, war|null, bis, tot}]; war ist gemessen, bis = Tag der Messung.
// · Befehl fiTipp {q, id, folgen}: 0 = weggewischt, fünf Tage still. 1 = hingegangen; als befolgt zählt der Rat erst, wenn es wirklich getan ist (WARTE Tage Zeit), sonst fällt er weg und steht nie in der Akte.
//   Nach zehn Tagen (beim Mann nach 30 oder an seinem Todestag) wird aus dem Kassenbuch gemessen. Je q genau einmal.
// · welt(z, Marktgold je Tag) → {gewinn: Gold je Woche, preis: Gold je Tag} | null: „Tell the World“ aus der Messung von FI9 (weltZahl), nur wenn das Komitee das Ziel gerade annehmen kann. Unter rund 120 Gold Markt am Tag
//   bringen die Ausrufer gemessen nicht mehr, als sie kosten, darum gilt nicht die Grenze aus dem Fahrplan (500 in der Woche), sondern die Messung.
// Spielstand z.fi.t (im Kassenbuch, nicht im Fingerabdruck): {v, K:[[pid, Kauftag]] höchstens 5, W:{id: still bis Tag}, B:[{id, tag, g: gesagt, w: 1 wartet|0 zählt, ab, war, …}] höchstens 12, q:[letzte 32]}. Kaputt: beginnt still neu.
// Kerne: nur Weltkern und Node. Kosten: rat auf Anfrage unter 2 ms, schritt einmal je Spielstunde und nur, wenn ein Rat läuft. Notausschalter ?fi=0, ?fi12=0: nicht geladen, z.fi.t bleibt unberührt.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,SUCH=root.location&&root.location.search||'',AUS=/[?&]fi(1|12)?=0(?![0-9])/.test(SUCH);
var TAG=12000,V=1,M31=2147483647,MAXQ=32,MAXB=12,AKTE=10,STILL=5,WARTE=5,MESSEN=10,MANN_MESSEN=30;
// Vorschläge (Regel 11) aus den Tabellen im Fahrplan
var AB=5,KASSE=500,GESUND=8,HP=70,RUECK=60,RESERVE=30,TEIL=.25,FRUEH=5,KLEIN=15,VOLL=5000;      // VOLL: erst ab hier sagt er „You are rich“ (30 Tage reichen auch mit 600 Gold, wenn nichts ausgegeben wird)
// Gemessen, nicht geschätzt: ein Mann nach 20 Übungstagen auf Stufe 2 (AW1 und kampfchance.js, MANAGER_FAHRPLAN.md Punkt 13). takt = Tage von Kampf zu Kampf wie im Fahrplan (zweiter Kampf um Tag 24)
var GEMESSEN={gold:97,tod:.01,ueben:20,takt:2};
// Gemessen in FI9 (FINANZEN_FAHRPLAN.md, tell near, drei Spielweisen): Markt je Tag ohne Ausrufer → was er mit ihnen mehr brachte. Dazwischen gerade Linie, darüber hinaus nichts erfunden
var AUSRUFER=[[63.1,14],[106,13.6],[198,51.8]],MARKTQ=['stand','kram','koepfe','maler','musik','tote','diebe'],MINDEST=5;
var IDS={schrank:'cut',tote:'cut',stopp:'cut',intrige:'cut',mann:'feed',rahmen:'feed',eisen:'feed',welt:'feed'};
var MOD={};
function lade(g,f){if(root[g])return root[g];if(MOD[g])return MOD[g];try{if(NODE)return MOD[g]=require('./'+f);if(typeof root.importScripts==='function'){root.importScripts(f+SUCH);return root[g]||null}}catch(e){if(root.console)root.console.warn('Advice:',f,e)}return null}
function KB(){return lade('AT3KASSENBUCH','kassenbuch.js')}
function FR(){return lade('AT3FINANZRAT','finanzrat.js')}
function MN(){return /[?&]fi7=0(?![0-9])/.test(SUCH)?null:lade('AT3MASSNAHMEN','massnahmen.js')}
function CH(){var c=lade('AT3CHANCE','kampfchance.js');return c&&!c.AUS?c:null}
function AS(){return lade('AT3ARENASTUFE','arenastufe.js')}
function SM(){return lade('AT3SCHMIED','schmied.js')}
function ASS(){return lade('AT3ASSESS','assessment.js')}
function heute(z){return Math.floor(z.tick/TAG)}
function ganz(v,a){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=M31}
function rund(n){var a=Math.abs(n),s=a>=100000?1000:a>=2000?100:a>=200?10:1;return Math.round(n/s)*s}      // wie auf der Karte (finanzen/buch.js): gemerkt wird, was dastand

// ── Spielstand ──
function neu(){return{v:V,K:[],W:{},B:[],q:[]}}
function heil(t){if(!t||t.v!==V||!Array.isArray(t.K)||t.K.length>5||!t.W||typeof t.W!=='object'||Array.isArray(t.W)||!Array.isArray(t.B)||t.B.length>MAXB||!Array.isArray(t.q)||t.q.length>MAXQ)return false;
 if(!t.K.every(function(k){return Array.isArray(k)&&k.length===2&&ganz(k[0],1)&&ganz(k[1],0)}))return false;for(var k in t.W)if(!IDS[k]||!ganz(t.W[k],0))return false;
 return t.q.every(function(x){return typeof x==='string'&&x.length<=40})&&t.B.every(function(b){return b&&IDS[b.id]&&ganz(b.tag,0)&&typeof b.g==='number'&&isFinite(b.g)&&(b.w===0||b.w===1)&&(b.ab==null||ganz(b.ab,0))&&(b.war==null||typeof b.war==='number'&&isFinite(b.war))&&(b.pid==null||ganz(b.pid,1))&&(b.n==null||typeof b.n==='number'&&b.n>0&&b.n<=7)&&(b.e==null||typeof b.e==='number'&&b.e>=0)&&(b.f==null||typeof b.f==='string'&&b.f.length<=24)&&(b.s==null||typeof b.s==='string'&&b.s.length<=24)&&(b.zq==null||Array.isArray(b.zq)&&b.zq.length<=40)})}
function tVon(z,anlegen){var F=z&&z.fi;if(!F)return null;var t=F.t;if(t&&t.v===V&&t.B)return t;return anlegen?F.t=neu():null}
function geladen(z){var F=z&&z.fi,ok=false;if(AUS||!F||F.t==null)return;try{ok=heil(F.t)}catch(e){}if(!ok)delete F.t}

// ── Leute ──
function leute(z){var a=z.gla,R={leben:0,gesund:0,L:[]},id,p,A;if(!a||!a.per)return R;A=ASS();
 for(id in a.per){p=a.per[id];if(!p||!p.g||p.g.dead||p.zustand&&p.zustand.tot)continue;R.leben++;if(p.ruht||p.hp!=null&&p.hp<HP)continue;R.gesund++;if(!A||!A.bekannt||A.bekannt(+id,'kampfwert',z))R.L.push({id:+id,g:p.g})}return R}
function graeber(z){return z.tb&&Array.isArray(z.tb.t)?z.tb.t:[]}
function totHeute(z){var d=heute(z);return graeber(z).some(function(e){return e.p>0&&e.t===d})}
function fruehTote(z,K){var G=graeber(z);return K.filter(function(k){return G.some(function(e){return e.p===k[0]&&e.t>=k[1]&&e.t-k[1]<FRUEH})}).length}
function mannPreis(){return 100}      // Preis am Sklavenmarkt (gladiatoren.js PREIS); tests/at3-fi12.cjs vergleicht beide

// ── Was ein Rat braucht, einmal gerechnet ──
function rahmenVon(z,bild,tage){var B=KB(),F=FR();if(!B||!F||!z||!z.fi)return null;tage=tage||B.tage(z,60);if(tage.length<AB)return{jung:1,tage:tage};
 // gerechnet wird immer mit sieben Tagen, auch wenn die Seite einen anderen Zeitraum zeigt
 if(!bild||bild.tage>7)bild=F.bild(tage,B.kasse(z),{tage:7});var Q={},aus14=0,n14=0,i,q,L=tage.slice(-15,-1);bild.quellen.forEach(function(x){Q[x.id]=x});
 for(i=0;i<L.length;i++){n14++;for(q in L[i].q)aus14+=L[i].q[q][1]}var jeTag=n14?aus14/n14:0;
 return{z:z,t:tVon(z),d:heute(z),bild:bild,tage:tage,n:bild.tage,gold:bild.gold,jeTag:jeTag,reich:bild.gold>=KASSE&&bild.gold>=RESERVE*jeTag?1:0,Q:function(id){return Q[id]||{ein:0,aus:0}},F:F,
  mittel:function(id,k){var s=0,c=0,i=Math.max(0,tage.length-1-k);for(;i<tage.length-1;i++){s+=tage[i].q[id]?tage[i].q[id][1]:0;c++}return c?s/c:0}}}      // Ausgaben je vollem Tag
function einfall(C,id){var M=MN();if(!M)return null;if(!C.E){C.E={};M.liste(C.z).forEach(function(e){C.E[e.id]=e})}return C.E[id]||null}
function karte(id,sektor,o){return Object.assign({id:id,art:IDS[id],sektor:sektor,gold:null,preis:0,ab:null,treppe:null,risiko:id,warum:[id,{}],wohin:''},o)}

// ══ Cut ══
var RAT={
 // Material kostet mehr, als der Stand einbringt. Gerechnet wie das Schloss selbst (massnahmen.js deckel): die Hälfte dessen, was Grom an den fünf vollen Tagen davor im Mittel ausgab, und nur an den fünf Tagen, die es hängt.
 // FI7 hat mehr gemessen (rund 70 %), in zwei echten Läufen (tools/fi12-messen.cjs) war das zu viel versprochen: hier gilt das Kleinere von beiden
 schrank:function(C){var a=C.Q('grom').aus,e=C.Q('stand').ein,m=einfall(C,'schrank');if(C.reich||a<=e||!m||m.geht!==1||!m.zahlen||!(m.zahlen.ohne>0))return null;var g=C.mittel('grom',5)*Math.min(.5,m.gewinn/m.zahlen.ohne)*m.tage;
  return g>=10?karte('schrank','eisen',{risiko:C.leute.leben?'schrank':'schrankLeer',gold:g,warum:['schrank',{aus:a,ein:e}],wohin:'quelle:grom'}):null},
 // Von den letzten fünf Gekauften starben zwei in den ersten fünf Tagen. Echte Verschwendung: kommt auch bei voller Kasse, aber nie an einem Todestag
 tote:function(C){var K=C.t?C.t.K:[],n;if(K.length<5||C.d-K[4][1]>10||totHeute(C.z))return null;n=fruehTote(C.z,K);if(n<2)return null;
  return karte('tote','sand',{gold:n*mannPreis()*7/Math.max(7,C.d-K[0][1]+1),warum:['tote',{n:n,preis:n*mannPreis()}],wohin:'keller'})},
 // Ein laufender Einfall kostet mehr, als er bringt: vorher gegen jetzt aus dem Kassenbuch, und die Messung aus FI7 sagt dasselbe (sonst wäre es vielleicht nur ein schlechter Tag)
 stopp:function(C){var M=MN(),b=null;if(!M)return null;M.laufend(C.z).forEach(function(l){if(l.phase!=='laeuft')return;var e=einfall(C,l.id);if(!e||!e.zahlen||!(e.zahlen.rest<0)||C.d-l.ab<2)return;
   var v=C.F.vergleich(C.tage,l.quelle,l.ab,C.d-1);if(v.vor==null||v.nach==null)return;var bringt=v.nach-v.vor,kostet=e.preisJe==='einmal'?0:e.zahlen.preis,rest=Math.min(7,Math.ceil((l.bisT-C.z.tick)/TAG)),g=(kostet-bringt)*rest;
   if(g>=3&&(!b||g>b.gold))b=karte('stopp',({musik:'kunst',maler:'kunst',stand:'eisen',grom:'eisen',diebe:'raubgut',tote:'reste'})[l.quelle]||'sonst',{gold:g,warum:[kostet>0?'stopp':'stoppFrei',{aus:Math.round(kostet*10)/10,ein:Math.round(bringt*10)/10,rest:rest}],wohin:'quelle:'+l.quelle,einfall:l.id,n:rest})});return b},
 intrige:function(C){var a=C.Q('intrige').aus,e=C.bild.ein;return C.reich||a<20||a<=TEIL*e?null:karte('intrige','plaene',{gold:a*7/C.n,warum:[e>0?'intrige':'intrigeLeer',{aus:a,ein:e,t:C.n}],wohin:'karte'})},

// ══ Feed ══
 mann:function(C){var z=C.z,a=z.gla,P=mannPreis();if(C.gold<=KASSE||!a||!a.platz||C.leute.gesund>=GESUND||!frei(z)||!a.lot||!a.lot.some(function(k){return !!k}))return null;
  var T=[[C.d,-P]],g=-P,d=C.d+GEMESSEN.ueben+GEMESSEN.takt,ab=null;for(;d<=C.d+MANN_MESSEN;d+=GEMESSEN.takt){g+=GEMESSEN.gold;T.push([d,g]);if(ab===null&&g>=0)ab=d}
  if(ab===null||ab-C.d>RUECK)return null;var S=C.F.sektoren(C.bild)[0],k=totHeute(z)?'mannStill':C.leute.leben===0?'mannKeiner':S&&S.id==='sand'&&S.rest>0?'mann':'mannWenig';
  var B=C.t?C.t.B.filter(function(b){return b.id==='mann'&&b.war!=null}):[],to=B.filter(function(b){return b.tot}).length;      // seine eigene Bilanz gehört zum Risiko
  return karte('mann','sand',{risiko:to?'mannAkte':'mann',preis:P,ab:ab,treppe:T,warum:[k,{rest:S?S.rest:0,t:C.n,n:C.leute.gesund,preis:P,je:GEMESSEN.gold,ueben:GEMESSEN.ueben,akte:B.length,toteAkte:to}],wohin:'markt'})},
 // Der Rahmen kostet je Bild gleich viel, bringt aber einen Anteil vom Schild: Er lohnt sich erst bei teuren Bildern. Anteil gemessen (FI7), Bilder aus dem Album der Maler
 rahmen:function(C){var m=einfall(C,'rahmen'),M=C.z.ml,e=C.Q('maler').ein;if(!m||m.geht!==1||!m.zahlen||!(m.zahlen.ohne>0)||!M||!Array.isArray(M.alb))return null;
  var L=M.alb.filter(function(b){return b.tag>C.d-C.n&&b.tag<=C.d}),tg={},n=0;L.forEach(function(b){tg[b.tag]=1});for(var k in tg)n++;if(n<C.n-1||!e)return null;
  var f=m.tage/C.n,plus=e*f*m.gewinn/m.zahlen.ohne,kost=L.length*f*m.preis,g=plus-kost;return g>=5?karte('rahmen','kunst',{gold:g,preis:Math.round(kost),warum:['rahmen',{n:L.length,t:C.n,je:Math.round(e/L.length)}],wohin:'quelle:maler'}):null},
 // Die drei Stärksten mit einer Waffe der Güte 2: mehr Siegchance mal Preisgeld, als Anteil am Arenagold dieser Woche
 eisen:function(C){var H=CH(),A=AS(),S=SM(),e=C.Q('arena').ein,L=C.leute.L;if(!H||!A||!S||!e||L.length<3)return null;
  L=L.map(function(m){return{g:m.g,s:H.staerke(m.g)}}).sort(function(a,b){return b.s-a.s}).slice(0,3);var alt=0,neu=0,preis=0,i;
  for(i=0;i<3;i++){var g=L[i].g,E=g.enemyGear||{},k=platz(E),w=E[k],d=w&&w.def||'gladius',n={};if(w&&w.q>=2||!S.kennt(C.z,'weapon',d,2))return null;
   var s={kind:'weapon',def:d,q:2,durability:120,maxDurability:120};preis+=S.material(s).summe;alt+=bestes(H,A,g);n[k]=s;neu+=bestes(H,A,Object.assign({},g,{enemyGear:Object.assign({},E,n)}))}
  if(!(alt>0))return null;var plus=e*(neu/alt-1)*7/C.n,ab=C.d+2+Math.ceil(preis/(plus/7));if(plus<.05*e||C.gold<preis+KASSE||ab-C.d>RUECK)return null;      // 2 Tage: Grom schafft zwei Stücke am Tag
  var T=[[C.d,-preis]],st=Math.max(1,Math.ceil((ab-C.d-2)/4)),t;for(t=ab-3*st;t<=ab+2*st;t+=st)if(t>C.d+2)T.push([t,Math.round(-preis+plus/7*(t-C.d-2))]);      // eine Stufe liegt genau auf dem Tag der Rückzahlung
  return karte('eisen','eisen',{gold:plus,preis:preis,ab:ab,treppe:T,warum:['eisen',{ein:e,t:C.n,pct:Math.round((neu/alt-1)*100),preis:preis}],wohin:'kammer'})},
 welt:function(C){var e=MARKTQ.reduce(function(s,q){return s+C.Q(q).ein},0),w=null;try{w=P.welt?P.welt(C.z,e/C.n):null}catch(x){}
  if(!w||!(w.gewinn-7*w.preis>0)||C.gold<7*w.preis)return null;return karte('welt','kunst',{gold:w.gewinn-7*w.preis,preis:w.preis,warum:['welt',{ein:e,t:C.n,preis:w.preis}],wohin:'komitee'})}
};
// Die Waffe, die im Kampf zählt, wie kampfchance.js staerke: Nahkampfwaffe (sonst Fernwaffe), nie das Netz
function platz(E){var F={bow:1,crossbow:1,javelin:1,throwaxe:1};return E.secondary&&!F[E.secondary.def]||!E.weapon||E.weapon.def==='net'?'secondary':'weapon'}
function weltZahl(j){var i,a,b,g=null;for(i=1;i<AUSRUFER.length;i++){a=AUSRUFER[i-1];b=AUSRUFER[i];if(j>=a[0]&&j<=b[0])g=a[1]+(b[1]-a[1])*(j-a[0])/(b[0]-a[0])}if(j>AUSRUFER[2][0])g=AUSRUFER[2][1];
 var Z=root.AT3FINANZZIEL,p=Z?Z.TELL.preis.near:15;return g===null||g-p<MINDEST?null:{gewinn:7*g,preis:p}}
function welt(z,j){var Z=root.AT3FINANZZIEL,w=weltZahl(j);if(!w||!Z||Z.AUS||!Z.KO||Z.KO.AUS||!z.ko||Z.laeuft(z,'tell')||Z.KO.offen(z).length>=3||!Z.ziele(z))return null;return w}
function bestes(H,A,g){var b=0,s,c;for(s=1;s<=5;s++){c=H.schaetze([g],s);if(!c.unbekannt)b=Math.max(b,c.sieg*A.preis(s,1))}return b}
function frei(z){return !!z.per&&Array.isArray(z.per.p)&&z.per.p.length<512}      // personen.js MAX_P: mehr Schlafplätze gibt es nicht, ein Bett kostet sonst nichts
// ══ Leave alone ══ der Betrieb, der am wenigsten bringt, nichts kostet und auch gut geführt nie etwas ändern würde
function ruhe(C){var g=Math.max(KLEIN,.01*C.bild.ein),b=null;C.F.STAENDIG.forEach(function(id){var q=C.Q(id);if(q.ein>0&&!q.aus&&q.ein<=g&&(!b||q.ein<b.ein))b={id:id,ein:q.ein}});
 return b?{id:'lass:'+b.id,art:'leave',sektor:null,gold:null,preis:0,ab:null,treppe:null,risiko:null,warum:['lass',{ein:b.ein,t:C.n}],wohin:'quelle:'+b.id}:null}

function still(C,id){var t=C.t;if(!t)return false;if(t.W[id]>C.d)return true;return t.B.some(function(b){return b.id===id&&!b.w&&b.ab!=null&&b.war==null&&C.d-b.ab<(id==='mann'?STILL:MESSEN)})}
function rat(z,bild,tage){if(AUS)return[];var C=rahmenVon(z,bild,tage);if(!C||C.jung)return[];C.leute=leute(z);var c=[],f=[],id,k;
 for(id in RAT){if(still(C,id))continue;k=RAT[id](C);if(k)(k.art==='cut'?c:f).push(k)}
 c.sort(function(a,b){return b.gold-a.gold});f.sort(function(a,b){return wichtig(b,C)-wichtig(a,C)});k=ruhe(C);
 return c.slice(0,2).concat(f.slice(0,2),k?[k]:[])}
// Ohne Leute verdient keine Waffe etwas: unter vier Gesunden kommt der Mann zuerst, sonst zählt Gold je Woche (beim Mann nach dem Üben)
function wichtig(k,C){return k.id==='mann'?C.leute.gesund<4?M31:GEMESSEN.gold/GEMESSEN.takt*7/4:k.gold}
function lage(z){if(AUS||!z||!z.fi)return null;var C=rahmenVon(z),L=leute(z);if(!C)return null;return{tag:heute(z),tage:C.tage.length,reich:C.reich|0,voll:C.reich&&C.gold>=VOLL?1:0,gold:C.jung?KB().kasse(z).gold:C.gold,gesund:L.gesund,leben:L.leben,totHeute:totHeute(z)?1:0}}

// ══ Hatte er recht? ══
function akte(z){var t=tVon(z);return t?t.B.filter(function(b){return !b.w}).slice(-AKTE).map(function(b){return{id:b.id,tag:b.ab,gesagt:b.g,war:b.war==null?null:b.war,bis:b.ab+(b.id==='mann'?MANN_MESSEN:MESSEN),tot:b.tot?1:0}}):[]}
function laeuft(z,id){var m=z.fi.m;return !!m&&m.L.some(function(e){return e.id===id&&!e.f&&z.tick<e.bis})}
function begonnen(z,id,seit){var m=z.fi.m,i,e;if(!m)return null;for(i=0;i<m.L.length;i++){e=m.L[i];if(e.id===id&&Math.floor(e.ab/TAG)>=seit)return Math.floor(e.ab/TAG)}return null}
// Ist es getan? Gibt den Tag zurück, ab dem gezählt wird
function getan(z,b){var d=heute(z),t=z.fi.t,i,L;
 if(b.id==='schrank'||b.id==='rahmen')return begonnen(z,b.id,b.tag);
 if(b.id==='stopp')return laeuft(z,b.f)?null:d;
 if(b.id==='mann'){for(i=0;i<t.K.length;i++)if(t.K[i][1]>=b.tag&&!t.B.some(function(x){return x!==b&&x.pid===t.K[i][0]})){b.pid=t.K[i][0];return t.K[i][1]}return null}
 if(b.id==='eisen'){var H=CH();if(!H)return null;L=leute(z).L.map(function(m){return{g:m.g,s:H.staerke(m.g)}}).sort(function(a,c){return c.s-a.s}).slice(0,3);return L.some(function(m){var E=m.g.enemyGear||{},w=E[platz(E)];return !!w&&w.q>=2})?d:null}
 if(b.id==='welt'){var Z=root.AT3FINANZZIEL;return Z&&Z.laeuft(z,'tell')?d:null}
 return b.tag}      // tote, intrige: es geht ums Lassen oder Anders-Machen, gezählt wird ab dem Tag, an dem man hinging
function messe(z,b){var F=FR(),T=KB().tage(z,60),e=b.ab+MESSEN-1,D=function(id,bis,n){var v=F.vergleich(T,id,b.ab,bis);return v.vor==null||v.nach==null?null:(v.nach-v.vor)*n},x,y;
 if(b.id==='schrank')return D('grom',b.ab+4,5);
 if(b.id==='rahmen'){x=D('maler',b.ab+4,5);y=D('massnahme',b.ab+4,5);return x==null?null:x+(y||0)}
 if(b.id==='stopp'){x=D(b.s,e,b.n||1);y=D('massnahme',e,b.n||1);return x==null?null:x+(y||0)}
 if(b.id==='intrige')return D('intrige',e,7);
 if(b.id==='eisen')return D('arena',e,7);
 if(b.id==='welt'){x=MARKTQ.concat('komitee').map(function(q){return D(q,e,7)||0});return x.reduce(function(s,v){return s+v},0)}
 if(b.id==='tote'){var K=z.fi.t.K.filter(function(k){return k[1]>=b.ab});return b.g-fruehTote(z,K)*mannPreis()*7/MESSEN}
 return null}
// Preisgeld seiner Züge, durch die Zahl der Männer geteilt; jeder Zug zählt einmal (fremdarena.js lässt das Ergebnis bis zur Heimkehr am Zug stehen)
function verdient(z,b){var F=z.gla&&z.gla.fa;((F&&F.zug)||[]).forEach(function(t){if(!t.erg||t.erg.sieger!==0||!(t.erg.preis>0)||t.ids.indexOf(b.pid)<0)return;b.zq=b.zq||[];var q=String(t.q).slice(0,40);if(b.zq.indexOf(q)>=0)return;b.zq.push(q);if(b.zq.length>40)b.zq.shift();b.e=(b.e||0)+t.erg.preis/Math.max(1,t.n0|0)})}
function tot(z,pid){var p=z.gla&&z.gla.per&&z.gla.per[pid];return !p||!p.g||!!p.g.dead||graeber(z).some(function(e){return e.p===pid})}
function schritt(z){var t=tVon(z),d,i,b,x;if(AUS||!t||!t.B.length)return;d=heute(z);
 for(i=0;i<t.B.length;i++){b=t.B[i];if(b.war!=null)continue;
  if(b.w){x=getan(z,b);if(x!=null){b.w=0;b.ab=x}else{if(d-b.tag>=WARTE)t.B.splice(i--,1);continue}}
  if(b.id==='mann'){verdient(z,b);x=tot(z,b.pid);if(x)b.tot=1;if(x||d>=b.ab+MANN_MESSEN){b.war=Math.round((b.e||0)-mannPreis());delete b.zq}continue}
  if(d>=b.ab+MESSEN){x=messe(z,b);if(x==null){if(d>=b.ab+MESSEN+5)t.B.splice(i--,1)}else b.war=Math.round(x)}}}
// Nach jedem Kauf am Sklavenmarkt (kern.js): merken, wer wann kam
function gekauft(z){var L=z.gla&&z.gla.meld,m=L&&L[L.length-1];if(AUS||!z.fi||!m||m.tick!==z.tick||m.ok!==1||!m.id||m.rk||m.bm)return;var t=tVon(z,1);if(t.K.some(function(k){return k[0]===m.id}))return;t.K.push([m.id,heute(z)]);if(t.K.length>5)t.K.shift()}
function okQ(q){return typeof q==='string'?q.length>0&&q.length<=40:ganz(q,0)}
function befehl(z,art,w){if(AUS||art!=='fiTipp'||!z||!z.fi||!w)return 0;var t=tVon(z,1),q=String(w.q),d=heute(z),k,g,b;if(t.q.indexOf(q)>=0)return 0;t.q.push(q);if(t.q.length>MAXQ)t.q.shift();
 if(!Object.prototype.hasOwnProperty.call(IDS,w.id))return 0;
 if(!w.folgen){t.W[w.id]=d+STILL;t.B=t.B.filter(function(x){return !(x.id===w.id&&x.w)});return 1}
 k=rat(z).filter(function(r){return r.id===w.id})[0];if(!k)return 0;      // nur, was gerade wirklich dasteht
 g=k.gold!=null?rund(k.gold):k.treppe?k.treppe[k.treppe.length-1][1]:0;t.B=t.B.filter(function(x){return !(x.id===w.id&&x.w)});b={id:w.id,tag:d,g:g,w:1,ab:null,war:null};
 if(k.einfall){b.f=k.einfall;b.s=k.wohin.slice(7);b.n=k.n}
 t.B.push(b);while(t.B.length>MAXB)t.B.shift();schritt(z);return 1}
// Frage aus dem Hauptkern: kern.kassenbuch({was:'tipps'}) → {rat, akte, lage}
function daten(z){if(AUS||!z||!z.fi)return null;return{rat:rat(z),akte:akte(z),lage:lage(z)}}

var ARTEN={fiTipp:function(w){return !!w&&typeof w==='object'&&okQ(w.q)&&typeof w.id==='string'&&w.id.length>0&&w.id.length<=24&&(w.folgen===0||w.folgen===1)}};
var P={AUS:AUS,ARTEN:ARTEN,IDS:IDS,GEMESSEN:GEMESSEN,rat:rat,lage:lage,akte:akte,daten:daten,befehl:befehl,schritt:schritt,gekauft:gekauft,geladen:geladen,mannPreis:mannPreis,weltZahl:weltZahl,welt:welt};
if(NODE)module.exports=P;if(!AUS)root.AT3FINANZTIPP=P;
})(typeof self!=='undefined'?self:typeof globalThis!=='undefined'?globalThis:this);
