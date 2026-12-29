// WAS DIE DATEI TUT: Fabians große Entscheidung „What Are We?“ (AT3 Schritt TS11a, TALENTSCOUT_FAHRPLAN.md, „Die Ausrichtung“): was für eine Schule das 30 Tage lang ist. Phase TS, Redner Fabian, meldet sich bei AT3KOMITEE an (komitee.js, Schnittstelle Teil 1). Weltkern, nichts zu sehen. „The Perfect Man“ kommt mit TS11b.
// Drei Wege: stars (sechs Talente, nur sie ziehen in fremde Arenen) · crowd (alle sind Verschleiß, dafür laufender Nachkauf) · bows (die besten Bogenarme werden Schützen; nur wenn das Bogenturnier Termine hat oder BOGEN_N Männer eine Bogen-Obergrenze ab BOGEN haben).
// Fabian schickt niemanden los. Er setzt nur Zeichen, Training, Lieblinge, Klasse und Waffenart und kauft. Quintus liest die Zeichen (saison.js: Talente nur mit guter Aussicht, Verschleiß immer), Numerius die Lieblinge (rangfolge.js: bestes Zeug zuerst).
// Umgesetzt wird nur über AT3SCOUTTUN.start (TS6) und die Befehle des Spiels: Schlösser, Trainingsbefehle, Zeichen und Lieblinge des Spielers bleiben, ebenso Männer von Quintus, im Bett, unterwegs. Wer gerade nicht geht, ist am nächsten halben Tag dran, es liegt nichts in der Warteliste.
// Verzicht (gilt, solange der Zettel hängt; Hüllen um die vorhandenen Dateien, ohne Ziel tun sie nichts):
//  stars: Nur die Sechs ziehen in fremde Arenen und Turniere (fremdKampf, trMeld, Quintus’ Pläne); jeder andere wird abgelehnt wie ein Beschäftigter. So bleiben zwei von drei Zügen meist leer. Bogenturniere und die eigene Arena sind nicht betroffen. Höchstens SECHS tragen von Fabian das Zeichen Talent oder Supertalent, auch über „Do all of it“; er kauft nur, wen er good bones nennt, und schlägt auch keinen anderen vor.
//  crowd: keine Lieblinge von ihm, kein Arztplan: tsKette und tsSchnitt lehnt der Weltkern ab, eine laufende Kette endet am Beginn (das steht auf dem Weg).
//  bows: Fabians Schützen gehen nie allein: fremdKampf mit einem Mann, Turniere Mann gegen Mann (Last Man Walking …) und Quintus’ Pläne dafür werden abgelehnt wie bei einem Beschäftigten. Bogenturniere und Dreierzüge gehen. Sie üben nur auf der Schießbahn.
// Gold: höchstens die Käufe, die auf dem Weg stehen, je PREIS. Erst kauft der vorhandene Befehl glaKauf (Kassenbuch: New men), dann trägt buche denselben Betrag für den Zettel ein (hin und her im selben Augenblick, am Kassenbuch vorbei). Bezahlt und gezählt wird einmal.
// Ende (fertig, Take it down, hinfällig): Training, Zeichen und Lieblinge von Fabian gehen zurück auf den Stand davor (ziel.d.m), auch bei Männern im Bett oder unterwegs. Klassen, Waffenart und Käufe bleiben. Übt gerade Quintus mit dem Mann (MA6), wird dessen gemerkter alter Befehl berichtigt.
// Zahlen: AT3SCOUTRAT.linie mit den eigenen geprüften Männern (nie „?“), je Weg ein Stück von rund 20 ms außerhalb der Aufrufe des Komitees, Tage 0 bis 30. EICH hängt die gemessene Abweichung an (tools/ts11-messen.cjs), Tote stehen als Spanne da. Alles OUR GUESS.
// Wann: ab MIN geprüften Männern, frühestens ERSTE Tage nach dem Komitee. Bleibt die Wahl GEDULD Tage liegen, zieht er sie zurück und fragt nach OWN Tagen wieder (es gibt keinen Weg „nichts tun“, sie hielte sonst alle anderen auf, wie The Season).
// ziel.d = {st: Arenastufe, an der gemessen wird, t: zuletzt gearbeiteter halber Tag, r: Runden darin, m:[[pid, Training davor, Zeichen davor, Liebling von uns]], L:[pid der Sechs oder der Schützen], k: Käufe, max, s: letzter Einkaufstag, w: Siegchance heute}. Unter 2.000 Zeichen.
// Nach jedem Laden holt das Komitee diese Datei erst um die erste Mitternacht: Dann ist noch nichts vorgerechnet, und der Vortrag rechnet einmal alle Wege am Stück (rund 60 ms in Node), sonst käme bei kurzen Sitzungen nie eine Frage.
// Kosten: ohne Ziel und ohne fällige Wahl ein Vergleich je 100 Ticks. Mit Ziel zweimal am Tag einmal über die Männer. Nichts wächst mit der Welt. Notausschalter ?ts=0 (Zeile), ?ts11=0: Thema weg, ein laufendes Ziel ruht, sein Verzicht auch.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,SUCH=root.location&&root.location.search||'',KO=root.AT3KOMITEE;if(!KO||/[?&]ts11=0(?![0-9])/.test(SUCH))return;
var ID='TS',THEMA='we',TAG=12000,HALBTAG=6000,MORGEN=1300,M31=2147483647,PREIS=100;
var TAGE=30,HALB=15,MIN=8,ERSTE=8,GEDULD=5,OWN=10,SECHS=6,SCHUETZEN=7,BOGEN=75,BOGEN_N=3,FRISCH=3,RUNDEN=3,MAXM=32,ZIEL=.4,STUFE0=2;      // Vorschläge (Regel 11)
var WEGE=['stars','crowd','bows'],KAUF={stars:[4,1],crowd:[14,2],bows:[5,1]};      // höchstens so viele Käufe, so viele am Tag
// Eingestellt an zehn Läufen über 30 Tage mit echten Kämpfen (tools/ts11-messen.cjs, 29.12.2026), noch ohne Gegenprobe: Siegchance mal c, Tote zwischen gerechnet mal t[0] und mal t[1], Preisgeld mal g
var EICH={stars:{c:1,t:[.4,1.2],g:1.7},crowd:{c:.6,t:[.8,2],g:1.4},bows:{c:1,t:[.2,1.2],g:1.8}};
function hol(name,pfad){if(root[name])return root[name];if(NODE)return require('../'+pfad);if(typeof root.importScripts==='function'){try{root.importScripts(pfad+SUCH)}catch(e){}}return root[name]||null}
function SC(){return hol('AT3SCOUT','talentscout.js')}
function TU(){return hol('AT3SCOUTTUN','scouttun.js')}
function GL(){return hol('AT3GLAD','gladiatoren.js')}
function AS(){return hol('AT3ASSESS','assessment.js')}
function KP(){return hol('L4KPLAN','ludus/kellerplan.js')}
function RT(){hol('AT3CHANCE','kampfchance.js');hol('AT3ARENASTUFE','arenastufe.js');KP();var S=SC();return S&&S.rat?S.rat():null}
function an(){var S=SC(),T=TU();return !!(S&&T&&!S.AUS&&!T.AUS&&RT())}
function heute(z){return Math.floor(z.tick/TAG)}
function pz(x){return Math.round(100*x)}
function mann(z,i){var p=z.gla&&z.gla.per[i];return p&&p.g&&p.g.stats&&!p.g.dead&&!(p.zustand&&p.zustand.tot)?p:null}
function lebende(z){return z.gla?Object.keys(z.gla.per).map(Number).filter(function(i){return mann(z,i)}).sort(function(a,b){return a-b}):[]}
function geprueft(z){var A=AS();return lebende(z).filter(function(i){try{return !A||!A.unbekannt||!A.unbekannt(z,i)}catch(e){return true}})}
function bogen(g){return g.caps&&g.caps.weapons&&+g.caps.weapons.bow||0}
function S(x){return JSON.stringify(x==null?null:x)}
function ziel(z){var L=z&&z.ko?z.ko.ziele:[];for(var i=0;i<L.length;i++)if(L[i].phase===ID&&L[i].thema===THEMA&&L[i].d)return L[i];return null}      // das echte Ziel, keine Kopie

