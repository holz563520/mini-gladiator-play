// WAS DIE DATEI TUT: Die große Entscheidung „Make Him a Master“ (AT3 Schritt BS12, BOGENTURNIER_FAHRPLAN.md): einen Schützen 30 Tage lang nur noch schießen lassen, zwei halb, oder keinen. Phase BS, Redner Quintus, meldet sich bei AT3KOMITEE an (komitee.js, Schnittstelle Teil 1). Weltkern, nichts zu sehen.
// Wege: „one-<pid>“ (Bereich range), „two-<pid>-<pid>“ (range und pit), „hobby“ (nichts tun, das Thema ruht 30 Tage). Die Kennung trägt die Männer: Angenommen wird nie ein anderer als der gezeigte. Kein Gold wird gebucht.
// Wer: geprüfte Fernkämpfer mit Bogen oder Armbrust, gesund, daheim, ohne Trainingsbefehl des Spielers, in keinem Ziel und keinem Plan. Zwei müssen taugen (nach 30 Tagen mindestens so gut wie der mittlere Gegner einer Stadt), der Beste muss noch LUFT Punkte lernen können.
//  Make Him Famous und dieses Ziel binden ihren Mann über AT3KOMITEE.binde, und beide fragen vorher gebunden: So nehmen sie nie denselben.
// Wann: OWN Tage nach der letzten Wahl, die Quintus in irgendeiner Phase bekam, dasselbe nach 30 (das hält komitee.js), nicht während The Season.
// Verlängern: Ist ein Ziel fertig, legt er höchstens NACH Tage lang dieselben Männer wieder vor, auch wenn sie kaum noch lernen (dann sagt er das). Jede Saison ist ein eigenes Ziel mit eigenem Vorher, ihre Nummer steht im Namen.
// BOOKED ist nur der Zielwert: was training.js diesen Männern an vollen Tagen unter unserem Befehl eingetragen hat (letzter und nachgeholt: lern), umgerechnet mit AT3BOGEN.zielwert. Gelesen im selben Takt (Hülle um AT3TRAINING.schritt).
//  Tage, an denen alle Bahnen besetzt waren und er in der Grube stand, zählen mit: Er war gebunden, und training.js hat es ihm eingetragen. Der Tag der Wahl zählt nicht. Der letzte Übungstag wird erst am Morgen nach dem Ende eingetragen und einmal in den Stand der Chronik nachgetragen (nt:1). Bester Apfel, Preisgeld und Federn sind MEASURED, aus z.bs.rek und z.bs.letzt.
// Schätzung: Lernkurve von training.js (zuwachs) mit gemessener Mühe je Tag (LERN, tools/bs12-messen.cjs), immer OUR GUESS. Auf dem Zettel steht sie gestrichelt hinter der Kurve (lauf.s, das liest komitee/wand.js).
// Gegner im Mittel je Stufe = Mitte von AT3BOGENFELD.BAND. Die Schautafel verlauf kennt keine Marken, darum stehen die drei Zahlen im Satz.
// Von selbst: üben, anmelden, losschicken, nur über AT3EINSATZ und nur zu Bogentreffen. Nie ein Träger, nie Bare Head, nie eine Leiter, nie „zusehen“ oder „nur Ergebnis“: das bleibt beim Spieler.
// Verzicht: Solange das Ziel läuft, lehnen Raubzug, Nachtarbeit, Arena und Gladiatorenturnier seine Männer ab wie jeden Beschäftigten, und die Apfelbude bietet sie nicht als Träger an (Hüllen um die vorhandenen Befehle).
// Eigener Befehl des Spielers: bleibt stehen, das Ziel wartet (Stand.spieler), bis der Mann wieder auf Auto ist. Ende (fertig, Take it down, hinfällig): unser Befehl geht auf Auto. Davor hatte keiner einen, also ist das genau der Stand davor.
// Tod, Verkauf: Ist keiner der Männer mehr da, endet das Ziel als „failed upwards“. Fällt bei zweien einer aus, läuft es mit dem anderen weiter.
// ziel.d = {m:[pid], nm:[Name], b:[Bereich], ab:[Abschnitt unseres Befehls je Mann], a:[Zielwert vorher], g:[gebuchter Zuwachs], t: letzter gezählter Übungstag, T: letzter Morgen, q: letztes Treffen, r Treffen, s Siege, p Gold, f Federn, h: bester Apfel vorher, z:{id, k, ort, tag, c Chance heute in Prozent}|null, k: 0 = bis zum Ende kein Treffen mehr}
// Kosten: einmal je Spieltag, themen und tag weit unter 1 ms, die Kandidaten am Morgen rund 0,2 ms (Node), nichts wächst mit der Welt. Alle Zahlen sind Vorschläge (Regel 11). Notausschalter ?bs12=0 (Thema weg, ein laufendes Ziel ruht), ?bs=0, ?ko=0.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,SUCH=root.location&&root.location.search||'',KO=root.AT3KOMITEE;if(!KO)return;
if(/[?&]bs12=0(?![0-9])/.test(SUCH))return;
var ID='BS',TH='master',TAG=12000,SLOT=375,TAGE=30,VOLL=29,HALB=15,OWN=10,NACH=10,LUFT=3,KOPFE=8,URTEIL=5,M31=2147483647;
var B={one:['range'],two:['range','pit']};
// Mühe je Tag und Wert in der Lernkurve von training.js (tools/bs12-messen.cjs)
var LERN={one:{precision:3.05,dexterity:1.67,strength:1.31,will:1.47,balance:.55,bow:2.89},two:{precision:2.74,dexterity:1.34,strength:.96,will:1.55,balance:.57,bow:2.47},auto:{precision:3.22,dexterity:.97,strength:.64,will:1.4,balance:.61,bow:2.12}};
function hol(name,pfad){if(root[name])return root[name];if(NODE)return require('../'+pfad);if(typeof root.importScripts==='function'){try{root.importScripts(pfad+SUCH)}catch(e){}}return root[name]||null}
function KP(){return hol('L4KPLAN','ludus/kellerplan.js')}
function BK(){return hol('AT3BOGEN','bogenkern.js')}
function BF(){return hol('AT3BOGENFELD','bogenfeld.js')}
function BT(){return hol('AT3BOGENTURNIER','bogenturnier.js')}
function EZ(){var E=hol('AT3EINSATZ','einsatz.js');return E&&!E.AUS?E:null}
function TR(){var t=hol('AT3TRAINING','training.js');if(t&&!t.bs12)lernHuelle(t);return t}
// Der Einsatzplaner übt mit unseren Männern, was sie ohnehin üben
function TE(){var X=hol('AT3TERMINE','termine.js');if(!X||X.AUS)return null;if(!X.bs12&&typeof X.ueben==='function'){var alt=X.ueben;X.bs12=1;
  X.ueben=function(z,t,w){var u=alt.apply(X,arguments),Z=u&&zielVon(z,+String(w).slice(2));if(Z){u.bereiche=Z.d.b.slice();u.satz='bs.ueben.range'}return u}}return X}
