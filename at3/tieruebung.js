// WAS DIE DATEI TUT: Übungskampf Tier gegen Tier für die Trainingsfläche im Beastrium (Schritt BT1, TIERTRAINING_FAHRPLAN.md; self.AT3TIERUEBUNG). Zwei Tiere derselben Sorte kämpfen mit den
// vorhandenen Attacken (fangtier.js und die Tierdateien aus 1.0 und den Editoren, alle unverändert), aber mit eigenem Ende und ohne Tote.
// Läuft im Kampfkern (kampfkern.js KK.tieruebung, „nur Ergebnis“) und im Kampffenster (BT6: Dateien laden, S.battle=bau(auftrag), M.fixedStep, bis b.ende steht, dann ergebnis(b)).
//
// Schnittstelle (fest, siehe Fahrplan):
//  rechne({seed, sorte, a, b}) → {sieger:0|1|-1, zeit, ende:'getrennt'|'aufgabe'|'zeit', a:{hp}, b:{hp}}, hp 50–100
//   a, b = {key, klasse, sorte, seed, stufe, hp}: Klasse und Sorte wie fangtier.js erzeuge, stufe 0–6 auch als Bruch, hp Gesundheit vor dem Kampf (Vorgabe 100)
//  lauf(auftrag) → derselbe Kampf in Schritten zum Zeichnen (BT4)
//  bau(auftrag) → derselbe Kampf fürs Fenster · ergebnis(b) · kann(sorte): hund (mit Wölfen), baer, rind, seit BT7 katze und hahn · dateien(sorte): Tierdateien über fangtier.js hinaus · klassen(auftrag): Tierklassen für fangtier.js
//  BT7: Ein Hahn bringt statt der Stufe sich selbst mit: a, b = {…, klasse:'hahn', hahn: schlanke Form aus hahn/rassen.js}. Er lernt im Kampf wie in 1.0 je Aktion; im Ergebnis steht das Gelernte: a:{hp, lern:{'moves:peck':0.2, …}}
//
// Ende: Ein Tier fällt unter 60 % (getrennt, das gesündere gewinnt) · eines unterwirft sich oder will fliehen (aufgabe) · nach 60 s (zeit: beim Rind gewinnt, wer den anderen weiter
// weggeschoben hat, sonst unentschieden).
// Nie tödlich: Während des Kampfs fällt kein Körperteil unter die Hälfte und das Blut nicht unter die Grenze, ab der es die Gesundheit drückt. Ein tödlicher Treffer ist darum schon im Kampf
// nur ein schwerer (Wunde, Schmerz und Blut wie sonst), und das Bild zeigt genau das, was gezählt wird.
// Kosten: nichts, bis die erste Übung kommt; nichts je Tick, nichts je Weltgröße. Notausschalter ?bt1=0 und ?bt=0, nur Katzen und Hähne ?bt7=0.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]bt1?=0(?![0-9])/.test(root.location.search||''));
var OHNE7=!!(root.location&&/[?&]bt7=0(?![0-9])/.test(root.location.search||''));
var TRENNEN=60,UNTEN=50,SEK=60,SCHUB=25;      // Prozent, Prozent, Sekunden, Bildpunkte, um die ein Rind das andere bei Zeitablauf geschoben haben muss
var SORTE={hund:{art:'dog',klassen:['hund','wolf'],blut:75,mehr:[]},baer:{art:'bear',klassen:['baer'],blut:70,mehr:[]},rind:{art:'bull',klassen:['rind'],blut:70,mehr:['stier-tiere','stier-stiere']},
 katze:{art:'cat',klassen:['katze'],blut:70,mehr:[]},hahn:{art:'rooster',klassen:['hahn'],blut:50,mehr:['at3/hahn/rassen']}};      // blut: ab hier drückt Blutverlust die Gesundheit (hund.js, baer-kampf.js, stier-kampf.js, katze-kampf.js), beim Hahn die Kampffähigkeit (hahn-engine.js)