// ══ Rechnen: je Aufruf höchstens ein Weg ══
var M={seed:null,W:{},k:'',s:4};
// Die Arenastufe, an der gemessen wird: die höchste, auf der die besten drei nach 30 Tagen Übung mindestens ZIEL gewinnen, sonst STUFE0. Auf einer zu leichten oder zu schweren Stufe sähen alle Wege gleich aus
function stufe(z){var k=kader(z),R,G,s;if(M.k===k)return M.s;R=RT();G=geprueft(z).map(function(i){var g=mann(z,i).g,h=R.geuebt(g,g.role||'Soldat',TAGE);return R.hebe(h,3,true)});M.k=k;M.s=STUFE0;for(s=5;s>STUFE0;s--)if(best3(R,G,s)>=ZIEL){M.s=s;break}return M.s}
function sig(x){return 1/(1+Math.exp(-x))}
function logit(p){p=Math.max(1e-6,Math.min(1-1e-6,p));return Math.log(p/(1-p))}
function kader(z){return geprueft(z).map(function(i){return i+(mann(z,i).g.role||'').charAt(0)}).join()}
var BT={s:null,d:0,n:0};
function bogenTage(z){var s=z.wg?z.wg.seed:0,t=heute(z),T;if(BT.s===s&&t>=BT.d&&t-BT.d<=FRISCH)return BT.n;BT={s:s,d:t,n:0};try{T=hol('AT3TERMINE','termine.js');if(T&&!T.AUS)BT.n=T.liste(z,t,TAGE).filter(function(e){return e.art==='archery'}).length}catch(e){}return BT.n}      // Bogenturniere der nächsten 30 Tage, höchstens alle drei Tage neu gefragt
function best3(R,gs,stufe){var L=gs.map(function(g){var c=R.chance([g],stufe);return c?c.sieg:0}).sort(function(a,b){return b-a}).slice(0,3);return L.length?L.reduce(function(a,b){return a+b},0)/L.length:0}
// Die drei Besten nach 30 Tagen Übung: jeder allein und zusammen als Zug (bei bows zwei Schützen hinter einem Vordermann)
function zug(R,gs,w,s){var A=R.AUSRICHTUNG[w],L=R.aufstellung(gs,w).filter(function(m){return m.kern}).map(function(m){var h=R.geuebt(m.g,m.klasse,TAGE),c;h.role=m.klasse;R.hebe(h,A.guete[0],w==='stars');c=R.chance([h],s);return{h:h,f:m.klasse==='Fernkämpfer',c:c?c.sieg:0}}).sort(function(a,b){return b.c-a.c});
 var Z=w==='bows'?L.filter(function(e){return e.f}).slice(0,2).concat(L.filter(function(e){return !e.f}).slice(0,1)):L.slice(0,3),c=Z.length===3?R.chance(Z.map(function(e){return e.h}),s):null,H=L.map(function(e){return e.h});return[Z.reduce(function(a,e){return a+e.c},0)/Math.max(1,Z.length),c?c.sieg:0,logit(best3(R,H,s))-logit(best3(R,H,4))]}