function an(){var T=TR(),S=BT();return !!(T&&!T.aus()&&!T.wirkAus()&&S&&!S.AUS&&BK()&&BF()&&TE()&&EZ()&&KP()&&!KP().ZU.range)}
function heute(z){return Math.floor(z.tick/TAG)}
function slot(z){return Math.floor(z.tick/SLOT)}
function rund(x,n){var f=Math.pow(10,n==null?1:n);return Math.round(x*f)/f}
function mann(z,pid){var p=z.gla&&z.gla.per[pid];return p&&p.g&&p.g.stats&&!p.g.dead&&!(p.zustand&&p.zustand.tot)?p:null}
function wert(g){return BK().zielwert(g).wert}
function gegner(){return[1,2,3].map(function(s){var b=BF().BAND[s];return Math.round((b[0]+b[1])/2)})}
function kurz(s){return String(s||'?').split(' ')[0].slice(0,14)}
function namen(z,L){var N=L.map(function(i){return kurz(mann(z,i).g.name)});return N.map(function(n,i){return N.indexOf(n)===N.lastIndexOf(n)?n:String(mann(z,L[i]).g.name).slice(0,20)})}
function pids(weg){var m=/^(one|two)-(\d+)(?:-(\d+))?$/.exec(String(weg));return m?[+m[2]].concat(m[3]?[+m[3]]:[]):[]}
function art(weg){return String(weg).split('-')[0]}
function laufend(z){return z&&z.ko?z.ko.ziele.filter(function(Z){return Z.phase===ID&&Z.thema===TH&&Z.d}):[]}
function zielVon(z,pid){return laufend(z).filter(function(Z){return Z.d.m.indexOf(+pid)>=0})[0]||null}

// ── Unser Trainingsbefehl: gilt ab dem laufenden Abschnitt, ein Befehl des Spielers danach immer erst ab dem nächsten (wie KO6) ──
function gilt(p){var t=p&&p.tb;return !t?[]:Array.isArray(t)?t:t.b||[]}
function unser(p,d,i){var t=p&&p.tb;return !!(t&&!Array.isArray(t)&&t.ab===d.ab[i]&&t.b&&t.b.join()===d.b.join())}
function eigen(p,d,i){return gilt(p).length>0&&!unser(p,d,i)}
function setze(z,p,b){var tb=KP().befehl(p.tb,b,slot(z)-1);if(tb)p.tb=tb;else delete p.tb;z.gla.zaehler++}
function uebe(z,d){d.m.forEach(function(pid,i){var p=mann(z,pid);if(p&&!gilt(p).length){setze(z,p,d.b);d.ab[i]=slot(z)}})}

