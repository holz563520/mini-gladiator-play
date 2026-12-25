// WAS DIE DATEI TUT: Spielfeld 4.0, zweiter Teil (SPIELFELD2_FAHRPLAN.md, Schritt SL9): Auszug und Heimkehr durch das Tor zur Welt, self.L4AUSZUG.
// · Quelle: nur vorhandene Meldungen, keine neue Rechnung, nichts im Spielstand. Ereignis at3:mission {art, phase, ids, beute, q, schon} (missionen.js, Suchtrupp aus kernstart.js), dazu die Züge der
//   Gladiatorenmeldung (glad.ang, fa, su, wl, hz): Wer dort steht, ist fort, auch gleich nach dem Laden oder wenn ein Ereignis fehlt (nach 2,5 s wird nachgeholt).
// · Auszug: Der Trupp sammelt sich auf dem Platz vor dem Tor, einer sagt etwas, dann gehen sie einzeln die Straße hinaus. Heimkehr: einzeln die Straße herauf durchs Tor; Verletzte (hp unter 70, ruht, Bett)
//   zum Medicus, Entführte (Meldung rk) zur Kaserne, alle anderen dahin, wo der Tagesplan sie haben will (nachts Bett, tags Hof).
// · Beute: ein echter Karren (Zeichnung aus karrenplatz.js) zum Lagerhaus, nur wenn der Waffenbestand (glad.wk.n) mit der Heimkehr gewachsen ist. Gefangene Tiere des Suchtrupps an der Leine zum Beastrium,
//   die Meute einer Hundehatz läuft vom Beastrium hinaus und zurück (Zeichner aus 1.0 in einem eigenen Worker, nur solange gebraucht).
// · Wie: Gehen, Bilder, Ausweichen und Antippen bleiben bei leute.js. Hier wird nur der Tagesplan (L4PLAN.lage, alle) für die Betroffenen überschrieben; leute.js fragt stempel() und plan(R).
//   Darum fehlen Fortgezogene auch unter Tage (Kaserne, Trainingskeller) und niemand sparrt mit einem, der fort ist.
// · Leistung: ein Blick je halbe Sekunde; eine eigene Bildschleife nur, solange Karren oder Tiere zu sehen sind; Karrenbilder in Häppchen vorgezeichnet und danach freigegeben. Steht das Feld still
//   (verborgen, unter Tage), wird nichts vorgeführt, die Leute sind dann einfach fort oder wieder da.
// · SL9a (Ziehen wie echt): Bahn, Anrucken und Karrenbau aus karrenplatz.js, Figur aus den Streifen „deichsel“ und „schieben“ des Kampfkerns (vorn und von hinten). leute.js fragt fuehrt(f): Solange einer
//   zieht oder schiebt, setzt diese Datei seinen Platz und sein Bild (f.mal); es bleibt dieselbe Figur, er ist nie doppelt da. Notausschalter ?sl9a=0 (Ziehen wie in SL9).
// Geladen von leute.js. Notausschalter ?sl9=0. Prüfung tests/at3-sl9.cjs.
(function(root){
'use strict';
var L4=root.L4,D=root.document;if(!L4||!D||root.L4AUSZUG)return;
if(/[?&](sl9|sf5)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',MASS=L4.MASS||52,TAU=Math.PI*2;
var NEU=!/[?&]sl9a=0(?![0-9])/.test(root.location&&root.location.search||'');
var WELT='sl9-welt',X0=804,Y0=L4.H+102;      // Ende der Straße, ganz unter dem unteren Rand: niemand taucht im Bild auf oder verschwindet darin
var PLAETZE=[[752,1400],[868,1400],[726,1412],[894,1412],[756,1428],[872,1430],[700,1402],[920,1402],[846,1446],[898,1442]];      // Sammelplatz vor dem Tor, die Straße dazwischen bleibt frei
var SAMMELN=50,ABSTAND=1.1,STAU=14,GNADE=2.5,FERN=130;      // Sekunden: höchstens sammeln, zwischen zweien, höchstens auf Gegenverkehr warten, auf ein Ereignis warten, längster Heimweg
var K=.55,ZUG=86,HN=24,RP=1;
var jetzt=function(){return root.performance.now()/1000};
L4.ort({id:WELT,name:'The World',sub:'Everything past the last wagon',sign:'No Refunds Past This Line.',flach:true,platzhalter:false,oeffne:null,rect:{x:X0,y:Y0,w:1,h:1},tuer:{x:X0,y:Y0},anker:{x:X0,y:Y0}});

// ── Texte (schwarzer Humor, englisch) ──
var TX={
 los:['Form a line. It makes counting easier later.','Everyone say goodbye to someone they owe money.','Remember the plan. There is no plan.','If I don’t come back, my bunk is NOT available.','Stay together. Arrows like loners.'],
 arena:['Smile at the crowd. They paid for your teeth.','An away game. Their sand, our blood.','Wave. It confuses the locals.'],
 wild:['Who’s the bait? Step forward. Everyone else, step back.','It’s more afraid of us. That’s what the last lot said.'],
 alle:['Back. All of us. Count again.','Nobody died. The gravedigger will be furious.','We’re home. Hide the good wine.'],
 sieg:['We won! Somebody write that down.','They said it couldn’t be done. They don’t say much now.'],
 beute:['Fell off a cart. This cart.','Found it. Next to its owner.','Slightly used. Handles still warm.'],
 verlust:['Back. Mostly.','There’s a spare bunk. Don’t ask.','More soup for the rest of us.'],
 niederlage:['We came second.','Let’s call it a strategic limp.','You should see the others. They’re fine.'],
 keiner:['Nobody came back. At least they were punctual.','Quiet out there. Too quiet. Forever quiet.'],
 tier:['He followed me home. Can we keep him?','Don’t run. Don’t bleed. Don’t smell nice.'],
 hunde:['Good dogs. Terrible neighbours.'],
 neu:['I was told there’d be a room with a view.','There’s been a mistake. I’m a baker.'],
 abbruch:['Forgot my sword. Awkward.']};
var TUN={sammeln:'is waiting outside the gate for the others. Nobody is in a hurry.',raus:'is off to see the world. The world has been warned.',heim:'is back from the world. Some of him, anyway.',medicus:'is limping to the Medicus. Don’t point.',
 schieben:'is pushing the loot. He was promised the light end.',karren:'is hauling loot to the warehouse. The owner no longer needs it.',tier:'is walking his new friend to the Beastrium. The friend picked the pace.',neu:'is being shown to his bunk. He did not book.'};
var zn=0;function spruch(a){var L=TX[a];return L[(zn++*7+Math.floor(jetzt()))%L.length]}
function sage(x,y,s,wer){if(!s||!L4.zeige||!L4.laeuft())return;L4.zeige({x:Math.round(x),y:Math.round(y-MASS-10)},s,{ms:3000,wer:wer});M.sprueche++}
function mund(e){return L4.sprecher?L4.sprecher('figur:'+e.figId):undefined}      // SPR3c: der Zipfel geht mit

// ── Zustand ──
var W={},WN=0,ST=0,GR=[],Z={},WEGZ={},bekannt={},erst=true,altG=null,altMeld=null;
var M={auszug:0,heim:0,karren:0,tiere:0,sprueche:0,takt:0,bild:0,bildMax:0,bytes:0,fehler:''};
function setze(id,z,o){W[id]=Object.assign({z:z,t:jetzt()},o);zaehle()}
function frei(id){if(W[id]){delete W[id];zaehle()}}
function zaehle(){WN=Object.keys(W).length;ST++}
function glad(){var S=root.AT3SPIEL;return S&&S.glad||null}
function verletzt(p){return !!p&&(!!p.ruht||!!p.bett||p.hp!=null&&p.hp<70)}
function leute(){var A={},L=root.L4LEUTE;if(L&&L.liste)L.liste().forEach(function(e){A[e.id]=e});return A}

// ── Tagesplan der Betroffenen: überschreibt L4PLAN.lage und alle, der Rest bekommt seinen Plan, als wären sie nicht da ──
function planVon(w,uhr){var l={ga:0,pz:0,gm:0,bis:uhr+45,slot:Math.floor(uhr/45),ziel:null,seite:0};
 if(w.z==='sammeln'){l.tat='auszug';l.platz=w.platz;l.seite=w.platz[0]<X0?0:1;return l}
 l.drinnen=true;if(w.z==='heim'){l.ziel=w.ziel;l.tat=w.ziel==='medicus'?'medicus':'heim'}else{l.ziel=WELT;l.tat='fort'}return l}
var HAKEN=false;function haken(){if(HAKEN)return;var P=root.L4PLAN,L=root.L4LEUTE;if(!P||!L)return;HAKEN=true;var lage=P.lage,alle=P.alle,G=L.glocke;
 P.lage=function(seed,id,z,uhr){return WN&&W[id]&&z&&z.name!==undefined?planVon(W[id],Math.max(0,uhr|0)):lage(seed,id,z,uhr)};      // ohne Zustand gefragt (wo wohnt er?): wie immer
 P.alle=function(seed,Q,uhr){if(!WN)return alle(seed,Q,uhr);return plan(alle(seed,Q.filter(function(e){return !W[e.id]}),uhr),Q,uhr)};
 if(G&&G.ruft){var ruft=G.ruft;G.ruft=function(z){return ruft(z)&&!(WN&&fortZ(z))}}}
function fortZ(z){var G=glad(),id;if(G&&G.per)for(id in W)if(G.per[id]===z)return true;return false}
function plan(R,Q,uhr){if(!WN)return R;for(var i=0;i<Q.length;i++){var w=W[Q[i].id];if(w)R[Q[i].id]=planVon(w,Math.max(0,uhr|0))}return R}

// ── Meldung lesen: Züge mit Mannschaft, Hunden, Ladung und Waffenbestand; wer verschwindet, ist heim ──
function lesen(){var G=glad();if(!G||!G.per||G===altG)return G;altG=G;var neu={},t=jetzt(),n=G.wk&&G.wk.n!=null?G.wk.n:null,k;
 function zug(key,q,ids,o){neu[key]=Object.assign({q:q,ids:ids.slice(),n:n,erg:null},o)}
 (G.ang&&G.ang.zug||[]).forEach(function(x){zug('a'+x.q,x.q,x.ids,{erg:x.erg})});
 (G.fa&&G.fa.zug||[]).forEach(function(x){zug('f'+x.q,x.q,x.ids,{erg:x.erg,art:'foreign-arena'})});
 (G.hz&&G.hz.zug||[]).forEach(function(x){zug('h'+x.q,x.q,[],{erg:x.erg,hunde:x.hunde.map(function(e){return{id:e[0],stufe:e[2],seed:e[3]}})})});
 if(G.su&&G.su.trupp)zug('s'+G.su.trupp.q,G.su.trupp.q,G.su.trupp.ids,{art:'search-wilds',ladung:G.su.trupp.ladung||[]});
 var B=G.wl;if(B){if(B.st&&B.ids)zug('w'+B.q,B.q,B.ids,{});(B.traeger||[]).forEach(function(x,i){zug('wt'+i+x.ab,'wt'+x.ab,x.ids,{})})}
 for(k in Z)if(!neu[k]){var z=Z[k];z.weg=t;z.beute=z.n!=null&&n!=null&&z.erg&&z.erg.sieger===0?Math.max(0,n-z.n):0;WEGZ[z.q]=z}
 Z=neu;return G}
function fortSatz(){var A={},k;for(k in Z)Z[k].ids.forEach(function(id){A[id]=k});return A}

// ── Auszug ──
function auszug(d){var G=glad(),ids=(d.ids||[]).map(Number).filter(function(id){return G&&G.per&&G.per[id]&&!(W[id]&&W[id].z!=='heim'&&W[id].z!=='warte')}),z=zugVon(d.q);
 if(d.art==='dog-hatz'){if(z&&z.hunde&&!d.schon&&sichtbar())meute(z.hunde,true,d.q);return}
 if(!ids.length)return;GR.forEach(function(g){g.ids=g.ids.filter(function(id){return ids.indexOf(id)<0})});
 if(d.schon||!sichtbar()){ids.forEach(function(id){setze(id,'fort')});return}
 M.auszug++;var belegt={},g={phase:'sammeln',art:d.art,ids:ids,t:jetzt(),naechst:0};GR.forEach(function(x){if(x.phase==='sammeln'||x.phase==='raus')x.ids.forEach(function(id){if(W[id]&&W[id].platz)belegt[W[id].platz.join()]=1})});
 var P=PLAETZE.filter(function(p){return !belegt[p.join()]&&L4.gehkarte.wert(p[0],p[1])!==2});
 ids.forEach(function(id,i){var p=P[i]||PLAETZE[i%PLAETZE.length];setze(id,'sammeln',{platz:p.slice()})});GR.push(g)}
function sichtbar(){return L4.laeuft&&L4.laeuft()&&!!root.L4LEUTE}
function zugVon(q){for(var k in Z)if(Z[k].q===q)return Z[k];return WEGZ[q]||null}
// Straße frei? Wie bei kunden.js und koepfe.js: der ganze Weg vorausgerechnet; zieht der Sklavenhändler, wird gewartet
function strasseFrei(P){var N=root.L4NPC,m=N&&N.modus?N.modus():'',C=root.AT3KUNDEN,A=root.L4KARREN;if(m==='einzug'||m==='auszug')return false;
 if(!C||!C.wegFrei||!C.andere||!A||!A.pfad)return true;try{return C.wegFrei(A.pfad(P),0,C.andere(null))}catch(e){return true}}
function rausSchritt(g,L,t){var da=g.ids.filter(function(id){return W[id]});g.ids=da;if(!da.length)return true;
 if(g.phase==='sammeln'){var voll=da.every(function(id){var e=L[id];return !e||e.mode==='da'});if(!voll&&t-g.t<SAMMELN)return false;
  var e=L[da[0]];if(e&&e.sicht)sage(e.x,e.fy,spruch(g.art==='foreign-arena'?'arena':g.art==='search-wilds'?'wild':'los'),mund(e));g.phase='raus';g.naechst=t+2.4;g.warte=0;return false}
 if(t<g.naechst)return false;var id=da.filter(function(i){return W[i].z==='sammeln'})[0];
 if(id==null)return da.every(function(i){var q=L[i];return !q||q.mode==='drinnen'});
 var p=W[id].platz;if(!strasseFrei([p,[X0-4,1592],[X0-4,Y0]])&&g.warte<STAU){g.warte+=.5;return false}
 g.warte=0;setze(id,'fort',{geht:true});g.naechst=t+ABSTAND;return false}

// ── Heimkehr ──
function heimkehr(d){var G=glad();if(!G||!G.per)return;var z=zugVon(d.q),erg=d.beute&&d.beute.sieger!=null?d.beute:z&&z.erg,ids=(d.ids||[]).map(Number).filter(function(id){return G.per[id]}),t=jetzt();
 if(d.art==='dog-hatz'){if(z&&z.hunde&&sichtbar())meute(z.hunde,false,d.q);return}
 var tote=erg&&erg.tote?erg.tote.length:0,fang=d.art==='search-wilds'&&d.beute&&d.beute.fang||[];if(fang.length){tote=(d.beute.tote||[]).length;fang=fang.filter(function(f){return f.wo!=='rabies'})}
 var unter=ids.filter(function(id){return W[id]&&(W[id].z==='sammeln'||W[id].geht&&(leute()[id]||{}).mode!=='drinnen')});      // noch gar nicht fort: umdrehen
 if(unter.length){var e=leute()[unter[0]];if(e&&e.sicht)sage(e.x,e.fy,spruch('abbruch'),mund(e));unter.forEach(frei);ids=ids.filter(function(id){return unter.indexOf(id)<0});if(!ids.length)return}
 if(!sichtbar()){ids.forEach(frei);return}
 if(!ids.length){if(tote||d.ids&&!d.ids.length)sage(X0,1400,spruch('keiner'));return}
 M.heim++;var beute=z&&z.beute||0,g={phase:'heim',ids:ids,t:t,naechst:t+.4,warte:0,rein:[],gesagt:false};
 ids.sort(function(a,b){return hp(G,a)-hp(G,b)||a-b});      // Verletzte zuerst, der Kräftigste zieht oder führt und kommt zuletzt
 g.spruch=tote?'verlust':beute?'beute':fang.length?'tier':erg&&erg.sieger===0?'sieg':erg&&erg.sieger===1?'niederlage':'alle';
 ids.forEach(function(id){setze(id,'warte')});var letzter=ids[ids.length-1];
 if(beute&&root.L4KARREN&&L4KARREN.malKarren&&!C){g.zieht=letzter;var h2=ids[ids.length-2];if(NEU&&beute>=SCHWER&&h2!=null&&!verletzt(G.per[h2]))g.schiebt=h2;karrenNeu(letzter,beute,g.schiebt)}
 else if(fang.length){g.fuehrt=letzter;leine(letzter,fang.slice(0,3),z)}
 GR.push(g)}
function hp(G,id){var p=G.per[id];return p&&p.hp!=null?p.hp:100}
function neuling(id){if(!sichtbar())return;setze(id,'warte');GR.push({phase:'heim',ids:[id],t:jetzt(),naechst:jetzt()+.4,warte:0,rein:[],spruch:'neu',neu:id})}
function heimSchritt(g,L,t){var G=glad(),id;
 var draussen=g.ids.filter(function(i){return W[i]&&W[i].z==='warte'&&!(i===g.schiebt&&W[g.zieht]&&W[g.zieht].z==='warte')});      // wer schiebt, kommt mit dem, der zieht
 var BG=root.L4KERKERLEUTE,pause=BG&&BG.zug&&t>=g.naechst?BG.zug(g,draussen.length,t):0;if(pause){g.naechst=t+pause;return false}      // BG6: der gefesselte Boss in der Mitte des Trupps
 if(draussen.length&&t>=g.naechst){id=draussen[0];var fertig=!(id===g.zieht&&C&&(C.offen.length&&t-g.t<(NEU?14:8)||C.r&&!bereit()&&t-g.t<14))&&!(id===g.fuehrt&&T.some(function(x){return !x.b})&&t-g.t<8);
  if((id===g.zieht||id===g.fuehrt)&&g.rein.length&&t-g.naechst<16){var v=L[g.rein[g.rein.length-1]];if(v&&v.sicht&&v.fy>Y0-420)return false}      // mit Karren oder Tier erst, wenn der Vordermann ein gutes Stück voraus ist
  if(!fertig||!strasseFrei([[X0+4,Y0],[X0+4,1440]])&&g.warte<STAU)g.warte+=.5;
  else{g.warte=0;g.naechst=t+(draussen.length===2&&(g.zieht||g.fuehrt)?ABSTAND*2:ABSTAND);var ziel=id===g.zieht?'warehouse':id===g.fuehrt?'beastrium':id===g.neu?'barracks':verletzt(G&&G.per[id])?'medicus':null;
   g.rein.push(id);if(ziel)setze(id,'heim',{ziel:ziel,was:id===g.zieht?'karren':id===g.fuehrt?'tier':id===g.neu?'neu':ziel});else frei(id);
   if(id===g.zieht&&g.schiebt!=null&&W[g.schiebt]&&C&&C.r){g.rein.push(g.schiebt);setze(g.schiebt,'heim',{ziel:'warehouse',was:'schieben'})}}}
 if(!g.gesagt)for(var i=0;i<g.rein.length;i++){var e=L[g.rein[i]];if(e&&e.sicht&&e.fy<1560){g.gesagt=true;sage(e.x,e.fy-24,spruch(g.spruch),mund(e));break}}
 g.rein.forEach(function(i){var w=W[i],q=L[i];if(w&&w.z==='heim'&&(!q||q.mode==='drinnen'&&t-w.t>3||t-w.t>FERN)){if(!w.da)w.da=t;if(t-w.da>(w.ziel==='medicus'?30:4))frei(i)}});
 return !draussen.length&&(g.gesagt||t-g.t>90)&&!g.rein.some(function(i){return W[i]&&W[i].z==='heim'})}

// Entführte: neue Person mit Meldung rk (gladiatoren.js rekrut). Auch leute.js fragt (stempel), bevor es ihn zum ersten Mal hinstellt: sonst stünde er kurz im Hof
function neue(){var G=glad(),me=G&&G.meld&&G.meld[G.meld.length-1];if(!me||me===altMeld)return;var alt=altMeld;altMeld=me;if(alt&&alt.tick===me.tick)return;if(!erst&&me.rk&&me.ok&&G.per[me.id]&&!W[me.id])neuling(me.id)}

// ── Takt: zweimal je Sekunde ──
var LOS=[];
function beiMission(e){var d=e&&e.detail;if(d&&d.phase)LOS.push(d)}
function takt(){if(D.hidden)return;var t0=root.performance.now();haken();try{var G=lesen();if(G&&G.per){var t=jetzt(),A=fortSatz(),id;
  while(LOS.length){var d=LOS.shift();(d.phase==='aus'?auszug:heimkehr)(d);(d.ids||[]).forEach(function(i){delete bekannt[i]})}
  neue();
  // Abgleich mit den Zügen: Fehlt ein Ereignis, wird es nach kurzer Zeit nachgeholt; beim ersten Blick sind alle Unterwegs-Leute einfach fort
  for(id in A)if(G.per[id]&&(!W[id]||W[id].z==='heim'||W[id].z==='warte')){if(erst)setze(id,'fort');else if(!bekannt[id])bekannt[id]=t;else if(t-bekannt[id]>GNADE){var z=Z[A[id]];auszug({art:z.art||'raid-house',ids:z.ids,q:z.q});delete bekannt[id]}}
  for(id in W){if(!G.per[id]){frei(id);continue}if(W[id].z!=='fort'&&W[id].z!=='sammeln'||A[id])continue;if(!bekannt[id])bekannt[id]=t;else if(t-bekannt[id]>GNADE){var q=null;for(var k in WEGZ)if(WEGZ[k].ids.indexOf(+id)>=0)q=WEGZ[k];heimkehr({art:q&&q.art,ids:q?q.ids:[+id],q:q?q.q:null,beute:q&&q.erg});delete bekannt[id];break}}
  for(id in bekannt)if(!!A[id]===!!(W[id]&&(W[id].z==='fort'||W[id].z==='sammeln')))delete bekannt[id];
  for(k in WEGZ)if(t-WEGZ[k].weg>30)delete WEGZ[k];if(erst&&WN&&root.L4LEUTE.sofort&&L4LEUTE.liste().length)L4LEUTE.sofort();erst=false;
  if(GR.length){if(!sichtbar())ruhe();else{var L=leute();GR=GR.filter(function(g){return !(g.phase==='heim'?heimSchritt:rausSchritt)(g,L,t)})}}
  if(C||T.length)aufraeumen(t)}}catch(x){M.fehler=String(x&&x.stack||x).slice(0,400)}
 M.takt=M.takt*.9+(root.performance.now()-t0)*.1}
// Feld steht still (verborgen, unter Tage): keine Vorführung, alle sind gleich dort, wo sie hingehören
function ruhe(){GR.forEach(function(g){g.ids.forEach(function(id){if(!W[id])return;if(g.phase==='heim')frei(id);else setze(id,'fort')})});GR=[];karrenWeg();tiereWeg()}

// ══════ Beutekarren: zieht hinter dem her, der ihn zieht (Achse im festen Abstand, wie die Karren vor dem Tor) ══════
var C=null,BAUZ=0;
if(NEU)HN=96;      // feinere Richtungen, damit die Deichsel in der Kurve nicht springt; die Räder bleiben bei 24
function hi(h){return((Math.round(h/TAU*HN)%HN)+HN)%HN}
function karrenNeu(id,n,helfer){var A=root.L4KARREN,lad=[],i,ARTEN=['waffen','sack','waffen','fass','waffen','ballen','waffen','korb'];for(i=0;i<Math.min(8,1+n);i++)lad.push(i<n&&i%2===0||i===0?'waffen':ARTEN[i]==='waffen'?'sack':ARTEN[i]);
 C={id:id,x:X0,y:Y0+ZUG*K,h:-Math.PI/2,rot:0,lad:lad,B:{},offen:[],z:'folgt',t:jetzt(),a:1,nr:4,rad:4,fig:null};M.karren++;
 if(NEU&&zugNeu(id,n,helfer)){C.fig=L4.figur({id:'sl9-karren',art:'karren',x:-9999,y:-9999,fy:-9999,bw:112,bh:112,unten:60,male:karrenVorn});if(!BAUZ)BAUZ=setTimeout(backen,30);schleife();return}
 // Richtungen, die auf diesem Weg vorkommen: einmal vorausfahren, die ersten zuerst backen
 var P=L4.weg({x:X0,y:Y0},'warehouse')||[],da={},ax=C.x,ay=C.y/K,px=X0,py=Y0/K;
 function merk(h){[0,1,-1].forEach(function(o){var j=(hi(h)+o+HN)%HN;if(!da[j]){da[j]=1;C.offen.push(j)}})}merk(C.h);
 P.forEach(function(q){var tx=q.x,ty=q.y/K,l=Math.hypot(tx-px,ty-py),s=Math.ceil(l/6);for(var j=1;j<=s;j++){var x=px+(tx-px)*j/s,y=py+(ty-py)*j/s,dx=x-ax,dy=y-ay,e=Math.hypot(dx,dy)||1;ax=x-dx/e*ZUG;ay=y-dy/e*ZUG;merk(Math.atan2(dy,dx))}px=tx;py=ty});
 C.fig=L4.figur({id:'sl9-karren',art:'karren',x:-9999,y:-9999,fy:-9999,bw:112,bh:112,unten:60,male:karrenMalen});if(!BAUZ)BAUZ=setTimeout(backen,30);schleife()}
// Ein Häppchen je 40 ms: erst Kasten, dann Ladung, dann jedes Rad einzeln
function backen(){BAUZ=0;if(!C||!C.offen.length)return;var i=C.offen[0],t0=root.performance.now();if(richtung(i))C.offen.shift();M.backMax=Math.max(M.backMax||0,root.performance.now()-t0);if(C.offen.length)BAUZ=setTimeout(backen,C.offen.length>6?24:40)}
var ROH=null;
// k: Richtung, ab 1000 dieselbe mit Stütze (abgestellt)
function richtung(k){var i=k%1000,A=root.L4KARREN,h=i/HN*TAU,oben=60,co=Math.cos(h),si=Math.sin(h);
 if(!ROH||ROH.i!==k||ROH.C!==C){ROH={i:k,C:C,r:A.malKarren(C.nr,h,k>=1000),R:NEU&&C.R[Math.round(i/4)%24]||[]};return false}var r=ROH.r;
 if(!ROH.c){var c=ROH.c=L4._leinwand(r.w,r.hh+oben),g=c.getContext('2d');
  g.drawImage(r.h,0,oben);var L=C.lad.map(function(a,n){var p=A.LP[n];return{a:a,n:n,x:p[0]*co-p[1]*si,y:(p[0]*si+p[1]*co)*K-p[2],s:p[0]*si+p[1]*co+p[2]*2}}).sort(function(a,b){return a.s-b.s});
  L.forEach(function(q){g.drawImage(A.ware(q.a,q.n),Math.round(q.x)-15-r.ox,Math.round(q.y)-26-r.oy+oben)});g.drawImage(r.v,0,oben);return false}
 for(var j=0;j<2&&ROH.R.length<10;j++){var w=L4._leinwand(46,46),n=ROH.R.length;A.radMalen(w,NEU?Math.round(i/4)/24*TAU:h,(n%5)/40*TAU,C.rad,n>4,17);ROH.R.push(w);M.bytes+=46*46*4}if(ROH.R.length<10)return false;if(NEU)C.R[Math.round(i/4)%24]=ROH.R;
 var x0=r.ox,x1=r.ox+r.w,rx=Math.abs(si)*16+23,ry=Math.abs(co)*16*K;
 C.B[k]={c:ROH.c,ox:r.ox,oy:r.oy-oben,R:ROH.R,co:co,si:si,bw:Math.ceil(Math.max(-x0,x1,rx,18+22*Math.abs(co)))+2,bh:Math.ceil(Math.max(60-Math.min(0,r.oy+30),ry+42,-r.oy+4))+2,unten:Math.ceil(Math.max(r.oy+r.hh,ry+8,13+14*Math.abs(si)))+2};M.bytes+=ROH.c.width*ROH.c.height*4;ROH=null;return true}
function blatt(h){var i=hi(h),b=null,o;for(o=0;o<HN/2&&!b;o++)b=C.B[(i+o)%HN]||C.B[(i-o+HN)%HN];return b}
// Halb durchs Tor: Was schon hinter der Torlinie ist, liegt unter Sturz und Gebiss (eigene Figur knapp hinter dem Tor), davor kommt nur der untere Teil
function torTeilung(){var n=C.fern,f=C.fig,G=C.tor&&C.tor.fy,an=G&&C.z==='folgt'&&f.y+1>G&&C.qy<G+2&&f.y-G<70&&Math.abs(Math.sin(C.hq))>.8;C.schnitt=an?G-45:0;if(!n)return;if(!an){n.x=n.y=n.fy=-9999;return}n.x=f.x;n.y=f.y;n.fy=G-1;n.bw=f.bw;n.bh=f.bh+4;n.unten=f.unten+f.y-G+2}
function karrenVorn(g){if(!C||!C.schnitt){karrenMalen(g);return}g.save();g.beginPath();g.rect(C.fig.x-120,C.schnitt,240,200);g.clip();karrenMalen(g);g.restore()}
function karrenMalen(g){var b=C&&(C.z==='steht'&&C.B[1000+hi(C.h)]||blatt(C.h)),hub=C&&C.hub|0;if(!b)return;
 var x=C.fig.x,y=C.fig.y,s=b.co>=0?1:-1,lx=-b.si*16*s,ly=Math.abs(b.co)*16*K,ph=((Math.round(C.rot/TAU*40)*s%5)+5)%5,a=g.globalAlpha;
 g.globalAlpha=a*C.a*.24;g.fillStyle='#1d160c';g.beginPath();g.ellipse(x,y+2,18+22*Math.abs(b.co),9+14*Math.abs(b.si),0,0,TAU);g.fill();g.globalAlpha=a*C.a;
 g.drawImage(b.R[5+ph],Math.round(x-lx-23),Math.round(y-ly-17-23));g.drawImage(b.c,x+b.ox,y+b.oy-hub);g.drawImage(b.R[ph],Math.round(x+lx-23),Math.round(y+ly-17-23));if(C.r)haende(g);g.globalAlpha=a}
function karrenSchritt(dt,t){var f=C.fig;if(C.z==='folgt'&&C.r)zugSchritt(dt,t);else if(C.z==='folgt'){var m=figur(C.id);if(m){var px=m.x,py=(m.fy+2)/K,ax=C.x,ay=C.y/K,dx=px-ax,dy=py-ay,l=Math.hypot(dx,dy);
   var zg=ZUG+4+24*Math.abs(dy)/(l||1);if(l>zg){var nx=px-dx/l*zg,ny=py-dy/l*zg;C.rot+=Math.hypot(nx-ax,ny-ay)/17;C.x=nx;C.y=ny*K;C.h=Math.atan2(dy,dx)}C.an=true}
  else if(C.an&&W[C.id]&&W[C.id].da){C.z='steht';C.t=t}}
 else if(t-C.t>90||t-C.t>25&&!imBild(C.x,C.y)){C.a-=dt/1.2;if(C.a<=0){karrenWeg();return}L4.neuStelle({x:C.x-112,y:C.y-112,w:224,h:172})}
 var b=C&&C.an&&blatt(C.h);if(b){f.bw=b.bw+(C.r?6:0);f.bh=b.bh+(C.r?6:0);f.unten=b.unten;f.x=Math.round(C.r?C.zx:C.x);f.y=Math.round(C.r?C.zy:C.y);f.fy=f.y+1;if(C.r&&C.zuviel)f.x=f.y=f.fy=-9999;if(C.r)torTeilung()}}
function karrenWeg(){if(!C)return;if(C.r){loslassen();L4.entferne('sl9-karren-vorn')}L4.entferne('sl9-karren');clearTimeout(BAUZ);BAUZ=0;for(var i in C.B){var b=C.B[i];b.c.width=b.c.height=0;b.R.forEach(function(r){r.width=r.height=0})}C=null;MANN={};ROH=null;M.bytes=0}
function imBild(x,y){var c=L4.kamera();return Math.abs(x-c.x)<c.cw/2/c.z+110&&Math.abs(y-c.y)<c.ch/2/c.z+110}
var FM={};function figur(id){var f=FM[id],A=L4.figuren();if(!f||A.indexOf(f)<0){var n='sf5-'+id;f=null;for(var i=0;i<A.length;i++)if(A[i].id===n){f=A[i];break}if(!f)return null;FM[id]=f}return f.x<-900?null:f}

// ══════ SL9a: Ziehen wie echt. Das Querholz folgt der Bahn (L4KARREN.bahn), die Achse zieht nach; Hände, Füße und Räder rechnen sich aus demselben Weg ══════
// C.r {Kennung: {id, zieht, f (Figur aus leute.js), x, y, weg, bild}}, C.ph stemmt → rollt → (ruht | haelt → stemmt) → aus. Vorlage: die Körperneigung in Bildpunkten zwischen Hüfte und Hals
var SCHWER=3,TEMPO_Z=46,TEMPO_S=34,VORL={auf:4,normal:14,schwer:18,stemmt:20},DB=12,DS=13,BW=64,BH=76,BX=30,BY=66,MANN={};
function zugNeu(id,n,helfer){var A=root.L4KARREN,P=L4.weg({x:X0,y:Y0},'warehouse');if(!A.bahn||!A.lage||!P||P.length<3||!root.L4MARKT||!L4MARKT.werk)return false;var Q=[],i,l;
 P.forEach(function(p){var q=Q[Q.length-1];if(!q||Math.hypot(p.x-q[0],p.y-q[1])>2)Q.push([p.x,p.y])});var b=Q[Q.length-1];
 if(Math.hypot(b[0]-1123,b[1]-1114)<4){while(Q.length>2&&Q[Q.length-1][1]<1300)Q.pop();Q.push([800,1300],[806,1262],[848,1222],[888,1180],[930,1146],[985,1128],[1050,1122],[1124,1121])}      // hinter dem Tor die gemalte Fahrspur entlang, am Ende längs vor dem Lagerhaus
 var R=[Q[0]];for(i=1;i<Q.length-1;i++){[[Q[i-1],-1],[Q[i+1],1]].forEach(function(e){var d=Math.hypot(e[0][0]-Q[i][0],e[0][1]-Q[i][1]),s=Math.min(14,d*.3)/d,p=[Q[i][0]+(e[0][0]-Q[i][0])*s,Q[i][1]+(e[0][1]-Q[i][1])*s];R.push(p)})}R.push(Q[Q.length-1]);
 C.B2=A.bahn(R,-Math.PI/2);C.d=0;C.v=0;C.ph='stemmt';C.pt=0;C.r={};C.R={};C.nr=3;C.rad=0;C.schwer=n>=SCHWER;C.hub=0;C.ln=VORL.auf;C.warte=0;C.blick=0;C.rast=0;
 for(i=0;i<C.B2.n&&!C.rast;i++)if(C.B2.ly[i]<1486)C.rast=i*3;      // kurze Rast vor dem Tor, danach sieht man das Anrucken
 var da={};for(i=0;i<C.B2.n;i++){var j=hi(C.B2.h[i]);if(!da[j]){da[j]=1;C.offen.push(j)}}C.offen.push(1000+hi(C.B2.h[C.B2.n-1]));C.tor=L4.bilder().filter(function(b){return b.id==='gb12-haus'})[0]||null;
 C.fern=L4.figur({id:'sl9-karren-vorn',art:'karren',x:-9999,y:-9999,fy:-9999,bw:112,bh:112,unten:60,male:karrenMalen});
 C.r[id]={id:id,zieht:true,weg:0,H:null};if(helfer!=null)C.r[helfer]={id:helfer,zieht:false,weg:7,H:null};for(i in C.r)mannHolen(+i);zugLage();return true}
function bereit(){for(var i in C.r)if(!MANN[i]||!MANN[i].P&&!MANN[i].fehlt)return false;return true}
// Lage des Karrens: gezeichnet wird in einer der 96 Richtungen, der kleine Rundungsfehler verteilt sich auf Achse und Querholz; die Hände richten sich nach dem gezeichneten Holz
function zugLage(){var q=root.L4KARREN.lage(C.B2,C.d);C.x=q.x;C.y=q.y;C.h=q.h;C.lx=q.lx;C.ly=q.ly;var h=hi(q.h)/HN*TAU,vx=Math.cos(h)*ZUG,vy=Math.sin(h)*ZUG*K;C.hq=h;C.zx=Math.round((q.x+q.lx-vx)/2+(C.ds||0)*Math.cos(h));C.zy=Math.round((q.y+q.ly-vy)/2+(C.ds||0)*Math.sin(h)*K);C.qx=C.zx+vx;C.qy=C.zy+vy}
function zugSchritt(dt,t){var i,r,Z=null;for(i in C.r)if(C.r[i].zieht)Z=C.r[i];
 if(!C.an){if(!Z.f)return;C.an=true;C.pt=0}      // los geht es, sobald leute.js ihn zeigt
 if(!W[Z.id]||W[Z.id].z!=='heim'||Z.f.mode==='drinnen'){C.d=C.B2.len;C.v=0;C.ds=0;zugLage();loslassen();C.z='steht';C.hub=0;C.t=t;return}      // Feld stand still oder er wird woanders gebraucht: der Karren steht am Ziel
 C.zuviel=!Z.f.sicht;C.pt+=dt;C.ds=0;var rest=C.B2.len-C.d,V=C.schwer?TEMPO_S:TEMPO_Z,ziel=0,soll=C.schwer?VORL.schwer:VORL.normal;
 if(C.ph==='stemmt'){soll=VORL.stemmt;C.hub=C.pt>.2?2:C.hub;if(C.pt>.45)C.ds=Math.sin((C.pt-.45)*13)*1.6*Math.min(1,(C.pt-.45)*3);if(C.pt>(C.schwer?1.35:1)){C.ph='rollt';C.pt=0;C.ds=0}}
 else if(C.ph==='rollt'){C.blick-=dt;if(C.blick<=0){C.blick=.25;C.zu=C.warte<9&&!vornFrei()}var halt=C.rast?C.rast-C.d:1e9;
  ziel=C.zu?0:Math.min(V,Math.sqrt(2*20*Math.max(0,Math.min(rest,halt)))+2);if(C.v<V*.8&&ziel>=V)soll=VORL.stemmt;else if(ziel<C.v-1||ziel<V*.7)soll=9;
  if(C.zu&&C.v<.5){C.ph='haelt';C.pt=0}else if(halt<.8){C.rast=0;C.ph='ruht';C.pt=0;C.v=0}else if(rest<.8){C.ph='aus';C.pt=0;C.v=0}}
 else if(C.ph==='haelt'){soll=VORL.auf;C.warte+=dt;C.blick-=dt;if(C.blick<=0){C.blick=.25;if(C.warte>=9||vornFrei()){C.ph='stemmt';C.zu=false;C.pt=.2}}}
 else if(C.ph==='ruht'){soll=VORL.auf;if(C.pt>2.6){C.ph='stemmt';C.pt=0}}
 else if(C.ph==='aus'){soll=2;if(C.pt>.55)C.hub=Math.max(0,2-Math.floor((C.pt-.55)*14));if(C.pt>.95){zugLage();loslassen();C.z='steht';C.hub=0;C.t=t;return}}
 if(C.ph==='rollt'){C.v+=Math.max(-(C.zu?90:34)*dt,Math.min((C.schwer?20:30)*dt,ziel-C.v));if(C.v<0)C.v=0}else C.v=0;
 C.ln+=Math.max(-26*dt,Math.min(30*dt,soll-C.ln));var ax=C.x,ay=C.y,ox=C.lx,oy=C.ly,alt=C.h;C.d=Math.min(C.B2.len,C.d+C.v*dt);zugLage();
 C.rot+=Math.hypot(C.x-ax,(C.y-ay)/K)/17;Z.weg+=Math.hypot(C.lx-ox,(C.ly-oy)/K);      // das Rad rollt den Weg der Achse ab, der Mann geht den des Querholzes
 for(i in C.r){r=C.r[i];if(!r.zieht)r.weg+=Math.hypot(C.x-ax-60*(Math.cos(C.h)-Math.cos(alt)),(C.y-ay)/K-60*(Math.sin(C.h)-Math.sin(alt)));mannLage(r);if(r.f&&r.f.sicht)setzen(r)}}
// Wie auf dem Karrenplatz: gut eine Sekunde vorausschauen, wer schon da steht, zählt nicht noch einmal
function vornFrei(){var A=root.L4KARREN,L;if(!A.mitKunden||!A.stoss)return true;try{L=A.mitKunden()}catch(e){return true}for(var s=.4;s<1.7;s+=.4){var q=A.lage(C.B2,Math.min(C.B2.len,C.d+(C.schwer?TEMPO_S:TEMPO_Z)*s)),x=q.lx+Math.cos(q.h)*14,y=q.ly+Math.sin(q.h)*14*K;for(var i=0;i<L.length;i++)if(A.stoss(x,y,L[i],s,13,6)&&!A.stoss(C.lx+Math.cos(C.h)*14,C.ly+Math.sin(C.h)*14*K,L[i],0,13,6))return false}return true}
function seitlich(){return Math.abs(Math.sin(C.hq))<.42}
function mannLage(r){var co=Math.cos(C.hq),si=Math.sin(C.hq),m=MANN[r.id],P=m&&m.P,d;
 if(seitlich()&&P){d=r.zieht?P.griffX:-P.schubX-(C.ln-14)*.25;var a=r.zieht?ZUG:-47,s=co<0?-1:1;r.x=C.zx+a*co+s*d;r.y=C.zy+a*si*K+(r.zieht?0:3);r.sort=Math.max(r.y,C.zy+2)}
 else{d=r.zieht?ZUG+DB:-47-DS;r.x=C.zx+d*co;r.y=C.zy+d*si*K;r.sort=r.y}r.x=Math.round(r.x);r.y=Math.round(r.y)}
// leute.js fragt je Bild: true = Platz und Bild kommen von hier
function fuehrt(f){var r=C&&C.r&&C.z==='folgt'&&C.r[f.id];if(!r)return false;var w=W[f.id];if(!w||w.z!=='heim')return false;if(r.f!==f){r.f=f;f.mal=function(g){return mannMalen(g,r)};mannLage(r);if(!C.an&&r.zieht)schleife()}
 f.x=r.x;f.fy=r.y;f.vor=Math.round(r.y)-Math.round(r.sort);f.lift=0;f.bob=0;f.seite=0;f.row=Math.cos(C.hq)<-.1?1:0;f.col=C.v>1?Math.floor(r.weg/4.2)&7:8;return true}
function setzen(r){var f=r.f;f.x=r.x;f.fy=r.y;f.vor=Math.round(r.y)-Math.round(r.sort);f.fig.x=r.x;f.fig.y=f.fig.fy=Math.round(r.sort)}
// Hände weg vom Holz: Ab jetzt geht jeder wieder selbst (leute.js plant seinen Weg von hier aus neu)
function loslassen(){for(var i in C.r){var r=C.r[i],f=r.f;if(f){f.mal=null;f.vor=0;if(f.mode==='weg')f.mode='da';f.planKey=''}if(!r.zieht&&W[i]&&W[i].was==='schieben')frei(+i);if(MANN[i])MANN[i].V.clear()}C.r={};ST++}

// ── Der Mann: Einzelteile aus seinen eigenen Streifen (deichsel und schieben, vorn und von hinten), je Richtung, Schritt und Neigung zusammengesetzt ──
function mannHolen(id){var m=MANN[id]={P:null,fehlt:false,V:new Map()},S=root.AT3SPIEL,k=S&&S.kern&&S.kern();if(!k||!k.glaDaten){m.fehlt=true;return}
 k.glaDaten({person:id}).then(function(r){if(!r||!r.g)throw new Error('no data '+id);return L4MARKT.werk.frage('uebungsbild',{gs:[['deichsel',0],['deichsel',1],['schieben',0],['schieben',1]].map(function(u,i){return{id:i+1,g:r.g,uebung:u[0],dir:0,rueck:u[1]}})})}).then(function(r){
  var B=r.bilder;if(MANN[id]!==m||B.length<4||B.some(function(b){return !b})){m.fehlt=true;B.forEach(function(b){if(b&&b.bild&&b.bild.close)b.bild.close()});if(MANN[id]===m)throw new Error('uebungsbild '+(r.fehler||''));return}      // in Häppchen: je Streifen einer, dann die Teile
  return B.reduce(function(p,b,i){return p.then(function(){return new Promise(function(ok){setTimeout(function(){B[i]=lies(b);ok()},30)})})},Promise.resolve()).then(function(){return new Promise(function(ok){setTimeout(ok,30)})}).then(function(){if(MANN[id]===m)m.P=teile(B)})}).catch(function(e){m.fehlt=true;M.fehler=String(e&&e.stack||e).slice(0,400)})}
function lies(b){var c=L4._leinwand(b.cw*12,b.ch),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(b.bild,0,0);var d=new Uint32Array(g.getImageData(0,0,c.width,c.height).data.buffer),w=c.width;if(b.bild.close)b.bild.close();c.width=c.height=0;
 return{cw:b.cw,ax:b.ax,ay:b.ay,at:function(i,x,h){x+=b.ax;h=b.ay-h;return x<0||h<0||x>=b.cw||h>=b.ch?0:d[h*w+i*b.cw+x]}}}
function da(p){return p>>>24>150}
// zusammenhängende Stücke einer Zeile [von, bis]
function stueck(S,i,h){var R=[],a=null;for(var x=-S.ax;x<=S.cw-S.ax;x++){var v=da(S.at(i,x,h));if(v&&a==null)a=x;if(!v&&a!=null){R.push([a,x-1]);a=null}}return R}
function oben(S,i){for(var h=S.ay;h>0;h--)if(stueck(S,i,h).length)return h;return 40}
function teile(S){var P={F:S[0],R:S[1],SF:S[2],SR:S[3]},R=S[1],Q=S[3],h,x,z,n;
 var f0=stueck(R,0,0).pop(),f6=stueck(R,6,0)[0];P.st=Math.max(14,Math.min(22,(f0[0]+f0[1]-f6[0]-f6[1])/2));P.top=oben(R,0);P.gurt=Math.round(P.top*.36);
 // Rumpf und Kopf von hinten: linke Hälfte des Schiebebilds (dort liegt kein Arm davor), an der Mittellinie gespiegelt
 var T=oben(Q,0),hb=Math.round(T*.4),hn=Math.round(T*.73),kl=(stueck(Q,0,Math.round(T*.86))[0]||[0])[0];for(h=Math.round(T*.82);h>T*.62;h--){z=stueck(Q,0,h)[0];if(z&&z[0]<kl-1){hn=h+1;break}}
 z=stueck(Q,0,hn+2)[0];var nx=(z[0]+z[1])/2,zb=stueck(Q,0,hb+2)[0],bx=zb[0]+Math.max(5,nx-stueck(Q,0,hn-4)[0][0]);P.hb=hb;P.hn=hn;P.T=T;P.lang=Math.hypot(hn-hb,nx-bx);P.zeilen=[];
 for(h=Math.round(T*.2);h<=T;h++){z=stueck(Q,0,h)[0];var L=[];if(z&&h>hn){z=[z[0],stueck(Q,0,h).pop()[1]];for(x=z[0]-1;x<=z[1]+1;x++)L.push(Q.at(0,x,h));P.zeilen[h]={a:L,l:-(z[1]-z[0])/2-1}}
  else if(z){var ax=h<hb?bx:bx+(nx-bx)*(h-hb)/(hn-hb),l=h<hb?Math.max(z[0],stueck(Q,0,hb)[0][0]-1):z[0];n=Math.max(3,Math.round(ax-l));for(x=0;x<=n;x++)L.push(Q.at(0,l-1+x,h));P.zeilen[h]={a:L.concat(L.slice(0,-1).reverse()),l:-n}}}
 P.halb=Math.max(5,-P.zeilen[hn-3].l);
 // Arm: vom Handende bis dort, wo der Rumpf oder die andere Hand anfängt; begradigt über die Mitte je Spalte
 var xh=99;for(h=16;h<30;h++){z=stueck(R,0,h)[0];if(z&&h>P.gurt)xh=Math.min(xh,z[0])}P.hand=xh;P.arm=[];var unten0=0;
 for(x=xh;x<xh+20;x++){var o=null,u=null;for(h=Math.round(T*.75);h>P.gurt+1;h--){if(da(R.at(0,x,h))){if(o==null)o=h;u=h}else if(o!=null)break}if(o==null)break;if(x>xh+7&&(o-u>8||u<unten0-1))break;unten0=u;P.arm.push({x:x,m:(o+u)/2,o:o,u:u})}
 while(P.arm.length>9&&P.arm[P.arm.length-1].o-P.arm[P.arm.length-1].u>7)P.arm.pop();
 var hm=P.arm[2],am=P.arm[Math.min(P.arm.length-1,10)],ph=R.at(0,hm.x,Math.round(hm.m)),pa=R.at(0,am.x,Math.round(am.m));P.hell=[0,8,16].map(function(s){return Math.max(1,Math.min(1.6,((ph>>s)&255)/Math.max(20,(pa>>s)&255)))});
 // Unterschenkel und Ferse aus dem vorderen Bein
 P.bein=[];var fw=f0[1]-f0[0]+1;for(h=-1;h<=11;h++){z=stueck(R,0,h).pop();if(!z)z=f0;var b=h<4?Math.ceil(fw*.62):Math.min(z[1]-z[0]+1,Math.ceil(fw*.62)),v=h<4?z[0]:z[1]-b+1;L=[];for(x=0;x<b;x++)L.push(R.at(0,v+x,h));if(h<4)L[b-1]=R.at(0,z[1],h)||L[b-1];P.bein.push(L)}
 P.griffX=-(xh+2);P.schubX=21*P.st/18;return P}
// Malen in ein Feld aus Bildpunkten (BW × BH, Fuß bei BX, BY)
var FELD=new Uint32Array(BW*BH);
function punkt(x,y,p,hell){var a=p>>>24;if(a<50)return;x=Math.round(x)+BX;y=Math.round(y)+BY;if(x<0||y<0||x>=BW||y>=BH)return;if(hell)p=(p&0xff000000|Math.min(255,(p&255)*hell[0])|Math.min(255,(p>>8&255)*hell[1])<<8|Math.min(255,(p>>16&255)*hell[2])<<16)>>>0;
 var k=y*BW+x,q=FELD[k];if(a>235||!q){FELD[k]=p;return}var u=a/255,m=function(s){return Math.round((p>>>s&255)*u+(q>>>s&255)*(1-u))};FELD[k]=((Math.max(a,q>>>24)<<24)|m(16)<<16|m(8)<<8|m(0))>>>0}
function armMalen(P,hx,hy,sx,sy,hell,sp){var A=P.arm,n=A.length-1,l=Math.hypot(sx-hx,sy-hy)||1,dx=(sx-hx)/l,dy=(sy-hy)/l,x0=Math.floor(Math.min(hx,sx))-5,x1=Math.ceil(Math.max(hx,sx))+5,y0=Math.floor(Math.min(hy,sy))-5,y1=Math.ceil(Math.max(hy,sy))+5;
 for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){var t=(x-hx)*dx+(y-hy)*dy,s=((x-hx)*dy-(y-hy)*dx)*(sp?-1:1),c=t<0?2+t:2+t/l*(n-2);if(c<0||c>n+.4)continue;var a=A[Math.min(n,Math.round(c))],h=Math.round(a.m+s*1.08);if(h>a.o+1||h<a.u-1)continue;var p=P.R.at(0,a.x,h);if(p>>>24>90)punkt(x,y,p,hell&&c>4.5?hell:null)}}
function schatten(b,h){for(var y=-h;y<=h;y++)for(var x=-b;x<=b;x++)if(x*x/(b*b)+y*y/(h*h)<=1){var k=(y+BY+1)*BW+x+BX;if(!FELD[k])FELD[k]=0x48101820}}
// Von hinten und schräg: Füße, Hüfte, Hals und Hände stehen im Feld (vor = in Fahrtrichtung, quer, hoch) und werden wie der Karren ins Bild gerechnet
function hinten(P,zieht,i,weg,ln){var h=i/HN*TAU,co=Math.cos(h);ln*=1-.38*Math.abs(co);var si=Math.sin(h),st=P.st,g=P.st/18,X=function(v,q){return v*co-q*si},Y=function(v,q,z){return(v*si+q*co)*K-z},cyc=((weg%(2*st))+2*st)%(2*st),u=(cyc%st)/st,re=cyc<st?1:-1,q,z,n,j,y,H=[];
 var wipp=1.8*Math.sin(u*Math.PI),hoch=P.hb-2-Math.max(0,(ln-14)*.35)+wipp,TH=Math.sqrt(Math.max(30,P.lang*P.lang-ln*ln*.55)),hv=1.5+ln*.08,qf=4.2*g;
 // Hände: am Querholz (21 hoch, dazu das Anheben) oder am hinteren Brett
 var sq=P.halb-2.5,nv=hv+ln,nh=hoch+TH,gq=zieht?Math.min(15,sq+4):Math.min(11,sq+1),gv=zieht?-DB:DS,gh=zieht?21+2:31,ARM=[-1,1].map(function(s){return{s:s,hx:X(gv,s*gq),hy:Y(gv,s*gq,gh),sx:X(nv-1,s*sq),sy:Y(nv-1,s*sq,nh-3)}});
 function arm(a){armMalen(P,a.hx,a.hy,a.sx,a.sy,P.hell,a.s*(zieht?1:-1)>0);H.push([a.hx,a.hy])}
 var fern=co>=0?-1:1,schraeg=Math.abs(co)>.3;      // fern: der abgewandte Arm liegt hinter dem Rumpf
 ARM.forEach(function(a){if(!zieht&&(si<0||a.s===fern)||zieht&&(si>=0||schraeg&&a.s===fern))arm(a)});
 [fern,-fern].forEach(function(s){var steht=s===re,v=steht?st/2-u*st:-st/2+st*(u<.12?0:u>.88?1:(u-.12)/.76),lift=steht?0:3*Math.sin(u*Math.PI),ob=Math.round(P.hb*.8);
  for(z=ob;z>=-1;z-=.5){var L=P.bein[Math.min(Math.floor(z),10)+1],w=Math.max(0,(z-2)/(ob-2)),vv=v+(hv-v)*w,qq=s*qf;var bx=X(vv,qq),by=Y(vv,qq,z+lift*(1-w));for(j=0;j<L.length;j++)punkt(bx+(s<0?j:L.length-1-j)-(L.length-1)/2,by,L[j])}});
 for(z=Math.round(P.T*.2);z<P.hb;z++){var r=P.zeilen[z];if(!r)continue;for(j=0;j<r.a.length;j++)punkt(X(hv,0)+r.l+j,Y(hv,0,z+hoch-P.hb),r.a[j])}
 var y0=Y(hv,0,hoch),y1=Y(nv,0,nh);n=Math.max(4,Math.ceil(y0-y1)+1);for(j=0;j<=n;j++){var f=j/n;r=P.zeilen[n-j<3?P.hn-n+j:Math.round(P.hb+j/Math.max(1,n-3)*(P.hn-3-P.hb))];if(r)for(q=0;q<r.a.length;q++)punkt(X(hv+ln*f,0)+r.l+q,y0+(y1-y0)*f,r.a[q])}
 for(z=P.hn+1;z<=P.T;z++){r=P.zeilen[z];if(r)for(j=0;j<r.a.length;j++)punkt(X(nv+(z-P.hn)*.1,0)+r.l+j,y1-(z-P.hn),r.a[j])}
 ARM.forEach(function(a){if(!zieht&&!(si<0||a.s===fern)||zieht&&!(si>=0||schraeg&&a.s===fern))arm(a)});schatten(10,4);return H}
// Seitlich: der Streifen selbst; zwischen seinen zwölf Bildern rücken die Beine so nach, dass der Standfuß stehen bleibt. Die nahe Hand fasst bis ans Holz nach
var GANG=[0,1/18,5/18,.5,14/18,17/18,1],SENK=[4,3.5,2.5,2,2.5,3.5,4];
function seite(P,zieht,weg,ln,si){var st=P.st,cyc=((weg%(2*st))+2*st)%(2*st),u=(cyc%st)/st,b=0,i,x,h,p;for(i=1;i<7;i++)if(Math.abs(GANG[i]-u)<Math.abs(GANG[b]-u))b=i;var f=(b+(cyc>=st?6:0))%12,rest=(u-GANG[b])*st,e=(ln-14)/22,g=P.gurt,S=P.F,H=[],hx=P.hand+2;
 for(h=zieht?60:g;h>=-1;h--)for(x=-S.ax;x<S.cw-S.ax;x++){p=S.at(f,x,h);if(!p||h<4&&p>>>24<150)continue;var dx=h<g?-rest*(1-Math.max(0,h)/g):h>18?e*(h-18):0,dy=0;if(h>g&&x<-1)dy=3*Math.min(1,(-1-x)/(-1-P.hand));punkt(x+dx,-h-dy,p)}
 if(zieht){var B=SENK[0]-SENK[b],wx=P.hand+15*st/18+e*7,wy=-(24*st/18+B);var na=hx-Math.round(8*si);      // das nahe Ende des Querholzes liegt bei schräger Fahrt etwas weiter vorn
  armMalen(P,na,-16,wx,wy,P.hell,false);H=[[na,-16],[hx,-23]]}
 else{var a=(SENK[b]-2.4)*-1;for(h=60;h>=g;h--)for(x=-P.SF.ax;x<P.SF.cw-P.SF.ax;x++){p=P.SF.at(1,x,h);if(p)punkt(x+e*Math.max(0,h-g),-h-a,p)}}
 schatten(13,4);return H}
function mannMalen(g,r){var m=MANN[r.id],P=m&&m.P;if(!P)return false;var si2=seitlich(),i=hi(C.hq),sp=si2&&Math.cos(C.hq)<0,w=Math.round((((r.weg%(2*P.st))+2*P.st)%(2*P.st))/2)*2,ln=Math.round(C.ln/2)*2,k=(si2?'s':'')+i+'|'+w+'|'+ln,v=m.V.get(k);
 if(!v){var t0=root.performance.now();FELD.fill(0);var H=si2?seite(P,r.zieht,w,ln,Math.sin(C.hq)):hinten(P,r.zieht,i,w,ln),c;if(m.V.size>=26){var a=m.V.keys().next().value;c=m.V.get(a).c;m.V.delete(a)}else{c=L4._leinwand(BW,BH);M.bytes+=BW*BH*4}
  var x=c.getContext('2d');x.putImageData(new ImageData(new Uint8ClampedArray(FELD.buffer.slice(0)),BW,BH),0,0);v={c:c,H:H};m.V.set(k,v);M.mannMax=Math.max(M.mannMax||0,root.performance.now()-t0);M.mannN=(M.mannN|0)+1}
 r.v=v;r.sp=sp;if(sp){g.save();g.translate(r.x,0);g.scale(-1,1);g.drawImage(v.c,-BX,r.y-BY);g.restore()}else g.drawImage(v.c,r.x-BX,r.y-BY);return true}
// Die Fäuste liegen über dem Holz: Der Karren malt sie nach sich selbst noch einmal
function haende(g){for(var i in C.r){var r=C.r[i],v=r.v;if(!v||!r.f||!r.f.sicht)continue;for(var j=0;j<v.H.length;j++){var x=Math.round(v.H[j][0])+BX-3,y=Math.round(v.H[j][1])+BY-3;if(!r.sp)g.drawImage(v.c,x,y,7,6,r.x-BX+x,r.y-BY+y,7,6)}}}

// ══════ Tiere: Meute der Hundehatz und Fang an der Leine. Zeichner aus 1.0, unverändert, in einem eigenen Worker (Verfahren aus unten/beastrium.js, SL8) ══════
var T=[],WK=null,WNR=0;
var HALS={hund:[16,21],baer:[15,20],katze:[18,22],stier:[24,28]};      // wo das Seil sitzt: neben und über der Fußmitte
var MASSE={hund:[84,58],baer:[120,82],katze:[112,78],stier:[132,92]};
function quelle(){return 'self.window=self;self.MG={s:{},clamp:function(v,a,b){return v<a?a:v>b?b:v},dist:function(a,b){return Math.hypot(a.x-b.x,a.y-b.y)},angle:function(a,b){return Math.atan2(b.y-a.y,b.x-a.x)}};var DA={},BASE='+JSON.stringify(new URL('../../',SKRIPT||root.location.href).href)+
 ',VV='+JSON.stringify(V)+';function lade(n){if(!DA[n]){importScripts(BASE+n+".js"+(VV?"?v="+VV:""));DA[n]=1}}\nonmessage=function(e){var d=e.data;try{lade(d.a);if(d.a!=="hund")lade(d.a+"-koepfe");var c=new OffscreenCanvas(d.cw*8,d.ch);('+zeichner.toString()+')(self,d,c);var b=c.transferToImageBitmap();postMessage({nr:d.nr,bild:b},[b])}catch(x){postMessage({nr:d.nr,fehler:String(x&&x.message||x)})}}'}
function zeichner(G,d,c){var g=c.getContext('2d'),fy=d.ch-4,k=d.rp*52/180,i,t=0;
 function male(i,fn){g.save();g.beginPath();g.rect(i*d.cw,0,d.cw,d.ch);g.clip();fn(i*d.cw+d.cw/2);g.restore()}
 if(d.a==='hund'){var H=G.DOG,ra=d.sorte;if(!ra){var q=Math.max(0,Math.min(6,d.stufe|0)),L=H.BREEDS.filter(function(b){return H.targetQ&&Math.abs(H.targetQ(b.soll)-q)<=1.2});if(!L.length)L=H.BREEDS;ra=L[(d.seed>>>0)%L.length].id}
  var Dh=H.create(ra,d.seed>>>0),a={dog:Dh,P:H.params(Dh),id:null,g:{dead:false,name:Dh.name},team:0,mode:d.lauf?'race':'stand',clock:1,duration:1,cyc:0,moveSpeed:0,wounds:[],gore:{},bleed:{},mouthBlood:0,energy:100,hit:0,z:0,spray:[],a:0,down:false,raceStretch:1};
  for(i=0;i<8;i++)male(i,function(x){a.cyc=i/8;a.moveSpeed=d.lauf?200:38*a.P.sz;H.draw(g,a,x,fy,k*180/81,1,{time:i*.07,noShadow:true,pool:false})});return}
 var X=d.a==='baer'?G.BAER:d.a==='stier'?G.STIER:G.KATZE,Dt=X.create(d.sorte||(d.a==='katze'?'masai':undefined),d.seed>>>0),b=X.actor(Dt,'stand');b.facing=1;X.go(b,'walk');for(i=0;i<150;i++){t+=1/30;X.step(b,1/30,t)}var c0=b.cyc||0;
 for(i=0;i<8;i++)male(i,function(x){b.cyc=c0+i/8;X.draw(g,b,x,fy,k*X.CM,1,{time:t+i*.08,noShadow:true})})}
function bestelle(q){if(!WK){try{var u=URL.createObjectURL(new Blob([quelle()],{type:'text/javascript'}));WK=new Worker(u);URL.revokeObjectURL(u);
   WK.onmessage=function(e){var d=e.data,x=T.filter(function(y){return y.nr===d.nr})[0];if(!x){if(d.bild)d.bild.close();return}if(d.bild)x.b=d.bild;else{x.fehlt=true;M.fehler=d.fehler}};
   WK.onerror=function(e){if(e.preventDefault)e.preventDefault();M.fehler='worker '+(e.message||'')}}catch(x){M.fehler=String(x);return}}
 WK.postMessage({nr:q.nr,a:q.a,sorte:q.sorte||null,seed:q.seed>>>0,stufe:q.stufe|0,lauf:!!q.lauf,cw:q.cw,ch:q.ch,rp:RP})}
function tierNeu(a,o){var m=MASSE[a],q=Object.assign({nr:++WNR,a:a,cw:m[0],ch:m[1],x:0,y:0,dir:0,d:0,b:null,t:jetzt()},o);
 q.fig=L4.figur({id:'sl9-tier-'+q.nr,art:'tier',x:-9999,y:-9999,fy:-9999,bw:m[0]/2+2,bh:m[1]+4,unten:6,male:function(g){tierMalen(g,q)}});T.push(q);M.tiere++;bestelle(q);schleife();return q}
function tierMalen(g,q){var x=q.fig.x,y=q.fig.y,w=q.cw*.3,m=q.an;g.fillStyle='rgba(29,22,12,.24)';g.beginPath();g.ellipse(x,y,w,3.5,0,0,TAU);g.fill();
 if(m){var hx=m.x+(m.x<x?5:-5),hy=m.fy-23,hl=HALS[q.a],nx=x+(q.dir?-1:1)*hl[0],ny=y-hl[1];for(var i=0;i<=30;i++){var u=i/30;g.fillStyle=i&1?'#3a2814':'#7a5a2e';g.fillRect(Math.round(hx+(nx-hx)*u),Math.round(hy+(ny-hy)*u+Math.sin(u*Math.PI)*7),2,2)}}
 if(!q.b)return;var c=Math.floor(q.d/(q.lauf?11:7))&7;if(!q.dir){g.drawImage(q.b,c*q.cw,0,q.cw,q.ch,x-q.cw/2,y-q.ch+4,q.cw,q.ch);return}
 g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(q.b,c*q.cw,0,q.cw,q.ch,-q.cw/2,y-q.ch+4,q.cw,q.ch);g.restore()}
function pfad(P){var l=[0];for(var i=1;i<P.length;i++)l.push(l[i-1]+Math.hypot(P[i].x-P[i-1].x,P[i].y-P[i-1].y));return{P:P,l:l,len:l[l.length-1]}}
function meute(H,raus,q){var P=L4.weg('beastrium',{x:X0,y:Y0});if(!P||P.length<2)return;if(!raus)P=P.slice().reverse();var pf=pfad(P);
 H.slice(0,6).forEach(function(h,i){tierNeu('hund',{lauf:true,seed:h.seed,stufe:h.stufe,pf:pf,d:-34*i-20,quer:i%2?9:-7,v:92+(i*5)%7})});if(!raus)T[T.length-1].spruch='hunde'}
var KLASSE={wildhund:'hund',wolf:'hund',baer:'baer',rind:'stier',katze:'katze'};
function leine(id,fang,z){var L=z&&z.ladung||[];fang.forEach(function(f,i){var e=L.filter(function(x){return x.id===f.id})[0]||{},a=KLASSE[e.klasse]||'hund';
  tierNeu(a,{an:null,mann:id,hinter:46+i*52,spur:[],seed:(f.id||1)%4294967296,stufe:e.stufe,sorte:e.sorte||(e.klasse==='wolf'?'wolf':a==='hund'?'molosser':null)})})}
function tierSchritt(q,dt){var f=q.fig,ox=q.x,i;
 if(q.pf){q.d+=q.v*dt;if(q.d>=q.pf.len||jetzt()-q.t>FERN){tierWeg(q);return}if(q.d<=0)return;i=1;while(i<q.pf.l.length-1&&q.pf.l[i]<q.d)i++;var a=q.pf.P[i-1],b=q.pf.P[i],s=q.pf.l[i]-q.pf.l[i-1]||1,u=(q.d-q.pf.l[i-1])/s,dx=(b.x-a.x)/s,dy=(b.y-a.y)/s,e=Math.min(1,q.d/30,(q.pf.len-q.d)/30);
  q.x=a.x+(b.x-a.x)*u-dy*q.quer*e;q.y=a.y+(b.y-a.y)*u+dx*q.quer*e;if(dx>.2)q.dir=0;else if(dx<-.2)q.dir=1;if(q.spruch&&q.y<1500&&dy<0){sage(q.x,q.y,spruch(q.spruch),L4.sprecher&&L4.sprecher(q,function(){return{x:q.fig.x,y:q.fig.y-HALS[q.a][1]-16}}));q.spruch=null}}
 else{var m=figur(q.mann);if(!m){f.x=f.y=f.fy=-9999;q.an=null;if(q.war&&(!W[q.mann]||W[q.mann].da))tierWeg(q);return}q.an=m;q.war=true;var S=q.spur,n=S.length;if(!n||Math.hypot(S[n-1][0]-m.x,S[n-1][1]-m.fy)>=2)S.push([m.x,m.fy]);
  var rest=q.hinter,x=m.x,y=m.fy;for(i=S.length-1;i>=0;i--){var l=Math.hypot(S[i][0]-x,S[i][1]-y);if(l>=rest){x+=(S[i][0]-x)*rest/l;y+=(S[i][1]-y)*rest/l;rest=0;break}rest-=l;x=S[i][0];y=S[i][1]}if(i>4)S.splice(0,i-3);
  if(rest>0)y+=rest;var g=Math.hypot(x-(q.x||x),y-(q.y||y));q.d+=g;q.x=x;q.y=y;if(m.x-x>8)q.dir=0;else if(m.x-x<-8)q.dir=1;
  f.bw=Math.max(q.cw/2,Math.abs(m.x-x)+8)+2;f.bh=Math.max(q.ch,y-m.fy+34)+4;f.unten=Math.max(6,m.fy-y+4)}
 f.x=Math.round(q.x);f.y=f.fy=Math.round(q.y)}
function tierWeg(q){L4.entferne(q.fig.id);if(q.b){q.b.close();q.b=null}T=T.filter(function(x){return x!==q});if(!T.length&&WK){WK.terminate();WK=null}}
function tiereWeg(){T.slice().forEach(tierWeg)}
function aufraeumen(t){if(C&&C.z==='folgt'&&t-C.t>FERN+60)karrenWeg();T.slice().forEach(function(q){if(t-q.t>FERN+60)tierWeg(q)})}

// ── Bildschleife: nur solange Karren oder Tiere da sind ──
var RAF=0,LETZT=0;
function schleife(){if(!RAF){LETZT=0;RAF=root.requestAnimationFrame(bild)}}
function bild(ts){RAF=0;if(!C&&!T.length)return;var t0=root.performance.now(),dt=LETZT?Math.min(.1,(ts-LETZT)/1000):0;LETZT=ts;
 if(L4.laeuft()){try{if(C)karrenSchritt(dt,jetzt());for(var i=T.length-1;i>=0;i--)tierSchritt(T[i],dt)}catch(e){M.fehler=String(e&&e.stack||e).slice(0,400);karrenWeg();tiereWeg()}}
 var d=root.performance.now()-t0;M.bild=M.bild*.95+d*.05;M.bildMax=Math.max(M.bildMax,d);RAF=root.requestAnimationFrame(bild)}

// ── Antippen: Die Namenskarte (leute.js) sagt, was er gerade vorhat ──
function beiKarte(e){var d=e.detail,w=d&&W[d.id],p=w&&d.karte&&d.karte.querySelector('p');if(!p)return;var G=glad(),n=G&&G.per&&G.per[d.id]&&G.per[d.id].name||'He',s=w.z==='sammeln'?'sammeln':w.z==='heim'?(TUN[w.was]?w.was:'heim'):'raus';p.textContent=String(n).split(' ')[0]+' '+TUN[s]}
root.addEventListener('at3:mission',beiMission);root.addEventListener('ludus4:gladiator',beiKarte);
root.setInterval(takt,500);

root.L4AUSZUG={fuehrt:fuehrt,zug:function(){return C&&C.r?C:null},stempel:function(){if(erst)takt();haken();neue();return ST},plan:plan,takt:takt,mess:M,WELT:WELT,PLAETZE:PLAETZE,TX:TX,TUN:TUN,fort:function(id){return !!W[id]&&W[id].z==='fort'},
 stand:function(){return{leute:JSON.parse(JSON.stringify(W)),gruppen:GR.map(function(g){return{phase:g.phase,ids:g.ids.slice(),spruch:g.spruch||null}}),karren:C&&{x:C.x,y:C.y,h:C.h,z:C.z,an:!!C.an,offen:C.offen.length,stuecke:C.lad.length},
  tiere:T.map(function(q){return{a:q.a,x:q.x,y:q.y,b:!!q.b,leine:!!q.an}}),worker:!!WK,schleife:!!RAF}}};
})(typeof self!=='undefined'?self:this);