function rechne(z,w){var R=RT(),gs=geprueft(z).map(function(i){return mann(z,i).g}),l=R.linie(gs,w,TAGE),e=EICH[w],P=[],i,s=stufe(z),g=zug(R,gs,w,s),b;
 // scoutrat.js rechnet auf Stufe 4: auf die gezeigte Stufe umgelegt mit dem Abstand derselben drei Männer auf beiden Stufen. Am Tag 0 steht, was ist
 for(i=0;i<=TAGE;i+=5)P.push([i,i?pz(sig(logit(l.staerke[i][1])+g[2])*(1+(e.c-1)*i/TAGE)):pz(best3(R,gs,s)),Math.round(l.tote[i][1]*(e.t[0]+e.t[1])/2)]);
 var tot=l.tote[TAGE][1];b=R.bedarf(z,w,{verlust:tot*(e.t[0]+e.t[1])/2});
 return{s:s,P:P,tote:[Math.max(1,Math.round(tot*e.t[0])),Math.max(2,Math.round(tot*e.t[1]))],gold:Math.max(0,Math.round(l.gold*e.g/500)*500),kauf:Math.min(KAUF[w][0],b?b.neu:0),allein:pz(g[0]),drei:pz(g[1])}}
function gilt(z,w){var e=M.W[w];return e&&M.seed===(z.wg?z.wg.seed:0)&&e.k===kader(z)&&e.e.s===stufe(z)&&heute(z)-e.d<=FRISCH&&heute(z)>=e.d?e:null}
function fuelle(z,w){var s=z.wg?z.wg.seed:0;if(M.seed!==s)M={seed:s,W:{},k:'',s:4};return M.W[w]={k:kader(z),d:heute(z),e:rechne(z,w)}}
function alle(z){var L=WEGE.slice();if(!mitBogen(z))L.pop();return L}
function mitBogen(z){return geprueft(z).filter(function(i){return bogen(mann(z,i).g)>=BOGEN}).length>=BOGEN_N||bogenTage(z)>0}