// ── Was training.js eingetragen hat, als Zielwert ──
function ohne(g,L){var h=Object.assign({},g,{stats:Object.assign({},g.stats),mastery:Object.assign({},g.mastery)}),k;for(k in L){var q=k.split(':');if(q[0]==='stats')h.stats[q[1]]-=L[k];else if(q[0]==='weapons')h.mastery[q[1]]-=L[k]}return h}
function dazu(S,e,pid){(e.lern[pid]||[]).forEach(function(x){if(/^(stats|weapons):/.test(x[0])&&x[2]>x[1])S[x[0]]=(S[x[0]]||0)+x[2]-x[1]})}
function zuwachs(g,S){return wert(g)-wert(ohne(g,S))}
function zaehle(z,L){var K=z.ko;L=L.filter(function(e){return e&&e.lern});if(!K||!L.length)return;
 laufend(z).forEach(function(Z){var d=Z.d,N=L.filter(function(e){return e.tag>Z.start&&e.tag>d.t});if(!N.length)return;
  d.m.forEach(function(pid,i){var p=mann(z,pid),S={};if(!p||!unser(p,d,i))return;N.forEach(function(e){dazu(S,e,pid)});d.g[i]=rund(d.g[i]+zuwachs(p.g,S),4)});
  d.t=N.reduce(function(m,e){return Math.max(m,e.tag)},d.t);K.n++});
 // Der letzte Tag eines gerade fertigen Ziels: unseren Befehl erkennt man daran, dass er genau um Mitternacht endete
 K.chronik.forEach(function(Z){if(Z.phase!==ID||Z.nt||Z.wie!=='fertig'||!Z.stand)return;var e=L.filter(function(x){return x.tag===Z.ende-1})[0];if(!e)return;Z.nt=1;K.n++;
  pids(Z.weg).forEach(function(pid,i){var p=mann(z,pid),t=p&&p.tb,v=t&&t.v,w=Z.stand.wirkung[i],S={};if(!v||t.b||t.ab!==Z.ende*32||!v.b||v.b.join()!==B[art(Z.weg)].join()||!w||w.ehr!=='b')return;
   dazu(S,e,pid);w.nach=rund(w.nach+zuwachs(p.g,S));if(!i&&Z.lauf&&Z.lauf.p.length)Z.lauf.p[Z.lauf.p.length-1][1]=w.nach})})}
function lernHuelle(t){var alt=t.schritt;t.bs12=1;t.schritt=function(z){var v=z&&z.trn,e0=v&&v.erg,n0=v&&v.nach,r=alt.apply(this,arguments),n=z&&z.trn;
 if(n&&z.ko&&n.erg&&n.erg!==e0)try{zaehle(z,(n.nach!==n0&&n.nach||[]).concat([n.erg]))}catch(x){if(root.console)root.console.warn('BS12:',x)}return r}}

// ── Schätzung: Zielwert nach n Tagen, je Übungsweise ──
function prognose(g,n,wie){var C=g.caps,L=LERN[wie],T=TR(),w=g.enemyGear&&g.enemyGear.weapon&&g.enemyGear.weapon.def,h,k;if(!C||!(n>0))return wert(g);
 function auf(v,c,m){return typeof v==='number'&&c>v?v+T.zuwachs(v,c,m*n):v}h={stats:Object.assign({},g.stats),mastery:Object.assign({},g.mastery),enemyGear:g.enemyGear};
 for(k in L)if(k!=='bow')h.stats[k]=auf(h.stats[k],C.stats&&C.stats[k],L[k]);h.mastery[w]=auf(h.mastery[w],C.weapons&&C.weapons[w],L.bow);return wert(h)}

