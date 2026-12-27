// WAS DIE DATEI TUT: Schießkern der Bogenturniere (AT3 Phase BS, Schritt BS2, BOGENTURNIER_FAHRPLAN.md): Zielwert, Trefferchance, Schuss, alle fünf Wettbewerbe und geschätzte Siegchance. Reine Rechnung ohne Bild.
//  Läuft im Weltkern, im Hauptkern und in Node, braucht keine andere Datei. Die Trefferrechnung (CFG, skill, spread, classify, probs, shot, flight) ist aus 1.0 dist/apfelschuss.html abgeschrieben, drawAim aus dist/data.js.
//  1.0 wird weder geladen noch geändert; tests/at3-bs2.cjs vergleicht beide. Nie Math.random: gleiche Saat = gleicher Schuss, unabhängig von Reihenfolge und Zahl der anderen Schützen.
//  zielwert(g) → {wert, teile, grenze}     teile = die sechs Werte selbst (0–100), grenze = Zielwert an der Obergrenze, null solange g.caps fehlt
//  schuetze(g, wer) → S = {wer, wert, kraft, pfund, waffe}     fehlt kraft oder pfund, gilt ein gewöhnlicher Fremder (GRUNDKRAFT, GRUNDPFUND)
//  chance(wert, schritte, topf) → {apfel, kopf, koerper, daneben, verletzt, tot}
//  saat(...teile) → Zahl aus Kennung des Treffens, Wettbewerb, Schütze, Schussnummer
//  schuss(art, S, o, saat) → {x, y, aus, wert, teil, tot}     x, y in Metern ab Mitte des Ziels (Apfel, Scheibe, Platte, Puppe); beim Weitschuss x = Meter neben der Mitte, y = Weite in Schritten
//    o = {nr, letzte} · orchard: {stein:1–10 oder schritte, topf:0|1, traeger} ('stroh' und 'vito' sterben nie) · taxman nr = Durchgang · drop nr = Platte
//    wert = Ringe 0–10 · Stein 1–10 · Weite in Schritten · 1 = Puppe oder Platte getroffen
//  runde(art, feld, saat) → {art, schuesse:[{wer, nr, x, y, aus, wert, …}], platz:[wer]}     orchard dazu stein, drop dazu runde und gegen, bei plus.nochmal dazu vorher:{x, y, aus} (der Pfeil, der nicht zählt)
//  ablauf(stufe, spez) → [{art, weiter}]     Wettbewerbe eines Tages, stufe 0 nur Vorrunde, 1 Stadt, 2 Provinz, 3 Finale
//  sieg(S, stufe, spez) → {sieg 0–1, skulls 1–5, wort}     aus der Tafel (gemessen mit: node tests/at3-bs2.cjs tafel), ohne spez der Schnitt der vier Spezialitäten
//  S = auch ein Fremder aus bogenfeld.js (BS3). S.plus (Regeln der Originale): rings, orchard, village, taxman, drop = Zuschlag auf den Zielwert in diesem Wettbewerb · letzte = im letzten Schuss, bei The Drop im letzten Duell
//    pfeil5 = im fünften Pfeil · nochmal = so viele schlechte Schüsse je Wettbewerb werden wiederholt · schlaf:10 = im Schnitt jeder zehnte Pfeil geht im Schlaf los · nie:'orchard' = tritt dort nicht an und wird Letzter
//    Nicht hier, sondern im Turnierkern (BS5) und im Bild: brot (gibt nach der Vorrunde auf), ruhe
(function(root){'use strict';
// ── aus 1.0 (dist/apfelschuss.html), Zeichen für Zeichen dieselbe Rechnung ──
var CFG={apple:.045,headY:-.115,headR:.095,bodyX:.21,bodyTop:-.24,bellyY:-.62,hipY:-1.05,armX:.33,feetY:-1.9,
 w:{precision:.30,bow:.30,dexterity:.14,will:.10,balance:.09,strength:.07},th0:.27,th1:6.2,the:2.5,sh0:.004,sh1:.03,she:1.5,deathHead:1,deathPart:{Brust:.12,Bauch:.06,Arm:.005,Bein:.012}};
var ATTR=['precision','bow','dexterity','will','balance','strength'],DRAW={bow:{min:30,max:100,def:50,step:5},crossbow:{min:100,max:400,def:175,step:25}};
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function rng(seed){var s=(seed>>>0)||1;return function(){s=(s+0x6D2B79F5)>>>0;var t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function gauss(r){var u=Math.max(1e-12,r()),v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(6.283185307*v)}
function sigma(S,d){var k=1-clamp(S,0,100)/100,th=CFG.th0+CFG.th1*Math.pow(k,CFG.the),sh=CFG.sh0+CFG.sh1*Math.pow(k,CFG.she);return Math.hypot(sh,th*d/1000)}
function partOf(x,y){var ax=Math.abs(x);
 if(ax<=CFG.bodyX&&y<=CFG.bodyTop&&y>CFG.bellyY)return'Brust';
 if(ax<=CFG.bodyX&&y<=CFG.bellyY&&y>=CFG.hipY)return'Bauch';
 if(ax>CFG.bodyX&&ax<=CFG.armX&&y<=-.28&&y>=-.95)return'Arm';
 if(ax<=CFG.bodyX-.01&&y<CFG.hipY&&y>=CFG.feetY)return'Bein';
 return null}
function classify(x,y){if(Math.hypot(x,y)<=CFG.apple)return'apfel';if(Math.hypot(x,y-CFG.headY)<=CFG.headR||(Math.abs(x)<=.055&&y<=-.2&&y>=-.25))return'kopf';return partOf(x,y)?'koerper':'daneben'}
// Zugstärke und zu schwerer Bogen (dist/data.js drawWeight, drawComfort, drawAim)
function pfund(i){var D=i&&DRAW[i.def];return D?Math.round(clamp(+(i.lb==null?D.def:i.lb)||D.def,D.min,D.max)/D.step)*D.step:0}
function zittern(g,i){if(!i||i.def!=='bow')return 1;var s=g&&g.stats&&g.stats.strength,st=clamp(s==null?30:s,0,100);return 1+1.2*Math.max(0,pfund(i)-Math.round(30+70*Math.pow(Math.min(1,st/60),.85)))/70}

var waffe=function(g){return g&&g.enemyGear&&g.enemyGear.weapon||null},fuehrung=function(g){var w=waffe(g);return w&&w.def==='crossbow'?'crossbow':'bow'};
function wertVon(g,k){var m=g&&g.mastery||{},s=g&&g.stats||{};if(k!=='bow')return s[k]==null?0:s[k];var f=m[fuehrung(g)];return f==null?(m.bow==null?0:m.bow):f}
function skill(g){return ATTR.reduce(function(a,k){return a+CFG.w[k]*wertVon(g,k)},0)/zittern(g,waffe(g))}
function zielwert(g){var teile={},grenze=null,c=g&&g.caps;ATTR.forEach(function(k){teile[k]=wertVon(g,k)});
 if(c){var f=fuehrung(g),st={},m={};ATTR.forEach(function(k){if(k!=='bow')st[k]=Math.max(teile[k],c.stats&&c.stats[k]||0)});m[f]=Math.max(teile.bow,c.weapons&&c.weapons[f]||0);grenze=clamp(skill({stats:st,mastery:m,enemyGear:g.enemyGear}),0,100)}
 return{wert:skill(g),teile:teile,grenze:grenze}}
function schuetze(g,wer){return{wer:wer,wert:skill(g),kraft:wertVon(g,'strength'),pfund:pfund(waffe(g)),waffe:fuehrung(g)}}

// ── Zahlen der Wettbewerbe (Vorschläge, Regel 11; Vorlage tools/bs-probe.cjs) ──
var STEINE=[10,15,20,30,40,55,75,100,130,170],GOLD=[20,20,30,40,50,70,100,140,200,300],TOPF=.125;                  // mit Topf tötet nur jeder achte Kopftreffer
var RINGS={schritte:50,ring:.03,pfeile:5},VILLAGE={pfeile:3,seil:12,winkel:.2419,armbrust:.85},                     // Seile 12 m links und rechts, Abschuss mit 14 Grad, Armbrust 15 % kürzer
 TAXMAN={schritte:25,tempo:[1,1.4,1.8,2.3,3],breit:.22,hoch:.5},DROP={schritte:40,platte:[.12,.06,.03,.03,.03]};   // Teller, Untertasse, dreimal Münze
var SCHLAFWERT=5,GRUNDKRAFT=55,GRUNDPFUND=60;
// Fehlt S.kraft oder S.pfund, gilt ein gewöhnlicher Fremder aus bogenfeld.js

var NZ=null;
function chance(wert,schritte,topf){var i,a=0,h=0,b=0,t=0,s=sigma(wert,schritte),r,n=4000;if(!NZ){r=rng(20241019);NZ=[];for(i=0;i<n;i++)NZ.push([gauss(r),gauss(r)])}
 for(i=0;i<n;i++){var x=NZ[i][0]*s,y=NZ[i][1]*s,o=classify(x,y);if(o==='apfel')a++;else if(o==='kopf'){h++;t+=topf?TOPF:CFG.deathHead}else if(o==='koerper'){b++;t+=CFG.deathPart[partOf(x,y)]}}
 return{apfel:a/n,kopf:h/n,koerper:b/n,daneben:1-(a+h+b)/n,verletzt:Math.max(0,(h+b-t)/n),tot:t/n}}

function saat(){var h=2166136261,i,j,s;for(i=0;i<arguments.length;i++){s=String(arguments[i]);for(j=0;j<s.length;j++)h=Math.imul(h^s.charCodeAt(j),16777619);h=Math.imul(h^124,16777619)}
 h=Math.imul(h^h>>>16,0x45d9f3b);h=Math.imul(h^h>>>16,0x45d9f3b);return(h^h>>>16)>>>0}

// Weite in Schritten: Startgeschwindigkeit und Luftwiderstand (L = 900) aus flight() in 1.0, nach der Entfernung aufgelöst
function weite(S,wert){var L=900,k=S.kraft==null?GRUNDKRAFT:S.kraft,x=S.waffe==='crossbow',lb=S.pfund||(x?175:GRUNDPFUND),v0=52+.26*k+.10*wert+(x?(lb-100)*.03:(lb-30)*.12);
 return L*Math.log(1+2*v0*v0*VILLAGE.winkel/(9.81*L))*(x?VILLAGE.armbrust:1)}

function schuss(art,S,o,sa){o=o||{};var p=S.plus||{},nr=o.nr||1,W=S.wert,r=rng(sa),x,y,s,aus,wert=0,teil=null,tot=false,d,q;
 if(p[art])W+=p[art];if(p.letzte&&o.letzte)W+=p.letzte;if(p.pfeil5&&nr===5)W+=p.pfeil5;if(p.schlaf&&saat(sa,'schlaf')%p.schlaf===0)W=SCHLAFWERT;
 if(S.plus)W=clamp(W,0,100);
 if(art==='orchard'){d=o.schritte||STEINE[(o.stein||1)-1];s=sigma(W,d);x=gauss(r)*s;y=gauss(r)*s;aus=classify(x,y);
  if(aus==='apfel')wert=o.stein||STEINE.indexOf(d)+1||1;else if(aus==='koerper')teil=partOf(x,y);
  if(aus==='kopf')tot=r()<(o.topf?TOPF:CFG.deathHead);else if(teil)tot=r()<CFG.deathPart[teil];
  if(o.traeger==='stroh'||o.traeger==='vito')tot=false}
 else if(art==='rings'){s=sigma(W,RINGS.schritte);x=gauss(r)*s;y=gauss(r)*s;wert=Math.max(0,10-Math.floor(Math.hypot(x,y)/RINGS.ring));aus=wert?'ring':'daneben'}
 else if(art==='village'){q=clamp(W,0,100);y=weite(S,W)+gauss(r)*(4+.22*(100-q));x=gauss(r)*(5+12*(1-q/100));y=Math.max(0,Math.round(y*10)/10);aus=Math.abs(x)<VILLAGE.seil?'feld':'daneben';if(aus==='feld')wert=y}
 else if(art==='taxman'){s=sigma(W,TAXMAN.schritte);q=clamp(W,0,100);                                         // Vorhalten: je schneller die Puppe, desto weiter vorbei
  x=gauss(r)*Math.hypot(s,.3*TAXMAN.tempo[Math.min(nr,5)-1]*Math.pow(1-q/100,1.5));y=gauss(r)*s;wert=Math.abs(x)<TAXMAN.breit&&Math.abs(y)<TAXMAN.hoch?1:0;aus=wert?'puppe':'daneben'}
 else if(art==='drop'){s=sigma(W,DROP.schritte);x=gauss(r)*s;y=gauss(r)*s;wert=Math.hypot(x,y)<DROP.platte[Math.min(nr,5)-1]?1:0;aus=wert?'platte':'daneben'}
 else throw Error('AT3BOGEN: unbekannter Wettbewerb '+art);
 return{x:x,y:y,aus:aus,wert:wert,teil:teil,tot:tot}}

// ── ganze Wettbewerbe ──
var weg=function(e){return Math.hypot(e.x,e.y)};
// ein Pfeil in der Runde; M zählt, wie oft der Schütze schon wiederholt hat
function pfeil(art,S,o,sa,M){var e=schuss(art,S,o,sa),alt;
 if(S.plus&&S.plus.nochmal>(M.weg||0)&&(art==='rings'?e.wert<5:!e.wert)){M.weg=(M.weg||0)+1;alt=e;e=schuss(art,S,o,saat(sa,'nochmal'));e.vorher={x:alt.x,y:alt.y,aus:alt.aus}}
 e.wer=S.wer;e.nr=o.nr;return e}
// Rangliste: Schlüssel von vorn nach hinten vergleichen, größer ist besser; am Ende entscheidet die Saat
function rang(L,sa){L.forEach(function(e){e.k.push(saat(sa,'los',e.wer))});return L.sort(function(a,b){for(var i=0;i<a.k.length;i++)if(a.k[i]!==b.k[i])return b.k[i]-a.k[i];return 0}).map(function(e){return e.wer})}
function reihum(art,feld,sa){var alle=[],L=feld.map(function(S){var a=[],M={},i,e,n=art==='village'?VILLAGE.pfeile:5,k,stein=1,fehl=0;
  if(S.plus&&S.plus.nie===art){alle.push(a);return{wer:S.wer,k:[-1]}}
  if(art==='orchard'){                                                                                             // Leiter mit Topf und Strohpuppe: ein Fehlschuss frei, der zweite oder ein Treffer am Träger beendet
   for(i=1;stein<=10&&fehl<2;i++){e=pfeil(art,S,{nr:i,stein:stein,topf:1,traeger:'stroh',letzte:stein===10},saat(sa,art,S.wer,i),M);e.stein=stein;a.push(e);if(e.aus==='apfel')stein++;else if(e.aus==='daneben')fehl++;else break}
   for(k=99,i=0;i<a.length;i++)if(a[i].aus==='apfel')k=weg(a[i]);k=[stein-1,-fehl,-k]}                                 // Steine, dann weniger Fehlschüsse, dann der letzte Apfel näher an der Mitte
  else{for(i=1;i<=n;i++)a.push(pfeil(art,S,{nr:i,letzte:i===n},saat(sa,art,S.wer,i),M));
   if(art==='rings')k=[a.reduce(function(s,e){return s+e.wert},0),-Math.min.apply(null,a.map(weg))];                  // Punkte, dann der Pfeil näher an der Mitte
   else if(art==='village')k=a.map(function(e){return e.wert}).sort(function(x,y){return y-x});                       // bester Pfeil, dann der zweitbeste
   else k=[a.reduce(function(s,e){return s+e.wert},0)].concat(a.map(function(e){return e.wert}).reverse())}            // Treffer, dann der letzte Durchgang, dann der davor
  alle.push(a);return{wer:S.wer,k:k}}),aus=[],i,mehr=true;
 for(i=0;mehr;i++){mehr=false;alle.forEach(function(a){if(a[i]){aus.push(a[i]);mehr=true}})}                          // reihum: erst alle den ersten Pfeil, dann alle den zweiten
 return{art:art,schuesse:aus,platz:rang(L,sa)}}
function fallbrett(feld,sa){var aus=[],raus=[],R=1,F=feld.map(function(S){return{S:S,M:{},los:saat(sa,'baum',S.wer)}}).sort(function(a,b){return a.los-b.los});
 while(F.length>1){var W=[],V=[],i;for(i=0;i+1<F.length;i+=2){var a=F[i],b=F[i+1],n,x,y;                               // Paare nach Los, bei ungerader Zahl hat der letzte frei
   for(n=1;n<=5;n++){x=pfeil('drop',a.S,{nr:n,letzte:F.length===2},saat(sa,'drop',a.S.wer,R,n),a.M);y=pfeil('drop',b.S,{nr:n,letzte:F.length===2},saat(sa,'drop',b.S.wer,R,n),b.M);
    x.runde=y.runde=R;x.gegen=b.S.wer;y.gegen=a.S.wer;aus.push(x,y);if(x.wert!==y.wert)break}
   var sa1=x.wert!==y.wert?x.wert>y.wert:weg(x)<weg(y);W.push(sa1?a:b);V.push({wer:(sa1?b:a).S.wer,k:[-weg(sa1?y:x)]})}
  if(i<F.length)W.push(F[i]);raus=rang(V,sa).concat(raus);F=W;R++}
 return{art:'drop',schuesse:aus,platz:F.map(function(e){return e.S.wer}).concat(raus)}}
function runde(art,feld,sa){return art==='drop'?fallbrett(feld,sa):reihum(art,feld,sa)}

// ── Siegchance ──
var SPEZ=['orchard','village','taxman','drop'];
function ablauf(stufe,spez){
 if(stufe===3)return[{art:'village',weiter:6},{art:'taxman',weiter:4},{art:'orchard',weiter:2},{art:'drop',weiter:1}];
 if(stufe===2)return spez==='drop'?[{art:'drop',weiter:1}]:[{art:spez,weiter:4},{art:'drop',weiter:1}];               // Spezialität The Drop: gleich ein Baum mit acht
 return stufe?[{art:'rings',weiter:4},{art:spez,weiter:1}]:[{art:'rings',weiter:4}]}
// Je Wettbewerb des Tages die Chance in Promille, weiterzukommen, bei Zielwert 0, 5, 10 … 100. Beim Weitschuss zählt vor allem die Kraft: sechs Reihen für Zielwert 0, 20 … 100, darin mittlere Weite 120, 140 … 340 Schritte.
// Gemessen an echten Feldern aus bogenfeld.js, nicht von Hand ändern: node tests/at3-bs2.cjs tafel
var TAFEL=/*TAFEL*/{
 '0':[[3,5,13,29,67,150,288,504,736,920,985,998,1000,1000,1000,1000,1000,1000,1000,1000,1000]],
 '3':[[[5,7,15,55,177,378,625,769,861,879,877,892],[4,5,10,37,152,389,661,844,908,933,926,930],[3,3,5,23,115,383,703,894,954,967,962,964],[2,3,5,12,90,353,729,935,984,990,989,989],[3,2,5,7,59,300,729,953,997,999,999,999],[4,3,4,4,32,230,701,950,998,1000,1000,1000]],[52,64,86,103,125,159,203,267,325,409,512,616,720,821,899,957,982,983,985,988,987],[2,0,0,2,3,9,18,35,67,120,226,378,554,744,870,951,982,995,999,998,998],[1,1,2,4,8,16,32,64,127,187,254,378,514,645,767,868,923,959,976,982,984]],
 '1rings':[[3,5,11,28,64,140,283,499,740,918,987,999,1000,1000,1000,1000,1000,1000,1000,1000,1000],[3,5,9,18,24,65,126,242,422,636,817,936,982,996,1000,1000,1000,1000,1000,1000,1000]],
 '1orchard':[[2,5,11,25,61,136,269,488,728,904,986,999,1000,1000,1000,1000,1000,1000,1000,1000,1000],[11,21,42,54,79,112,177,242,351,488,628,783,889,960,984,997,999,1000,1000,1000,1000]],
 '1village':[[3,6,12,28,69,145,287,494,743,920,985,999,1000,1000,1000,1000,1000,1000,1000,1000,1000],[[0,1,2,11,48,144,308,516,686,801,858,885],[0,0,3,8,41,126,299,547,730,860,905,921],[0,0,1,6,29,104,292,565,787,916,947,964],[0,0,0,2,15,86,293,561,836,940,973,986],[0,0,0,2,12,59,242,558,844,955,989,993],[0,0,0,0,6,44,201,505,807,950,983,997]]],
 '1taxman':[[3,5,12,29,63,136,277,489,735,911,983,999,1000,1000,1000,1000,1000,1000,1000,1000,1000],[19,37,73,122,133,162,206,256,312,379,477,569,660,754,840,898,922,924,924,923,927]],
 '1drop':[[2,6,13,30,67,145,281,509,754,924,987,999,1000,1000,1000,1000,1000,1000,1000,1000,1000],[10,20,40,49,75,111,176,253,363,518,662,789,891,945,977,990,996,999,1000,1000,999]],
 '2rings':[[0,0,1,2,7,19,53,132,296,532,785,943,992,999,1000,1000,1000,1000,1000,1000,1000],[1,2,4,8,16,32,33,67,120,202,338,501,659,788,898,951,977,989,993,996,997]],
 '2orchard':[[11,16,25,36,57,90,147,228,352,498,677,827,928,978,994,999,1000,1000,1000,1000,1000],[3,4,3,9,12,21,39,68,123,202,353,502,668,796,898,952,977,991,993,995,996]],
 '2village':[[[0,0,4,20,73,236,479,698,828,877,883,885],[0,0,1,9,53,208,492,749,890,923,934,925],[0,0,0,5,33,177,488,814,934,959,967,960],[0,0,0,1,16,138,506,860,973,990,989,991],[0,0,0,0,7,95,449,869,991,1000,999,999],[0,0,0,0,3,59,372,845,990,1000,1000,1000]],[1,3,5,8,15,28,49,82,140,245,376,541,696,820,911,957,980,991,995,996,996]],
 '2taxman':[[78,96,117,146,182,221,269,341,416,511,610,708,812,895,952,981,997,999,998,999,998],[1,4,6,9,14,24,38,76,134,233,353,534,683,813,901,952,980,991,995,997,997]],
 '2drop':[[0,0,0,1,2,4,8,20,52,111,226,381,568,729,867,940,973,988,993,995,995]]}/*ENDE*/;
var WORTE=[[.8,1,'Likely win'],[.6,2,'Good odds'],[.4,3,'Coin toss'],[.15,4,'Bring a cushion'],[0,5,'Enjoy the trip']];   // Grenzen wie REIHEN in kampfchance.js; hier stirbt keiner, darum eigene Worte
function lies(T,w,schritt){w=clamp(w/schritt,0,T.length-1);var i=Math.min(T.length-2,Math.floor(w));return(T[i]+(T[i+1]-T[i])*(w-i))/1000}
// So viel sind die Regeln der Originale in Zielwertpunkten wert, an gespielten Turnieren geeicht
var GEWICHT={letzte:{rings:.2,orchard:.1,village:.35,taxman:.35,drop:.55},pfeil5:{rings:.2,orchard:.1,village:0,taxman:.3,drop:.2},nochmal:{rings:3,orchard:6,village:3,taxman:8,drop:4},schlaf:.9};
function weiter(T,S,art){var p=S.plus||{},w=S.wert+(p[art]||0),i,z;if(p.nie===art)return 0;
 if(p.letzte)w+=p.letzte*GEWICHT.letzte[art];if(p.pfeil5)w+=p.pfeil5*GEWICHT.pfeil5[art];if(p.nochmal)w+=GEWICHT.nochmal[art];if(p.schlaf)w-=GEWICHT.schlaf/p.schlaf*Math.max(0,w-SCHLAFWERT);
 if(art!=='village')return lies(T,w,5);
 z=weite(S,w)-120;w=clamp(w,0,100)/20;i=Math.min(4,Math.floor(w));var a=lies(T[i],z,20),b=lies(T[i+1],z,20);return a+(b-a)*(w-i)}
function sieg(S,stufe,spez){var A=stufe===3||!stufe?['']:spez?[spez]:SPEZ,s=0;
 A.forEach(function(z){var c=1,T=TAFEL[stufe+z];ablauf(stufe,z).forEach(function(e,i){c*=weiter(T[i],S,e.art)});s+=c/A.length});
 for(var i=0;i<4&&s<WORTE[i][0];)i++;return{sieg:s,skulls:WORTE[i][1],wort:WORTE[i][2]}}

var P={zielwert:zielwert,schuetze:schuetze,chance:chance,saat:saat,schuss:schuss,runde:runde,ablauf:ablauf,sieg:sieg,STEINE:STEINE,GOLD:GOLD,ARTEN:['rings','orchard','village','taxman','drop'],SPEZ:SPEZ,
 RINGS:RINGS,VILLAGE:VILLAGE,TAXMAN:TAXMAN,DROP:DROP,_sigma:sigma,_weite:weite,_zittern:zittern};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3BOGEN=P;
})(typeof self!=='undefined'?self:this);