// ══ Wann er fragt ══
function faellig(z){var K=z.ko,t=heute(z),zurueck=-1,offen=null;if(!K||t<K.seit+ERSTE-1||ziel(z)||K.zu[ID+':'+THEMA]>t+1||K.ziele.length>=KO.NAEGEL)return false;
 K.stapel.forEach(function(e){if(e.id===ID+':'+THEMA)offen=e});if(offen&&t-offen.tag>=GEDULD)return false;
 K.archiv.forEach(function(e){if(e.phase===ID&&e.thema===THEMA&&e.wie==='hinfaellig')zurueck=Math.max(zurueck,e.tag)});if(zurueck>=0&&t<zurueck+OWN)return false;
 return geprueft(z).length>=MIN&&an()}
function themen(z){var L=[],t=heute(z),Z=ziel(z),K=z.ko;if(Z&&Z.n===HALB)L.push({id:THEMA,art:'stand',rang:1,ziel:Z.id,titel:'ts.we.titel'});
 if(t>=K.seit+ERSTE&&faellig(z)&&(K.stapel.some(function(e){return e.id===ID+':'+THEMA})||M.seed===null||alle(z).every(function(w){return gilt(z,w)})))L.push({id:THEMA,art:'wahl',rang:3,titel:'ts.we.titel'});return L}

// ══ Vortrag ══
function po(k,n,e,ehr){return{k:'ts.we.'+k,n:n,e:e,ehr:ehr}}
function wahl(z){var W=alle(z),E={},n=lebende(z).length,bt=bogenTage(z);W.forEach(function(w){E[w]=(gilt(z,w)||fuelle(z,w)).e});
 function weg(w){var e=E[w],p=[e.kauf?po('p.kauf',e.kauf*PREIS,'gold','w'):po('p.kauf.0',0,'gold','w'),po('p.tote',e.tote[0],'men','s'),po('p.schlimm',e.tote[1],'men','s')],G=[po('g.'+w+'.'+e.s,w==='bows'?e.drei:e.P[e.P.length-1][1],'pct','s'),po('g.gold',e.gold,'gold','s')].concat(w==='bows'&&bt>1?[po('g.turnier',bt,'wert','w')]:[]),
   v={stars:[po('v.sechs',SECHS,'men','w'),po('v.koerper',0,'wert','w')],crowd:[po('v.stark',Math.max(0,E.stars.P[E.stars.P.length-1][1]-e.P[e.P.length-1][1]),'pct','s'),po('v.arzt',0,'wert','w')],bows:[po('v.allein',0,'wert','w'),po('v.klasse',0,'wert','w')]}[w];
  return{id:w,name:'ts.we.w.'+w,tage:TAGE,gewinn:G,preis:p,verzicht:v}}
 function linien(j){return[{k:'ts.we.w.stars',p:E.stars.P.map(function(p){return[p[0],p[j]]}),ehr:'s'},{k:'ts.we.w.crowd',p:E.crowd.P.map(function(p){return[p[0],p[j]]}),ehr:'s'}]}
 return{titel:'ts.we.titel',kurz:['ts.we.kurz'+(W.length>2?'':'.zwei'),{n:n}],
  tafeln:[{d:{art:'verlauf',titel:'ts.we.t1.'+E.stars.s,einheit:'pct',reihen:linien(1)},satz:['ts.we.s1',{}],zeig:0,rufe:[['synergus','ts.we.r1']]},
   {d:{art:'verlauf',titel:'ts.we.t2',einheit:'men',reihen:linien(2)},satz:['ts.we.s2',{}],zeig:1,rufe:[['bliss','ts.we.r2']]},
   {d:{art:'vergleich',titel:'ts.we.t3',einheit:'pct',namen:['ts.we.allein','ts.we.drei'],paare:W.map(function(w){return{k:'ts.we.w.'+w,vor:E[w].allein,nach:E[w].drei,ehr:'s'}})},satz:['ts.we.s3'+(W.length>2?'':'.zwei'),{s:E.stars.s}],zeig:W.length-1,rufe:[['greasepalm','ts.we.r3']]}],
  wege:W.map(weg)}}