// ── Kandidaten ──
var MERK={k:'',z:null,e:null};
function letzte(z){var L=z.ko.chronik.filter(function(Z){return Z.phase===ID&&Z.thema===TH});return L[L.length-1]||null}
function saison(z,pid){return 1+z.ko.chronik.filter(function(Z){return Z.phase===ID&&Z.wie==='fertig'&&pids(Z.weg).indexOf(pid)>=0}).length}
function kandidaten(z){var k=[z.tick,z.gla.zaehler,z.ko.n,z.ma?z.ma.n:0].join();if(MERK.z===z&&MERK.k===k)return MERK.e;
 // Wer am Morgen vorgeschlagen wurde, bleibt es bis Mitternacht, solange er zu haben ist: Das Üben des Tags verschiebt nur die Zahlen
 if(FRUEH.z===z&&FRUEH.d===heute(z)&&FRUEH.e&&[FRUEH.e.a,FRUEH.e.b].every(function(m){var p=mann(z,m.pid);return p&&!p.ruht&&!p.tb&&BT().schuetze(p)&&!KO.gebunden(z,m.pid)})){
  var f=FRUEH.e,M=f.L.filter(function(m){return mann(z,m.pid)}).map(function(m){var g=mann(z,m.pid).g,w=BK().zielwert(g);return{pid:m.pid,g:g,heute:w.wert,grenze:w.grenze,one:prognose(g,VOLL,'one')}});MERK={k:k,z:z,e:{noch:f.noch,a:M[0],b:M[1],L:M}};return MERK.e}
 var A=hol('AT3ASSESS','assessment.js'),X=TE(),d=heute(z),stadt=gegner()[0],L=[],e=null,V=letzte(z),alt,a,b;
 Object.keys(z.gla.per).map(Number).sort(function(x,y){return x-y}).forEach(function(i){var p=mann(z,i);if(!p||!BT().schuetze(p)||p.ruht||p.tb||!p.g.caps||KO.gebunden(z,i)||A&&A.bekannt&&!A.bekannt(i,'kampfwert',z)||L.length>=KOPFE*2||!X.frei(z,'m:'+i,d,d+TAGE).ok)return;
  var w=BK().zielwert(p.g);L.push({pid:i,g:p.g,heute:w.wert,grenze:w.grenze,one:prognose(p.g,VOLL,'one')})});
 L=L.filter(function(m){return m.one>=stadt}).sort(function(x,y){return y.one-x.one||x.pid-y.pid}).slice(0,KOPFE);
 alt=V&&V.wie==='fertig'&&d<=V.ende+NACH?pids(V.weg):[];a=alt.length&&mann(z,alt[0]);
 if(a&&!gilt(a).length&&!KO.gebunden(z,alt[0])&&BT().schuetze(a)&&!L.some(function(m){return m.pid===alt[0]}))L=[];      // noch auf dem Heimweg, im Bett oder der alte Befehl läuft gerade aus: erst wird er gefragt, dann andere
 if(L.length>1){
  a=L.filter(function(m){return m.pid===alt[0]})[0];e={noch:a?1:0};if(!a)a=L.filter(function(m){return m.one-m.heute>=LUFT})[0];
  if(a){b=e.noch&&L.filter(function(m){return m!==a&&m.pid===alt[1]})[0]||L.filter(function(m){return m!==a})[0];e.a=a;e.b=b;e.L=[a,b].concat(L.filter(function(m){return m!==a&&m!==b})).slice(0,4);}else e=null}
 MERK={k:k,z:z,e:e};return e}
function dran(z){var t=heute(z),w=-1;if(z.ma&&z.ma.saison||laufend(z).length)return false;z.ko.archiv.forEach(function(e){if(e.figur==='synergus'&&e.art==='wahl'&&e.wie==='gewaehlt')w=Math.max(w,e.tag)});z.ko.chronik.concat(z.ko.ziele).forEach(function(Z){if(Z.figur==='synergus')w=Math.max(w,Z.start)});return w<0||t>=w+OWN}

// ── Themen: jeden Tag, solange sie gilt; Halbzeit einmal ──
function themen(z){var L=[];if(!z.gla||!z.ko)return L;laufend(z).forEach(function(Z){if(Z.n===HALB)L.push({id:TH,art:'stand',rang:1,ziel:Z.id,titel:'bs.km.titel'})});
 if(!L.length&&dran(z)&&!(z.ko.zu[ID+':'+TH]>heute(z))&&(FRUEH.z===z&&FRUEH.d===heute(z)?FRUEH.e:an()&&kandidaten(z)))L.push({id:TH,art:'wahl',rang:3,titel:'bs.km.titel'});return L}

