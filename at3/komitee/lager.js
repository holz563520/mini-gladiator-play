// WAS DIE DATEI TUT: Aurelias Vorträge über das Lager (AT3 Schritt LH11, LAGERHALLE_FAHRPLAN.md „Die Entscheidung: Sit on It“). Phase LH, Figur overdraft, meldet sich bei AT3KOMITEE an (komitee.js, Schnittstelle Teil 1). Weltkern und Node, zeichnet nichts.
// · Sit on It (Wahl): eine Ware aus dem Lager, eine Stadt in Karrenweite, die mehr davon isst, als sie selbst macht. Wege: whisper = Cassians Kriegsgerücht (E17) · miss = dazu halber Vorrat versteckt (E10) · sell = heute verkaufen.
// · What the barrels did (Bericht ohne Ziel): höchstens alle sieben Tage, nur wenn sich der Lagerwert um mindestens 15 % bewegt hat.
// Ein Weg mit Hebel erscheint nur, wenn geschätzter Mehrerlös und Rückfluss die Kosten um 20 % übersteigen (RECHNET). Bleibt keiner, schweigt sie. Alle Schätzungen: Angebot und Vorschau des echten Marktkerns, Mehrerlös nur zu SICHER gezählt. Hier steht kein eigener Preis.
// Die Hebel gehören Cassian: AT3PMKETTE.fuer mit demselben Auftragsbuch, Deckel und Schattenmarkt. Führt das Buch keine Ziele der Phase LH (AT3PMBUCH.nimmt('LH') fehlt oder nein), gibt es keine Wahl, nur den Bericht.
// Ablauf mit Hebel (Arbeitstage n): 1 Gerücht · 3 verstecken · ab 7 Seil weg, „Load the carts“ (wartet ohne Kosten) · am sechsten Tag nach dem Verstecken gibt sie den Vorrat frei, auch wenn der Spieler wartet · 10 Schluss. Verladen wird vor der Freigabe, danach fällt der Preis.
// Gesperrt wird mit AT3LAGERHALLE.sperre: Stand, Karren, Grom und Ochsen fragen AT3LAGER.frei. Von selbst fährt niemand los.
// Stempel: Gold über buche BOOKED · Preis, Erlös der Karren und Sperre MEASURED · „without us“ und jede Vorhersage OUR GUESS. Erlös = was Karren aus dieser Stadt heimbrachten (fuhren.js, Protokoll), seit die Ware aufgeladen wurde.
// Mappe und Lauf liegen in z.pm.lh, weil nur z.pm fremde Felder beim Speichern behält (z.lh und z.lag verwerfen sie): {v, s nächste Suche, q offene Städte, c Kandidaten, m Mappe, nm {Stadt: bis Tag}, l {Ziel: Lauf}, b {Ziel: für den Schlussbericht}}, höchstens rund 4 KB.
//  Mappe m: {k, w, g, a Menge, n Name, t Fahrt, st 0 gefragt | 1 geprüft, tz Tag der Zettel, A Antworten, x Zahlen, p [[Tag, Gold für alles]], mk Zettel für Cassian}
// Kosten: themen nur Vergleiche und höchstens sechs Fragen an den Markt je Runde, nichts je Bild. Notausschalter ?lh=0, einzeln ?lh11=0; ohne Cassian (?pm=0) nur der Bericht.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',KO=root.AT3KOMITEE;if(!KO||/[?&]lh11=0(?![0-9])/.test(Q))return;
var ID='LH',TAG=12000,P='lh.sit.',B='lh.bar.';
// Vorschläge (Regel 11): Dauer, Tag des Verladens, kleinste und größte Menge, Stück je Karren, Aufschlag auf die Kosten, Anteil des Mehrerlöses, der zählt, Pause je Stadt, Tage Beobachtung, Zettel neu, Suche neu, weiteste Fahrt in Ticks, Städte je Runde, Kandidaten, Selbstversorgung
var TAGE=10,LADEN=7,MIN=60,MAX=300,KARRE=60,RECHNET=1.2,SICHER=.6,PAUSE=10,SEHEN=3,FRISCH=4,SUCHE=3,WEIT=10800,RUNDE=6,KAND=12,SELBST=.8,HEUTE=5;
var ALLE=7,MERK=.15,NIE={coffins:1,gravestones:1};
var GEH={};
function hol(g,f){if(root[g])return root[g];if(NODE)return root[g]=require('../'+f);if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function LH(){return hol('AT3LAGERHALLE','lagerhalle.js')}
function LAG(){return hol('AT3LAGER','lagerhaus.js')}
function LP(){return hol('AT3LAGERPREIS','lagerpreis.js')}
function FU(){return root.AT3FUHREN||(NODE?hol('AT3FUHREN','fuhren.js'):null)}
function KE(){var k=root.AT3PMKETTE;return k&&!k.AUS?k:null}
function GM(){var m=root.AT3PMMARKT;return m&&!m.AUS?m:null}
function BU(){var b=root.AT3PMBUCH;return b&&!b.AUS&&typeof b.nimmt==='function'&&b.nimmt(ID)?b:null}
function obj(o){return !!o&&typeof o==='object'&&!Array.isArray(o)}
function heute(z){return Math.floor(z.tick/TAG)}
function gold(z){return z.bau?z.bau.gold:0}
function finde(L,f){L=L||[];for(var i=0;i<L.length;i++)if(f(L[i]))return L[i];return null}
function letzte(L){return L[L.length-1]}
function po(k,n,e,ehr){return{k:P+k,n:n,e:e,ehr:ehr}}
function wi(k,vor,nach,e,ehr){return{k:P+k,vor:vor,nach:nach,e:e,ehr:ehr,quelle:P+'q.'+k}}
function frei(z,w){var L=LAG();return z.lag&&L?L.frei(z,w):0}
function wort(w){return String(w).replace(/-/g,' ')}
function S(z){var p=z.pm;if(!obj(p))return null;if(!obj(p.lh)||p.lh.v!==1)p.lh={v:1,s:0,q:[],c:[],m:null,nm:{},l:{},b:{}};return p.lh}
function lauf(z,id){var s=z.pm&&z.pm.lh;return s&&obj(s.l)&&obj(s.l[id])?s.l[id]:null}

// ── Was sich horten lässt: keine Tiere, keine Rauschmittel, keine Särge ──
function vorrat(z){var F=FU(),g=F&&F.grenzen(),d=LH().daten(),vice=d.gruppen.indexOf('vice'),W=z.lag?z.lag.w:{},L=[],w;if(!g)return[];
 for(w in W)if(!NIE[w]&&g.nie.indexOf(w)<0&&d.gruppeVon[w]!=null&&d.gruppeVon[w]!==vice&&frei(z,w)>=MIN)L.push(w);
 return L.sort(function(a,b){return W[b][1]-W[a][1]||(a<b?-1:1)}).slice(0,6)}
// Tabu: wo Cassian etwas vorhat, wo ein eigener Betrieb steht, wo sie gerade erst war
function tabu(z,s,k){var p=z.pm,id,e;if(s.nm[k]>heute(z))return true;if((z.heb&&z.heb.betr||[]).some(function(b){return b.k===k}))return true;
 for(id in p.k||{}){e=p.k[id]&&p.k[id].c;if(e&&(e.k===k||e.zk===k))return true}for(id in p.m||{})if(p.m[id]&&p.m[id].k===k)return true;for(id in s.l)if(s.l[id].k===k)return true;return false}
function staedte(z,s){return FU().ziele(z).filter(function(e){return e.offen&&e.t<=WEIT&&!tabu(z,s,e.ort)})}

// ── Fragen an den Markt (buch.js frage: ohne Ziel, ohne Wirkung) ──
function offen(z,was){return(z.pm.fr||[]).some(function(e){return e.zu[0]==='lh'&&(!was||e.zu[1]===was)})}
var ALT=null;function meine(z,zu,a){if(zu&&zu[0]==='lh')return antwort(z,zu,a);if(ALT)return ALT(z,zu,a)}
function anmelden(b){if(b.antwort!==meine){ALT=b.antwort;b.antwort=meine}}
function wert(a,w,m){return LP().erloes(a,w,m)}
// Suche: je Runde sechs Städte, eine Frage mit allen Waren
function suche(z,s){var b=BU(),L=vorrat(z),n=0;while(s.q.length&&n<RUNDE){if(!b.frage(z,['lh','a',s.q[0]],'angebot',{k:s.q[0],l:L}))break;s.q.shift();n++}if(!n&&!offen(z,'a')&&!s.q.length)waehle(z,s)}
function kandidat(z,s,k,a){if(!a||!a.w)return;vorrat(z).forEach(function(w){var x=a.w[w],m=Math.min(MAX,frei(z,w)),e;if(!x||m<MIN||!(x.be>0)||x.an>x.be*SELBST||!(x.v>=MIN/3))return;e=wert(a,w,m);if(e<KARRE)return;
  s.c.push([Math.round(e*Math.min(1,10*x.be/x.v)),k,w])});      // knapp zuerst: Wo der Vorrat kaum zehn Tage reicht, bewegt eine Lüge am meisten
 s.c.sort(function(a,b){return b[0]-a[0]||a[1]-b[1]||(a[2]<b[2]?-1:1)});s.c=s.c.slice(0,KAND)}
function waehle(z,s){var c,e;s.m=null;while((c=s.c.shift())){e=finde(staedte(z,s),function(x){return x.ort===c[1]});if(!e||frei(z,c[2])<MIN)continue;
  s.m={k:c[1],w:c[2],g:LH().daten().gruppen[LH().daten().gruppeVon[c[2]]],a:Math.min(MAX,frei(z,c[2])),n:String(e.name).slice(0,24),t:e.t,st:0,tz:-99,A:{},x:null,p:[],mk:null};pruefe(z,s);return}s.s=heute(z)+SUCHE}
// Zettel: Angebot, Auskunft, Vorschau „die Händler bleiben weg“ (sieben Tage, wie E17) und die beiden Vorschauen für E10 und beides zusammen
function cc(m){return{k:m.k,w:m.w,g:m.g}}
function pruefe(z,s){var b=BU(),m=s.m,A=m.A,F=[],x,h;
 if(!A.ang)F=[['ang','angebot',{k:m.k,l:[m.w]}],['ri','rinfo',{k:m.k,cut:1e-9}],['v17','vorschau',{k:m.k,tage:7,e:{art:'meiden',g:-1}}]];
 else if(!A.v10){x=A.ang.w&&A.ang.w[m.w];if(!x){weiter(z,s);return}h=Math.floor(x.v*.5);F=[['v10','vorschau',{k:m.k,tage:3,e:{art:'liefer',g:m.g,m:-h}}],['vb','vorschau',{k:m.k,tage:4,e:{art:'liefer',g:m.g,m:-Math.min(x.v,h+Math.round(ein(m)*6))}}]]}
 if(F.length){F.forEach(function(f){if(!A[f[0]]&&!(z.pm.fr||[]).some(function(e){return e.zu[1]==='z'&&e.zu[2]===f[0]}))b.frage(z,['lh','z',f[0],m.k],f[1],f[2])});return}
 rechne(z,s)}
function gr(V,g){return finde(V&&V.gruppen,function(e){return e.id===g})}
function ein(m){var g=gr(m.A.ri,m.g);return g?Math.max(0,g.ein):0}
function mal(V,g){var e=gr(V,g);return e&&e.ohne>0?e.mit/e.ohne:1}
function weiter(z,s){s.nm[s.m.k]=heute(z)+SUCHE;waehle(z,s)}
// Geschätzter Erlös nach dem Hebel: heutiger Preis mal das Verhältnis mit zu ohne uns, dazu der Vorrat, der dann noch da ist. Der Mehrpreis zählt nur zu SICHER und nie über Cassians Deckel
function rechne(z,s){var m=s.m,A=m.A,x=A.ang.w[m.w],M=GM(),t=heute(z),c=cc(m),X,q1,q2,D=60,topf,E,k17,k10;
 function dann(q,weg){return wert({mj:A.ang.mj,w:one(m.w,{p:Math.min(A.ang.mj.pMax,x.p*q),b:x.b,v:Math.max(0,x.v-weg),an:x.an,be:x.be})},m.w,m.a)}
 k17=M.akte('E17',Object.assign({a:'krieg'},c),{ri:A.ri,vor:A.v17},z);k10=M.akte('E10',c,{ang:A.ang,vor:A.v10},z);
 q1=mal(A.v17,m.g);q2=Math.max(q1,mal(A.vb,m.g));X={e0:wert(A.ang,m.w,m.a),be:Math.round(x.be),an:Math.round(x.an),v:Math.round(x.v),e1:0,e2:0,c1:0,c2:0,rk:0};
 function mehr(e,preis){topf=D*LADEN-Math.floor(preis*.25);return Math.floor(Math.max(0,Math.min(topf,(e-X.e0)*SICHER)))}
 m.mk={'E17.krieg':k17,E10:k10};
 if(!k17.x&&k17.au>0){E=mehr(dann(q1,ein(m)*6),k17.au);if(E>=RECHNET*k17.au){X.e1=X.e0+E;X.c1=k17.au}
  if(!k10.x&&k10.au>0){var preis=k17.au+k10.au,roh=Math.floor(k10.m*x.b*x.p*Math.max(0,q2-1-(q1-1)*.4)*.6*SICHER);E=mehr(dann(q2,Math.floor(x.v*.5)+ein(m)*6),preis);roh=Math.min(roh,preis+Math.min(Math.floor(preis*.25),D*TAGE));
   if(E+roh>=RECHNET*preis&&E>(X.e1-X.e0)){X.e2=X.e0+E;X.c2=preis;X.rk=roh}}}
 if(API.sag)API.sag(m,X,{q1:q1,q2:q2,ein:ein(m),x17:k17.x,x10:k10.x});m.x=X;m.tz=t;m.A={};m.st=1;if(!X.e1&&!X.e2){weiter(z,s);return}merke(m,t,X.e0)}
function one(k,v){var o={};o[k]=v;return o}
function merke(m,t,e){if(!m.p.length||letzte(m.p)[0]<t)m.p.push([t,e]);if(m.p.length>12)m.p.shift()}
// Antworten des Markts, außerhalb von themen
function antwort(z,zu,a){var s=S(z),m,L;if(!s||!BU())return;
 if(zu[1]==='a'){kandidat(z,s,zu[2],a);if(!offen(z,'a'))suche(z,s);return}
 if(zu[1]==='z'){m=s.m;if(!m||m.k!==zu[3]||m.st!==0)return;if(!a||a.nein){weiter(z,s);return}m.A[zu[2]]=a;if(!offen(z,'z'))pruefe(z,s);return}
 if(zu[1]==='p'){m=s.m;if(m&&m.k===zu[2]&&m.st===1&&a&&a.w&&a.w[m.w])merke(m,zu[3],wert(a,m.w,m.a));return}
 L=s.l[zu[2]];if(!L)return;if(zu[1]==='o'){if(a&&a.w&&a.w[L.w]){L.ph=L.ph&&L.ph[0]===zu[3]?L.ph:[zu[3],0,0];L.ph[2]=wert(a,L.w,L.a);L.pa=a.w[L.w].p}}
 if(zu[1]==='j'){var g=gr(a,L.g);if(g){L.ph=L.ph&&L.ph[0]===zu[3]?L.ph:[zu[3],0,0];L.pj=g.jetzt}}
 if(L.ph&&L.ph[2]&&L.pj&&L.pa){L.ph[1]=Math.round(L.ph[2]*Math.max(1,L.pj/L.pa));L.p.push(L.ph);if(L.p.length>24)L.p.splice(1,1);delete L.ph;delete L.pj;delete L.pa}}

// ── Ein Tag vor der Wahl ──
function vorbereiten(z){var s=S(z),t=heute(z),m,k;if(!s||!FU()||!LP()||!GM()||!KE())return null;for(k in s.nm)if(!(s.nm[k]>t))delete s.nm[k];m=s.m;
 if(m&&(frei(z,m.w)<m.a*.8||!finde(staedte(z,s),function(e){return e.ort===m.k}))){s.m=m=null;s.c=[];s.s=t}      // Ware weg, Straße zu oder Cassian war schneller
 if(!m){if(s.q.length||offen(z,'a')){if(!offen(z,'a'))suche(z,s);return null}if(t<s.s)return null;if(!vorrat(z).length)return null;s.c=[];s.q=staedte(z,s).map(function(e){return e.ort});s.s=t+SUCHE;if(s.q.length)suche(z,s);return null}
 if(m.st===0){if(!offen(z,'z'))pruefe(z,s);return null}
 if(t-m.tz>=FRISCH){m.a=Math.min(MAX,frei(z,m.w));m.st=0;m.A={};pruefe(z,s);return reicht(z,m)?m:null}      // neue Zettel; bis sie da sind, gelten die alten Zahlen
 if(letzte(m.p)[0]<t)BU().frage(z,['lh','p',m.k,t],'angebot',{k:m.k,l:[m.w]});return reicht(z,m)?m:null}
function wege(z,m){var L=[];if(m&&m.x){if(m.x.e1&&m.x.c1<=gold(z))L.push('whisper');if(m.x.e2&&m.x.c2<=gold(z))L.push('miss')}return L}
function reicht(z,m){return !!m&&!!m.x&&m.p.length>=SEHEN&&wege(z,m).length>0}

// ── Themen ──
function themen(z){var L=[],b=BU(),bericht=fass(z);if(bericht)L.push({id:'barrels',art:'stand',rang:1,titel:B+'titel'});if(!b||!LH()||!LAG()||!z.ko)return L;if(!obj(z.pm))z.pm={};anmelden(b);var ziele=KO.offen(z),mein=ziele.filter(function(Z){return Z.phase===ID}),s=S(z),id;
 if(s){for(id in s.l)if(!mein.some(function(Z){return Z.id===id}))delete s.l[id];mein.forEach(function(Z){var x=s.l[Z.id];if(x)taeglich(z,Z,x)})}
 if(mein.length||ziele.length>=3)return L;if(vorbereiten(z))L.push({id:'sit',art:'wahl',rang:3,titel:P+'titel'});return L}

// ── Vortrag ──
function karren(m){return Math.ceil(m/KARRE)}
function art(m){return 1+m.k%3}
function vortrag(z,t){if(t.id==='barrels')return fassVortrag(z);var s=S(z),m,W,x,T=[],Z,p,l;
 if(t.art!=='wahl'){Z=KO.ziel(z,t.ziel);if(!Z)throw new Error('Ziel fehlt: '+t.ziel);return bericht(z,Z,s&&s.b[Z.id]||{})}
 m=s&&s.m;W=wege(z,m);if(!W.length)throw new Error('nichts rechnet sich');x=m.x;p=m.p;l=letzte(p);var hoch=W.indexOf('miss')>=0?x.e2:x.e1;
 T.push({d:{art:'balken',titel:P+'t1',einheit:'units',werte:[{k:P+'isst',n:x.be,ehr:'w'},{k:P+'macht',n:x.an,ehr:'w'},{k:P+'wir',n:m.a,ehr:'w'}]},satz:[P+'s1.'+(x.an?'b':'a'),{n:x.be,m:x.an,ort:m.n}],zeig:0,rufe:[['greasepalm',P+'r1']]});
 var we=[{k:P+'b.heute',n:x.e0,ehr:'s'}];if(W.indexOf('whisper')>=0)we.push({k:P+'b.whisper',n:x.e1,ehr:'s'});if(W.indexOf('miss')>=0)we.push({k:P+'b.miss',n:x.e2,ehr:'s'});
 T.push({d:{art:'balken',titel:P+(we.length>2?'t2':'t2.zwei'),einheit:'gold',werte:we},satz:[P+'s2.'+(W.indexOf('miss')>=0?'miss':'whisper'),{n:W.indexOf('miss')>=0?x.c2:x.c1}],zeig:we.length-1,rufe:[['voss',P+'r2']]});
 T.push({d:{art:'verlauf',titel:P+'t3',einheit:'gold',reihen:[{k:P+'bisher',p:p.map(function(e){return e.slice()}),ehr:'w'},{k:P+'dann',p:[[l[0],l[1]],[l[0]+LADEN,Math.max(hoch,l[1])]],ehr:'s'}]},satz:[P+'s3',{n:LADEN}],zeig:1,rufe:[['bliss',P+'r3']]});
 return{titel:P+'titel',kurz:[P+'kurz.'+art(m),{n:m.a,w:wort(m.w),ort:m.n}],tafeln:T,wege:W.map(function(id){return karte(m,id)}).concat([karte(m,'sell')])}}
function karte(m,id){var x=m.x,n=karren(m.a);if(id==='sell')return{id:id,name:P+'w.sell',tage:HEUTE,gewinn:[po('g.sell',x.e0,'gold','s')],preis:[po(n>1?'p.heute':'p.heute1',n,'wert','w')],verzicht:[po('v.sell',PAUSE,'days','w')]};
 var ms=id==='miss',g=[po('g.dann',ms?x.e2:x.e1,'gold','s'),po('g.statt',x.e0,'gold','s')];if(ms&&x.rk)g.push(po('g.zurueck',x.rk,'gold','s'));
 return{id:id,name:P+'w.'+id,tage:TAGE,gewinn:g,preis:[po('p.gold',ms?x.c2:x.c1,'gold','w'),po(n>1?'p.karren':'p.karren1',n,'wert','w')],verzicht:[po('v.sperre',m.a,'wert','w'),po(ms?'v.stadt':'v.warten',TAGE,'days','w')]}}

// ── Annehmen ──
function start(z,weg,Z){var s=S(z),m=s&&s.m,b=BU(),x,r,preis;if(!m||!m.x||!b)return{ok:0,grund:'target'};if(frei(z,m.w)<m.a)m.a=Math.floor(frei(z,m.w));if(m.a<MIN)return{ok:0,grund:'stock'};x=m.x;
 if(weg!=='sell'){if(wege(z,m).indexOf(weg)<0)return{ok:0,grund:'way'};preis=weg==='miss'?x.c2:x.c1;if(!KO.buche(z,Z.id,'preis',-preis,'lh'))return{ok:0,grund:'gold'};
  r=KE().fuer(z,Z.id,weg==='miss'?[['E17',{a:'krieg',warte:2}],['E10',{}]]:[['E17',{a:'krieg'}]],{k:m.k,w:m.w,g:m.g,name:m.n,markt:m.mk});if(!r.ok)return r;
  if(!LH().sperre(z,Z.id,{id:m.w,m:m.a}))return{ok:0,grund:'lock'}}
 s.l[Z.id]={k:m.k,w:m.w,g:m.g,a:m.a,n:m.n,e0:x.e0,e1:weg==='miss'?x.e2:weg==='whisper'?x.e1:x.e0,weg:weg,t0:heute(z),p:[],los:0,gold:0,lt:heute(z)-1,auf:weg==='sell'?1:0};s.m=null;s.c=[];s.q=[];return{ok:1}}

// ── Unterwegs. taeglich läuft jeden Tag aus themen, auch wenn das Ziel auf den Spieler wartet ──
function E10(z,id){var k=z.pm&&z.pm.k&&z.pm.k[id];return k?finde(k.g,function(e){return e.g==='E10'}):null}
function karrenDort(z,k){return((z.fu&&z.fu.f)||[]).some(function(f){return f.art==='bringen'&&f.k===k})}
// Der freigegebene Vorrat: 60 % des Aufschlags wie in hebel.json, gedeckelt vom Auftragsbuch. Auch aus tag, sonst endete das Ziel am letzten Tag vor der Buchung
function einziehen(z,Z,L){var b=BU(),k=z.pm.k&&z.pm.k[Z.id];if(!b||!k||k.r!=='fertig')return;b.hole(z,Z.id).forEach(function(a){if(a.art!=='beute')return;var r=b.zurueck(z,Z.id,Math.floor((a.antwort&&a.antwort.gold||0)*.6));L.zw=r.behalten;L.fz=1})}
function taeglich(z,Z,L){var t=heute(z),b=BU(),k=z.pm.k&&z.pm.k[Z.id],e=E10(z,Z.id),q;
 if(!L.auf&&Z.n>=LADEN){LH().sperre(z,Z.id,null);L.auf=1;L.ta=t}
 // Verladen und Erlös: das Protokoll des Lagers nennt, was auf Karren ging, das der Karren, was sie aus dieser Stadt heimbrachten. Nur volle Tage, jeder genau einmal
 if(L.auf){var ab=L.ta!=null?L.ta:L.t0;(z.lag&&z.lag.log||[]).forEach(function(x){if(x[1]==='los'&&x[2]===L.w&&x[0]>L.lt&&x[0]<t&&x[0]>=ab)L.los+=x[3]});if(L.los)(z.fu&&z.fu.log||[]).forEach(function(x){if(x.art==='bringen'&&x.ort===L.k&&x.tag>L.lt&&x.tag<t&&x.tag>=ab)L.gold+=Math.max(0,x.gold)})}L.lt=t-1;
 if(k&&k.r==='fertig'){einziehen(z,Z,L);
  if(e&&e.st===1&&e.s.q&&!L.fr&&t-e.s.t>=6){q=b.auf(z,Z.id,'E10',{kern:'markt',art:'beute',d:{k:L.k,von:e.s.q},nr:(e.i+1)*100+30});if(q)L.fr=1}}
 if(!L.p.length||letzte(L.p)[0]<t){b.frage(z,['lh','o',Z.id,t],'angebot',{k:L.k,l:[L.w]});b.frage(z,['lh','j',Z.id,t],'vorschau',{k:L.k,tage:1,e:{art:'liefer',g:L.g,m:0}})}}
// Fertig, wenn die Karren wieder da sind (oder die Ware anders weg ist) und Cassians Vorrat abgerechnet ist
function verladen(z,L){return L.auf&&(L.los>0||frei(z,L.w)<1)}
function daheim(z,L){return verladen(z,L)&&!karrenDort(z,L.k)}
function abgerechnet(z,Z,L){var e=E10(z,Z.id);return L.weg!=='miss'||!!L.fz||!e||e.st!==1}
function tag(z,Z){var L=lauf(z,Z.id),r;if(!L)return'hinfaellig';if(L.weg!=='sell'){if(!KE())return;var k=z.pm.k&&z.pm.k[Z.id];if(!k||k.r!=='fertig')r=KE().tag(z,Z);if(r==='hinfaellig')return r;einziehen(z,Z,L)}
 if(daheim(z,L)&&abgerechnet(z,Z,L)&&L.lt>=heute(z)-1&&L.gz===heute(z)-1)return'fertig';if(daheim(z,L))L.gz=heute(z)}      // einen Tag Luft, damit das Protokoll des letzten Karrens noch zählt
function stand(z,Z){var s=z.pm&&z.pm.lh,L=lauf(z,Z.id),m=L?null:s&&s.m,q=L||m,F=[],W,g=KO.gebucht(z,Z.id),p,sp=null,sa,rest,lock;if(!q)return{teil:0,schritt:[P+'n.weg',{}],spieler:null,faeden:[],wirkung:[]};
 lock=z.lh&&z.lh.s&&z.lh.s[Z.id]?z.lh.s[Z.id][1]:0;p=L?(L.p.length?letzte(L.p)[1]:L.e0):letzte(m.p)[1];rest=Math.max(0,LADEN-Z.n);
 if(!L)sa=['n.start',{}];else if(L.weg!=='sell'&&!BU()){sa=['n.ruht',{}];sp={k:P+'n.ruhtkurz',wohin:'place:warehouse'}}
 else if(L.auf||L.weg==='sell'||Z.n>=LADEN){if(!verladen(z,L)){sa=[L.weg==='sell'?'n.verkauf':'n.laden',{n:q.a,w:wort(q.w),ort:q.n}];sp={k:P+'laden',wohin:'ware:'+q.w}}else sa=karrenDort(z,L.k)?['n.fort',{ort:q.n}]:['n.zaehlen',{}]}
 else sa=[Z.n<1?'n.erst':Z.n<3?'n.fluestern':(L.weg==='miss'?'n.vermisst':'n.sitzen')+(rest===1?'.1':''),{n:rest,ort:q.n,w:wort(q.w),m:q.a}];
 F=[{art:'stadt',id:String(q.k),k:String(q.n).slice(0,18)},{art:'ware',id:q.w,k:String(LAG().huebsch(q.w)).slice(0,18)},{art:'wert',id:'gold',k:P+'gold'}];
 W=[wi('preis',p,p,'gold','w'),wi('erloes',0,L?L.gold:0,'gold','w'),wi('gold',0,g.ein-g.aus,'gold','b'),wi('sperre',0,lock,'wert','w')];
 return{teil:Z.tage?Math.min(1,Z.n/Z.tage):0,schritt:[P+sa[0],sa[1]],spieler:sp,faeden:F,wirkung:W}}
function ende(z,Z,wie){var s=z.pm&&z.pm.lh,L=lauf(z,Z.id),g,k;if(LH())LH().sperre(z,Z.id,null);if(L){g=KO.gebucht(z,Z.id);s.b[Z.id]={n:L.n,w:L.w,a:L.a,e0:L.e0,e1:L.e1,p:L.p.map(function(e){return e.slice()}),g:L.gold,los:Math.min(L.los,L.a),ein:g.ein,aus:g.aus,zw:L.zw|0,wie:wie};k=Object.keys(s.b);if(k.length>3)delete s.b[k[0]];s.nm[L.k]=heute(z)+PAUSE;delete s.l[Z.id]}
 if(Z.weg!=='sell'&&root.AT3PMKETTE)root.AT3PMKETTE.ende(z,Z,wie)}

// ── Abrechnung: was die Karren brachten gegen das, was heute gewesen wäre. Daneben, was sie versprochen hatte ──
function bericht(z,Z,b){var T=[],w=Z.weg,netto=(b.g|0)+(b.ein|0)-(b.aus|0),diff=netto-(b.e0|0),W,sa,p=b.p||[];
 if(w!=='sell'&&p.length>=3)T.push({d:{art:'verlauf',titel:P+'a1',einheit:'gold',reihen:[{k:P+'mituns',p:p.map(function(e){return[e[0],e[1]]}),ehr:'w'},{k:P+'ohneuns',p:p.map(function(e){return[e[0],e[2]]}),ehr:'s'}]},satz:[P+'as1',{n:Math.max.apply(null,p.map(function(e){return e[1]})),ort:b.n||'?'}],zeig:0,rufe:[['synergus',P+'r4']]});
 W=[{k:P+'b.heute1',n:b.e0|0,ehr:'s'},{k:P+'b.versprochen',n:b.e1|0,ehr:'s'},{k:P+'b.karren',n:b.g|0,ehr:'w'}];if(w==='sell')W.splice(1,1);
 T.push({d:{art:'balken',titel:P+'a2',einheit:'gold',werte:W},satz:[P+((b.g|0)<=0?'as2.nichts':(b.g|0)>=(b.e1|0)?'as2.gut':'as2.weniger'),{n:b.g|0,m:b.e1|0}],zeig:W.length-1,rufe:[['greasepalm',P+'r5']]});
 if(w!=='sell')T.push({d:{art:'balken',titel:P+'a3',einheit:'gold',werte:[{k:P+'bezahlt',n:b.aus|0,ehr:'b'},{k:P+'kam',n:b.ein|0,ehr:'b'}].concat(b.zw>0?[{k:P+'mittler',n:b.zw,ehr:'w'}]:[])},satz:[P+(b.zw>0?'as3.zw':b.ein>0?'as3.ein':w==='miss'?'as3.leer':'as3'),{n:b.aus|0,m:b.ein|0,k:b.zw|0}],zeig:b.ein>0?1:0,rufe:[['voss',P+'r6']]});
 sa=Z.wie==='hinfaellig'||b.wie==='hinfaellig'?'e.hin':(b.g|0)<=0?'e.nichts':w==='sell'?'e.sell':diff>0?'e.gut':diff===0?'e.gleich':'e.schlecht';
 return{titel:P+'titel',kurz:[P+sa,{n:b.g|0,m:Math.abs(diff),a:b.los|0,w:wort(b.w||'goods'),ort:b.n||'?',h:b.e0|0}],tafeln:T,wege:[]}}

// ── What the barrels did ──
function woche(z){var t=heute(z),A=LH().tage(z,60).filter(function(e){return e.tag<t}),alt=null,neu,i,R;if(!A.length)return null;neu=letzte(A);for(i=A.length-1;i>=0&&!alt;i--)if(A[i].tag<=t-1-ALLE)alt=A[i];if(!alt||!(alt.wert>0))return null;
 R={vor:alt.wert,nach:neu.wert,ein:0,aus:0,p:[]};A.forEach(function(e){if(e.tag>t-1-ALLE){R.ein+=e.einWert;R.aus+=e.ausWert}});
 for(i=Math.max(A[0].tag,t-30);i<t;i++){for(var j=A.length-1;j>=0&&A[j].tag>i;j--);R.p.push([i,A[j].wert])}return R}
function fass(z){if(!z.lag||!LH()||LH().AUS||heute(z)%ALLE!==4)return false;var w=woche(z);return !!w&&Math.abs(w.nach-w.vor)>=w.vor*MERK}
function fassVortrag(z){var w=woche(z),T=[],d,L;if(!w)throw new Error('keine Tageswerte');d=w.nach-w.vor;L=LH().liste(z,{sort:'wert',n:1}).zeilen[0];
 if(w.p.length>=3)T.push({d:{art:'verlauf',titel:B+'t1',einheit:'gold',reihen:[{k:B+'wert',p:w.p,ehr:'w'}]},satz:[B+(L?'s1':'s1.leer'),L?{w:wort(String(L.name).toLowerCase()),n:L.m}:{}],zeig:0,rufe:[['synergus',B+'r1']]});
 T.push({d:{art:'balken',titel:B+'t2',einheit:'gold',werte:[{k:B+'ein',n:w.ein,ehr:'w'},{k:B+'aus',n:w.aus,ehr:'w'}]},satz:[B+(w.ein>=w.aus?'s2.ein':'s2.aus'),{n:w.ein,m:w.aus}],zeig:w.ein>=w.aus?0:1,rufe:[['greasepalm',B+'r2']]});
 return{titel:B+'titel',kurz:[B+(d>0?'kurz.mehr':'kurz.weniger'),{n:Math.abs(d),m:w.nach}],tafeln:T,wege:[]}}

var API={sag:null,_:{S:S,vorrat:vorrat,wege:wege,woche:woche,TAGE:TAGE,LADEN:LADEN}};      // sag und _: nur für Tests und Werkzeuge
if(NODE)module.exports=API;root.AT3KOLAGER=API;
KO.melde({id:ID,themen:themen,vortrag:vortrag,start:start,tag:tag,stand:stand,ende:ende});
})(typeof self!=='undefined'?self:globalThis);