function bericht(z,Z,ende){var s=ende&&Z.stand?Z.stand:stand(z,Z),w=s.wirkung,T0=[{d:{art:'vergleich',titel:'ts.we.b1',einheit:'pct',paare:[{k:w[0].k,vor:w[0].vor,nach:w[0].nach,ehr:'s'}]},satz:['ts.we.bs1',{s:Z.d&&Z.d.st||stufeVon(Z)}],zeig:0},
  {d:{art:'balken',titel:'ts.we.b2',einheit:'men',werte:[{k:'ts.we.gesagt',n:Z.preis[1].n,ehr:'s'},{k:'ts.we.schlimm',n:Z.preis[2].n,ehr:'s'},{k:'ts.we.tote',n:w[1].nach,ehr:'w'}]},satz:['ts.we.bs2',{}],zeig:2}];
 if(Z.lauf&&Z.lauf.p.length>=3)T0.push({d:{art:'verlauf',titel:'ts.we.b3',einheit:'pct',reihen:[{k:Z.lauf.k,p:Z.lauf.p,ehr:'s'}]},satz:['ts.we.bs3',{}],zeig:0});
 return{titel:'ts.we.titel',kurz:[ende?'ts.we.e.'+(w[0].nach>w[0].vor?'auf':'ab'):'ts.we.halb.'+Z.weg,{a:w[0].vor,b:w[0].nach,t:w[1].nach,n:Math.max(0,Z.tage-Z.n)}],tafeln:T0,wege:[]}}
function stufeVon(Z){return +String(Z.gewinn[0].k).slice(-1)||4}      // die Chronik behält ziel.d nicht, der Weg nennt die Stufe
function vortrag(z,t){if(t.art==='wahl')return wahl(z);var Z=KO.ziel(z,t.ziel);if(!Z)throw new Error('Ziel fehlt: '+t.ziel);return bericht(z,Z,t.art==='ende')}

// ══ Zettel ══
var B3={k:'',w:0};
function heuteBest(z,s){s=s||stufe(z);var k=(z.wg?z.wg.seed:0)+'|'+s+'|'+heute(z)+'|'+z.gla.zaehler+'|'+kader(z);if(B3.k!==k){var R=RT();B3={k:k,w:R?pz(best3(R,geprueft(z).map(function(i){return mann(z,i).g}),s)):0}}return B3.w}
function tote(z,Z){return KO.tage(z,'dead',60).reduce(function(s,e){return e[0]>=Z.start?s+e[1]:s},0)}
function kurzName(p){return String(p.g.name||'?').split(' ')[0].slice(0,14)}
function stand(z,Z){var d=Z.d,L=lebende(z),w=d?d.w:heuteBest(z),r=Math.max(0,Z.tage-Z.n),k='ts.we.best',n=typeof Z.vor['ts.we.leute']==='number'?Z.vor['ts.we.leute']:L.length,F=[{art:'wert',id:'win',k:k}];
 if(d)d.L.filter(function(i){return mann(z,i)}).slice(0,3).forEach(function(i){F.push({art:'person',id:String(i),k:kurzName(mann(z,i))})});
 return{teil:Z.tage?Z.n/Z.tage:0,schritt:!d||!Z.n?['ts.we.st.start',{}]:r===1?['ts.we.st.letzt',{}]:d.k<d.max&&L.length<soll(Z.weg)?['ts.we.st.kauf',{n:r,a:d.k,b:d.max}]:['ts.we.st.'+Z.weg,{n:r,a:d.L.filter(function(i){return mann(z,i)}).length}],spieler:null,faeden:F,
  wirkung:[{k:k,vor:typeof Z.vor[k]==='number'?Z.vor[k]:w,nach:w,e:'pct',ehr:'s',quelle:'ts.we.q.best'},{k:'ts.we.tote',vor:0,nach:d?tote(z,Z):0,e:'men',ehr:'w',quelle:'ts.we.q.tote'},{k:'ts.we.leute',vor:n,nach:L.length,e:'men',ehr:'w',quelle:'ts.we.q.leute'},
   {k:'ts.we.gold',vor:0,nach:KO.gebucht(z,Z.id).aus,e:'gold',ehr:'b',quelle:'ts.we.q.mann'}]}}
function soll(w){var R=RT();return R?R.AUSRICHTUNG[w].soll:0}

// ══ Annehmen, Tag, Ende ══
function start(z,weg,Z){if(WEGE.indexOf(weg)<0||!an())return{ok:0,grund:'closed'};if(geprueft(z).length<3)return{ok:0,grund:'nobody'};
 Z.d={t:-1,r:0,m:[],L:[],k:0,max:Math.round(Z.preis[0].n/PREIS),s:-1,w:heuteBest(z),st:stufe(z)};return{ok:1}}      // die Männer stellt takt um, gleich beim nächsten Schlag
