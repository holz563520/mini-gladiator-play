// WAS DIE DATEI TUT: Übungskämpfe im Trainingskeller (LUDUSBAU_FAHRPLAN.md, Schritt LB1a). Weltkern: wer am Vortag laut Tagesplan (ludus/plan.js) im Trainingskeller
// oder beim Sparren war, kämpft nach dem Tageswechsel paarweise echte 1.0-Kämpfe ohne Bildschirm (kampfkern.js KK.uebung) auf isolierten Kopien; übernommen wird nur das Gelernte.
// Ablauf: Erst wenn die tägliche Heilung des neuen Tags übernommen ist (gladiatoren.js a.hl), damit sie das Gelernte nicht überschreibt. Dann startet der Weltkern einen eigenen
// Kampfkern (Worker im Worker), schickt die Trainierenden, holt die Paare in Häppchen (höchstens UEB.budget ms je Häppchen, dazwischen UEB.pause ms Ruhe) und beendet den Kern danach.
// Das Ergebnis wird am nächsten Schritt im Takt eingetragen: je Wert vorher → nachher (Zuwachs aus dem Kampf × Faktor auf den heutigen Wert, höchstens bis zur Obergrenze),
// Datenstand gv + 1, Marke trt (Trainingstag) am Gladiator, damit nach dem Laden nichts doppelt trainiert. Verletzungen, Erschöpfung, Ausrüstung, Ruhm und der Spielzufall bleiben unverändert.
// Für den Tagesbericht (LB2): AT3TRAINING.letzter(z) → {tag, kaempfe:[{a, b, nur, sieger, punkte, zeit}], lern:{pid:[[pfad, vorher, nachher] …]}, kw:{pid}, ms} (nur im Speicher).
// Empfehlungen ohne Rückfrage (Regel 11, Thomas stellt ein): Faktor 0,5, Übungskampf höchstens 60 Kampfsekunden auf dem kleinen 1.0-Feld der Lektionen, eigene Ausrüstung
// (1.0 kennt keine Holzwaffen; Schäden verfallen mit der Kopie), Punktsieg nach Gesundheit, wenn keiner fällt.
// Kerne: Weltkern nur Liste, Paare und Eintragen (einmal je Spieltag, Mikrosekunden); gerechnet wird im eigenen Kampfkern, der Hauptkern rechnet nichts. Nichts wächst mit der Welt.
// Notausschalter ?lb1a=0 (oder ?lb=0): kein Training, alles wie vorher.
// LB1b Schießübung: Wer trainiert hat und Bogen oder Armbrust trägt, schießt danach noch einen Köcher (höchstens UEB.sek Kampfsekunden) auf eine Übungsfigur, die stillsteht,
// nichts abwehrt und sich nie verletzt. Es sind echte 1.0-Schüsse (unverändertes updateActor, stepProjectiles und hit aus sim.js) auf einer isolierten Kopie; übernommen wird nur, was learn()
// dabei gibt (Waffenführung, Präzision, Geschick, Arme …), mal Faktor, ohne das Rundum-Training nach einem Kampf. Gerechnet wird im selben eigenen Kern: Der Worker lädt diese Datei,
// sie holt kampfkern.js dazu und beantwortet zusätzlich den Auftrag 'schiessen'. Fällt das Schießen aus, zählen die Übungskämpfe trotzdem.
// Für LB2: letzter(z).schiessen → [{pid, waffe:'bow'|'crossbow', schuesse, treffer, zeit, lern:{pfad:[vorher, nachher]}}]; letzter(z).lern enthält Kampf und Schießen zusammen, je Wert eine Zeile.
// Notausschalter nur für das Schießen: ?lb1b=0.
// UG2a Blaue Flecken (UNTERGRUND_FAHRPLAN.md): Ein Übungskampf kostet je nach eingesteckten Treffern 1 bis BLAU.max Gesundheit, den Verlierer mehr als den Sieger, nie unter BLAU.grenze (75).
// Eigene kleine Regel statt 1.0-Schaden: gesunde Körperteile verlieren gleichmäßig je höchstens BLAU.teil Punkte, die 1.0-Heilung gibt jedem Teil über Nacht 9 zurück,
// also bleibt nie etwas übrig. Verletzte Teile (unter 90, Bruch, innere Verletzung, Blutung) bleiben verschont und heilen ungestört. Nie Blut, Bruch, Verlust oder Tod, Ausrüstung bleibt heil.
// Eingetragen wird nach dem Lernen; der nächste Übungskampf beginnt nach der nächsten Heilung, das Gelernte ist darum dasselbe wie ohne. Beim Zusatzkampf (nur) zählt es nur für den, der auch lernt.
// Am Gladiator: bl = verlorene Gesundheit des letzten Trainings (optional). Für den Bericht: letzter(z).blau → [[pid, verlust]]. Notausschalter ?ug2a=0 (oder ?ug=0).
// UG2b Trainingseffekt nach Aktivität: Die Übungskämpfe (und bei Bogenträgern die Schießübung) bestimmen weiter, wie viel jemand am Tag lernt, die besuchten Bereiche (ludus/kellerplan.js tag,
// dieselbe Verteilung wie unten im Bild) bestimmen, was. Getrennt für Grundwerte, Manöver und Körper: jeder Abschnitt zählt gleich viel; Grube = wie der Kampf; sonst WIRK.ziel (75 %) auf die
// Werte des Bereichs, der Rest wie der Kampf. Hat ein Bereich in einer Gruppe keine Werte (Kraftkammer: keine Manöver), bleibt sein Anteil dort wie der Kampf. Nahe an der Obergrenze lernt man
// langsamer (1.0-Kurve hoch .65); was im Bereich nicht mehr geht, verteilt sich wie der Kampf, die Tagesmenge bleibt also gleich. Bänke zählen nicht mit, wer nur sitzt, lernt fast nichts.
// Waffenführung zählt extra: aus dem Kampf wie bisher, dazu Haupuppen (eigene Nahkampfwaffe, Grube halb so viel) und Schießbahn (eigener Bogen: echte Schießübung LB1b mal Anteil der Abschnitte,
// sonst eigene Wurfwaffe oder Leihwaffe der Bahn). Für den Bericht: letzter(z).bereiche → {pid:{bereich:abschnitte}}, letzter(z).befehl → [pid] auf Befehl. Am Gladiator: ks (kellerplan.js merke).
// Notausschalter ?ug2b=0 (oder ?ug=0): alles wie LB1a/LB1b.
// UG8: Dauert die Rechnung länger als ein Spieltag (viele Gladiatoren, langsames Gerät, dreifaches Tempo), fällt kein Training mehr aus: Die verpassten Tage bekommen dasselbe Kampfergebnis noch
// einmal, verteilt nach den Bereichen des jeweiligen Tags, ohne blaue Flecken (nachgeholt(z) → Ergebnisse je Tag für den Bericht). Notausschalter ?ug8=0 (oder ?ug=0): wie vorher.
// NA5 (NACHTARBEIT_FAHRPLAN.md): Wer in der Nachtschule war, lernt dort nachtlernen.js tag; alles andere sinkt an dem Tag um genau diesen Anteil. Für den Bericht: letzter(z).nacht → {pid:{s, l, k, f}} (nur, wenn es etwas gab).
(function(root){
'use strict';
function SMH(z,id,d){var S=z.smi&&(root.AT3SCHMIED||(typeof module!=='undefined'&&module.exports?require('./schmied.js'):null));return !!S&&S.hilfAm(z,id,d)}      // WS9b: wer Grom in der Schmiede hilft, trainiert an diesem Tag nicht
var Q=(root.location&&root.location.search)||'',AUS=/[?&](lb|lb1a)=0\b/.test(Q),SAUS=/[?&]lb1b=0\b/.test(Q),BAUS=/[?&](ug|ug2a)=0\b/.test(Q),WAUS=/[?&](ug|ug2b)=0\b/.test(Q),U8AUS=/[?&](ug|ug8)=0\b/.test(Q),TAG=12000,MTAG=1440,SLOT=45;
var UEB={faktor:.5,sek:60,budget:2000,pause:3000,alle:100,viele:16,kurz:800,abKerne:6,nach:7};
var BLAU={frei:20,je:8,max:8,mehr:1,grenze:75,teil:8,ab:90};      // Vorschläge (Regel 11): bis 20 Treffer 1 Punkt, je 8 weitere ein Punkt mehr, der Verlierer einen dazu
var WIRK={ziel:.75,bank:.1,nah:1.7,fern:{bow:1.7,crossbow:1.1,net:1.7,javelin:1.7,throwaxe:1.7}};      // Vorschläge (Regel 11): Waffenführung je ganzem Tag im Bereich, gemessen an LB1b
function KPLAN(){if(root.L4KPLAN)return root.L4KPLAN;if(typeof module!=='undefined'&&module.exports)return require('./ludus/kellerplan.js');
 if(PLAN()&&typeof root.importScripts==='function'){try{root.importScripts('ludus/kellerplan.js'+Q)}catch(e){if(root.console)root.console.warn('Training areas:',e)}}return root.L4KPLAN||null}
function NACHT(){if(root.AT3NACHTLERNEN)return root.AT3NACHTLERNEN;if(typeof module!=='undefined'&&module.exports)return require('./nachtlernen.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('nachtlernen.js'+Q)}catch(e){if(root.console)root.console.warn('Night school:',e)}}return root.AT3NACHTLERNEN||null}      // NA5
function PLAN(){if(root.L4PLAN)return root.L4PLAN;if(typeof module!=='undefined'&&module.exports)return require('./ludus/plan.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('ludus/plan.js'+Q)}catch(e){}}return root.L4PLAN||null}
function tag(z){return Math.floor(z.tick/TAG)}
function seedVon(z){return z.wg?z.wg.seed|0:0}
function zustand(r){var g=r.g;return{hp:r.hp==null?100:r.hp,ruht:r.ruht|0,alter:g.age|0,talent:g.potential==null?null:Math.round(g.potential)}}

function RUHE(z,id,d){var k=root.AT3KH||(typeof module!=='undefined'&&module.exports?require('./krankenhaus.js'):null);return !!k&&k.bettruhe(z,id,d)>0}      // KH3: lag an diesem Tag nach einem Eingriff im Bett
function FUH(){return root.AT3FUHREN||(typeof module!=='undefined'&&module.exports?require('./fuhren.js'):null)}      // MV2: wer an diesem Tag einen Karren gezogen hat (fut = letzter solcher Tag), trainiert nicht
// Wer hat am Spieltag d trainiert? Tagesplan wie auf dem Spielfeld (L4PLAN.alle über alle 32 Abschnitte): Keller oder Sparren mit Partner, nicht schwer verletzt.
function wer(z,d){var a=z.gla,P=PLAN();if(!a||!P)return[];var L=[],id;
 for(id in a.per){var r=a.per[id];if(!r||!r.g||r.g.dead||(r.zustand&&r.zustand.tot)||SMH(z,+id,d))continue;L.push({id:+id,z:zustand(r)})}
 if(!L.length)return[];var n={},s,i,seed=seedVon(z);
 for(s=0;s<MTAG/SLOT;s++){var R=P.alle(seed,L,d*MTAG+s*SLOT);for(i=0;i<L.length;i++){var l=R[L[i].id];if(l&&(l.tat==='keller'||l.tat==='sparren'))n[L[i].id]=(n[L[i].id]|0)+1}}
 return L.filter(function(e){var r=a.per[e.id];return n[e.id]&&!e.z.ruht&&!RUHE(z,e.id,d)&&!(r.trt>=d)&&!(r.fut>=d)&&!(z.fu&&FUH()&&FUH().weg(z,e.id))}).map(function(e){return e.id}).sort(function(x,y){return x-y})}

// Wer trägt Bogen oder Armbrust? (1.0: nur Fernkämpfer dürfen damit schießen, data.js allowedRanged)
function bogen(g){var w=g&&g.role==='Fernkämpfer'&&g.enemyGear&&g.enemyGear.weapon;return !!w&&(w.def==='bow'||w.def==='crossbow')}

// ---------- LB1b Schießkern (läuft im eigenen Kampfkern, braucht die geladenen 1.0-Dateien) ----------
// wunsch {seed, faktor, sek, budget (ms), gs:[{pid, g}], ab} → {ab (nächster Schütze), erg:[{pid, waffe, schuesse, treffer, zeit, lern:{pfad:[vorher, nachher, obergrenze]}, caps}], ms}
function schiessen(w){var KK=root.AT3Kampfkern;KK.uebung({gs:[]});      // bereitet den Kampfkern vor, ohne zu kämpfen
 var M=root.MG,S=M.s,now=function(){return(root.performance||Date).now()},t0=now(),alt={rng:S.rng,battle:S.battle,zufall:Math.random,ua:M.updateActor},gs=w.gs||[],erg=[],ab=Math.max(0,w.ab|0),bis=w.bis==null?gs.length:Math.min(gs.length,w.bis|0),
  f=Math.max(0,Math.min(1,w.faktor==null?UEB.faktor:+w.faktor)),sek=Math.max(5,+w.sek||UEB.sek),budget=w.budget==null?UEB.budget:+w.budget;
 try{for(;ab<bis;ab++){if(erg.length&&now()-t0>budget)break;erg.push(koecher(gs[ab],f,sek,((w.seed>>>0)^Math.imul(ab+1,0x9e3779b1))>>>0,M,S,KK,alt.ua))}
  return{ab:ab,erg:erg,ms:Math.round((now()-t0)*10)/10}}
 finally{M.updateActor=alt.ua;Math.random=alt.zufall;S.rng=alt.rng;S.battle=alt.battle;S.records=[];S.inventory=[];leer(M)}}
function leer(M){M.shots.forEach(function(p){p.active=false});M.stains=[];M.limbs=[];M.swings=[];M.floaters=[];M.shake=0}
// Übungsfigur: Kopie ohne Ausrüstung und ohne Abwehr; die Körperteile halten alles aus
function figur(g){g=JSON.parse(JSON.stringify(g));g.id='uebungsfigur';g.role='Soldat';g.enemyGear={weapon:null,secondary:null,shield:null,armor:{}};g.blood=100;g.fatigue=0;g.dead=false;
 ['agility','reflex','block'].forEach(function(k){if(g.stats[k]!=null)g.stats[k]=0});for(var k in g.moves)g.moves[k]=0;
 for(var t in g.body){var b=g.body[t];b.hp=1e6;b.missing=false;b.bleed=0;b.pain=0;b.grade=0;b.fracture=null;b.internal=null}return g}
function koecher(e,f,sek,seed,M,S,KK,ua){var g=JSON.parse(JSON.stringify(e.g)),z=seed^0x9e3779b9,waffe=M.gear(g,'weapon'),r={pid:e.pid,waffe:waffe?waffe.def:'',schuesse:0,treffer:0,zeit:0,lern:{},caps:null};
 if(!waffe)return r;g.enemy=false;S.rng=seed||1;Math.random=function(){z=(z+0x6D2B79F5)|0;var t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};leer(M);
 var b=root.AN.build({blue:[{kind:'human',key:'a',g:g,row:'front'}],red:[{kind:'human',key:'b',g:figur(g),row:'front'}],title:'Archery',small:true});KK.letzteSpec=null;KK.letzteKennung=null;S.battle=b;
 var a=b.actors.filter(function(x){return x.unitKey==='a'})[0],p=b.actors.filter(function(x){return x.unitKey==='b'})[0],voll=a.ammo,ruhe=Object.assign({},p),pg=JSON.stringify(p.g),dt=1/60,grenze=Math.ceil(sek/dt),n=0;
 M.updateActor=function(x){if(x!==p)return ua.apply(this,arguments)};      // die Figur denkt und läuft nicht
 for(;n<grenze;n++){if(!(a.ammo>0)&&!M.shots.some(function(s){return s.active})||a.down||a.g.dead||b.finale||b.result)break;M.fixedStep(dt);
  var neu=p.hitsTaken|0;r.treffer+=neu;if(neu||p.g.dead||p.down)p.g=JSON.parse(pg);for(var k in p)if(k!=='g'&&!(k in ruhe))delete p[k];var pgj=p.g;Object.assign(p,ruhe);p.g=pgj}
 M.updateActor=ua;S.battle=null;r.schuesse=voll-a.ammo;r.zeit=Math.round(n*dt*10)/10;
 var L=a.learning||{},cp=a.g.caps||{};for(var pfad in L){var m=+L[pfad];if(!(m>0)||pfad==='stats:morale')continue;var i=pfad.indexOf(':'),gr=pfad.slice(0,i),s=pfad.slice(i+1),q=s.split('.'),
   v=wert(e.g,gr,s),c=gr==='body'?(cp.body&&cp.body[q[0]]||{})[q[1]]:(cp[gr]||{})[s];if(!Number.isFinite(v)||!(c>0))continue;var nn=Math.min(c,v+f*m);if(nn>v)r.lern[pfad]=[v,nn,c]}
 if(!e.g.caps&&a.g.caps)r.caps=JSON.parse(JSON.stringify(a.g.caps));return r}

// Rechner: eigener Kampfkern im Weltkern (Worker im Worker). Tests setzen mit rechner(fn, fnSchiessen) Funktionen ein (wunsch → Ergebnis oder Promise).
var eigen=null,eigenS=null;
function kernRechner(){var w,nr=0,warte={},bereit;
 return{frage:function(wunsch,art){if(!w){if(typeof root.Worker!=='function')return Promise.reject(new Error('no worker in the world core'));
    w=new root.Worker('training.js'+Q);bereit=new Promise(function(ok,nein){w.onerror=function(e){nein(new Error('training core failed: '+(e&&e.message||e)))};
     w.onmessage=function(e){var d=e.data;if(d.bereit){ok();return}var p=warte[d.nr];if(!p)return;delete warte[d.nr];d.fehler?p.nein(new Error(d.fehler)):p.ok(d.ergebnis)}})}
   return bereit.then(function(){return new Promise(function(ok,nein){var n=++nr;warte[n]={ok:ok,nein:nein};w.postMessage({art:art||'uebung',nr:n,wunsch:wunsch})})})},
  ende:function(){if(w)try{w.terminate()}catch(e){}w=null;for(var n in warte)warte[n].nein(new Error('training core closed'));warte={}}}}
function warten(ms){return new Promise(function(ok){if(ms>0&&typeof root.setTimeout==='function')root.setTimeout(ok,ms);else ok()})}

// Alle Paare des Tags in Häppchen rechnen lassen, danach die Schützen (wunsch.schuetzen: pids) → {paare, kw, erg:[…], schiess:[…], schiessFehler, ms}
// UG8: ab mehr als UEB.viele Paaren kürzere Pausen, und wenn das Gerät genug Kerne hat, rechnet ein zweiter Kern die hintere Hälfte. Jedes Paar hat seinen eigenen Zufall aus der Paarnummer,
// das Ergebnis ist also mit einem oder zwei Kernen dasselbe. Fällt der zweite aus, rechnet der erste alles.
var zweiFest=null;
function zwei(n){if(U8AUS||!(n>UEB.viele))return false;if(zweiFest!=null)return zweiFest;return !eigen&&((root.navigator&&root.navigator.hardwareConcurrency)||1)>=UEB.abKerne}
function pauseFuer(n){return eigen?0:U8AUS||!(n>UEB.viele)?UEB.pause:Math.max(UEB.kurz,Math.round(UEB.pause*UEB.viele/n))}
function rechnen(wunsch){function kernNeu(){return eigen?{frage:function(w,art){return Promise.resolve().then(function(){return art==='schiessen'?eigenS(w):eigen(w)})},ende:function(){}}:kernRechner()}
 var R=kernNeu(),R2=null,ms=0,sch=(wunsch.schuetzen||[]).filter(function(){return !eigen||eigenS}),kampf=Object.assign({},wunsch);delete kampf.schuetzen;wunsch=kampf;
 // Nummern ab … bis−1 auf dem Kern q, Ergebnisse in liste
 function strecke(q,art,basis,ab,bis,pause,liste){if(ab>=bis)return Promise.resolve(liste);return q.frage(Object.assign({},basis,{ab:ab,bis:bis}),art).then(function(r){(r.erg||[]).forEach(function(e){liste.push(e)});ms+=+r.ms||0;
   return r.ab<bis&&r.ab>ab?warten(pause).then(function(){return strecke(q,art,basis,r.ab,bis,pause,liste)}):liste})}
 function alles(art,basis,ab,n){var pause=pauseFuer(n);if(!zwei(n)||n-ab<2)return strecke(R,art,basis,ab,n,pause,[]);var m=Math.ceil((ab+n)/2);if(!R2)R2=kernNeu();
  return Promise.all([strecke(R,art,basis,ab,m,pause,[]),strecke(R2,art,basis,m,n,pause,[]).then(null,function(){return null})]).then(function(L){return L[1]&&L[1].length===n-m?L[0].concat(L[1]):strecke(R,art,basis,m,n,pause,[]).then(function(h){return L[0].concat(h)})})}
 function kaempfe(){return R.frage(Object.assign({},wunsch,{ab:0}),'uebung').then(function(r){ms+=+r.ms||0;var P=r.paare,n=P.length,x={paare:P,kw:r.kw||{},erg:r.erg||[]};if(!(r.ab<n&&r.ab>0))return x;
   return warten(pauseFuer(n)).then(function(){return alles('uebung',Object.assign({},wunsch,{paare:P}),r.ab,n)}).then(function(e){x.erg=x.erg.concat(e);return x})})}
 function schuesse(){return alles('schiessen',{seed:(wunsch.seed^0x5bd1e995)>>>0,faktor:wunsch.faktor,sek:wunsch.sek,budget:wunsch.budget,gs:wunsch.gs.filter(function(e){return sch.indexOf(e.pid)>=0})},0,sch.length)}
 function ende(){R.ende();if(R2)R2.ende()}
 return(wunsch.gs.length>1?kaempfe():Promise.resolve({paare:[],kw:{},erg:[]})).then(function(x){x.schiess=[];x.ms=ms;if(!sch.length)return x;
  return schuesse().then(function(s){x.schiess=s},function(e){x.schiessFehler=String(e&&e.message||e);if(root.console&&!eigen)root.console.warn('Training:',e)}).then(function(){x.ms=ms;return x})}).then(function(x){ende();return x},function(e){ende();throw e})}

// ---------- UG2a Blaue Flecken ----------
// Gesundheit wie 1.0 health (data.js): Kopf, Hals, Brust und Bauch zählen dreifach, fehlende Teile 0
function gewicht(t){return t==='head'||t==='neck'||t==='chest'||t==='belly'?3:1}
function gesund(g){var n=0,w=0;for(var t in g.body){var b=g.body[t],k=gewicht(t);n+=(b.missing?0:b.hp)*k;w+=k}return w?n/w:0}
// Wie viel kostet der Kampf jeden? → {pid: 1 … BLAU.max}; mit Sieger verliert der andere immer mehr
function flecken(e){var T=e.treffer||{},r={},v=e.sieger===e.a?e.b:e.sieger===e.b?e.a:0;[e.a,e.b].forEach(function(p){if(T[p]==null)return;
  r[p]=Math.max(1,Math.min(BLAU.max-(v&&p!==v?BLAU.mehr:0),Math.round((T[p]-BLAU.frei)/BLAU.je)))});
 if(v&&r[v]!=null){var s=r[e.sieger]||0;r[v]=Math.min(BLAU.max,Math.max(r[v],s)+BLAU.mehr)}if(e.nur)delete r[e.b];return r}
// Zieht höchstens n Gesundheit ab und gibt zurück, was die Anzeige (ganze Punkte) wirklich verloren hat
function blau(p,n){var g=p.g,B=g&&g.body;if(!B||p.ruht||g.dead)return 0;var vor=gesund(g),L=[],w=0,frei=0,t;n=Math.min(n,Math.floor(vor-BLAU.grenze));if(!(n>0))return 0;
 for(t in B){var b=B[t];w+=gewicht(t);if(b.missing||b.fracture||b.internal||b.bleed>0||!(b.hp>=BLAU.ab))continue;L.push(b);frei+=gewicht(t)}
 if(!L.length)return 0;var ab=Math.min(BLAU.teil,n*w/frei);      // gleich viel von jedem gesunden Teil: zusammen n Punkte Gesundheit
 L.forEach(function(b){b.hp-=ab;if(b.grade!=null)b.grade=b.hp<90?1:0});var alt=Math.round(vor),neu=Math.max(BLAU.grenze,Math.round(gesund(g)));p.hp=neu;return Math.max(0,alt-neu)}

// Gelerntes eintragen (im Takt): Zuwachs aus dem Kampf auf den heutigen Wert, höchstens bis zur Obergrenze; fehlende Körperteile lernen nicht.
function wert(g,gr,k){if(gr==='body'){var t=k.split('.'),b=g.body&&g.body[t[0]];return b?b[t[1]]:undefined}var o=gr==='weapons'?g.mastery:g[gr];return o?o[k]:undefined}
function setze(g,gr,k,v){if(gr==='body'){var t=k.split('.');g.body[t[0]][t[1]]=v}else(gr==='weapons'?g.mastery:g[gr])[k]=v}
function eintragen(p,L,caps,liste){var g=p.g,da=false;if(!g.caps&&caps)g.caps=JSON.parse(JSON.stringify(caps));
 for(var pfad in L){var x=L[pfad],i=pfad.indexOf(':'),gr=pfad.slice(0,i),k=pfad.slice(i+1),v=wert(g,gr,k),plus=x[1]-x[0];
  if(typeof v!=='number'||v!==v||!(plus>0)||(gr==='body'&&g.body[k.split('.')[0]].missing))continue;var neu=Math.min(x[2],v+plus);if(!(neu>v))continue;
  setze(g,gr,k,neu);da=true;liste[pfad]=[liste[pfad]?liste[pfad][0]:v,neu]}return da}
function anwenden(z,td,R,ohneBlau){var a=z.gla,je={},lern={},kaempfe=[],sch=[],fl={},bl=[],O=WAUS?null:R.orte;if(!a)return null;var tn={},roh={},sx={},NS=false,NL=null;(R.leute||[]).forEach(function(p){tn[p]=1});(R.paare||[]).forEach(function(p){tn[p[0]]=1;tn[p[1]]=1});
 function da(pid){var p=a.per[pid];return p&&p.g&&!p.g.dead?p:null}
 R.erg.forEach(function(e){kaempfe.push({a:e.a,b:e.b,nur:e.nur|0,sieger:e.sieger|0,punkte:e.punkte|0,zeit:+e.zeit||0});
  if(!BAUS&&!ohneBlau){var F=flecken(e);for(var q in F)fl[q]=Math.min(BLAU.max,(fl[q]|0)+F[q])}
  for(var pid in e.lern){var p=da(pid);if(p&&O&&O.b[pid]){roh[pid]=e;continue}if(p)eintragen(p,e.lern[pid],e.caps&&e.caps[pid],je[pid]||(je[pid]={}))}});
 (R.schiess||[]).forEach(function(e){tn[e.pid]=1;var p=da(e.pid),l={};if(!p)return;if(O&&O.b[e.pid]){sx[e.pid]=e;if(O.b[e.pid].range)sch.push({pid:e.pid,waffe:e.waffe,schuesse:e.schuesse|0,treffer:e.treffer|0,zeit:+e.zeit||0,lern:{}});return}eintragen(p,e.lern,e.caps,l);
  sch.push({pid:e.pid,waffe:e.waffe,schuesse:e.schuesse|0,treffer:e.treffer|0,zeit:+e.zeit||0,lern:l});var t=je[e.pid]||(je[e.pid]={});for(var k in l)t[k]=[t[k]?t[k][0]:l[k][0],l[k][1]]});
 if(O)for(var pi in O.b){var pp=da(pi),x=roh[pi],y=sx[pi];if(!pp)continue;var cp=x&&x.caps&&x.caps[pi]||y&&y.caps;if(!pp.g.caps&&cp)pp.g.caps=JSON.parse(JSON.stringify(cp));
  var N=Object.assign({},verteilen(pp.g,zusammen(x&&x.lern[pi],y&&y.lern),O.b[pi]));fuehrung(pp.g,N,O.b[pi],O.ba[pi],y);var na=KPLAN().nachtAnteil(O.b[pi]);if(na>0){NS=true;for(var nk in N){var e0=N[nk];N[nk]=[e0[0],e0[0]+(e0[1]-e0[0])*(1-na),e0[2]]}}      /* NA5 */eintragen(pp,N,null,je[pi]||(je[pi]={}));
  sch.forEach(function(s){var q='weapons:'+s.waffe;if(s.pid===+pi&&je[pi][q])s.lern[q]=je[pi][q].slice()})}
 for(var id in je){var L=Object.keys(je[id]).map(function(k){return[k].concat(je[id][k])});if(L.length){lern[id]=L;a.per[id].gv=(a.per[id].gv|0)+1}}
 if(NS&&NACHT()){NL=NACHT().tag(z,td,O.b);for(id in NL)if(!lern[id])a.per[id].gv=(a.per[id].gv|0)+1}      // NA5
 for(id in tn){var q=a.per[id];if(!q)continue;q.trt=td;delete q.bl;if(fl[id]&&da(id)){var gv=q.hp,n=blau(q,fl[id]);if(n){q.bl=n;bl.push([+id,n])}if((n||q.hp!==gv)&&!lern[id])q.gv=(q.gv|0)+1}}a.zaehler++;
 var o={tag:td,kaempfe:kaempfe,schiessen:sch,lern:lern,kw:R.kw||{},blau:bl,ms:Math.round(R.ms||0)};if(O){o.bereiche=O.b;o.befehl=O.bf}if(NL&&Object.keys(NL).length)o.nacht=NL;if(R.schiessFehler)o.schiessFehler=R.schiessFehler;return o}

// ---------- UG2b Trainingseffekt nach Aktivität ----------
// Wo waren die Trainierenden am Spieltag d? → {b:{pid:{bereich:abschnitte}}, ba:{pid:{bow, crossbow}}, bf:[pid auf Befehl]} (dieselbe Liste wie wer())
function bereiche(z,d,L){var K=KPLAN(),a=z.gla,P=[],id;if(!K)return null;for(id in a.per){var r=a.per[id];if(!r||!r.g||r.g.dead||(r.zustand&&r.zustand.tot))continue;var p=K.person(+id,r,d);p.z=zustand(r);P.push(p)}
 var ba={},be={},T=K.tag(seedVon(z),d,P,{bahnen:ba,befehl:be}),o={b:{},ba:{},bf:[]};L.forEach(function(i){if(!T[i])return;o.b[i]=T[i];if(ba[i])o.ba[i]=ba[i];if(be[i])o.bf.push(i)});return o}      // UG5b: nur wer wirklich auf Befehl dort stand
function grenzwert(g,gr,k){var C=g.caps;if(!C)return 0;if(gr==='body'){var t=k.split('.');return(C.body&&C.body[t[0]]||{})[t[1]]||0}return(C[gr]||{})[k]||0}
// Zuwachs für die Mühe m ab Wert v mit Obergrenze c: 1.0-Kurve ((c−v)/c)^.65 über den Tag gerechnet, erreicht c höchstens
function zuwachs(v,c,m){if(!(c>0)||!(v<c)||!(m>0))return 0;var x=Math.min(1,(c-v)/c),y=Math.pow(x,.35)-.35*m/c;return c*(x-(y>0?Math.pow(y,1/.35):0))}
// Alle Werte einer Gruppe, die dieser Gladiator lernen kann
function gruppe(g,gr){var L=[],t,k;if(!g.caps)return L;function dazu(k){var v=wert(g,gr,k),c=grenzwert(g,gr,k);if(typeof v==='number'&&v===v&&c>0)L.push(k)}
 if(gr==='body'){for(t in g.body)if(!g.body[t].missing)for(k in g.caps.body&&g.caps.body[t]||{})dazu(t+'.'+k)}else for(k in g.caps[gr]||{})if(k!=='morale')dazu(k);return L}
function ziele(W,gr){if(gr!=='body')return W[gr]||[];var R=[];if(W.koerper)W.koerper[0].forEach(function(t){W.koerper[1].forEach(function(k){R.push(t+'.'+k)})});return R}
// L = Gelerntes aus Kampf und Schießen {pfad:[vorher, nachher, obergrenze]} → dieselbe Menge, verteilt nach den Abschnitten B; Waffen aus dem Kampf bleiben, wie sie sind
function verteilen(g,L,B){var K=KPLAN(),W=K.WIRKUNG,n=0,b,aus={},pf;for(b in B)if(W[b]&&!W[b].wenig)n+=B[b];
 if(n&&B.pit===n)return L;      // nur Grube: genau wie der Übungskampf
 if(n)for(pf in L)if(pf.indexOf('weapons:')===0)aus[pf]=L[pf];
 ['stats','moves','body'].forEach(function(gr){var M={},S=0,A=gruppe(g,gr),H={},C={},r=0,plus={},frei=0,k,vor=gr.length+1;      // H = heutiger Wert, C = Obergrenze
  A.forEach(function(k){var c=C[k]=grenzwert(g,gr,k),v=H[k]=wert(g,gr,k);if(v<c)r+=Math.pow((c-v)/c,.65)});r=A.length?r/A.length:0;
  for(pf in L){if(pf.indexOf(gr+':'))continue;k=pf.slice(vor);var m=L[pf][1]-L[pf][0];if(C[k]&&m>0){M[k]=m;S+=m}}if(!(S>0)||!(r>0))return;
  var Z={},weg=0;function ziel(b,menge){var T=ziele(W[b],gr).filter(function(k){return C[k]});if(!T.length)return;weg+=menge;T.forEach(function(k){Z[k]=(Z[k]||0)+menge/T.length})}
  if(n)for(b in B){if(W[b]&&!W[b].wenig&&!W[b].alles)ziel(b,S*WIRK.ziel*B[b]/n)}else ziel('benches',S*WIRK.bank);
  for(k in Z){plus[k]=zuwachs(H[k],C[k],Z[k]/r);frei+=plus[k]}
  if(frei>weg){for(k in plus)plus[k]*=weg/frei;frei=weg}      // nie mehr als die Tagesmenge
  var rest=n?S-frei:0;for(var i=0;i<12&&rest>1e-9;i++){var w=0,gab=0;for(k in M)if(C[k]-H[k]-(plus[k]||0)>1e-9)w+=M[k];if(!(w>0))break;
   for(k in M){var platz=C[k]-H[k]-(plus[k]||0);if(!(platz>1e-9))continue;var d=Math.min(platz,rest*M[k]/w);plus[k]=(plus[k]||0)+d;gab+=d}rest-=gab}
  for(k in plus)if(plus[k]>0)aus[gr+':'+k]=[H[k],H[k]+plus[k],C[k]]});return aus}
// Waffenführung an Puppen, in der Grube und auf der Schießbahn, kommt zu L dazu. sch = Ergebnis der echten Schießübung mit der eigenen Waffe (oder null)
function fuehrung(g,L,B,ba,sch){var K=KPLAN(),W=K.WIRKUNG,n=0,b,E=g.enemyGear||{},nah=null,fern=null;for(b in B)if(W[b]&&!W[b].wenig)n+=B[b];if(!n||!g.mastery)return;
 [E.weapon,E.secondary].forEach(function(w){if(!w||!w.def)return;if(K.FERN.indexOf(w.def)>=0)fern=fern||w.def;else nah=nah||w.def});
 function dazu(w,m,fest){var v=wert(g,'weapons',w),c=grenzwert(g,'weapons',w),pf='weapons:'+w;if(typeof v!=='number'||!(c>0)||!(m>0))return;var schon=L[pf]?L[pf][1]-L[pf][0]:0,p=fest?m:zuwachs(Math.min(c,v+schon),c,m),neu=Math.min(c,v+schon+p);if(neu>v)L[pf]=[v,neu,c]}
 if(nah)dazu(nah,WIRK.nah*((B.dummies|0)+(W.pit.waffeTeil||0)*(B.pit|0))/n);
 var r=(B.range|0)/n;if(!r)return;var e=sch&&sch.lern&&sch.lern['weapons:'+sch.waffe];
 if(fern){if(e&&sch.waffe===fern)dazu(fern,(e[1]-e[0])*r,true);else dazu(fern,WIRK.fern[fern]*r)}
 else{var bow=ba?ba.bow|0:0,arm=ba?ba.crossbow|0:0;if(bow+arm){dazu('bow',WIRK.fern.bow*r*bow/(bow+arm));dazu('crossbow',WIRK.fern.crossbow*r*arm/(bow+arm))}}}
// Kampf und Schießen eines Gladiators zusammenlegen (ohne die Waffenführung aus der Schießübung, die zählt nach Abschnitten)
function zusammen(L,S){var o={},k;for(k in L)o[k]=L[k];for(k in S||{})if(k.indexOf('weapons:'))o[k]=o[k]?[o[k][0],o[k][1]+S[k][1]-S[k][0],o[k][2]]:S[k];return o}

// Je UEB.alle Ticks: fertiges Ergebnis eintragen, sonst prüfen, ob der Vortag noch trainiert werden muss.
function schritt(z){if(AUS)return;var a=z.gla;if(!a||!a.platz)return;var T=z.trn||(z.trn={tag:-1,lauf:0,fertig:null,erg:null});
 if(T.fertig){var f=T.fertig;T.fertig=null;T.nach=(f.nach||[]).map(function(n){return anwenden(z,n.tag,Object.assign({},f.r,{orte:n.orte,leute:n.orte?f.r.leute:null}),true)});T.erg=anwenden(z,f.td,f.r)}
 var d=tag(z);if(!WAUS){var K=KPLAN(),neu=false;if(K)for(var i in a.per)if(a.per[i]&&K.merke(a.per[i],d)){neu=true;if(!K.ZU.nlocks&&NACHT())NACHT().merke(a.per[i])}if(neu)a.zaehler++}
 if(T.lauf)return;if(d<1||a.hl<d)return;var td=d-1;if(T.tag>=td)return;var fehlt=[];if(!U8AUS&&T.tag>=0)for(var t=Math.max(T.tag+1,td-UEB.nach);t<td;t++)fehlt.push(t);T.tag=td;
 var L=wer(z,td),B=SAUS||eigen&&!eigenS?[]:L.filter(function(id){return bogen(a.per[id].g)});var O=WAUS||!L.length?null:bereiche(z,td,L);
 if(L.length<2&&!B.length){T.erg=O?anwenden(z,td,{paare:[],erg:[],orte:O,leute:L}):{tag:td,kaempfe:[],schiessen:[],lern:{},kw:{},ms:0};return}
 var gs=L.map(function(id){var p=a.per[id];return{pid:id,gv:p.gv|0,g:p.g}});
 var wunsch=JSON.parse(JSON.stringify({seed:(seedVon(z)^Math.imul(td+1,0x85ebca6b))>>>0,faktor:UEB.faktor,sek:UEB.sek,budget:UEB.budget,gs:gs,schuetzen:B})),nach=fehlt.map(function(t){return{tag:t,orte:WAUS?null:bereiche(z,t,L)}});T.lauf=1;
 rechnen(wunsch).then(function(r){T.lauf=0;r.orte=O;r.leute=O?L:null;T.fertig={td:td,r:r,nach:nach}},function(e){T.lauf=0;T.erg={tag:td,fehler:String(e&&e.message||e),kaempfe:[],schiessen:[],lern:{},kw:{},ms:0};
  if(root.console)root.console.warn('Training:',e)})}

var API={UEB:UEB,BLAU:BLAU,flecken:flecken,blau:blau,gesund:gesund,blauAus:function(v){if(v!=null)BAUS=!!v;return BAUS},AUS:AUS,schritt:schritt,wer:wer,anwenden:anwenden,rechnen:rechnen,letzter:function(z){return z&&z.trn?z.trn.erg:null},nachgeholt:function(z){return z&&z.trn&&z.trn.nach||[]},zweiKerne:function(v){zweiFest=v;return zweiFest},
 laeuft:function(z){return !!(z&&z.trn&&(z.trn.lauf||z.trn.fertig))},rechner:function(fn,fs){eigen=fn||null;eigenS=fs||null},bogen:bogen,schiessen:schiessen,schiessAus:function(v){if(v!=null)SAUS=!!v;return SAUS},aus:function(v){if(v!=null)AUS=!!v;return AUS},
 WIRK:WIRK,bereiche:bereiche,verteilen:verteilen,fuehrung:fuehrung,zuwachs:zuwachs,wirkAus:function(v){if(v!=null)WAUS=!!v;return WAUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.AT3TRAINING=API;
// Als eigener Kern gestartet (Worker 'training.js'): Kampfkern dazuladen, seine Aufträge bleiben, dazu 'schiessen'
if(typeof root.importScripts==='function'&&/\/training\.js$/.test(root.location&&root.location.pathname||'')){root.importScripts('kampfkern.js'+Q);var kern=root.onmessage;
 root.onmessage=function(e){var d=e.data;if(d.art!=='schiessen')return kern.call(root,e);try{root.postMessage({nr:d.nr,ergebnis:schiessen(d.wunsch)})}catch(err){root.postMessage({nr:d.nr,fehler:String(err&&err.stack||err)})}}}
})(typeof self!=='undefined'?self:this);
