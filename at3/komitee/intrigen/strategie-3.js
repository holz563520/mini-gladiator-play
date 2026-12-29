// WAS DIE DATEI TUT: Cassians Strategien gegen Rivalen und Meinungen (AT3 Schritt PM9, INTRIGENPLANER_FAHRPLAN.md): S3 „The Slow Funeral“, S7 „What the Champion Wore“, S8 „Two Towns, One Grudge“. Weltkern und Node, geladen von komitee/intrigen.js.
// S3: eine fremde Schule verliert Besitzer, Lieferant oder Truhe, dann ist ihr nächster Kampf gekauft. quiet = E5 → E23 → E24 · larder = E1 → E28 → E24 · poems = E6 → E27 → E24. Den Kämpfer schickt der Spieler.
// S7: Mode um den Ludus. win = E24 → E20 → E29 · praise = E1 → E21 → E20 → E29 · scarce = E3 → E19 (fährt keine Karawane: E21) → E20 → E29.
// S8: zwei Städte geben einander die Schuld. cart = E3 → E31 → E23 · works = E1 → E31 → E23 umgekehrt · friend = E26 → E7 → E30 → E31 → E23 (E26, weil er ohne Spitzel nie rät; das Buch, damit auch hier Händler wegbleiben).
// Kernwirkung: S3 = alle Glieder getan und der gekaufte Kampf ist losgeschickt (auf das Ergebnis wartet er höchstens D.warten Tage) · S7 = Nachfrage an D.tage Tagen mindestens D.mehr höher · S8 = Handel beider Städte um mindestens D.sinkt gefallen.
// Nachfrage: dieselbe Rechnung wie bedarf() in hebel-n16c.js aus der laufenden Mode und den laufenden Büchern (der Test vergleicht mit dem Marktstand). Handel und Stimmung: dealwithit.js bilanz, wie in der Stadtansicht.
// Nie: Schulen, deren Besitzer ein Herrscher ist (er sitzt nicht im Ort), Schulen mit laufendem Boss (boss), Orte mit eigenem Betrieb, Tote, niemand unter D.alter. Nur Orte mit genau einer Schule, sonst wäre unklar, welcher Kampf gekauft ist.
// Er bereitet immer nur eine der drei vor (dran): Das Buch fasst zwölf Fragen auf einmal, und jede Mappe braucht jeden Tag zwei davon.
// Drei Hüllen: huelleNacht siehe dort, die beiden anderen, weil es sonst niemand tut: fremdarena.js befehl bekommt beim Losschicken das Feld kf des gekauften Kampfs (AT3PMWORT.kauf), und E24 nennt dem Zettel einen Knopf, den das Komitee kennt (city:<k>).
// Zahlen: daten/komitee-intrigen.json s3 (Vorschläge, Regel 11). Texte pm.s3. in sprache/komitee-intrigen-en.json. Kosten: Orte und Schulen einmal je Welt und Platz, sonst wenige Vergleiche je Spieltag. Notausschalter ?pm=0, ?pm9=0 (keine neuen Vorträge, laufende Ziele laufen weiter).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',AUS=/[?&]pm9=0(?![0-9])/.test(Q),TAG=12000,GW=600,P='pm.s3.',DAT=null;
function hol(g,f){if(root[g])return root[g];if(NODE)return root[g]=require('../../'+f);if(typeof root.importScripts==='function'){try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function json(f){if(NODE)return require('../../daten/'+f+'.json');var x=new XMLHttpRequest();x.open('GET','daten/'+f+'.json'+Q,false);x.send();return JSON.parse(x.responseText)}
function D(){if(DAT)return DAT;var I=json('komitee-intrigen');DAT=Object.assign({},I.s3);DAT.jeTag=I.deckel.jeTag;DAT.alter=I.wort.alter;DAT.modeOrte=I.markt.E20.orte;DAT.ruhig=I.markt.ruhig;DAT.mode=json('hebel-n16c').mode;DAT.gruppe={};var W=json('waren'),b={};W.gruppen.forEach(function(g){b[g.id]=g.bilanz||g.id});W.waren.forEach(function(w){DAT.gruppe[w.id]=b[w.gruppe]});return DAT}
function KO(){return root.AT3KOMITEE}
function KE(){return root.AT3PMKETTE}
function MA(){return root.AT3PMMAENNER}
function WO(){return root.AT3PMWORT}
function DW(){return hol('AT3DWI','dealwithit.js')}
function heute(z){return Math.floor(z.tick/TAG)}
function finde(L,f){L=L||[];for(var i=0;i<L.length;i++)if(f(L[i]))return L[i];return null}
function letzte(L){return L[L.length-1]}
function po(k,n,e,ehr){return{k:P+k,n:n,e:e,ehr:ehr}}
function wi(k,vor,nach,e,ehr,q){return{k:P+k,vor:vor,nach:nach,e:e,ehr:ehr,quelle:P+q}}
function satz(k,M){return P+k+'.'+(1+(M.k*7+(M.l.t0|0))%3)}      // fest je Vorbereitung, damit ein Vortrag beim zweiten Öffnen gleich klingt
function wort(w){return String(w||'').replace(/-/g,' ')}
function name(z,k){var N=hol('AT3ORTSNAMEN','ortsnamen.js'),W=z.wg;try{return N.name(W.seed,W.ans.orte[k]&0xffffff,W.ans.orte[k]>>>24,W.ans.vk)}catch(e){return'?'}}
function kurz(s){return String(s||'?').slice(0,18)}
function eigen(z,k){return (z.heb&&z.heb.betr||[]).some(function(b){return b.k===k})}
function welt(z){return{seed:z.wg.seed>>>0,A:z.wg.ans}}
function bilanz(z,k,f){var X=DW();return X._ui.H?Math.round(X.bilanz(X.fuerOrt(z,k),X._ui.H)[f].wert):0}
function ruf(z,k){var S=hol('AT3STADTRUF','stadtruf.js'),r=S&&S.antwort(z,{orte:[k]}).orte[k];return r?Math.round(r.p):0}
function lager(z,w){var L=hol('AT3LAGER','lagerhaus.js');return z.lag&&L&&L.frei?L.frei(z,w):0}
function kette(z,id){return z.pm&&z.pm.k&&z.pm.k[id]||null}
function glied(k,g){return k?finde(k.g,function(e){return e.g===g}):null}
function getan(k,i){return !!k&&k.g.some(function(e){return e.i===i&&e.st===1})}      // Platz i der Kette, auch über den Ersatz

// ── Orte und Schulen in Reichweite, einmal je Welt und Startplatz ──
var ORT=null;
function gebiet(z){var A=z.wg&&z.wg.ans,g=z.gla,R,O,S,F,key,w,L,H,e;if(!A||!g)return null;key=(z.wg.seed>>>0)+':'+(z.wg.gen|0)+':'+(g.sx|0)+':'+(g.sy|0);if(ORT&&ORT.key===key)return ORT;
 if(!WO().fertig(z)){WO().bereit();return null}R=root.AT3PMLAGE.ring(z);O=hol('AT3ORTE','orte.js');S=hol('AT3SCHULE','schulen.js');F=hol('AT3ARENASTUFE','arenastufe.js');H=hol('AT3HEBEL16C','hebel-n16c.js');if(!R||!O||!S||S.AUS||!F||!H)return null;w=welt(z);
 L=R.k.slice().sort(function(a,b){return R.tage[a]-R.tage[b]||a-b}).slice(0,D().naechste).map(function(k){var c=A.orte[k]&0xffffff;return{k:k,tage:R.tage[k],gr:O.groesse(w.seed,A,k),stufe:F.von(w,k),x:c%GW,y:Math.floor(c/GW),n:S.zahl(w,k)}});
 e=H.erreicht({J:{mode:Object.assign({},D().mode,{maxOrte:D().modeOrte})}},A,{hat:new Uint8Array(A.kopf[0]).fill(1)},A.kopf[0],Math.floor(g.sx/1024)+Math.floor(g.sy/1024)*GW,0).orte;
 return ORT={key:key,L:L,mode:e,sch:null,mach:null,paar:null}}
// Welche Warengruppen die Betriebe der nächsten Orte machen: Nur daraus lässt sich etwas rauben, das zur Mode passt
function macht(z){var G=gebiet(z),R={};if(!G)return[];if(G.mach)return G.mach;G.L.slice(0,D().umkreis).forEach(function(o){MA().betriebe(z,{k:o.k}).forEach(function(b){b.waren.forEach(function(e){if(e.jetzt>0&&D().gruppe[e.w])R[D().gruppe[e.w]]=1})})});return G.mach=Object.keys(R).sort()}
// Zu jedem Ort ab D.gross die drei nächsten anderen in höchstens D.weit Zellen (S8)
function paare(G){if(G.paar)return G.paar;var L=G.L.filter(function(o){return o.gr>=D().gross});return G.paar=L.map(function(a){return{a:a,b:L.map(function(e){return{o:e,d:weit(a,e)}}).filter(function(e){return e.o!==a&&e.d<=D().weit}).sort(function(x,y){return x.d-y.d||x.o.k-y.o.k}).slice(0,3)}})}
function weit(a,b){var x=Math.abs(a.x-b.x);x=Math.min(x,GW-x);return Math.max(x,Math.abs(a.y-b.y))}
// Der Besitzer sitzt im Ort: Vorsteher (0) oder reicher Bürger (1)
function schulen(z){var G=gebiet(z);if(!G)return[];if(G.sch)return G.sch;var S=hol('AT3SCHULE','schulen.js'),w=welt(z);return G.sch=G.L.filter(function(o){return o.n===1&&o.stufe>=1&&o.stufe<=D().stufe}).map(function(o){var s=S.schule(w,o.k,0),p=s&&s.art!=='herrscher'?s.besitzer.person:null;return p&&p.alter>=D().alter&&(p.nr===0||p.nr===1)?{o:o,s:0,nr:p.nr,wer:String(s.besitzer.name).slice(0,40)}:null}).filter(Boolean)}
// Läuft bei dieser Schule gerade ein Boss? Heute führt keiner eine Schule: Dann zählt, ob sein Kampfort in der Stadt liegt. Trägt die Boss-Geschichte einmal eine Schule ein (z.bq.r.schule {k, s}), gilt auch das
function boss(z,k,s){var B=z.bq,r=B&&B.r,L=[],id;if(!r||!(B.st>=1&&B.st<=4))return false;if(r.schule&&r.schule.k===k&&(r.schule.s==null||r.schule.s===s))return true;for(id in r.ort||{})L.push(r.ort[id]);if(r.k&&r.k.ort)L.push(r.k.ort);
 var c=z.wg.ans.orte[k]&0xffffff,o={x:c%GW,y:Math.floor(c/GW)};return L.some(function(p){return p&&p.x>=0&&weit({x:Math.floor(p.x/1024),y:Math.floor(p.y/1024)},o)<=1})}

// ── Immer nur eine der drei: zuerst die, die am längsten nicht dran war ──
var ALLE=[],RANG=3;
// Abwechseln mit den anderen Strategien: Das Komitee nimmt immer den höchsten Rang, mit festem Rang kämen diese drei neben PM8 fast nie dran. Kam der letzte Vortrag Cassians von anderen, gehen sie vor (unter dem White Book), sonst stehen sie hinten an
function rangZeit(z){var K=z.ko,b=null;if(!K)return;(K.archiv||[]).concat(K.stapel||[]).forEach(function(e){if(e.phase==='PM'&&e.art==='wahl'&&(!b||e.tag>=b.tag))b=e});RANG=b&&!ALLE.some(function(S){return S.thema===b.thema})?7:3}
function merk(z,f){if(!z.pm||typeof z.pm!=='object')z.pm={};if(!z.pm[f]||typeof z.pm[f]!=='object')z.pm[f]={};return z.pm[f]}
function dran(z,S){var P=z.pm||{},m=P.m||{},t=heute(z),B=P.s3dran||{},N=P.s3nein||{},K=z.ko,i,X,b=null;rangZeit(z);if(AUS||!K||(z.bau?z.bau.gold:0)<D().arm||P.wt||N[S.id]&&N[S.id][0]>t)return false;      // P.wt: Eine Idee des Spielers aus dem White Book wartet, sie geht vor
 function zu(X){return K.zu&&K.zu['PM:'+X.thema]>t||K.ziele.some(function(Z){return Z.thema===X.thema&&Z.phase==='PM'})}
 if(zu(S))return false;for(i=0;i<ALLE.length;i++){X=ALLE[i];if(m[X.id]){if(X!==S&&t-(m[X.id].l.t0|0)<D().geduld&&!zu(X))return false;continue}      // eine wird schon vorbereitet; wer nach D.geduld Tagen nichts vorzulegen hat, hält die anderen nicht länger auf
  if(N[X.id]&&N[X.id][0]>t||zu(X))continue;if(!b||(B[X.id]|0)<(B[b.id]|0))b=X}return b===S}
// Drei Städte hintereinander taugen nicht: Die Strategie setzt D.pause Tage aus, damit die anderen drankommen
function absage(z,S,grund){var N=merk(z,'s3nein'),e;if(!grund){delete N[S.id];return grund}e=N[S.id]||(N[S.id]=[0,0]);if(++e[1]>=3)N[S.id]=[heute(z)+D().pause,0];return grund}
// Das Beste zuerst, nur dieses braucht Namen. Findet eine Strategie nichts, setzt sie D.pause Tage aus, und die nächste darf gleich
function leer(z,S,L,fertig){L.sort(function(a,b){return b.wert-a.wert||a.c.k-b.c.k});if(fertig&&L.length)fertig(L[0]);if(!L.length)merk(z,'s3nein')[S.id]=[heute(z)+D().pause,0];else merk(z,'s3dran')[S.id]=heute(z);return L}
// Weder abgelehnt noch in Ruhe, kein eigener Betrieb, und keine Stadt, die gerade eine andere Strategie vorbereitet
function frei(z){var P=z.pm||{},N=P.nm||{},da={},id;for(id in P.m||{})da[P.m[id].k]=1;return function(k){return N[k]==null&&!da[k]&&!eigen(z,k)}}

// ── Bausteine der Wege ──
function kurzB(B){return{id:B.id,typ:B.typ,name:String(B.name).slice(0,40),x:B.x,y:B.y,posten:B.posten}}      // nur, was E1 und der Ersatz „ueberfall“ lesen (wie strategie-1.js)
// Der reichste Betrieb am Ort und was dort am meisten liegt: E1 sucht nach der Ware des Kettenplatzes
function posten(z,k){var B=MA().betriebe(z,{k:k})[0],L=B?B.waren.concat(B.tiere||[]).filter(function(e){return e.jetzt>0}).sort(function(a,b){return b.jetzt*(b.preis||1)-a.jetzt*(a.preis||1)}):[];return L.length?{b:kurzB(B),w:L[0].w}:null}
// Gestern geprüft und keine zwei Wege: nächste Stadt. Fehlen nur Männer, hilft keine andere Stadt, dann bleibt er
function zuWenig(z,M){var n=0,m=0,id;if(!M.st||!(M.tb<heute(z)))return false;for(id in M.n){if(M.n[id][0])n++;else if(M.n[id][1]==='men')m++}return n+m<2}
// Ein Haus der Stadt, das stillstehen kann (E28), nie der Palast
function werk(z,M,k){var W,L,i,E=KE().gliedVon('E28');if(M.wk&&M.wk.k===k&&!E.geht(z,{k:k,betrieb:M.wk.t}))return M.wk;M.wk=null;W=WO().welt(z,k,[]);L=W?W.gebaeude.filter(function(g){return g.ware&&g.typ!=='palace'}):[];
 for(i=0;i<L.length&&i<D().leiter;i++)if(!E.geht(z,{k:k,betrieb:L[i].typ}))return M.wk={k:k,t:L[i].typ,n:wort(L[i].name||L[i].typ).slice(0,30)};return null}
function mit(o,W){if(W)o.betrieb=W.t;return o}
function kauf(k,s){return['E24',{k:k,schule:s,a:D().kampf.a,n:D().kampf.n}]}
// Wohin ein Karren aus dem Ludus fahren kann: die Stadt selbst, sonst die nächste aus der Liste, sonst die nächste offene
function absatz(z,k,L){var F=hol('AT3FUHREN','fuhren.js'),O=F&&F.ziele?F.ziele(z).filter(function(e){return e.offen}).map(function(e){return e.ort}):[];if(!O.length||O.indexOf(k)>=0)return k;var b=finde(L,function(q){return O.indexOf(q)>=0});return b!=null?b:O[0]}

// ── Vortrag: gemeinsame Teile ──
// Wie die Nacht selbst ausgeht, sagt die Vorschau der Nachtarbeit (nachtregeln.js, dieselbe wie im Buch der Nacht): in Prozent, null = heute nicht zu sagen. Mehrere Truhen zählen im Mittel, darum höchstens 95
function aussicht(z,k,nr,id){var T=hol('AT3NACHTZIEL','nachtziel.js'),N=hol('AT3NACHTREGELN','nachtregeln.js'),ids,h,v;try{ids=MA().trupp(z,{ziel:'',k:k,person:nr,ids:[]},id);h=T.haus(z,k,nr);if(!ids.length||!h||!h.raeume)return null;v=N.vorschau(h,ids.map(function(p){return{id:p,w:N.werte(z.gla.per[p].g)}}),id==='E6'?'gierig':'ziel');return v?Math.max(5,Math.min(95,Math.round((id==='E6'?v.truhen*100:v.ziel)/5)*5)):null}catch(e){return null}}
function nachtPosten(z,k,nr,id){var n=aussicht(z,k,nr,id);return n==null?[]:[po('g.nacht',n,'pct','s')]}
function karte(e,g,extra,v){var p=[po(e.preis?'p.gold':'p.nichts',e.preis,'gold','w')].concat(extra||[]);if(e.maenner)p.push(po('p.'+e.W.id,e.maenner,'men','w'));return{id:e.W.id,name:e.W.name,tage:e.tage,gewinn:g,preis:p,verzicht:[po('v.plan',0,'wert','w')].concat(v||[])}}
function landkarte(z,titel,L){var N=hol('AT3REISEN','reisen.js'),A=z.wg.ans,R=N&&N.netz?N.netz():null,O=L.map(function(k){var e={k:A.orte[k]&0xffffff,name:name(z,k)};if(R&&R.pkt&&k*2+1<R.pkt.length){e.x=Math.round(R.pkt[k*2]);e.y=Math.round(R.pkt[k*2+1])}return e});
 O.push({k:Math.floor(z.gla.sx/1024)+Math.floor(z.gla.sy/1024)*GW,name:P+'ludus',x:Math.round(z.gla.sx),y:Math.round(z.gla.sy)});return{art:'karte',titel:P+titel,orte:O,wege:[]}}
function tafel(d,s,p,zeig,rufe){return{d:d,satz:[s,p],zeig:zeig,rufe:rufe.map(function(r){return[r[0],P+r[1]]})}}

// ── Bericht: gemeinsame Teile ──
function abrechnung(z,Z,L){var k=kette(z,Z.id),g=KO().gebucht(z,Z.id),tot=0,E=k?k.g:[],e=glied(k,'E29'),mi=-1;(k?k.kette:[]).forEach(function(x,i){if(mi<0&&/^E[13567]$/.test(x[0]))mi=i});(k&&k.c.ids||[]).forEach(function(p){var m=z.gla&&z.gla.per[p];if(!m||!m.g||m.g.dead)tot++});
 return{tot:tot,ein:g.ein,aus:g.aus,ers:E.some(function(x){return x.i===mi&&x.e===1})?1:0,      // ers = die Mission selbst ging schief, Angeheuerte haben sie erledigt
  aus1:k?k.aus:'',beute:e&&e.s&&e.s.gold|0||0}}
function truhe(z,k,L){var e=k&&finde(k.kette,function(x){return x[0]==='E6'}),r=e&&z.gla&&z.gla.na&&z.gla.na.raub[k.c.k+'.'+e[1].person];return r&&r.t>=L.t0*TAG?r.g|0:0}
function hin(Z,B){return Z.wie==='hinfaellig'||B.wie==='hinfaellig'}
function goldTafel(id,x,was,n){var u=(x.ein|0)+n-(x.aus|0);return tafel({art:'balken',titel:P+'bg',einheit:'gold',werte:[{k:P+'bezahlt',n:x.aus|0,ehr:'b'},{k:P+'kam',n:x.ein|0,ehr:'b'},{k:P+was,n:n,ehr:'w'}]},P+(u>=0?'bgs.gut.':'bgs.')+id,{n:Math.abs(u)},0,[['greasepalm','bgr.'+id]])}
function mannTafel(x){return tafel({art:'balken',titel:P+'bm',einheit:'men',werte:[{k:P+'los',n:x.men,ehr:'w'},{k:P+'heim',n:x.men-(x.tot|0),ehr:'w'}]},P+(x.tot?'bms.tot':x.ers?'bms.ers':'bms'),{n:x.tot|0,m:x.men},1,x.tot?[]:[['keeneye','bmr']])}

// ══ S3 The Slow Funeral ══
function rs(z,k,s){var r=z.gla&&z.gla.fa&&z.gla.fa.rs&&z.gla.fa.rs[k+'.'+s];return r?[r[0]|0,r[1]|0]:[0,0]}
function lebt(z,k,nr){return !DW().istTot(z,k,nr)}
// Bester eigener Mann gegen ihre Stufe, einmal gegen einen ausgeruhten, einmal gegen einen müden Gegner (kampfchance.js)
function chance(z,stufe){hol('AT3KAMPFKAUF','kampfkauf.js');var C=hol('AT3CHANCE','kampfchance.js'),b=null,id,p,a,c;if(!C||!z.gla)return null;for(id in z.gla.per){p=z.gla.per[id];if(!p||!p.g||p.g.dead||p.ruht)continue;a=C.schaetze([p.g],stufe);if(a.unbekannt||b&&b[0]>=a.sieg)continue;c=C.schaetze([p.g],stufe,0,D().kampf.a);b=[a.sieg,c.sieg]}return b&&[Math.round(b[0]*100),Math.round(b[1]*100)]}
var F3={id:'S3',thema:'funeral',get rang(){return RANG},titel:P+'f.titel',
 findet:function(_,z){if(!dran(z,F3)||!gebiet(z))return[];var ok=frei(z);return leer(z,F3,schulen(z).filter(function(e){return ok(e.o.k)&&!boss(z,e.o.k,e.s)}).map(function(e){return{c:{k:e.o.k,w:'wheat',g:'crops',schule:e.s},wert:60-20*e.o.tage-6*e.o.stufe+Math.min(20,rs(z,e.o.k,e.s)[1]*10),l:{t0:heute(z),name:'',wer:e.wer,nr:e.nr,stufe:e.o.stufe,tage:e.o.tage}}}),function(x){x.l.name=name(z,x.c.k)})},
 zettel:function(){return[]},
 mehr:{frag:function(c,A){return A.ri?[]:[{n:'ri',art:'rinfo',d:{k:c.k,cut:1e-9}}]},akt:function(c,A){return{ein:Math.round(A.ri&&A.ri.einfuhr||0)}}},      // eine Frage, damit die Wege erst mit der Antwort geprüft werden und nicht im Tageswechsel
 taugt:function(z,M){return absage(z,F3,zuWenig(z,M)?'wege':eigen(z,M.k)?'eigen':boss(z,M.k,M.c.schule)?'boss':!lebt(z,M.k,M.l.nr)?'tot':KE().gliedVon('E24').geht(z,Object.assign({},M.c,kauf(M.k,M.c.schule)[1])))},
 wege:[
  {id:'quiet',name:P+'f.w.quiet',tage:20,kette:[['E5',{}],['E23',{}],['E24',{}]],bau:function(z,M){if(boss(z,M.k,M.c.schule))return null;var W=werk(z,M,M.k);return[['E5',mit({person:M.l.nr,nachts:1,ersatz:['E28','E25']},W)],['E23',mit({ersatz:['E28']},W)],kauf(M.k,M.c.schule)]}},
  {id:'larder',name:P+'f.w.larder',tage:20,kette:[['E1',{}],['E28',{}],['E24',{}]],bau:function(z,M){if(boss(z,M.k,M.c.schule))return null;var W=werk(z,M,M.k),B=W&&posten(z,M.k);return B?[['E1',{betrieb:B.b,w:B.w,ersatz:['ueberfall']}],['E28',mit({},W)],kauf(M.k,M.c.schule)]:null}},
  {id:'poems',name:P+'f.w.poems',tage:20,kette:[['E6',{}],['E27',{}],['E24',{}]],bau:function(z,M){if(boss(z,M.k,M.c.schule))return null;var W=werk(z,M,M.k);return[['E6',mit({person:M.l.nr,nachts:1,ersatz:['E25','E28']},W)],['E27',mit({person:M.l.nr,weiss:1,ersatz:['E28','E23']},W)],kauf(M.k,M.c.schule)]}}],
 vortrag:function(z,M,L){var l=M.l,c=chance(z,l.stufe),T=[],h=bilanz(z,M.k,'handel'),s=bilanz(z,M.k,'stimmung'),B=hol('AT3BUECHER','buecher.js').STUFEN[2].stadt,KF=hol('AT3KAMPFKAUF','kampfkauf.js'),n=[1,2,3];
  if(c)T.push(tafel({art:'vergleich',titel:P+'f.t1',einheit:'pct',namen:[P+'wach',P+'muede'],paare:[{k:P+'chance',vor:c[0],nach:c[1],ehr:'s'}]},satz('f.s1',M),{n:c[1],m:c[0]},0,[['keeneye','f.r1'],['synergus','f.r2']]));
  T.push(tafel({art:'balken',titel:P+'f.t2',einheit:'gold',werte:n.map(function(i){return{k:P+'mann.'+i,n:KF.preis(D().kampf.a,l.stufe,i,0),ehr:'w'}})},satz('f.s2',M),{ort:l.name,n:KF.preis(D().kampf.a,l.stufe,3,0)},2,[['greasepalm','f.r3']]));
  T.push(tafel({art:'vergleich',titel:P+'f.t3',paare:[{k:P+'handel',vor:h,nach:Math.max(0,h+B.handel),ehr:'s'},{k:P+'laune',vor:s,nach:Math.max(0,s+B.stimmung),ehr:'s'}]},satz('f.s3',M),{ort:l.name},0,[['bliss','f.r4']]));
  return{titel:P+'f.titel',kurz:[satz('f.kurz',M),{wer:l.wer,ort:l.name}],tafeln:T,wege:L.map(function(e){var id=e.W.id;return karte(e,[po('f.g.'+id,0,'wert','s'),po('f.g.kampf',D().kampf.n,'men','s')].concat(id==='larder'?[]:nachtPosten(z,M.k,l.nr,id==='quiet'?'E5':'E6')),[],[po('f.v.tag',0,'wert','w'),po('f.v.'+(id==='poems'?'leben':'ruf'),0,'wert','s')])})}},
 merke:function(z,M,Z,e){var L=M.l;return{wer:L.wer,nr:L.nr,s:M.c.schule,h:bilanz(z,M.k,'handel'),st:bilanz(z,M.k,'stimmung'),ruf:ruf(z,M.k),rs:rs(z,M.k,M.c.schule),men:e.maenner}},
 taeglich:function(z,Z,L){var k=kette(z,Z.id),e=glied(k,'E24'),r=rs(z,L.k,L.x.s);L.x.hm=Math.min(L.x.hm==null?L.x.h:L.x.hm,bilanz(z,L.k,'handel'));L.x.sm=Math.min(L.x.sm==null?L.x.st:L.x.sm,bilanz(z,L.k,'stimmung'));if(!e||!e.s.da&&e.st!==1)return;if(L.x.los==null)L.x.los=heute(z);L.x.erg=r[0]>L.x.rs[0]?1:r[1]>L.x.rs[1]?-1:0},
 kern:function(z,Z){var k=kette(z,Z.id),L=z.pm&&z.pm.l&&z.pm.l[Z.id];if(!k||!L||k.i<k.kette.length||!glied(k,'E24')||glied(k,'E24').st!==1)return 0;return L.x.erg||L.x.los!=null&&heute(z)-L.x.los>=D().warten||(Z.n|0)+2>=Z.tage?1:0},
 stand:function(z,Z,L,M){var k=kette(z,Z.id),g=KO().gebucht(z,Z.id),o=L?L.k:M?M.k:0,e=glied(k,'E24'),h=bilanz(z,o,'handel'),r=ruf(z,o),W=[wi('kampf',0,e&&(e.s.da||e.st===1)?1:0,'wert','w','q.kampf'),wi('gold',0,g.ein-g.aus,'gold','b','q.gold')];
  W.push(Z.weg==='poems'?wi('truhe',0,L?truhe(z,k,L):0,'gold','w','q.truhe'):wi('handel',L?L.x.h:h,h,'wert','w','q.handel'),wi('ruf',L?L.x.ruf|0:r,r,'wert','w',!L||r===(L.x.ruf|0)?'q.ruf0':'q.ruf'));
  return{faeden:[{art:'stadt',id:String(o),k:kurz(L?L.x.name:M?M.l.name:'?')},{art:'wert',id:'kampf',k:P+'faden.kampf'},{art:'wert',id:'gold',k:P+'gold'}],wirkung:W}},
 ernte:function(z,Z,L){var k=kette(z,Z.id);return Object.assign(abrechnung(z,Z,L),{truhe:truhe(z,k,L),h1:Math.min(L.x.hm==null?L.x.h:L.x.hm,bilanz(z,L.k,'handel')),st1:Math.min(L.x.sm==null?L.x.st:L.x.sm,bilanz(z,L.k,'stimmung')),erg:L.x.erg|0,tod:lebt(z,L.k,L.x.nr)?0:1})},
 bericht:function(z,Z,B){var x=B.x||{},w=Z.weg,T=[],s;T.push(tafel({art:'vergleich',titel:P+'f.b1',namen:[P+'vorher',P+'tief'],paare:[{k:P+'handel',vor:x.h|0,nach:x.h1|0,ehr:'w'},{k:P+'laune',vor:x.st|0,nach:x.st1|0,ehr:'w'}]},P+((x.h1|0)<(x.h|0)?'f.bs1':'f.bs1.gleich'),{ort:x.name||'?',n:Math.abs((x.h|0)-(x.h1|0))},0,[['bliss','f.r5']]));
  T.push(goldTafel('f',x,'truhe',x.truhe|0));if(x.men)T.push(mannTafel(x));s=hin(Z,B)?'f.e.hin':'f.e.'+w+(w==='poems'&&x.tod?'.tod':x.ers?'.ers':'')+(x.erg>0?'.sieg':x.erg<0?'.verlor':'');return{titel:P+'f.titel',kurz:[P+s,{ort:x.name||'?',wer:x.wer||'?'}],tafeln:T,wege:[]}}};

// ══ S7 What the Champion Wore ══
function plusVon(b){return hol('AT3BUECHER','buecher.js').STUFEN[b.s].lob.plus}
// Faktor der Nachfrage nach Gruppe g in k heute: Mode (E20) und Bücher (E21), jedes klingt linear aus
function nachfrage(z,Z,L){var k=kette(z,Z.id),e=glied(k,'E20'),t=heute(z),f=1,m=D().mode;if(e&&e.s&&e.s.ok&&t-e.s.t<m.tage)f*=1+m.plus*(1-(t-e.s.t)/m.tage);(z.dwi&&z.dwi.bu||[]).forEach(function(b){if(b.t==='lob'&&b.k===L.k&&b.g===L.g&&t>=b.von&&t<b.bis)f*=1+plusVon(b)*(1-(t-b.von)/(b.bis-b.von))});return f}
// Was Mode und Buch zusammen erwarten lassen, wenn das Buch vier Tage vorher erschien: [Nachfrage, Preis] gegen heute. Der Preis folgt der Vorschau der Mode, hoch das Verhältnis der Nachfrage
function zusammen(q){var m=1+D().mode.plus,b=hol('AT3BUECHER','buecher.js').STUFEN[json('komitee-intrigen').wort.buch.stufe].lob,f=(1+b.plus*(1-4/b.tage))*(1+D().mode.plus*(1-1/D().mode.tage));return[f,Math.pow(q,Math.log(f)/Math.log(m))]}
// Der nächste Betrieb, der etwas aus der Gruppe macht (höchstens D.wachen Wachen, sonst der nächste überhaupt). Je Prüfung höchstens D.jeMal neue Orte, der Fund bleibt in der Mappe (wie strategie-1.js hof)
function hof(z,M){var G=gebiet(z),g=M.c.g,n=0,B,i,H,w;function aus(b){return b.waren.filter(function(e){return e.jetzt>0&&D().gruppe[e.w]===g}).sort(function(a,e){return e.jetzt-a.jetzt})[0]||null}
 if(M.hg!==g){M.hg=g;M.hof=null;M.hn=null;M.hi=0}if(M.hof){B=MA().betriebe(z,{k:M.hof.k,w:M.hof.w,betrieb:M.hof.b})[0];if(B)return M.hof;M.hof=null;M.hn=null;M.hi=0}if(!G)return null;
 for(i=M.hi|0;i<Math.min(G.L.length,D().hoefe)&&n<D().jeMal;i++,n++){if(eigen(z,G.L[i].k))continue;B=MA().betriebe(z,{k:G.L[i].k}).filter(aus).sort(function(a,b){return a.n-b.n})[0];if(!B)continue;w=aus(B);H={k:G.L[i].k,w:w.w,m:w.jetzt,n:B.n,ort:B.ort.name,b:kurzB(B)};if(B.n<=D().wachen){M.hof=H;M.hi=i+1;return H}if(!M.hn)M.hn=H}
 M.hi=i;if(M.hn&&i>=Math.min(G.L.length,D().hoefe)){M.hof=M.hn;return M.hof}return null}
// Die Arena, in der er es trägt: die billigste unter den nahen mit genau einer Schule
function buehne(z,M){var G=gebiet(z),L=G?G.L.filter(function(o){return o.n===1&&o.stufe>=1&&o.stufe<=D().stufe&&!boss(z,o.k,0)}).slice(0,D().arenen):[];L.sort(function(a,b){return a.stufe-b.stufe||a.tage-b.tage||a.k-b.k});return L[0]||null}
var F7={id:'S7',thema:'fashion',get rang(){return RANG},titel:P+'m.titel',
 findet:function(_,z){if(!dran(z,F7))return[];var G=gebiet(z),ok=frei(z),t=heute(z);if(!G)return[];return leer(z,F7,G.L.filter(function(o){return o.gr>=2&&G.mode.indexOf(o.k)>=0&&ok(o.k)}).map(function(o){return{c:{k:o.k,w:'wheat',g:'crops'},wert:40+8*Math.min(6,o.gr)-20*o.tage,l:{t0:t,name:'',tage:o.tage,mach:[]}}}),function(x){x.l.name=name(z,x.c.k);x.l.mach=macht(z)})},
 zettel:function(){return[['E20',{}],['E19',{}]]},
 // Ob eine Karawane beladen ist, darf vor dem Vortrag niemand fragen (buch.js lehnt „ladung“ ab, die Mappe bliebe stehen). Er nimmt es an; findet er unterwegs keine, springt das Buch E21 ein
 frage:function(id,f){return f.art==='ladung'?{n:f.n,art:'nachbarn',d:{k:f.d.k,max:1}}:f},
 lies:function(id,A){return id==='E19'&&A.lad?Object.assign({},A,{lad:[{st:0}]}):A},
 // Welche Ware? Aus der Liste D.waren (je Gruppe zählt die erste, die es dort gibt) die Gruppe, deren Preis die Mode laut Vorschau am weitesten hebt. Bedarf und Preis gelten im Markt je Gruppe
 mehr:{waren:function(A,M){var da={},L=[];D().waren.forEach(function(w){var x=A.ang&&A.ang.w&&A.ang.w[w],g=D().gruppe[w];if(da[g]||M.x.g&&M.x.g!==g||!x||!(x.be>0)||!(x.v>0))return;da[g]=1;L.push({g:g,w:w,be:x.be})});return L},
  frag:function(c,A,M){if(!A.ang)return[{n:'ang',art:'angebot',d:{k:c.k,l:D().waren}}];return this.waren(A,M).filter(function(e){return !A['m.'+e.g]}).map(function(e){return{n:'m.'+e.g,art:'vorschau',d:{k:c.k,tage:D().schau,e:{art:'mode',g:e.g}}}})},
  akt:function(c,A,M){var b=null;this.waren(A,M).forEach(function(e){var v=finde(A['m.'+e.g]&&A['m.'+e.g].gruppen,function(x){return x.id===e.g}),q,u;if(!v||!(v.ohne>0)||!(v.jetzt>0)||Math.abs(v.ohne/v.jetzt-1)>D().ruhig)return;q=v.mit/v.ohne;if(q<1+D().hebt)return;u=q+(M.l.mach.indexOf(e.g)>=0?D().vorzug:0);if(!b||u>b.u)b={u:u,g:e.g,w:e.w,be:Math.round(e.be*10)/10,q:Math.round(q*1000)/1000}});if(!b)return{};delete b.u;if(M.c.w!==b.w){M.c.w=b.w;M.p=[]}M.c.g=b.g;return b}},
 taugt:function(z,M){var a=M.c.markt.E20;return absage(z,F7,zuWenig(z,M)?'wege':eigen(z,M.k)?'eigen':!M.x.g?'nichts':!a||a.x?a&&a.x||'frage':'')},
 wege:[
  {id:'win',name:P+'m.w.win',tage:14,kette:[['E24',{}],['E20',{}],['E29',{}]],bau:function(z,M){var o=buehne(z,M);if(!o)return null;M.ar={k:o.k,n:name(z,o.k)};return[kauf(o.k,0),['E20',{s:3,ersatz:'E21'}],['E29',{zk:absatz(z,M.k,gebiet(z).mode),m:D().stueck}]]}},
  {id:'praise',name:P+'m.w.praise',tage:14,kette:[['E1',{}],['E21',{}],['E20',{}],['E29',{}]],bau:function(z,M){var H=hof(z,M);return H?[['E1',{verkauf:1,k:H.k,zk:M.k,w:H.w,betrieb:H.b,ersatz:['ueberfall']}],['E21',{frei:1}],['E20',{}],['E29',{w:'',zk:M.k}]]:null}},      // w leer: was der Raubwagen nicht bringt, holt er nie aus deinem Lager
  {id:'scarce',name:P+'m.w.scarce',tage:14,selten:1,kette:[['E3',{}],['E19',{}],['E20',{}],['E29',{}]],bau:function(z,M){var B=posten(z,M.k),o={ersatz:['ueberfall','E28']},a=M.c.markt.E19;if(B)o.betrieb=B.b;return[['E3',o],a&&!a.x?['E19',{ersatz:'E21',frei:1}]:['E21',{frei:1}],['E20',{s:3,ersatz:'E21'}],['E29',{w:'',zk:absatz(z,M.k,gebiet(z).mode)}]]}}],
 vortrag:function(z,M,L){var p=M.p,j=letzte(p),x=M.x,bis=Math.round(j[2]*x.q),w=wort(M.c.w),G=gebiet(z),T=[];
  T.push(tafel({art:'balken',titel:P+'m.t1',einheit:'units',werte:[{k:P+'m.heute',n:x.be,ehr:'w'},{k:P+'bald',n:Math.round(x.be*(1+D().mode.plus)*10)/10,ehr:'s'}]},satz('m.s1',M),{w:w,g:wort(M.c.g),ort:M.l.name,n:Math.round(D().mode.plus*100)},1,[['synergus','m.r1'],['keeneye','m.r2']]));
  T.push(tafel({art:'verlauf',titel:P+'m.t2',einheit:'gold',reihen:[{k:P+'bisher',p:p.map(function(e){return[e[0],e[2]]}),ehr:'w'},{k:P+'mituns',p:[[j[0],j[2]],[j[0]+D().schau,bis]],ehr:'s'}]},satz('m.s2',M),{n:bis,m:j[2],w:w},1,[['greasepalm','m.r3']]));
  T.push(tafel(landkarte(z,'m.t3',[M.k].concat(G.mode.filter(function(k){return k!==M.k})).slice(0,D().zeigOrte)),satz('m.s3',M),{n:G.mode.length},0,[['bliss','m.r4']]));
  return{titel:P+'m.titel',kurz:[satz('m.kurz',M),{w:w,ort:M.l.name}],tafeln:T,wege:L.map(function(e){var id=e.W.id,b=id==='praise'||id==='scarce'&&(!M.c.markt.E19||M.c.markt.E19.x),y=b?zusammen(x.q):[1+D().mode.plus,x.q],g=[po('m.g.mehr',Math.round((y[0]-1)*100),'pct','s'),po('m.g.preis',Math.round(j[2]*y[1]),'gold','s')];if(id==='praise')g.push(po('m.g.beute',M.hof.m,'wert','s'));else g.push(po('m.g.'+id,0,'wert','s'));
   return karte(e,g,id==='win'?[po('p.kampf',0,'wert','w')]:[],[po('v.deckel',D().jeTag,'gold','w')].concat(id==='win'?[po('m.v.lager',D().stueck,'wert','w')]:[]))})}},
 merke:function(z,M,Z,e){return{w:M.c.w,orte:gebiet(z).mode.length,lag:lager(z,M.c.w),ruf:ruf(z,M.k),men:e.maenner,hoch:0,nt:0,nd:-1,ar:M.ar&&e.W.id==='win'?M.ar.k:null}},
 vorTag:function(z,Z,L){var k=kette(z,Z.id),e,n;if(!k||L.w!=='scarce'||!k.kette[3]||(e=glied(k,'E29'))&&e.s.da)return;n=Math.floor(lager(z,L.ware)-(L.x.lag||0));k.kette[3][1]=Object.assign({zk:k.kette[3][1].zk},n>0?{m:n}:{w:''})},      // nur die Beute aus dem Graben
 taeglich:function(z,Z,L){var t=heute(z),f=Math.round((nachfrage(z,Z,L)-1)*1000)/10;if(L.x.nd===t)return;L.x.nd=t;if(f>L.x.hoch)L.x.hoch=f;if(f>=D().mehr*100-1e-6)L.x.nt++},
 kern:function(z,Z){var k=kette(z,Z.id),L=z.pm&&z.pm.l&&z.pm.l[Z.id];return k&&L&&getan(k,k.kette.length-2)&&L.x.nt>=D().tage?1:0},
 stand:function(z,Z,L,M){var g=KO().gebucht(z,Z.id),k=kette(z,Z.id),p=letzte(L&&L.p||M&&M.p||[])||[0,0,0],v=Z.vor&&typeof Z.vor[P+'m.preis']==='number'?Z.vor[P+'m.preis']:p[1],e=glied(k,'E29'),o=L?L.k:M?M.k:0,w=L?L.ware:M?M.c.w:'wheat',F=[{art:'stadt',id:String(o),k:kurz(L?L.x.name:M?M.l.name:'?')},{art:'ware',id:w,k:kurz(wort(w))},{art:'wert',id:'gold',k:P+'gold'}];if(L&&L.x.ar!=null&&L.x.ar!==o)F.push({art:'stadt',id:String(L.x.ar),k:kurz(name(z,L.x.ar))});
  return{faeden:F,wirkung:[wi('m.mehr',0,L?Math.round((nachfrage(z,Z,L)-1)*100):0,'pct','w','q.mehr'),wi('m.preis',v,p[1],'gold','w','q.preis'),wi('gold',0,g.ein-g.aus,'gold','b','q.gold'),wi('verkauft',0,e&&e.s&&e.s.gold|0||0,'gold','w','q.verkauft')]}},
 ernte:function(z,Z,L){var h=[0,0,0];(L.p||[]).slice(1).forEach(function(e){if(!h[2]||e[1]/e[2]>h[1]/h[2])h=e});return Object.assign(abrechnung(z,Z,L),{hp:h})},
 bericht:function(z,Z,B){var x=B.x||{},p=(B.p||[]).slice(-30),h=x.hp||[0,0,0],w=wort(x.w),T=[];if(p.length>=3)T.push(tafel({art:'verlauf',titel:P+'m.b1',einheit:'gold',reihen:[{k:P+'mituns1',p:p.map(function(e){return[e[0],e[1]]}),ehr:'w'},{k:P+'ohneuns',p:p.map(function(e){return[e[0],e[2]]}),ehr:'s'}]},P+(h[1]>h[2]*1.01?'m.bs1':'m.bs1.flach'),{n:h[1],m:h[2],t:h[0],w:w},0,[['synergus','m.r5']]));
  T.push(goldTafel('m',x,'verkauft',x.beute|0));if(x.men&&T.length<3)T.push(mannTafel(x));return{titel:P+'m.titel',kurz:[P+(hin(Z,B)?'m.e.hin':'m.e.'+Z.weg+(x.ers?'.ers':'')),{ort:x.name||'?',w:w,n:Math.round(x.hoch||0),t:x.nt|0}],tafeln:T,wege:[]}}};

// ══ S8 Two Towns, One Grudge ══
// Der Mächtige der Stadt, einer, dem er vertraut, und einer, der für uns horcht. Gesucht wird nur, solange der letzte Fund nicht mehr passt
function freund(z,M){var k=M.k,E7=KE().gliedVon('E7'),E26=KE().gliedVon('E26'),f=M.fr,W,F,L,i,fr=null,ma=null;function g7(n){var x=E7.geht(z,{ziel:'',k:k,person:n,ids:[]});return !x||x==='men'||x==='away'}function g26(n){return !E26.geht(z,{k:k,person:n})}
 if(f&&g7(f[0])&&g26(f[1])&&!KE().gliedVon('E30').geht(z,{k:k,person:0,freund:f[0]}))return f;M.fr=null;F=WO().freunde(z,k,0);for(i=0;i<F.length&&i<D().leiter&&fr==null;i++)if(F[i]!==0&&g7(F[i]))fr=F[i];if(fr==null||KE().gliedVon('E30').geht(z,{k:k,person:0,freund:fr}))return null;
 W=WO().welt(z,k,[]);L=W.gebaeude.filter(function(g){return g.leiter}).map(function(g){return+g.leiter.slice(1)}).filter(function(n,i,A){return n!==0&&n!==fr&&A.indexOf(n)===i}).sort(function(a,b){return a-b});for(i=0;i<L.length&&i<D().leiter&&ma==null;i++)if(g26(L[i]))ma=L[i];return ma==null?null:M.fr=[fr,ma]}
var F8={id:'S8',thema:'grudge',get rang(){return RANG},titel:P+'t.titel',
 findet:function(_,z){if(!dran(z,F8))return[];var G=gebiet(z),ok=frei(z),t=heute(z),R=[];if(!G)return[];
  paare(G).forEach(function(p){var e=ok(p.a.k)?finde(p.b,function(x){return ok(x.o.k)}):null;if(e)R.push({c:{k:p.a.k,zk:e.o.k,w:'wheat',g:'crops'},wert:50+5*Math.min(6,p.a.gr)-20*p.a.tage-2*e.d,l:{t0:t,name:'',zu:'',d:e.d}})});return leer(z,F8,R,function(x){x.l.name=name(z,x.c.k);x.l.zu=name(z,x.c.zk)})},
 zettel:function(){return[]},
 mehr:{frag:function(c,A){return A.a?[]:[{n:'a',art:'rinfo',d:{k:c.k,cut:1e-9}},{n:'b',art:'rinfo',d:{k:c.zk,cut:1e-9}}]},akt:function(c,A){return{a:Math.round(A.a&&A.a.einfuhr||0),b:Math.round(A.b&&A.b.einfuhr||0)}}},
 taugt:function(z,M){var c=M.c;return absage(z,F8,zuWenig(z,M)?'wege':eigen(z,c.k)||eigen(z,c.zk)?'eigen':bilanz(z,c.k,'handel')<D().sinkt||bilanz(z,c.zk,'handel')<D().sinkt?'arm':KE().gliedVon('E31').geht(z,c)||KE().gliedVon('E23').geht(z,c))},
 wege:[
  {id:'cart',name:P+'t.w.cart',tage:15,selten:1,kette:[['E3',{}],['E31',{}],['E23',{}]],bau:function(z,M){var B=posten(z,M.k),o={ersatz:['ueberfall']};if(!B)return null;o.betrieb=B.b;return[['E3',o],['E31',{}],['E23',{frei:1}]]}},
  {id:'works',name:P+'t.w.works',tage:15,kette:[['E1',{}],['E31',{}],['E23',{}]],bau:function(z,M){var B=posten(z,M.k);return B?[['E1',{betrieb:B.b,w:B.w,ersatz:['ueberfall']}],['E31',{}],['E23',{k:M.c.zk,zk:M.k,frei:1}]]:null}},
  {id:'friend',name:P+'t.w.friend',tage:15,kette:[['E26',{}],['E7',{}],['E30',{}],['E31',{}],['E23',{}]],bau:function(z,M){var f=freund(z,M),W=f&&werk(z,M,M.k);return f?[['E26',{person:f[1],ersatz:'E25'}],['E7',mit({person:f[0],nachts:1,ersatz:['E28','E23']},W)],['E30',{person:0,freund:f[0],frei:1}],['E31',{freund:f[0]}],['E23',{frei:1}]]:null}}],
 vortrag:function(z,M,L){var l=M.l,c=M.c,a=bilanz(z,c.k,'handel'),b=bilanz(z,c.zk,'handel'),F=json('komitee-intrigen').wort.flagge.stadt,x=M.x,T=[];
  T.push(tafel(landkarte(z,'t.t1',[c.k,c.zk]),satz('t.s1',M),{ort:l.name,zu:l.zu},0,[['keeneye','t.r1']]));T[0].d.wege=[[0,1]];
  T.push(tafel({art:'balken',titel:P+'t.t2',einheit:'gold',werte:[{k:l.name,n:x.a,ehr:'w'},{k:l.zu,n:x.b,ehr:'w'}]},satz('t.s2',M),{n:x.a+x.b},x.a>=x.b?0:1,[['greasepalm','t.r2'],['synergus','t.r3']]));
  T.push(tafel({art:'vergleich',titel:P+'t.t3',paare:[{k:l.name,vor:a,nach:Math.max(0,a+F.handel),ehr:'s'},{k:l.zu,vor:b,nach:Math.max(0,b+F.handel),ehr:'s'}]},satz('t.s3',M),{ort:l.name,zu:l.zu},0,[['bliss','t.r4']]));
  return{titel:P+'t.titel',kurz:[satz('t.kurz',M),{ort:l.name,zu:l.zu}],tafeln:T,wege:L.map(function(e){return karte(e,[po('t.g.beide',-F.handel,'wert','s'),po('t.g.'+e.W.id,0,'wert','s')].concat(e.W.id==='friend'&&M.fr?nachtPosten(z,M.k,M.fr[0],'E7'):[]),[],[po('t.v.beide',F.tage,'days','w')])})}},
 merke:function(z,M,Z,e){return{zk:M.c.zk,zu:M.l.zu,a:bilanz(z,M.k,'handel'),b:bilanz(z,M.c.zk,'handel'),ruf:ruf(z,M.k),men:e.maenner}},
 kern:function(z,Z){var k=kette(z,Z.id),L=z.pm&&z.pm.l&&z.pm.l[Z.id],i;if(!k||!L)return 0;for(i=0;i<k.kette.length;i++)if(k.kette[i][0]==='E31')break;return getan(k,i)&&L.x.a-bilanz(z,L.k,'handel')>=D().sinkt&&L.x.b-bilanz(z,L.x.zk,'handel')>=D().sinkt?1:0},
 stand:function(z,Z,L,M){var g=KO().gebucht(z,Z.id),k=L?L.k:M?M.k:0,q=L?L.x.zk:M?M.c.zk:0,a=bilanz(z,k,'handel'),b=bilanz(z,q,'handel'),r=ruf(z,k),na=L?L.x.name:M?M.l.name:'?',nb=L?L.x.zu:M?M.l.zu:'?';
  return{faeden:[{art:'stadt',id:String(k),k:kurz(na)},{art:'stadt',id:String(q),k:kurz(nb)},{art:'wert',id:'gold',k:P+'gold'}],wirkung:[wi('t.hier',L?L.x.a:a,a,'wert','w','q.handel'),wi('t.dort',L?L.x.b:b,b,'wert','w','q.handel'),wi('gold',0,g.ein-g.aus,'gold','b','q.gold'),wi('ruf',L?L.x.ruf|0:r,r,'wert','w',!L||r===(L.x.ruf|0)?'q.ruf0':'q.ruf')]}},
 ernte:function(z,Z,L){return Object.assign(abrechnung(z,Z,L),{a1:bilanz(z,L.k,'handel'),b1:bilanz(z,L.x.zk,'handel')})},
 bericht:function(z,Z,B){var x=B.x||{},T=[tafel({art:'vergleich',titel:P+'t.b1',paare:[{k:x.name||'?',vor:x.a|0,nach:x.a1|0,ehr:'w'},{k:x.zu||'?',vor:x.b|0,nach:x.b1|0,ehr:'w'}]},P+'t.bs1',{n:(x.a|0)-(x.a1|0),m:(x.b|0)-(x.b1|0)},(x.a|0)-(x.a1|0)>=(x.b|0)-(x.b1|0)?0:1,[['bliss','t.r5']]),goldTafel('t',x,'verkauft',x.beute|0)];
  if(x.men)T.push(mannTafel(x));return{titel:P+'t.titel',kurz:[P+(hin(Z,B)?'t.e.hin':'t.e.'+Z.weg+(x.ers?'.ers':'')),{ort:x.name||'?',zu:x.zu||'?'}],tafeln:T,wege:[]}}};

// ── Drei Hüllen ──
// Der gekaufte Kampf: Schickt der Spieler (oder Quintus) jemanden zu genau dieser Schule, hängt der Weltkern den Kauf selbst an. Hat der Spieler schon ein eigenes Angebot bezahlt, bleibt es dabei
function huelleKampf(){var F=hol('AT3FREMDARENA','fremdarena.js'),alt;if(!F||F._pm9)return;alt=F.befehl;F._pm9=1;F.befehl=function(z,art,w,tr){if(art==='fremdKampf'&&!tr&&w&&w.s!=null&&w.kf==null&&w.hf==null&&z&&z.pm){var kf=null;try{kf=WO().kauf(z,w)}catch(e){}if(kf)w=Object.assign({},w,{kf:kf})}return alt.call(F,z,art,w,tr)}}
function huelleKnopf(){var G=KE()&&KE().gliedVon('E24'),alt;if(!G||G._pm9)return;alt=G.zeile;G._pm9=1;G.zeile=function(z,c,s){var r=alt.call(G,z,c,s);if(r&&r.spieler)r.spieler={k:P+'dran.arena',wohin:'city:'+(c.k|0)};return r}}

// Schläft er heute auswärts, ist der Weg nicht hinfällig: Der Trupp versucht es drei Tage lang wieder (glied-maenner.js geduld). Nur an Kettenplätzen mit nachts:1, sonst verschwände ein Weg über Nacht aus dem Vortrag
function huelleNacht(){['E5','E6','E7'].forEach(function(id){var G=KE()&&KE().gliedVon(id),alt;if(!G||G._pm9)return;alt=G.geht;G._pm9=1;G.geht=function(z,c){var r=alt.call(G,z,c);return r==='away'&&c.nachts?'':r}})}

if(KE()){ALLE=[F3,F7,F8];ALLE.forEach(function(S){KE().strategie(S)});huelleKampf();huelleKnopf();huelleNacht()}
var API={AUS:AUS,S3:F3,S7:F7,S8:F8,_:{D:D,gebiet:gebiet,schulen:schulen,boss:boss,nachfrage:nachfrage,chance:chance}};
if(NODE)module.exports=API;root.AT3PMS3=API;
})(typeof self!=='undefined'?self:globalThis);