function tag(z,Z){if(!Z.d||!lebende(z).length)return'hinfaellig'}
function gemerkt(d,i){for(var j=0;j<d.m.length;j++)if(d.m[j][0]===i)return d.m[j];return null}
function eig(z,i){return z.ts&&z.ts.b&&z.ts.b[i]||{}}
function merk(z,i,k,v){var T=z.ts,B=T.b||(T.b={}),b=B[i]||{},n={},x;if(v==null||v===''||v===0)delete b[k];else b[k]=v;['waffe','klasse','tb','so','lieb'].forEach(function(f){if(b[f]!=null)n[f]=b[f]});for(x in n){B[i]=n;return}delete B[i];for(x in B)return;delete T.b}      // Form wie scouttun.js merk
function lieb(z,i,an_){var T=TU(),w=T.gehoert(z,i,'lieb');if(w==='spieler'||!!w===!!an_)return false;GL().befehl(z,'rangLieb',{pid:i,an:an_?1:0});var E=z.wk&&z.wk.gm;if(!!(E&&E.l&&E.l[i])!==!!an_||!z.ts)return false;merk(z,i,'lieb',an_?1:null);return true}
function ende(z,Z){var d=Z.d,T=TU(),K=KP(),n=0;if(!d||!z.gla||!T)return;
 d.m.forEach(function(e){var i=e[0],p=mann(z,i),b=eig(z,i),alt=e[1]||null,P;if(!p)return;
  if(b.tb&&S(b.tb)!==S(alt)){if(T.gehoert(z,i,'training')==='fabian'){var tb=K.befehl(p.tb,alt||[],Math.floor(z.tick/375)-1);if(tb)p.tb=tb;else delete p.tb;merk(z,i,'tb',alt);n++}
   else{P=(z.ma&&z.ma.plaene||[]).filter(function(q){return q.alt&&q.alt[i]&&S(q.alt[i].a)===S(b.tb)})[0];if(P){P.alt[i].a=(alt||[]).slice();merk(z,i,'tb',alt);n++}}}
  if(T.gehoert(z,i,'zeichen')==='fabian'&&(p.so||'')!==e[2]){if(e[2])p.so=e[2];else delete p.so;merk(z,i,'so',e[2]);n++}
  if(e[3]&&!(z.ts&&z.ts.kette&&z.ts.kette.pid===i)&&lieb(z,i,0))n++});if(n)z.gla.zaehler++}

// ══ Die Kleinarbeit, zweimal am Tag außerhalb der Aufrufe des Komitees ══
function rang(z,L){var R=RT(),W={};L.forEach(function(i){var g=mann(z,i).g,t=R.training(g,g.role||'Soldat',TAGE,4);W[i]=t?t.chance:0});return L.slice().sort(function(a,b){return W[b]-W[a]||a-b})}
function waehle(z,Z,L){var d=Z.d,T=TU(),da=d.L.filter(function(i){return L.indexOf(i)>=0}),n,K;
 if(Z.weg==='crowd')return[];
 if(Z.weg==='stars'){da=da.filter(function(i){return T.gehoert(z,i,'zeichen')!=='spieler'||mann(z,i).so!=='muell'});if(da.length<SECHS)da=da.concat(rang(z,L.filter(function(i){return da.indexOf(i)<0&&!(T.gehoert(z,i,'zeichen')==='spieler'&&mann(z,i).so==='muell')})).slice(0,SECHS-da.length));return da}
 n=Math.min(SCHUETZEN,Math.floor(L.length*SCHUETZEN/10));if(da.length>=n)return da;
 K=L.filter(function(i){if(da.indexOf(i)>=0)return false;if(mann(z,i).g.role==='Fernkämpfer')return true;var o=T.liste(z,[{id:i,art:'klasse',nach:'Fernkämpfer'}])[0];return !!o&&(o.geht===1||o.wartet===1)}).sort(function(a,b){return bogen(mann(z,b).g)-bogen(mann(z,a).g)||a-b});
 return da.concat(K.slice(0,n-da.length))}
function zeilen(z,Z,L){var R=RT(),d=Z.d,A=[];
 L.forEach(function(i){var p=mann(z,i),g=p.g,dr=d.L.indexOf(i)>=0,t;
  if(Z.weg==='bows'&&dr){if(g.role!=='Fernkämpfer')A.push({id:i,art:'klasse',nach:'Fernkämpfer'});if(!/^(bow|crossbow)$/.test(eig(z,i).waffe||''))A.push({id:i,art:'waffe',nach:'bow'});A.push({id:i,art:'training',nach:['range']})}
  if(Z.weg==='stars'&&dr&&(t=R.training(g,g.role||'Soldat',10))&&t.bereiche.length)A.push({id:i,art:'training',nach:t.bereiche.slice(0,2)});
  A.push({id:i,art:'zeichen',nach:dr?'talent':'muell'})});
 return A}