// ── Der Vortrag ──
function po(k,n,e,ehr){return{k:'bs.km.'+k,n:n,e:e,ehr:ehr}}
function treffen(z,tage){return TE().liste(z,heute(z),tage).filter(function(t){return t.ph===ID&&t.los>=heute(z)})}
function zelle(z,k){var A=z.wg&&z.wg.ans;return A&&A.orte?A.orte[k]&0xffffff:null}
function kurve(z,m,wie){var P=[],t=heute(z),i;for(i=0;i<=TAGE;i+=3)P.push([t+i,rund(prognose(m.g,Math.max(0,i-1),wie))]);return P}
// Name eines Wegs: Hier geht kein Platzhalter, darum stehen diese Wörter in der Datei. Er ist zugleich die Überschrift des Zettels, die Saison steht darum vorn
var ROEMISCH=['','',' II',' III',' IV',' V',' VI'];
function wegName(w,N,nr){return((w==='one'?'One Master':'Two decent ones')+(ROEMISCH[nr]||(nr>1?' '+nr:''))+': '+N.join(' and ')).slice(0,70)}
function wahl(z){var E=kandidaten(z);if(!E)throw new Error('Make Him a Master: keine zwei Schützen');[E.a,E.b].forEach(function(m){m.two=prognose(m.g,VOLL,'two');m.auto=prognose(m.g,VOLL,'auto')});namen(z,E.L.map(function(m){return m.pid})).forEach(function(n,i){E.L[i].name=n});E.nr=E.noch?saison(z,E.a.pid):1;var a=E.a,b=E.b,G=gegner(),O=[],T,W;
 T=[{d:{art:'balken',titel:'bs.km.t1',einheit:'wert',werte:E.L.map(function(m){return{k:m.name,n:Math.round(m.heute),marke:Math.round(m.grenze),ehr:'w'}})},satz:['bs.km.s1',{a:a.name,n:Math.round(a.grenze)}],zeig:0,rufe:[['keeneye','bs.km.r1']]},
  {d:{art:'verlauf',titel:'bs.km.t2',einheit:'wert',reihen:[{k:'bs.km.l.one',p:kurve(z,a,'one'),ehr:'s'},{k:'bs.km.l.auto',p:kurve(z,a,'auto'),ehr:'s'}]},satz:['bs.km.s2',{a:G[0],b:G[1],c:G[2]}],zeig:0,rufe:[['bliss','bs.km.r2']]}];
 treffen(z,TAGE).forEach(function(t){var c=zelle(z,t.k);if(c!=null&&O.length<2)O.push({k:c,name:t.ort||'?',tag:t.tag})});
 if(O.length===2&&O[0].k!==O[1].k)T.push({d:{art:'karte',titel:'bs.km.t3',orte:O.map(function(o){return{k:o.k,name:o.name}}),wege:[[0,1]]},satz:['bs.km.s3',{a:O[0].name,s:O[0].tag,b:O[1].name,t:O[1].tag}],zeig:0,rufe:[['greasepalm','bs.km.r3']]});
 else if(O.length)T.push({d:{art:'karte',titel:'bs.km.t3',orte:[{k:O[0].k,name:O[0].name}],wege:[]},satz:['bs.km.s3.1',{a:O[0].name,s:O[0].tag}],zeig:0,rufe:[['greasepalm','bs.km.r3']]});
 W=[{id:'one-'+a.pid,name:wegName('one',[a.name],E.nr),tage:TAGE,gewinn:[po('g.aim',Math.round(a.one),'wert','s'),a.one-a.heute>=.5?po('g.plus',Math.round(a.one-a.heute),'wert','s'):po('g.voll',0,'wert','s'),po('g.wagen',0,'wert','w')],preis:[po('p.one',1,'men','w'),po('p.gold',0,'gold','w')],verzicht:[po('v.kampf',TAGE,'days','w'),po('v.rest',0,'wert','w')]},
  {id:'two-'+a.pid+'-'+b.pid,name:wegName('two',[a.name,b.name],E.noch&&pids(letzte(z).weg).length===2?E.nr:1),tage:TAGE,gewinn:[po('g.erster',Math.round(a.two),'wert','s'),po('g.zweiter',Math.round(b.two),'wert','s'),po('g.ersatz',0,'wert','w')],preis:[po('p.two',2,'men','w'),po('p.gold',0,'gold','w')],verzicht:[po('v.kampf2',TAGE,'days','w'),Math.round(a.one)>Math.round(a.two)?po('v.langsam',Math.round(a.one)-Math.round(a.two),'wert','s'):po('v.pit',0,'wert','w')]},
  {id:'hobby',name:'bs.km.w.hobby',tage:TAGE,gewinn:[po('g.hobby',0,'men','w'),po('g.allein',Math.round(a.auto),'wert','s')],preis:[po('p.hobby',0,'gold','w')],verzicht:[po('v.hobby',0,'wert','w'),po('v.ruhe',TAGE,'days','w')]}];
 return{titel:'bs.km.titel',kurz:E.noch?['bs.km.kurz.'+(a.one-a.heute>=LUFT?'noch':'voll'),{a:a.name,n:Math.round(a.heute),m:Math.round(a.one)}]:['bs.km.kurz',{a:a.name,b:b.name,n:Math.round(a.heute),m:Math.round(a.one)}],tafeln:T,wege:W}}