if(OHNE7){delete SORTE.katze;delete SORTE.hahn}
function hat(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function kann(s){return !AUS&&hat(SORTE,s)}
function art(s){if(AUS)throw new Error('tieruebung.js ist aus (?bt1=0)');if(!hat(SORTE,s))throw new Error('tieruebung: Sorte '+s+' kann noch nicht üben');return SORTE[s]}
function gesund(a){return a.dog?root.DOG.health(a):a.bear?root.BAER.K.health(a):a.katze?root.KATZE.K.health(a):a.hahn?root.CF.health(a.hahn):root.STIER.K.health(a)}
function raus(a){return !!(a.submit||a.fled||a.fleeing||a.aufgabe||a.surrendered||a.hahn&&a.down)}

// Startgesundheit setzen und Untergrenzen einziehen: jedes Schreiben unter die Grenze landet auf der Grenze
function grenze(o,k,min){var w=Math.max(min,+o[k]);Object.defineProperty(o,k,{configurable:true,enumerable:true,get:function(){return w},set:function(x){w=x>min?x:min}})}
function schone(a,hp,blut){var h=Math.max(UNTEN,Math.min(100,hp==null?100:+hp||0))/100;for(var p in a.max){a.tissue[p]=a.max[p]*h;grenze(a.tissue,p,a.max[p]*UNTEN/100)}grenze(a,'blood',blut)}

// Hahn: Seine Gesundheit kommt aus dem Spielkörper (hahn-arena.js syncBack), also liegt die Grenze dort
function schoneHahn(a,hp,blut){var h=Math.max(UNTEN,Math.min(100,hp==null?100:+hp||0)),B=a.g.body;for(var p in B){B[p].hp=h;grenze(B[p],'hp',UNTEN)}a.g.blood=100;grenze(a.g,'blood',blut);root.HahnArena.syncBack(a,false);root.HahnArena.snapshot(a)}
function hahnBau(w){var AN=root.AN,H=root.AT3HAHN,U=[w.a,w.b].map(function(t,i){if(t.klasse!=='hahn'||!t.hahn)throw new Error('tieruebung: '+t.klasse+' passt nicht zur Sorte');return{kind:'rooster',key:i?'b':'a',row:'front',R:H.voll(root.CF,JSON.parse(JSON.stringify(t.hahn)))}});
 root.HahnArena.resetScene();var b=AN.build({blue:[U[0]],red:[U[1]],title:'The Nursery',small:true});b.obstacles=[];b.actors.forEach(function(a){a.x=520+(a.team?70:-70);a.y=390});return b}

function einheit(S,t,key){var F=root.AT3FANGTIER;if(S.klassen.indexOf(F.NAME[t.klasse])<0)throw new Error('tieruebung: '+t.klasse+' passt nicht zur Sorte');
 var D=F.erzeuge({klasse:t.klasse,sorte:t.sorte,seed:t.seed,stufe:t.stufe}).g;D.id=String(D.id||'t')+'-'+key;      // Geschwister aus demselben Seed bleiben unterscheidbar
 return{kind:S.art,key:key,row:'front',D:D}}

// Muss außen um alle anderen Hüllen von M.fixedStep liegen (fangtier.js und kampfmitschrift.js legen sich je nachgeladener Klasse neu darum); innere Lagen dieser Hülle schweigen
var meins=null,drin=false;
function huelle(){var M=root.MG;if(M.fixedStep===meins)return;var innen=M.fixedStep;
 meins=M.fixedStep=function(dt){var b=M.s.battle;if(!b||!b.uebung||drin)return innen.apply(this,arguments);if(b.paused||b.uebung.ende)return;
  drin=true;try{var r=innen.apply(this,arguments);nach(b);return r}finally{drin=false}};
 if(innen.at3)meins.at3=innen.at3}
function schluss(b,art,sieger){var U=b.uebung;U.ende=art;U.sieger=sieger;b.ende={winner:sieger,at:b.time,timeout:art==='zeit'}}
function nach(b){var U=b.uebung,A=U.a,B=U.b,h0=gesund(A),h1=gesund(B);
 // Rind: wie weit Seite 0 das Paar Stirn an Stirn zur Seite 1 hin geschoben hat (negativ: umgekehrt)
 if(A.xl&&A.xl.on&&A.xl===B.xl){var m=(A.x+B.x)/2;if(U.mitte!=null)U.schub+=(m-U.mitte)*(B.x>=A.x?1:-1);U.mitte=m}else U.mitte=null;
 if(raus(A)||raus(B))return schluss(b,'aufgabe',raus(A)&&raus(B)?-1:raus(A)?1:0);
 if(h0<TRENNEN||h1<TRENNEN)return schluss(b,'getrennt',h0===h1?-1:h0>h1?0:1);
 if(b.time-b.startTime>=SEK-1e-6)schluss(b,'zeit',Math.abs(U.schub)>=SCHUB?(U.schub>0?0:1):-1)}

function bau(w){var S=art(w.sorte),F=root.AT3FANGTIER,HN=w.sorte==='hahn';if(!F&&!HN)throw new Error('tieruebung: fangtier.js fehlt');
 if(w.sorte==='rind'&&!(root.STIER&&root.STIER.K&&root.STIER.K.BULL_MODES))throw new Error('tieruebung: stier-stiere.js fehlt');
 var b=HN?hahnBau(w):F.bau({blue:[einheit(S,w.a,'a')],red:[einheit(S,w.b,'b')],title:'The Nursery'},w.seed>>>0),von=function(k){return b.actors.find(function(x){return x.unitKey===k})},A=von('a'),B=von('b');
 (HN?schoneHahn:schone)(A,w.a.hp,S.blut);(HN?schoneHahn:schone)(B,w.b.hp,S.blut);b.uebung={sorte:w.sorte,a:A,b:B,schub:0,mitte:null,ende:null,sieger:-1};huelle();return b}
function ergebnis(b){var U=b.uebung,hp=function(a){var e={hp:Math.max(UNTEN,Math.min(100,Math.round(gesund(a))))};if(a.hahn)e.lern=JSON.parse(JSON.stringify(a.hs.learning));return e};
 return{sieger:U.sieger,zeit:Math.round((b.time-b.startTime)*10)/10,ende:U.ende,a:hp(U.a),b:hp(U.b)}}
// Ganzer Kampf ohne Bild. Der Zufall kommt aus dem Seed und steht danach wieder wie vorher
function rechne(w){var M=root.MG,S=M.s,mr=Math.random,alt={rng:S.rng,battle:S.battle,records:S.records,inventory:S.inventory},z=(w.seed>>>0)^0x9e3779b9,n=0;art(w.sorte);
 S.rng=(w.seed>>>0)||1;Math.random=function(){z=(z+0x6D2B79F5)|0;var t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 M.stains=[];M.limbs=[];M.swings=[];M.floaters=[];M.shake=0;
 try{var b=bau(w);S.battle=b;while(!b.uebung.ende&&n++<SEK*60+60)M.fixedStep(1/60);if(!b.uebung.ende)throw new Error('tieruebung: Kampf steht still');T._letzter=b;return ergebnis(b)}
 finally{Math.random=mr;S.rng=alt.rng;S.battle=alt.battle;S.records=alt.records;S.inventory=alt.inventory}}

// BT4: derselbe Kampf Schritt für Schritt zum Zeichnen (uebungsfilm.js). schritt(n) rechnet n Sechzigstel weiter; Zufall und Kampfstand gelten nur während des Aufrufs, dazwischen steht alles wie vorher.
// mal(f) ruft f zum Zeichnen mit eigenem Zufall: Zeichnen verändert den Kampf nie, darum kommt genau das Ergebnis von rechne(w) heraus.
function lauf(w){var M=root.MG,S=M.s,z=(w.seed>>>0)^0x9e3779b9,rng=(w.seed>>>0)||1,b=null,ART=['stains','limbs','swings','floaters','shake'],F={stains:[],limbs:[],swings:[],floaters:[],shake:0},feld={battle:null,records:S.records,inventory:S.inventory};art(w.sorte);
 function zufall(){z=(z+0x6D2B79F5)|0;var t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
 function um(f,still){var mr=Math.random,alt={rng:S.rng,battle:S.battle,records:S.records,inventory:S.inventory},mf={},q=7;ART.forEach(function(k){mf[k]=M[k];M[k]=F[k]});S.rng=still?1:rng;Math.random=still?function(){q=q*16807%2147483647;return q/2147483647}:zufall;S.battle=feld.battle;S.records=feld.records;S.inventory=feld.inventory;
  try{return f()}finally{if(!still){rng=S.rng;ART.forEach(function(k){F[k]=M[k]});feld={battle:S.battle,records:S.records,inventory:S.inventory}}Math.random=mr;S.rng=alt.rng;S.battle=alt.battle;S.records=alt.records;S.inventory=alt.inventory;ART.forEach(function(k){M[k]=mf[k]})}}
 um(function(){b=bau(w);S.battle=b});
 return{b:b,ende:function(){return !!b.uebung.ende},schritt:function(n){um(function(){while(n-->0&&!b.uebung.ende)M.fixedStep(1/60)});return !!b.uebung.ende},mal:function(f){return um(f,true)},ergebnis:function(){return ergebnis(b)}}}

var T={AUS:AUS,TRENNEN:TRENNEN,UNTEN:UNTEN,SEK:SEK,kann:kann,dateien:function(s){return art(s).mehr.slice()},klassen:function(w){art(w.sorte);return w.sorte==='hahn'?[]:[w.a.klasse,w.b.klasse]},bau:bau,ergebnis:ergebnis,rechne:rechne,lauf:lauf,_letzter:null};
root.AT3TIERUEBUNG=T;if(typeof module!=='undefined'&&module.exports)module.exports=T;
})(typeof self!=='undefined'?self:globalThis);
