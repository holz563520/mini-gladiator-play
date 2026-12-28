// WAS DIE DATEI TUT: Die Taschendiebe im Weltkern (AT3 Schritt TD1, TASCHENDIEB_FAHRPLAN.md): self.AT3DIEBE. Zwei Plätze am Fundbüro, Anweisung, Opferwahl, Buchung, Lernen, Prügel, Ruf, Finderlohn, Hehler. Nichts zu sehen.
// · Zuweisen: Befehle diebHin {platz: 0|1, pid} (besetzt: der alte geht), diebWeg {platz}, diebWie {platz, wie: easy|anyone|big}. Wer stiehlt, kämpft, reist, malt, schmiedet und trainiert nicht: schmied.js hilft/hilfAm
//   fragen stiehlt/stiehltAm. Tod oder Verkauf gibt den Platz frei, Verletzte ruhen (der Platz bleibt). Der erste Dieb legt den leeren Markt an, sonst käme niemand.
// · Griff: höchstens fünf je Platz und Tag, von 7 bis 19 Uhr. Zur vollen Stunde steht alles fest (Opfer, Ausgang, Beute, Tick t), gebucht wird genau einmal bei Tick t (b: 1). Vorher ist keine Münze bewegt.
//   Ist der Dieb dann fort oder verletzt oder das Opfer nicht mehr da, fällt der Griff weg (zahl.ab), auch dann ist nichts bewegt.
// · Opfer: echte Leute, die am Markt stehen, je Besuch höchstens ein Griff. Schaulustige jederzeit. Käufer erst nach der letzten vollen Stunde ihres Besuchs: Stände, Köpfe, Kleinkram und Maler verkaufen nur zur vollen
//   Stunde, sie können also nichts mehr verlieren. Eine Münze bleibt ihnen für den Barden. Wer etwas bestellt hat (marktgerede.js), und was der Maler zurückgelegt hat, ist tabu.
// · Abgelenkt (lage) ist jemand nur, wenn es dazu wirklich etwas gibt: Der Barde singt, ein Maler malt, Köpfe hängen aus. 'feilschen' kommt nicht vor, weil Käufer dann noch nicht dran sind.
// · Gold: Beutel des Opfers (marktreise.js bestohlen) → Kasse z.bau.gold im selben Zug. weg = [[Ort, Person, Gold]] zieht dasselbe Gold daheim ab. Gegenstand: Regal R (zwölf Fächer) → Hehler (ab 19 Uhr alles von
//   gestern und älter, bei vollem Regal sofort das älteste) oder für Finderlohn zurück an den Besitzer (lt = Tick, lohn = Gold, steht mit dem Griff fest; ist er dann fort, bleibt das Stück im Regal).
// · Immer gilt: n − 1 = ok + leer + entwischt + erwischt + ab + offene Griffe · zahl.ding = hehl + heim + Regal · erl = gGriff + gLohn + gHehl · Summe weg = gGriff + gLohn (bis MAX_WEG Bestohlene).
// · Erwischt: blaue Flecken (training.js blau), Bett bis zum Ende des Tags und 1 bis 3 ganze Tage (krankenhaus.js buche, Art 'beating'). Nur wer den Dieb bemerkt, erzählt es daheim
//   (marktgerede.js rufDieb, eigener Anteil ruf {Ort:[Wert, Tag]}): Er zählt beim angezeigten Ruf und für Schaulustige, nicht für Käufer, damit die eigenen Stände nichts verlieren.
// Können g.dieb (Zehntel) ab dem ersten Zuweisen. Lernen zählt r.gv hoch, damit eine ältere Abschrift (Heilung, Eingriff) nichts Gelerntes überschreibt. Am Mann dst = [von, bis], Spieltage als Dieb nach dem Zurückholen.
// Spielstand z.td (optional): {v, n, P:[{pid, ab, wie, d, n}], G:[Griff, höchstens 24], R:[Fundstück], alb:{Ding:[Name, Tag]}, weg, tag, vor (gestern), b (Besuche, die schon dran waren), zahl, erl, ruf}. P.d und P.n = Tag und
//   Griffe des Platzes. Griff {nr, t, pid, platz, besuch, ort, person, name, was, gold, ding, chance, seed, wie, lage, helfer, tage, b}. Fundstück {nr (des Griffs), ding, wert, ort, pid, name, besuch, tag, t, lt, lohn}.
//   tag = {d, n, gold, lohn, pr, ok, leer, ent, ding, hehl (Gold)}: Zahlen für den Tagesbericht (TD7).
// Kerne: nur Weltkern. Kosten: alle 10 Ticks ein Blick auf höchstens 36 Einträge, die Opferwahl einmal je Spielstunde. Kein Math.random, eigener Strom aus dem Seed. Rechnung diebregeln.js, Zahlen daten/diebe.json (td1).
// Notausschalter ?td=0, ?td0=0 und ?td1=0: Die Diebe gehen ihren normalen Tag, Können, Regal und offene Zahlen bleiben gespeichert.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',MOD={};
function mod(g,f){if(root[g])return root[g];if(MOD[g])return MOD[g];try{if(NODE)return MOD[g]=require('./'+f);if(typeof root.importScripts==='function'){root.importScripts(f+Q);return root[g]||null}}catch(e){if(root.console)console.warn('Pickpockets:',f,e)}return null}
function DR(){return mod('AT3DIEBREGELN','diebregeln.js')}
function MR(){var m=mod('AT3MARKTREISE','marktreise.js');return m&&!m.AUS?m:null}
function SMI(){return mod('AT3SCHMIED','schmied.js')}
function STD(){var s=mod('AT3STAND','waffenstand.js');return s&&!s.AUS?s:null}
function MGR(){var m=mod('AT3MARKTGEREDE','marktgerede.js');return m&&!m.AUS?m:null}
function KH(){return mod('AT3KH','krankenhaus.js')}
function TRA(){return mod('AT3TRAINING','training.js')}
function ASS(){return mod('AT3ASSESS','assessment.js')}
function BAU(){return mod('AT3BAU','bau.js')}
var AUS=/[?&]td[01]?=0(?![0-9])/.test(Q);
var V=1,TAG=12000,STUNDE=500,TAKT=10,M31=2147483647,FACH=12,MAXG=24,MAX_WEG=2000,SW0=1000000000,WIE=['easy','anyone','big'],WAS=['ok','leer','entwischt','erwischt'];