// ── Verzicht: Hüllen um die vorhandenen Befehle. Niemand heißt M31, die Antwort ist die vorhandene für Beschäftigte („nobody“) ──
function sperre(name,pfad,befehl,tausch){var X=hol(name,pfad),alt;if(!X||typeof X.befehl!=='function')return;X.bs12=X.bs12||{};if(X.bs12[befehl])return;X.bs12[befehl]=1;alt=X.befehl;X.befehl=function(z,a,w){if(a===befehl&&w)w=tausch(z,w);var R=Array.prototype.slice.call(arguments);R[2]=w;return alt.apply(X,R)}}
function fern(z,w){return Array.isArray(w.ids)&&w.ids.some(function(i){return zielVon(z,i)})?Object.assign({},w,{ids:w.ids.map(function(i){return zielVon(z,i)?M31:i})}):w}
function nurSchuetze(z,w){return Array.isArray(w.ids)&&w.ids.some(function(i){return zielVon(z,i)&&!(w.feld&&w.feld[i])})?fern(z,w):w}      // zum Bogentreffen darf er, aber nicht als Träger
function keinTraeger(z,w){return /^m:\d+$/.test(w.traeger)&&zielVon(z,+w.traeger.slice(2))?Object.assign({},w,{traeger:'m:'+M31}):w}
function sperren(){sperre('AT3RAUBZUG','raubzug.js','rzLos',fern);sperre('AT3NACHTZUG','nachtzug.js','naLos',fern);sperre('AT3FREMDARENA','fremdarena.js','fremdKampf',fern);sperre('AT3ARENATURNIER','arenaturnier.js','trMeld',fern);sperre('AT3BOGENTURNIER','bogenturnier.js','bsMeld',nurSchuetze);sperre('AT3BOGENTURNIER','bogenturnier.js','bsLeiter',keinTraeger);
 var S=BT(),alt;if(S&&!S.bs12.daten){S.bs12.daten=1;alt=S.daten;S.daten=function(z){var r=alt.apply(S,arguments),k;if(r&&r.traeger)for(k in r.traeger)r.traeger[k]=r.traeger[k].filter(function(t){return !/^m:/.test(t)||!zielVon(z,+t.slice(2))});return r}}}

// ── Der Morgen (Hülle um AT3KOMITEE.schritt, wie MA8b): in tag wäre Suchen und Anmelden zu teuer ──
function plaene(z,Z){var E=EZ();return E?E.liste(z).filter(function(p){return p.ziel===Z.id}):[]}
function morgen(z,Z){var d=Z.d,t=heute(z),E=EZ(),X=TE(),bis=t+Z.tage-Z.n,L,P,i,j,e,ids,V;d.T=t;z.ko.n++;if(!E||!X||!an())return;heimkehr(z,d);
 L=d.m.map(function(pid,i){return{pid:pid,i:i,p:mann(z,pid)}}).filter(function(m){return m.p});if(!L.length||L.some(function(m){return eigen(m.p,d,m.i)}))return strich(z,Z);uebe(z,d);
 P=plaene(z,Z);if(!P.length){d.z=null;d.k=0;ids=L.map(function(m){return'm:'+m.pid});V=ids.length>1?[ids,[ids[0]],[ids[1]]]:[ids];
  for(i=0,L=treffen(z,Math.min(TAGE,bis));i<L.length&&!P.length;i++){e=L[i];if(e.einlass||e.tag>=bis)continue;d.k=1;for(j=0;j<V.length&&!P.length;j++)if(E.start(z,{q:'bm'+Z.id+'x'+Z.start+'.'+t+'.'+e.tag+'.'+j,termin:e.id,ids:V[j],ersatz:[],ziel:Z.id}).ok){P=plaene(z,Z);d.z={id:e.id,k:e.k,ort:String(e.ort||'').slice(0,28),tag:e.tag,c:0}}}}
 if(d.z&&P.length&&P[0].zu==='vor'&&(e=X.termin(z,d.z.id))){d.z.k=e.k;d.z.ort=String(e.ort||'').slice(0,28);j=X.chance(z,e,P[0].ids,0);d.z.c=j.unbekannt?0:Math.round(100*j.sieg)}
 strich(z,Z)}
// Die gestrichelte Schätzung hinter der Kurve auf dem Zettel: vom gebuchten Wert heute bis zum letzten Tag
function strich(z,Z){var d=Z.d,p=mann(z,d.m[0]),n=Z.tage-Z.n,t=heute(z),w=rund(d.a[0]+d.g[0]),h,P=[];if(!Z.lauf)return;delete Z.lauf.s;if(!p||n<1)return;h=wert(p.g);[0,.25,.5,.75,1].forEach(function(f){var k=Math.round(n*f);if(!P.length||P[P.length-1][0]<t+k)P.push([t+k,rund(w+prognose(p.g,k,art(Z.weg))-h)])});Z.lauf.s=P}
function takt(z){var L=laufend(z);var C=letzte(z);if(C&&C.lauf&&C.lauf.s){delete C.lauf.s;z.ko.n++}if(!L.length)return;TR();TE();sperren();L.forEach(function(Z){if(Z.d.T!==heute(z))morgen(z,Z)})}
var FRUEH={z:null,d:-1,e:null};      // die Kandidaten einmal am Morgen, bevor das Komitee fragt (wie MA8b): themen findet die Antwort fertig
(function(){var alt=KO.schritt;KO.schritt=function(z){if(z&&z.gla&&z.ko&&z.ko.d!==heute(z))try{if(FRUEH.z!==z||FRUEH.d!==heute(z)){FRUEH.z=null;if(dran(z)&&!(z.ko.zu[ID+':'+TH]>heute(z))&&an())FRUEH={z:z,d:heute(z),e:kandidaten(z)}}}catch(x){}var r=alt.apply(KO,arguments);try{if(z&&z.ko&&z.gla)takt(z)}catch(x){if(root.console)root.console.warn('BS12:',x)}return r}})();
// Was unsere Männer heimbrachten, je Treffen genau einmal: Preis und Bude (von den Städten bezahlt) und gewonnene Federn
function heimkehr(z,d){var l=z.bs&&z.bs.letzt,k=l&&l.q+':'+l.tag,L;if(!l||k===d.q)return;d.q=k;L=l.E.filter(function(e){return e.f&&d.m.indexOf(e.pid)>=0});if(!L.length)return;d.r++;L.forEach(function(e){d.p+=e.g|0;if(e.p===1)d.s++;if(e.feder)d.f++})}
function apfel(z,L){var m=0;L.forEach(function(i){var r=z.bs&&z.bs.rek&&z.bs.rek[i];if(r)m=Math.max(m,r.s|0,r.st&&r.st[0]|0)});return m?BK().STEINE[m-1]:0}

