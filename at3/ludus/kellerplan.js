// WAS DIE DATEI TUT: Untergrund-Trainingsgelände (UNTERGRUND_FAHRPLAN.md, Schritt UG0): wer übt wo. Reine Rechnung (self.L4KPLAN, wie ludus/plan.js), nichts wird gespeichert,
// gleiches Ergebnis auf jedem Gerät, in jedem Kern und bei jeder Reihenfolge der Liste. Was man unten sieht und was der Weltkern als Lernen rechnet, kommt aus verteile().
// · verteile(seed, abschnitt, leute) → {id: {bereich, platz, partner, seite, zuschauer, befehl}}. abschnitt = Spielminuten seit Spielbeginn / 45 (slot aus L4PLAN).
//   leute = wer gerade unten ist: [{id, klasse (1.0 g.role), befehl, schwach:[bereich …], hp, waffe}]; nur id ist Pflicht.
//   befehl: null = Auto, sonst [bereich] oder [bereich, bereich], oder das gespeicherte Feld tb {b:[…], ab: gilt ab Abschnitt, v: Befehl davor oder null}.
//   Platznummern: Paarbereiche (pit, wall, beam, fists) 2 × Paar + Seite (gerade = links, ungerade = rechts), partner = Kennung des Gegenübers.
//   pit 16–23 = Zuschauer (zuschauer: true, ohne Partner), range 0–3 Bogenbahnen, 4–5 Armbrustbahnen, 6–7 warten.
// · tag(seed, tag, leute[, {hof:false}]) → {id: {bereich: Abschnitte}} über alle 32 Abschnitte des Spieltags (Tagesplan aus plan.js; leute dazu z = Zustand wie dort).
//   Sparren oben auf dem Hof zählt als pit (es ist ein Übungskampf), mit hof:false bleibt es weg. Zuschauer der Grube zählen als benches.
// · schwerpunkte(seed, tag, person) → [erster, zweiter]. Erster: Kartenstapel aus 20 Karten nach PROGRAMM, je Gladiator gemischt; nach 20 Tagen stimmen die Anteile genau.
//   Zweiter: schwächster anderer Bereich seiner Klasse (schwach vom Tagesanfang), sonst gelost. Beide wechseln von Abschnitt zu Abschnitt.
// · schwach(g) → Bereiche nach Bedarf (Mittel der zugehörigen 1.0-Werte, schwächster zuerst). uebung(bereich, platz) → Übungsstreifen für KK.uebungsbild.
// Reihenfolge: Befehle zuerst, dann Auto. Ist ein Bereich voll: der andere Schwerpunkt, das übrige Programm der Klasse, sonst ein anderer Bereich, zuletzt Bänke, Zuschauer, Warteplatz.
// Paare sind immer vollständig: Wer allein bleibt, tut sich mit einem anderen Alleinigen aus seinem Programm zusammen, sonst geht er an die Haupuppen; ein Befehl holt sich
// einen automatisch Eingeteilten als Partner. Sind höchstens 5 unten, wird aus einer Schildreihe unter 4 Mann ein Kampf in der Grube (Regel 4: nicht tot wirken).
// · UG2b: gesperrt = Bereiche, die es noch nicht gibt (zu). verteile() schickt niemanden dorthin, er übt an einem offenen Bereich seiner Klasse oder an den Haupuppen.
//   Wer einen Bereich baut, nimmt ihn aus ZU (UG4a: strength, wall, fists; UG4b: course, beam). sperren([…]) nur für Tests.
// · UG2b: merke(r, tag) hält am Tagesanfang Klasse, Schwächen und Fernwaffe am Gladiator fest (r.ks = [[tag, klasse, schwach1, schwach2, waffe], derselbe Eintrag vom Vortag]), die Übersicht
//   im Hauptkern (AT3SPIEL.glad.per[id].ks) hat dasselbe Feld. person(id, r, tag) macht daraus den Eintrag für verteile(), tag() und schwerpunkte(): so stimmen Bild und Rechnung überein.
//   tag(…, {bahnen:{}}) zählt dort mit, wie viele Abschnitte jemand auf einer Bogen- oder Armbrustbahn stand: {id:{bow, crossbow}}.
// · UG5b: befehl(tb, bereiche, abschnitt) → neues Feld tb nach einem Befehl des Spielers (gilt ab dem nächsten Abschnitt; v = was davor galt, selbst wieder ein tb, damit auch mehrere
//   Befehle an einem Tag genau so gerechnet werden, wie man sie unten gesehen hat) oder null = Auto ohne Vorgeschichte. stutzen(tb, abschnitt) wirft weg, was davor lag (merke() einmal je Tag).
//   tag(…, {befehl:{}}) trägt ein, wer wirklich auf Befehl geübt hat. Mit ?ug5b=0 oder ?ug=0 zählen gespeicherte Befehle nicht (person), sie bleiben im Spielstand.
// · NA5: NACHT = die vier Übungsbereiche der Nachtschule (nlocks, nfloor, nbeds, nroof, je vier Plätze, eigene Karte aus NA4). Wer dorthin geht, wird vor allen anderen herausgenommen, die übrigen
//   werden verteilt, als wäre er nicht unten. Von selbst nur Assassinen (jede vierte Schicht im Keller), andere auf Befehl. person().nacht = Bits, was die Schule ihn noch lehren kann (nachtlernen.js merke,
//   sechstes Feld in ks, fehlt = alles); ohne das Feld nacht geht niemand von selbst. Ausgelernt: der Befehl dorthin ruht, er übt wie auf Auto. nachtAnteil(B) = Anteil des Tags in der Nachtschule. ?na=0, ?na5=0.
// Kosten: einmal je Abschnitt, rund 0,1 ms für 44 Leute. Notausschalter ?ug0=0 bzw. ?ug=0 gilt für die Bildstreifen (leute.js); diese Datei zeichnet und ändert nichts.
(function(root){
'use strict';
function PLAN(){return root.L4PLAN||(typeof module!=='undefined'&&module.exports?require('./plan.js'):null)}
var SLOTS=32,SLOT=45,WENIG=5;
function streu(a,b,c){var h=Math.imul((a|0)^0x9E3779B9,0x85EBCA6B);h^=h>>>15;h=Math.imul(h^(b|0),0xC2B2AE35);h^=h>>>13;h=Math.imul(h^(c|0),0x27D4EB2F);h^=h>>>16;h=Math.imul(h,0x165667B1);return(h^(h>>>15))>>>0}

// Lage in Feldern (32 Weltpunkte, ohne Rückwand) und Plätze, aus der Tabelle im Fahrplan. paare: immer zu zweit; kampf: Plätze für Paare, Rest Zuschauer; bahnen: Rest wartet
var BEREICHE={
 dummies:{x:10,y:4,w:14,h:6,plaetze:12,name:'The Quiet Opponents'},
 range:{x:25,y:4,w:20,h:6,plaetze:8,bahnen:6,bogen:4,name:'The Long Regret'},
 strength:{x:1,y:15,w:12,h:6,plaetze:10,name:'Heavy Things'},
 pit:{x:14,y:15,w:18,h:6,plaetze:24,kampf:16,paare:true,name:'The Splinter Pit'},
 wall:{x:33,y:15,w:12,h:6,plaetze:12,kampf:12,paare:true,name:'The Wall'},
 course:{x:1,y:26,w:15,h:6,plaetze:8,name:'The Shortcut'},
 beam:{x:17,y:26,w:8,h:6,plaetze:4,kampf:4,paare:true,name:'Dignity Beam'},
 fists:{x:26,y:26,w:10,h:6,plaetze:6,kampf:6,paare:true,name:'Knuckle Room'},
 benches:{x:37,y:26,w:8,h:6,plaetze:16,name:'The Recovery Wing'}},
 ZU={},      // noch nicht gebaut: nichts mehr (Stand UG4a und UG4b)
 TREPPE={x:1,y:4,w:8,h:6},KARTE={w:46,h:33},ALLE=Object.keys(BEREICHE);
// Anteile in Prozent (Vielfache von 5, Summe 100), wie oft ein Bereich der erste Schwerpunkt des Tages ist
var PROGRAMM={
 'Soldat':{pit:30,wall:30,strength:20,dummies:10,fists:10},
 'Fernkämpfer':{range:50,course:20,dummies:15,beam:15},
 'Assassine':{dummies:30,course:25,beam:20,pit:15,range:10}};
// Bereich → 1.0-Werte. koerper: [Körperteile, Werte]; waffe: 'eigen' = getragene Nahkampfwaffe, 'fern' = womit er dort schießt; pit 'alles' = wie der Übungskampf heute (LB1a)
var ARME=['ls','rs','lua','rua','lfa','rfa','lh','rh'],BEINE=['lt','rt','lsh','rsh','lf','rf'];
var WIRKUNG={
 dummies:{stats:['precision'],moves:['slash','overhead','thrust','combo','pierce'],waffe:'eigen'},
 range:{stats:['precision','dexterity','strength'],moves:[],koerper:[ARME,['strength']],waffe:'fern'},
 strength:{stats:['strength','toughness'],moves:[],koerper:[ARME.concat(BEINE),['strength']]},
 pit:{alles:true,waffe:'eigen',waffeTeil:.5},
 wall:{stats:['block','teamwork','tactics'],moves:['shieldBash','charge']},
 course:{stats:['stamina','condition','agility'],moves:['rise','recover'],koerper:[BEINE,['agility']]},
 beam:{stats:['balance','agility','reflex'],moves:['dodge','spin']},
 fists:{stats:['pain','toughness','will'],moves:['kick','throatBlow','ribBreaker'],koerper:[['head','neck','chest','belly'],['robust']]},
 benches:{stats:['tactics'],moves:[],wenig:true}},
 FERN=['bow','crossbow','net','javelin','throwaxe'];
var UEBUNG={dummies:'hauen',pit:'hauen',strength:'heben',wall:'druecken',course:'klettern',beam:'balancieren',fists:'boxen'};
function uebung(b,platz){return b==='range'?(platz>=BEREICHE.range.bahnen?null:platz>=BEREICHE.range.bogen?'armbrust':'bogen'):b==='pit'&&platz>=BEREICHE.pit.kampf?null:UEBUNG[b]||null}

if(/[?&](ug4|ug4a)=0\b/.test(root.location&&root.location.search||''))ZU.strength=ZU.wall=ZU.fists=1;      // UG4a abgeschaltet: wieder abgesperrt, im Bild und in der Lernrechnung (Weitergabe an den Weltkern in kernstart.js)
if(/[?&](ug4|ug4b)=0\b/.test(root.location&&root.location.search||''))ZU.course=ZU.beam=1;      // ebenso UG4b
// NA5: Übungsbereiche der Nachtschule; i = Bit der Fähigkeit (s, l, k, f)
var NACHT={nlocks:{i:0,plaetze:4,name:'The Door That Hates You'},nfloor:{i:1,plaetze:4,name:'Aunt Floor'},nbeds:{i:2,plaetze:4,name:'Sleeping Beauties'},nroof:{i:3,plaetze:4,name:'The Way Down'}},NALLE=Object.keys(NACHT),NTAKT=4;
var N_AUS=/[?&]na5?=0(?![0-9])/.test(root.location&&root.location.search||'');if(N_AUS)NALLE.forEach(function(b){ZU[b]=1});
function lehrt(e,b){return !N_AUS&&!!((e.p.nacht==null?15:e.p.nacht)&1<<NACHT[b].i)}
function nachtAnteil(B){var n=0,k=0;for(var b in B)if(b!=='benches'){n+=B[b];if(NACHT[b])k+=B[b]}return n?k/n:0}
// Wer geht in dieser Schicht in die Nachtschule? Trägt sie in aus ein und gibt die übrigen zurück
function nachtschule(L,seed,tag,abschnitt,aus){var voll={},rest=[];NALLE.forEach(function(b){voll[b]=[]});
 L.forEach(function(e){var W=[],bf=e.bf,N=bf&&bf.filter(function(b){return NACHT[b]}),i;
  if(N&&N.length){var k=(abschnitt+streu(seed,e.id,tag*3+5))&1,w=bf[k%bf.length];if(NACHT[w])W=[w].concat(N);e.bf=bf.filter(function(b){return !NACHT[b]});if(!e.bf.length)e.bf=null;W=W.filter(function(b){return lehrt(e,b)});if(!e.bf&&!N.some(function(b){return lehrt(e,b)}))bf=null}
  if(!bf&&e.p.nacht&&e.p.klasse==='Assassine'&&!e.matt&&(abschnitt+streu(seed,e.id,tag*13+9))%NTAKT===0){var o=NALLE.filter(function(b){return lehrt(e,b)}),r=streu(seed,e.id,abschnitt*5+3);W=o.map(function(b,i){return o[(i+r)%o.length]})}
  for(i=0;i<W.length;i++){var V=voll[W[i]],n=NACHT[W[i]].plaetze,q=streu(seed,e.id,tag*11+2)%n,j=0;while(j<n&&V[(q+j)%n])j++;if(j===n)continue;q=(q+j)%n;V[q]=1;aus[e.id]={bereich:W[i],platz:q,partner:null,seite:null,befehl:!!bf};return}
  rest.push(e)});
 return rest}
function programm(k){return PROGRAMM[k]||PROGRAMM.Soldat}
function gueltig(l){if(!Array.isArray(l))return null;var o=[];for(var i=0;i<l.length&&o.length<2;i++)if((BEREICHE[l[i]]||NACHT[l[i]])&&o.indexOf(l[i])<0)o.push(l[i]);return o.length?o:null}
// Befehl, der in diesem Abschnitt gilt (tb merkt sich, seit wann, und den Befehl davor)
function befehlFuer(tb,abschnitt){for(var i=0;i<99;i++){if(!tb)return null;if(Array.isArray(tb))return gueltig(tb);if(tb.ab==null||abschnitt>=tb.ab)return gueltig(tb.b);tb=tb.v}return null}
// UG5b: Befehl geben, aufheben, alte Vorgeschichte wegwerfen
var B_AUS=/[?&](ug5b|ug)=0\b/.test(root.location&&root.location.search||'');
function stutzen(tb,ab){if(!tb)return null;if(Array.isArray(tb))tb={b:tb,ab:0,v:null};if(tb.ab==null||tb.ab<=ab)return gueltig(tb.b)?{b:gueltig(tb.b),ab:tb.ab|0,v:null}:null;
 return{b:gueltig(tb.b),ab:tb.ab,v:stutzen(tb.v,ab)}}
function befehl(tb,bereiche,abschnitt){var alt=stutzen(tb,(Math.floor(abschnitt/SLOTS)-1)*SLOTS),ab=(abschnitt|0)+1;while(alt&&alt.ab>=ab)alt=alt.v;
 var b=gueltig(bereiche);return b||alt?{b:b,ab:ab,v:alt}:null}

function schwach(g){g=g||{};var m={};function mittel(b){var W=WIRKUNG[b],s=0,n=0,k;function dazu(o,l){if(o)l.forEach(function(x){if(typeof o[x]==='number'&&o[x]===o[x]){s+=o[x];n++}})}
  if(W.alles){for(k in g.stats||{})if(k!=='morale'&&k!=='experience')dazu(g.stats,[k]);dazu(g.moves,Object.keys(g.moves||{}))}else{dazu(g.stats,W.stats);dazu(g.moves,W.moves)}return n?s/n:50}
 var L=ALLE.filter(function(b){return b!=='benches'});L.forEach(function(b){m[b]=mittel(b)});return L.sort(function(a,b){return m[a]-m[b]||ALLE.indexOf(a)-ALLE.indexOf(b)})}

var STAPEL=20;
function schwerpunkte(seed,tag,p){var pr=programm(p.klasse),id=p.id|0,t=(tag|0)+streu(seed,id,31)%STAPEL,runde=Math.floor(t/STAPEL),K=[],b,i;
 for(b in pr)for(i=0;i<pr[b]/5;i++)K.push(b);
 for(i=K.length-1;i>0;i--){var j=streu(seed^0x51ed,id,runde*64+i)%(i+1),x=K[i];K[i]=K[j];K[j]=x}      // gemischter Stapel dieser Runde
 var a=K[t%STAPEL],z=null,S=p.schwach||[];
 for(i=0;i<S.length;i++)if(pr[S[i]]&&S[i]!==a){z=S[i];break}
 if(!z){var R=Object.keys(pr).filter(function(b){return b!==a}),sum=0;R.forEach(function(b){sum+=pr[b]});var r=streu(seed^0x2f1b,id,tag|0)%sum;for(i=0;i<R.length;i++){if(r<pr[R[i]]){z=R[i];break}r-=pr[R[i]]}}
 return[a,z]}

function nimmt(b){return BEREICHE[b].kampf||BEREICHE[b].plaetze}
// Wunschliste eines Gladiators für diesen Abschnitt, bester Bereich zuerst
function wuensche(e,seed,tag,abschnitt){var o=[],pr=programm(e.p.klasse),k=(abschnitt+streu(seed,e.id,tag*3+5))&1;
 function dazu(b){if(o.indexOf(b)<0)o.push(b)}
 if(e.bf){dazu(e.bf[k%e.bf.length]);e.bf.forEach(dazu)}
 else if(e.matt)dazu('benches');
 var S=schwerpunkte(seed,tag,e.p);e.fokus=S;if(!e.matt||e.bf){dazu(S[k]);dazu(S[1-k])}
 Object.keys(pr).map(function(b){return{b:b,w:-Math.log((streu(seed^ALLE.indexOf(b),e.id,tag*7+3)%99991+1)/99993)/pr[b]}}).sort(function(x,y){return x.w-y.w}).forEach(function(x){dazu(x.b)});
 dazu('dummies');var r=streu(seed,e.id,abschnitt*3+7),R=['strength','pit','course','wall','fists','beam'];for(var i=0;i<R.length;i++)dazu(R[(i+r)%R.length]);
 dazu('benches');dazu('range');return o}

function verteile(seed,abschnitt,leute){seed|=0;abschnitt=Math.max(0,abschnitt|0);var tag=Math.floor(abschnitt/SLOTS),aus={},B={},i,b,L=[],da={};
 (leute||[]).forEach(function(p){if(!p||da[p.id|0])return;da[p.id|0]=1;var bf=befehlFuer(p.befehl,abschnitt);
  L.push({id:p.id|0,p:p,bf:bf,matt:p.hp!=null&&p.hp<70,h:streu(seed,p.id|0,abschnitt*5+1),b:null})});
 function reihe(x,y){return(y.bf?1:0)-(x.bf?1:0)||x.h-y.h||x.id-y.id}
 L=nachtschule(L.sort(reihe),seed,tag,abschnitt,aus).sort(reihe);      // NA5: ohne Leute in der Nachtschule dieselbe Reihenfolge wie vorher
 ALLE.forEach(function(b){B[b]=[]});
 function hin(e,b){B[b].push(e);e.b=b}
 function weg(e){var l=B[e.b],i=l.indexOf(e);if(i>=0)l.splice(i,1);e.b=null}
 function platz(b){return ZU[b]?0:nimmt(b)-B[b].length}
 var zu=[];      // Zuschauer der Grube, erst wenn sonst alles voll ist
 for(i=0;i<L.length;i++){var e=L[i],W=e.W=wuensche(e,seed,tag,abschnitt);for(var j=0;j<W.length;j++)if(platz(W[j])>0){hin(e,W[j]);break}if(!e.b)zu.push(e)}
 // Wenige unten: eine Schildreihe aus zwei oder drei Mann ist keine, sie gehen in die Grube
 if(L.length<=WENIG&&B.wall.length<4&&!B.wall.some(function(e){return e.bf}))B.wall.slice().forEach(function(e){if(platz('pit')>0){weg(e);hin(e,'pit')}});

 // Paare vollständig machen
 var P=ALLE.filter(function(b){return BEREICHE[b].paare}),uebrig=[],sucht=[];
 P.forEach(function(b){if(!(B[b].length&1))return;for(var i=B[b].length-1;i>=0;i--)if(!B[b][i].bf){var e=B[b][i];e.von=b;weg(e);uebrig.push(e);return}sucht.push(B[b][B[b].length-1])});
 function mag(e,b){return e.W.indexOf(b)>=0&&(e.bf?e.bf.indexOf(b)>=0:!!programm(e.p.klasse)[b])}
 function einzeln(e){var W=(e.bf?e.bf:[]).concat(['dummies'],e.W);for(var i=0;i<W.length;i++)if(!BEREICHE[W[i]].paare&&platz(W[i])>0){hin(e,W[i]);return}zu.push(e)}
 while(sucht.length){var s=sucht.shift(),z=s.b,m=null,k;
  for(k=0;k<sucht.length&&!m;k++)if(mag(sucht[k],z)){m=sucht.splice(k,1)[0];weg(m)}                                    // zwei mit Befehl, der auch dorthin passt
  for(k=0;k<uebrig.length&&!m;k++)if(mag(uebrig[k],z)&&!uebrig[k].matt)m=uebrig.splice(k,1)[0];
  for(k=0;k<uebrig.length&&!m;k++)if(!uebrig[k].matt)m=uebrig.splice(k,1)[0];
  if(!m){var Q=['dummies','strength','course','range','benches'];for(var pass=0;pass<2&&!m;pass++)for(k=0;k<Q.length&&!m;k++)for(i=B[Q[k]].length-1;i>=0;i--){var c=B[Q[k]][i];if(!c.bf&&!c.matt&&(pass||mag(c,z))){m=c;weg(c);break}}}
  if(!m)for(k=0;k<P.length&&!m;k++){if(P[k]===z)continue;var A=B[P[k]].filter(function(e){return !e.bf&&!e.matt});if(A.length<2)continue;m=A[A.length-1];weg(m);var n=A[A.length-2];weg(n);n.von=P[k];uebrig.push(n)}
  if(m)hin(m,z);else{weg(s);einzeln(s)}}
 while(uebrig.length){var a=uebrig.shift(),p2=null,wo=null;
  for(i=0;i<uebrig.length&&!p2;i++){var o=uebrig[i],kand=['pit',a.von,o.von].concat(P);for(j=0;j<kand.length;j++)if(mag(a,kand[j])&&mag(o,kand[j])&&platz(kand[j])>1){wo=kand[j];p2=o;uebrig.splice(i,1);break}}
  if(p2){hin(a,wo);hin(p2,wo)}else einzeln(a)}

 // Platznummern: möglichst den ganzen Tag derselbe Platz
 function setze(e,b,nr,x){aus[e.id]=Object.assign({bereich:b,platz:nr,partner:null,seite:null,befehl:!!(e.bf&&e.bf.indexOf(b)>=0)},x)}
 function suche(voll,von,n,start){for(var i=0;i<n;i++){var q=von+(start+i)%n;if(!voll[q]){voll[q]=1;return q}}return -1}
 ALLE.forEach(function(b){var D=BEREICHE[b],voll={},l=B[b],i,e,q;
  if(D.paare){for(i=0;i+1<l.length;i+=2){var x=l[i],y=l[i+1];if(streu(seed,x.id+y.id,tag)&1){x=l[i+1];y=l[i]}
    q=suche(voll,0,nimmt(b)/2,streu(seed,Math.min(x.id,y.id),tag*11+1));setze(x,b,q*2,{partner:y.id,seite:0});setze(y,b,q*2+1,{partner:x.id,seite:1})}return}
  for(i=0;i<l.length;i++){e=l[i];q=-1;var st=streu(seed,e.id,tag*11+2);
   if(b==='range'){var arm=e.p.waffe==='crossbow';q=arm?suche(voll,D.bogen,D.bahnen-D.bogen,st):suche(voll,0,D.bogen,st);if(q<0)q=suche(voll,0,D.bahnen,st);if(q<0)q=suche(voll,D.bahnen,D.plaetze-D.bahnen,st)}
   else q=suche(voll,0,D.plaetze,st);
   setze(e,b,q)}});
 zu.forEach(function(e,i){if(i<BEREICHE.pit.plaetze-BEREICHE.pit.kampf)setze(e,'pit',BEREICHE.pit.kampf+i,{zuschauer:true});else setze(e,'benches',-1)});      // mehr als 100 Leute: -1 = kein Platz, steht an der Treppe
 return aus}

// Tagesanfang festhalten (Weltkern, einmal je Tag): Klassenwechsel und Gelerntes wirken erst am nächsten Tag auf die Einteilung. → true, wenn neu
function merke(r,tag){var g=r&&r.g;if(!g||r.ks&&r.ks[0]&&r.ks[0][0]===tag)return false;var k=PROGRAMM[g.role]?g.role:'Soldat',S=schwach(g).filter(function(b){return PROGRAMM[k][b]}),w=g.enemyGear&&g.enemyGear.weapon;
 w=w&&(w.def==='bow'||w.def==='crossbow')?w.def:'';var a=r.ks&&r.ks[0];r.ks=[[tag,k,S[0],S[1],w]];if(a&&a[0]===tag-1)r.ks.push(a);
 if(r.tb){var tb=stutzen(r.tb,(tag-1)*SLOTS);if(tb)r.tb=tb;else delete r.tb}return true}      // UG5b: gestern wird noch gerechnet, älteres nicht mehr
function person(id,r,tag){var L=Array.isArray(r.ks)?r.ks:[],e=null;L.forEach(function(x){if(Array.isArray(x)&&x[0]===tag)e=x});
 return{id:id|0,klasse:e?e[1]:r.klasse||r.g&&r.g.role||'Soldat',schwach:e?[e[2],e[3]]:[],waffe:e?e[4]:'',befehl:B_AUS?null:r.tb||null,nacht:N_AUS?0:e&&e[5]!=null?e[5]:15,hp:r.hp==null?100:r.hp}}
function sperren(l){for(var b in ZU)delete ZU[b];(l||[]).forEach(function(b){ZU[b]=1})}

function tagesliste(seed,tag,leute,o){var BA=o&&o.bahnen,BF=o&&o.befehl;var P=PLAN(),aus={};if(!P)return aus;var hof=!(o&&o.hof===false),L=(leute||[]).map(function(p){return{id:p.id|0,z:p.z||{},p:p}});
 function plus(id,b){var r=aus[id]||(aus[id]={});r[b]=(r[b]|0)+1}
 for(var s=0;s<SLOTS;s++){var R=P.alle(seed|0,L,(tag*SLOTS+s)*SLOT),u=[];
  L.forEach(function(e){var l=R[e.id];if(!l)return;if(l.tat==='keller')u.push(e.p.hp==null&&e.z.hp!=null?Object.assign({},e.p,{hp:e.z.hp}):e.p);else if(l.tat==='sparren'&&hof)plus(e.id,'pit')});
  if(u.length){var V=verteile(seed,tag*SLOTS+s,u);for(var id in V){if(BF&&V[id].befehl)BF[id]=1;plus(id,V[id].zuschauer?'benches':V[id].bereich);if(BA&&V[id].bereich==='range'){var ba=BA[id]||(BA[id]={bow:0,crossbow:0});if(V[id].platz<BEREICHE.range.bogen)ba.bow++;else if(V[id].platz<BEREICHE.range.bahnen)ba.crossbow++}}}}
 return aus}

var A={verteile:verteile,tag:tagesliste,schwach:schwach,schwerpunkte:schwerpunkte,befehlFuer:befehlFuer,befehl:befehl,stutzen:stutzen,uebung:uebung,merke:merke,person:person,ZU:ZU,sperren:sperren,PROGRAMM:PROGRAMM,WIRKUNG:WIRKUNG,FERN:FERN,BEREICHE:BEREICHE,NACHT:NACHT,nachtAnteil:nachtAnteil,TREPPE:TREPPE,KARTE:KARTE,SLOTS:SLOTS};
if(typeof module!=='undefined'&&module.exports)module.exports=A;else root.L4KPLAN=A;
})(typeof self!=='undefined'?self:this);
