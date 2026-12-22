// WAS DIE DATEI TUT: Spielfeld 4.0 (SPIELFELD_FAHRPLAN.md, Schritt SF5): Tagesplan der eigenen Gladiatoren als reine Rechnung (self.L4PLAN, wie tagesablauf.js).
// Wer wann wohin geht und was tut, folgt nur aus Seed, Kennung, Zustand und Spielzeit; nichts wird gespeichert, gleich auf jedem Gerät und jedem Kern.
// · L4PLAN.lage(seed, gladiatorId, zustand, uhrzeit) → {ziel, tat, ga, pz, bis, slot} (Schnittstelle des Fahrplans). uhrzeit = Spielminuten seit Spielbeginn
//   (Tag × 1440 + Minute; aus dem Weltticket: tick × 1440 / 12000). zustand aus der Übersicht von gladiatoren.js (hp, ruht, alter, talent).
//   ziel: Ortskennung bei Tätigkeiten drinnen (Kaserne, Ludus, Medicus, Trainingskeller), sonst null (Platz kommt aus alle) oder 'schlendern'.
//   tat: schlafen, medicus, keller, sparren, schmied, sitzen, olive, reden, schlendern. ga: Gangart aus gang.js (gangWahl), pz: Pause bei der Ankunft (pauseWahl).
// · L4PLAN.alle(seed, liste[{id, z}], uhrzeit) → dieselben Lagen für alle, dazu Plätze: Paare fürs Sparren und Reden (je Paar ein Platz mit zwei Seiten),
//   Bänke, Olivenbaum, Schmied. Wer keinen Partner oder Platz findet, schlendert. Kosten: wenige Mikrosekunden je Gladiator, nur bei neuem Abschnitt (45 Spielminuten).
// · L4PLAN.PLAETZE: Weltpunkte (Fußpunkte) der Plätze; geprüft in tests/at3-sf5.cjs (begehbar, kein hohes Ding im Weg, gerader Weg vom nächsten Wegknoten frei).
// Tagesablauf (Vorschlag, Regel 11): schlafen ~22–6 Uhr (Kaserne oder Ludus, fest je Gladiator), morgens Hof, vormittags und nachmittags Training
// (Keller oder Sparren auf dem Hof) und dem Schmied zuschauen, mittags Bänke und Gespräche, abends reden, sitzen, schlendern. Schwer Verletzte (ruht) und alle mit Bett (KH0, krankenhaus.js) liegen beim Medicus,
// Angeschlagene (hp < 70) gehen morgens und nachmittags zuerst zum Medicus, unter 50 trainieren sie nicht.
// Gespräche (SF5 Nachtrag): alle() gibt Gesprächspaaren gp, gs, gk und wo mit (siehe gespraeche() unten), leute.js wählt damit aus gespraeche.js.
// Kerne: reine Rechnung; läuft heute im Hauptkern (leute.js, nur bei neuem Abschnitt), kann unverändert im Weltkern laufen. Notausschalter ?sf5=0 (leute.js fragt nicht).
(function(root){
'use strict';
function GANG(){return root.AT3GANG||(typeof module!=='undefined'&&module.exports?require('../gang.js'):null)}
var TAG=1440,SLOT=45;
function streu(a,b,c){var h=Math.imul((a|0)^0x9E3779B9,0x85EBCA6B);h^=h>>>15;h=Math.imul(h^(b|0),0xC2B2AE35);h^=h>>>13;h=Math.imul(h^(c|0),0x27D4EB2F);h^=h>>>16;h=Math.imul(h,0x165667B1);return(h^(h>>>15))>>>0}

// Plätze (Fußpunkte in Weltpunkten, Lage nach boden.js: Bänke, Olivenbaum im Steinkranz, Hofpflaster, Schmiedehof). Paare: [links, rechts], links schaut nach rechts.
var PLAETZE={
 bank:[[686,932],[714,932],[1026,804],[1054,804],[815,969],[840,969]],bankVor:14,      // Fußpunkt vor der Bank (bankVor vor ihrer Fußlinie), gesessen wird auf ihr
 olive:[[862,784],[948,784],[818,780],[982,784]],
 schmied:[[690,512],[752,518],[814,512]],
 sparren:[[[618,802],[664,802]],[[1000,842],[1046,842]],[[700,864],[746,864]]],
 reden:[[[548,752],[586,752]],[[818,828],[856,828]],[[1080,664],[1118,664]],[[1026,712],[1064,712]],[[424,756],[462,756]]],
 schmiedX:753};
var DRINNEN={schlafen:1,medicus:1,keller:1,malen:1};      // malen (ML1): zum Tor hinaus an die Staffelei am Markt, im Hof ist er dann nicht zu sehen
// Gewichte je Tageszeit (Minuten ab Mitternacht): [bis, {tat: gewicht}]
var ZEITEN=[[420,{olive:3,schlendern:3,reden:2,sitzen:1}],[660,{keller:3,sparren:4,schmied:2,schlendern:1}],[780,{sitzen:4,reden:4,olive:2,schlendern:1}],
 [1020,{keller:3,sparren:3,schmied:2,reden:1,schlendern:1}],[TAG,{reden:4,sitzen:3,olive:2,schlendern:2,schmied:1}]];
function zahl(v,e){return typeof v==='number'&&v===v?v:e}

function lage(seed,id,z,uhr){z=z||{};seed|=0;id|=0;uhr=Math.max(0,Math.floor(zahl(uhr,0)));
 var tag=Math.floor(uhr/TAG),min=uhr-tag*TAG,slot=Math.floor(uhr/SLOT),h=streu(seed,id,slot),hp=zahl(z.hp,100),tat,ziel=null,
  wach=330+streu(seed,id,tag*7+1)%61,bett=1290+streu(seed,id,tag*7+2)%71,heim=streu(seed,id,77)%3===0?'ludus':'barracks';
 if(z.ruht||z.bett){tat='medicus';ziel='medicus'}
 else if(min<wach||min>=bett){tat='schlafen';ziel=heim}
 else if(hp<70&&((min>=420&&min<510)||(min>=780&&min<825))){tat='medicus';ziel='medicus'}
 else if(z.hilft)tat='schmied';      // WS9b: wer Grom hilft, steht den ganzen Tag am Amboss
 else if(z.malt&&min>=420&&min<1140){tat='malen';ziel='gate'}      // ML1: wer malt, steht von 7 bis 19 Uhr am Markt, abends hat er frei
 else if(z.stiehlt&&min>=420&&min<1140){tat='schlendern';ziel='schlendern'}      // TD1: wer stiehlt, trainiert nicht und schlendert von 7 bis 19 Uhr unauffällig herum (verkleidet und draußen erst mit TD4)
 else{var W=null;for(var i=0;i<ZEITEN.length;i++)if(min<ZEITEN[i][0]){W=ZEITEN[i][1];break}
  var s=0,k;for(k in W)if(!(hp<50&&(k==='keller'||k==='sparren')))s+=W[k];var r=h%s;
  for(k in W){if(hp<50&&(k==='keller'||k==='sparren'))continue;if(r<W[k]){tat=k;break}r-=W[k]}
  if(tat==='keller')ziel='training-cellar';else if(tat==='schlendern')ziel='schlendern'}
 var lt=streu(seed,id,tag*7+3)%10,gm=hp<50||(tat==='schlafen'&&min>=bett)?6:lt===0?4:lt<3?1:0,G=GANG(),
  ga=G?G.gangWahl({stand:2,talent:zahl(z.talent,60),alter:zahl(z.alter,28),hp:hp,gm:gm}):0,pz=G?G.pauseWahl(seed,id,slot,gm,2).pz:0;
 var bis=(slot+1)*SLOT;if(tat==='schlafen')bis=min<wach?tag*TAG+wach:(tag+1)*TAG+330+streu(seed,id,(tag+1)*7+1)%61;
 return{ziel:ziel,tat:tat,ga:ga,pz:pz,gm:gm,bis:bis,slot:slot,drinnen:!!DRINNEN[tat]}}

// Alle zusammen: Paare und Plätze verteilen (gleich auf jedem Gerät: Reihenfolge nach Streuzahl, nicht nach Liste)
function alle(seed,liste,uhr){var aus={},slot=Math.floor(Math.max(0,uhr|0)/SLOT),i,j,belegt={bank:[],olive:[],schmied:[]};
 var L=(liste||[]).map(function(e){return{id:e.id|0,z:e.z||{},l:lage(seed,e.id,e.z,uhr),h:streu(seed,e.id|0,slot*3+11)}}).sort(function(a,b){return a.h-b.h||a.id-b.id});
 function rot(n,q){return n?streu(seed,slot,q)%n:0}
 ['sparren','reden'].forEach(function(t){var W=L.filter(function(e){return e.l.tat===t}),P=PLAETZE[t],o=rot(P.length,t==='reden'?5:6);
  for(i=0;i+1<W.length&&i/2<P.length;i+=2){var p=P[(o+i/2)%P.length];W[i].l.platz=p[0].slice();W[i].l.seite=0;W[i+1].l.platz=p[1].slice();W[i+1].l.seite=1;
   W[i].l.partner=W[i+1].id;W[i+1].l.partner=W[i].id;W[i].l.paar=W[i+1].l.paar=t+':'+((o+i/2)%P.length)}
  for(;i<W.length;i++){W[i].l.tat=t==='sparren'?'schmied':'sitzen';W[i].l.ziel=null}});
 ['schmied','sitzen','olive'].forEach(function(t){var W=L.filter(function(e){return e.l.tat===t&&!e.l.platz}).sort(function(a,b){return t==='schmied'?(b.z.hilft|0)-(a.z.hilft|0):0}),P=PLAETZE[t==='sitzen'?'bank':t],o=rot(P.length,t.length);
  for(i=0;i<W.length;i++){if(i<P.length){var p=P[(o+i)%P.length];W[i].l.platz=p.slice();belegt[t==='sitzen'?'bank':t][(o+i)%P.length]=W[i];
    W[i].l.seite=t==='schmied'?(p[0]<PLAETZE.schmiedX?0:1):t==='olive'?(p[0]<905?0:1):streu(seed,W[i].id,slot)&1}
   else{W[i].l.tat='schlendern';W[i].l.ziel='schlendern'}}});
 gespraeche(L,belegt,Math.max(0,uhr|0)%TAG);
 for(j=0;j<L.length;j++)aus[L[j].id]=L[j].l;return aus}
// Gesprächspaare (SF5 Nachtrag Gespräche): Sparren und Reden als Paar, dazu Nachbarn auf derselben Bank, am Olivenbaum und beim Schmied.
// Je Paar gp (Partner), gs (0 = fängt an, 1 = antwortet), gk (Kennung des Paars) und wo (Topf in gespraeche.js): sparren bleibt sparren,
// sonst verletzt (einer unter 70 Gesundheit), sonst nacht (ab 19:30), sonst die Lage (bank, olive, schmied) oder 'alle' beim Reden.
var NACHBAR={bank:[[0,1],[2,3],[4,5]],olive:[[0,2],[1,3]],schmied:[[0,1],[1,2]]},SPAET=1170;
function gespraeche(L,belegt,min){var i,e;function hp(e){return zahl(e.z.hp,100)}
 function paar(a,b,grund){var wo=grund;if(grund!=='sparren'){if(hp(a)<70||hp(b)<70)wo='verletzt';else if(min>=SPAET)wo='nacht'}
  var k='g'+Math.min(a.id,b.id)+'-'+Math.max(a.id,b.id);a.l.gp=b.id;a.l.gs=0;b.l.gp=a.id;b.l.gs=1;a.l.gk=b.l.gk=k;a.l.wo=b.l.wo=wo}
 var ix={};for(i=0;i<L.length;i++)ix[L[i].id]=L[i];
 for(i=0;i<L.length;i++){e=L[i];if(e.l.partner&&e.l.seite===0&&ix[e.l.partner])paar(e,ix[e.l.partner],e.l.tat==='sparren'?'sparren':'alle')}
 for(var t in NACHBAR)NACHBAR[t].forEach(function(n){var a=belegt[t][n[0]],b=belegt[t][n[1]];if(!a||!b||a.l.gp||b.l.gp)return;
  if(t==='bank'){a.l.seite=0;b.l.seite=1}paar(a,b,t)})}

var A={lage:lage,alle:alle,PLAETZE:PLAETZE,SLOT:SLOT,TAG:TAG,streu:streu,uhrVonTick:function(tick){return Math.floor((tick||0)*TAG/12000)}};
if(typeof module!=='undefined'&&module.exports)module.exports=A;else root.L4PLAN=A;
})(typeof self!=='undefined'?self:this);