// ── Start, Tag, Ende ──
function start(z,weg,Z){if(weg==='hobby')return{ok:1,ohne:1};if(!an())return{ok:0,grund:'closed'};if(z.ma&&z.ma.saison)return{ok:0,grund:'season'};var L=pids(weg),l=z.bs&&z.bs.letzt;
 if(!L.length||L.some(function(i){var p=mann(z,i);return !p||!BT().schuetze(p)})||KO.binde(z,Z.id,L).length!==L.length)return{ok:0,grund:'nobody'};
 var d=Z.d={m:L,nm:namen(z,L),b:B[art(weg)].slice(),ab:L.map(function(){return -1}),a:L.map(function(i){return rund(wert(mann(z,i).g))}),g:L.map(function(){return 0}),t:heute(z),T:-1,q:l?l.q+':'+l.tag:'',r:0,s:0,p:0,f:0,h:apfel(z,L),z:null};
 uebe(z,d);return{ok:1}}      // das erste Treffen belegt morgen() beim nächsten Schlag
function tag(z,Z){var d=Z.d;if(!d)return'hinfaellig';if(!an())throw new Error('Bogenturniere sind aus');heimkehr(z,d);if(!d.m.some(function(i){return mann(z,i)}))return'hinfaellig'}
function ende(z,Z){var d=Z.d,E=EZ();if(!d)return;if(E)plaene(z,Z).forEach(function(p){if(p.zu==='vor')E.ab(z,p.q)});d.m.forEach(function(pid,i){var p=mann(z,pid);if(p&&unser(p,d,i))setze(z,p,[])})}      // wer schon unterwegs ist, kommt normal heim

// ── Der Zettel ──
function leer(){return{teil:0,schritt:['bs.km.z.leer',{}],spieler:null,faeden:[],wirkung:[]}}
function satz(z,Z,d,da){var G=gegner(),p={a:G[0],b:G[1],c:G[2],h:da.map(function(i){return d.nm[i]}).join(' and ')},P=plaene(z,Z)[0];if(!da.length)return['bs.km.z.weg',{h:d.nm.join(' and ')}];if(d.T<0)return['bs.km.z.start',p];
 if(z.bs&&z.bs.t&&z.bs.t.st===1&&z.bs.t.E.some(function(e){return e.f&&d.m.indexOf(e.pid)>=0}))return['bs.km.z.wartet',{h:p.h,o:z.bs.t.ort}];      // er schießt erst, wenn der Spieler zusieht oder „nur Ergebnis“ sagt
 if(P&&P.zu!=='vor'&&d.z)return['bs.km.z.fort',Object.assign(p,{o:d.z.ort})];if(d.z)return['bs.km.z.plan',Object.assign(p,{o:d.z.ort,t:d.z.tag,n:d.z.c})];return[d.k===0?'bs.km.z.keins':'bs.km.z.uebt',p]}