function arbeite(z,Z){var d=Z.d,T=TU(),h=Math.floor((z.tick-MORGEN)/HALBTAG),L,A,i;if(d.t!==h){d.t=h;d.r=0;d.w=heuteBest(z,d.st);z.ko.n++}if(d.r>=RUNDEN)return;
 if(z.ts&&z.ts.u&&!/^we/.test(z.ts.u.q))return;      // der Spieler hat gerade eine Liste bestätigt: erst läuft sein Undo ab
 d.r++;L=geprueft(z);d.m=d.m.filter(function(e){return mann(z,e[0])});d.L=waehle(z,Z,L);
 if(Z.weg==='crowd'){if(z.ts&&z.ts.kette)echt.befehl.call(T,z,'tsKetteAb',{q:z.ts.kette.q});L.forEach(function(i){if(T.gehoert(z,i,'lieb')==='fabian')lieb(z,i,0)})}
 A=T.liste(z,zeilen(z,Z,L).slice(0,40)).concat(T.liste(z,zeilen(z,Z,L).slice(40,80)),T.liste(z,zeilen(z,Z,L).slice(80,120))).filter(function(o){return o.geht===1});
 function platz(i){var e=gemerkt(d,i),b=eig(z,i);if(e||d.m.length>=MAXM)return e;e=[i,b.tb||0,T.gehoert(z,i,'zeichen')==='fabian'?b.so:'',0];d.m.push(e);return e}
 A=A.filter(function(o){return o.art==='klasse'||o.art==='waffe'||platz(o.id)}).slice(0,40);
 if(A.length)T.start(z,{q:('we'+Z.id+'x'+z.tick).slice(0,24),zeilen:A.map(function(o){return{id:o.id,art:o.art,nach:o.nach}}),ziel:Z.id});
 if(Z.weg==='stars')for(i=0;i<d.L.length;i++)if(T.gehoert(z,d.L[i],'lieb')===null){var e=platz(d.L[i]);if(e&&lieb(z,d.L[i],1))e[3]=1}
 if(!A.length)d.r=RUNDEN;z.ko.n++}
function kaufe(z,Z){var d=Z.d,a=z.gla,t=heute(z),n=KAUF[Z.weg][1],K,i,j,g,b;if(d.s===t||d.k>=d.max||!a.platz||a.tag!==t||!Array.isArray(a.lot)||!a.lot.length||z.tick%TAG<MORGEN)return;d.s=t;
 if(lebende(z).length>=soll(Z.weg))return;K=(SC().blick(z).markt||{}).kand||[];
 function wort(i){return K[i]&&K[i].wort}
 var R=[0,1,2,3,4].filter(function(i){return a.lot[i]&&(Z.weg==='stars'?wort(i)==='good':wort(i)==='hard'||wort(i)==='no'||wort(i)==='good')}).sort(function(x,y){var o=Z.weg==='crowd'?{no:0,hard:1,good:2}:{good:0,hard:1,no:2};return o[wort(x)]-o[wort(y)]||x-y});      // die Masse nimmt, was sonst keiner nimmt
 for(j=0;j<R.length&&n>0&&d.k<d.max&&lebende(z).length<soll(Z.weg);j++){b=z.bau;if(!b||b.gold<PREIS)return;i=Object.keys(a.per).length;g=b.gold;GL().befehl(z,'glaKauf',{i:R[j],tag:t});if(Object.keys(a.per).length<=i||b.gold!==g-PREIS)return;
  b.gold+=PREIS;if(!(KO.buche.ohne||KO.buche)(z,Z.id,'mann'+(d.k+1),-PREIS,'ts.we.q.mann'))b.gold-=PREIS;d.k++;n--;z.ko.n++}}

// ══ Der Verzicht: dünne Hüllen, ohne laufendes Ziel ändern sie nichts ══
var echt={};
function weg(z){var Z=z&&z.ko?ziel(z):null;return Z&&an()?Z.weg:''}
function gutZeile(z,r){var Z=ziel(z),w=Z.weg,dr=Z.d.L.indexOf(r.id)>=0,k;if(r.art==='zeichen'&&(r.nach==='talent'||r.nach==='super'))return w==='stars'?dr:w!=='crowd';
 if(r.art==='kauf'&&w==='stars'){k=((SC().blick(z).markt||{}).kand||[])[r.nach&&r.nach.i];return !!k&&k.wort==='good'}
 if(w==='bows'&&dr&&(r.art==='training'&&S(r.nach)!=='["range"]'||r.art==='klasse'&&r.nach!=='Fernkämpfer'))return false;return true}
