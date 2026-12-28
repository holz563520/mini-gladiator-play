// WAS DIE DATEI TUT: Die Waage der Tierturniere (Schritt TK9, TIERTURNIER_FAHRPLAN.md; self.AT3TIERWAAGE). Nur Rechnung: Gewichtsklasse, Stufe eines Tiers und eine schnelle,
// an echten Ringkämpfen eingemessene Siegchance und Todesgefahr für Einzelkampf, K.-o.-Turnier, The Ark und die Leiter gegen Gladiatoren. Kein Kampf, kein Zufall, kein Spielstand.
//
// Schnittstelle (fest, siehe Fahrplan):
//  klasse(sorte, kg) → 0–3 = Snack, Meal, Feast, Banquet (Tabelle „Gewichtsklassen“; unbekannte Sorte oder kein Gewicht: -1). sorte = hund | katze | baer | rind | hahn
//  liga(tier) → 1–5, die Stufe, auf der das Schild für dieses Tier hängt, schon eine tiefer: die höchste Arenastufe, deren Gegner es mit seiner Kampfstufe erreicht (halbe Stufe Nachsicht), minus eins.
//   Dieselbe Rechnung wie der Ersatz in tierturnier.js, für alle Arten gleich. tier = Eintrag aus AT3TIERSTALL.tiere (gelesen werden sorte, kg, stufe, hp)
//  chance(tier, {form, stufe, tuch, hp}) → {sieg, tod, runden, wort, skulls} oder {unbekannt:1}
//   form = 'bite' (ein Kampf, Vorgabe) | 'last' (drei Runden) | 'ark' (vier Runden, nach der zweiten die Nacht) | 'dinner' (drei Gänge gegen Männer) · stufe = Arenastufe 1–5
//   tuch = eigenes Handtuch 45 | 35 (Vorgabe) | 25 | 15 | 0 für alle Runden · hp = Gesundheit am Start, fehlt sie: tier.hp, sonst 100
//   sieg 0–1 = alles gewonnen · runden[i] 0–1 = auch Runde i+1 noch gewonnen (das letzte ist sieg) · tod 0–1 = das eigene Tier stirbt irgendwann im Lauf · skulls 1–5 und wort nach der Siegchance wie kampfchance.js (AW1)
//   {unbekannt:1}: Sorte, Form oder Stufe unbekannt, Kampfstufe fehlt, Hahn im Dinner Theatre, eine Leiter, die es nicht gibt (tierring/mann.js gaenge → null) oder Notausschalter
//
// Rechnung: je Tierart eine S-Kurve aus Vorsprung (eigene Kampfstufe minus Gegner der Arenastufe: 0,5 / 1,5 / 2,5 / 4 / 5,5), eigener Gesundheit, Gesundheit des Gegners und eigenem Handtuch.
//  Gewicht (85 bis 115 %), Rasse, Handtuch und Macken der Fremden sind nicht bekannt, bevor das Feld steht; sie stecken als Durchschnitt in den Zahlen. Darum streut der einzelne Kampf um die Schätzung.
//  Turnier: Runde für Runde. Nach einem Sieg bleibt Gesundheit übrig (drei Fälle: wenig, mittel, viel), dazu der Eimer Wasser (8, nicht für Rinder und Hähne) und in The Ark die Nacht (15);
//  die Gegner späterer Runden sind schon verletzt (gemessen je Runde). Wer eine Runde gewonnen hat, war öfter das bessere Tier, als seine Stufe sagt: Das steht als „Auslese“ je Art in EICH.
//  Leiter: je Gang die gemessene Chance aus daten/tierring-gaenge.json (gesundes Tier auf der Stufe der Arena, Handtuch 35), verschoben um Vorsprung, Gesundheit und Handtuch.
//  Tod: gegen Tiere nur ohne Handtuch oder mit 15 (tierring.js lässt ab 25 keinen sterben; Rinder nie; Hähne nur ohne), gegen Männer auch mit Handtuch.
// Was die Messung sagt (Stand der Zahlen unten): Bei Hunden entscheidet die Kampfstufe fast alles, bei Hähnen und Rindern viel, bei Katzen und Bären wenig. Bei Katzen, Bären und Rindern entscheidet
//  dafür die Gesundheit am Start fast alles, bei Hunden zählt sie am wenigsten.
// Zahlen: EICH unten, eingemessen und geschrieben von `node tools/tk-messen.cjs waage passe schreib <Dateien>` aus echten Kämpfen, nachgeprüft mit frischen (`waage tabelle`). Nicht von Hand ändern.
//  ACHTUNG: Sie gelten für die Gegner aus tierfeld.js (daten/tiere-fremd.json stufen), die Regeln in tierring.js, tierring/*.js und für WASSER, HEIL, BLEIBT in tierturnier.js. Ändert sich dort etwas: neu einmessen.
// Kosten: nichts, bis jemand fragt; eine Frage weit unter 0,1 ms (höchstens rund 120 S-Kurven bei The Ark). Nichts wächst mit der Welt. Alle Zahlen sind Vorschläge (Regel 11). Notausschalter ?tk9=0 und ?tk=0:
//  chance gibt {unbekannt:1}; klasse und liga rechnen weiter (sie sind reine Tabellen, liga ist dann dasselbe wie der Ersatz in tierturnier.js).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';
var AUS=/[?&]tk9?=0(?![0-9])/.test(Q);
var NAMEN=['snack','meal','feast','banquet'],GRENZE={hund:[15,30,50],katze:[30,80,160],baer:[110,200,350],rind:[500,800,1100],hahn:[1.5,2.7,3.8]};      // Gewichtsklassen aus dem Fahrplan
var GEGNER=[0,.5,1.5,2.5,4,5.5],TUECHER=[35,45,25,15,0],WASSER=8,HEIL=15,ABSTAND=15,TROCKEN={rind:1,hahn:1};      // GEGNER wie tiere-fremd.json stufen; WASSER, HEIL wie tierturnier.js; ABSTAND wie tierring.js
var FORMEN={bite:1,last:3,ark:4,dinner:3},NACHT={ark:2};      // Runden; nach welcher Runde die Nacht kommt
var REIHEN=[[.8,1,'Likely win'],[.6,2,'Good odds'],[.4,3,'Coin toss'],[.15,4,'Bring a shovel'],[0,5,'Say goodbye']];      // wie kampfchance.js (AW1)
var SPREIZ=1.2247,UNBEKANNT={unbekannt:1};      // drei gleich wahrscheinliche Fälle mit derselben Streuung wie gemessen: Mitte und ± 1,2247 Standardabweichungen
// EICH je Tierart: w = Sieg [Grund, Vorsprung, a, a², b, b², Handtuch 45, 25, 15, keins] mit a = (100 − eigene Gesundheit)/10, b = (100 − Gesundheit des Gegners)/10 ·
//  t0, t15 = Tod ohne Handtuch und mit 15 [Grund, Vorsprung, a, b] oder null (kommt nicht vor) · h = Gesundheit nach einem Sieg [Grund, je Punkt davor, je Stufe Vorsprung (−2 bis 3), je Punkt des Gegners, Streuung] ·
//  g = Gesundheit der Gegner in Runde 2 und 3 [Mittel, Streuung], ga = dasselbe für The Ark (Runde 2 bis 4, mit der Nacht) · aus = Auslese ab Runde 2 · m = Leiter [Grund, Vorsprung, a, a², Handtuch 45, 25, 15, keins], mt = Tod je Gang [mit Handtuch ab 25, mit 15, ohne] (es gilt der größere Wert aus dieser Zahl und der Messung des Gangs),
//  mh = Gesundheit nach einem gewonnenen Gang [Grund, je Punkt davor, Streuung]
var EICH=/*EICH-ANFANG*/{
 hund:{w:[-0.158,1.088,-0.246,0,0.27,-0.011,-0.107,0.166,0.509,0.889],
  t0:[-1.056,-0.65,0.215,-0.214],
  t15:[-5.09,-0.731,0.272,0.06],
  h:[-3.624,0.861,7.217,-0.131,15.435],
  g:[[86.477,12.372],[78.819,15.109]],
  ga:[[86.71,13.054],[89.289,10.498],[81.5,14.013]],
  aus:0.206,
  m:[0.366,1.44,-0.675,0.025,-0.24,0.052,0.546,1.281],
  mt:[0,0,0.129],
  mh:[-11.309,0.993,15.476]},
 katze:{w:[0.029,0.278,-0.381,-0.07,0.386,0.056,-0.34,0.007,0.081,0.202],
  t0:[-2.646,-0.291,-0.134,-0.337],
  t15:null,
  h:[27.985,0.776,1.393,-0.414,13.473],
  g:[[86.444,12.858],[78.757,15.967]],
  ga:[[85.238,12.364],[87.446,12.96],[79.719,13.967]],
  aus:0.298,
  m:[-0.329,0.189,-0.232,-0.068,-0.219,0.598,0.606,0.337],
  mt:[0.006,0.016,0],
  mh:[-13.511,0.86,17.174]},
 baer:{w:[-0.255,0.369,-0.48,-0.053,0.498,0.054,-0.387,0.378,0.449,0.749],
  t0:[-2.425,-0.16,0.696,-0.398],
  t15:null,
  h:[4.451,0.89,1.878,-0.317,14.7],
  g:[[87.491,11.543],[81.916,13.483]],
  ga:[[87.137,12.171],[92.429,8.999],[92.429,8.999]],
  aus:0.122,
  m:[-0.121,0.222,-0.616,-0.033,-0.727,0.684,1.436,3.032],
  mt:[0,0.021,0.331],
  mh:[-27.716,0.856,14.952]},
 rind:{w:[-0.05,0.477,-0.272,-0.069,0.21,0.072,0,0,0,0],
  t0:null,
  t15:null,
  h:[-10.213,1.011,0.215,-0.012,1.864],
  g:[[90.281,1.166],[81.523,1.594]],
  ga:[[90.248,1.229],[96.351,1.589],[86.95,2.109]],
  aus:0.868,
  m:[-0.279,0.336,0,-0.139,-0.258,0.354,0.351,2.059],
  mt:[0,0,0.128],
  mh:[-12.95,0.818,14.143]},
 hahn:{w:[-0.142,0.737,0,-0.132,0.127,0.072,0,0,0,0],
  t0:[-0.617,-0.402,-0.325,-0.223],
  t15:null,
  h:[13.692,0.82,2.917,-0.146,10.471],
  g:[[80.875,10.882],[68.079,12.617]],
  ga:[[80.5,10.798],[81.381,12.549],[69.284,12.808]],
  aus:-0.119}}/*EICH-ENDE*/;
