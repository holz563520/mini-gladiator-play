// WAS DIE DATEI TUT: Fester Zufall für Kämpfe (AT3 Schritt TH5, TOTENHALLE_FAHRPLAN.md), damit ein aufgezeichneter Kampf beim Wiederansehen genauso ausgeht (self.AT3MITSCHRIFT).
// Läuft im Kampfkern (kampfkern.js) und im Kampffenster (kampffenster.js) gleich. 1.0 bleibt unverändert, hier wird nur umhüllt. Notausschalter ?th5=0 (Datei wird nicht geladen).
// Warum derselbe Startwert allein nicht reichte (Befund 6): Im Fenster würfeln auch Bilder, Klänge und Nahaufnahmen mit, und einiges läuft nach der Wanduhr. Darum gilt je Rechenschritt:
// · M.s.rng hat einen eigenen Strang nur für die Rechnung, Math.random beginnt in jedem Schritt neu aus Startwert und Kampfzeit. Klang, Stimme, Sterbe- und Nahbilder bekommen den gewöhnlichen Zufall.
// · Was das Zeichnen an den Figuren hinterlässt (gemalte Waffenspitze, Trefferstelle), sieht die Rechnung nicht; sie nimmt die festen Ersatzwerte aus 1.0 (Unterschied höchstens 1 bis 2 Bildpunkte).
// · Fußstoß nach dem Schnitt von hinten, Antreten vor dem Gong, Kennungen der Figuren: feste Regeln statt Wanduhr und Zufallstext. Aufgeben und der gewählte Anführer werden gemerkt.
// „Nur Ergebnis“ und „ansehen“ rechnen in 1.0 mit verschiedenen Dateien und gehen darum verschieden aus (war schon immer so). Die Wiederholung zeigt den Kampf, der gezählt hat: o.kern lässt
// die Zusatzdateien des Fensters während des Rechenschritts schweigen; umgekehrt rechnet der Kampfkern mit ?probe=1 einen angesehenen Kampf ohne Bild nach.
// Kosten: im Rahmen der Messschwankung (rund 76 ms Rechenzeit je Kampfsekunde auf dem Testrechner, mit und ohne). Prüfhaken: o.spur(akt) nach jedem Schritt, P.horch(f) um Math.random.
(function(root){
'use strict';
var akt=null;
function mische(z){return function(){z=(z+0x6D2B79F5)|0;var t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// Was das Zeichnen an der Figur hinterlässt und die Rechnung von 1.0 sonst mitliest (gemalte Spitze, Trefferstelle)
var GEMALT=['_tipW','_anch','_vK','_aK','_P','_pS','_limbL','_tipLocal','_handLocal','_decorM','_wpM','_pReach','weaponTipX','weaponTipY'],NG=GEMALT.length;
function verstecke(A){var L=A.b.actors,i,j;for(i=0;i<L.length;i++){var a=L[i],w=A.gemalt[i]||(A.gemalt[i]=new Array(NG+1));for(j=0;j<NG;j++){w[j]=a[GEMALT[j]];if(w[j]!==undefined)a[GEMALT[j]]=undefined}w[NG]=a.contactPoint;if(i in A.kp)a.contactPoint=A.kp[i]}}
function zeige(A){var L=A.b.actors,i,j;for(i=0;i<L.length;i++){var a=L[i],w=A.gemalt[i];A.kp[i]=a.contactPoint;if(!w)continue;for(j=0;j<NG;j++)if(w[j]!==undefined&&a[GEMALT[j]]===undefined)a[GEMALT[j]]=w[j]}}
// „Nur Ergebnis“ rechnet ohne diese vier Dateien von 1.0. Soll das Fenster so einen Kampf zeigen, schweigen sie während des Rechenschritts (gezeichnet wird mit ihnen)
var EXTRA=['gait','blockContact','hitContact'];
function KZ(){return root.KATZE&&root.KATZE.K||null}      // katze-boden.js: Abwehr am Boden gegen Löwen, nur im Fenster
function ohneExtra(M){var k=KZ(),w=[M.reachAI,k&&k.bodenStep];M.reachAI=undefined;if(k)k.bodenStep=undefined;EXTRA.forEach(function(k){var x=M[k];w.push(x?x.active:0);if(x)x.active=false});return w}
function mitExtra(M,w){var z=KZ();M.reachAI=w[0];if(z)z.bodenStep=w[1];EXTRA.forEach(function(k,i){if(M[k])M[k].active=w[i+2]})}
// Klang und Stimme würfeln je nach Gerät verschieden oft: während des Schritts bekommen sie den gewöhnlichen Zufall
function leise(M){var H=root.DOG,C=root.KATZE;[[H,['sound','playSound','shotNote']],[C,['sound','playSound']],[root.TIER_SHOTS,['play','make']],[M,['sound','voice','speakLine','crowdShout']],[M.audioEngine,Object.keys(M.audioEngine||{})],[M.hitContact,['play']],[M.blockContact,['play']],[M.deathFx,['onDeath']],[M.fallFx,['onDown']]].forEach(function(p){var O=p[0];if(O)p[1].forEach(function(n){var alt=O[n];if(typeof alt!=='function'||alt.at3)return;
 O[n]=function(){var A=akt;if(!A||!A.mr)return alt.apply(this,arguments);var z=Math.random,r=M.s.rng;Math.random=A.mr;try{return alt.apply(this,arguments)}finally{Math.random=z;M.s.rng=r}};O[n].at3=1})})}
// Der Fußstoß nach einem Schnitt von hinten (finishPush) läuft in 1.0 mit der Bildzeit und hält den Kämpfer so lange fest. Damit er immer gleich lang dauert, läuft er hier im
// Rechenschritt. Seit TH5b auch bei „nur Ergebnis“ (vorher blieb der Mann dort bis zum Kampfende stehen, weil es keine Bildzeit gibt); Notausschalter ?th5b=0.
function bildzeit(M){var alt=M.presentationStep;if(typeof alt!=='function'||alt.at3)return;M.presentationStep=function(){var A=akt,b=M.s.battle;if(!A||!b||A.b!==b||b.finale||b.result)return alt.apply(this,arguments);
 var L=b.actors,w=[],i;for(i=0;i<L.length;i++)if(L[i].finishPush||L[i].finishSlide){w.push([L[i],L[i].finishPush,L[i].finishSlide]);L[i].finishPush=L[i].finishSlide=null}
 try{return alt.apply(this,arguments)}finally{w.forEach(function(x){x[0].finishPush=x[1];x[0].finishSlide=x[2]})}};M.presentationStep.at3=1}
// Aufstellung beim Gong: Der Anführer lässt die Männer vorher nach Wanduhr zurechtrücken (1 bis 2 Bildpunkte). Der Kampf beginnt darum immer aus der Haltung beim Aufstellen
var HALT=['x','y','a','state','phase','moveSpeed','gaitSpeed','gaitStride','gaitForward','gaitDepth','velocityX','velocityY','energy'];
function fest(A,M,salz,f){var S=M.s,aussen=S.rng,mr=Math.random;S.rng=A.rng;Math.random=mische((A.seed^salz)|0);try{return f()}finally{A.rng=S.rng;S.rng=aussen;Math.random=mr}}
function halt(A){A.pose=A.b.actors.map(function(a){return HALT.map(function(k){return a[k]})})}
function zurueck(A){if(A.pose)A.b.actors.forEach(function(a,i){if(A.pose[i])HALT.forEach(function(k,j){a[k]=A.pose[i][j]})})}
// „Nur Ergebnis“ kennt keinen Gong: die Phase bleibt dort für immer „intro“, und der Anführer rechnet damit. Im Fenster würde arena-leader-ui.js dann antreten lassen. Die
// Anzeige liest die Phase je Schritt genau einmal und zuerst: sie bekommt „fight“, die Rechnung danach „intro“.
function ohneGong(A,l){if(!M_UI())return;var gelesen=0;A.phase=function(n){gelesen=n};Object.defineProperty(l,'phase',{configurable:true,enumerable:true,get:function(){return gelesen<0||gelesen++<1?'fight':'intro'},set:function(){}});gelesen=-1}
function M_UI(){return !!root.ArenaLeaderUI}
function anfuehrer(M){var L=M.outsideLeader;if(!L||L.at3Mitschrift||!L.attachArena)return;L.at3Mitschrift=true;var an=L.attachArena,los=L.arenaStart,rat=L.arenaBrief;
 if(rat)L.arenaBrief=function(b){var A=akt,s=this,w=arguments;return !A||A.b!==b?rat.apply(s,w):fest(A,M,0x3C9D7,function(){return rat.apply(s,w)})};
 L.attachArena=function(b){var A=akt,s=this,w=arguments;if(!A||A.b!==b)return an.apply(s,w);var r=fest(A,M,0x1F3A5,function(){return an.apply(s,w)});halt(A);if(A.kern&&b.lead)ohneGong(A,b.lead);return r};
 if(los)L.arenaStart=function(b){var A=akt,s=this,w=arguments;if(!A||A.b!==b)return los.apply(s,w);zurueck(A);if(b.lead)A.fuehrer=b.lead.leaderId;return fest(A,M,0x2B7C1,function(){return los.apply(s,w)})}}
// Aufgeben (Knopf in 1.0) ist der einzige Eingriff des Spielers, der zählt: Zeitpunkt merken, beim Wiederansehen zur selben Kampfzeit auslösen
function aufgeben(M){var alt=M.surrender;if(typeof alt!=='function'||alt.at3)return;M.surrender=function(){var A=akt,b=M.s.battle,s=this,w=arguments;if(!A||!b||A.b!==b||b.finale||b.result)return alt.apply(s,w);A.auf=b.time;return fest(A,M,0x4E5F1,function(){return alt.apply(s,w)})};M.surrender.at3=1}
// b: Kampf aus AN.build, gleich danach. o: {seed, kern: wie „nur Ergebnis“ rechnen, stoss: Fußstoß im Schritt (Fenster, Nachrechnen, seit TH5b auch „nur Ergebnis“), auf: Zeitpunkt des Aufgebens}
function start(M,b,o){anfuehrer(M);leise(M);bildzeit(M);aufgeben(M);akt={b:b,seed:o.seed>>>0,rng:M.s.rng,gemalt:[],kp:[],kern:!!o.kern,stoss:!!o.stoss,soll:o.auf!=null?+o.auf:null,auf:null,fuehrer:null,spur:o.spur||null,drin:false,mr:null,phase:null};halt(akt);
 if(M.fixedStep.at3)return;var innen=M.fixedStep;      // Löwendateien hüllen sich später darum: dann noch einmal außen herum
 M.fixedStep=function(dt){var S=M.s,A=akt;if(!A||A.drin||S.battle!==A.b||A.b.result)return innen.apply(this,arguments);
  var f=A.b.finale,k=Math.round((A.b.time+(f?f.elapsed+50*(f.index+1):0))*1000),aussen=S.rng,mr=Math.random,zeit=A.b.time,ex,r;
  if(A.soll!=null&&!f&&zeit>=A.soll-1e-6){A.soll=null;M.surrender();return}
  A.drin=true;A.mr=mr;S.rng=A.rng;Math.random=mische((A.seed^Math.imul(k+1,0x9E3779B1))|0);if(P.horch)Math.random=P.horch(Math.random);if(A.phase)A.phase(0);ex=A.kern?ohneExtra(M):null;verstecke(A);
  try{r=innen.apply(this,arguments);if(A.stoss&&A.b.time!==zeit&&M.stepFinishPush)M.stepFinishPush(dt);return r}
  finally{if(A.spur)A.spur(A);zeige(A);if(ex)mitExtra(M,ex);if(A.phase)A.phase(-1);A.rng=S.rng;S.rng=aussen;Math.random=mr;A.mr=null;A.drin=false}};M.fixedStep.at3=1}
// Auch beim Aufstellen wird gewürfelt (Hunde, Löwen): f baut den Kampf, M.s.rng und Math.random kommen aus dem Seed
// Kennungen der Figuren sind in 1.0 Zufallstexte, nach denen manches sortiert wird: hier fortlaufend
function bau(M,seed,f){var mr=Math.random,C=root.crypto,eigen=C&&Object.getOwnPropertyDescriptor(C,'randomUUID'),n=0,kopf=('0000000'+(seed>>>0).toString(16)).slice(-8);M.s.rng=(seed>>>0)||1;Math.random=mische((seed^0x5A17E)|0);
 try{if(C)Object.defineProperty(C,'randomUUID',{configurable:true,writable:true,value:function(){return kopf+'-7e05-4000-8000-'+('00000000000'+(++n).toString(16)).slice(-12)}})}catch(e){}
 try{return f()}finally{Math.random=mr;if(n||C)try{if(eigen)Object.defineProperty(C,'randomUUID',eigen);else delete C.randomUUID}catch(e){}}}
// Nachrechnen eines angesehenen Kampfs ohne Fenster: Lagebesprechung und Gong, die sonst arena-leader-ui.js auslöst
function gong(M,b){var L=M.outsideLeader;if(b.lead&&b.lead.arena&&L&&L.arenaStart){if(L.arenaBrief)L.arenaBrief(b);L.arenaStart(b)}}
var P={start:start,bau:bau,gong:gong,akt:function(){return akt},horch:null};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3MITSCHRIFT=P;
})(typeof self!=='undefined'?self:this);
