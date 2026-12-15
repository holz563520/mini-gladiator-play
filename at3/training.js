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
(function(root){
'use strict';
var Q=(root.location&&root.location.search)||'',AUS=/[?&](lb|lb1a)=0\b/.test(Q),TAG=12000,MTAG=1440,SLOT=45;
var UEB={faktor:.5,sek:60,budget:2000,pause:3000,alle:100};
function PLAN(){if(root.L4PLAN)return root.L4PLAN;if(typeof module!=='undefined'&&module.exports)return require('./ludus/plan.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('ludus/plan.js'+Q)}catch(e){}}return root.L4PLAN||null}
function tag(z){return Math.floor(z.tick/TAG)}
function seedVon(z){return z.wg?z.wg.seed|0:0}
function zustand(r){var g=r.g;return{hp:r.hp==null?100:r.hp,ruht:r.ruht|0,alter:g.age|0,talent:g.potential==null?null:Math.round(g.potential)}}

// Wer hat am Spieltag d trainiert? Tagesplan wie auf dem Spielfeld (L4PLAN.alle über alle 32 Abschnitte): Keller oder Sparren mit Partner, nicht schwer verletzt.
function wer(z,d){var a=z.gla,P=PLAN();if(!a||!P)return[];var L=[],id;
 for(id in a.per){var r=a.per[id];if(!r||!r.g||r.g.dead||(r.zustand&&r.zustand.tot))continue;L.push({id:+id,z:zustand(r)})}
 if(!L.length)return[];var n={},s,i,seed=seedVon(z);
 for(s=0;s<MTAG/SLOT;s++){var R=P.alle(seed,L,d*MTAG+s*SLOT);for(i=0;i<L.length;i++){var l=R[L[i].id];if(l&&(l.tat==='keller'||l.tat==='sparren'))n[L[i].id]=(n[L[i].id]|0)+1}}
 return L.filter(function(e){var r=a.per[e.id];return n[e.id]&&!e.z.ruht&&!(r.trt>=d)}).map(function(e){return e.id}).sort(function(x,y){return x-y})}

// Rechner: eigener Kampfkern im Weltkern (Worker im Worker). Tests setzen mit rechner(fn) eine Funktion ein (wunsch → Ergebnis oder Promise).
var eigen=null;
function kernRechner(){var w,nr=0,warte={},bereit;
 return{frage:function(wunsch){if(!w){if(typeof root.Worker!=='function')return Promise.reject(new Error('no worker in the world core'));
    w=new root.Worker('kampfkern.js'+Q);bereit=new Promise(function(ok,nein){w.onerror=function(e){nein(new Error('training core failed: '+(e&&e.message||e)))};
     w.onmessage=function(e){var d=e.data;if(d.bereit){ok();return}var p=warte[d.nr];if(!p)return;delete warte[d.nr];d.fehler?p.nein(new Error(d.fehler)):p.ok(d.ergebnis)}})}
   return bereit.then(function(){return new Promise(function(ok,nein){var n=++nr;warte[n]={ok:ok,nein:nein};w.postMessage({art:'uebung',nr:n,wunsch:wunsch})})})},
  ende:function(){if(w)try{w.terminate()}catch(e){}w=null;for(var n in warte)warte[n].nein(new Error('training core closed'));warte={}}}}
function warten(ms){return new Promise(function(ok){if(ms>0&&typeof root.setTimeout==='function')root.setTimeout(ok,ms);else ok()})}

// Alle Paare des Tags in Häppchen rechnen lassen → {paare, kw, erg:[…], ms}
function rechnen(wunsch){var R=eigen?{frage:function(w){return Promise.resolve().then(function(){return eigen(w)})},ende:function(){}}:kernRechner(),alle=[],ms=0,paare=null,kw={};
 function weiter(ab){var w=Object.assign({},wunsch,{ab:ab});if(paare)w.paare=paare;
  return R.frage(w).then(function(r){if(!paare){paare=r.paare;kw=r.kw||{}}alle=alle.concat(r.erg||[]);ms+=+r.ms||0;
   if(r.ab<paare.length&&r.ab>ab)return warten(eigen?0:UEB.pause).then(function(){return weiter(r.ab)});return{paare:paare,kw:kw,erg:alle,ms:ms}})}
 return weiter(0).then(function(x){R.ende();return x},function(e){R.ende();throw e})}

// Gelerntes eintragen (im Takt): Zuwachs aus dem Kampf auf den heutigen Wert, höchstens bis zur Obergrenze; fehlende Körperteile lernen nicht.
function wert(g,gr,k){if(gr==='body'){var t=k.split('.'),b=g.body&&g.body[t[0]];return b?b[t[1]]:undefined}var o=gr==='weapons'?g.mastery:g[gr];return o?o[k]:undefined}
function setze(g,gr,k,v){if(gr==='body'){var t=k.split('.');g.body[t[0]][t[1]]=v}else(gr==='weapons'?g.mastery:g[gr])[k]=v}
function anwenden(z,td,R){var a=z.gla,lern={},kaempfe=[];if(!a)return null;var tn={};(R.paare||[]).forEach(function(p){tn[p[0]]=1;tn[p[1]]=1});
 R.erg.forEach(function(e){kaempfe.push({a:e.a,b:e.b,nur:e.nur|0,sieger:e.sieger|0,punkte:e.punkte|0,zeit:+e.zeit||0});
  for(var pid in e.lern){var p=a.per[pid];if(!p||!p.g||p.g.dead)continue;var g=p.g,L=e.lern[pid],da=false;if(!g.caps&&e.caps&&e.caps[pid])g.caps=JSON.parse(JSON.stringify(e.caps[pid]));
   for(var pfad in L){var x=L[pfad],i=pfad.indexOf(':'),gr=pfad.slice(0,i),k=pfad.slice(i+1),v=wert(g,gr,k),plus=x[1]-x[0];
    if(typeof v!=='number'||v!==v||!(plus>0)||(gr==='body'&&g.body[k.split('.')[0]].missing))continue;var neu=Math.min(x[2],v+plus);if(!(neu>v))continue;
    setze(g,gr,k,neu);(lern[pid]=lern[pid]||[]).push([pfad,v,neu]);da=true}
   if(da)p.gv=(p.gv|0)+1}});
 for(var id in tn){var q=a.per[id];if(q)q.trt=td}a.zaehler++;
 return{tag:td,kaempfe:kaempfe,lern:lern,kw:R.kw||{},ms:Math.round(R.ms||0)}}

// Je UEB.alle Ticks: fertiges Ergebnis eintragen, sonst prüfen, ob der Vortag noch trainiert werden muss.
function schritt(z){if(AUS)return;var a=z.gla;if(!a||!a.platz)return;var T=z.trn||(z.trn={tag:-1,lauf:0,fertig:null,erg:null});
 if(T.fertig){var f=T.fertig;T.fertig=null;T.erg=anwenden(z,f.td,f.r)}
 if(T.lauf)return;var d=tag(z);if(d<1||a.hl<d)return;var td=d-1;if(T.tag>=td)return;T.tag=td;
 var L=wer(z,td);if(L.length<2){T.erg={tag:td,kaempfe:[],lern:{},kw:{},ms:0};return}
 var gs=L.map(function(id){var p=a.per[id];return{pid:id,gv:p.gv|0,g:p.g}});
 var wunsch=JSON.parse(JSON.stringify({seed:(seedVon(z)^Math.imul(td+1,0x85ebca6b))>>>0,faktor:UEB.faktor,sek:UEB.sek,budget:UEB.budget,gs:gs}));T.lauf=1;
 rechnen(wunsch).then(function(r){T.lauf=0;T.fertig={td:td,r:r}},function(e){T.lauf=0;T.erg={tag:td,fehler:String(e&&e.message||e),kaempfe:[],lern:{},kw:{},ms:0};
  if(root.console)root.console.warn('Training:',e)})}

var API={UEB:UEB,AUS:AUS,schritt:schritt,wer:wer,anwenden:anwenden,rechnen:rechnen,letzter:function(z){return z&&z.trn?z.trn.erg:null},
 laeuft:function(z){return !!(z&&z.trn&&(z.trn.lauf||z.trn.fertig))},rechner:function(fn){eigen=fn||null},aus:function(v){if(v!=null)AUS=!!v;return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.AT3TRAINING=API;
})(typeof self!=='undefined'?self:this);
