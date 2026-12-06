// WAS DIE DATEI TUT: Rechenhilfe für den Reiter „Drogen“ im AT3-Master-Editor (Schritt N15e1b). Prüfer für vices.json, markt.json (vice, viceWaren, drogen)
// und stadtrechnung.json (vice, problem), Vorschau „Abhängige und Problemwert“ mit genau den Formeln aus stadtrechnung.js (eingeschwungen, eine Vice allein
// im Ort), Dateiausgabe Zeichen für Zeichen im Format der Repository-Dateien (JSON mit einem Leerzeichen Einzug). Nur Editor, nichts im Spiel liest diese
// Datei; Markt und Stadtrechnung bleiben unverändert. Wirkung bleibt rein abstrakt (Laune, Tempo, Abhängigkeit als Spielwert), keine Herstellungswege.
(function(root){
'use strict';
var NS=6;   // Stände Wretches … Nobles, dazu das Elendsviertel als eigene Zeile
function zahl(x){return typeof x==='number'&&isFinite(x)}
function alsText(obj){return JSON.stringify(obj,null,1)+'\n'}

// D = {vices, markt, stadt, waren, land}; Ergebnis {fehler:[{ziel,text}], hinweise:[{ziel,text}]}
function pruefen(D){var F=[],H=[],f=function(z,t){F.push({ziel:z,text:t})},h=function(z,t){H.push({ziel:z,text:t})};
 var W={},K={};((D.waren&&D.waren.waren)||[]).forEach(function(w){W[w.id]=w});((D.land&&D.land.kulturen)||[]).forEach(function(k){K[k.id]=k});
 var V=(D.vices&&D.vices.vices)||[],gesehen={};
 if(!V.length)f('vices','keine Vices eingetragen');
 V.forEach(function(v){var z='vice '+v.ware,w=W[v.ware];
  if(gesehen[v.ware])f(z,'doppelt eingetragen');gesehen[v.ware]=1;
  if(!w)f(z,'Ware fehlt in waren.json');else if(w.gruppe!=='vice')f(z,'Ware ist nicht in der Gruppe „vice“');
  if(!(v.abhaengigkeit===1||v.abhaengigkeit===2||v.abhaengigkeit===3))f(z,'Abhängigkeit muss 1, 2 oder 3 sein');
  if(!zahl(v.laune)||Math.abs(v.laune)>20)f(z,'Laune fehlt oder liegt außerhalb −20 … 20');
  if(!zahl(v.tempo)||Math.abs(v.tempo)>20)f(z,'Tempo fehlt oder liegt außerhalb −20 … 20');
  if(!v.wirkung||!String(v.wirkung).trim())f(z,'Wirkung (englischer Kurztext) fehlt');
  if(v.echt){var dk=w&&w.droge&&w.droge.kultur;
   if(!K[v.anbau])f(z,'Feldart „'+v.anbau+'“ fehlt in landwirtschaft.json');
   else{if(K[v.anbau].gruppe!=='drugs')f(z,'Feldart „'+v.anbau+'“ ist kein Drogenfeld');if(!(K[v.anbau].biome||[]).length)h(z,'Feldart ohne Biome: wird nirgends angebaut')}
   if(dk&&dk!==v.anbau)h(z,'Anbau „'+v.anbau+'“ weicht von waren.json droge.kultur „'+dk+'“ ab; der Markt baut nach waren.json an');
   if(w&&!w.droge)h(z,'echte Droge ohne „droge“ in waren.json: wird nicht angebaut, nur gehandelt')}
  if(v.laune<=0&&v.abhaengigkeit>=2)h(z,'macht abhängig ohne bessere Laune: wer kauft so etwas? (Antwort: Stammkunden)')});
 var M=D.markt||{},MK=M.vice&&M.vice.kopf,VW=M.viceWaren||[];
 if(!Array.isArray(MK)||MK.length!==NS||!MK.every(function(x){return zahl(x)&&x>=0}))f('markt vice.kopf','6 Zahlen ≥ 0 nötig (Wretches … Nobles)');
 VW.forEach(function(w){if(!W[w])f('markt viceWaren','„'+w+'“ fehlt in waren.json');else if(!gesehen[w])h('markt viceWaren','„'+w+'“ ohne Eintrag in vices.json: gekauft, aber ohne Wirkung')});
 V.forEach(function(v){if(VW.indexOf(v.ware)<0)h('markt viceWaren','„'+v.ware+'“ fehlt: keine Nachfrage im Markt')});
 var DR=M.drogen;if(!DR)f('markt drogen','Abschnitt fehlt');else{
  if(!zahl(DR.jeKopf)||DR.jeKopf<0||DR.jeKopf>1)f('markt drogen jeKopf','0 … 1 nötig');
  if(!zahl(DR.anteil)||DR.anteil<0||DR.anteil>1)f('markt drogen anteil','0 … 1 nötig');
  if(!zahl(DR.selten)||DR.selten<0||DR.selten>1)f('markt drogen selten','0 … 1 nötig');
  if(!(DR.bisG===Math.round(DR.bisG))||DR.bisG<0||DR.bisG>10)f('markt drogen bisG','ganze Zahl 0 … 10 nötig');
  if(DR.anteil===0||DR.jeKopf===0)h('markt drogen','kein Anbau: alles kommt nur noch über Händler')}
 var S=D.stadt||{},SV=S.vice||{},P=S.problem;
 if(!Array.isArray(SV.kopf)||SV.kopf.length!==NS||!SV.kopf.every(function(x){return zahl(x)&&x>=0}))f('stadt vice.kopf','6 Zahlen ≥ 0 nötig (Wretches … Nobles)');
 [['elend',0,1],['nutzerJe',1e-6,1],['schmuggel',0,1],['auf',0,1],['abbau',0,1],['launeJe',0,100],['tempoJe',0,100],['entzugLaune',0,10],['entzugArbeit',0,10],['schmuggelAnteil',0,1]].forEach(function(k){
  var x=SV[k[0]];if(!zahl(x)||x<k[1]||x>k[2])f('stadt vice.'+k[0],k[1]+' … '+k[2]+' nötig')});
 if(Array.isArray(SV.kopf)&&zahl(SV.nutzerJe)&&SV.nutzerJe>0)SV.kopf.concat([SV.elend]).forEach(function(x,i){if(x>SV.nutzerJe)h('stadt vice.kopf','Zeile '+(i+1)+' über „Nutzer je“: alle sind Nutzer, mehr Nachfrage ändert nichts')});
 if(zahl(SV.auf)&&zahl(SV.abbau)&&SV.abbau>SV.auf)h('stadt vice.abbau','Abbau schneller als Aufbau: Sucht verschwindet fast sofort');
 if(!P)f('stadt problem','Abschnitt fehlt');else{
  ['abh','entzug','arbeit'].forEach(function(k){if(!zahl(P[k])||P[k]<0||P[k]>50)f('stadt problem.'+k,'0 … 50 nötig')});
  if(!zahl(P.daempf)||P.daempf<=0||P.daempf>1)f('stadt problem.daempf','über 0 bis 1 nötig');
  if(zahl(P.abh)&&zahl(P.entzug)&&zahl(P.arbeit)&&P.abh+P.entzug+P.arbeit===0)h('stadt problem','alle Gewichte 0: keine Stadt wird je ein Problem melden (N15e2 bannt dann nie)')}
 return{fehler:F,hinweise:H}}

// Vorschau wie stadtrechnung.js (eingeschwungen, Zugang z, Vice allein im Ort, Zeile r 0–5 Stand, 6 Elendsviertel):
// Nutzer u = min(1, kopf/nutzerJe), Abhängige a = 100·u·z·abh/3, Entzug a·(1−z), Arbeitsausfall max(0, −tempo·z·u·tempoJe),
// Problem = min(100, abh·a + entzug·Entzug + arbeit·Ausfall)
function vorschau(SJ,v,r,z){var VI=SJ.vice||{},PW=SJ.problem||{},k=r<NS?(VI.kopf||[])[r]:VI.elend;
 var u=Math.min(1,(+k||0)/Math.max(1e-9,VI.nutzerJe||0)),a=100*u*z*(v.abhaengigkeit||1)/3,en=a*(1-z),au=Math.max(0,-(v.tempo||0)*z*u*(VI.tempoJe||0));
 return{nutzer:100*u,abh:a,entzug:en,ausfall:au,laune:(v.laune||0)*z*u*(VI.launeJe||0),problem:problem(PW,a,en,au)}}
function problem(PW,a,en,au){return Math.min(100,(PW.abh||0)*a+(PW.entzug||0)*en+(PW.arbeit||0)*au)}
// Tage, bis die Abhängigen von 0 auf die Hälfte des Ziels steigen (Aufbau a += (Ziel−a)·auf·abh je Tag)
function halbTage(SJ,abh){var q=((SJ.vice&&SJ.vice.auf)||0)*abh;return q>0&&q<1?Math.ceil(Math.log(0.5)/Math.log(1-q)):q>=1?1:Infinity}

var API={pruefen:pruefen,vorschau:vorschau,problem:problem,halbTage:halbTage,alsText:alsText,NS:NS};
root.AT3DROGENED=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
