// WAS DIE DATEI TUT: Boss 4 der Geschichte „The Ten Creditors“: Sir Pell of Nowhere (AT3 Schritt BO13, BOSSE_FAHRPLAN.md). Regeln im Weltkern, gebaut nach dem Muster zahnlos.js. Geladen von bossquest.js, sobald er dran ist.
// Zahlen: daten/bossquest/nirgendritter.json · Texte: sprache/bossquest/nirgendritter-en.json · Überfall und Aufstellung: bossquest/ablauf.js · Turnierbaum und Kämpfe in der Arena: bossquest/turnierbaum.js.
// Wege, alle enden im Turnier (ein Mann, drei Kämpfe, Wunden bleiben, Pell steht immer im Finale, weil er den Baum gemalt hat):
//  back      Schritt „home“: Ziegenhof überfallen, Sir Reginald heimbringen. Pell kämpft ehrlich. Er sagt später bei Malchus für uns aus (faden.esel).
//  keep      Schritt „harness“: derselbe Überfall, aber der Esel kommt vor unseren Karren (faden.karren: zieht im Raubzug den ersten Karren ohne Ochsen mit, raubzug.js). Pell ist im Finale rasend. Steht im Buch der Taten.
//  straight  sofort ins Turnier. Vor dem Finale stolpern seine Knappen über unseren Mann: leichte Wunde. Dafür doppeltes Preisgeld der ersten Runde.
// Der Esel wird nur einmal geholt und bleibt, wo er ist, auch wenn Pell nach einer Niederlage wiederkommt: Eingespannt darf man ihn noch zurückgeben, zurückgegeben ist er weg. Beide Schritte sind dann nur noch ein Satz (schon:1).
//  Wer den Hof einmal vergeblich überfällt, hat in diesem Anlauf keinen Eselsweg mehr.
// Preisgeld je gewonnener Runde sofort, es bleibt auch beim Aufgeben. Die Runden selbst zählt der Quest-Kern (r.tu, bqRunde, bqPflege). Notausschalter ?bo13=0: Pell meldet sich nicht, ?bo=0 alles.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';if(/[?&]bo13=0(?![0-9])/.test(Q))return;
var ID='nirgendritter',BQ=root.AT3BOSSQUEST||(NODE?require('../bossquest.js'):null),DAT=null,SCHWER={head:3,neck:3,chest:3,belly:3};
function D(){if(DAT)return DAT;if(NODE)return DAT=require('../daten/bossquest/nirgendritter.json');var x=new XMLHttpRequest();x.open('GET','daten/bossquest/nirgendritter.json'+Q,false);x.send();return DAT=JSON.parse(x.responseText)}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function gold(z,n){if(n>0&&z.bau){z.bau.gold+=n;z.bau.zaehler=(z.bau.zaehler|0)+1}return n}
function geholt(z){return !!(z.bq.faden.esel||z.bq.faden.karren)}
function hofZu(z){return z.bq.r.zu.indexOf('back')>=0||z.bq.r.zu.indexOf('keep')>=0}
function lage(z){return z.bq.faden.karren?'rasend':z.bq.weg==='straight'?'gestolpert':'ehrlich'}
function preise(z){var P=D().preise.slice();if(z.bq.weg==='straight')P[0]*=2;return P}
function hof(z){if(geholt(z))return{art:'tat',schon:1};var h=kopie(D().hof);return{art:'gruppe',wir:{min:1,max:h.trupp,muss:[],ohne:[]},sie:[{bande:h.bande,stufe:h.stufe,namen:h.namen,waffen:h.waffen}],zustand:{},schonen:[],basis:D().rechnung.hof}}
function wohin(z){return geholt(z)?'':'goat-pen'}
// Der nächste Kampf im Turnier. n = gewonnene Runden, mann = wer es trägt (0 = noch niemand)
function turnier(z){var t=z.bq.r.tu||{m:0,n:0,pf:0},l=lage(z),R=D().runden,e=R[t.n],r=D().rechnung,p=t.m&&z.gla.per[t.m],da=p&&p.g&&!p.g.dead;
 return{art:'turnier',wir:{min:1,max:1,muss:t.m?[t.m]:[],ohne:[]},ort:'arena',zustand:!e&&l==='rasend'?{rasend:1}:{},schonen:[],sie:e?[{gast:e.id}]:[{boss:ID,basis:D().pell[l]}],text:e?'runde'+(t.n+1):l,lage:l,
  basis:e?r['runde'+(t.n+1)]:r[l],ganz:r['ganz'+l.charAt(0).toUpperCase()+l.slice(1)],runde:t.n,mann:t.m,verbunden:t.pf,stand:da?{hp:p.hp==null?100:p.hp|0,ruht:p.ruht?1:0,gv:p.gv|0,name:String(p.g.name||'?').slice(0,60)}:null,preise:preise(z),gegner:R.concat(D().rest)}}
// Leichte Wunde: kein Bruch, keine Blutung, niemand kommt davon ins Bett. Gesundheit wie health() in data.js
function stolpern(z,pid){var p=z.gla.per[pid],b=p&&p.g.body,k,n=0,w=0,W=D().stolpern;if(!b)return;for(k in W)if(b[k]&&!b[k].missing)b[k].hp=Math.max(Math.min(b[k].hp,35),b[k].hp-W[k]);
 for(k in b){var s=SCHWER[k]||1;n+=(b[k].missing?0:b[k].hp)*s;w+=s}p.hp=Math.max(5,Math.min(100,Math.round(n/w)));p.gv=(p.gv|0)+1;z.gla.zaehler=(z.gla.zaehler|0)+1}

BQ.melde({id:ID,nr:3,frist:D().frist,turnier:D().runden.length,
 kontakt:function(z){return{art:'knock',dann:'knock',tage:D().frist,zug:3}},
 wege:[
  {id:'back',geht:function(z){return geholt(z)||!hofZu(z)?true:'hof.zu'},schritte:[{id:'home',ort:wohin,form:hof}],kampf:turnier,
   zugabe:function(z){return{gold:gold(z,D().preise[2])}}},
  {id:'keep',hart:1,geht:function(z){return z.bq.faden.esel?'esel.weg':z.bq.faden.karren||!hofZu(z)?true:'hof.zu'},schritte:[{id:'harness',ort:wohin,form:hof}],kampf:turnier,
   zugabe:function(z){return{gold:gold(z,D().preise[2])}}},
  {id:'straight',gerade:1,schritte:[],kampf:turnier,
   zugabe:function(z){return{gold:gold(z,D().preise[2])}}}],
 danach:function(z,o){var F=z.bq.faden;
  if(o.ok&&o.was==='home'){F.esel=1;F.karren=0}
  if(o.ok&&o.was==='harness')F.karren=1;
  if(o.ok&&o.was==='runde'){gold(z,preise(z)[o.n-1]);if(o.n===D().runden.length&&z.bq.weg==='straight')stolpern(z,o.leute[0].pid)}
  return null}});
if(NODE)module.exports={id:ID,D:D,turnier:turnier,stolpern:stolpern};
})(typeof self!=='undefined'?self:globalThis);
