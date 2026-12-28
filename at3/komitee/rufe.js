// WAS DIE DATEI TUT: KO5 (KOMITEE_FAHRPLAN.md): wählt die Zwischenrufe des Komitees aus sprache/komitee-rufe-en.json, self.L4KORUFE. 60 Sätze, zwölf je Figur.
// Kein Satz kommt zweimal, bevor alle passenden einmal dran waren, die Reihenfolge der ersten Runde ist gewürfelt. Passend = nicht der Redner selbst, für alle Tafeln oder genau diese,
// und bei trauer (heute ist ein eigener Mann gestorben) keine Witze über Tote. Dieselbe Figur ruft möglichst nicht zweimal nacheinander.
// L4KORUFE.lade(pfad) → Versprechen · setze(json) · nimm({figuren:['voss', …], art:'karte', trauer}) → {id, figur, text} | null · merk() → [Nummern] · merke([Nummern])
// Was schon gesagt wurde, liegt nur als kurze Liste im Browser (at3-ko-rufe), nicht im Spielstand. Geht das nicht, gilt es bis zum Neuladen.
(function(){'use strict';
var KEY='at3-ko-rufe',L=[],gesagt=null,A={},ART={bars:'balken',line:'verlauf',pairs:'vergleich',map:'karte'};
function hol(){if(gesagt)return gesagt;gesagt=[];try{var j=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(j))gesagt=j.filter(function(n){return typeof n==='string'}).slice(-200)}catch(e){}return gesagt}
function sichere(){try{localStorage.setItem(KEY,JSON.stringify(gesagt))}catch(e){}}
A.setze=function(j){L=[];Object.keys(j&&j.rufe||{}).forEach(function(f){j.rufe[f].forEach(function(r,i){L.push({id:f+i,figur:f,a:ART[r.a]||'alle',text:r.s,tot:!!r.tot})})});return A};
A.lade=function(pfad){return fetch(pfad).then(function(r){return r.json()}).then(A.setze,function(){return A})};
A.passend=function(o){return L.filter(function(r){return(!o.figuren||o.figuren.indexOf(r.figur)>=0)&&(r.a==='alle'||r.a===o.art)&&!(o.trauer&&r.tot)})};
A.nimm=function(o){o=o||{};var P=A.passend(o),G=hol(),letzt=G[G.length-1];if(!P.length)return null;var F=P.filter(function(r){return G.indexOf(r.id)<0});
 // Alle passenden waren schon dran: dann kommt der, der am längsten schweigt. So liegen zwischen zwei gleichen immer alle anderen passenden, auch wenn die Tafeln wechseln.
 if(!F.length)F=[P.slice().sort(function(x,y){return G.indexOf(x.id)-G.indexOf(y.id)})[0]];
 var V=F.filter(function(r){return!letzt||r.figur!==letzt.replace(/\d+$/,'')});if(!V.length)V=F;
 // Sätze, die genau zu dieser Tafel gehören, kommen gern zuerst
 var S=V.filter(function(r){return r.a!=='alle'});if(S.length&&Math.random()<.5)V=S;var r=V[Math.floor(Math.random()*V.length)];gesagt=G.filter(function(id){return id!==r.id});gesagt.push(r.id);sichere();return{id:r.id,figur:r.figur,text:r.text}};
A.liste=function(){return L.slice()};A.merk=function(){return hol().slice()};A.merke=function(a){gesagt=(a||[]).slice();sichere()};
self.L4KORUFE=A})();