function stand(z,Z){var d=Z.d,L=d?d.m:pids(Z.weg),two=L.length>1,W,F,da,eig=null;if(!L.length||!L.some(function(i){return d||mann(z,i)}))return leer();
 if(!d){if(!L.every(function(i){return mann(z,i)}))return leer();d={m:L,nm:namen(z,L),a:L.map(function(i){return rund(wert(mann(z,i).g))}),g:L.map(function(){return 0}),T:-1,p:0,f:0,h:apfel(z,L),z:null}}
 da=L.map(function(_,i){return i}).filter(function(i){return mann(z,L[i])});if(Z.d)da.forEach(function(i){if(eig==null&&eigen(mann(z,L[i]),d,i))eig=L[i]});
 W=L.map(function(_,i){return{k:two?d.nm[i]:'bs.km.k.aim',vor:d.a[i],nach:rund(d.a[i]+d.g[i]),e:'wert',ehr:'b',quelle:'bs.km.q.bahn'}});
 if(!two)W.push({k:'bs.km.k.apfel',vor:d.h,nach:Math.max(d.h,apfel(z,L)),e:'wert',ehr:'w',quelle:'bs.km.q.apfel'});
 W.push({k:'bs.km.k.gold',vor:0,nach:d.p,e:'gold',ehr:'w',quelle:'bs.km.q.gold'},{k:'bs.km.k.federn',vor:0,nach:d.f,e:'wert',ehr:'w',quelle:'bs.km.q.federn'});
 F=L.map(function(pid,i){return{art:'person',id:String(pid),k:d.nm[i]}});F.push({art:'wert',id:'aim',k:'bs.km.k.aim'});if(d.z&&d.z.ort)F.push({art:'stadt',id:String(d.z.k),k:d.z.ort});
 return{teil:Z.tage?Z.n/Z.tage:0,schritt:satz(z,Z,d,da),spieler:eig!=null?{k:'bs.km.eigen',wohin:'men:'+eig}:null,faeden:F,wirkung:W}}

// ── Halbzeit und Schluss ──
// Was Quintus beim Losschicken sagte, gegen das, was herauskam: über alle Ziele dieser Art (Akte des Einsatzplaners). Unter URTEIL Treffen kein Urteil
function treffer(z){var E=EZ(),r={n:0,gesagt:0,gew:0};if(!E||!E.akte)return r;z.ko.chronik.concat(z.ko.ziele).forEach(function(Z){var a=Z.phase===ID&&Z.thema===TH&&E.akte(z,Z.id);if(a){r.n+=a.n;r.gesagt+=a.gesagt;r.gew+=a.gew}});return r}
function bericht(z,Z,ende){var s=ende&&Z.stand?Z.stand:stand(z,Z),w=s.wirkung,N=pids(Z.weg).length,T=[],a=w[0],soll=Z.gewinn[0].n,gold=w[w.length-2],fe=w[w.length-1],u=treffer(z),name=s.faeden[0]?s.faeden[0].k:'?';if(!a)return{titel:'bs.km.titel',kurz:['bs.km.e.weg',{}],tafeln:[],wege:[]};
 var plus=rund(a.nach-a.vor),gesagt=rund(soll-a.vor),G=gegner();
 if(Z.lauf&&Z.lauf.p.length>=3)T.push({d:{art:'verlauf',titel:'bs.km.b1',einheit:'wert',reihen:[{k:'bs.km.l.ist',p:Z.lauf.p,ehr:'b'},{k:'bs.km.l.soll',p:[[Z.start,a.vor],[Z.start+Z.tage+Z.pause,soll]],ehr:'s'}]},satz:['bs.km.bs1',{h:name,a:G[0],b:G[1],c:G[2]}],zeig:0,rufe:[['keeneye','bs.km.r4']]});
 T.push({d:{art:'vergleich',titel:'bs.km.b2',einheit:'wert',paare:(N<2?[w[1],fe]:w.slice(0,2)).map(function(e){return{k:e.k,vor:e.vor,nach:e.nach,ehr:e.ehr}})},satz:N<2?['bs.km.bs2.one',{}]:['bs.km.bs2',{n:plus,m:gesagt}],zeig:0});
 T.push({d:{art:'balken',titel:'bs.km.b3',einheit:'gold',werte:[{k:'bs.km.k.gold',n:gold.nach,ehr:'w'}]},satz:u.n>=URTEIL?['bs.km.bs3.urteil',{n:u.n,s:rund(u.gesagt),g:u.gew}]:['bs.km.bs3',{n:u.n,f:fe.nach}],zeig:0,rufe:[['greasepalm','bs.km.r5']]});
 return{titel:'bs.km.titel',kurz:ende?['bs.km.e.'+(plus>=gesagt-1?'gut':'arm'),{h:name,n:plus,m:gesagt,g:gold.nach}]:['bs.km.halb',{h:name,n:plus,r:Math.max(0,Z.tage-Z.n)}],tafeln:T,wege:[]}}
function vortrag(z,t){if(t.art==='wahl')return wahl(z);var Z=KO.ziel(z,t.ziel);if(!Z)throw new Error('Ziel fehlt: '+t.ziel);return bericht(z,Z,t.art==='ende')}

KO.melde({id:ID,themen:themen,vortrag:vortrag,start:start,tag:tag,stand:stand,ende:ende});
var P={LERN:LERN,B:B,TAGE:TAGE,VOLL:VOLL,OWN:OWN,NACH:NACH,kandidaten:kandidaten,prognose:prognose,gegner:gegner,zielVon:zielVon,treffer:treffer};if(NODE)module.exports=P;root.AT3KOBS=P;
})(typeof self!=='undefined'?self:globalThis);