function kopie(x){return JSON.parse(JSON.stringify(x))}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'?s.slice(0,n):''}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function tagVon(z){return Math.floor(z.tick/TAG)}
function strom(z,a,b){var h=mix(((z.wg?z.wg.seed:z.seed)>>>0)^0x54443131^mix(Math.imul(a+1,0x9e3779b1)^Math.imul(b+1,0x85ebca6b)))|0;return function(){h=h+0x6D2B79F5|0;var t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function tagNeu(d){return{d:d,n:0,gold:0,lohn:0,pr:0,ok:0,leer:0,ent:0,ding:0,hehl:0}}
function platzNeu(){return{pid:0,ab:0,wie:'anyone',d:-1,n:0}}
function zahlNeu(){return{ok:0,leer:0,entwischt:0,erwischt:0,ab:0,ding:0,hehl:0,heim:0,gGriff:0,gLohn:0,gHehl:0}}
function neu(){return{v:V,n:1,P:[platzNeu(),platzNeu()],G:[],R:[],alb:{},weg:[],tag:tagNeu(-1),vor:null,b:[],zahl:zahlNeu(),erl:0,ruf:{},z:0}}
function Z(){try{return DR().D().td1}catch(e){if(root.console)console.warn('Pickpockets:',e);return null}}      // die Zahlen lädt diebregeln.js beim ersten Zugriff

// ── Wer stiehlt? ──
function mann(z,pid){var r=z.gla&&z.gla.per[pid];return r&&r.g&&!r.g.dead&&!(r.zustand&&r.zustand.tot)?r:null}
function stiehlt(z,pid){var T=z&&z.td;if(AUS||!T)return false;pid=+pid;return pid>0&&(T.P[0].pid===pid||T.P[1].pid===pid)&&!!mann(z,pid)}
// War er am Spieltag d Dieb? (training.js rechnet den Vortag nach)
function stiehltAm(z,pid,d){if(AUS||!z.td||!z.gla)return false;pid=+pid;var r=z.gla.per[pid],t=r&&r.dst;return !!t&&d>=t[0]&&d<=t[1]||stiehlt(z,pid)&&z.td.P.some(function(s){return s.pid===pid&&s.ab<=d})}
function hindert(z,pid){var S=SMI();return S?S.hindert(z,pid):'closed'}
function liegt(z,pid){var k=KH();return hindert(z,pid)==='hurt'||!!k&&k.imBett(z,pid)>=0}
function geaendert(z){z.td.z++;z.gla.zaehler=(z.gla.zaehler|0)+1}
function weglassen(z,ja){var T=z.td,n=T.G.length;T.G=T.G.filter(function(g){return g.b||!ja(g)});T.zahl.ab+=n-T.G.length}      // offene Griffe, noch ist nichts bewegt
function frei(z,i){var s=z.td.P[i],r=z.gla.per[s.pid],d=tagVon(z);weglassen(z,function(g){return g.platz===i});if(r)r.dst=[r.dst&&r.dst[1]>=s.ab?r.dst[0]:s.ab,d];s.pid=0;s.ab=0;s.wie='anyone';geaendert(z)}      // d und n bleiben: ein Tausch bringt keine neuen Griffe

// ── Befehle ──
var QNR=0;      // Quittung z.td.q = {n, art, platz, pid, ok, grund}, nicht im Spielstand
function okPlatz(w){return !!w&&(w.platz===0||w.platz===1)}
var ARTEN={diebHin:function(w){return okPlatz(w)&&G(w.pid,1,M31)},diebWeg:okPlatz,diebWie:function(w){return okPlatz(w)&&WIE.indexOf(w.wie)>=0}};
function befehl(z,art,w){if(AUS||!z.gla||!z.gla.platz)return;var T=z.td||(z.td=neu()),s=T.P[w.platz],pid=art==='diebHin'?w.pid:s.pid,e='';
 if(art==='diebWeg'){if(s.pid)frei(z,w.platz);else e='empty'}
 else if(art==='diebWie'){if(s.pid)s.wie=w.wie;else e='empty'}
 else if(!(e=z.smi&&Z()?hindert(z,w.pid):'closed')){      // ohne Schmied (z.smi) fragte niemand nach, ob er frei ist
  if(s.pid)frei(z,w.platz);var g=z.gla.per[w.pid].g;if(!(g.dieb>=10))g.dieb=DR().start(g);s.pid=w.pid;s.ab=tagVon(z);if(!z.wv&&STD())z.wv=STD().neu()}      // leerer Waffenstand: ohne ihn läuft im Weltkern kein Markt
 T.q={n:++QNR,art:art,platz:w.platz,pid:pid,ok:e?0:1,grund:e};geaendert(z)}

// ── Lernen ──
function lernt(r,was,u){var R=DR(),g=r.g,x;g.dieb=R.lerne(g.dieb>=10?g.dieb:R.start(g),was,g.stats?g.stats.dexterity:10,u);if(g.stats&&(x=R.uebt(g,was))>g.stats.dexterity)g.stats.dexterity=x;r.gv=(r.gv|0)+1}

// ── Opferwahl (zur vollen Stunde) ──
function vorrat(b){return b.sw?b.beutel:Math.max(0,b.beutel-1)}      // eine Münze für den Topf des Barden (BD6, nur Käufer)
function bestellt(z,b){return !!z.mg&&z.mg.B.some(function(o){return o.k===b.ort&&o.pid===b.pid&&(o.st===0||o.st===3)})}
function opfer(z,L,wie){var T=z.td,m=MR(),R=DR();return L.filter(function(b){return b.stand===1&&b.ab-30>z.tick+Z0.vor[0]&&(b.sw||b.ab<z.tick+STUNDE)&&T.b.indexOf(b.nr)<0&&R.nimmt(b,wie)&&m.amMarkt(z,b.nr)&&!bestellt(z,b)})}
function ablenkung(z){var L=[],d=tagVon(z);if(z.bd&&z.bd.L&&z.bd.L.length&&z.bd.still!==d)L.push('barde');if(z.ml&&z.ml.S.some(function(s){return !!s.auf}))L.push('maler');if(z.kpf&&z.kpf.L&&z.kpf.L.length)L.push('kopf');return L}
function lage(z,r){if(r()*100>=Z0.abgelenkt)return '';var L=ablenkung(z);return L.length?L[Math.floor(r()*L.length)]:''}
var Z0=null;
function plane(z,s,i,d,L){var T=z.td,O=opfer(z,L,s.wie);if(!O.length)return;var nr=T.n,r=strom(z,nr,1),b=O[Math.floor(r()*O.length)],la=lage(z,r),sd=Math.floor(r()*M31),bs=kopie(b);bs.beutel=vorrat(b);
 var e=DR().griff({werte:DR().werte(z.gla.per[s.pid].g),besucher:bs,lage:la,wie:s.wie,seed:sd});if(!e)return;
 var bis=Math.min(z.tick+Z0.vor[1],b.ab-30),t=z.tick+Z0.vor[0]+TAKT*Math.floor(r()*Math.floor((bis-z.tick-Z0.vor[0])/TAKT+1)),h=[];
 if(e.was==='erwischt')L.forEach(function(x){if(h.length<Z0.helfer&&x.nr!==b.nr&&x.stand===1&&x.ab>t+30&&r()<.5)h.push(x.nr)});      // wer gerade danebensteht, tritt höflich mit
 T.n++;s.n++;T.b.push(b.nr);T.G.push({nr:nr,t:t,pid:s.pid,platz:i,besuch:b.nr,ort:b.ort,person:b.pid,name:txt(b.name,80),was:e.was,gold:e.gold,ding:e.ding,chance:e.chance,seed:sd,wie:s.wie,lage:la,helfer:h,tage:e.tage,b:0});
 while(T.G.length>MAXG)T.G.shift();geaendert(z)}      // vorn stehen immer gebuchte: höchstens zwei sind offen

// ── Buchung ──
function heute(z){var T=z.td,d=tagVon(z);if(T.tag.d!==d){T.vor=T.tag.d>=0?T.tag:null;T.tag=tagNeu(d);T.z++}return T.tag}
// Die beiden einzigen Wege, auf denen Gold in die Kasse kommt: vom Besucher (er verliert es im selben Zug) und vom Hehler
function kasse(z,g){if(!z.bau)z.bau=BAU().neu();z.bau.gold+=g;z.bau.zaehler++;z.td.erl+=g}
function vomBesucher(z,besuch,ort,pid,g){var T=z.td,i;if(!g)return true;if(!MR()||!MR().bestohlen(z,besuch,g))return false;for(i=0;i<T.weg.length;i++)if(T.weg[i][0]===ort&&T.weg[i][1]===pid)break;
 if(i<T.weg.length)T.weg[i][2]+=g;else T.weg.push([ort,pid,g]);while(T.weg.length>MAX_WEG)T.weg.shift();kasse(z,g);return true}
function hehler(z,r){var T=z.td;T.R.splice(T.R.indexOf(r),1);kasse(z,r.wert);T.zahl.hehl++;T.zahl.gHehl+=r.wert;heute(z).hehl+=r.wert}
// Fundstück ins Regal. Etwa jeder Fünfte merkt es noch auf dem Platz und kauft es zurück
function fund(z,g){var T=z.td,x=DR().ding(g.ding),d=tagVon(z),r=strom(z,g.nr,2),m=MR(),b=m&&m.alleBesucher(z).filter(function(q){return q.nr===g.besuch})[0],e={nr:g.nr,ding:g.ding,wert:x?x.wert:1,ort:g.ort,pid:g.person,name:g.name,besuch:g.besuch,tag:d,t:g.t,lt:0,lohn:0};
 if(b&&r()*100<Z0.lohn.pct){var t=z.tick+Z0.lohn.nach[0]+TAKT*Math.floor(r()*((Z0.lohn.nach[1]-Z0.lohn.nach[0])/TAKT)),l=Math.min(vorrat(b),1+Math.floor(r()*(e.wert+1)));if(l>0&&t<b.ab-20){e.lt=t;e.lohn=l}}
 T.R.push(e);T.zahl.ding++;heute(z).ding++;if(!Object.prototype.hasOwnProperty.call(T.alb,g.ding))T.alb[g.ding]=[g.name,d];
 while(T.R.length>FACH)hehler(z,T.R.filter(function(q){return !q.lt})[0]||T.R[0])}
function pruegel(z,g,r){var t=TRA(),k=KH();if(t)t.blau(r,Z0.blau*g.tage);r.ruht=1;if(k)k.buche(z,{art:'beating',pids:[g.pid],tage:g.tage+1})}      // ruht gilt bis zum Ende der Bettruhe (glaHeil), wie nach einem Eingriff
function ruf(z,ort){var m=MGR();if(m)m.rufDieb(z,ort,Z0.ruf)}
function buche(z,g){var T=z.td,m=MR(),r=mann(z,g.pid),s=T.P[g.platz],H=T.zahl,t;function nein(){weglassen(z,function(q){return q===g});geaendert(z)}
 if(!r||!s||s.pid!==g.pid||liegt(z,g.pid)||z.tick-g.t>STUNDE||!m||!m.amMarkt(z,g.besuch)||!vomBesucher(z,g.besuch,g.ort,g.person,g.gold))return nein();
 g.b=1;t=heute(z);t.n++;H[g.was]++;H.gGriff+=g.gold;t.gold+=g.gold;if(g.was==='ok')t.ok++;else if(g.was==='leer')t.leer++;else if(g.was==='entwischt')t.ent++;else t.pr++;
 if(g.ding)fund(z,g);lernt(r,g.was,strom(z,g.nr,3)());if(g.was==='entwischt'||g.was==='erwischt')ruf(z,g.ort);if(g.was==='erwischt')pruegel(z,g,r);geaendert(z)}
function finderlohn(z,r){var T=z.td,m=MR();if(z.tick-r.lt>STUNDE||!m||!m.amMarkt(z,r.besuch)||!vomBesucher(z,r.besuch,r.ort,r.pid,r.lohn)){r.lt=0;r.lohn=0;geaendert(z);return}
 T.R.splice(T.R.indexOf(r),1);T.zahl.heim++;T.zahl.gLohn+=r.lohn;heute(z).lohn+=r.lohn;geaendert(z)}

// ── Alle 10 Ticks fällige Griffe und Finderlohn, zur vollen Stunde das Übrige (kern.js, nach allen Ständen und dem Maler) ──
function schritt(z){var T=z.td,i;if(AUS||!T||!z.gla||z.tick%TAKT||!(Z0=Z()))return;
 for(i=0;i<T.G.length;i++)if(!T.G[i].b&&T.G[i].t<=z.tick){buche(z,T.G[i]);i=-1}      // von vorn: die Liste kann kürzer geworden sein
 for(i=0;i<T.R.length;i++)if(T.R[i].lt&&T.R[i].lt<=z.tick){finderlohn(z,T.R[i]);i=-1}
 if(z.tick%STUNDE===0)stunde(z,T)}
function stunde(z,T){var d=tagVon(z),h=(z.tick%TAG)/STUNDE,O=Z0.offen,m=z.mr?MR():null,L=null;heute(z);
 T.P.forEach(function(s,i){if(!s.pid)return;var g=hindert(z,s.pid);if(!mann(z,s.pid)||g!=='stealing'&&g!=='hurt'){frei(z,i);return}      // tot, verkauft oder (nur nach ?td=0 möglich) inzwischen anders vergeben
  if(h<O[0]||h>=O[1]||liegt(z,s.pid))return;if(s.d!==d){s.d=d;s.n=0}
  if(m&&!L){L=m.alleBesucher(z);var da={};L.forEach(function(b){da[b.nr]=1});T.b=T.b.filter(function(n){return da[n]})}
  var gr=(typeof AT3MASSNAHMEN!=='undefined'?AT3MASSNAHMEN.hebel(z,'diebe.griffe',Z0.griffe):Z0.griffe);if(L&&s.n<gr&&strom(z,z.tick,10+i)()<(gr-s.n)/(O[1]-h))plane(z,s,i,d,L);      // FI7: die eine Zeile (Two more pockets)
  if(h===O[1]-1){var r=z.gla.per[s.pid],n=1+(s.ab<d?Z0.griffe-s.n:0),u=strom(z,z.tick,20+i);while(n-->0)lernt(r,'mantel',u());geaendert(z)}});      // Feierabend: einmal üben, dazu für jeden Griff, zu dem niemand da war
 if(h>=O[1])T.R.filter(function(r){return r.tag<d&&!r.lt}).forEach(function(r){hehler(z,r);geaendert(z)})}

// ── Für marktreise.js: was der Person daheim fehlt (gilt auch mit ?td=0, das Gold ist ja fort) ──
function fehlt(z,k,nr){var W=z.td&&z.td.weg||[];for(var i=0;i<W.length;i++)if(W[i][0]===k&&W[i][1]===nr)return W[i][2];return 0}

// ── Auskunft ──
function punkte(k){return Math.max(1,Math.min(100,Math.floor(k/10)))}
function platz(z,s,i){var r=s.pid&&mann(z,s.pid);if(!r)return{platz:i,pid:0,ab:0,wie:'anyone'};var k=Math.round(DR().werte(r.g).k*10);return{platz:i,pid:s.pid,ab:s.ab,wie:s.wie,name:txt(r.g.name,80),k:punkte(k),stufe:DR().stufe(k),n:s.d===tagVon(z)?s.n:0,ruht:liegt(z,s.pid)?1:0}}
// Kurze Meldung (at3:diebe) bei jeder Änderung: Plätze, Griffe (auch der nächste, b: 0), Regal, heute und gestern
function meld(z){var T=z&&z.td;if(AUS||!T||!z.gla)return null;return{z:T.z,P:T.P.map(function(s,i){return platz(z,s,i)}),G:T.G,R:T.R,tag:T.tag,vor:T.vor,alb:Object.keys(T.alb).length,erl:T.erl,q:T.q||null}}
// TD7: Aussicht je Anweisung {easy|anyone|big: [Chance, Prügelgefahr] in Prozent}: Mittel über alle, die er damit angeht (Wachsamkeit gleich verteilt), mit der Ablenkung, die es gerade wirklich gibt. Dieselbe Rechnung wie beim Griff
function aussicht(z,g){var R=DR(),D=R.D(),x=Z(),q=x&&ablenkung(z).length?x.abgelenkt/100:0,w=R.werte(g),o={};WIE.forEach(function(wie){var p=0,e=0,n=0;for(var a=D.wach.von;a<=Math.min(D.wach.bis,D.wie[wie].bis);a++){var u=R.chance(w,a,wie),v=R.chance(w,a-D.wach.abgelenkt,wie,'barde');p+=u.p*(1-q)+v.p*q;e+=u.erwischt*(1-q)+v.erwischt*q;n++}o[wie]=[p/n,e/n]});return o}
// Alles, auch vor dem ersten Dieb: dazu Sammelbuch und alle Männer, die Besten oben, Ungeprüfte unten ohne Zahlen, Grund falls gesperrt ('stealing' = ist schon einer)
function daten(z){if(AUS||!z||!z.gla||!DR())return null;var T=z.td,r=T?meld(z):{z:0,P:[platz(z,platzNeu(),0),platz(z,platzNeu(),1)],G:[],R:[],tag:tagNeu(tagVon(z)),vor:null,erl:0,q:null},A=ASS();r.alb=T?T.alb:{};r.zahl=T?T.zahl:zahlNeu();r.leute=[];
 for(var p in z.gla.per){var e=mann(z,+p);if(!e)continue;var w=DR().werte(e.g),b=!A||!A.bekannt||A.bekannt(+p,'stats:dexterity',z);r.leute.push({pid:+p,name:txt(e.g.name,80),bekannt:b?1:0,k:b?punkte(Math.round(w.k*10)):null,geschick:b?Math.round(e.g.stats&&e.g.stats.dexterity||0):null,hp:e.hp==null?100:e.hp,grund:z.smi?hindert(z,+p):'closed'})}
 r.griffe=Z()?Z().griffe:0;r.P.forEach(function(s){var l=s.pid&&r.leute.filter(function(l){return l.pid===s.pid})[0];if(l&&l.bekannt)s.aus=aussicht(z,z.gla.per[s.pid].g)});      // Ungeprüfte ohne Zahlen
 r.leute.sort(function(a,b){return b.bekannt-a.bekannt||(b.k|0)-(a.k|0)||(b.geschick|0)-(a.geschick|0)||a.pid-b.pid});return kopie(r)}

// ── Fingerabdruck und Spielstand ──
function hash(s){var h=0x811c9dc5;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);return h|0}
function gehe(o,f){if(o==null)f(-1);else if(typeof o==='object'){if(Array.isArray(o)){f(o.length);o.forEach(function(x){gehe(x,f)})}else Object.keys(o).sort().forEach(function(k){f(hash(k));gehe(o[k],f)})}else if(G(o,-M31,M31))f(o);else f(hash(String(o)))}
function abdruck(z,f){f(-9201);gehe(stand(z.td),f);if(z.gla)Object.keys(z.gla.per).map(Number).sort(function(a,b){return a-b}).forEach(function(p){var r=z.gla.per[p];if(r&&r.g&&r.g.dieb){f(p);f(r.g.dieb)}if(r&&r.dst){f(r.dst[0]);f(r.dst[1])}})}
function stand(T){return kopie({v:V,n:T.n,P:T.P,G:T.G,R:T.R,alb:T.alb,weg:T.weg,tag:T.tag,vor:T.vor,b:T.b,zahl:T.zahl,erl:T.erl,ruf:T.ruf})}
function okGriff(g,n){return !!g&&typeof g==='object'&&G(g.nr,1,n-1)&&G(g.t,0,M31)&&G(g.pid,1,M31)&&(g.platz===0||g.platz===1)&&G(g.besuch,1,M31)&&G(g.ort,0,32767)&&G(g.person,1,M31)&&typeof g.name==='string'&&WAS.indexOf(g.was)>=0&&G(g.gold,0,1000)&&(g.ding===null||!!DR().ding(g.ding))&&
 G(g.chance,0,100)&&G(g.seed,0,M31)&&WIE.indexOf(g.wie)>=0&&typeof g.lage==='string'&&Array.isArray(g.helfer)&&g.helfer.length<=8&&g.helfer.every(function(h){return G(h,1,M31)})&&G(g.tage,0,3)&&(g.b===0||g.b===1)&&(g.was==='ok'||!g.gold&&!g.ding)&&(g.was==='erwischt'?g.tage>0:!g.tage)}
function okFund(r,n){return !!r&&typeof r==='object'&&G(r.nr,1,n-1)&&!!DR().ding(r.ding)&&G(r.wert,1,1000)&&G(r.ort,0,32767)&&G(r.pid,1,M31)&&typeof r.name==='string'&&G(r.besuch,1,M31)&&G(r.tag,0,M31)&&G(r.t,0,M31)&&G(r.lt,0,M31)&&G(r.lohn,0,1000)&&(r.lt>0)===(r.lohn>0)}
function okTag(t){if(!t||typeof t!=='object'||!G(t.d,-1,M31))return null;var x=tagNeu(t.d);for(var k in x)if(G(t[k],0,M31))x[k]=t[k];return x}
// Kaputte Einträge fallen einzeln weg, das Spiel lädt immer. Jeden Griff und jedes Fundstück gibt es nur einmal; was gebucht ist (b: 1), wird nie noch einmal gebucht
function ausStand(d){if(!d||typeof d!=='object'||d.v!==V||!G(d.n,1,M31)||!Array.isArray(d.P))return null;var T=neu(),da={},k;T.n=d.n;function einmal(L,ok,max){var X={},A=[];(Array.isArray(L)?L:[]).forEach(function(e){if(ok(e,d.n)&&!X[e.nr]){X[e.nr]=1;A.push(kopie(e))}});return A.slice(-max)}
 [0,1].forEach(function(i){var s=d.P[i],t=T.P[i];if(!s||typeof s!=='object')return;if(G(s.d,-1,M31)&&G(s.n,0,100)){t.d=s.d;t.n=s.n}if(!G(s.pid,1,M31)||!G(s.ab,0,M31)||da[s.pid])return;da[s.pid]=1;t.pid=s.pid;t.ab=s.ab;if(WIE.indexOf(s.wie)>=0)t.wie=s.wie});
 T.G=einmal(d.G,okGriff,MAXG);T.R=einmal(d.R,okFund,FACH);if(d.alb&&typeof d.alb==='object'&&!Array.isArray(d.alb))for(k in d.alb){var e=d.alb[k];if(DR().ding(k)&&Array.isArray(e)&&typeof e[0]==='string'&&G(e[1],0,M31))T.alb[k]=[e[0].slice(0,80),e[1]]}
 var W={};(Array.isArray(d.weg)?d.weg:[]).slice(-MAX_WEG).forEach(function(e){if(Array.isArray(e)&&G(e[0],0,32767)&&G(e[1],1,M31)&&G(e[2],1,M31)&&!W[e[0]+':'+e[1]]){W[e[0]+':'+e[1]]=1;T.weg.push([e[0],e[1],e[2]])}});
 T.tag=okTag(d.tag)||T.tag;T.vor=okTag(d.vor);if(Array.isArray(d.b))T.b=d.b.filter(function(n){return G(n,1,M31)}).slice(-400);if(d.zahl&&typeof d.zahl==='object')for(k in T.zahl)if(G(d.zahl[k],0,1e15))T.zahl[k]=d.zahl[k];if(G(d.erl,0,1e15))T.erl=d.erl;
 if(d.ruf&&typeof d.ruf==='object')for(k in d.ruf)if(/^\d+$/.test(k)&&Array.isArray(d.ruf[k])&&G(d.ruf[k][0],-60,60)&&G(d.ruf[k][1],0,M31))T.ruf[k]=[d.ruf[k][0],d.ruf[k][1]];return T}

var P={WIE:WIE,ARTEN:ARTEN,neu:neu,stiehlt:stiehlt,stiehltAm:stiehltAm,befehl:befehl,schritt:schritt,fehlt:fehlt,meld:meld,daten:daten,abdruck:abdruck,stand:stand,ausStand:ausStand,_fund:function(z,g){Z0=Z();fund(z,g)},get AUS(){return AUS},aus:function(v){AUS=!!v}};
if(NODE)module.exports=P;else root.AT3DIEBE=P;
})(typeof self!=='undefined'?self:this);