// Darf dieser Zug nicht fort? stars: einer ist keiner der Sechs. bows: ein Schütze in einem Zug unter min Mann
function bleibt(z,ids,min){var g=weg(z),Z=g&&ziel(z);if(!Array.isArray(ids)||g!=='stars'&&(g!=='bows'||ids.length>=min))return false;return ids.some(function(w){return(Z.d.L.indexOf(+String(w).replace(/^m:/,''))>=0)===(g==='bows')})}
function um(X,name,f){if(!X||typeof X[name]!=='function'||X[name].ts11)return;var alt=X[name];X[name]=function(){return f.call(X,alt,arguments)};X[name].ts11=1;for(var k in alt)if(k!=='ts11')X[name][k]=alt[k];return alt}
function sperre(name,art,min){um(root[name]||(NODE&&hol(name,name==='AT3FREMDARENA'?'fremdarena.js':'arenaturnier.js')),'befehl',function(alt,A){var z=A[0],w=A[2];if(A[1]===art&&w&&bleibt(z,w.ids,min)){A=[].slice.call(A);A[2]=Object.assign({},w,{ids:w.ids.map(function(){return M31})})}return alt.apply(this,A)})}      // niemand heißt M31: es kommt die vorhandene Antwort „nobody“
function huellen(z){var T=TU(),E;echt.befehl=echt.befehl||T.befehl;
 um(T,'befehl',function(alt,A){var z=A[0],art=A[1],w=A[2],g=weg(z);if(g==='crowd'&&(art==='tsKette'||art==='tsSchnitt'))return;if(g&&art==='tsTun'&&w&&Array.isArray(w.zeilen)){var L=w.zeilen.filter(function(r){return gutZeile(z,r)});if(!L.length)return;w=Object.assign({},w,{zeilen:L})}return alt.call(this,z,art,w)});
 um(T,'auskunft',function(alt,A){var r=alt.apply(this,A);return A[1]&&A[1].was==='liste'&&Array.isArray(r)&&weg(A[0])?r.filter(function(o){return gutZeile(A[0],o)}):r});
 if(weg(z)==='crowd')return;sperre('AT3FREMDARENA','fremdKampf',2);sperre('AT3ARENATURNIER','trMeld',3);
 E=root.AT3EINSATZ||(NODE?hol('AT3EINSATZ','einsatz.js'):null);if(!E)return;
 um(E,'start',function(alt,A){var o=A[1];return o&&(/^TR:/.test(String(o.termin&&o.termin.id||o.termin||''))?bleibt(A[0],o.ids,3):!o.termin&&bleibt(A[0],o.ids,2))?{ok:0,grund:'busy',wer:o.ids[0]}:alt.apply(this,A)});
 um(E,'befehl',function(alt,A){var w=A[2];if(A[1]==='maPlan'&&w&&/^TR:/.test(String(w.termin))&&bleibt(A[0],w.ids,3)){A=[].slice.call(A);A[2]=Object.assign({},w,{ids:['m:'+M31]})}return alt.apply(this,A)})}

// ══ Takt: gleich nach dem Komitee, alle 100 Ticks ══
var geprueftTag='';
function takt(z){var Z=ziel(z),k,W;if(Z){if(!an())return;huellen(z);arbeite(z,Z);kaufe(z,Z);return}
 k=(z.wg?z.wg.seed:0)+'|'+heute(z)+'|'+z.gla.zaehler;if(geprueftTag===k)return;if(!faellig(z)){geprueftTag=k;return}
 W=alle(z).filter(function(w){return !gilt(z,w)||M.W[w].d<heute(z)}).sort(function(a,b){return(gilt(z,a)?M.W[a].d:-1)-(gilt(z,b)?M.W[b].d:-1)});if(W.length)fuelle(z,W[0]);else geprueftTag=k}      // ein Weg je Schlag, der älteste zuerst
(function(){var alt=KO.schritt;KO.schritt=function(z){var r=alt.apply(KO,arguments);if(z&&z.ko&&z.gla)try{takt(z)}catch(x){if(root.console)root.console.warn('TS11:',x)}return r};})();

KO.melde({id:ID,themen:themen,vortrag:vortrag,start:start,tag:tag,stand:stand,ende:ende});
var P={WEGE:WEGE,EICH:EICH,KAUF:KAUF,SECHS:SECHS,MIN:MIN,ERSTE:ERSTE,GEDULD:GEDULD,OWN:OWN,ziel:ziel,rechne:rechne,faellig:faellig,takt:takt,geprueft:geprueft,best:heuteBest};if(NODE)module.exports=P;root.AT3KOTS=P;
})(typeof self!=='undefined'?self:globalThis);