var GEH={};
function mod(g,f){if(root[g])return root[g];if(NODE){try{var m=require('./'+f);return root[g]||m}catch(e){return null}}if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function hat(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function klemme(x,lo,hi){return x<lo?lo:x>hi?hi:x}
function kurve(z){return 1/(1+Math.exp(-z))}
function umkehr(p){return Math.log(p/(1-p))}
function tuchNr(t){var i,b=0,d=1e9;if(t==null)return 0;t=+t||0;for(i=0;i<5;i++)if(Math.abs(TUECHER[i]-t)<d){d=Math.abs(TUECHER[i]-t);b=i}return b}

function klasse(sorte,kg){if(!hat(GRENZE,sorte)||!(kg>0))return -1;var G=GRENZE[sorte],i=0;while(i<3&&kg>G[i])i++;return i}
function liga(tier){var st=tier?+tier.stufe||0:0,r=0,i;for(i=1;i<=5;i++)if(st+.5>=GEGNER[i])r=i;return Math.max(1,r-1)}

// Ein Kampf Tier gegen Tier: Siegchance; d = Vorsprung, ha, hb = Gesundheit, ti = Nummer des eigenen Handtuchs in TUECHER
function sieg(E,d,ha,hb,ti,plus){var w=E.w,a=(100-ha)/10,b=(100-hb)/10;return kurve(w[0]+w[1]*d+w[2]*a+w[3]*a*a+w[4]*b+w[5]*b*b+(ti?w[5+ti]:0)+plus)}
function tod(E,d,ha,hb,ti){var t=ti===4?E.t0:ti===3?E.t15:null;return t?kurve(t[0]+t[1]*d+t[2]*(100-ha)/10+t[3]*(100-hb)/10):0}
// Baum mit n Runden. Zustand: Gesundheit nach der letzten Runde und wie wahrscheinlich das Tier so weit kommt
function baum(E,sorte,d,hp,ti,n,nacht){var Z=[hp,1],R=[],T=0,nass=TROCKEN[sorte]?0:WASSER,GG=nacht>=0&&E.ga?E.ga:E.g,r,i,j,N,G,ha,p,pt,pr,B,mi,sd,lo,x,unten;
 for(r=0;r<n;r++){G=r?GG[Math.min(r,GG.length)-1]:null;B=G?[klemme(G[0]-SPREIZ*G[1],5,100),klemme(G[0],5,100),klemme(G[0]+SPREIZ*G[1],5,100)]:[100];N=[];p=0;
  for(i=0;i<Z.length;i+=2){ha=klemme(Z[i]+(r?nass:0)+(r&&nacht===r?HEIL:0),1,100);pr=Z[i+1];
   for(j=0;j<B.length;j++){x=sieg(E,d,ha,B[j],ti,r?E.aus:0)*pr/B.length;p+=x;T+=tod(E,d,ha,B[j],ti)*pr/B.length;
    if(r+1<n){mi=E.h[0]+E.h[1]*ha+E.h[2]*klemme(d,-2,3)+E.h[3]*B[j];sd=E.h[4]*SPREIZ;unten=ti<4&&!TROCKEN[sorte]?Math.max(1,Math.min(TUECHER[ti],ha-ABSTAND)):1;
     for(lo=-1;lo<=1;lo++)N.push(klemme(mi+lo*sd,unten,ha),x/3)}}}
  R.push(p);Z=N}
 return{sieg:R[n-1],tod:Math.min(1,T),runden:R}}
// Leiter: drei Gänge gegen Männer, G = gaenge() aus tierring/mann.js; unter G[i].ab gibt es das Handtuch nicht, dann gilt ab
function leiter(E,G,d,hp,tuch){var Z=[hp,1],R=[],T=0,r,i,N,g,ha,a,p,pr,x,ti,t,mi,sd,lo,b,tt;if(!E.m)return null;
 for(r=0;r<G.length&&r<3;r++){g=G[r];t=Math.max(tuch,g.ab|0);ti=tuchNr(t);b=umkehr(klemme((+g.sieg||0)/100,.02,.98));N=[];p=0;
  for(i=0;i<Z.length;i+=2){ha=klemme(Z[i]+(r?WASSER:0),1,100);pr=Z[i+1];a=(100-ha)/10;x=kurve(b+E.m[0]+E.m[1]*d+E.m[2]*a+E.m[3]*a*a+(ti?E.m[3+ti]:0))*pr;p+=x;
   tt=Math.max((+g.tot||0)/100,E.mt[ti===4?2:ti===3?1:0]);T+=tt*pr;
   if(r+1<3){mi=E.mh[0]+E.mh[1]*ha;sd=E.mh[2]*SPREIZ;for(lo=-1;lo<=1;lo++)N.push(klemme(mi+lo*sd,1,ha),x/3)}}
  R.push(p);Z=N}
 return R.length===3?{sieg:R[2],tod:Math.min(1,T),runden:R}:null}

function reihe(p){for(var i=0;i<REIHEN.length;i++)if(p>=REIHEN[i][0])return REIHEN[i];return REIHEN[4]}
function fertig(e){var r=reihe(e.sieg);e.wort=r[2];e.skulls=r[1];return e}
function chance(tier,o){o=o||{};var s=tier&&tier.sorte,E=!AUS&&s&&hat(EICH,s)?EICH[s]:null,form=o.form||'bite',n=hat(FORMEN,form)?FORMEN[form]:0,L=+o.stufe,st=tier?+tier.stufe:NaN,hp=o.hp==null?tier&&tier.hp:o.hp,M,G,e;
 if(!E||!n||!(L>=1&&L<=5)||L!==Math.floor(L)||!(st>=0))return UNBEKANNT;st=Math.min(6,st);hp=hp==null?100:klemme(+hp||0,1,100);
 if(form==='dinner'){M=mod('AT3TIERMANN','tierring/mann.js');G=M&&M.gaenge?M.gaenge(s,+tier.kg,L):null;e=G&&G.length>=3?leiter(E,G,st-GEGNER[L],hp,o.tuch==null?35:Math.max(0,+o.tuch||0)):null;return e?fertig(e):UNBEKANNT}
 return fertig(baum(E,s,st-GEGNER[L],hp,tuchNr(o.tuch),n,hat(NACHT,form)?NACHT[form]:-1))}

var W={AUS:AUS,NAMEN:NAMEN,GRENZE:GRENZE,GEGNER:GEGNER,TUECHER:TUECHER,REIHEN:REIHEN,EICH:EICH,klasse:klasse,liga:liga,chance:chance,reihe:reihe,
 // für tools/tk-messen.cjs (Befund-Tabellen, Einmessen): dieselbe Rechnung mit freiem Vorsprung statt Arenastufe
 _sieg:function(sorte,d,ha,hb,tuch){return sieg(EICH[sorte],d,ha,hb,tuchNr(tuch),0)},_tod:function(sorte,d,ha,hb,tuch){return tod(EICH[sorte],d,ha,hb,tuchNr(tuch))},
 _baum:function(sorte,d,hp,tuch,n,nacht){return baum(EICH[sorte],sorte,d,hp,tuchNr(tuch),n,nacht==null?-1:nacht)},_leiter:function(sorte,G,d,hp,tuch){return leiter(EICH[sorte],G,d,hp,tuch)},_tuchNr:tuchNr};
root.AT3TIERWAAGE=W;if(NODE)module.exports=W;
})(typeof self!=='undefined'?self:globalThis);
